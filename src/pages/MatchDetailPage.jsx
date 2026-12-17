import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import { getMatchById } from '../data/matches';
import { getStadiumById, getTierMeta } from '../data/stadiums';
import SeatPreview from '../components/seating/SeatPreview';
import BookingSummary from '../components/seating/BookingSummary';
import SafeStadium3D from '../components/stadium/SafeStadium3D';
import ErrorBoundary, { MissingResourceCard } from '../components/common/ErrorBoundary';
import TeamFlag from '../components/common/TeamFlag';
import {
  MAX_SEATS_PER_BOOKING,
  generateEnclosureSeating,
  findBestAdjacentSeats,
} from '../utils/seatingGenerator';
import { loadDemoPasses, saveDemoPass } from '../utils/demoPasses';
import { loadCheckoutDraft, saveCheckoutDraft } from '../utils/checkoutSession';
import { fetchBookedSeatCodes } from '../services/bookingService';

function normalizeName(name) {
  return name.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
}

function slugifyOption(label) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Builds deterministic, uniquely-keyed enclosure options for a ticket tier,
 * linking each selectable option directly to its layout `segmentId`.
 */
function buildTierOptions(stadium, tier) {
  const layout = stadium.layout || [];
  const options = [];
  const seenValues = new Set();

  const pushOption = (value, label, segmentId) => {
    if (seenValues.has(value)) return;
    seenValues.add(value);
    options.push({ value, label, segmentId });
  };

  const hasExplicitMainPavilion = tier.enclosures.some((enc) =>
    normalizeName(enc).includes('main pavilion')
  );
  const mainPavilionSeg = layout.find((seg) => seg.id === 'main-pavilion');
  if (tier.colorKey === 'pavilion' && mainPavilionSeg && !hasExplicitMainPavilion) {
    pushOption(mainPavilionSeg.id, mainPavilionSeg.name, mainPavilionSeg.id);
  }

  tier.enclosures.forEach((enc) => {
    const norm = normalizeName(enc);

    if (norm === 'gallery') {
      const galleries = layout
        .filter((seg) => seg.id.startsWith('gallery-'))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      if (galleries.length > 0) {
        galleries.forEach((g) => pushOption(g.id, g.name, g.id));
        return;
      }
    }

    const exactSeg = layout.find((seg) => normalizeName(seg.name) === norm);
    if (exactSeg) {
      pushOption(exactSeg.id, enc, exactSeg.id);
      return;
    }

    if (norm.includes('far end') && stadium.modelConfig?.farEndBuilding) {
      pushOption('far-end-pavilion', enc, 'far-end-pavilion');
      return;
    }

    if ((norm.includes('hospitality') || norm.includes('pavilion')) && mainPavilionSeg) {
      pushOption(slugifyOption(enc), enc, mainPavilionSeg.id);
      return;
    }

    pushOption(slugifyOption(enc), enc, null);
  });

  return options;
}

/**
 * Returns every layout segment `tier` that belongs to the active ticket category
 * so none of its stands/pavilions are mistakenly dimmed.
 */
function getHighlightTiersForCategory(stadium, tier, tierOptions) {
  const layout = stadium.layout || [];
  const tiers = new Set([tier.colorKey]);
  tierOptions.forEach((opt) => {
    if (!opt.segmentId) return;
    const seg = layout.find((s) => s.id === opt.segmentId);
    if (seg) tiers.add(seg.tier);
  });
  return Array.from(tiers);
}

