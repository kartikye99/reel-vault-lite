import mongoose from 'mongoose';
import { connectDB } from './_lib/db.js';
import { env } from './_lib/env.js';
import { sendJson, sendError } from './_lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    sendJson(res, 200, {
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      razorpayConfigured: env.razorpay.isConfigured,
      razorpayMode: env.razorpay.keyId.startsWith('rzp_live_') ? 'live' : env.razorpay.isConfigured ? 'test' : 'unconfigured',
      emailConfigured: env.email.isConfigured,
      delivery: 'google-drive',
    });
  } catch (err) {
    sendError(res, err);
  }
}
