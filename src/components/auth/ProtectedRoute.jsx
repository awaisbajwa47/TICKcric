import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Protects authenticated routes (e.g., My Tickets, Profile).
 * - When Supabase is configured: requires a signed-in session; redirects guests to /login?redirect=...
 * - When Supabase is NOT configured yet: if `allowLocalDemoFallback` is true (e.g. My Tickets),
 *   keeps local demo passes accessible without crashing; otherwise renders children so the page can
 *   show a clean Supabase setup prompt.
 */
export default function ProtectedRoute({ children, allowLocalDemoFallback = false }) {
  const { user, loading, isSupabaseConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-3xl items-center justify-center px-4 py-16">
        <div className="w-full space-y-4 rounded-3xl border border-[#213B33] bg-[#172B25] p-8">
          <div className="skeleton-shimmer h-6 w-48 rounded-lg" />
          <div className="skeleton-shimmer h-28 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isSupabaseConfigured && !user) {
    const redirectTarget = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />;
  }

  if (!isSupabaseConfigured && !allowLocalDemoFallback && !user) {
    return children;
  }

  return children;
}
