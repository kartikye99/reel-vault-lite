import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api.js';
import { formatDate, formatINR } from '../../lib/format.js';
import { Badge, Button, LoadingSpinner } from '../../components/UI.jsx';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (status) qs.set('status', status);
    if (search.trim()) qs.set('search', search.trim());
    apiFetch(`/admin/orders?${qs.toString()}`).then((r) => setOrders(r.orders || [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Orders</h1>
      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <input className="input-dark py-2 text-xs flex-1" placeholder="Search order ID, email, payment ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input-dark py-2 text-xs sm:w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
        <Button type="submit" size="sm">Filter</Button>
      </form>
      <div className="glass-card p-4 overflow-x-auto">
        {loading ? <LoadingSpinner /> : (
          <table className="w-full text-left text-xs">
            <thead><tr className="text-zinc-500 border-b border-white/[0.08]"><th className="pb-2">Order ID</th><th className="pb-2">Email</th><th className="pb-2">Bundle</th><th className="pb-2">Amount</th><th className="pb-2">Payment ID</th><th className="pb-2">Status</th><th className="pb-2 text-right">Date</th></tr></thead>
            <tbody className="divide-y divide-white/[0.05]">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="py-3 font-mono text-white">{o.orderId}</td>
                  <td className="py-3 text-zinc-300">{o.customerEmail}</td>
                  <td className="py-3 text-zinc-200">{o.productSnapshot?.title}</td>
                  <td className="py-3 font-bold text-white">{formatINR(o.amount)}</td>
                  <td className="py-3 font-mono text-[11px] text-zinc-400">{o.razorpayPaymentId || '—'}</td>
                  <td className="py-3"><Badge variant={o.paymentStatus === 'paid' ? 'success' : o.paymentStatus === 'failed' ? 'danger' : 'info'}>{o.paymentStatus}</Badge></td>
                  <td className="py-3 text-right text-zinc-400 whitespace-nowrap">{formatDate(o.createdAt, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
