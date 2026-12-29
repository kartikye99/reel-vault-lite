import { connectDB } from '../../../lib/db.js';
import { Inquiry } from '../../../lib/models.js';
import { requireAdmin } from '../../../lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);
    const id = req.query?.id;

    if (req.method === 'PATCH') {
      const { status } = await parseJsonBody(req);
      const inquiry = await Inquiry.findByIdAndUpdate(id, { status }, { new: true });
      if (!inquiry) throw new HttpError(404, 'Inquiry not found.');
      return sendJson(res, 200, { inquiry });
    }
    if (req.method === 'DELETE') {
      await Inquiry.findByIdAndDelete(id);
      return sendJson(res, 200, { deleted: true });
    }
    throw new HttpError(405, 'Method not allowed');
  } catch (err) {
    sendError(res, err);
  }
}
