import { z } from 'zod';
import { connectDB } from './_lib/db.js';
import { Inquiry } from './_lib/models.js';
import { parseJsonBody, sendJson, sendError, HttpError } from './_lib/http.js';

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  orderId: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
});

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    await connectDB();
    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message || 'Invalid message');
    await Inquiry.create(parsed.data);
    sendJson(res, 201, { message: 'Thanks for reaching out! We will reply to your email shortly.' });
  } catch (err) {
    sendError(res, err);
  }
}
