import { connectDB } from '../../lib/db.js';
import { Product } from '../../lib/models.js';
import { sendJson, sendError, HttpError } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    const slug = String(req.query?.slug || '').toLowerCase();
    const product = await Product.findOne({ slug, isPublished: true }).select('-driveUrl').lean();
    if (!product) throw new HttpError(404, 'Video bundle not found.', 'NOT_FOUND');

    const related = await Product.find({ _id: { $ne: product._id }, isPublished: true })
      .select('-driveUrl')
      .sort({ salesCount: -1, createdAt: -1 })
      .limit(4)
      .lean();

    sendJson(res, 200, { product, related });
  } catch (err) {
    sendError(res, err);
  }
}
