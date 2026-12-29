import jwt from 'jsonwebtoken';
import { env } from './env.js';
import { User } from './models.js';
import { HttpError } from './http.js';

export function signAdminToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

export function signOrderAccessToken(order) {
  return jwt.sign(
    { type: 'order_access', orderId: order.orderId, email: order.customerEmail },
    env.orderTokenSecret,
    { expiresIn: '30d' }
  );
}

export function verifyOrderAccessToken(token, orderId) {
  try {
    const payload = jwt.verify(String(token || ''), env.orderTokenSecret);
    return payload?.type === 'order_access' && payload?.orderId === orderId;
  } catch {
    return false;
  }
}

export async function requireAdmin(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) throw new HttpError(401, 'Admin authentication required.', 'AUTH_REQUIRED');

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Session expired. Please sign in again.', 'AUTH_INVALID');
  }

  const user = await User.findById(decoded.sub);
  if (!user || user.role !== 'admin') {
    throw new HttpError(403, 'Administrator access required.', 'FORBIDDEN');
  }
  return user;
}

export function getOptionalAdmin(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    return decoded?.role === 'admin' ? decoded : null;
  } catch {
    return null;
  }
}
