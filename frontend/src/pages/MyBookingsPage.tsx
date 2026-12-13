/**
 * Placeholder page for user booking history and cancellations (implemented in Part 2).
 */
export function MyBookingsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Your confirmed and cancelled ticket reservations will appear here.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Booking history and self-service cancellations are coming in the next step.
      </div>
    </section>
  );
}
