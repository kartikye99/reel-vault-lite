import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Film, HardDrive, FolderOpen, Play, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { formatINR, getDiscountPercent } from '../lib/format.js';
import { Badge, LoadingSpinner } from '../components/UI.jsx';
import { ProductCard, PreviewModal } from '../components/ProductCard.jsx';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/products/${encodeURIComponent(slug)}`)
      .then((res) => { setProduct(res.product); setRelated(res.related || []); })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingSpinner fullScreen />;
  if (!product) return <div className="py-24 text-center text-zinc-400">Bundle not found. <Link to="/bundles" className="text-violet-400 underline">Back</Link></div>;

  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-28 sm:pb-16">
      <Link to="/bundles" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white mb-6">
        <ArrowLeft className="w-4 h-4" /> All Bundles
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-[4/3] bg-surface-900">
            <img src={product.coverImageUrl} alt={product.title} className="w-full h-full object-cover" />
            {product.previewUrl && (
              <button onClick={() => setPreviewOpen(true)} className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition-colors">
                <span className="inline-flex items-center gap-2 rounded-full bg-black/75 border border-white/25 px-5 py-3 text-sm font-bold text-white"><Play className="w-4 h-4 fill-current" /> Watch Preview</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="glass-card p-3.5"><Film className="w-5 h-5 text-violet-400 mx-auto mb-1" /><p className="font-bold text-white">{product.videoCount}</p><p className="text-[11px] text-zinc-400">Videos</p></div>
            <div className="glass-card p-3.5"><HardDrive className="w-5 h-5 text-pink-400 mx-auto mb-1" /><p className="font-bold text-white">{product.fileSize || 'HD'}</p><p className="text-[11px] text-zinc-400">Size</p></div>
            <div className="glass-card p-3.5"><FolderOpen className="w-5 h-5 text-emerald-400 mx-auto mb-1" /><p className="font-bold text-white">Drive</p><p className="text-[11px] text-zinc-400">Instant Link</p></div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant="brand">{product.category}</Badge>
            {discount > 0 && <Badge variant="success">{discount}% OFF</Badge>}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">{product.title}</h1>
          <p className="text-zinc-300 leading-relaxed">{product.description}</p>

          <div className="glass-card p-5 border-violet-500/25">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold text-white">{formatINR(product.price)}</span>
              {product.originalPrice > product.price && <span className="text-lg text-zinc-500 line-through">{formatINR(product.originalPrice)}</span>}
            </div>
            <Link to={`/checkout/${product.slug}`} className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl btn-gradient py-4 text-base font-bold">
              Buy Now & Get Drive Link <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-xs text-zinc-400 mt-3 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified via Razorpay • UPI, GPay, PhonePe, Cards
            </p>
          </div>

          {product.highlights?.length > 0 && (
            <ul className="space-y-2">
              {product.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-zinc-200"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> {h}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-white mb-5">More Bundles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
      <PreviewModal product={previewOpen ? product : null} onClose={() => setPreviewOpen(false)} />
    </div>
  );
}
