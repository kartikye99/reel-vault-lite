import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, ShoppingBag, Users, Package, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { apiFetch } from '../../lib/api.js';
import { formatDate, formatINR } from '../../lib/format.js';
import { Badge, LoadingSpinner } from '../../components/UI.jsx';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/admin/dashboard').then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-zinc-400 text-sm">Could not load dashboard.</div>;

  const { metrics, dailySales, bestSellers, recentOrders, integrations } = data;
  const kpis = [
    { label: 'Revenue', value: formatINR(metrics.totalRevenue), icon: IndianRupee, cls: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25' },
    { label: 'Paid Orders', value: metrics.paidOrders, icon: ShoppingBag, cls: 'text-violet-300 bg-violet-500/15 border-violet-500/25' },
    { label: 'Customers', value: metrics.totalCustomers, icon: Users, cls: 'text-pink-300 bg-pink-500/15 border-pink-500/25' },
    { label: 'Bundles', value: metrics.totalProducts, icon: Package, cls: 'text-sky-300 bg-sky-500/15 border-sky-500/25' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Sales Dashboard</h1>
          <p className="text-sm text-zinc-400">Single-project Vercel + MongoDB Atlas + Google Drive delivery.</p>
        </div>
        <Link to="/admin/products" className="rounded-xl btn-gradient px-4 py-2.5 text-sm font-semibold">Manage Drive Bundles</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="glass-card p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-zinc-400">{k.label}</span>
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${k.cls}`}><Icon className="w-4 h-4" /></div>
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">{k.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className={`rounded-2xl border p-4 text-xs flex items-center gap-2.5 ${integrations.razorpayConfigured ? 'bg-emerald-500/5 border-emerald-500/25 text-emerald-200' : 'bg-amber-500/5 border-amber-500/25 text-amber-200'}`}>
          {integrations.razorpayConfigured ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-amber-400" />}
          Razorpay: <strong className="uppercase">{integrations.razorpayMode}</strong>
        </div>
        <div className="rounded-2xl border bg-emerald-500/5 border-emerald-500/25 p-4 text-xs flex items-center gap-2.5 text-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Delivery: <strong>Google Drive Links</strong>
        </div>
        <div className={`rounded-2xl border p-4 text-xs flex items-center gap-2.5 ${integrations.emailConfigured ? 'bg-emerald-500/5 border-emerald-500/25 text-emerald-200' : 'bg-amber-500/5 border-amber-500/25 text-amber-200'}`}>
          {integrations.emailConfigured ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-amber-400" />}
          Email (Resend): <strong>{integrations.emailConfigured ? 'Active' : 'Optional (not set)'}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glass-card p-5">
          <h2 className="font-display text-lg font-bold text-white mb-4">Revenue (Last 14 Days)</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySales}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#12121b', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, fontSize: 12 }} formatter={(v) => [formatINR(v), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#a78bfa" strokeWidth={2.5} fill="rgba(139,92,246,0.22)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="lg:col-span-4 glass-card p-5">
          <h2 className="font-display text-lg font-bold text-white mb-3">Best Sellers</h2>
          {bestSellers.length === 0 ? <p className="text-xs text-zinc-500 py-8 text-center">No sales yet.</p> : (
            <div className="space-y-2.5">
              {bestSellers.map((b, i) => (
                <div key={i} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-950/60 border border-white/[0.06] text-xs">
                  <span className="text-white font-semibold truncate">{b.title}</span>
                  <span className="text-emerald-400 font-bold shrink-0">{formatINR(b.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="glass-card p-5">
        <h2 className="font-display text-lg font-bold text-white mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead><tr className="text-zinc-500 border-b border-white/[0.08]"><th className="pb-2">Order ID</th><th className="pb-2">Email</th><th className="pb-2">Bundle</th><th className="pb-2">Amount</th><th className="pb-2">Status</th><th className="pb-2 text-right">Date</th></tr></thead>
            <tbody className="divide-y divide-white/[0.05]">
              {recentOrders.map((o) => (
                <tr key={o._id}>
                  <td className="py-2.5 font-mono text-white">{o.orderId}</td>
                  <td className="py-2.5 text-zinc-300">{o.customerEmail}</td>
                  <td className="py-2.5 text-zinc-200 max-w-[180px] truncate">{o.productSnapshot?.title}</td>
                  <td className="py-2.5 font-bold text-white">{formatINR(o.amount)}</td>
                  <td className="py-2.5"><Badge variant={o.paymentStatus === 'paid' ? 'success' : o.paymentStatus === 'failed' ? 'danger' : 'info'}>{o.paymentStatus}</Badge></td>
                  <td className="py-2.5 text-right text-zinc-400 whitespace-nowrap">{formatDate(o.createdAt, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
