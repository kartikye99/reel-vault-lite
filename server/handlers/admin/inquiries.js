import { connectDB } from '../../lib/db.js';
import { Inquiry } from '../../lib/models.js';
import { requireAdmin } from '../../lib/auth.js';
import { sendJson, sendError } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).lean();
    sendJson(res, 200, { inquiries });
  } catch (err) {
    sendError(res, err);
  }
}
