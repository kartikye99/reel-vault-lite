import { connectDB } from '../../lib/db.js';
import { Order, Product, Inquiry, Coupon } from '../../lib/models.js';
import { requireAdmin } from '../../lib/auth.js';
import { env } from '../../lib/env.js';
import { sendJson, sendError } from '../../lib/http.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    await requireAdmin(req);

    const last14 = new Date();
    last14.setDate(last14.getDate() - 13);
    last14.setHours(0, 0, 0, 0);

    const [revAgg, totalOrders, paidOrders, buyersAgg, totalProducts, publishedProducts, openInquiries, activeCoupons, dailyAgg, bestSellers, recentOrders] =
      await Promise.all([
        Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, avg: { $avg: '$amount' } } }]),
        Order.countDocuments(),
        Order.countDocuments({ paymentStatus: 'paid' }),
        Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: '$customerEmail' } }, { $count: 'count' }]),
        Product.countDocuments(),
        Product.countDocuments({ isPublished: true }),
        Inquiry.countDocuments({ status: 'open' }),
        Coupon.countDocuments({ isActive: true }),
        Order.aggregate([
          { $match: { paymentStatus: 'paid', paidAt: { $gte: last14 } } },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } }, revenue: { $sum: '$amount' }, orders: { $sum: 1 } } },
        ]),
        Order.aggregate([
          { $match: { paymentStatus: 'paid' } },
          { $group: { _id: '$productId', title: { $first: '$productSnapshot.title' }, unitsSold: { $sum: 1 }, revenue: { $sum: '$amount' } } },
          { $sort: { unitsSold: -1 } },
          { $limit: 5 },
        ]),
        Order.find().sort({ createdAt: -1 }).limit(8).lean(),
      ]);

    const dailyMap = new Map(dailyAgg.map((d) => [d._id, d]));
    const dailySales = [];
    for (let i = 0; i < 14; i++) {
      const dt = new Date(last14);
      dt.setDate(last14.getDate() + i);
      const key = dt.toISOString().slice(0, 10);
      dailySales.push({
        label: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        revenue: dailyMap.get(key)?.revenue || 0,
        orders: dailyMap.get(key)?.orders || 0,
      });
    }

    sendJson(res, 200, {
      metrics: {
        totalRevenue: revAgg[0]?.total || 0,
        avgOrderValue: Math.round(revAgg[0]?.avg || 0),
        totalOrders,
        paidOrders,
        totalCustomers: buyersAgg[0]?.count || 0,
        totalProducts,
        publishedProducts,
        openInquiries,
        activeCoupons,
      },
      dailySales,
      bestSellers,
      recentOrders,
      integrations: {
        razorpayConfigured: env.razorpay.isConfigured,
        razorpayMode: env.razorpay.keyId.startsWith('rzp_live_') ? 'live' : env.razorpay.isConfigured ? 'test' : 'unconfigured',
        webhookConfigured: env.razorpay.isWebhookConfigured,
        emailConfigured: env.email.isConfigured,
      },
    });
  } catch (err) {
    sendError(res, err);
  }
}
