import { useState } from 'react';
import { Send, CheckCircle2, Mail, Instagram, User } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from '../components/UI.jsx';

export default function ContactPage() {
  const { settings } = useStore();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', orderId: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await apiFetch('/inquiries', { method: 'POST', body: form });
      setDone(true);
      toast.success('Message sent!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
      <h1 className="font-display text-3xl font-bold text-white mb-2">Contact Support</h1>
      <p className="text-sm text-zinc-400 mb-5">Need help with a Drive link or payment? Reach out anytime.</p>
      <div className="glass-card p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-300">
        <span className="inline-flex items-center gap-2"><User className="w-4 h-4 text-violet-400" /> <strong>Kartikye Saini</strong></span>
        <a href={`mailto:${settings.supportEmail}`} className="inline-flex items-center gap-2 text-violet-300 hover:underline"><Mail className="w-4 h-4" /> {settings.supportEmail}</a>
        {settings.instagramUrl && (
          <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-pink-300 hover:underline"><Instagram className="w-4 h-4" /> {settings.instagramHandle}</a>
        )}
      </div>
      <div className="glass-card p-6">
        {done ? (
          <div className="text-center py-8">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <h2 className="font-bold text-white text-lg">Message Received!</h2>
            <p className="text-sm text-zinc-400 mt-1">We’ll reply to your email shortly.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="label-dark">Name *</label><input required className="input-dark" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><label className="label-dark">Email *</label><input type="email" required className="input-dark" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="label-dark">Order ID (Optional)</label><input className="input-dark font-mono" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} /></div>
              <div><label className="label-dark">Subject *</label><input required className="input-dark" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
            </div>
            <div><label className="label-dark">Message *</label><textarea required rows={4} className="input-dark resize-none" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
            <Button type="submit" loading={sending} className="w-full sm:w-auto"><Send className="w-4 h-4" /> Send Message</Button>
          </form>
        )}
      </div>
    </div>
  );
}
