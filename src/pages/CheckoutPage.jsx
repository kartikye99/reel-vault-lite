import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Mail, ShieldCheck, Tag, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { formatINR } from '../lib/format.js';
import { loadRazorpayScript } from '../lib/razorpay.js';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Button, LoadingSpinner } from '../components/UI.jsx';

export default function CheckoutPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { settings, gateway } = useStore();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [applied, setApplied] = useState(null);
  const [couponErr, setCouponErr] = useState('');
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    apiFetch(`/products/${encodeURIComponent(slug)}`)
      .then((res) => setProduct(res.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const applyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim() || !product) return;
    setCouponErr('');
    try {
      const data = await apiFetch('/coupons/validate', {
        method: 'POST',
        body: { code: couponCode.trim(), productId: product._id },
      });
      setApplied(data);
      toast.success(`Saved ${formatINR(data.discountAmount)} with ${data.code}!`);
    } catch (err) {
      setApplied(null);
      setCouponErr(err.message);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!product) return;
    setPaying(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error('Failed to load Razorpay checkout.');

      // 1. Create order on serverless backend
      const orderData = await apiFetch('/create-order', {
        method: 'POST',
        body: { productId: product._id, customerEmail: email.trim().toLowerCase(), couponCode: applied?.code || '' },
      });

      // 2. Open Razorpay Checkout modal (public KEY_ID only)
      const rzp = new window.Razorpay({
        key: orderData.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: settings.storeName,
        description: orderData.product.title,
        order_id: orderData.order_id,
        prefill: { email: orderData.customerEmail },
        theme: { color: '#7c3aed' },
        modal: {
          ondismiss: () => {
            setPaying(false);
            toast.info('Payment cancelled.');
          },
        },
        handler: async (response) => {
          setVerifying(true);
          try {
            // 3. Verify HMAC-SHA256 signature on backend before revealing Google Drive URL!
            const verified = await apiFetch('/verify-payment', {
              method: 'POST',
              body: {
                orderId: orderData.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });
            navigate(`/order/success/${verified.orderId}?token=${encodeURIComponent(verified.accessToken)}`, {
              state: { order: verified },
              replace: true,
            });
          } catch (err) {
            navigate('/order/failed', { state: { orderId: orderData.orderId, slug: product.slug, reason: err.message } });
          } finally {
            setVerifying(false);
            setPaying(false);
          }
        },
      });
      rzp.on('payment.failed', async (res) => {
        const reason = res?.error?.description || 'Payment failed';
        await apiFetch('/payment-failed', { method: 'POST', body: { orderId: orderData.orderId, reason } }).catch(() => {});
        setPaying(false);
        navigate('/order/failed', { state: { orderId: orderData.orderId, slug: product.slug, reason } });
      });
      rzp.open();
    } catch (err) {
      toast.error(err.message);
      setPaying(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!product) return <div className="py-24 text-center text-zinc-400">Product not found.</div>;

  const total = Math.max(1, product.price - (applied?.discountAmount || 0));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {verifying && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="glass-card p-8 text-center"><LoadingSpinner label="Verifying payment & unlocking Google Drive link..." /></div>
        </div>
      )}

      <Link to={`/bundle/${product.slug}`} className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white mb-5">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-6">Quick Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handlePay} className="lg:col-span-7 glass-card p-6 space-y-5">
          <div>
            <label className="label-dark">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input-dark pl-10" />
            </div>
            <p className="text-xs text-zinc-500 mt-1.5">Used to retrieve your Google Drive link anytime from My Orders.</p>
          </div>

          <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-violet-300 shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-white">Razorpay Secure Checkout ({gateway.mode?.toUpperCase()})</p>
              <p className="text-zinc-300">UPI (GPay, PhonePe, Paytm), Cards, Netbanking & Wallets</p>
            </div>
          </div>

          <Button type="submit" size="lg" loading={paying} disabled={!gateway.configured} className="w-full py-4 text-base">
            <Lock className="w-4 h-4" /> Pay {formatINR(total)} & Unlock Drive Link
          </Button>
        </form>

        <div className="lg:col-span-5 glass-card p-6 space-y-4">
          <div className="flex gap-3 pb-4 border-b border-white/[0.08]">
            <img src={product.coverImageUrl} alt={product.title} className="w-16 h-14 rounded-xl object-cover border border-white/10" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white line-clamp-2">{product.title}</p>
              <p className="text-xs text-emerald-400 mt-1">Instant Google Drive Link</p>
            </div>
          </div>

          {applied ? (
            <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-200">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> {applied.code} (-{formatINR(applied.discountAmount)})</span>
              <button type="button" onClick={() => { setApplied(null); setCouponCode(''); }} className="underline">Remove</button>
            </div>
          ) : (
            <form onSubmit={applyCoupon} className="space-y-1.5">
              <label className="label-dark flex items-center gap-1"><Tag className="w-3 h-3 text-violet-400" /> Coupon Code</label>
              <div className="flex gap-2">
                <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="WELCOME10" className="input-dark py-2 text-xs font-mono uppercase" />
                <Button type="submit" variant="secondary" size="sm">Apply</Button>
              </div>
              {couponErr && <p className="text-xs text-rose-400">{couponErr}</p>}
            </form>
          )}

          <div className="pt-3 border-t border-white/[0.08] space-y-2 text-sm">
            <div className="flex justify-between text-zinc-400"><span>Bundle Price</span><span>{formatINR(product.price)}</span></div>
            {applied && <div className="flex justify-between text-emerald-400"><span>Discount</span><span>-{formatINR(applied.discountAmount)}</span></div>}
            <div className="flex justify-between font-bold text-white text-lg pt-2 border-t border-white/[0.06]"><span>Total</span><span>{formatINR(total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
