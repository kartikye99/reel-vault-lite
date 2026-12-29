import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, ShieldCheck, FolderOpen, Smartphone, Star, Instagram, Copy, Flame, Film } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ProductCard, PreviewModal } from '../components/ProductCard.jsx';
import { Accordion, LoadingSpinner } from '../components/UI.jsx';

export default function HomePage() {
  const { settings } = useStore();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    apiFetch('/products?sort=bestselling&limit=6')
      .then((res) => setProducts(res.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Instant Google Drive Access • Starting at ₹19
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]">
            {settings.heroHeadline?.includes('Affordable Prices') ? (
              <>
                {settings.heroHeadline.replace('Affordable Prices', '')}
                <span className="gradient-text-vivid">Affordable Prices</span>
              </>
            ) : settings.heroHeadline}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-zinc-300/90 max-w-2xl mx-auto leading-relaxed">
            {settings.heroSubheadline}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3.5">
            <Link to="/bundles" className="inline-flex items-center justify-center gap-2 rounded-xl btn-gradient px-8 py-4 text-base font-bold">
              Shop Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/my-orders" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 px-7 py-4 text-base font-semibold text-zinc-100">
              <FolderOpen className="w-4 h-4 text-violet-400" /> Access My Order
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto text-left">
            {[
              { icon: Zap, label: 'Instant Link', sub: 'Auto unlocked' },
              { icon: ShieldCheck, label: 'Secure UPI', sub: 'Razorpay verified' },
              { icon: Film, label: '9:16 HD Clips', sub: 'No watermarks' },
              { icon: Smartphone, label: 'Phone Ready', sub: 'Opens in Drive' },
            ].map((it) => {
              const Icon = it.icon;
              return (
                <div key={it.label} className="rounded-xl bg-surface-900/75 border border-white/[0.08] p-3 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/15 text-violet-300 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{it.label}</p>
                    <p className="text-[11px] text-zinc-400 truncate">{it.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Promo */}
      {settings.promoBannerActive && settings.promoBannerTitle && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="rounded-2xl bg-gradient-to-r from-violet-900/50 via-purple-900/40 to-pink-900/50 border border-violet-500/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-pink-300 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> {settings.promoBannerTitle}
              </p>
              <p className="text-base sm:text-lg font-bold text-white mt-1">{settings.promoBannerText}</p>
            </div>
            {settings.promoBannerCode && (
              <button
                onClick={() => { navigator.clipboard?.writeText(settings.promoBannerCode); toast.success(`Copied ${settings.promoBannerCode}`); }}
                className="inline-flex items-center gap-2 rounded-xl bg-black/40 border border-dashed border-violet-300/60 px-4 py-2.5 text-sm font-mono font-bold text-violet-200 shrink-0"
              >
                {settings.promoBannerCode} <Copy className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* Bundles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400 mb-1.5">Collections</p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white">Popular Video Bundles</h2>
          </div>
          <Link to="/bundles" className="text-sm font-semibold text-violet-300 hover:text-white inline-flex items-center gap-1 shrink-0">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? <LoadingSpinner label="Loading bundles..." /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => <ProductCard key={p._id} product={p} onPreview={setPreview} />)}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-8">Get Your Videos in 3 Easy Steps</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { n: '01', t: 'Choose a Bundle', d: 'Pick from affordable vertical video packs starting at ₹19 and watch the sample preview.' },
            { n: '02', t: 'Pay via UPI / Card', d: 'Quick guest checkout with just your email — verified securely by Razorpay.' },
            { n: '03', t: 'Open Google Drive', d: 'Your private Drive link unlocks immediately after payment so you can download clips anytime.' },
          ].map((s) => (
            <div key={s.n} className="glass-card p-6">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-bold text-sm flex items-center justify-center mb-4">{s.n}</div>
              <h3 className="font-display text-lg font-bold text-white">{s.t}</h3>
              <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      {settings.testimonials?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-8">Loved by Reels Creators</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {settings.testimonials.map((t, i) => (
              <div key={i} className="glass-card p-6">
                <div className="flex gap-1 text-amber-400 mb-3">{Array.from({ length: t.rating || 5 }).map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}</div>
                <p className="text-sm text-zinc-200 leading-relaxed">“{t.quote}”</p>
                <p className="text-sm font-bold text-white mt-4">{t.name} <span className="text-xs font-normal text-zinc-400">{t.handle}</span></p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      {settings.faqs?.length > 0 && (
        <section className="max-w-3xl mx-auto px-4 sm:px-6 mt-20">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-8">Frequently Asked Questions</h2>
          <Accordion items={settings.faqs} />
        </section>
      )}

      {/* Instagram */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="rounded-3xl border border-pink-500/25 bg-gradient-to-br from-violet-950/70 via-surface-900 to-pink-950/70 p-8 sm:p-12 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-violet-600 flex items-center justify-center mb-4">
            <Instagram className="w-6 h-6 text-white" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Follow Us on Instagram</h2>
          <p className="text-sm text-zinc-300 mt-2">Daily clip previews & exclusive ₹19 flash drops at <strong>{settings.instagramHandle}</strong></p>
          <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 px-7 py-3 text-sm font-bold text-white">
            <Instagram className="w-4 h-4" /> Follow {settings.instagramHandle}
          </a>
        </div>
      </section>

      <PreviewModal product={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
