import { connectDB } from '../../lib/db.js';
import { Order } from '../../lib/models.js';
import { requireAdmin } from '../../lib/auth.js';
import { sendJson, sendError, escapeRegex } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);
    const { status, search } = req.query || {};
    const filter = {};
    if (status && ['pending', 'paid', 'failed', 'refunded'].includes(status)) filter.paymentStatus = status;
    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ orderId: rx }, { customerEmail: rx }, { razorpayPaymentId: rx }, { 'productSnapshot.title': rx }];
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    sendJson(res, 200, { orders });
  } catch (err) {
    sendError(res, err);
  }
}
