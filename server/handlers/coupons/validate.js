import { connectDB } from '../../lib/db.js';
import { Product } from '../../lib/models.js';
import { calculateDiscount } from '../../lib/orders.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    await connectDB();
    const { code, productId } = await parseJsonBody(req);
    if (!code || !productId) throw new HttpError(400, 'Coupon code and product are required.');
    const product = await Product.findOne({ _id: productId, isPublished: true }).lean();
    if (!product) throw new HttpError(404, 'Product not found.');

    const { coupon, discountAmount, finalAmount } = await calculateDiscount(code, product.price);
    sendJson(res, 200, {
      code: coupon.code,
      description: coupon.description,
      subtotal: product.price,
      discountAmount,
      finalAmount,
    });
  } catch (err) {
    sendError(res, err);
  }
}
