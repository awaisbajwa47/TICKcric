import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, HelpCircle, Compass } from 'lucide-react';

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <div
      data-testid="not-found-page"
      className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8"
    >
      <div className="animate-fade-up w-full rounded-3xl border border-[#213B33] bg-[#172B25] p-8 shadow-2xl shadow-black/40 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D07F]/35 bg-[#35D07F]/15 text-[#35D07F]">
          <Compass className="h-8 w-8" />
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#F5B942]">
          Error 404 • Page Not Found
        </p>

        <h1 className="mt-2 font-display text-6xl font-bold tracking-wider text-white sm:text-7xl">
          404 — OUT OF BOUNDS
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          We couldn&apos;t find the page{' '}
          <code className="rounded bg-[#101820] px-2 py-0.5 text-xs text-[#35D07F]">
            {pathname}
          </code>
          . The match link may have expired or the URL might have a typo.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            data-testid="not-found-home-btn"
            className="btn-book-feedback inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-6 py-3 text-sm font-bold text-[#101820] shadow-lg shadow-[#35D07F]/20 sm:w-auto"
          >
            <Home className="h-4 w-4" />
            Return Home
          </Link>

          <Link
            to="/matches"
            data-testid="not-found-matches-btn"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#35D07F]/60 sm:w-auto"
          >
            <Calendar className="h-4 w-4 text-[#35D07F]" />
            Browse Matches
          </Link>
        </div>

        <div className="mt-6 border-t border-[#213B33] pt-5">
          <Link
            to="/help"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF] transition hover:text-[#35D07F]"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Need help finding a match or ticket? Visit Help &amp; FAQ
          </Link>
        </div>
      </div>
    </div>
  );
}
