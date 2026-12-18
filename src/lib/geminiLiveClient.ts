"use client";

export type LiveConnectionState =
  | "idle"
  | "connecting"
  | "listening"
  | "speaking"
  | "error";

export interface GeminiLiveCallbacks {
  onStateChange: (state: LiveConnectionState) => void;
  onVolume: (level: number) => void;
  onTranscript: (role: "user" | "assistant", text: string) => void;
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
  const int16 = new Int16Array(bytes.buffer);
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
    this._buffer = new Float32Array(2048);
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
 * Real-time bidirectional PCM16 WebSocket client for Google Gemini 4 Live API.
 * Uses AudioWorkletNode (with ScriptProcessorNode fallback) and waits for setupComplete
 * before streaming microphone PCM frames.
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
    model: string;
    systemInstruction: string;
  }) {
    this.callbacks.onStateChange("connecting");
    this.micStarted = false;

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

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    this.inputCtx = new AudioCtx();
    this.outputCtx = new AudioCtx({ sampleRate: 24000 });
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
      const setupFrame = {
        setup: {
          model: `models/${params.model}`,
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: "Aoede",
                },
              },
            },
          },
          systemInstruction: {
            parts: [{ text: params.systemInstruction }],
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      };
      this.ws.send(JSON.stringify(setupFrame));

      // Fallback start if server doesn't emit setupComplete within 1.8s
      this.setupTimer = window.setTimeout(() => {
        if (!this.micStarted && this.ws?.readyState === WebSocket.OPEN) {
          void this.beginListening();
        }
      }, 1800);
    };

    this.ws.onmessage = async (event) => {
      try {
        const text =
          typeof event.data === "string"
            ? event.data
            : await (event.data as Blob).text();
        const payload = JSON.parse(text) as {
          setupComplete?: Record<string, unknown>;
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
          return;
        }

        const sc = payload.serverContent;
        if (!sc) return;

        if (sc.interrupted) {
          this.clearAudioQueue();
          this.callbacks.onStateChange("listening");
        }

        if (sc.inputTranscription?.text?.trim()) {
          this.callbacks.onTranscript("user", sc.inputTranscription.text.trim());
        }
        if (sc.outputTranscription?.text?.trim()) {
          this.callbacks.onTranscript(
            "assistant",
            sc.outputTranscription.text.trim()
          );
        }

        const parts = sc.modelTurn?.parts || [];
        for (const part of parts) {
          if (part.inlineData?.data && part.inlineData.mimeType?.includes("pcm")) {
            this.queueAudioChunk(part.inlineData.data);
          }
        }

        if (sc.turnComplete && this.activeSources.length === 0) {
          this.callbacks.onStateChange("listening");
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

    this.ws.send(
      JSON.stringify({
        realtimeInput: {
          mediaChunks: [
            {
              mimeType: "audio/pcm;rate=16000",
              data: b64,
            },
          ],
        },
      })
    );
  }

  private async startMicStreaming() {
    if (!this.inputCtx || !this.mediaStream) return;
    const source = this.inputCtx.createMediaStreamSource(this.mediaStream);

    // Prefer modern low-latency AudioWorkletNode (clean audio on iOS Safari & Chrome)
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
        // Connect silently via zero-gain node so Safari keeps processing without feedback
        const silentGain = this.inputCtx.createGain();
        silentGain.gain.value = 0;
        node.connect(silentGain);
        silentGain.connect(this.inputCtx.destination);
        this.workletNode = node;
        return;
      } catch {
        // Gracefully fall back to ScriptProcessorNode below
      }
    }

    const processor = this.inputCtx.createScriptProcessor(4096, 1, 1);
    this.legacyProcessor = processor;
    processor.onaudioprocess = (ev) => {
      this.handleAudioFrame(ev.inputBuffer.getChannelData(0));
    };
    source.connect(processor);
    processor.connect(this.inputCtx.destination);
  }

  private queueAudioChunk(base64Pcm: string) {
    if (!this.outputCtx) return;
    const float32 = base64Pcm24kToFloat32(base64Pcm);
    const buffer = this.outputCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const src = this.outputCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.outputCtx.destination);

    const now = this.outputCtx.currentTime;
    const startAt = Math.max(now, this.nextPlayTime);
    src.start(startAt);
    this.nextPlayTime = startAt + buffer.duration;

    this.activeSources.push(src);
    this.callbacks.onStateChange("speaking");
    this.callbacks.onVolume(0.65);

    src.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== src);
      if (this.activeSources.length === 0) {
        this.callbacks.onStateChange("listening");
        this.callbacks.onVolume(0.1);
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
