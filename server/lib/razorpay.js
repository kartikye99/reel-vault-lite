import crypto from 'crypto';
import Razorpay from 'razorpay';
import { env } from './env.js';
import { HttpError, safeCompare } from './http.js';

let client = null;

function getClient() {
  if (!env.razorpay.isConfigured) {
    throw new HttpError(503, 'Razorpay credentials are not configured yet.', 'PAYMENT_NOT_CONFIGURED');
  }
  if (!client) {
    client = new Razorpay({
      key_id: env.razorpay.keyId,
      key_secret: env.razorpay.keySecret,
    });
  }
  return client;
}

export async function createRazorpayOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
  const amount = Math.round(Number(amountPaise));
  if (!Number.isFinite(amount) || amount < 100) {
    throw new HttpError(400, 'Minimum payment amount is 100 paise (₹1).', 'INVALID_AMOUNT');
  }
  try {
    return await getClient().orders.create({ amount, currency, receipt, notes });
  } catch (err) {
    const status = err?.statusCode || err?.response?.status;
    if (status === 401) {
      throw new HttpError(401, 'Razorpay authentication failed. Check API keys.', 'PAYMENT_AUTH_FAILED');
    }
    throw new HttpError(500, err?.error?.description || err?.message || 'Razorpay order failed.', 'PAYMENT_ERROR');
  }
}

export async function fetchRazorpayPayment(paymentId) {
  return getClient().payments.fetch(paymentId);
}

export function verifySignature({ orderId, paymentId, signature }) {
  if (!env.razorpay.keySecret) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return safeCompare(expected, String(signature || ''));
}

export function verifyWebhookSignature(rawBuffer, signatureHeader) {
  if (!env.razorpay.webhookSecret || !rawBuffer || !signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(rawBuffer)
    .digest('hex');
  return safeCompare(expected, String(signatureHeader));
}
