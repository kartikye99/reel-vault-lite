import { connectDB } from '../../lib/db.js';
import { Product } from '../../lib/models.js';
import { sendJson, sendError, escapeRegex } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    const { category, search, sort = 'newest', featured, bestSeller, limit = 50 } = req.query || {};
    const filter = { isPublished: true };
    if (category && category !== 'all') {
      filter.category = { $regex: new RegExp(`^${escapeRegex(String(category).trim())}$`, 'i') };
    }
    if (featured === 'true') filter.isFeatured = true;
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { shortDescription: rx }, { category: rx }];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1, createdAt: -1 };
    else if (sort === 'price_desc') sortObj = { price: -1, createdAt: -1 };
    else if (sort === 'bestselling') sortObj = { salesCount: -1, createdAt: -1 };

    // Explicitly exclude hidden driveUrl (also select: false on schema)
    const [products, categories] = await Promise.all([
      Product.find(filter).select('-driveUrl').sort(sortObj).limit(Math.min(Number(limit) || 50, 100)).lean(),
      Product.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
    ]);

    sendJson(res, 200, { products, categories });
  } catch (err) {
    sendError(res, err);
  }
}
