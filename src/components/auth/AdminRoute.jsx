import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, Home, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Strict Role-Based Route Guard for /admin.
 * - Unauthenticated users -> redirected to /login?redirect=/admin
 * - Signed-in non-admin users -> 403 Access Denied screen (cannot access admin controls)
 * - Backend RPCs independently enforce `public.is_admin()` in PostgreSQL.
 */
export default function AdminRoute({ children }) {
  const { user, profile, loading, isSupabaseConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4 py-16">
        <div className="w-full space-y-4 rounded-3xl border border-[#213B33] bg-[#172B25] p-8">
          <div className="skeleton-shimmer h-6 w-56 rounded-lg" />
          <div className="skeleton-shimmer h-36 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div
        data-testid="admin-not-configured"
        className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4 py-16"
      >
        <div className="w-full rounded-3xl border border-[#F5B942]/40 bg-[#172B25] p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#F5B942]" />
          <h1 className="mt-4 font-display text-4xl font-bold text-white">
            Admin Backend Not Configured
          </h1>
          <p className="mt-2 text-sm text-[#9CA3AF]">
            Connect Supabase in <code className="text-[#35D07F]">.env</code> and apply migrations to
            access role-protected admin operations.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-5 py-2.5 text-sm font-bold text-[#101820]"
          >
            <Home className="h-4 w-4" />
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    const redirectTarget = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />;
  }

  if (profile?.role !== 'admin') {
    return (
      <div
        data-testid="admin-access-denied"
        className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-4 py-16"
      >
        <div className="animate-fade-up w-full rounded-3xl border border-rose-500/40 bg-[#172B25] p-8 text-center shadow-2xl sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.22em] text-rose-400">
            403 • Restricted Area
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-bold tracking-wide text-white">
            ADMIN ACCESS REQUIRED
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#9CA3AF]">
            Your account (<strong className="text-white">{user.email}</strong>) has role{' '}
            <code className="rounded bg-[#101820] px-1.5 py-0.5 text-xs text-[#F5B942]">
              {profile?.role || 'customer'}
            </code>
            . Only accounts granted <code className="text-[#35D07F]">admin</code> privileges in the
            database can access the TICKcric Admin Dashboard.
          </p>

          <div className="mt-5 rounded-2xl border border-[#213B33] bg-[#101820] p-4 text-left text-[11px] text-[#9CA3AF]">
            <p className="font-semibold text-white">Project Owner Note (Grant Admin via SQL):</p>
            <code className="mt-1.5 block overflow-x-auto rounded bg-[#172B25] p-2 font-mono text-[10.5px] text-[#35D07F]">
              UPDATE public.profiles SET role = &apos;admin&apos; WHERE email = &apos;{user.email}
              &apos;;
            </code>
          </div>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="btn-book-feedback inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-5 py-2.5 text-sm font-bold text-[#101820]"
            >
              <Home className="h-4 w-4" />
              Return Home
            </Link>
            <Link
              to="/login?redirect=%2Fadmin"
              className="inline-flex items-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#35D07F]/50"
            >
              <LogIn className="h-4 w-4 text-[#35D07F]" />
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
