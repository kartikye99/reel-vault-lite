import { connectDB } from '../_lib/db.js';
import { Inquiry } from '../_lib/models.js';
import { requireAdmin } from '../_lib/auth.js';
import { sendJson, sendError } from '../_lib/http.js';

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
