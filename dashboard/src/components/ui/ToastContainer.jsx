import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useToastState } from '../../hooks/useToast.jsx';
import clsx from 'clsx';

const ICONS = {
  success: { icon: CheckCircle, color: 'text-success', bg: 'bg-success/10 border-success/25' },
  error: { icon: XCircle, color: 'text-error', bg: 'bg-error/10 border-error/25' },
  warning: { icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10 border-warning/25' },
  info: { icon: Info, color: 'text-cyan', bg: 'bg-cyan/10 border-cyan/25' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToastState();

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const cfg = ICONS[toast.type] || ICONS.info;
        const Icon = cfg.icon;

        return (
          <div
            key={toast.id}
            className={clsx(
              'flex items-start gap-3 p-4 rounded-xl border shadow-card',
              'pointer-events-auto backdrop-blur-sm bg-card/95',
              cfg.bg
            )}
          >
            <Icon size={18} className={clsx('mt-0.5 shrink-0', cfg.color)} aria-hidden="true" />
            <p className="text-sm text-text-primary flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-text-muted hover:text-text-primary shrink-0 rounded-md p-0.5"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
