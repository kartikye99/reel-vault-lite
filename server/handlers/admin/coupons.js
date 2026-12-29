import { z } from 'zod';
import { connectDB } from '../../lib/db.js';
import { Coupon } from '../../lib/models.js';
import { requireAdmin } from '../../lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../lib/http.js';

const schema = z.object({
  code: z.string().trim().min(3).max(30).transform((v) => v.toUpperCase()),
  description: z.string().trim().max(200).optional().default(''),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.coerce.number().min(1),
  minOrderAmount: z.coerce.number().min(0).optional().default(0),
  maxUses: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : Number(v)), z.number().int().min(1).nullable()),
  expiresAt: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : new Date(v)), z.date().nullable()),
  isActive: z.boolean().optional().default(true),
});

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);

    if (req.method === 'GET') {
      const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
      return sendJson(res, 200, { coupons });
    }
    if (req.method === 'POST') {
      const parsed = schema.safeParse(await parseJsonBody(req));
      if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message || 'Invalid coupon');
      const coupon = await Coupon.create(parsed.data);
      return sendJson(res, 201, { coupon });
    }
    throw new HttpError(405, 'Method not allowed');
  } catch (err) {
    sendError(res, err);
  }
}
