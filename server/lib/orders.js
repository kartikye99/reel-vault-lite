import { Coupon, Product, StoreSettings } from './models.js';
import { HttpError } from './http.js';
import { sendDriveAccessEmail } from './email.js';
import { signOrderAccessToken } from './auth.js';
import { Order } from './models.js';

export async function calculateDiscount(code, subtotal) {
  if (!code) return { coupon: null, discountAmount: 0, finalAmount: subtotal };
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon || !coupon.isActive) throw new HttpError(400, 'Invalid or inactive coupon code.', 'COUPON_INVALID');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new HttpError(400, 'This coupon has expired.', 'COUPON_EXPIRED');
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) throw new HttpError(400, 'Coupon usage limit reached.', 'COUPON_LIMIT');
  if (subtotal < coupon.minOrderAmount) {
    throw new HttpError(400, `Minimum order for ${coupon.code} is ₹${coupon.minOrderAmount}.`, 'COUPON_MIN_ORDER');
  }
  let discount =
    coupon.discountType === 'percentage'
      ? Math.floor((subtotal * coupon.discountValue) / 100)
      : Math.floor(coupon.discountValue);
  if (coupon.maxDiscountAmount !== null && discount > coupon.maxDiscountAmount) {
    discount = Math.floor(coupon.maxDiscountAmount);
  }
  discount = Math.min(discount, Math.max(0, subtotal - 1));
  return { coupon, discountAmount: discount, finalAmount: Math.max(1, subtotal - discount) };
}

export async function finalizePaidOrder({ orderId, razorpayOrderId, razorpayPaymentId, paymentMethod = '', webhookEventId = null }) {
  const match = orderId ? { orderId } : { razorpayOrderId };
  const update = {
    $set: {
      paymentStatus: 'paid',
      accessUnlocked: true,
      razorpayPaymentId,
      paidAt: new Date(),
      failureReason: '',
      ...(paymentMethod ? { paymentMethod } : {}),
    },
    ...(webhookEventId ? { $addToSet: { processedWebhookEvents: webhookEventId } } : {}),
  };

  let order = await Order.findOneAndUpdate({ ...match, paymentStatus: { $ne: 'paid' } }, update, { new: true }).select('+driveUrl');
  let newlyPaid = true;

  if (!order) {
    newlyPaid = false;
    order = await Order.findOne(match).select('+driveUrl');
    if (!order) throw new HttpError(404, 'Order not found.', 'ORDER_NOT_FOUND');
    if (webhookEventId) {
      await Order.updateOne({ _id: order._id }, { $addToSet: { processedWebhookEvents: webhookEventId } });
    }
  }

  if (newlyPaid) {
    await Promise.all([
      Product.updateOne({ _id: order.productId }, { $inc: { salesCount: 1 } }),
      order.couponCode ? Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: 1 } }) : Promise.resolve(),
    ]);

    const settings = await StoreSettings.findOne({ key: 'default' }).lean();
    const mail = await sendDriveAccessEmail({
      order,
      driveUrl: order.driveUrl,
      storeName: settings?.storeName || 'ReelVault',
      supportEmail: settings?.supportEmail || 'kartikyesaini2@gmail.com',
    });
    if (mail.sent) {
      order.emailSent = true;
      await order.save();
    }
  }

  return { order, accessToken: signOrderAccessToken(order), newlyPaid };
}
