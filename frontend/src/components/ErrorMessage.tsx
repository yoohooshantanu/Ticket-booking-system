interface ErrorMessageProps {
  message: string | null;
}

/**
 * Displays an accessible inline error banner when an API or form error occurs.
 */
export function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
    >
      {message}
    </div>
  );
}
