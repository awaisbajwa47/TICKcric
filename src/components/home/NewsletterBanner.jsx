import { useState } from 'react';
import { BellRing, CheckCircle2 } from 'lucide-react';

export default function NewsletterBanner() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/90 via-slate-900 to-slate-950 p-8 sm:p-12">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <BellRing className="h-3.5 w-3.5" />
              Priority Ticket Alerts
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              Get Notified When National Stadium Karachi Reopens (50,000 Seats)
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Be first in line for HBL PSL 12 drops, international series tickets, and the March
              2027 Karachi Phase 2 grand reopening.
            </p>
          </div>

          <div className="w-full max-w-md">
            {submitted ? (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-sm text-emerald-200">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <span>You&apos;re on the list! We&apos;ll alert you as soon as tickets drop.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-white placeholder-slate-400 outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Notify Me
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
