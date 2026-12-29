import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'customer'], default: 'admin' },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    shortDescription: { type: String, default: '', trim: true, maxlength: 280 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    price: { type: Number, required: true, min: 1 },
    originalPrice: { type: Number, default: null, min: 0 },
    coverImageUrl: { type: String, default: '', trim: true },
    previewUrl: { type: String, default: '', trim: true },
    // HIDDEN Google Drive link — NEVER returned on public endpoints!
    driveUrl: { type: String, required: true, trim: true, select: false },
    videoCount: { type: Number, default: 0, min: 0 },
    fileSize: { type: String, default: '', trim: true },
    category: { type: String, required: true, trim: true, default: 'Starter Bundles', index: true },
    highlights: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true, index: true },
    salesCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productSnapshot: {
      title: { type: String, required: true },
      slug: { type: String, default: '' },
      price: { type: Number, required: true },
      coverImageUrl: { type: String, default: '' },
      videoCount: { type: Number, default: 0 },
      fileSize: { type: String, default: '' },
    },
    // Snapshotted Drive URL — ONLY exposed after verified payment + valid token/lookup
    driveUrl: { type: String, default: '', select: false },
    subtotal: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    amount: { type: Number, required: true, min: 1 },
    amountPaise: { type: Number, required: true, min: 100 },
    currency: { type: String, default: 'INR' },
    couponCode: { type: String, default: null },
    razorpayOrderId: {
      type: String,
      default: undefined,
      index: { unique: true, partialFilterExpression: { razorpayOrderId: { $type: 'string' } } },
    },
    razorpayPaymentId: {
      type: String,
      default: undefined,
      index: { unique: true, partialFilterExpression: { razorpayPaymentId: { $type: 'string' } } },
    },
    paymentMethod: { type: String, default: '' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending', index: true },
    accessUnlocked: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
    paidAt: { type: Date, default: null },
    failureReason: { type: String, default: '' },
    processedWebhookEvents: { type: [String], default: [], select: false },
  },
  { timestamps: true }
);

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '', trim: true },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true, min: 1 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscountAmount: { type: Number, default: null },
    maxUses: { type: Number, default: null },
    usedCount: { type: Number, default: 0 },
    expiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    orderId: { type: String, default: '', trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['open', 'replied', 'closed'], default: 'open' },
  },
  { timestamps: true }
);

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'default' },
    storeName: { type: String, default: 'ReelVault', trim: true },
    tagline: { type: String, default: 'Curated Video Bundles via Google Drive', trim: true },
    supportEmail: { type: String, default: 'kartikyesaini2@gmail.com', trim: true },
    instagramHandle: { type: String, default: '@dadishortstoriz', trim: true },
    instagramUrl: { type: String, default: 'https://www.instagram.com/dadishortstoriz/', trim: true },
    heroHeadline: { type: String, default: 'Premium Video Collections at Affordable Prices', trim: true },
    heroSubheadline: {
      type: String,
      default: 'Starting at just ₹19. Pay securely via UPI and get instant Google Drive access to organized HD vertical video bundles.',
      trim: true,
    },
    announcementText: { type: String, default: 'Instant Google Drive Access • Starting at ₹19 • Use WELCOME10 for 10% off', trim: true },
    announcementActive: { type: Boolean, default: true },
    promoBannerTitle: { type: String, default: 'Creator Launch Offer', trim: true },
    promoBannerText: { type: String, default: 'Grab any video bundle today and save 10% instantly at checkout.', trim: true },
    promoBannerCode: { type: String, default: 'WELCOME10', trim: true },
    promoBannerActive: { type: Boolean, default: true },
    aboutStory: {
      type: String,
      default:
        'Built for Instagram creators, editors, and theme pages who want crisp vertical video collections starting at ₹19 — delivered instantaneously via Google Drive right after UPI payment.',
      trim: true,
    },
    testimonials: {
      type: [
        {
          name: String,
          handle: String,
          rating: { type: Number, default: 5 },
          quote: String,
        },
      ],
      default: [],
    },
    faqs: {
      type: [
        {
          question: String,
          answer: String,
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
export const Inquiry = mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema);
export const StoreSettings = mongoose.models.StoreSettings || mongoose.model('StoreSettings', settingsSchema);

export const DEFAULT_TESTIMONIALS = [
  {
    name: 'Aarav Mehta',
    handle: '@aarav.creates',
    rating: 5,
    quote: 'Paid ₹19 via GPay straight from Instagram bio and the Google Drive link opened instantly. Super smooth experience!',
  },
  {
    name: 'Priya Sharma',
    handle: '@priya.aesthetics',
    rating: 5,
    quote: 'All clips were neatly organized inside a Drive folder so I could preview and save only the ones I needed on my phone.',
  },
  {
    name: 'Rohan Verma',
    handle: '@rohan.hustle',
    rating: 5,
    quote: 'Insane value for ₹29 — 100 clean 9:16 vertical videos ready for CapCut and Reels.',
  },
];

export const DEFAULT_FAQS = [
  {
    question: 'How do I receive the videos after paying?',
    answer:
      'Immediately after Razorpay verifies your payment, your private Google Drive link unlocks on the confirmation screen (and is emailed to you when email delivery is enabled).',
  },
  {
    question: 'Do I need to create an account to purchase?',
    answer:
      'No! Just enter your email address at checkout and pay via UPI, Card, or Netbanking. You can re-access your Drive link anytime from My Orders using your Order ID + email.',
  },
  {
    question: 'Can I save videos directly on my phone?',
    answer:
      'Yes! Google Drive opens right inside the Drive app or browser on both iPhone and Android so you can download clips directly to your gallery.',
  },
  {
    question: 'What if I accidentally close the success page?',
    answer:
      'Go to My Orders in the top menu and enter your Order ID + checkout email to unlock your Google Drive link again anytime.',
  },
  {
    question: 'What payment methods are accepted?',
    answer:
      'UPI (GPay, PhonePe, Paytm, BHIM), Debit/Credit Cards, Netbanking, and Wallets in INR — securely processed by Razorpay.',
  },
];

export async function getOrCreateSettings() {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({
      key: 'default',
      testimonials: DEFAULT_TESTIMONIALS,
      faqs: DEFAULT_FAQS,
    });
  }
  return settings;
}
