export function quizResultsEmail({
  firms,
}: {
  firms: { name: string; slug: string; price: number | null; maxDD: string | null; split: number | null }[];
}) {
  const firmRows = firms
    .map(
      (f, i) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e5e7eb">
          <strong>${i + 1}. ${f.name}</strong>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;text-align:right">
          From $${f.price ?? "—"} · ${f.maxDD ?? "—"}% DD · ${f.split ?? "—"}% split
        </td>
      </tr>`
    )
    .join("");

  return {
    subject: "Your top prop firm matches from PropFirmMonitor",
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h2 style="color:#10b981">Your PropFirmMonitor Matches</h2>
        <p>Based on your quiz answers, here are your top prop firm recommendations:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          ${firmRows}
        </table>
        <div style="text-align:center;margin:24px 0">
          <a href="https://propfirmmonitor.com/quiz/results"
             style="background:#10b981;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600">
            View Full Results →
          </a>
        </div>
        <p style="color:#6b7280;font-size:12px">
          You received this because you submitted your email on PropFirmMonitor.
          <a href="https://propfirmmonitor.com/unsubscribe">Unsubscribe</a>
        </p>
      </div>`,
  };
}

export function weeklyDigestEmail({
  codes,
}: {
  codes: { firmName: string; code: string; discount: string }[];
}) {
  const codeRows = codes
    .map(
      (c) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #e5e7eb">${c.firmName}</td>
        <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;font-family:monospace;font-weight:bold">${c.code}</td>
        <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#10b981;font-weight:600">${c.discount}</td>
      </tr>`
    )
    .join("");

  return {
    subject: `PropFirmMonitor Weekly: ${codes.length} active discount codes + firm news`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h2 style="color:#10b981">PropFirmMonitor Weekly</h2>
        <h3>Active Discount Codes</h3>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <thead>
            <tr style="text-align:left;border-bottom:2px solid #e5e7eb">
              <th style="padding:8px 0">Firm</th>
              <th style="padding:8px 0">Code</th>
              <th style="padding:8px 0">Discount</th>
            </tr>
          </thead>
          <tbody>${codeRows}</tbody>
        </table>
        <div style="text-align:center;margin:24px 0">
          <a href="https://propfirmmonitor.com/discounts"
             style="background:#10b981;color:white;padding:12px 24px;border-radius:6px;text-decoration:none">
            See All Codes →
          </a>
        </div>
        <p style="color:#6b7280;font-size:12px">
          <a href="https://propfirmmonitor.com/unsubscribe">Unsubscribe</a>
        </p>
      </div>`,
  };
}

export function drawdownAlertEmail({
  firmName,
  accountSize,
  drawdownPct,
  maxDD,
  firmSlug,
}: {
  firmName: string;
  accountSize: number;
  drawdownPct: number;
  maxDD: number;
  firmSlug: string;
}) {
  return {
    subject: `⚠️ Drawdown Alert: ${firmName} at ${drawdownPct.toFixed(1)}%`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h2 style="color:#ef4444">⚠️ Drawdown Alert</h2>
        <p>Your <strong>${firmName}</strong> $${accountSize.toLocaleString()} account has reached
           <strong style="color:#ef4444">${drawdownPct.toFixed(2)}%</strong> drawdown.</p>
        <p>Maximum allowed: <strong>${maxDD}%</strong></p>
        <p>You are using <strong>${((drawdownPct / maxDD) * 100).toFixed(0)}%</strong> of your drawdown limit.</p>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px;margin:16px 0">
          <p style="margin:0;color:#991b1b">Reduce exposure or close positions to protect your funded account.</p>
        </div>
        <a href="https://propfirmmonitor.com/dashboard"
           style="background:#10b981;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin:8px 0">
          View Dashboard →
        </a>
        <p style="color:#6b7280;font-size:12px;margin-top:16px">
          If you need to restart, check <a href="https://propfirmmonitor.com/discounts/${firmSlug}">current discount codes for ${firmName}</a>.
        </p>
      </div>`,
  };
}
