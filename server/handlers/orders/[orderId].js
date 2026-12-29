import { connectDB } from '../../lib/db.js';
import { Order } from '../../lib/models.js';
import { verifyOrderAccessToken, getOptionalAdmin } from '../../lib/auth.js';
import { sendJson, sendError, HttpError } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    const orderId = String(req.query?.orderId || '').trim();
    const token = String(req.query?.token || req.headers['x-order-token'] || '');
    const isAdmin = Boolean(getOptionalAdmin(req));

    if (!isAdmin && !verifyOrderAccessToken(token, orderId)) {
      throw new HttpError(403, 'Access denied. Use My Orders with your Order ID and checkout email.', 'FORBIDDEN');
    }

    const order = await Order.findOne({ orderId }).select('+driveUrl').lean();
    if (!order) throw new HttpError(404, 'Order not found.');

    sendJson(res, 200, {
      order: {
        orderId: order.orderId,
        customerEmail: order.customerEmail,
        product: order.productSnapshot,
        amount: order.amount,
        paymentId: order.razorpayPaymentId,
        paymentStatus: order.paymentStatus,
        accessUnlocked: order.accessUnlocked && order.paymentStatus === 'paid',
        driveUrl: order.paymentStatus === 'paid' && order.accessUnlocked ? order.driveUrl : null,
        emailSent: order.emailSent,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
      },
    });
  } catch (err) {
    sendError(res, err);
  }
}
