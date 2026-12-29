import slugify from 'slugify';
import { z } from 'zod';
import { connectDB } from '../../lib/db.js';
import { Product } from '../../lib/models.js';
import { requireAdmin } from '../../lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../lib/http.js';

const productSchema = z.object({
  title: z.string().trim().min(2).max(140),
  shortDescription: z.string().trim().max(280).optional().default(''),
  description: z.string().trim().min(10).max(4000),
  price: z.coerce.number().min(1),
  originalPrice: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : Number(v)), z.number().min(0).nullable()),
  coverImageUrl: z.string().trim().optional().default(''),
  previewUrl: z.string().trim().optional().default(''),
  driveUrl: z.string().trim().url('Please enter a valid Google Drive link (https://...)'),
  videoCount: z.coerce.number().int().min(0).optional().default(0),
  fileSize: z.string().trim().optional().default(''),
  category: z.string().trim().min(1).optional().default('Starter Bundles'),
  highlights: z.array(z.string().trim()).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
});

async function uniqueSlug(title) {
  const base = slugify(title, { lower: true, strict: true }) || 'video-bundle';
  let slug = base;
  let i = 1;
  while (await Product.exists({ slug })) slug = `${base}-${++i}`;
  return slug;
}

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);

    if (req.method === 'GET') {
      const products = await Product.find().select('+driveUrl').sort({ createdAt: -1 }).lean();
      return sendJson(res, 200, { products });
    }

    if (req.method === 'POST') {
      const parsed = productSchema.safeParse(await parseJsonBody(req));
      if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message || 'Invalid product data');
      const slug = await uniqueSlug(parsed.data.title);
      const product = await Product.create({
        ...parsed.data,
        price: Math.round(parsed.data.price),
        originalPrice: parsed.data.originalPrice ? Math.round(parsed.data.originalPrice) : null,
        slug,
      });
      return sendJson(res, 201, { product });
    }

    throw new HttpError(405, 'Method not allowed');
  } catch (err) {
    sendError(res, err);
  }
}
