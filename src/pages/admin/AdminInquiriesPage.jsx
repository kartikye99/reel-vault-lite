import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { formatDate } from '../../lib/format.js';
import { Badge, Button, LoadingSpinner } from '../../components/UI.jsx';

export default function AdminInquiriesPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => apiFetch('/admin/inquiries').then((r) => setList(r.inquiries || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Customer Inquiries</h1>
      {loading ? <LoadingSpinner /> : list.length === 0 ? <p className="text-sm text-zinc-500">No inquiries yet.</p> : (
        <div className="space-y-3">
          {list.map((i) => (
            <div key={i._id} className="glass-card p-5 space-y-2">
              <div className="flex justify-between gap-2">
                <div><p className="font-bold text-white">{i.subject}</p><p className="text-xs text-zinc-400">{i.name} • {i.email} {i.orderId && `• ${i.orderId}`}</p></div>
                <Badge variant={i.status === 'open' ? 'warning' : 'success'}>{i.status}</Badge>
              </div>
              <p className="text-sm text-zinc-300">{i.message}</p>
              <div className="flex justify-between items-center pt-2 border-t border-white/[0.06]">
                <span className="text-[11px] text-zinc-500">{formatDate(i.createdAt, true)}</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={async () => { await apiFetch(`/admin/inquiries/${i._id}`, { method: 'PATCH', body: { status: 'replied' } }); load(); }}>Mark Replied</Button>
                  <Button size="sm" variant="danger" onClick={async () => { await apiFetch(`/admin/inquiries/${i._id}`, { method: 'DELETE' }); load(); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
