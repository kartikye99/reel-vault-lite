import { Link } from 'react-router-dom';
import { Play, Film, HardDrive, ArrowRight, Flame } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../lib/format.js';
import { Modal, Button } from './UI.jsx';

export function ProductCard({ product, onPreview }) {
  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <article className="group glass-card-hover overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-800">
        {product.coverImageUrl ? (
          <img src={product.coverImageUrl} alt={product.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-violet-950 to-pink-950 flex items-center justify-center">
            <Film className="w-10 h-10 text-violet-400/50" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-950/90 via-surface-950/20 to-transparent" />
        <div className="absolute top-3 left-3 right-3 flex justify-between gap-2">
          {product.isBestSeller ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold uppercase text-zinc-950">
              <Flame className="w-3 h-3" /> Bestseller
            </span>
          ) : <span />}
          {discount > 0 && (
            <span className="rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-extrabold text-zinc-950">{discount}% OFF</span>
          )}
        </div>
        <span className="absolute bottom-3 left-3 rounded-md bg-black/65 border border-white/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur-md">
          Google Drive
        </span>
        {product.previewUrl && onPreview && (
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); onPreview(product); }}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/70 hover:bg-violet-600 border border-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md"
          >
            <Play className="w-3 h-3 fill-current" /> Preview
          </button>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-400">{product.category}</p>
        <Link to={`/bundle/${product.slug}`}>
          <h3 className="font-display text-base sm:text-lg font-bold text-white mt-0.5 line-clamp-2 hover:text-violet-300 transition-colors">{product.title}</h3>
        </Link>
        {product.shortDescription && <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 line-clamp-2">{product.shortDescription}</p>}

        <div className="flex flex-wrap gap-3 mt-3 text-xs text-zinc-400">
          {product.videoCount > 0 && <span className="inline-flex items-center gap-1"><Film className="w-3.5 h-3.5 text-violet-400" /> {product.videoCount} videos</span>}
          {product.fileSize && <span className="inline-flex items-center gap-1"><HardDrive className="w-3.5 h-3.5 text-pink-400" /> {product.fileSize}</span>}
        </div>

        <div className="mt-auto pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-white">{formatINR(product.price)}</span>
              {product.originalPrice > product.price && <span className="text-xs text-zinc-500 line-through">{formatINR(product.originalPrice)}</span>}
            </div>
            <span className="text-[10px] text-emerald-400 font-medium">Instant Drive Link</span>
          </div>
          <Link to={`/checkout/${product.slug}`} className="inline-flex items-center gap-1.5 rounded-xl btn-gradient px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap">
            Buy Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PreviewModal({ product, onClose }) {
  if (!product) return null;
  const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(product.previewUrl || '');
  return (
    <Modal open={Boolean(product)} onClose={onClose} title={product.title} subtitle={`Sample preview • ${product.videoCount} videos`} maxWidth="max-w-2xl">
      <div className="rounded-xl overflow-hidden bg-black border border-white/10 aspect-video">
        {isVideo ? (
          <video src={product.previewUrl} poster={product.coverImageUrl} controls autoPlay playsInline className="w-full h-full object-contain" />
        ) : (
          <iframe src={product.previewUrl} title={product.title} className="w-full h-full" allow="autoplay; fullscreen" allowFullScreen />
        )}
      </div>
      <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-white/[0.08]">
        <span className="text-xl font-extrabold text-white">{formatINR(product.price)}</span>
        <Link to={`/checkout/${product.slug}`} onClick={onClose}><Button>Buy Now</Button></Link>
      </div>
    </Modal>
  );
}
