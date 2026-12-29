import { connectDB } from './_lib/db.js';
import { getOrCreateSettings } from './_lib/models.js';
import { env } from './_lib/env.js';
import { sendJson, sendError } from './_lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    const settings = await getOrCreateSettings();
    sendJson(res, 200, {
      settings,
      gateway: {
        configured: env.razorpay.isConfigured,
        mode: env.razorpay.keyId.startsWith('rzp_live_') ? 'live' : env.razorpay.isConfigured ? 'test' : 'unconfigured',
      },
    });
  } catch (err) {
    sendError(res, err);
  }
}
