import { connectDB } from './_lib/db.js';
import { Order } from './_lib/models.js';
import { verifyWebhookSignature } from './_lib/razorpay.js';
import { finalizePaidOrder } from './_lib/orders.js';
import { readRawBody, sendJson, sendError, HttpError } from './_lib/http.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    const raw = await readRawBody(req);
    const sig = req.headers['x-razorpay-signature'];
    if (!verifyWebhookSignature(raw, sig)) {
      throw new HttpError(400, 'Invalid webhook signature.');
    }

    await connectDB();
    const event = JSON.parse(raw.toString('utf8'));
    const eventId = req.headers['x-razorpay-event-id'] || `${event.event}:${event.created_at}`;

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const payment = event.payload?.payment?.entity;
      const rzpOrderId = payment?.order_id || event.payload?.order?.entity?.id;
      const rzpPaymentId = payment?.id;
      if (rzpOrderId && rzpPaymentId) {
        const existing = await Order.findOne({ razorpayOrderId: rzpOrderId }).select('+processedWebhookEvents');
        if (existing && !existing.processedWebhookEvents?.includes(eventId)) {
          if (!payment?.amount || Number(payment.amount) === Number(existing.amountPaise)) {
            await finalizePaidOrder({
              orderId: existing.orderId,
              razorpayOrderId: rzpOrderId,
              razorpayPaymentId: rzpPaymentId,
              paymentMethod: payment?.method || '',
              webhookEventId: eventId,
            });
          }
        }
      }
    } else if (event.event === 'payment.failed') {
      const payment = event.payload?.payment?.entity;
      if (payment?.order_id) {
        await Order.updateOne(
          { razorpayOrderId: payment.order_id, paymentStatus: 'pending' },
          { $set: { paymentStatus: 'failed', failureReason: payment.error_description || 'Payment failed' } }
        );
      }
    }

    sendJson(res, 200, { status: 'ok' });
  } catch (err) {
    sendError(res, err);
  }
}
