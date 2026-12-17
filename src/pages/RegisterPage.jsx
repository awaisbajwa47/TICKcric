import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  UserPlus,
  User,
  Mail,
  Phone,
  Lock,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateCustomerInfo } from '../utils/checkoutSession';

export default function RegisterPage() {
  const { signUp, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/my-tickets';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const validation = validateCustomerInfo({ fullName, email, phone });
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      setErrorMsg(firstError);
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await signUp({
        fullName: validation.cleaned.fullName,
        email: validation.cleaned.email,
        phone: validation.cleaned.phone,
        password,
      });

      if (error) {
        setErrorMsg(error.message || 'Registration failed. Please try again.');
        return;
      }

      if (data?.session) {
        navigate(redirectTo, { replace: true });
      } else {
        setSuccessMsg(
          'Account created! Please check your email inbox to confirm your address before signing in.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12 sm:px-6">
      <div
        data-testid="register-page"
        className="animate-fade-up w-full rounded-3xl border border-[#213B33] bg-[#172B25] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D07F]/15 text-[#35D07F]">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#35D07F]">
              Create Account
            </p>
            <h1 className="font-display text-3xl font-bold tracking-wide text-white">REGISTER</h1>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div
            role="note"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F5B942]/40 bg-[#F5B942]/10 p-3.5 text-xs leading-relaxed text-amber-100"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]" />
            <p>
              <strong className="text-white">Supabase not connected yet:</strong> Configure{' '}
              <code className="rounded bg-[#101820] px-1 text-[#35D07F]">VITE_SUPABASE_URL</code>{' '}
              and{' '}
              <code className="rounded bg-[#101820] px-1 text-[#35D07F]">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              in <code className="rounded bg-[#101820] px-1 text-[#35D07F]">.env</code> to activate
              user registration.
            </p>
          </div>
        )}

        {successMsg ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#35D07F]/40 bg-[#35D07F]/10 p-4 text-xs text-emerald-100">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#35D07F]" />
              <p className="leading-relaxed">{successMsg}</p>
            </div>
            <Link
              to="/login"
              className="btn-book-feedback inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-4 py-2.5 text-xs font-bold text-[#101820]"
            >
              Go to Sign In
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-full-name"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
              >
                <User className="h-3.5 w-3.5 text-[#35D07F]" />
                Full Name
              </label>
              <input
                id="reg-full-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ali Raza"
                className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-sm text-white placeholder-[#9CA3AF] outline-none focus:border-[#35D07F]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
              >
                <Mail className="h-3.5 w-3.5 text-[#35D07F]" />
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ali@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-sm text-white placeholder-[#9CA3AF] outline-none focus:border-[#35D07F]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
              >
                <Phone className="h-3.5 w-3.5 text-[#35D07F]" />
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-sm text-white placeholder-[#9CA3AF] outline-none focus:border-[#35D07F]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
              >
                <Lock className="h-3.5 w-3.5 text-[#35D07F]" />
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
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
              data-testid="register-submit-btn"
              className="btn-book-feedback flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-5 py-3 text-sm font-bold text-[#101820] disabled:cursor-not-allowed disabled:bg-[#213B33] disabled:text-[#9CA3AF]"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#9CA3AF]">
          Already have an account?{' '}
          <Link
            to={`/login${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-[#35D07F] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
