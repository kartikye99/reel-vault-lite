import bcrypt from 'bcryptjs';
import { connectDB } from '../../lib/db.js';
import { User } from '../../lib/models.js';
import { signAdminToken } from '../../lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    await connectDB();
    const { email, password } = await parseJsonBody(req);
    const user = await User.findOne({ email: String(email || '').trim().toLowerCase(), role: 'admin' }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) {
      throw new HttpError(401, 'Invalid admin credentials.');
    }
    sendJson(res, 200, {
      token: signAdminToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    sendError(res, err);
  }
}