export default function MatchDetailPage() {
  const { matchId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const match = getMatchById(matchId);
  const stadium = match ? getStadiumById(match.stadiumId) : null;

  const tierOptionsMap = useMemo(() => {
    if (!stadium) return {};
    const map = {};
    stadium.tiers.forEach((tier) => {
      map[tier.id] = buildTierOptions(stadium, tier);
    });
    return map;
  }, [stadium]);

  const restoredDraft = useMemo(() => {
    if (!location.state?.restoreCheckoutDraft || !match || !stadium) return null;
    const draft = location.state?.restoredDraft || loadCheckoutDraft();
    if (draft && draft.matchId === match.id && draft.stadiumId === stadium.id) {
      return draft;
    }
    return null;
  }, [location.state, match, stadium]);

  const initialTierId =
    (restoredDraft?.tierId && tierOptionsMap[restoredDraft.tierId] && restoredDraft.tierId) ||
    stadium?.tiers[0]?.id ||
    '';
  const initialOptionValue =
    (restoredDraft?.optionValue &&
      tierOptionsMap[initialTierId]?.some((o) => o.value === restoredDraft.optionValue) &&
      restoredDraft.optionValue) ||
    (initialTierId && tierOptionsMap[initialTierId]?.[0]?.value) ||
    '';

  const [selectedTierId, setSelectedTierId] = useState(initialTierId);
  const [selectedOptionValue, setSelectedOptionValue] = useState(initialOptionValue);
  const [previewSeatUid, setPreviewSeatUid] = useState(
    () => restoredDraft?.selectedSeats?.[0]?.uid || null
  );
  const [selectedSeats, setSelectedSeats] = useState(() => restoredDraft?.selectedSeats || []);
  const [reservedPass, setReservedPass] = useState(null);
  const [passesVersion, setPassesVersion] = useState(0);

  const prevMatchIdRef = useRef(matchId);

  useEffect(() => {
    if (!stadium) return;
    if (prevMatchIdRef.current !== matchId) {
      prevMatchIdRef.current = matchId;
      const firstTierId = stadium.tiers[0]?.id || '';
      const firstOptionVal = (firstTierId && tierOptionsMap[firstTierId]?.[0]?.value) || '';
      setSelectedTierId(firstTierId);
      setSelectedOptionValue(firstOptionVal);
      setPreviewSeatUid(null);
      setSelectedSeats([]);
      setReservedPass(null);
    }
  }, [matchId, stadium, tierOptionsMap]);

  const activeTier = stadium
    ? stadium.tiers.find((t) => t.id === selectedTierId) || stadium.tiers[0]
    : null;
  const activeOptions = activeTier ? tierOptionsMap[activeTier.id] || [] : [];
  const selectedOption =
    activeOptions.find((opt) => opt.value === selectedOptionValue) || activeOptions[0] || null;
  const selectedEnclosure = selectedOption?.label || activeTier?.enclosures[0] || '';
  const selectedSegmentId = selectedOption?.segmentId || null;
  const matchedSegment =
    stadium && selectedSegmentId
      ? stadium.layout?.find((seg) => seg.id === selectedSegmentId) ||
        (selectedSegmentId === 'far-end-pavilion' && stadium.modelConfig?.farEndBuilding
          ? {
              id: 'far-end-pavilion',
              name:
                stadium.id === 'national-stadium-karachi'
                  ? 'Opposite Pavilion'
                  : 'Far End Box/Seat',
              tier: 'pavilion',
              gate: null,
            }
          : null)
      : null;

  const seatingSegment = useMemo(() => {
    if (!activeTier) return null;
    if (matchedSegment) return matchedSegment;
    return {
      id: selectedOption?.value || slugifyOption(selectedEnclosure || activeTier.id),
      name: selectedEnclosure || activeTier.name,
      tier: activeTier.colorKey,
      gate: null,
    };
  }, [matchedSegment, selectedOption, selectedEnclosure, activeTier]);

  const enclosureScopeKey = `${stadium?.id || ''}|${seatingSegment?.id || ''}|${selectedOption?.value || ''}`;
  const prevEnclosureScopeKeyRef = useRef(enclosureScopeKey);

  // Clear seat selection & preview when switching enclosure so stadiums/enclosures never mix
  useEffect(() => {
    if (prevEnclosureScopeKeyRef.current !== enclosureScopeKey) {
      prevEnclosureScopeKeyRef.current = enclosureScopeKey;
      setSelectedSeats([]);
      setPreviewSeatUid(null);
      setReservedPass(null);
    }
  }, [enclosureScopeKey]);

  const [serverBookedSeats, setServerBookedSeats] = useState([]);

  useEffect(() => {
    if (!match || !stadium || !seatingSegment) {
      setServerBookedSeats([]);
      return undefined;
    }
    let active = true;
    fetchBookedSeatCodes({
      matchId: match.id,
      stadiumId: stadium.id,
      segmentId: seatingSegment.id,
      enclosureName: selectedEnclosure,
    }).then((codes) => {
      if (active) setServerBookedSeats(codes);
    });
    return () => {
      active = false;
    };
  }, [match, stadium, seatingSegment, selectedEnclosure, passesVersion]);

  const userBookedSeats = useMemo(() => {
    if (!match || !stadium || !seatingSegment) return [];
    const localCodes = loadDemoPasses()
      .filter(
        (p) =>
          p.matchId === match.id &&
          (!p.stadiumId || p.stadiumId === stadium.id) &&
          (p.segmentId === seatingSegment.id || p.enclosure === selectedEnclosure) &&
          Array.isArray(p.seats)
      )
      .flatMap((p) => p.seats);
    return Array.from(new Set([...localCodes, ...serverBookedSeats]));
  }, [match, stadium, seatingSegment, selectedEnclosure, passesVersion, serverBookedSeats]);

  const seating = useMemo(() => {
    if (!stadium || !seatingSegment || !match || !activeTier) {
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
      segment: seatingSegment,
      matchId: match.id,
      tierKey: activeTier.colorKey,
      userBookedSeats,
    });
  }, [stadium, seatingSegment, match, activeTier, userBookedSeats]);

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
        message={`We could not find a fixture matching "${matchId}". Please browse upcoming matches to book your seats.`}
      />
    );
  }

  if (!stadium || !activeTier) {
    return (
      <MissingResourceCard
        testId="missing-stadium-card"
        title="Stadium Data Unavailable"
        message="Venue seating details for this match are currently unavailable. Please choose another fixture."
      />
    );
  }

  const activeHighlightTiers = getHighlightTiersForCategory(stadium, activeTier, activeOptions);
  const tierMeta = getTierMeta(stadium.id, activeTier.colorKey);
  const matchTitle = `${match.homeTeam.name} vs ${match.awayTeam.name}`;

  const handleSelectMapSegment = (segment) => {
    for (const tier of stadium.tiers) {
      const opts = tierOptionsMap[tier.id] || [];
      const exactByValue = opts.find((opt) => opt.value === segment.id);
      if (exactByValue) {
        setSelectedTierId(tier.id);
        setSelectedOptionValue(exactByValue.value);
        setReservedPass(null);
        return;
      }
    }

    for (const tier of stadium.tiers) {
      const opts = tierOptionsMap[tier.id] || [];
      const exactBySegment = opts.find((opt) => opt.segmentId === segment.id);
      if (exactBySegment) {
        setSelectedTierId(tier.id);
        setSelectedOptionValue(exactBySegment.value);
        setReservedPass(null);
        return;
      }
    }

    const tierFallback = stadium.tiers.find((t) => t.colorKey === segment.tier);
    if (tierFallback) {
      const opts = tierOptionsMap[tierFallback.id] || [];
      setSelectedTierId(tierFallback.id);
      setSelectedOptionValue(opts[0]?.value || '');
      setReservedPass(null);
    }
  };

  const handleToggleSeat = (seat) => {
    if (!seat || seat.status !== 'available') return;
    if (seat.stadiumId !== stadium.id) return;
    setPreviewSeatUid(seat.uid);
    setReservedPass(null);
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.uid === seat.uid);
      if (exists) {
        return prev.filter((s) => s.uid !== seat.uid);
      }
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
      setReservedPass(null);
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
      id: `demo-${Date.now()}`,
      matchId: match.id,
      stadiumId: stadium.id,
      segmentId: seatingSegment.id,
      series: match.series,
      format: match.format,
      matchTitle,
      flags: `${match.homeTeam.flag} vs ${match.awayTeam.flag}`,
      stadiumName: stadium.name,
      city: stadium.city,
      displayDate: match.displayDate,
      time: match.time,
      tierName: activeTier.name,
      tierColor: matchedSegment?.seatColor || tierMeta.hex || '#15994E',
      enclosure: selectedEnclosure,
      gate: matchedSegment?.gate || null,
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
    setReservedPass(pass);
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
      tierId: activeTier.id,
      tierName: activeTier.name,
      tierColor: matchedSegment?.seatColor || tierMeta.hex || '#15994E',
      segmentId: seatingSegment.id,
      optionValue: selectedOption?.value || '',
      enclosure: selectedEnclosure,
      gate: matchedSegment?.gate || null,
      selectedSeats,
      unitPrice: seating.unitPrice,
      returnPath: `${location.pathname}${location.search}`,
    };
    saveCheckoutDraft(draft);
    navigate('/checkout', { state: { checkoutDraft: draft } });
  };

  const allEnclosureGroups = stadium.tiers.map((tier) => ({
    tierId: tier.id,
    tierName: tier.name,
    options: (tierOptionsMap[tier.id] || []).map((opt) => ({
      ...opt,
      compositeValue: `${tier.id}::${opt.value}`,
    })),
  }));

  const handleSelectCompositeOption = (compositeVal) => {
    const [nextTierId, nextOptVal] = String(compositeVal).split('::');
    if (nextTierId && nextOptVal) {
      setSelectedTierId(nextTierId);
      setSelectedOptionValue(nextOptVal);
      setReservedPass(null);
    } else {
      setSelectedOptionValue(compositeVal);
      setReservedPass(null);
    }
  };

  const isPreviewSeatSelected = Boolean(
    previewSeat && selectedSeats.some((s) => s.uid === previewSeat.uid)
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Single-Row Match Bar (3D Stadium stays immediately visible above the fold) */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-5 py-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/matches"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-emerald-500/50 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Matches
          </Link>
          <span className="rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            {match.format}
          </span>
          <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
            <span className="h-5 w-7 overflow-hidden rounded border border-white/25">
              <TeamFlag code={match.homeTeam.code} title={match.homeTeam.name} />
            </span>
            <span>
              {match.homeTeam.name} <span className="text-[#35D07F]">VS</span> {match.awayTeam.name}
            </span>
            <span className="h-5 w-7 overflow-hidden rounded border border-white/25">
              <TeamFlag code={match.awayTeam.code} title={match.awayTeam.name} />
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-medium text-white">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            {match.venueName}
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

      {/* Main 3D Booking Workspace (with Automatic WebGL → 2D Map + SeatGrid Fallback) */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* LEFT: Large 3D Stadium (falls back cleanly to 2D Map + SeatGrid if WebGL is unavailable) */}
        <div className="lg:col-span-8 xl:col-span-9">
          <ErrorBoundary
            variant="section"
            resetKey={`${match.id}-${stadium.id}`}
            title="Stadium Viewer Error"
            message="We had trouble rendering this stadium section. Click Try Again to reload it."
          >
            <SafeStadium3D
              stadium={stadium}
              selectedId={selectedSegmentId}
              onSelect={handleSelectMapSegment}
              highlightTier={activeHighlightTiers}
              seating={seating}
              selectedSeats={selectedSeats}
              maxSeats={MAX_SEATS_PER_BOOKING}
              onToggleSeat={handleToggleSeat}
              onHoverSeat={(seat) => setPreviewSeatUid(seat.uid)}
              onAutoPick={handleAutoPick}
              onClearSeats={() => setSelectedSeats([])}
              enclosureName={selectedEnclosure}
              enclosureNote={matchedSegment?.note}
              showFallbackSeatGrid
              height={640}
            />
          </ErrorBoundary>
        </div>

        {/* RIGHT: Focused Seat Preview & Booking Summary */}
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="sticky top-20 space-y-4">
            {previewSeat && (
              <SeatPreview
                stadium={stadium}
                enclosureName={selectedEnclosure}
                tierName={activeTier.name}
                seat={previewSeat}
                isSelected={isPreviewSeatSelected}
                atLimit={selectedSeats.length >= MAX_SEATS_PER_BOOKING}
                onBookSeat={handleToggleSeat}
              />
            )}

            <BookingSummary
              stadium={stadium}
              matchTitle={matchTitle}
              tierName={activeTier.name}
              tierColor={matchedSegment?.seatColor || tierMeta.hex}
              enclosureName={selectedEnclosure}
              enclosureGroups={allEnclosureGroups}
              selectedOptionValue={
                activeTier && selectedOption ? `${activeTier.id}::${selectedOption.value}` : ''
              }
              onChangeOption={handleSelectCompositeOption}
              gate={matchedSegment?.gate || null}
              selectedSeats={selectedSeats}
              onRemoveSeat={handleToggleSeat}
              unitPrice={seating.unitPrice}
              maxSeats={MAX_SEATS_PER_BOOKING}
              savedPass={reservedPass}
              onConfirmBooking={handleConfirmBooking}
              onProceedToCheckout={handleProceedToCheckout}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
