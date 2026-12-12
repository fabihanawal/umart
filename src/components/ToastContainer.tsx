import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium bg-white ${
            toast.tone === 'error'
              ? 'border-[#DC2626]/30 text-[#DC2626]'
              : toast.tone === 'info'
                ? 'border-[#D4AF37]/50 text-[#1A1A1A]'
                : 'border-[#16A34A]/30 text-[#1A1A1A]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 text-[#DC2626] shrink-0" />
            ) : toast.tone === 'info' ? (
              <Info className="h-4 w-4 text-[#B59024] shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
            )}
            <span className="truncate">{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="নোটিফিকেশন বন্ধ করুন"
            className="text-[#57534E] hover:text-[#1A1A1A] shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
