import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useToastState } from '../../hooks/useToast.jsx';
import clsx from 'clsx';

const ICONS = {
  success: { icon: CheckCircle, color: 'text-success', bg: 'bg-success/10 border-success/20' },
  error: { icon: XCircle, color: 'text-error', bg: 'bg-error/10 border-error/20' },
  warning: { icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10 border-warning/20' },
  info: { icon: Info, color: 'text-cyan', bg: 'bg-cyan/10 border-cyan/20' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToastState();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        const cfg = ICONS[toast.type] || ICONS.info;
        const Icon = cfg.icon;

        return (
          <div
            key={toast.id}
            className={clsx(
              'flex items-start gap-3 p-4 rounded-xl border shadow-card',
              'pointer-events-auto backdrop-blur-sm',
              'animate-in slide-in-from-right-5 fade-in duration-300',
              cfg.bg
            )}
          >
            <Icon size={18} className={clsx('mt-0.5 shrink-0', cfg.color)} />
            <p className="text-sm text-text-primary flex-1">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-text-muted hover:text-text-primary shrink-0"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
