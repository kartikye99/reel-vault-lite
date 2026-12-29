import { connectDB } from '../lib/db.js';
import { getOrCreateSettings } from '../lib/models.js';
import { env } from '../lib/env.js';
import { sendJson, sendError } from '../lib/http.js';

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
