import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Button } from '../../components/UI.jsx';

export default function AdminLoginPage() {
  const { login, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAdmin) navigate('/admin', { replace: true });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome to Admin Studio!');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 bg-mesh flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white mb-5"><ArrowLeft className="w-3.5 h-3.5" /> Back to Store</Link>
        <div className="glass-card p-7 border-violet-500/25">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center text-white mb-4"><ShieldCheck className="w-5 h-5" /></div>
          <h1 className="font-display text-2xl font-bold text-white">Admin Login</h1>
          <p className="text-xs text-zinc-400 mt-1 mb-6">Manage Google Drive bundles, orders, coupons & settings.</p>
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label-dark">Email</label><div className="relative"><Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" /><input type="email" required className="input-dark pl-10" value={email} onChange={(e) => setEmail(e.target.value)} /></div></div>
            <div><label className="label-dark">Password</label><div className="relative"><Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" /><input type="password" required className="input-dark pl-10" value={password} onChange={(e) => setPassword(e.target.value)} /></div></div>
            <Button type="submit" loading={loading} size="lg" className="w-full">Sign In</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
