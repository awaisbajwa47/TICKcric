import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  LogOut,
  Save,
  CheckCircle2,
  AlertCircle,
  Database,
  UploadCloud,
  Ticket,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loadDemoPasses } from '../utils/demoPasses';
import { migrateLocalPassesToSupabase } from '../services/bookingService';

export default function ProfilePage() {
  const { user, profile, isSupabaseConfigured, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [localPassesCount, setLocalPassesCount] = useState(() => loadDemoPasses().length);
  const [migrating, setMigrating] = useState(false);
  const [migrationReport, setMigrationReport] = useState(null);

  useEffect(() => {
    setFullName(profile?.full_name || user?.user_metadata?.full_name || '');
    setPhone(profile?.phone || user?.user_metadata?.phone || '');
  }, [profile, user]);

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div
          data-testid="profile-setup-notice"
          className="rounded-3xl border border-[#F5B942]/40 bg-[#172B25] p-8 text-center"
        >
          <Database className="mx-auto h-10 w-10 text-[#F5B942]" />
          <h1 className="mt-4 font-display text-4xl font-bold text-white">
            Supabase Account Profile
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#9CA3AF]">
            Add <code className="rounded bg-[#101820] px-1.5 py-0.5 text-[#35D07F]">VITE_SUPABASE_URL</code>{' '}
            and{' '}
            <code className="rounded bg-[#101820] px-1.5 py-0.5 text-[#35D07F]">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            to <code className="rounded bg-[#101820] px-1.5 py-0.5 text-[#35D07F]">.env</code> and
            run the migrations in{' '}
            <code className="rounded bg-[#101820] px-1.5 py-0.5 text-[#35D07F]">
              supabase/migrations/
            </code>{' '}
            to enable live accounts, profile syncing, and cloud bookings.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/my-tickets"
              className="btn-book-feedback inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-5 py-2.5 text-sm font-bold text-[#101820]"
            >
              <Ticket className="h-4 w-4" />
              View Local Demo Tickets ({localPassesCount})
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    if (fullName.trim().length < 2) {
      setErrorMsg('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await updateProfile({ fullName, phone });
      if (error) {
        setErrorMsg(error.message || 'Unable to update profile.');
      } else {
        setStatusMsg('Profile updated successfully.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const handleMigrateLocal = async () => {
    if (!user || migrating) return;
    setMigrating(true);
    setMigrationReport(null);
    try {
      const result = await migrateLocalPassesToSupabase({
        user,
        profile,
      });
      setMigrationReport(result);
      setLocalPassesCount(loadDemoPasses().length);
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#213B33] pb-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#35D07F]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected Profile • Role: {profile?.role || 'customer'}
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-bold tracking-wide text-white">
            MY PROFILE
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              data-testid="profile-admin-btn"
              className="inline-flex items-center gap-2 rounded-xl border border-[#F5B942]/45 bg-[#F5B942]/15 px-4 py-2.5 text-xs font-bold text-[#F5B942] transition hover:bg-[#F5B942]/25"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            data-testid="profile-logout-btn"
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Profile Details Form */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border border-[#213B33] bg-[#172B25] p-6 lg:col-span-7"
        >
          <h2 className="font-display text-2xl font-bold text-white">Account Information</h2>

          <div>
            <label
              htmlFor="profile-email"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
            >
              <Mail className="h-3.5 w-3.5 text-[#35D07F]" />
              Email (Verified Login)
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user?.email || profile?.email || ''}
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-[#213B33] bg-[#101820]/60 px-4 py-3 text-sm text-[#9CA3AF]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-name"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
            >
              <User className="h-3.5 w-3.5 text-[#35D07F]" />
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-sm text-white outline-none focus:border-[#35D07F]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]"
            >
              <Phone className="h-3.5 w-3.5 text-[#35D07F]" />
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300-1234567"
              className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-3 text-sm text-white outline-none focus:border-[#35D07F]"
            />
          </div>

          {errorMsg && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
              <AlertCircle className="h-4 w-4" />
              {errorMsg}
            </p>
          )}
          {statusMsg && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#35D07F]">
              <CheckCircle2 className="h-4 w-4" />
              {statusMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-book-feedback inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-5 py-3 text-sm font-bold text-[#101820] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Safe LocalStorage -> Supabase Migration Panel */}
        <div className="space-y-4 rounded-3xl border border-[#213B33] bg-[#172B25] p-6 lg:col-span-5">
          <h2 className="font-display text-2xl font-bold text-white">Local Demo Migration</h2>
          <p className="text-xs leading-relaxed text-[#9CA3AF]">
            Safely migrate locally saved demo passes from this browser into your Supabase account
            without losing data. Any seat already claimed on the server is skipped cleanly.
          </p>

          <div className="rounded-2xl border border-[#213B33] bg-[#101820] p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#9CA3AF]">Local Browser Demo Passes</span>
              <span className="font-display text-lg font-bold text-[#F5B942]">
                {localPassesCount}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={localPassesCount === 0 || migrating}
            onClick={handleMigrateLocal}
            data-testid="migrate-local-passes-btn"
            className="btn-book-feedback flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-4 py-3 text-xs font-bold text-[#101820] disabled:cursor-not-allowed disabled:bg-[#213B33] disabled:text-[#9CA3AF]"
          >
            <UploadCloud className="h-4 w-4" />
            {migrating
              ? 'Migrating to Supabase...'
              : localPassesCount > 0
                ? `Migrate ${localPassesCount} Local Pass${localPassesCount > 1 ? 'es' : ''}`
                : 'No Local Passes Pending'}
          </button>

          {migrationReport && (
            <div className="rounded-2xl border border-[#35D07F]/35 bg-[#101820] p-3.5 text-xs text-slate-200">
              <p className="font-semibold text-[#35D07F]">
                Migration Complete: {migrationReport.migrated} imported, {migrationReport.skipped}{' '}
                skipped
              </p>
              {migrationReport.errors.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-amber-300">
                  {migrationReport.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <Link
            to="/my-tickets"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#35D07F]/50"
          >
            <Ticket className="h-4 w-4 text-[#35D07F]" />
            Open My Tickets
          </Link>
        </div>
      </div>
    </div>
  );
}
