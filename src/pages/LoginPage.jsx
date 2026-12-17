import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, Mail, Lock, AlertCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { signIn, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/my-tickets';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Please enter your password (at least 6 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await signIn({ email, password });
      if (error) {
        setErrorMsg(error.message || 'Unable to sign in. Please verify your credentials.');
        return;
      }
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12 sm:px-6">
      <div
        data-testid="login-page"
        className="animate-fade-up w-full rounded-3xl border border-[#213B33] bg-[#172B25] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D07F]/15 text-[#35D07F]">
            <LogIn className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#35D07F]">
              TICKcric Account
            </p>
            <h1 className="font-display text-3xl font-bold tracking-wide text-white">SIGN IN</h1>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div
            role="note"
            data-testid="supabase-not-configured-notice"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F5B942]/40 bg-[#F5B942]/10 p-3.5 text-xs leading-relaxed text-amber-100"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]" />
            <p>
              <strong className="text-white">Supabase not connected yet:</strong> Copy{' '}
              <code className="rounded bg-[#101820] px-1 text-[#35D07F]">.env.example</code> to{' '}
              <code className="rounded bg-[#101820] px-1 text-[#35D07F]">.env</code> with your
              Supabase URL and public anon key, then run the SQL migrations in{' '}
              <code className="rounded bg-[#101820] px-1 text-[#35D07F]">supabase/migrations/</code>.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
            >
              <Mail className="h-3.5 w-3.5 text-[#35D07F]" />
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-sm text-white placeholder-[#9CA3AF] outline-none focus:border-[#35D07F]"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
            >
              <Lock className="h-3.5 w-3.5 text-[#35D07F]" />
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-sm text-white placeholder-[#9CA3AF] outline-none focus:border-[#35D07F]"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="animate-field-shake flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-medium text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            data-testid="login-submit-btn"
            className="btn-book-feedback flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-5 py-3 text-sm font-bold text-[#101820] disabled:cursor-not-allowed disabled:bg-[#213B33] disabled:text-[#9CA3AF]"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#9CA3AF]">
          New to TICKcric?{' '}
          <Link
            to={`/register${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-[#35D07F] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
