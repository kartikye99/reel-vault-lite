import { z } from 'zod';
import { connectDB } from '../lib/db.js';
import { Order } from '../lib/models.js';
import { verifySignature, fetchRazorpayPayment } from '../lib/razorpay.js';
import { finalizePaidOrder } from '../lib/orders.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../lib/http.js';

const schema = z.object({
  orderId: z.string().trim().min(1),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    await connectDB();

    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) throw new HttpError(400, 'Missing payment verification fields.');

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const order = await Order.findOne({ orderId });
    if (!order) throw new HttpError(404, 'Order not found.');
    if (order.razorpayOrderId !== razorpay_order_id) throw new HttpError(400, 'Order ID mismatch.');

    // 1. Verify HMAC-SHA256 signature on server — NEVER trust frontend!
    const valid = verifySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });
    if (!valid) {
      throw new HttpError(400, 'Payment signature mismatch. Access remains locked.', 'INVALID_SIGNATURE');
    }

    // 2. Cross-check amount & status with Razorpay API when reachable
    let paymentMethod = '';
    try {
      const rzpPayment = await fetchRazorpayPayment(razorpay_payment_id);
      if (rzpPayment.order_id !== order.razorpayOrderId) {
        throw new HttpError(400, 'Payment does not match this order.');
      }
      if (Number(rzpPayment.amount) !== Number(order.amountPaise)) {
        throw new HttpError(400, 'Payment amount mismatch.');
      }
      paymentMethod = rzpPayment.method || '';
    } catch (err) {
      if (err instanceof HttpError) throw err;
    }

    // 3. Atomically unlock order & reveal Google Drive link ONLY now
    const { order: paid, accessToken } = await finalizePaidOrder({
      orderId: order.orderId,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentMethod,
    });

    sendJson(res, 200, {
      orderId: paid.orderId,
      paymentStatus: paid.paymentStatus,
      paymentId: paid.razorpayPaymentId,
      amount: paid.amount,
      customerEmail: paid.customerEmail,
      product: paid.productSnapshot,
      driveUrl: paid.driveUrl,
      accessToken,
      emailSent: paid.emailSent,
      paidAt: paid.paidAt,
    });
  } catch (err) {
    sendError(res, err);
  }
}
