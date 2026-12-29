import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, FolderOpen, ExternalLink } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { formatINR } from '../../lib/format.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Button, Badge, Modal, LoadingSpinner } from '../../components/UI.jsx';

const EMPTY = {
  title: '',
  shortDescription: '',
  description: '',
  price: '19',
  originalPrice: '',
  category: 'Starter Bundles',
  videoCount: '50',
  fileSize: '',
  coverImageUrl: '',
  previewUrl: '',
  driveUrl: '',
  highlights: '',
  isFeatured: true,
  isBestSeller: false,
  isPublished: true,
};

export default function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch('/admin/products').then((res) => setProducts(res.products || [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      title: p.title || '',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      price: String(p.price || ''),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      category: p.category || '',
      videoCount: String(p.videoCount || 0),
      fileSize: p.fileSize || '',
      coverImageUrl: p.coverImageUrl || '',
      previewUrl: p.previewUrl || '',
      driveUrl: p.driveUrl || '',
      highlights: (p.highlights || []).join('\n'),
      isFeatured: Boolean(p.isFeatured),
      isBestSeller: Boolean(p.isBestSeller),
      isPublished: Boolean(p.isPublished),
    });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
        videoCount: Number(form.videoCount) || 0,
        highlights: form.highlights.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      };
      if (editing) {
        await apiFetch(`/admin/products/${editing._id}`, { method: 'PUT', body: payload });
        toast.success('Bundle updated!');
      } else {
        await apiFetch('/admin/products', { method: 'POST', body: payload });
        toast.success('Bundle created with Google Drive link!');
      }
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePub = async (p) => {
    await apiFetch(`/admin/products/${p._id}`, { method: 'PATCH', body: { isPublished: !p.isPublished } });
    toast.success(p.isPublished ? 'Unpublished' : 'Published!');
    load();
  };

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    await apiFetch(`/admin/products/${p._id}`, { method: 'DELETE' });
    toast.success('Deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Bundles & Google Drive Links</h1>
          <p className="text-sm text-zinc-400">Upload videos to Google Drive, paste the sharing link here — hidden until customers pay!</p>
        </div>
        <Button onClick={openNew}><Plus className="w-4 h-4" /> Add New Bundle</Button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p._id} className="glass-card overflow-hidden flex flex-col">
              <div className="relative aspect-[16/9] bg-surface-800">
                {p.coverImageUrl && <img src={p.coverImageUrl} alt={p.title} className="w-full h-full object-cover" />}
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <Badge variant={p.isPublished ? 'success' : 'warning'}>{p.isPublished ? 'Published' : 'Draft'}</Badge>
                  <Badge variant="brand"><FolderOpen className="w-3 h-3" /> Drive Linked</Badge>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-400">{p.category}</p>
                <h3 className="font-display text-base font-bold text-white line-clamp-1">{p.title}</h3>
                <div className="flex items-center justify-between mt-2 text-xs text-zinc-400">
                  <span className="text-lg font-extrabold text-white">{formatINR(p.price)}</span>
                  <span>{p.videoCount} videos • {p.fileSize || 'HD'}</span>
                </div>
                {p.driveUrl && (
                  <a href={p.driveUrl} target="_blank" rel="noreferrer" className="text-[11px] text-emerald-400 hover:underline mt-2 inline-flex items-center gap-1 truncate">
                    <ExternalLink className="w-3 h-3 shrink-0" /> {p.driveUrl}
                  </a>
                )}
                <div className="mt-auto pt-4 flex gap-2 border-t border-white/[0.06]">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(p)} className="flex-1"><Pencil className="w-3.5 h-3.5" /> Edit</Button>
                  <Button variant="secondary" size="sm" onClick={() => togglePub(p)}>{p.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</Button>
                  <Button variant="danger" size="sm" onClick={() => del(p)}><Trash2 className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? `Edit: ${editing.title}` : 'Add Video Bundle'} subtitle="Your Google Drive URL stays hidden from public APIs until payment is verified." maxWidth="max-w-2xl">
        <form onSubmit={save} className="space-y-4">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <label className="label-dark text-emerald-300 flex items-center gap-1.5"><FolderOpen className="w-3.5 h-3.5" /> Google Drive Folder / ZIP Link (Hidden Until Paid) *</label>
            <input type="url" required className="input-dark" placeholder="https://drive.google.com/drive/folders/..." value={form.driveUrl} onChange={(e) => setForm({ ...form, driveUrl: e.target.value })} />
            <p className="text-[11px] text-zinc-400 mt-1.5">Set Drive sharing to <strong>Anyone with the link → Viewer</strong>.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><label className="label-dark">Bundle Title *</label><input required className="input-dark" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className="label-dark">Selling Price (₹) *</label><input type="number" min="1" required className="input-dark" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
            <div><label className="label-dark">Original Price (Optional ₹)</label><input type="number" min="0" className="input-dark" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} /></div>
            <div><label className="label-dark">Category *</label><input required className="input-dark" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
            <div><label className="label-dark">Video Count</label><input type="number" min="0" className="input-dark" value={form.videoCount} onChange={(e) => setForm({ ...form, videoCount: e.target.value })} /></div>
            <div><label className="label-dark">File Size Label</label><input className="input-dark" placeholder="e.g. 420 MB" value={form.fileSize} onChange={(e) => setForm({ ...form, fileSize: e.target.value })} /></div>
            <div><label className="label-dark">Cover Image URL</label><input type="url" className="input-dark" placeholder="https://..." value={form.coverImageUrl} onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label-dark">Preview Video URL (Optional MP4 / Embed)</label><input type="url" className="input-dark" placeholder="https://...mp4" value={form.previewUrl} onChange={(e) => setForm({ ...form, previewUrl: e.target.value })} /></div>
          </div>
          <div><label className="label-dark">Short Description</label><input className="input-dark" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} /></div>
          <div><label className="label-dark">Full Description *</label><textarea required rows={3} className="input-dark resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><label className="label-dark">Highlights (one per line)</label><textarea rows={3} className="input-dark text-xs resize-none" value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} /></div>
          <div className="flex flex-wrap gap-5">
            {[['isPublished', 'Published'], ['isFeatured', 'Featured'], ['isBestSeller', 'Bestseller']].map(([k, l]) => (
              <label key={k} className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                <input type="checkbox" checked={Boolean(form[k])} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} /> {l}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.08]">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Create Bundle'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
