import { connectDB } from '../../lib/db.js';
import { Order } from '../../lib/models.js';
import { signOrderAccessToken } from '../../lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    await connectDB();
    const { orderId, email } = await parseJsonBody(req);
    const cleanId = String(orderId || '').trim().toUpperCase();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanId || !cleanEmail) throw new HttpError(400, 'Enter both Order ID and checkout email.');

    const order = await Order.findOne({
      orderId: cleanId,
      customerEmail: cleanEmail,
      paymentStatus: 'paid',
      accessUnlocked: true,
    })
      .select('+driveUrl')
      .lean();

    if (!order) {
      throw new HttpError(404, 'No paid order found matching that Order ID and email.');
    }

    sendJson(res, 200, {
      order: {
        orderId: order.orderId,
        customerEmail: order.customerEmail,
        product: order.productSnapshot,
        amount: order.amount,
        paymentId: order.razorpayPaymentId,
        driveUrl: order.driveUrl,
        accessToken: signOrderAccessToken(order),
        paidAt: order.paidAt,
      },
    });
  } catch (err) {
    sendError(res, err);
  }
}
