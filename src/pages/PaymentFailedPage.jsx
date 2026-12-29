import { Link, useLocation } from 'react-router-dom';
import { XCircle, RotateCcw } from 'lucide-react';

export default function PaymentFailedPage() {
  const { state = {} } = useLocation();
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="glass-card p-8 border-rose-500/30">
        <XCircle className="w-12 h-12 text-rose-400 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold text-white">Payment Failed</h1>
        <p className="text-sm text-zinc-400 mt-2">{state.reason || 'Payment was not completed. The Google Drive link remains locked.'}</p>
        {state.orderId && <p className="text-xs font-mono text-zinc-300 mt-4">Ref: {state.orderId}</p>}
        <Link to={state.slug ? `/checkout/${state.slug}` : '/bundles'} className="mt-6 inline-flex items-center gap-2 rounded-xl btn-gradient px-6 py-3 text-sm font-bold">
          <RotateCcw className="w-4 h-4" /> Try Again
        </Link>
      </div>
    </div>
  );
}
