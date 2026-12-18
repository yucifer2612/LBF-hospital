import QRCode from "qrcode";

export interface LabQrTicketInput {
  accessCode: string;
  patientName: string;
  examTitleFr: string;
  examTitleAr: string;
  category: "lab" | "radiology";
  createdAt?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Generates a high-contrast Swiss Luxury A6 / Thermal Lab & Radiology QR Receipt
 * pointing directly to /resultats?code=<ACCESS_CODE> so the patient scans once,
 * enters their birth date, and retrieves their encrypted R2 PDF in seconds.
 */
export async function printLabQrTicket(input: LabQrTicketInput): Promise<void> {
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://lbf-hospital.vercel.app";
  const resultUrl = `${origin}/resultats?code=${encodeURIComponent(
    input.accessCode
  )}`;

  const qrDataUrl = await QRCode.toDataURL(resultUrl, {
    width: 240,
    margin: 1,
    color: {
      dark: "#1B1F26",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });

  const dateStr = new Date(input.createdAt || Date.now()).toLocaleDateString(
    "fr-FR",
    { day: "2-digit", month: "2-digit", year: "numeric" }
  );

  const win = window.open("", "_blank", "width=480,height=720");
  if (!win) return;

  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Ticket Résultats LBF — ${escapeHtml(input.accessCode)}</title>
  <style>
    @page { size: 105mm 148mm; margin: 8mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #F8F7F4;
      color: #1B1F26;
      display: flex;
      justify-content: center;
    }
    .ticket {
      width: 100%;
      max-width: 360px;
      background: #FFFFFF;
      border: 1px solid rgba(143, 134, 119, 0.35);
      border-radius: 18px;
      padding: 20px;
      box-shadow: 0 8px 24px rgba(27,31,38,0.06);
    }
    .brand {
      text-align: center;
      border-bottom: 1px solid rgba(143, 134, 119, 0.22);
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .brand-mark {
      display: inline-block;
      background: #1B1F26;
      color: #D9C9B2;
      font-weight: 700;
      font-size: 12px;
      letter-spacing: 0.16em;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    .brand h1 {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    .brand p {
      margin: 3px 0 0;
      font-size: 11px;
      color: #5F646D;
    }
    .qr-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px;
      background: #F8F7F4;
      border: 1px dashed rgba(143, 134, 119, 0.45);
      border-radius: 14px;
      margin-bottom: 14px;
    }
    .qr-wrap img {
      width: 172px;
      height: 172px;
      display: block;
      background: #FFF;
      padding: 6px;
      border-radius: 10px;
    }
    .code-pill {
      margin-top: 10px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 17px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #2E5A58;
    }
    .meta {
      font-size: 12px;
      line-height: 1.5;
      margin-bottom: 12px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      padding: 4px 0;
      border-bottom: 1px solid rgba(143, 134, 119, 0.12);
    }
    .meta-label { color: #6B645A; }
    .meta-val { font-weight: 600; text-align: right; }
    .instructions {
      background: #1B1F26;
      color: #F8F7F4;
      border-radius: 12px;
      padding: 11px 13px;
      font-size: 10.5px;
      line-height: 1.55;
    }
    .instructions .ar {
      direction: rtl;
      text-align: right;
      margin-top: 7px;
      padding-top: 7px;
      border-top: 1px solid rgba(255,255,255,0.12);
      color: #D9C9B2;
    }
    .footer {
      margin-top: 12px;
      text-align: center;
      font-size: 10px;
      color: #6B645A;
    }
    .print-btn {
      margin-top: 14px;
      width: 100%;
      padding: 10px;
      border: none;
      border-radius: 999px;
      background: #2E5A58;
      color: #FFF;
      font-weight: 600;
      font-size: 12px;
      cursor: pointer;
    }
    @media print {
      body { background: #FFF; padding: 0; }
      .ticket { box-shadow: none; border: none; max-width: none; padding: 6px; }
      .print-btn { display: none; }
    }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="brand">
      <div class="brand-mark">LBF PRIVATE HOSPITAL</div>
      <h1>Espace Résultats Confidentiels</h1>
      <p>${
        input.category === "radiology"
          ? "Imagerie Médicale Siemens • Niveau -1"
          : "Laboratoire d'Analyses Médicales • Niveau -1"
      }</p>
    </div>

    <div class="qr-wrap">
      <img src="${qrDataUrl}" alt="QR Résultats ${escapeHtml(input.accessCode)}" />
      <div class="code-pill">${escapeHtml(input.accessCode)}</div>
    </div>

    <div class="meta">
      <div class="meta-row">
        <span class="meta-label">Patient</span>
        <span class="meta-val">${escapeHtml(input.patientName)}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Examen</span>
        <span class="meta-val">${escapeHtml(input.examTitleFr)}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Date</span>
        <span class="meta-val">${escapeHtml(dateStr)}</span>
      </div>
    </div>

    <div class="instructions">
      <div><strong>1.</strong> Scannez le QR Code avec votre téléphone.<br/><strong>2.</strong> Saisissez votre date de naissance pour télécharger votre compte-rendu PDF sécurisé.</div>
      <div class="ar"><strong>1.</strong> امسح رمز QR بكاميرا هاتفك.<br/><strong>2.</strong> أدخل تاريخ ميلادك لتحميل تقريرك الطبي PDF بسرية تامة.</div>
    </div>

    <div class="footer">
      Ilot n° 264, Lot n° 10, Tipaza • Urgences 24/24 : 0550 87 42 42
    </div>

    <button class="print-btn" onclick="window.print()">Imprimer le ticket QR / طباعة التذكرة</button>
  </div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
