import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, ShieldCheck, ShieldAlert, UploadCloud, Database } from 'lucide-react';
import { loadDemoPasses } from '../utils/demoPasses';
import { getTicketStadiumInfo } from '../utils/eTicket';
import { useAuth } from '../context/AuthContext';
import {
  cancelOrRemoveBooking,
  fetchUserBookings,
  migrateLocalPassesToSupabase,
} from '../services/bookingService';
import DigitalTicketCard from '../components/tickets/DigitalTicketCard';
import TicketDetailModal from '../components/tickets/TicketDetailModal';
import PageHeroBanner from '../components/common/PageHeroBanner';

const VENUE_FILTERS = [
  { id: 'all', label: 'All Stadiums' },
  { id: 'gaddafi-stadium-lahore', label: 'Gaddafi Stadium Lahore' },
  { id: 'national-stadium-karachi', label: 'National Stadium Karachi' },
  { id: 'multan-cricket-stadium', label: 'Multan Cricket Stadium' },
  { id: 'rawalpindi-cricket-stadium', label: 'Rawalpindi Cricket Stadium' },
];

export default function MyTicketsPage() {
  const { user, profile, isSupabaseConfigured } = useAuth();
  const [passes, setPasses] = useState(() => loadDemoPasses());
  const [loadingTickets, setLoadingTickets] = useState(Boolean(isSupabaseConfigured && user));
  const [venueFilter, setVenueFilter] = useState('all');
  const [activeDetailPass, setActiveDetailPass] = useState(null);
  const [localMigrationCount, setLocalMigrationCount] = useState(() => loadDemoPasses().length);
  const [migrating, setMigrating] = useState(false);
  const [migrationNote, setMigrationNote] = useState('');

  const reloadTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const list = await fetchUserBookings(user);
      setPasses(list);
      setLocalMigrationCount(loadDemoPasses().length);
    } finally {
      setLoadingTickets(false);
    }
  }, [user]);

  useEffect(() => {
    reloadTickets();
  }, [reloadTickets, isSupabaseConfigured]);

  const counts = useMemo(() => {
    const map = {
      all: passes.length,
      'gaddafi-stadium-lahore': 0,
      'national-stadium-karachi': 0,
      'multan-cricket-stadium': 0,
      'rawalpindi-cricket-stadium': 0,
    };
    passes.forEach((p) => {
      const info = getTicketStadiumInfo(p);
      map[info.stadiumId] = (map[info.stadiumId] || 0) + 1;
    });
    return map;
  }, [passes]);

  const filteredPasses = useMemo(() => {
    if (venueFilter === 'all') return passes;
    return passes.filter((p) => getTicketStadiumInfo(p).stadiumId === venueFilter);
  }, [passes, venueFilter]);

  const handleRemove = async (passId) => {
    const target = passes.find((p) => p.id === passId);
    if (!target) return;
    await cancelOrRemoveBooking(target);
    if (activeDetailPass?.id === passId) {
      setActiveDetailPass(null);
    }
    await reloadTickets();
  };

  const handleMigrateLocal = async () => {
    if (!user || migrating) return;
    setMigrating(true);
    setMigrationNote('');
    try {
      const result = await migrateLocalPassesToSupabase({ user, profile });
      setMigrationNote(
        `Migrated ${result.migrated} local pass${result.migrated === 1 ? '' : 'es'} to Supabase` +
          (result.skipped > 0 ? ` (${result.skipped} skipped due to seat conflicts).` : '.')
      );
      await reloadTickets();
    } finally {
      setMigrating(false);
    }
  };

  const handlePrintTicket = (pass) => {
    setActiveDetailPass(pass);
    setTimeout(() => {
      window.print();
    }, 180);
  };

  return (
    <div>
      {/* Compact Horizontal Match View Banner (~15% viewport height) */}
      <div className="no-print">
        <PageHeroBanner
          eyebrow={isSupabaseConfigured && user ? 'Protected Account Tickets' : 'Digital E-Tickets'}
          title="MY TICKETS"
          subtitle="View your saved cricket e-tickets, QR verification codes, PDF downloads, and print copies."
          action={
            <Link
              to="/matches"
              className="btn-book-feedback inline-flex items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-4 py-2.5 text-xs font-bold text-[#101820]"
            >
              <Calendar className="h-4 w-4" />
              Book Another Demo Ticket
            </Link>
          }
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Safe LocalStorage -> Supabase Migration Banner when signed in */}
        {isSupabaseConfigured && user && localMigrationCount > 0 && (
          <div className="no-print mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#35D07F]/40 bg-[#172B25] p-4 text-xs sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#35D07F]" />
              <p className="text-slate-200">
                Found <strong className="text-white">{localMigrationCount}</strong> locally saved
                demo pass{localMigrationCount === 1 ? '' : 'es'} in this browser. Migrate them
                safely to your Supabase account?
              </p>
            </div>
            <button
              type="button"
              disabled={migrating}
              onClick={handleMigrateLocal}
              className="btn-book-feedback inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#35D07F] px-4 py-2 text-xs font-bold text-[#101820] disabled:opacity-60"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              {migrating ? 'Migrating...' : 'Migrate to Account'}
            </button>
          </div>
        )}

        {migrationNote && (
          <div className="no-print mb-5 rounded-xl border border-[#35D07F]/40 bg-[#35D07F]/10 px-4 py-3 text-xs font-semibold text-[#35D07F]">
            {migrationNote}
          </div>
        )}
      </div>

      {loadingTickets ? (
        <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
          <div className="skeleton-shimmer h-56 w-full rounded-3xl" />
          <div className="skeleton-shimmer h-56 w-full rounded-3xl" />
        </div>
      ) : passes.length === 0 ? (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div
            data-testid="empty-tickets-state"
            className="animate-fade-up rounded-3xl border border-[#213B33] bg-[#172B25] p-8 text-center sm:p-12"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#35D07F]/15 text-[#35D07F]">
              <Ticket className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-3xl font-bold text-white">
              No Demo E-Tickets Yet
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#9CA3AF]">
              Book seats for a fixture at Lahore, Karachi, Multan, or Rawalpindi to
              generate your TICKcric digital e-ticket with a unique verification QR code, PDF
              download, and print view.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/matches"
                className="btn-book-feedback inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-6 py-3 text-sm font-bold text-[#101820]"
              >
                <Calendar className="h-4 w-4" />
                Browse Matches
              </Link>
              <Link
                to="/help"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#35D07F]/50"
              >
                <ShieldCheck className="h-4 w-4 text-[#35D07F]" />
                Help &amp; FAQ
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-2 sm:px-6 lg:px-8">
          {/* Prominent Demo Limitations Banner */}
          <div
            role="note"
            className="no-print flex items-start gap-3 rounded-2xl border border-[#F5B942]/35 bg-[#F5B942]/10 p-4 text-xs leading-relaxed text-amber-100"
          >
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F5B942]" />
            <div>
              <p className="font-semibold text-white">
                Demonstration E-Tickets — Not Valid for Official Stadium Entry
              </p>
              <p className="mt-1 text-amber-100/90">
                {isSupabaseConfigured && user
                  ? 'Bookings below are synced with your Supabase account (payment status: unpaid_demo). '
                  : 'All passes listed below are TICKcric demonstration tickets stored locally in your browser. '}
                Each QR code encodes only an opaque demo booking verification identifier (never
                customer personal information) and is <strong>not accepted</strong> by official PCB
                or stadium turnstiles.
              </p>
            </div>
          </div>

          {/* Venue Filter Bar */}
          <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap gap-2">
              {VENUE_FILTERS.map((filter) => {
                const active = venueFilter === filter.id;
                const count = counts[filter.id] || 0;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setVenueFilter(filter.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[#35D07F] bg-[#35D07F]/20 text-white'
                        : 'border-[#213B33] bg-[#172B25] text-[#9CA3AF] hover:border-[#35D07F]/40 hover:text-white'
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active ? 'bg-[#35D07F] text-[#101820]' : 'bg-[#101820] text-[#9CA3AF]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#9CA3AF]">
              Showing <strong className="text-white">{filteredPasses.length}</strong> of{' '}
              <strong className="text-white">{passes.length}</strong> saved demo ticket
              {passes.length === 1 ? '' : 's'}
            </p>
          </div>

          {/* Ticket List */}
          {filteredPasses.length === 0 ? (
            <div className="no-print mt-8 rounded-3xl border border-dashed border-[#213B33] bg-[#172B25]/50 p-10 text-center">
              <p className="font-display text-2xl font-bold text-white">
                No Demo Tickets For This Stadium Yet
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Switch back to All Stadiums or browse fixtures to generate a demo e-ticket for this
                venue.
              </p>
              <button
                type="button"
                onClick={() => setVenueFilter('all')}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-2 text-xs font-semibold text-[#35D07F] hover:border-[#35D07F]/60"
              >
                Show All Saved Tickets
              </button>
            </div>
          ) : (
            <div className={`mt-6 space-y-6 ${activeDetailPass ? 'print-hide-list' : ''}`}>
              {filteredPasses.map((pass, idx) => (
                <div
                  key={pass.id}
                  className="animate-fade-up"
                  style={{ animationDelay: `${Math.min(idx, 6) * 100}ms` }}
                >
                  <DigitalTicketCard
                    pass={pass}
                    variant="preview"
                    onOpenDetails={setActiveDetailPass}
                    onPrint={handlePrintTicket}
                    onRemove={handleRemove}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Full Ticket Details Modal */}
          <TicketDetailModal
            pass={activeDetailPass}
            onClose={() => setActiveDetailPass(null)}
            onPrint={() => window.print()}
          />
        </div>
      )}
    </div>
  );
}
