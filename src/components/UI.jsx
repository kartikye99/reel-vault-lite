import { Loader2, ChevronDown, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export function Button({ children, variant = 'primary', size = 'md', loading, disabled, className = '', type = 'button', ...props }) {
  const variants = {
    primary: 'btn-gradient',
    secondary: 'bg-white/[0.07] hover:bg-white/[0.12] text-zinc-100 border border-white/10',
    danger: 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30',
    ghost: 'bg-transparent hover:bg-white/[0.06] text-zinc-300',
  };
  const sizes = { sm: 'text-xs px-3 py-2', md: 'text-sm px-4 py-2.5', lg: 'text-base px-6 py-3.5' };
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Badge({ children, variant = 'default', className = '' }) {
  const map = {
    default: 'bg-white/[0.07] text-zinc-200 border-white/10',
    brand: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    success: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    warning: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    danger: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    info: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${map[variant] || map.default} ${className}`}>
      {children}
    </span>
  );
}

export function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const el = (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-zinc-400">
      <Loader2 className="w-7 h-7 animate-spin text-violet-400" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
  return fullScreen ? <div className="min-h-[60vh] flex items-center justify-center">{el}</div> : el;
}

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-2xl border border-white/10 bg-surface-900 shadow-2xl animate-fade-up`}>
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
          <div>
            {title && <h3 className="text-lg font-bold text-white">{title}</h3>}
            {subtitle && <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Accordion({ items = [] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={`rounded-2xl border transition-all ${isOpen ? 'border-violet-500/40 bg-surface-850/90' : 'border-white/[0.08] bg-surface-900/60'}`}>
            <button onClick={() => setOpen(isOpen ? -1 : i)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
              <span className="font-semibold text-sm sm:text-base text-zinc-100">{item.question}</span>
              <ChevronDown className={`w-5 h-5 text-violet-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && <div className="px-5 pb-5 pt-3 text-sm text-zinc-400 border-t border-white/[0.05] leading-relaxed">{item.answer}</div>}
          </div>
        );
      })}
    </div>
  );
}
