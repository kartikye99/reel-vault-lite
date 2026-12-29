import slugify from 'slugify';
import { connectDB } from '../../../lib/db.js';
import { Product } from '../../../lib/models.js';
import { requireAdmin } from '../../../lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);
    const id = req.query?.id;

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const body = await parseJsonBody(req);
      const product = await Product.findById(id).select('+driveUrl');
      if (!product) throw new HttpError(404, 'Product not found.');

      const fields = ['title', 'shortDescription', 'description', 'coverImageUrl', 'previewUrl', 'driveUrl', 'fileSize', 'category', 'highlights', 'isFeatured', 'isBestSeller', 'isPublished'];
      for (const f of fields) {
        if (body[f] !== undefined) product[f] = body[f];
      }
      if (body.price !== undefined) product.price = Math.max(1, Math.round(Number(body.price)));
      if (body.originalPrice !== undefined) {
        product.originalPrice = body.originalPrice ? Math.round(Number(body.originalPrice)) : null;
      }
      if (body.videoCount !== undefined) product.videoCount = Math.max(0, Number(body.videoCount) || 0);
      if (body.title) {
        const base = slugify(body.title, { lower: true, strict: true }) || 'bundle';
        let slug = base;
        let i = 1;
        while (await Product.exists({ slug, _id: { $ne: product._id } })) slug = `${base}-${++i}`;
        product.slug = slug;
      }
      await product.save();
      return sendJson(res, 200, { product });
    }

    if (req.method === 'DELETE') {
      const deleted = await Product.findByIdAndDelete(id);
      if (!deleted) throw new HttpError(404, 'Product not found.');
      return sendJson(res, 200, { deleted: true });
    }

    throw new HttpError(405, 'Method not allowed');
  } catch (err) {
    sendError(res, err);
  }
}
