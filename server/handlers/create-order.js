import { z } from 'zod';
import { connectDB } from '../lib/db.js';
import { Product, Order } from '../lib/models.js';
import { calculateDiscount } from '../lib/orders.js';
import { createRazorpayOrder } from '../lib/razorpay.js';
import { env } from '../lib/env.js';
import { parseJsonBody, sendJson, sendError, HttpError, generateOrderId } from '../lib/http.js';

const schema = z.object({
  productId: z.string().trim().min(1, 'Product is required'),
  customerEmail: z.string().trim().email('Enter a valid email address').toLowerCase(),
  couponCode: z.string().trim().max(30).optional().default(''),
});

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    await connectDB();

    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message || 'Invalid checkout data');

    const { productId, customerEmail, couponCode } = parsed.data;
    // Load authoritative product price & hidden Google Drive URL from MongoDB
    const product = await Product.findOne({ _id: productId, isPublished: true }).select('+driveUrl');
    if (!product) throw new HttpError(404, 'Bundle not found or unpublished.');
    if (!product.driveUrl) throw new HttpError(400, 'Google Drive link is not configured for this bundle yet.');

    const { coupon, discountAmount, finalAmount } = await calculateDiscount(couponCode, product.price);
    const amountPaise = Math.round(finalAmount * 100);
    if (amountPaise < 100) throw new HttpError(400, 'Minimum payment amount is 100 paise (₹1).');

    const orderId = generateOrderId();
    const rzpOrder = await createRazorpayOrder({
      amountPaise,
      currency: 'INR',
      receipt: orderId,
      notes: { orderId, productTitle: product.title.slice(0, 60), customerEmail },
    });

    await Order.create({
      orderId,
      customerEmail,
      productId: product._id,
      productSnapshot: {
        title: product.title,
        slug: product.slug,
        price: product.price,
        coverImageUrl: product.coverImageUrl,
        videoCount: product.videoCount,
        fileSize: product.fileSize,
      },
      driveUrl: product.driveUrl,
      subtotal: product.price,
      discountAmount,
      amount: finalAmount,
      amountPaise,
      currency: 'INR',
      couponCode: coupon ? coupon.code : null,
      razorpayOrderId: rzpOrder.id,
      paymentStatus: 'pending',
      accessUnlocked: false,
    });

    sendJson(res, 201, {
      orderId,
      order_id: rzpOrder.id,
      razorpayKeyId: env.razorpay.keyId,
      amount: amountPaise,
      amountINR: finalAmount,
      subtotal: product.price,
      discountAmount,
      couponCode: coupon ? coupon.code : null,
      currency: 'INR',
      customerEmail,
      product: {
        title: product.title,
        coverImageUrl: product.coverImageUrl,
        videoCount: product.videoCount,
        fileSize: product.fileSize,
      },
    });
  } catch (err) {
    sendError(res, err);
  }
}
