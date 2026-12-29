import { Resend } from 'resend';
import { env } from './env.js';
import { formatINR } from './http.js';

let resend = null;
function getResend() {
  if (!env.email.isConfigured) return null;
  if (!resend) resend = new Resend(env.email.resendApiKey);
  return resend;
}

const esc = (s) =>
  String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function sendDriveAccessEmail({ order, driveUrl, storeName = 'ReelVault', supportEmail = 'kartikyesaini2@gmail.com' }) {
  const client = getResend();
  if (!client) return { sent: false, reason: 'EMAIL_NOT_CONFIGURED' };

  const html = `
    <div style="background:#09090b;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#f4f4f5;">
      <div style="max-width:540px;margin:0 auto;background:#111118;border:1px solid #27272a;border-radius:16px;padding:28px;">
        <div style="font-weight:800;font-size:18px;color:#fff;">${esc(storeName)}</div>
        <h1 style="margin:14px 0 6px;font-size:22px;color:#fff;">Your Video Bundle Is Ready!</h1>
        <p style="margin:0 0 20px;color:#a1a1aa;font-size:14px;">Payment confirmed. Tap below to open your Google Drive collection.</p>
        <div style="background:#18181f;border:1px solid #27272a;border-radius:12px;padding:16px;margin-bottom:20px;font-size:14px;">
          <p style="margin:4px 0;color:#d4d4d8;"><strong>Order ID:</strong> ${esc(order.orderId)}</p>
          <p style="margin:4px 0;color:#d4d4d8;"><strong>Bundle:</strong> ${esc(order.productSnapshot.title)}</p>
          <p style="margin:4px 0;color:#34d399;"><strong>Amount Paid:</strong> ${esc(formatINR(order.amount))}</p>
        </div>
        <a href="${esc(driveUrl)}" style="display:block;text-align:center;background:linear-gradient(135deg,#7c3aed,#ec4899);color:#fff;text-decoration:none;font-weight:700;padding:14px 20px;border-radius:10px;margin-bottom:16px;">
          Open Google Drive Bundle
        </a>
        <p style="font-size:12px;color:#71717a;margin:0;">Save this email for easy re-access. Need help? Contact <a href="mailto:${esc(supportEmail)}" style="color:#a78bfa;">${esc(supportEmail)}</a>.</p>
      </div>
    </div>
  `;

  try {
    const res = await client.emails.send({
      from: env.email.from,
      to: [order.customerEmail],
      subject: `Your Google Drive access is ready — ${order.productSnapshot.title} (${order.orderId})`,
      html,
    });
    return res?.error ? { sent: false, reason: res.error.message } : { sent: true };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
}
