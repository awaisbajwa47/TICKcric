import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  BarChart3,
  Calendar,
  Tag,
  Armchair,
  Ticket,
  History,
  Plus,
  Edit3,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Ban,
  RotateCcw,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminAuditLogs,
  fetchAdminBookings,
  fetchAdminEnclosures,
  fetchAdminEnclosureSeats,
  fetchAdminMatches,
  fetchAdminStadiumStats,
  manageAdminBooking,
  setAdminSeatsAvailability,
  updateAdminEnclosurePrice,
  upsertAdminMatch,
} from '../services/adminService';

const STADIUM_TABS = [
  {
    id: 'gaddafi-stadium-lahore',
    code: 'GSL',
    name: 'Gaddafi Stadium Lahore',
    city: 'Lahore',
    accentBg: 'bg-[#15994E]',
    accentBorder: 'border-[#35D07F]/50',
    accentText: 'text-[#35D07F]',
  },
  {
    id: 'national-stadium-karachi',
    code: 'NSK',
    name: 'National Stadium Karachi',
    city: 'Karachi',
    accentBg: 'bg-[#1D63D8]',
    accentBorder: 'border-blue-400/50',
    accentText: 'text-blue-300',
  },
  {
    id: 'multan-cricket-stadium',
    code: 'MCS',
    name: 'Multan Cricket Stadium',
    city: 'Multan',
    accentBg: 'bg-[#2F6F62]',
    accentBorder: 'border-teal-400/50',
    accentText: 'text-teal-300',
  },
  {
    id: 'rawalpindi-cricket-stadium',
    code: 'RCS',
    name: 'Rawalpindi Cricket Stadium',
    city: 'Rawalpindi',
    accentBg: 'bg-[#0E5A36]',
    accentBorder: 'border-emerald-400/50',
    accentText: 'text-emerald-300',
  },
];

const NAV_TABS = [
  { id: 'overview', label: 'Overview & Sales', icon: BarChart3 },
  { id: 'matches', label: 'Matches & Schedules', icon: Calendar },
  { id: 'pricing', label: 'Enclosure Prices', icon: Tag },
  { id: 'seats', label: 'Seats & Availability', icon: Armchair },
  { id: 'bookings', label: 'Bookings & Refunds', icon: Ticket },
  { id: 'audit', label: 'Audit Logs', icon: History },
];

