import { connectDB } from '../_lib/db.js';
import { requireAdmin } from '../_lib/auth.js';
import { sendJson, sendError } from '../_lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    const user = await requireAdmin(req);
    sendJson(res, 200, { user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    sendError(res, err);
  }
}
