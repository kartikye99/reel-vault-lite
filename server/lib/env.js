import dotenv from 'dotenv';
dotenv.config();

const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

export const env = {
  isProd,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || (isProd ? '' : 'dev-jwt-secret-reelvault-lite-change-me'),
  orderTokenSecret: process.env.ORDER_TOKEN_SECRET || (isProd ? '' : 'dev-order-secret-reelvault-lite-change-me'),
  appUrl: (process.env.APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5174')).replace(/\/+$/, ''),
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    get isConfigured() {
      return Boolean(this.keyId && this.keySecret);
    },
    get isWebhookConfigured() {
      return Boolean(this.webhookSecret);
    },
  },
  email: {
    resendApiKey: process.env.RESEND_API_KEY || '',
    from: process.env.EMAIL_FROM || 'ReelVault <orders@reelvault.in>',
    get isConfigured() {
      return Boolean(this.resendApiKey);
    },
  },
  seed: {
    adminName: process.env.SEED_ADMIN_NAME || 'Store Admin',
    adminEmail: (process.env.SEED_ADMIN_EMAIL || 'admin@reelvault.in').toLowerCase(),
    adminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@12345',
  },
};
