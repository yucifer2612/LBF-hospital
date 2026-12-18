"use client";

export type LiveConnectionState =
  | "idle"
  | "connecting"
  | "listening"
  | "speaking"
  | "error";

export interface LiveToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface GeminiLiveCallbacks {
  onStateChange: (state: LiveConnectionState) => void;
  onVolume: (level: number) => void;
  onTranscriptChunk: (role: "user" | "assistant", text: string) => void;
  onTurnComplete?: () => void;
  onToolCall?: (call: LiveToolCall) => Record<string, unknown>;
  onError: (message: string) => void;
}

function downsampleTo16k(
  float32Data: Float32Array,
  inputSampleRate: number
): Int16Array {
  const targetRate = 16000;
  if (inputSampleRate === targetRate) {
    const out = new Int16Array(float32Data.length);
    for (let i = 0; i < float32Data.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Data[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }
  const ratio = inputSampleRate / targetRate;
  const newLength = Math.floor(float32Data.length / ratio);
  const out = new Int16Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(Math.floor((i + 1) * ratio), float32Data.length);
    let acc = 0;
    let cnt = 0;
    for (let j = start; j < end; j++) {
      acc += float32Data[j];
      cnt++;
    }
    const sample = cnt > 0 ? acc / cnt : 0;
    const clamped = Math.max(-1, Math.min(1, sample));
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return out;
}

function int16ToBase64(int16: Int16Array): string {
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

function base64Pcm24kToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer, 0, Math.floor(len / 2));
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

const WORKLET_PROCESSOR_CODE = `
class LbfMicCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = new Float32Array(1600);
    this._offset = 0;
  }
  process(inputs) {
    const input = inputs[0] && inputs[0][0];
    if (!input) return true;
    for (let i = 0; i < input.length; i++) {
      this._buffer[this._offset++] = input[i];
      if (this._offset >= this._buffer.length) {
        this.port.postMessage(this._buffer.slice(0));
        this._offset = 0;
      }
    }
    return true;
  }
}
registerProcessor("lbf-mic-capture", LbfMicCaptureProcessor);
`;

/**
 * Real-time low-latency full-duplex PCM16 WebSocket client for Gemini 4 Live.
 * Streams microphone audio using the official `realtimeInput.audio` schema,
 * supports live voice tool calling, instant greeting, and smooth mobile audio playback.
 */
export class GeminiLiveAudioSession {
  private ws: WebSocket | null = null;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private workletBlobUrl: string | null = null;
  private legacyProcessor: ScriptProcessorNode | null = null;
  private activeSources: AudioBufferSourceNode[] = [];
  private nextPlayTime = 0;
  private muted = false;
  private micStarted = false;
  private greetingPrompt: string | null = null;
  private setupTimer: number | null = null;
  private callbacks: GeminiLiveCallbacks;

  constructor(callbacks: GeminiLiveCallbacks) {
    this.callbacks = callbacks;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public async connect(params: {
    wsUrl: string;
    token: string;
    setup: Record<string, unknown>;
    greetingPrompt?: string;
    mediaStream?: MediaStream;
    inputCtx?: AudioContext;
    outputCtx?: AudioContext;
  }) {
    this.callbacks.onStateChange("connecting");
    this.micStarted = false;
    this.greetingPrompt = params.greetingPrompt || null;

    if (params.mediaStream) {
      this.mediaStream = params.mediaStream;
    } else {
      try {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        this.callbacks.onError("microphone_denied");
        this.callbacks.onStateChange("error");
        return;
      }
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    this.inputCtx = params.inputCtx || new AudioCtx();
    this.outputCtx = params.outputCtx || new AudioCtx();
    if (this.inputCtx.state === "suspended") {
      await this.inputCtx.resume().catch(() => {});
    }
    if (this.outputCtx.state === "suspended") {
      await this.outputCtx.resume().catch(() => {});
    }
    this.nextPlayTime = this.outputCtx.currentTime;

    const fullUrl = `${params.wsUrl}?access_token=${encodeURIComponent(
      params.token
    )}`;

    this.ws = new WebSocket(fullUrl);

    this.ws.onopen = () => {
      if (!this.ws) return;
      this.ws.send(JSON.stringify({ setup: params.setup }));

      this.setupTimer = window.setTimeout(() => {
        if (!this.micStarted && this.ws?.readyState === WebSocket.OPEN) {
          void this.beginListening();
        }
      }, 2200);
    };

    this.ws.onmessage = async (event) => {
      try {
        const text =
          typeof event.data === "string"
            ? event.data
            : await (event.data as Blob).text();
        const payload = JSON.parse(text) as {
          setupComplete?: Record<string, unknown>;
          toolCall?: {
            functionCalls?: {
              id?: string;
              name?: string;
              args?: Record<string, unknown>;
            }[];
          };
          serverContent?: {
            interrupted?: boolean;
            turnComplete?: boolean;
            inputTranscription?: { text?: string };
            outputTranscription?: { text?: string };
            modelTurn?: {
              parts?: {
                text?: string;
                inlineData?: { mimeType?: string; data?: string };
              }[];
            };
          };
        };

        if (payload.setupComplete && !this.micStarted) {
          if (this.setupTimer !== null) {
            window.clearTimeout(this.setupTimer);
            this.setupTimer = null;
          }
          await this.beginListening();
          // Trigger an immediate warm spoken welcome so user hears audio within 1s
          if (this.greetingPrompt && this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(
              JSON.stringify({
                clientContent: {
                  turns: [
                    {
                      role: "user",
                      parts: [{ text: this.greetingPrompt }],
                    },
                  ],
                  turnComplete: true,
                },
              })
            );
          }
          return;
        }

        // Handle real-time Voice Function Calling (book appointments, open portal, navigate, etc.)
        if (payload.toolCall?.functionCalls?.length) {
          const functionResponses = payload.toolCall.functionCalls
            .filter((fc) => fc.name)
            .map((fc) => {
              const callId = fc.id || `call_${Date.now()}`;
              const callName = fc.name!;
              const result = this.callbacks.onToolCall
                ? this.callbacks.onToolCall({
                    id: callId,
                    name: callName,
                    args: fc.args || {},
                  })
                : { ok: true };
              return {
                id: callId,
                name: callName,
                response: result,
              };
            });

          if (
            functionResponses.length > 0 &&
            this.ws?.readyState === WebSocket.OPEN
          ) {
            this.ws.send(
              JSON.stringify({
                toolResponse: {
                  functionResponses,
                },
              })
            );
          }
          return;
        }

        const sc = payload.serverContent;
        if (!sc) return;

        if (sc.interrupted) {
          this.clearAudioQueue();
          this.callbacks.onStateChange("listening");
        }

        if (sc.inputTranscription?.text) {
          this.callbacks.onTranscriptChunk("user", sc.inputTranscription.text);
        }
        if (sc.outputTranscription?.text) {
          this.callbacks.onTranscriptChunk(
            "assistant",
            sc.outputTranscription.text
          );
        }

        const parts = sc.modelTurn?.parts || [];
        for (const part of parts) {
          if (
            part.inlineData?.data &&
            part.inlineData.mimeType?.includes("pcm")
          ) {
            this.queueAudioChunk(part.inlineData.data);
          }
        }

        if (sc.turnComplete) {
          this.callbacks.onTurnComplete?.();
          if (this.activeSources.length === 0) {
            this.callbacks.onStateChange("listening");
          }
        }
      } catch {
        // Ignore malformed partial frames
      }
    };

    this.ws.onerror = () => {
      this.callbacks.onError("ws_error");
      this.disconnect();
    };

    this.ws.onclose = () => {
      this.cleanupAudioOnly();
      this.callbacks.onStateChange("idle");
    };
  }

  private async beginListening() {
    if (this.micStarted) return;
    this.micStarted = true;
    await this.startMicStreaming();
    this.callbacks.onStateChange("listening");
  }

  private handleAudioFrame(input: Float32Array) {
    if (
      this.muted ||
      !this.ws ||
      this.ws.readyState !== WebSocket.OPEN ||
      !this.inputCtx
    ) {
      return;
    }

    let sum = 0;
    for (let i = 0; i < input.length; i++) {
      sum += input[i] * input[i];
    }
    const rms = Math.min(1, Math.sqrt(sum / input.length) * 4.5);
    this.callbacks.onVolume(rms);

    const pcm16 = downsampleTo16k(input, this.inputCtx.sampleRate);
    const b64 = int16ToBase64(pcm16);

    // Official Gemini 4 Live real-time audio payload (`realtimeInput.audio`)
    this.ws.send(
      JSON.stringify({
        realtimeInput: {
          audio: {
            mimeType: "audio/pcm;rate=16000",
            data: b64,
          },
        },
      })
    );
  }

  private async startMicStreaming() {
    if (!this.inputCtx || !this.mediaStream) return;
    const source = this.inputCtx.createMediaStreamSource(this.mediaStream);

    if (typeof AudioWorkletNode !== "undefined" && this.inputCtx.audioWorklet) {
      try {
        const blob = new Blob([WORKLET_PROCESSOR_CODE], {
          type: "application/javascript",
        });
        this.workletBlobUrl = URL.createObjectURL(blob);
        await this.inputCtx.audioWorklet.addModule(this.workletBlobUrl);
        const node = new AudioWorkletNode(this.inputCtx, "lbf-mic-capture");
        node.port.onmessage = (ev: MessageEvent<Float32Array>) => {
          if (ev.data) this.handleAudioFrame(ev.data);
        };
        source.connect(node);
        const silentGain = this.inputCtx.createGain();
        silentGain.gain.value = 0;
        node.connect(silentGain);
        silentGain.connect(this.inputCtx.destination);
        this.workletNode = node;
        return;
      } catch {
        // Fall back to ScriptProcessorNode below
      }
    }

    const processor = this.inputCtx.createScriptProcessor(2048, 1, 1);
    this.legacyProcessor = processor;
    processor.onaudioprocess = (ev) => {
      this.handleAudioFrame(ev.inputBuffer.getChannelData(0));
    };
    source.connect(processor);
    processor.connect(this.inputCtx.destination);
  }

  private queueAudioChunk(base64Pcm: string) {
    if (!this.outputCtx) return;
    if (this.outputCtx.state === "suspended") {
      this.outputCtx.resume().catch(() => {});
    }
    const float32 = base64Pcm24kToFloat32(base64Pcm);
    const buffer = this.outputCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const src = this.outputCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.outputCtx.destination);

    const now = this.outputCtx.currentTime;
    const startAt =
      this.nextPlayTime < now ? now + 0.025 : this.nextPlayTime;
    src.start(startAt);
    this.nextPlayTime = startAt + buffer.duration;

    this.activeSources.push(src);
    this.callbacks.onStateChange("speaking");
    this.callbacks.onVolume(0.68);

    src.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== src);
      if (this.activeSources.length === 0) {
        this.callbacks.onStateChange("listening");
        this.callbacks.onVolume(0.12);
      }
    };
  }

  private clearAudioQueue() {
    for (const s of this.activeSources) {
      try {
        s.stop();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeSources = [];
    if (this.outputCtx) {
      this.nextPlayTime = this.outputCtx.currentTime;
    }
  }

  private cleanupAudioOnly() {
    if (this.setupTimer !== null) {
      window.clearTimeout(this.setupTimer);
      this.setupTimer = null;
    }
    this.micStarted = false;
    this.clearAudioQueue();
    if (this.workletNode) {
      try {
        this.workletNode.disconnect();
      } catch {
        // Ignore
      }
      this.workletNode = null;
    }
    if (this.workletBlobUrl) {
      URL.revokeObjectURL(this.workletBlobUrl);
      this.workletBlobUrl = null;
    }
    if (this.legacyProcessor) {
      try {
        this.legacyProcessor.disconnect();
      } catch {
        // Ignore
      }
      this.legacyProcessor = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    if (this.inputCtx) {
      this.inputCtx.close().catch(() => {});
      this.inputCtx = null;
    }
    if (this.outputCtx) {
      this.outputCtx.close().catch(() => {});
      this.outputCtx = null;
    }
    this.callbacks.onVolume(0);
  }

  public disconnect() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // Ignore
      }
      this.ws = null;
    }
    this.cleanupAudioOnly();
    this.callbacks.onStateChange("idle");
  }
}
