import { connectDB } from './_lib/db.js';
import { Order } from './_lib/models.js';
import { parseJsonBody, sendJson, sendError, HttpError } from './_lib/http.js';

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    await connectDB();
    const { orderId, reason = 'Payment failed or cancelled' } = await parseJsonBody(req);
    if (orderId) {
      await Order.updateOne(
        { orderId: String(orderId), paymentStatus: 'pending' },
        { $set: { paymentStatus: 'failed', failureReason: String(reason).slice(0, 300) } }
      );
    }
    sendJson(res, 200, { updated: true });
  } catch (err) {
    sendError(res, err);
  }
}
