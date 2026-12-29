import { connectDB } from '../../../lib/db.js';
import { Coupon } from '../../../lib/models.js';
import { requireAdmin } from '../../../lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);
    const id = req.query?.id;

    if (req.method === 'PUT') {
      const body = await parseJsonBody(req);
      const coupon = await Coupon.findByIdAndUpdate(
        id,
        {
          ...body,
          code: body.code ? String(body.code).toUpperCase() : undefined,
          expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
          maxUses: body.maxUses ? Number(body.maxUses) : null,
        },
        { new: true, runValidators: true }
      );
      if (!coupon) throw new HttpError(404, 'Coupon not found.');
      return sendJson(res, 200, { coupon });
    }
    if (req.method === 'DELETE') {
      await Coupon.findByIdAndDelete(id);
      return sendJson(res, 200, { deleted: true });
    }
    throw new HttpError(405, 'Method not allowed');
  } catch (err) {
    sendError(res, err);
  }
}
