import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Copy, FolderOpen, ShieldCheck, AlertCircle } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { formatINR } from '../lib/format.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button, LoadingSpinner } from '../components/UI.jsx';

export default function PaymentSuccessPage() {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const toast = useToast();
  const token = params.get('token') || location.state?.order?.accessToken || '';

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order?.driveUrl) return;
    apiFetch(`/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId, token]);

  if (loading) return <LoadingSpinner fullScreen label="Unlocking your Google Drive link..." />;
  if (error || !order) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
        <h1 className="font-display text-2xl font-bold text-white">Access Locked</h1>
        <p className="text-sm text-zinc-400 mt-2">{error || 'Use My Orders with your Order ID and email to access your link.'}</p>
        <Link to="/my-orders" className="inline-flex rounded-xl btn-gradient px-6 py-3 mt-5 text-sm">Go to My Orders</Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
      <div className="glass-card p-6 sm:p-8 border-emerald-500/35 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Payment Successful!</h1>
        <p className="text-emerald-300 text-sm font-medium mt-1">Your Google Drive video bundle is unlocked.</p>

        <div className="mt-6 rounded-2xl bg-surface-950/75 border border-white/[0.08] p-4 space-y-2.5 text-sm text-left">
          <div className="flex justify-between"><span className="text-zinc-400">Order ID</span><span className="font-mono font-bold text-white">{order.orderId}</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Bundle</span><span className="font-semibold text-white text-right">{order.product?.title}</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Paid</span><span className="inline-flex items-center gap-1 text-emerald-400 font-semibold"><ShieldCheck className="w-4 h-4" /> {formatINR(order.amount)}</span></div>
          <div className="flex justify-between"><span className="text-zinc-400">Email</span><span className="text-zinc-200 truncate">{order.customerEmail}</span></div>
        </div>

        <div className="mt-6 space-y-3">
          <a
            href={order.driveUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-gradient py-4 text-base font-bold"
          >
            <FolderOpen className="w-5 h-5" /> Open Google Drive Bundle <ExternalLink className="w-4 h-4" />
          </a>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => { navigator.clipboard?.writeText(order.driveUrl); toast.success('Google Drive link copied!'); }}
          >
            <Copy className="w-4 h-4" /> Copy Drive Link
          </Button>
        </div>

        <p className="text-xs text-zinc-400 mt-5 leading-relaxed">
          Save your Order ID <strong className="text-zinc-200 font-mono">{order.orderId}</strong> — you can unlock this link again anytime in <strong>My Orders</strong>.
        </p>
      </div>
    </div>
  );
}
