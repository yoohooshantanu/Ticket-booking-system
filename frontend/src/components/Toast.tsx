export type ToastVariant = 'success' | 'error';

export interface ToastState {
  message: string;
  variant: ToastVariant;
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

/**
 * Dismissible notification banner for booking outcomes and feedback.
 */
export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) {
    return null;
  }

  const isError = toast.variant === 'error';
  const styleClasses = isError
    ? 'border-rose-200 bg-rose-50 text-rose-900'
    : 'border-emerald-200 bg-emerald-50 text-emerald-900';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm font-medium shadow-sm ${styleClasses}`}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded-lg px-2 py-1 text-xs font-semibold opacity-80 transition hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        Dismiss
      </button>
    </div>
  );
}
