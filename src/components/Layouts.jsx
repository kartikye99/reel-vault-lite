import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, Navigate } from 'react-router-dom';
import { Menu, X, Play, Instagram, Mail, Lock, ShieldCheck, LayoutDashboard, Package, ShoppingBag, Tag, MessageSquare, Settings, LogOut, ExternalLink, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingSpinner } from './UI.jsx';

export function StoreLayout() {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);

  const nav = [
    { to: '/', label: 'Home' },
    { to: '/bundles', label: 'All Bundles' },
    { to: '/my-orders', label: 'My Orders' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface-950 bg-mesh">
      <header className="sticky top-0 z-40">
        {settings.announcementActive && settings.announcementText && (
          <div className="bg-gradient-to-r from-violet-700 via-purple-600 to-pink-600 text-white text-[11px] sm:text-xs font-semibold py-2 px-4 text-center truncate">
            {settings.announcementText}
          </div>
        )}
        <nav className="glass-panel border-x-0 border-t-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shadow-glow">
                <Play className="w-4 h-4 text-white fill-white ml-0.5" />
              </div>
              <div className="leading-none">
                <span className="font-display text-lg font-bold text-white">{settings.storeName}</span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-violet-300/80 mt-0.5">
                  Drive Delivery
                </span>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {nav.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `px-3.5 py-2 rounded-lg text-sm font-medium ${isActive ? 'text-white bg-white/[0.08]' : 'text-zinc-400 hover:text-white'}`}>
                  {l.label}
                </NavLink>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-2.5">
              <Link to="/bundles" className="rounded-xl btn-gradient px-4 py-2 text-xs font-bold">Shop Now</Link>
            </div>

            <button onClick={() => setOpen((v) => !v)} className="md:hidden w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-zinc-200">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
          {open && (
            <div className="md:hidden border-t border-white/[0.08] bg-surface-950/95 px-4 py-4 space-y-1.5">
              {nav.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-white/[0.05]">
                  {l.label}
                </NavLink>
              ))}
              <Link to="/faq" onClick={() => setOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-semibold text-zinc-300 hover:bg-white/[0.05]">FAQ</Link>
              <Link to="/bundles" onClick={() => setOpen(false)} className="block text-center rounded-xl btn-gradient py-3 text-sm mt-2">Explore Bundles</Link>
            </div>
          )}
        </nav>
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="border-t border-white/[0.08] bg-surface-950/90 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <span className="font-display text-lg font-bold text-white">{settings.storeName}</span>
            <p className="text-sm text-zinc-400">Affordable vertical video bundles with instant Google Drive access right after UPI payment.</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <Lock className="w-3 h-3" /> Razorpay Verified • Digital Only
            </span>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-300 mb-3">Store</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/bundles" className="hover:text-white">All Bundles</Link></li>
              <li><Link to="/my-orders" className="hover:text-white inline-flex items-center gap-1"><Search className="w-3.5 h-3.5" /> Find My Order</Link></li>
              <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-300 mb-3">Policies</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white">Refund Policy</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-white">Digital Delivery Policy</Link></li>
              <li><Link to="/admin/login" className="hover:text-violet-300 inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Admin</Link></li>
            </ul>
          </div>
          <div className="space-y-2.5 text-sm text-zinc-400">
            <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-300 mb-3">Connect & Support</h4>
            <p className="text-xs text-zinc-300 font-semibold">Owner: Kartikye Saini</p>
            <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-2 hover:text-white"><Mail className="w-4 h-4 text-violet-400 shrink-0" /> <span className="truncate">{settings.supportEmail}</span></a>
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-pink-300">
                <Instagram className="w-4 h-4 text-pink-400 shrink-0" /> {settings.instagramHandle}
              </a>
            )}
          </div>
        </div>
        <div className="border-t border-white/[0.06] py-5 text-center text-xs text-zinc-500">
          © {new Date().getFullYear()} {settings.storeName} • Operated by Kartikye Saini • Instant Google Drive delivery in INR
        </div>
      </footer>
    </div>
  );
}

export function AdminGuard({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-surface-950 flex items-center justify-center"><LoadingSpinner label="Checking admin session..." /></div>;
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
}

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const items = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Bundles (Drive Links)', icon: Package },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { to: '/admin/coupons', label: 'Coupons', icon: Tag },
    { to: '/admin/inquiries', label: 'Inquiries', icon: MessageSquare },
    { to: '/admin/settings', label: 'Store Settings', icon: Settings },
  ];

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between">
        <span className="font-display text-base font-bold text-white">{settings.storeName} <span className="text-violet-400 text-xs uppercase ml-1">Lite</span></span>
        <button onClick={() => setOpen(false)} className="lg:hidden text-zinc-400"><X className="w-5 h-5" /></button>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <NavLink key={it.to} to={it.to} end={it.end} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-violet-600/25 text-white border border-violet-500/30' : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'}`}>
              <Icon className="w-4 h-4" /> {it.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/[0.08] space-y-2">
        <Link to="/" target="_blank" className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-zinc-300">
          View Store <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-surface-950/60 border border-white/[0.06]">
          <span className="text-xs text-zinc-300 truncate">{admin?.email}</span>
          <button onClick={() => { logout(); navigate('/admin/login'); }} className="p-1.5 text-zinc-400 hover:text-rose-300"><LogOut className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-950 flex">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/[0.08] bg-surface-900/90 sticky top-0 h-screen">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="relative w-64 bg-surface-900 border-r border-white/10 z-10">{sidebar}</aside>
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 glass-panel border-x-0 border-t-0 flex items-center justify-between">
          <button onClick={() => setOpen(true)} className="text-zinc-200"><Menu className="w-5 h-5" /></button>
          <span className="font-display font-bold text-sm text-white">{settings.storeName} Admin</span>
          <Link to="/" className="text-xs text-violet-400 font-semibold">Store</Link>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"><Outlet /></main>
      </div>
    </div>
  );
}
