import type { ReactNode } from 'react';
import { LockIcon, TicketIcon } from './Icons';

interface AuthCardShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/**
 * Shared centered authentication card with subtle ticket line-art background motifs, brand header, and security footer.
 */
export function AuthCardShell({ title, subtitle, children, footer }: AuthCardShellProps) {
  return (
    <section className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center overflow-hidden py-10">
      {/* Subtle Decorative Ticket Line-Art Motifs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <TicketIcon className="absolute top-10 left-[8%] h-20 w-20 -rotate-12 text-slate-300/45" />
        <TicketIcon className="absolute top-20 right-[10%] h-16 w-16 rotate-12 text-slate-300/40" />
        <TicketIcon className="absolute bottom-14 left-[14%] h-24 w-24 rotate-15 text-slate-300/35" />
        <TicketIcon className="absolute right-[16%] bottom-16 h-14 w-14 -rotate-18 text-slate-300/40" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <TicketIcon className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold text-slate-600">TicketBox</span>
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{subtitle}</p>

        <div className="mt-6">{children}</div>

        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-center">
          <div className="text-sm text-slate-500">{footer}</div>
          <p className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <LockIcon className="h-3.5 w-3.5" />
            <span>Secure encrypted connection</span>
          </p>
        </div>
      </div>
    </section>
  );
}
