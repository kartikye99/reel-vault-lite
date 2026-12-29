import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Button, LoadingSpinner } from '../../components/UI.jsx';

export default function AdminSettingsPage() {
  const { setSettings } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch('/admin/settings').then((r) => setForm(r.settings));
  }, []);

  if (!form) return <LoadingSpinner />;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch('/admin/settings', { method: 'PUT', body: form });
      setSettings(res.settings);
      toast.success('Settings saved!');
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="space-y-6 max-w-3xl">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Store Settings</h1>
        <Button type="submit" loading={saving}><Save className="w-4 h-4" /> Save</Button>
      </div>
      <div className="glass-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label-dark">Store Name</label><input className="input-dark" value={form.storeName || ''} onChange={(e) => setForm({ ...form, storeName: e.target.value })} /></div>
          <div><label className="label-dark">Support Email</label><input className="input-dark" value={form.supportEmail || ''} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} /></div>
          <div><label className="label-dark">Instagram Handle</label><input className="input-dark" value={form.instagramHandle || ''} onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })} /></div>
          <div><label className="label-dark">Instagram URL</label><input className="input-dark" value={form.instagramUrl || ''} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} /></div>
        </div>
        <div><label className="label-dark">Hero Headline</label><input className="input-dark" value={form.heroHeadline || ''} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} /></div>
        <div><label className="label-dark">Hero Subheadline</label><textarea rows={2} className="input-dark resize-none" value={form.heroSubheadline || ''} onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })} /></div>
        <div><label className="label-dark">Announcement Bar</label><input className="input-dark" value={form.announcementText || ''} onChange={(e) => setForm({ ...form, announcementText: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label-dark">Promo Title</label><input className="input-dark" value={form.promoBannerTitle || ''} onChange={(e) => setForm({ ...form, promoBannerTitle: e.target.value })} /></div>
          <div><label className="label-dark">Promo Code</label><input className="input-dark font-mono uppercase" value={form.promoBannerCode || ''} onChange={(e) => setForm({ ...form, promoBannerCode: e.target.value.toUpperCase() })} /></div>
        </div>
        <div><label className="label-dark">Promo Text</label><input className="input-dark" value={form.promoBannerText || ''} onChange={(e) => setForm({ ...form, promoBannerText: e.target.value })} /></div>
      </div>
    </form>
  );
}
