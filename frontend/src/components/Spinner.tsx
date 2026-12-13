interface SpinnerProps {
  label?: string;
}

/**
 * Accessible loading indicator for async views and submissions.
 */
export function Spinner({ label = 'Loading...' }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-12 text-slate-600"
    >
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"
      />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
