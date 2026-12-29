import { useState } from 'react';
import { Search, FolderOpen, ExternalLink, Copy } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { formatDate, formatINR } from '../lib/format.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from '../components/UI.jsx';

export default function MyOrdersPage() {
  const toast = useToast();
  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);

  const handleLookup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setOrder(null);
    try {
      const res = await apiFetch('/orders/lookup', {
        method: 'POST',
        body: { orderId: orderId.trim(), email: email.trim() },
      });
      setOrder(res.order);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 sm:py-16">
      <h1 className="font-display text-3xl font-bold text-white">Find My Order</h1>
      <p className="text-sm text-zinc-400 mt-2 mb-7">
        Lost your Google Drive link? Enter your Order ID and checkout email to unlock it again.
      </p>

      <form onSubmit={handleLookup} className="glass-card p-6 space-y-4">
        <div>
          <label className="label-dark">Order ID</label>
          <input required value={orderId} onChange={(e) => setOrderId(e.target.value.toUpperCase())} placeholder="RVL-20261229-XXXXXX" className="input-dark font-mono uppercase" />
        </div>
        <div>
          <label className="label-dark">Checkout Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input-dark" />
        </div>
        <Button type="submit" loading={loading} className="w-full"><Search className="w-4 h-4" /> Unlock My Drive Link</Button>
      </form>

      {order && (
        <div className="glass-card p-6 mt-6 border-emerald-500/35 space-y-4">
          <div>
            <p className="text-xs font-mono text-emerald-400">{order.orderId} • Paid {formatINR(order.amount)}</p>
            <h2 className="font-bold text-lg text-white mt-0.5">{order.product?.title}</h2>
            <p className="text-xs text-zinc-400">{formatDate(order.paidAt, true)}</p>
          </div>
          <a href={order.driveUrl} target="_blank" rel="noreferrer" className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-gradient py-3.5 text-sm font-bold">
            <FolderOpen className="w-4 h-4" /> Open Google Drive Bundle <ExternalLink className="w-4 h-4" />
          </a>
          <Button variant="secondary" size="sm" className="w-full" onClick={() => { navigator.clipboard?.writeText(order.driveUrl); toast.success('Link copied!'); }}>
            <Copy className="w-4 h-4" /> Copy Link
          </Button>
        </div>
      )}
    </div>
  );
}
