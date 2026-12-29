import healthHandler from '../server/handlers/health.js';
import settingsHandler from '../server/handlers/settings.js';
import productsIndexHandler from '../server/handlers/products/index.js';
import productDetailHandler from '../server/handlers/products/[slug].js';
import couponValidateHandler from '../server/handlers/coupons/validate.js';
import inquiriesHandler from '../server/handlers/inquiries.js';
import createOrderHandler from '../server/handlers/create-order.js';
import verifyPaymentHandler from '../server/handlers/verify-payment.js';
import paymentFailedHandler from '../server/handlers/payment-failed.js';
import webhookHandler from '../server/handlers/webhook.js';
import orderDetailHandler from '../server/handlers/orders/[orderId].js';
import orderLookupHandler from '../server/handlers/orders/lookup.js';

import adminLoginHandler from '../server/handlers/admin/login.js';
import adminMeHandler from '../server/handlers/admin/me.js';
import adminDashboardHandler from '../server/handlers/admin/dashboard.js';
import adminProductsHandler from '../server/handlers/admin/products.js';
import adminProductByIdHandler from '../server/handlers/admin/products/[id].js';
import adminOrdersHandler from '../server/handlers/admin/orders.js';
import adminCouponsHandler from '../server/handlers/admin/coupons.js';
import adminCouponByIdHandler from '../server/handlers/admin/coupons/[id].js';
import adminInquiriesHandler from '../server/handlers/admin/inquiries.js';
import adminInquiryByIdHandler from '../server/handlers/admin/inquiries/[id].js';
import adminSettingsHandler from '../server/handlers/admin/settings.js';

// Disable automatic body parsing so Razorpay /api/webhook receives raw HMAC bytes
export const config = {
  api: {
    bodyParser: false,
  },
};

const STATIC_ROUTES = {
  '/health': healthHandler,
  '/settings': settingsHandler,
  '/products': productsIndexHandler,
  '/coupons/validate': couponValidateHandler,
  '/inquiries': inquiriesHandler,
  '/create-order': createOrderHandler,
  '/verify-payment': verifyPaymentHandler,
  '/payment-failed': paymentFailedHandler,
  '/webhook': webhookHandler,
  '/orders/lookup': orderLookupHandler,
  '/admin/login': adminLoginHandler,
  '/admin/me': adminMeHandler,
  '/admin/dashboard': adminDashboardHandler,
  '/admin/products': adminProductsHandler,
  '/admin/orders': adminOrdersHandler,
  '/admin/coupons': adminCouponsHandler,
  '/admin/inquiries': adminInquiriesHandler,
  '/admin/settings': adminSettingsHandler,
};

const DYNAMIC_ROUTES = [
  { regex: /^\/products\/([^/]+)$/, param: 'slug', handler: productDetailHandler },
  { regex: /^\/orders\/([^/]+)$/, param: 'orderId', handler: orderDetailHandler },
  { regex: /^\/admin\/products\/([^/]+)$/, param: 'id', handler: adminProductByIdHandler },
  { regex: /^\/admin\/coupons\/([^/]+)$/, param: 'id', handler: adminCouponByIdHandler },
  { regex: /^\/admin\/inquiries\/([^/]+)$/, param: 'id', handler: adminInquiryByIdHandler },
];

export default async function handler(req, res) {
  const host = req.headers.host || 'localhost';
  const urlObj = new URL(req.url || '/', `http://${host}`);

  // Populate req.query cleanly
  const query = { ...(req.query || {}) };
  for (const [k, v] of urlObj.searchParams.entries()) {
    if (query[k] === undefined) query[k] = v;
  }

  // Strip optional /api prefix and trailing slashes; honor Vercel rewrite ?path=... param first
  let routePath;
  if (typeof query.path === 'string' && query.path.trim() !== '') {
    routePath = `/${query.path.replace(/^\/+|\/+$/g, '')}`;
    delete query.path;
  } else {
    routePath = urlObj.pathname.replace(/^\/api(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  }

  // Ensure helper methods exist on res
  if (typeof res.status !== 'function') {
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
  }
  if (typeof res.json !== 'function') {
    res.json = (data) => {
      if (!res.headersSent) res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
      return res;
    };
  }

  const staticMatch = STATIC_ROUTES[routePath];
  if (staticMatch) {
    req.query = query;
    return staticMatch(req, res);
  }

  for (const route of DYNAMIC_ROUTES) {
    const m = routePath.match(route.regex);
    if (m) {
      query[route.param] = decodeURIComponent(m[1]);
      req.query = query;
      return route.handler(req, res);
    }
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ success: false, error: { code: 'NOT_FOUND', message: `API route not found: ${routePath}` } }));
}
