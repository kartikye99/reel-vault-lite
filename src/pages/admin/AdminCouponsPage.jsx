import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { formatINR } from '../../lib/format.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, Modal, LoadingSpinner } from '../../components/UI.jsx';

export default function AdminCouponsPage() {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: '', description: '', discountType: 'percentage', discountValue: '10', minOrderAmount: '0', isActive: true });

  const load = () => {
    setLoading(true);
    apiFetch('/admin/coupons').then((r) => setCoupons(r.coupons || [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/coupons', { method: 'POST', body: { ...form, discountValue: Number(form.discountValue), minOrderAmount: Number(form.minOrderAmount) || 0 } });
      toast.success('Coupon created!');
      setOpen(false);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const del = async (id) => {
    await apiFetch(`/admin/coupons/${id}`, { method: 'DELETE' });
    toast.success('Deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Coupons</h1>
        <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" /> New Coupon</Button>
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c._id} className="glass-card p-5 space-y-2">
              <div className="flex justify-between"><span className="font-mono text-lg font-bold text-violet-300">{c.code}</span><Badge variant={c.isActive ? 'success' : 'warning'}>{c.isActive ? 'Active' : 'Paused'}</Badge></div>
              <p className="text-sm font-bold text-white">{c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `${formatINR(c.discountValue)} OFF`}</p>
              <p className="text-xs text-zinc-400">Min: {formatINR(c.minOrderAmount)} • Used: {c.usedCount}</p>
              <Button variant="danger" size="sm" onClick={() => del(c._id)} className="mt-2"><Trash2 className="w-3.5 h-3.5" /> Delete</Button>
            </div>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Create Coupon">
        <form onSubmit={save} className="space-y-4">
          <div><label className="label-dark">Code</label><input required className="input-dark font-mono uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label-dark">Type</label><select className="input-dark" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}><option value="percentage">Percent (%)</option><option value="fixed">Fixed (₹)</option></select></div>
            <div><label className="label-dark">Value</label><input type="number" min="1" required className="input-dark" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} /></div>
          </div>
          <div><label className="label-dark">Min Order (₹)</label><input type="number" min="0" className="input-dark" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} /></div>
          <Button type="submit" className="w-full">Create Coupon</Button>
        </form>
      </Modal>
    </div>
  );
}