function formatDisplayDateFromIso(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function createEmptyMatchForm(stadiumId) {
  return {
    isEditing: false,
    id: '',
    stadiumId,
    series: '',
    category: 'International',
    format: 'T20I',
    homeName: '',
    homeCode: '',
    awayName: '',
    awayCode: '',
    matchDate: '',
    matchTime: '7:00 PM PKT',
    status: 'scheduled',
    lowStock: false,
  };
}

export default function AdminDashboardPage() {
  const { user, profile } = useAuth();
  const [activeStadiumId, setActiveStadiumId] = useState(STADIUM_TABS[0].id);
  const [activeTab, setActiveTab] = useState('overview');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Real database state strictly scoped to `activeStadiumId`
  const [stats, setStats] = useState(null);
  const [matches, setMatches] = useState([]);
  const [enclosures, setEnclosures] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Match Add/Edit Form
  const [matchFormOpen, setMatchFormOpen] = useState(false);
  const [matchForm, setMatchForm] = useState(() => createEmptyMatchForm(STADIUM_TABS[0].id));
  const [savingMatch, setSavingMatch] = useState(false);

  // Enclosure Pricing Drafts
  const [priceDrafts, setPriceDrafts] = useState({});
  const [savingPriceId, setSavingPriceId] = useState(null);

  // Seat Manager State
  const [selectedEnclosureId, setSelectedEnclosureId] = useState('');
  const [seatMatchFilterId, setSeatMatchFilterId] = useState('');
  const [enclosureSeats, setEnclosureSeats] = useState([]);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [updatingSeatKey, setUpdatingSeatKey] = useState(null);

  // Booking Filter & Action State
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [managingBookingId, setManagingBookingId] = useState(null);

  // Audit Log Scope
  const [auditAllStadiums, setAuditAllStadiums] = useState(false);

  const activeStadium =
    STADIUM_TABS.find((s) => s.id === activeStadiumId) || STADIUM_TABS[0];

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? '' : curr)), 4000);
  };

  const loadStadiumData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [statsData, matchesData, enclosuresData, bookingsData, logsData] = await Promise.all([
        fetchAdminStadiumStats(activeStadiumId),
        fetchAdminMatches(activeStadiumId),
        fetchAdminEnclosures(activeStadiumId),
        fetchAdminBookings(activeStadiumId),
        fetchAdminAuditLogs(auditAllStadiums ? null : activeStadiumId),
      ]);

      setStats(statsData);
      setMatches(matchesData);
      setEnclosures(enclosuresData);
      setBookings(bookingsData);
      setAuditLogs(logsData);

      const drafts = {};
      enclosuresData.forEach((enc) => {
        drafts[enc.id] = String(enc.unit_price_pkr);
      });
      setPriceDrafts(drafts);

      setSelectedEnclosureId((prev) =>
        enclosuresData.some((e) => e.id === prev) ? prev : enclosuresData[0]?.id || ''
      );
      setSeatMatchFilterId((prev) =>
        matchesData.some((m) => m.id === prev) ? prev : matchesData[0]?.id || ''
      );
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load admin database records.');
    } finally {
      setLoading(false);
    }
  }, [activeStadiumId, auditAllStadiums]);

  useEffect(() => {
    loadStadiumData();
  }, [loadStadiumData]);

  // Reset stadium-scoped editor state whenever admin switches between GSL and NSK
  const handleSwitchStadium = (nextStadiumId) => {
    if (nextStadiumId === activeStadiumId) return;
    setActiveStadiumId(nextStadiumId);
    setMatchFormOpen(false);
    setMatchForm(createEmptyMatchForm(nextStadiumId));
    setSelectedEnclosureId('');
    setSeatMatchFilterId('');
    setEnclosureSeats([]);
  };

  // Load individual seats whenever selected enclosure or match filter changes
  const loadSeatsForActiveEnclosure = useCallback(async () => {
    if (!selectedEnclosureId || !selectedEnclosureId.startsWith(`${activeStadiumId}:`)) {
      setEnclosureSeats([]);
      return;
    }
    setLoadingSeats(true);
    try {
      const seatRows = await fetchAdminEnclosureSeats({
        stadiumId: activeStadiumId,
        enclosureId: selectedEnclosureId,
        matchId: seatMatchFilterId || null,
      });
      setEnclosureSeats(seatRows);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load enclosure seats.');
    } finally {
      setLoadingSeats(false);
    }
  }, [activeStadiumId, selectedEnclosureId, seatMatchFilterId]);

  useEffect(() => {
    if (activeTab === 'seats') {
      loadSeatsForActiveEnclosure();
    }
  }, [activeTab, loadSeatsForActiveEnclosure]);

  // Group seats by row_label for crisp admin seat management grid
  const seatsByRow = useMemo(() => {
    const map = new Map();
    enclosureSeats.forEach((seat) => {
      if (!map.has(seat.row_label)) map.set(seat.row_label, []);
      map.get(seat.row_label).push(seat);
    });
    return Array.from(map.entries()).map(([rowLabel, seats]) => ({
      rowLabel,
      seats: seats.sort((a, b) => a.seat_number - b.seat_number),
    }));
  }, [enclosureSeats]);

  // Match Add / Edit Handlers
  const openAddMatch = () => {
    setMatchForm(createEmptyMatchForm(activeStadiumId));
    setMatchFormOpen(true);
  };

  const openEditMatch = (m) => {
    setMatchForm({
      isEditing: true,
      id: m.id,
      stadiumId: m.stadium_id,
      series: m.series,
      category: m.category,
      format: m.format,
      homeName: m.home_team?.name || '',
      homeCode: m.home_team?.code || '',
      awayName: m.away_team?.name || '',
      awayCode: m.away_team?.code || '',
      matchDate: m.match_date,
      matchTime: m.match_time,
      status: m.status,
      lowStock: Boolean(m.low_stock),
    });
    setMatchFormOpen(true);
  };

  const handleSaveMatch = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const slugId =
      matchForm.id.trim() ||
      `${matchForm.homeCode || 'home'}-vs-${matchForm.awayCode || 'away'}-${matchForm.matchDate || Date.now()}`
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-');

    if (
      !matchForm.series.trim() ||
      !matchForm.homeName.trim() ||
      !matchForm.homeCode.trim() ||
      !matchForm.awayName.trim() ||
      !matchForm.awayCode.trim() ||
      !matchForm.matchDate
    ) {
      setErrorMsg('Please fill all required match fields (series, teams, codes, and match date).');
      return;
    }

    setSavingMatch(true);
    try {
      await upsertAdminMatch({
        id: slugId,
        stadiumId: matchForm.stadiumId,
        series: matchForm.series,
        category: matchForm.category,
        format: matchForm.format,
        homeName: matchForm.homeName,
        homeCode: matchForm.homeCode,
        awayName: matchForm.awayName,
        awayCode: matchForm.awayCode,
        matchDate: matchForm.matchDate,
        displayDate: formatDisplayDateFromIso(matchForm.matchDate),
        matchTime: matchForm.matchTime,
        status: matchForm.status,
        lowStock: matchForm.lowStock,
      });
      setMatchFormOpen(false);
      notify(matchForm.isEditing ? `Updated match ${slugId}` : `Created match ${slugId}`);
      await loadStadiumData();
    } catch (err) {
      setErrorMsg(err.message || 'Could not save match.');
    } finally {
      setSavingMatch(false);
    }
  };

  // Enclosure Price Update Handler
  const handleSavePrice = async (enc) => {
    const parsed = Number(priceDrafts[enc.id]);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setErrorMsg('Please enter a valid non-negative ticket price in PKR.');
      return;
    }
    setSavingPriceId(enc.id);
    setErrorMsg('');
    try {
      await updateAdminEnclosurePrice({
        stadiumId: activeStadiumId,
        enclosureId: enc.id,
        unitPricePkr: Math.round(parsed),
      });
      notify(`Updated ${enc.name} price to PKR ${Math.round(parsed).toLocaleString()}`);
      await loadStadiumData();
    } catch (err) {
      setErrorMsg(err.message || 'Could not update enclosure price.');
    } finally {
      setSavingPriceId(null);
    }
  };

  // Individual Seat Toggle Handler
  const handleToggleSingleSeat = async (seat) => {
    if (seat.isBookedForMatch) return;
    setUpdatingSeatKey(seat.id);
    setErrorMsg('');
    try {
      await setAdminSeatsAvailability({
        stadiumId: activeStadiumId,
        enclosureId: selectedEnclosureId,
        seatIds: [seat.id],
        isActive: !seat.is_active,
      });
      notify(
        `Seat ${seat.seat_code} set to ${!seat.is_active ? 'Active (Available)' : 'Disabled'}`
      );
      await Promise.all([loadSeatsForActiveEnclosure(), loadStadiumData()]);
    } catch (err) {
      setErrorMsg(err.message || 'Could not update seat availability.');
    } finally {
      setUpdatingSeatKey(null);
    }
  };

  // Row Bulk Toggle Handler
  const handleToggleRowSeats = async (rowLabel, rowSeats, targetActive) => {
    const eligible = rowSeats.filter((s) => !s.isBookedForMatch);
    if (eligible.length === 0) return;
    setUpdatingSeatKey(`row-${rowLabel}`);
    setErrorMsg('');
    try {
      await setAdminSeatsAvailability({
        stadiumId: activeStadiumId,
        enclosureId: selectedEnclosureId,
        seatIds: eligible.map((s) => s.id),
        isActive: targetActive,
      });
      notify(
        `Row ${rowLabel}: set ${eligible.length} seat(s) to ${targetActive ? 'Active' : 'Disabled'}`
      );
      await Promise.all([loadSeatsForActiveEnclosure(), loadStadiumData()]);
    } catch (err) {
      setErrorMsg(err.message || 'Could not update row seats.');
    } finally {
      setUpdatingSeatKey(null);
    }
  };

  // Booking Cancellation & Refund Handler
  const handleBookingAction = async (booking, action) => {
    const label =
      action === 'cancel'
        ? `Cancel booking ${booking.booking_reference} and release its seats?`
        : action === 'cancel_and_refund'
          ? `Cancel booking ${booking.booking_reference}, release seats, and mark payment REFUNDED?`
          : `Mark payment for ${booking.booking_reference} as REFUNDED?`;

    const reason = window.prompt(`${label}\nOptional audit reason:`, 'Admin requested');
    if (reason === null) return;

    setManagingBookingId(booking.id);
    setErrorMsg('');
    try {
      await manageAdminBooking({
        stadiumId: activeStadiumId,
        bookingId: booking.id,
        action,
        reason,
      });
      notify(`Applied "${action}" to ${booking.booking_reference} (audit logged).`);
      await loadStadiumData();
    } catch (err) {
      setErrorMsg(err.message || 'Booking action failed.');
    } finally {
      setManagingBookingId(null);
    }
  };

  const filteredBookings = useMemo(() => {
    if (bookingStatusFilter === 'all') return bookings;
    return bookings.filter((b) => {
      const payment = Array.isArray(b.payments) ? b.payments[0] : b.payments;
      if (bookingStatusFilter === 'refunded') return payment?.payment_status === 'refunded';
      if (bookingStatusFilter === 'cancelled') return b.booking_status === 'cancelled';
      return b.booking_status !== 'cancelled';
    });
  }, [bookings, bookingStatusFilter]);

  return (
    <div
      data-testid="admin-dashboard-page"
      className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Top Admin Header + Strict Stadium Isolation Switcher */}
      <div className="rounded-3xl border border-[#213B33] bg-[#172B25] p-5 shadow-xl sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#35D07F]">
              <ShieldCheck className="h-4 w-4" />
              Admin Control Center • Role: {profile?.role || 'admin'} ({user?.email})
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
              TICKCRIC STADIUM OPERATIONS
            </h1>
          </div>

          {/* Strict Stadium Isolation Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Select stadium workspace"
              className="flex flex-wrap gap-1 rounded-2xl border border-[#2E5247] bg-[#101820] p-1"
            >
              {STADIUM_TABS.map((st) => {
                const active = activeStadiumId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`admin-stadium-tab-${st.code.toLowerCase()}`}
                    onClick={() => handleSwitchStadium(st.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? `${st.accentBg} text-white shadow-md`
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {st.city} ({st.code})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={loadStadiumData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E5247] bg-[#101820] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:border-[#35D07F]/50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#35D07F] ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Unmistakable Stadium Scope Lock Banner */}
        <div
          data-testid="admin-stadium-lock-banner"
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-[#101820]/90 px-4 py-2.5 text-xs ${activeStadium.accentBorder}`}
        >
          <span className="inline-flex items-center gap-2 font-semibold text-white">
            <Lock className={`h-3.5 w-3.5 ${activeStadium.accentText}`} />
            <span>
              Strict Stadium Isolation Active — Editing{' '}
              <strong className={activeStadium.accentText}>{activeStadium.name}</strong> ONLY
            </span>
          </span>
          <span className="text-[11px] text-[#9CA3AF]">
            All matches, enclosure prices, seat edits, and refunds are database-locked to{' '}
            <code className="text-white">{activeStadium.id}</code>.
          </span>
        </div>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            {errorMsg}
          </span>
          <button type="button" onClick={() => setErrorMsg('')} aria-label="Dismiss error">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-2xl border border-[#35D07F]/40 bg-[#35D07F]/15 px-4 py-3 text-xs font-semibold text-[#35D07F]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toastMsg}
        </div>
      )}

      {/* Section Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#213B33] pb-4">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`admin-nav-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'border-[#35D07F] bg-[#35D07F] text-[#101820] shadow-md shadow-[#35D07F]/20'
                  : 'border-[#213B33] bg-[#172B25] text-[#9CA3AF] hover:border-[#35D07F]/40 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}
      {loading && !stats ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-shimmer h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          {/* ==============================================================
              TAB 1: OVERVIEW, BOOKING STATISTICS & REAL TICKET SALES
             ============================================================== */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#213B33] bg-[#172B25] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Matches ({activeStadium.code})
                  </p>
                  <p className="mt-2 font-display text-4xl font-bold text-white">
                    {stats.total_matches}
                  </p>
                  <p className="mt-1 text-xs text-[#35D07F]">
                    {stats.scheduled_matches} scheduled in database
                  </p>
                </div>

                <div className="rounded-2xl border border-[#213B33] bg-[#172B25] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Seats Configured
                  </p>
                  <p className="mt-2 font-display text-4xl font-bold text-white">
                    {Number(stats.active_seats).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    of {Number(stats.total_seats).toLocaleString()} total ({stats.disabled_seats}{' '}
                    disabled)
                  </p>
                </div>

                <div className="rounded-2xl border border-[#213B33] bg-[#172B25] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Active Bookings / Tickets
                  </p>
                  <p className="mt-2 font-display text-4xl font-bold text-white">
                    {stats.active_bookings}{' '}
                    <span className="text-xl text-[#35D07F]">
                      / {stats.active_tickets_sold} seats
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {stats.cancelled_bookings} cancelled • {stats.refunded_count} refunded
                  </p>
                </div>

                <div className="rounded-2xl border border-[#213B33] bg-[#172B25] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Live Paid Sales vs Demo Total
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[#35D07F]">
                    PKR {Number(stats.paid_revenue_pkr).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-[#F5B942]">
                    Demo unpaid total: PKR {Number(stats.demo_revenue_pkr).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Real Sales By Match & By Enclosure Tables */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]">
                  <div className="border-b border-[#213B33] bg-[#101820]/60 px-5 py-3.5">
                    <h2 className="font-display text-xl font-bold tracking-wide text-white">
                      Sales by Match ({activeStadium.code} — Live DB)
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#213B33] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                        <tr>
                          <th className="px-4 py-3">Match</th>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3 text-right">Bookings</th>
                          <th className="px-4 py-3 text-right">Tickets</th>
                          <th className="px-4 py-3 text-right">Total (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#213B33]">
                        {(stats.sales_by_match || []).map((row) => (
                          <tr key={row.match_id} className="hover:bg-[#101820]/40">
                            <td className="px-4 py-3 font-semibold text-white">
                              {row.match_title}{' '}
                              <span className="ml-1 rounded bg-[#101820] px-1.5 py-0.5 text-[10px] text-[#35D07F]">
                                {row.format}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-[#9CA3AF]">{row.display_date}</td>
                            <td className="px-4 py-3 text-right text-white">{row.booking_count}</td>
                            <td className="px-4 py-3 text-right font-semibold text-[#35D07F]">
                              {row.tickets_sold}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-[#F5B942]">
                              PKR {Number(row.total_pkr).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]">
                  <div className="border-b border-[#213B33] bg-[#101820]/60 px-5 py-3.5">
                    <h2 className="font-display text-xl font-bold tracking-wide text-white">
                      Sales by Enclosure ({activeStadium.code} — Live DB)
                    </h2>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 border-b border-[#213B33] bg-[#172B25] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                        <tr>
                          <th className="px-4 py-3">Enclosure</th>
                          <th className="px-4 py-3 text-right">Price</th>
                          <th className="px-4 py-3 text-right">Tickets</th>
                          <th className="px-4 py-3 text-right">Total (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#213B33]">
                        {(stats.sales_by_enclosure || []).map((row) => (
                          <tr key={row.enclosure_id} className="hover:bg-[#101820]/40">
                            <td className="px-4 py-2.5">
                              <p className="font-semibold text-white">{row.enclosure_name}</p>
                              <p className="text-[10px] text-[#9CA3AF]">{row.tier_name}</p>
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-300">
                              PKR {Number(row.unit_price_pkr).toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-[#35D07F]">
                              {row.tickets_sold}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-[#F5B942]">
                              PKR {Number(row.total_pkr).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 2: ADD & EDIT MATCHES AND SCHEDULES
             ============================================================== */}
          {activeTab === 'matches' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Matches &amp; Schedules — {activeStadium.name}
                  </h2>
                  <p className="text-xs text-[#9CA3AF]">
                    Add fixtures or adjust schedules. All changes are recorded in Admin Audit Logs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddMatch}
                  data-testid="admin-add-match-btn"
                  className="btn-book-feedback inline-flex items-center gap-2 rounded-xl bg-[#35D07F] px-4 py-2.5 text-xs font-bold text-[#101820]"
                >
                  <Plus className="h-4 w-4" />
                  Add Match ({activeStadium.code})
                </button>
              </div>

              {matchFormOpen && (
                <form
                  onSubmit={handleSaveMatch}
                  className="rounded-2xl border border-[#35D07F]/40 bg-[#172B25] p-5"
                >
                  <div className="flex items-center justify-between border-b border-[#213B33] pb-3">
                    <h3 className="font-display text-xl font-bold text-white">
                      {matchForm.isEditing ? `Edit Match: ${matchForm.id}` : 'Create New Match'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setMatchFormOpen(false)}
                      className="text-[#9CA3AF] hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Stadium (Locked unless no bookings)
                      </label>
                      <select
                        value={matchForm.stadiumId}
                        onChange={(e) =>
                          setMatchForm((f) => ({ ...f, stadiumId: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      >
                        {STADIUM_TABS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Match Slug ID
                      </label>
                      <input
                        type="text"
                        disabled={matchForm.isEditing}
                        value={matchForm.id}
                        onChange={(e) => setMatchForm((f) => ({ ...f, id: e.target.value }))}
                        placeholder="auto-generated if blank"
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white disabled:opacity-60"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Series Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={matchForm.series}
                        onChange={(e) => setMatchForm((f) => ({ ...f, series: e.target.value }))}
                        placeholder="e.g. Pakistan vs South Africa T20I"
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Category *
                      </label>
                      <select
                        value={matchForm.category}
                        onChange={(e) => setMatchForm((f) => ({ ...f, category: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      >
                        <option value="International">International</option>
                        <option value="PSL">PSL</option>
                        <option value="Domestic">Domestic</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Format *
                      </label>
                      <select
                        value={matchForm.format}
                        onChange={(e) => setMatchForm((f) => ({ ...f, format: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      >
                        <option value="T20I">T20I</option>
                        <option value="ODI">ODI</option>
                        <option value="Test">Test</option>
                        <option value="PSL">PSL</option>
                        <option value="Domestic">Domestic</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Match Status
                      </label>
                      <select
                        value={matchForm.status}
                        onChange={(e) => setMatchForm((f) => ({ ...f, status: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      >
                        <option value="scheduled">scheduled</option>
                        <option value="postponed">postponed</option>
                        <option value="completed">completed</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Home Team Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={matchForm.homeName}
                        onChange={(e) => setMatchForm((f) => ({ ...f, homeName: e.target.value }))}
                        placeholder="Pakistan"
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Home Code *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={matchForm.homeCode}
                        onChange={(e) => setMatchForm((f) => ({ ...f, homeCode: e.target.value }))}
                        placeholder="PAK"
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs uppercase text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Match Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={matchForm.matchDate}
                        onChange={(e) => setMatchForm((f) => ({ ...f, matchDate: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Away Team Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={matchForm.awayName}
                        onChange={(e) => setMatchForm((f) => ({ ...f, awayName: e.target.value }))}
                        placeholder="Australia"
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Away Code *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={matchForm.awayCode}
                        onChange={(e) => setMatchForm((f) => ({ ...f, awayCode: e.target.value }))}
                        placeholder="AUS"
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs uppercase text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-[#9CA3AF]">
                        Match Time *
                      </label>
                      <input
                        type="text"
                        required
                        value={matchForm.matchTime}
                        onChange={(e) => setMatchForm((f) => ({ ...f, matchTime: e.target.value }))}
                        placeholder="7:00 PM PKT"
                        className="mt-1 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3 py-2.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#213B33] pt-4">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                      <input
                        type="checkbox"
                        checked={matchForm.lowStock}
                        onChange={(e) =>
                          setMatchForm((f) => ({ ...f, lowStock: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#35D07F]"
                      />
                      Highlight &ldquo;Few Seats Left&rdquo; badge
                    </label>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setMatchFormOpen(false)}
                        className="rounded-xl border border-[#2E5247] bg-[#101820] px-4 py-2 text-xs font-semibold text-[#9CA3AF] hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingMatch}
                        className="btn-book-feedback inline-flex items-center gap-1.5 rounded-xl bg-[#35D07F] px-5 py-2 text-xs font-bold text-[#101820] disabled:opacity-60"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {savingMatch ? 'Saving...' : 'Save Match'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#213B33] bg-[#101820]/60 text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                      <tr>
                        <th className="px-4 py-3">Match</th>
                        <th className="px-4 py-3">Category / Format</th>
                        <th className="px-4 py-3">Schedule</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#213B33]">
                      {matches.map((m) => (
                        <tr key={m.id} className="hover:bg-[#101820]/40">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-white">
                              {m.home_team?.name} vs {m.away_team?.name}
                            </p>
                            <p className="text-[11px] text-[#9CA3AF]">{m.series}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-200">
                            {m.category} •{' '}
                            <span className="font-semibold text-[#35D07F]">{m.format}</span>
                          </td>
                          <td className="px-4 py-3 text-slate-200">
                            {m.display_date} • {m.match_time}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full border border-[#35D07F]/35 bg-[#35D07F]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#35D07F]">
                              {m.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => openEditMatch(m)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#2E5247] bg-[#101820] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#35D07F]/60"
                            >
                              <Edit3 className="h-3.5 w-3.5 text-[#35D07F]" />
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 3: MANAGE ENCLOSURE TICKET PRICES (STRICTLY PER STADIUM)
             ============================================================== */}
          {activeTab === 'pricing' && (
            <div className="overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]">
              <div className="border-b border-[#213B33] bg-[#101820]/60 px-5 py-4">
                <h2 className="font-display text-2xl font-bold text-white">
                  Enclosure Ticket Prices — {activeStadium.name} ({enclosures.length} Enclosures)
                </h2>
                <p className="text-xs text-[#9CA3AF]">
                  Prices updated here are immediately used by the server-side atomic booking RPC and
                  logged in Audit Logs.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#213B33] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                    <tr>
                      <th className="px-4 py-3">Enclosure</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Gate</th>
                      <th className="px-4 py-3">Unit Price (PKR)</th>
                      <th className="px-4 py-3 text-right">Save</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#213B33]">
                    {enclosures.map((enc) => {
                      const changed = String(enc.unit_price_pkr) !== String(priceDrafts[enc.id]);
                      return (
                        <tr key={enc.id} className="hover:bg-[#101820]/40">
                          <td className="px-4 py-3 font-semibold text-white">{enc.name}</td>
                          <td className="px-4 py-3 text-slate-300">{enc.tier_name}</td>
                          <td className="px-4 py-3 text-[#9CA3AF]">
                            {enc.gate ? `Gate ${enc.gate}` : 'Pavilion / TBA'}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="0"
                              step="100"
                              value={priceDrafts[enc.id] ?? ''}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({ ...prev, [enc.id]: e.target.value }))
                              }
                              className="w-32 rounded-lg border border-[#2E5247] bg-[#101820] px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-[#35D07F]"
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              disabled={!changed || savingPriceId === enc.id}
                              onClick={() => handleSavePrice(enc)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#35D07F] px-3 py-1.5 text-xs font-bold text-[#101820] transition hover:bg-[#4CE093] disabled:cursor-not-allowed disabled:bg-[#213B33] disabled:text-[#9CA3AF]"
                            >
                              <Save className="h-3.5 w-3.5" />
                              {savingPriceId === enc.id ? 'Saving...' : 'Save'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 4: MANAGE INDIVIDUAL SEATS & SEAT AVAILABILITY
             ============================================================== */}
          {activeTab === 'seats' && (
            <div className="space-y-5">
              <div className="grid gap-4 rounded-2xl border border-[#213B33] bg-[#172B25] p-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-seat-enclosure"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]"
                  >
                    1. Select {activeStadium.code} Enclosure
                  </label>
                  <select
                    id="admin-seat-enclosure"
                    value={selectedEnclosureId}
                    onChange={(e) => setSelectedEnclosureId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3.5 py-2.5 text-sm font-medium text-white"
                  >
                    {enclosures.map((enc) => (
                      <option key={enc.id} value={enc.id}>
                        {enc.name} ({enc.tier_name} — PKR {enc.unit_price_pkr.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-seat-match"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]"
                  >
                    2. Overlay Booked Seats For Match
                  </label>
                  <select
                    id="admin-seat-match"
                    value={seatMatchFilterId}
                    onChange={(e) => setSeatMatchFilterId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#2E5247] bg-[#101820] px-3.5 py-2.5 text-sm font-medium text-white"
                  >
                    <option value="">No match overlay (inventory only)</option>
                    {matches.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.home_team?.name} vs {m.away_team?.name} ({m.display_date})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-[#213B33] bg-[#172B25] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#213B33] pb-4 text-xs">
                  <p className="font-semibold text-white">
                    Click any seat to toggle Active / Disabled (Booked customer seats are protected)
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-[#35D07F]">
                      <span className="h-3 w-3 rounded bg-green-600" />
                      Active (Available)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-rose-300">
                      <span className="h-3 w-3 rounded bg-rose-600" />
                      Disabled by Admin
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                      <span className="h-3 w-3 rounded bg-slate-600" />
                      Booked by Customer
                    </span>
                  </div>
                </div>

                {loadingSeats ? (
                  <div className="mt-5 space-y-2">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="skeleton-shimmer h-9 w-full rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5 overflow-x-auto">
                    {seatsByRow.map(({ rowLabel, seats }) => (
                      <div
                        key={rowLabel}
                        className="flex min-w-max items-center justify-between gap-4 rounded-xl border border-[#213B33] bg-[#101820]/70 px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-12 font-mono text-xs font-bold text-[#F5B942]">
                            Row {rowLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {seats.map((seat) => {
                              const isBusy = updatingSeatKey === seat.id;
                              const colorClass = seat.isBookedForMatch
                                ? 'cursor-not-allowed border-slate-500 bg-slate-700 text-slate-300'
                                : seat.is_active
                                  ? 'border-green-400/50 bg-green-600 text-white hover:bg-green-500'
                                  : 'border-rose-400/60 bg-rose-700/80 text-rose-100 hover:bg-rose-600';

                              return (
                                <button
                                  key={seat.id}
                                  type="button"
                                  disabled={seat.isBookedForMatch || Boolean(updatingSeatKey)}
                                  onClick={() => handleToggleSingleSeat(seat)}
                                  title={`${seat.seat_code} — ${
                                    seat.isBookedForMatch
                                      ? 'Booked by customer'
                                      : seat.is_active
                                        ? 'Active (click to disable)'
                                        : 'Disabled (click to enable)'
                                  }`}
                                  className={`flex h-7 w-7 items-center justify-center rounded-md border text-[10px] font-bold transition ${colorClass} ${
                                    isBusy ? 'opacity-50' : ''
                                  }`}
                                >
                                  {seat.seat_number}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={Boolean(updatingSeatKey)}
                            onClick={() => handleToggleRowSeats(rowLabel, seats, true)}
                            className="rounded-lg border border-green-500/40 bg-green-500/10 px-2 py-1 text-[10px] font-semibold text-green-300 hover:bg-green-500/20 disabled:opacity-50"
                          >
                            Enable Row
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(updatingSeatKey)}
                            onClick={() => handleToggleRowSeats(rowLabel, seats, false)}
                            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                          >
                            Disable Row
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 5: CUSTOMER BOOKINGS, CANCELLATIONS & REFUNDS
             ============================================================== */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-white">
                  Customer Bookings — {activeStadium.name} ({filteredBookings.length})
                </h2>

                <div className="inline-flex gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Active' },
                    { id: 'cancelled', label: 'Cancelled' },
                    { id: 'refunded', label: 'Refunded' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setBookingStatusFilter(f.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        bookingStatusFilter === f.id
                          ? 'bg-[#35D07F] text-[#101820]'
                          : 'border border-[#213B33] bg-[#172B25] text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]">
                {filteredBookings.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#9CA3AF]">
                    No customer bookings recorded in the database for {activeStadium.name} matching
                    this filter yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#213B33] bg-[#101820]/60 text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                        <tr>
                          <th className="px-4 py-3">Reference</th>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Match &amp; Enclosure</th>
                          <th className="px-4 py-3">Seats</th>
                          <th className="px-4 py-3 text-right">Total</th>
                          <th className="px-4 py-3">Booking / Payment</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#213B33]">
                        {filteredBookings.map((b) => {
                          const payment = Array.isArray(b.payments) ? b.payments[0] : b.payments;
                          const seatCodes = (b.booking_seats || []).map((s) => s.seat_code);
                          const isCancelled = b.booking_status === 'cancelled';
                          const isRefunded = payment?.payment_status === 'refunded';
                          const busy = managingBookingId === b.id;

                          return (
                            <tr key={b.id} className="hover:bg-[#101820]/40">
                              <td className="px-4 py-3 font-mono font-bold text-[#35D07F]">
                                {b.booking_reference}
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-white">{b.customer_name}</p>
                                <p className="text-[11px] text-[#9CA3AF]">{b.customer_email}</p>
                                <p className="text-[10px] text-[#9CA3AF]">{b.customer_phone}</p>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-white">
                                  {b.matches?.home_team?.name} vs {b.matches?.away_team?.name}
                                </p>
                                <p className="text-[11px] text-[#35D07F]">{b.enclosures?.name}</p>
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-[#F5B942]">
                                {seatCodes.join(', ') || `${b.quantity} seat(s)`}
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-white">
                                PKR {Number(b.total_pkr).toLocaleString()}
                              </td>
                              <td className="px-4 py-3 space-y-1">
                                <span
                                  className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    isCancelled
                                      ? 'bg-rose-500/20 text-rose-300'
                                      : 'bg-[#35D07F]/20 text-[#35D07F]'
                                  }`}
                                >
                                  {b.booking_status}
                                </span>
                                <br />
                                <span className="inline-block rounded bg-[#101820] px-2 py-0.5 font-mono text-[10px] text-[#F5B942]">
                                  pay: {payment?.payment_status || 'unpaid_demo'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex flex-wrap justify-end gap-1.5">
                                  {!isCancelled && (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleBookingAction(b, 'cancel')}
                                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20 disabled:opacity-50"
                                    >
                                      <Ban className="h-3 w-3" />
                                      Cancel
                                    </button>
                                  )}
                                  {!isRefunded && (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() =>
                                        handleBookingAction(
                                          b,
                                          isCancelled ? 'mark_refunded' : 'cancel_and_refund'
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#F5B942]/40 bg-[#F5B942]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F5B942] hover:bg-[#F5B942]/25 disabled:opacity-50"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                      {isCancelled ? 'Mark Refunded' : 'Cancel & Refund'}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 6: IMMUTABLE ADMIN AUDIT LOGS
             ============================================================== */}
          {activeTab === 'audit' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Immutable Admin Audit Logs ({auditLogs.length})
                  </h2>
                  <p className="text-xs text-[#9CA3AF]">
                    Every match edit, price change, seat availability update, cancellation, and
                    refund is recorded automatically on the server.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 rounded-xl border border-[#213B33] bg-[#172B25] px-3.5 py-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={auditAllStadiums}
                    onChange={(e) => setAuditAllStadiums(e.target.checked)}
                    className="h-4 w-4 accent-[#35D07F]"
                  />
                  Show both stadiums (GSL + NSK)
                </label>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#213B33] bg-[#172B25]">
                {auditLogs.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#9CA3AF]">
                    No administrative actions logged yet for this scope.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#213B33] bg-[#101820]/60 text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                        <tr>
                          <th className="px-4 py-3">Timestamp</th>
                          <th className="px-4 py-3">Admin</th>
                          <th className="px-4 py-3">Stadium</th>
                          <th className="px-4 py-3">Action</th>
                          <th className="px-4 py-3">Summary</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#213B33]">
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-[#101820]/40">
                            <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#9CA3AF]">
                              {new Date(log.created_at).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 font-medium text-white">{log.admin_email}</td>
                            <td className="px-4 py-3 text-[11px] text-[#35D07F]">
                              {log.stadium_id === 'national-stadium-karachi' ? 'NSK' : 'GSL'}
                            </td>
                            <td className="px-4 py-3">
                              <span className="rounded-md border border-[#F5B942]/35 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F5B942]">
                                {log.action}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-200">{log.summary}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
