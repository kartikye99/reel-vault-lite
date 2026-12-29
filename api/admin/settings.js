import { connectDB } from '../_lib/db.js';
import { StoreSettings, getOrCreateSettings } from '../_lib/models.js';
import { requireAdmin } from '../_lib/auth.js';
import { parseJsonBody, sendJson, sendError, HttpError } from '../_lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);

    if (req.method === 'GET') {
      const settings = await getOrCreateSettings();
      return sendJson(res, 200, { settings });
    }
    if (req.method === 'PUT') {
      await getOrCreateSettings();
      const body = await parseJsonBody(req);
      const settings = await StoreSettings.findOneAndUpdate({ key: 'default' }, { $set: body }, { new: true });
      return sendJson(res, 200, { settings });
    }
    throw new HttpError(405, 'Method not allowed');
  } catch (err) {
    sendError(res, err);
  }
}
