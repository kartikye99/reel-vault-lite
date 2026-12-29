import { useStore } from '../context/StoreContext.jsx';
import { Accordion } from '../components/UI.jsx';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'We collect only your email address, optional name, and Razorpay order references to verify payments and deliver your Google Drive bundle link.',
      'We never store UPI PINs, card numbers, or banking credentials. Payment processing is handled securely by Razorpay.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All products are digital video collections delivered electronically via Google Drive link immediately after verified payment.',
      'Clips may be used for your own social media Reels, Shorts, and client edits. Reselling or sharing the raw Google Drive link publicly is prohibited.',
    ],
  },
  refund: {
    title: 'Refund Policy',
    body: [
      'Because digital Google Drive links unlock immediately upon payment confirmation, completed orders are generally non-refundable.',
      'Verified duplicate charges or failed payments where funds were debited are refunded back to your original payment method within 5–7 business days.',
    ],
  },
  shipping: {
    title: 'Digital Delivery Policy',
    body: [
      '100% digital delivery (₹0 shipping). No physical parcel is shipped.',
      'Immediately after Razorpay verifies your payment, your Google Drive link unlocks on-screen and can be accessed anytime via My Orders using your Order ID and email.',
    ],
  },
};

export default function InfoPages({ type = 'faq' }) {
  const { settings } = useStore();
  if (type === 'faq') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white text-center mb-8">Frequently Asked Questions</h1>
        <Accordion items={settings.faqs || []} />
      </div>
    );
  }
  const doc = POLICIES[type] || POLICIES.privacy;
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
      <h1 className="font-display text-3xl font-bold text-white mb-6">{doc.title}</h1>
      <div className="glass-card p-6 sm:p-8 space-y-4 text-sm text-zinc-300 leading-relaxed">
        {doc.body.map((p, i) => <p key={i}>{p}</p>)}
        <p className="pt-4 border-t border-white/[0.08] text-xs text-zinc-400">
          Operated by <strong className="text-zinc-200">Kartikye Saini</strong> • Support:{' '}
          <a href={`mailto:${settings.supportEmail}`} className="text-violet-300 underline">{settings.supportEmail}</a>
        </p>
      </div>
    </div>
  );
}
