import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  AlertTriangle,
  Armchair,
} from 'lucide-react';
import { getMatchById } from '../data/matches';
import { getStadiumById, getTierMeta } from '../data/stadiums';
import {
  MAX_SEATS_PER_BOOKING,
  generateEnclosureSeating,
  findBestAdjacentSeats,
} from '../utils/seatingGenerator';
import { loadDemoPasses, saveDemoPass } from '../utils/demoPasses';
import { loadCheckoutDraft, saveCheckoutDraft } from '../utils/checkoutSession';
import { fetchBookedSeatCodes } from '../services/bookingService';
import SeatGrid from '../components/seating/SeatGrid';
import SeatPreview from '../components/seating/SeatPreview';
import BookingSummary from '../components/seating/BookingSummary';
import ErrorBoundary, { MissingResourceCard } from '../components/common/ErrorBoundary';
import TeamFlag from '../components/common/TeamFlag';

export default function SeatSelectionPage() {
  const { matchId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const match = getMatchById(matchId);
  const stadium = match ? getStadiumById(match.stadiumId) : null;
  const layout = stadium?.layout || [];

  const restoredDraft = useMemo(() => {
    if (!location.state?.restoreCheckoutDraft || !match || !stadium) return null;
    const draft = location.state?.restoredDraft || loadCheckoutDraft();
    if (draft && draft.matchId === match.id && draft.stadiumId === stadium.id) {
      return draft;
    }
    return null;
  }, [location.state, match, stadium]);

  const requestedEnclosureId = searchParams.get('enclosure') || restoredDraft?.segmentId;
  const activeSegment =
    layout.find((seg) => seg.id === requestedEnclosureId) || layout[1] || layout[0] || null;

  const [selectedSeats, setSelectedSeats] = useState(() =>
    restoredDraft && restoredDraft.segmentId === activeSegment?.id
      ? restoredDraft.selectedSeats || []
      : []
  );
  const [previewSeatUid, setPreviewSeatUid] = useState(() =>
    restoredDraft && restoredDraft.segmentId === activeSegment?.id
      ? restoredDraft.selectedSeats?.[0]?.uid || null
      : null
  );
  const [savedPass, setSavedPass] = useState(null);
  const [passesVersion, setPassesVersion] = useState(0);

  const scopeKey = `${matchId || ''}|${activeSegment?.id || ''}`;
  const prevScopeKeyRef = useRef(scopeKey);

  useEffect(() => {
    if (prevScopeKeyRef.current !== scopeKey) {
      prevScopeKeyRef.current = scopeKey;
      setSelectedSeats([]);
      setPreviewSeatUid(null);
      setSavedPass(null);
    }
  }, [scopeKey]);

  const [serverBookedSeats, setServerBookedSeats] = useState([]);

  useEffect(() => {
    if (!match || !stadium || !activeSegment) {
      setServerBookedSeats([]);
      return undefined;
    }
    let active = true;
    fetchBookedSeatCodes({
      matchId: match.id,
      stadiumId: stadium.id,
      segmentId: activeSegment.id,
      enclosureName: activeSegment.name,
    }).then((codes) => {
      if (active) setServerBookedSeats(codes);
    });
    return () => {
      active = false;
    };
  }, [match, stadium, activeSegment, passesVersion]);

  const userBookedSeats = useMemo(() => {
    if (!match || !stadium || !activeSegment) return [];
    const localCodes = loadDemoPasses()
      .filter(
        (p) =>
          p.matchId === match.id &&
          (!p.stadiumId || p.stadiumId === stadium.id) &&
          (p.segmentId === activeSegment.id || p.enclosure === activeSegment.name) &&
          Array.isArray(p.seats)
      )
      .flatMap((p) => p.seats);
    return Array.from(new Set([...localCodes, ...serverBookedSeats]));
  }, [match, stadium, activeSegment, passesVersion, serverBookedSeats]);

  const seating = useMemo(() => {
    if (!stadium || !activeSegment || !match) {
      return {
        sections: [],
        totalSeats: 0,
        availableSeats: 0,
        bookedSeats: 0,
        unavailableSeats: 0,
        unitPrice: 0,
      };
    }
    return generateEnclosureSeating({
      stadium,
      segment: activeSegment,
      matchId: match.id,
      tierKey: activeSegment.tier,
      userBookedSeats,
    });
  }, [stadium, activeSegment, match, userBookedSeats]);

  const previewSeat = useMemo(() => {
    if (!previewSeatUid) return null;
    for (const sec of seating.sections) {
      for (const row of sec.rows) {
        const found = row.seats.find((s) => s.uid === previewSeatUid);
        if (found) return found;
      }
    }
    return null;
  }, [seating.sections, previewSeatUid]);

  if (!match) {
    return (
      <MissingResourceCard
        testId="invalid-match-card"
        title="Match Not Found"
        message={`We could not locate a fixture matching "${matchId}". Please choose an upcoming match to select your seats.`}
      />
    );
  }

  if (!stadium || !activeSegment) {
    return (
      <MissingResourceCard
        testId="missing-stadium-card"
        title="Stadium Seating Unavailable"
        message="Seating data for this venue is currently unavailable. Please choose another match."
      />
    );
  }

  const tierMeta = getTierMeta(stadium.id, activeSegment.tier);
  const matchTitle = `${match.homeTeam.name} vs ${match.awayTeam.name}`;

  const handleEnclosureChange = (segmentId) => {
    setSearchParams({ enclosure: segmentId }, { replace: true });
  };

  const handleToggleSeat = (seat) => {
    if (!seat || seat.status !== 'available') return;
    if (seat.stadiumId !== stadium.id) return;
    setPreviewSeatUid(seat.uid);
    setSavedPass(null);
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.uid === seat.uid);
      if (exists) return prev.filter((s) => s.uid !== seat.uid);
      if (prev.length >= MAX_SEATS_PER_BOOKING) return prev;
      return [...prev, seat].sort((a, b) =>
        a.row === b.row ? a.number - b.number : a.row.localeCompare(b.row)
      );
    });
  };

  const handleAutoPick = (count) => {
    const picked = findBestAdjacentSeats(seating.sections, count);
    if (picked.length > 0) {
      setSelectedSeats(picked);
      setPreviewSeatUid(picked[0].uid);
      setSavedPass(null);
    }
  };

  const handleConfirmBooking = ({ attendeeName, attendeeEmail, attendeePhone }) => {
    if (selectedSeats.length === 0) return;
    const uniqueRows = Array.from(new Set(selectedSeats.map((s) => s.row)));
    const totalPrice = selectedSeats.reduce(
      (sum, seat) => sum + (seat.unitPrice ?? seating.unitPrice),
      0
    );
    const pass = {
      id: `demo-seat-${Date.now()}`,
      matchId: match.id,
      stadiumId: stadium.id,
      segmentId: activeSegment.id,
      series: match.series,
      format: match.format,
      matchTitle,
      flags: `${match.homeTeam.flag} vs ${match.awayTeam.flag}`,
      stadiumName: stadium.name,
      city: stadium.city,
      displayDate: match.displayDate,
      time: match.time,
      tierName: tierMeta.label,
      tierColor: activeSegment.seatColor || tierMeta.hex || '#15994E',
      enclosure: activeSegment.name,
      gate: activeSegment.gate || null,
      quantity: selectedSeats.length,
      unitPrice: seating.unitPrice,
      totalPrice,
      rows: uniqueRows,
      seats: selectedSeats.map((s) => s.id),
      seatUids: selectedSeats.map((s) => s.uid),
      attendeeName,
      attendeeEmail,
      attendeePhone,
      createdAt: new Date().toISOString(),
    };
    saveDemoPass(pass);
    setSavedPass(pass);
    setSelectedSeats([]);
    setPassesVersion((v) => v + 1);
  };

  const handleProceedToCheckout = () => {
    if (selectedSeats.length === 0) return;
    const draft = {
      stadiumId: stadium.id,
      stadiumName: stadium.name,
      stadiumCity: stadium.city,
      matchId: match.id,
      matchTitle,
      series: match.series,
      format: match.format,
      flags: `${match.homeTeam.flag} vs ${match.awayTeam.flag}`,
      displayDate: match.displayDate,
      time: match.time,
      tierId: null,
      tierName: tierMeta.label,
      tierColor: activeSegment.seatColor || tierMeta.hex || '#15994E',
      segmentId: activeSegment.id,
      optionValue: activeSegment.id,
      enclosure: activeSegment.name,
      gate: activeSegment.gate || null,
      selectedSeats,
      unitPrice: seating.unitPrice,
      returnPath: `${location.pathname}?enclosure=${encodeURIComponent(activeSegment.id)}`,
    };
    saveCheckoutDraft(draft);
    navigate('/checkout', { state: { checkoutDraft: draft } });
  };

  const isPreviewSeatSelected = Boolean(
    previewSeat && selectedSeats.some((s) => s.uid === previewSeat.uid)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/matches/${match.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to 3D Stadium &amp; Match Page
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
          <Armchair className="h-3.5 w-3.5" />
          Individual Seat &amp; Row Selection
        </span>
      </div>

      {/* Match & Enclosure Bar */}
      <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              {match.format} • {match.series}
            </span>
            <h1 className="mt-2 flex flex-wrap items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
              <span className="h-5 w-7 overflow-hidden rounded border border-white/20 shadow">
                <TeamFlag code={match.homeTeam.code} title={match.homeTeam.name} />
              </span>
              <span>{match.homeTeam.name}</span>
              <span className="text-[#35D07F]">VS</span>
              <span>{match.awayTeam.name}</span>
              <span className="h-5 w-7 overflow-hidden rounded border border-white/20 shadow">
                <TeamFlag code={match.awayTeam.code} title={match.awayTeam.name} />
              </span>
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                {stadium.name}, {stadium.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                {match.displayDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                {match.time}
              </span>
            </div>
          </div>

          <div className="w-full lg:w-80">
            <label
              htmlFor="seat-enclosure-switcher"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Switch Enclosure ({layout.length} stands)
            </label>
            <select
              id="seat-enclosure-switcher"
              value={activeSegment.id}
              onChange={(e) => handleEnclosureChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-medium text-white outline-none focus:border-emerald-500"
            >
              {layout.map((seg) => {
                const segTier = getTierMeta(stadium.id, seg.tier);
                return (
                  <option key={seg.id} value={seg.id}>
                    {seg.name} — {segTier.label}
                    {seg.gate ? ` (Gate ${seg.gate})` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {stadium.statusTone === 'amber' && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            <strong className="text-white">Pre-demolition schematic:</strong>{' '}
            {stadium.renovationUpdate}
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ErrorBoundary
            variant="section"
            resetKey={`${match.id}-${activeSegment.id}`}
            title="Seat Map Error"
            message="The seating layout ran into an issue. Click Try Again to reload it."
          >
            <SeatGrid
              stadiumName={stadium.name}
              enclosureName={activeSegment.name}
              enclosureNote={activeSegment.note}
              sections={seating.sections}
              counts={seating}
              selectedSeats={selectedSeats}
              onToggleSeat={handleToggleSeat}
              onHoverSeat={(seat) => setPreviewSeatUid(seat.uid)}
              onAutoPick={handleAutoPick}
              onClear={() => setSelectedSeats([])}
              maxSeats={MAX_SEATS_PER_BOOKING}
            />
          </ErrorBoundary>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            <SeatPreview
              stadium={stadium}
              enclosureName={activeSegment.name}
              tierName={tierMeta.label}
              seat={previewSeat}
              isSelected={isPreviewSeatSelected}
              atLimit={selectedSeats.length >= MAX_SEATS_PER_BOOKING}
              onBookSeat={handleToggleSeat}
            />

            <BookingSummary
              stadium={stadium}
              matchTitle={matchTitle}
              tierName={tierMeta.label}
              tierColor={activeSegment.seatColor || tierMeta.hex}
              enclosureName={activeSegment.name}
              gate={activeSegment.gate || null}
              enclosureNote={activeSegment.note}
              selectedSeats={selectedSeats}
              onRemoveSeat={handleToggleSeat}
              unitPrice={seating.unitPrice}
              maxSeats={MAX_SEATS_PER_BOOKING}
              savedPass={savedPass}
              onConfirmBooking={handleConfirmBooking}
              onProceedToCheckout={handleProceedToCheckout}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
