import bcrypt from 'bcryptjs';
import slugify from 'slugify';
import { connectDB } from '../server/lib/db.js';
import { env } from '../server/lib/env.js';
import { User, Product, Coupon, getOrCreateSettings } from '../server/lib/models.js';

const SAMPLE_PRODUCTS = [
  {
    title: 'Premium Video Bundle Vol. 1',
    shortDescription: '50 viral vertical Reels clips — instant Google Drive folder access.',
    description:
      'Start growing your Instagram page today with 50 curated 9:16 vertical HD video clips. Organized neatly inside a Google Drive folder so you can preview and save clips straight to your phone right after payment.',
    price: 19,
    originalPrice: 199,
    videoCount: 50,
    fileSize: '420 MB',
    category: 'Starter Bundles',
    coverImageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80',
    previewUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    driveUrl: 'https://drive.google.com/drive/folders/REPLACE-WITH-YOUR-VOL-1-FOLDER',
    highlights: [
      '50 ready-to-post 9:16 vertical HD video clips',
      'Instant Google Drive link unlocked after UPI payment',
      'Zero watermarks — works in CapCut, VN & InShot',
      'Download individual clips or entire folder anytime',
    ],
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    salesCount: 168,
  },
  {
    title: 'Premium Video Bundle Vol. 2',
    shortDescription: '100 high-retention vertical videos inside one organized Google Drive vault.',
    description:
      'Double the content, double the growth. Get 100 curated HD vertical videos covering luxury vibes, aesthetic night scenes, transitions, and viral hooks — all delivered via instant Google Drive link.',
    price: 29,
    originalPrice: 349,
    videoCount: 100,
    fileSize: '860 MB',
    category: 'Starter Bundles',
    coverImageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=80',
    previewUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    driveUrl: 'https://drive.google.com/drive/folders/REPLACE-WITH-YOUR-VOL-2-FOLDER',
    highlights: [
      '100 curated vertical clips across 4 visual moods',
      'Instant Google Drive access unlocked server-side',
      'Ideal for faceless pages, Reels editors & agencies',
      'Re-open your link anytime using Order ID + email',
    ],
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    salesCount: 214,
  },
  {
    title: 'Luxury Aesthetic Reels Pack',
    shortDescription: '60 dark-graded luxury lifestyle, supercar & city skyline clips.',
    description:
      'Perfect for mindset, finance, and luxury theme pages. 60 clean vertical clips graded in sleek dark tones — delivered straight through Google Drive with zero waiting.',
    price: 49,
    originalPrice: 499,
    videoCount: 60,
    fileSize: '640 MB',
    category: 'Luxury & Lifestyle',
    coverImageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
    previewUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    driveUrl: 'https://drive.google.com/drive/folders/REPLACE-WITH-YOUR-LUXURY-FOLDER',
    highlights: [
      '60 dark-graded luxury & skyline vertical clips',
      'No distracting logos or text overlays',
      'Instant Drive access right after checkout',
    ],
    isFeatured: true,
    isBestSeller: true,
    isPublished: true,
    salesCount: 129,
  },
  {
    title: 'Fitness & Discipline Clips Pack',
    shortDescription: '75 intense gym & mindset clips for high-energy motivational Reels.',
    description:
      'Built for fitness coaches, gym pages, and daily discipline creators. 75 punchy HD vertical clips ready to sync with voiceovers or trending audio — accessible immediately on Google Drive.',
    price: 39,
    originalPrice: 299,
    videoCount: 75,
    fileSize: '720 MB',
    category: 'Fitness & Motivation',
    coverImageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    previewUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    driveUrl: 'https://drive.google.com/drive/folders/REPLACE-WITH-YOUR-FITNESS-FOLDER',
    highlights: [
      '75 crisp workout & running vertical clips',
      'Mobile-friendly Google Drive folder',
      'Instant access upon verified Razorpay payment',
    ],
    isFeatured: true,
    isBestSeller: false,
    isPublished: true,
    salesCount: 95,
  },
];

async function run() {
  await connectDB();
  await getOrCreateSettings();

  if (!(await User.exists({ email: env.seed.adminEmail }))) {
    await User.create({
      name: env.seed.adminName,
      email: env.seed.adminEmail,
      passwordHash: await bcrypt.hash(env.seed.adminPassword, 12),
      role: 'admin',
    });
    console.log(`[seed] Created admin: ${env.seed.adminEmail}`);
  } else {
    console.log(`[seed] Admin exists: ${env.seed.adminEmail}`);
  }

  for (const item of SAMPLE_PRODUCTS) {
    const slug = slugify(item.title, { lower: true, strict: true });
    if (!(await Product.exists({ slug }))) {
      await Product.create({ ...item, slug });
      console.log(`[seed] Created bundle: ${item.title} (₹${item.price})`);
    }
  }

  const coupons = [
    { code: 'WELCOME10', description: '10% off your first bundle', discountType: 'percentage', discountValue: 10, minOrderAmount: 19, maxDiscountAmount: 50, isActive: true },
    { code: 'SAVE20', description: 'Flat ₹20 off orders ₹49+', discountType: 'fixed', discountValue: 20, minOrderAmount: 49, isActive: true },
  ];
  for (const c of coupons) {
    if (!(await Coupon.exists({ code: c.code }))) {
      await Coupon.create(c);
      console.log(`[seed] Created coupon: ${c.code}`);
    }
  }

  console.log('[seed] Done (database: reelvault_lite)!');
  process.exit(0);
}

run().catch((err) => {
  console.error('[seed] Error:', err);
  process.exit(1);
});
