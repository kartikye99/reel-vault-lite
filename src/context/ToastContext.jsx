import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const remove = useCallback((id) => setToasts((p) => p.filter((t) => t.id !== id)), []);
  const show = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((p) => [...p.slice(-2), { id, message, type }]);
      setTimeout(() => remove(id), 4200);
    },
    [remove]
  );

  return (
    <ToastContext.Provider
      value={{
        success: (m) => show(m, 'success'),
        error: (m) => show(m, 'error'),
        info: (m) => show(m, 'info'),
      }}
    >
      {children}
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[100] flex flex-col gap-2 sm:max-w-sm pointer-events-none">
        {toasts.map((t) => {
          const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
          const color =
            t.type === 'success'
              ? 'border-emerald-500/40 text-emerald-100'
              : t.type === 'error'
              ? 'border-rose-500/40 text-rose-100'
              : 'border-violet-500/40 text-zinc-100';
          return (
            <div key={t.id} className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-surface-900/95 px-4 py-3 shadow-2xl backdrop-blur-xl animate-fade-up ${color}`}>
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${t.type === 'success' ? 'text-emerald-400' : t.type === 'error' ? 'text-rose-400' : 'text-violet-400'}`} />
              <p className="text-sm font-medium flex-1">{t.message}</p>
              <button onClick={() => remove(t.id)} className="text-zinc-500 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
