import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapPin, DoorOpen, AlertTriangle, ImageIcon, Info, Palette } from 'lucide-react';
import StadiumViewer from './StadiumViewer';
import SeatPreview from '../seating/SeatPreview';
import BookingSummary from '../seating/BookingSummary';
import { getTierMeta } from '../../data/stadiums';
import { MATCHES } from '../../data/matches';
import {
  MAX_SEATS_PER_BOOKING,
  generateEnclosureSeating,
} from '../../utils/seatingGenerator';
import { loadDemoPasses, saveDemoPass } from '../../utils/demoPasses';
import { loadCheckoutDraft, saveCheckoutDraft } from '../../utils/checkoutSession';

const LEGEND_ORDER = [
  'vvip',
  'vip',
  'premium',
  'firstClass',
  'firstClassGeneral',
  'general',
  'pavilion',
];

export default function SeatingPlanExplorer({ stadium }) {
  const location = useLocation();
  const navigate = useNavigate();

  const matchingRestoredDraft = useMemo(() => {
    if (!location.state?.restoreCheckoutDraft) return null;
    const draft = location.state?.restoredDraft || loadCheckoutDraft();
    if (draft && draft.stadiumId === stadium.id) return draft;
    return null;
  }, [location.state, stadium.id]);

  const [selected, setSelected] = useState(() => {
    if (matchingRestoredDraft?.segmentId && stadium.layout) {
      return stadium.layout.find((seg) => seg.id === matchingRestoredDraft.segmentId) || null;
    }
    return null;
  });
  const [highlightTier, setHighlightTier] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState(
    () => matchingRestoredDraft?.selectedSeats || []
  );
  const [previewSeatUid, setPreviewSeatUid] = useState(
    () => matchingRestoredDraft?.selectedSeats?.[0]?.uid || null
  );
  const [savedPass, setSavedPass] = useState(null);
  const [passesVersion, setPassesVersion] = useState(0);

  const prevStadiumIdRef = useRef(stadium.id);
  const prevSelectedIdRef = useRef(selected?.id);

  // Pick the first demo match hosted at this stadium so users can buy right from / or /stadiums
  const defaultMatch = useMemo(
    () => MATCHES.find((m) => m.stadiumId === stadium.id) || null,
    [stadium.id]
  );

  useEffect(() => {
    if (prevStadiumIdRef.current !== stadium.id) {
      prevStadiumIdRef.current = stadium.id;
      setSelected(null);
      setHighlightTier(null);
      setSelectedSeats([]);
      setPreviewSeatUid(null);
      setSavedPass(null);
    }
  }, [stadium.id]);

  useEffect(() => {
    if (prevSelectedIdRef.current !== selected?.id) {
      prevSelectedIdRef.current = selected?.id;
      setSelectedSeats([]);
      setPreviewSeatUid(null);
      setSavedPass(null);
    }
  }, [selected?.id]);

  const userBookedSeats = useMemo(() => {
    if (!selected || !defaultMatch) return [];
    const passes = loadDemoPasses();
    return passes
      .filter(
        (p) =>
          p.matchId === defaultMatch.id &&
          (!p.stadiumId || p.stadiumId === stadium.id) &&
          (p.segmentId === selected.id || p.enclosure === selected.name) &&
          Array.isArray(p.seats)
      )
      .flatMap((p) => p.seats);
  }, [selected, defaultMatch, stadium.id, passesVersion]);

  const seating = useMemo(() => {
    if (!selected) return null;
    return generateEnclosureSeating({
      stadium,
      segment: selected,
      matchId: defaultMatch?.id || 'preview',
      tierKey: selected.tier,
      userBookedSeats,
    });
  }, [stadium, selected, defaultMatch, userBookedSeats]);

  const previewSeat = useMemo(() => {
    if (!previewSeatUid || !seating) return null;
    for (const sec of seating.sections) {
      for (const row of sec.rows) {
        const found = row.seats.find((s) => s.uid === previewSeatUid);
        if (found) return found;
      }
    }
    return null;
  }, [seating, previewSeatUid]);

  if (!stadium.layout) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <h4 className="font-display text-base font-bold text-white">
              Interactive seating plan not drawn yet
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
              We have not drawn this map yet because the seating layout is still pending.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const usedTiers = LEGEND_ORDER.filter((t) => stadium.layout.some((s) => s.tier === t));
  const selectedTierMeta = selected ? getTierMeta(stadium.id, selected.tier) : null;
  const matchTitle = defaultMatch
    ? `${defaultMatch.homeTeam.name} vs ${defaultMatch.awayTeam.name}`
    : `${stadium.name} Demo Match`;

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

  const handleConfirmBooking = ({ attendeeName, attendeeEmail, attendeePhone }) => {
    if (selectedSeats.length === 0 || !selected || !seating) return;
    const uniqueRows = Array.from(new Set(selectedSeats.map((s) => s.row)));
    const totalPrice = selectedSeats.reduce(
      (sum, seat) => sum + (seat.unitPrice ?? seating.unitPrice),
      0
    );
    const pass = {
      id: `demo-${Date.now()}`,
      matchId: defaultMatch?.id || 'demo-match',
      stadiumId: stadium.id,
      segmentId: selected.id,
      series: defaultMatch?.series || 'TICKcric Demo Fixture',
      format: defaultMatch?.format || 'T20I',
      matchTitle,
      flags: defaultMatch ? `${defaultMatch.homeTeam.flag} vs ${defaultMatch.awayTeam.flag}` : '',
      stadiumName: stadium.name,
      city: stadium.city,
      displayDate: defaultMatch?.displayDate || 'TBA',
      time: defaultMatch?.time || 'TBA',
      tierName: selectedTierMeta?.label || selected.tier,
      tierColor: selected.seatColor || selectedTierMeta?.hex || '#15994E',
      enclosure: selected.name,
      gate: selected.gate || null,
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
    if (selectedSeats.length === 0 || !selected || !seating) return;
    const draft = {
      stadiumId: stadium.id,
      stadiumName: stadium.name,
      stadiumCity: stadium.city,
      matchId: defaultMatch?.id || 'demo-match',
      matchTitle,
      series: defaultMatch?.series || 'TICKcric Demo Fixture',
      format: defaultMatch?.format || 'T20I',
      flags: defaultMatch ? `${defaultMatch.homeTeam.flag} vs ${defaultMatch.awayTeam.flag}` : '',
      displayDate: defaultMatch?.displayDate || 'TBA',
      time: defaultMatch?.time || 'TBA',
      tierId: null,
      tierName: selectedTierMeta?.label || selected.tier,
      tierColor: selected.seatColor || selectedTierMeta?.hex || '#15994E',
      segmentId: selected.id,
      optionValue: selected.id,
      enclosure: selected.name,
      gate: selected.gate || null,
      selectedSeats,
      unitPrice: seating.unitPrice,
      returnPath: `${location.pathname}${location.search}`,
    };
    saveCheckoutDraft(draft);
    navigate('/checkout', { state: { checkoutDraft: draft } });
  };

  const isPreviewSeatSelected = Boolean(
    previewSeat && selectedSeats.some((s) => s.uid === previewSeat.uid)
  );

  return (
    <div className="space-y-4">
      {stadium.isApproximateLayout && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <span className="font-semibold text-white">
              Pre-demolition approximate schematic:{' '}
            </span>
            Enclosures and ticket categories follow your brief with approximate bowl positions.
            Roughly 80% of stands were demolished in December 2026 for the Phase 2 expansion to
            50,000 seats (target March 2027).
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <StadiumViewer
            stadium={stadium}
            selectedId={selected?.id}
            onSelect={setSelected}
            highlightTier={highlightTier}
            defaultMode={matchingRestoredDraft ? '3d' : '2d'}
            seating={seating}
            selectedSeats={selectedSeats}
            maxSeats={MAX_SEATS_PER_BOOKING}
            onToggleSeat={handleToggleSeat}
            onHoverSeat={(seat) => setPreviewSeatUid(seat.uid)}
            height={520}
          />
        </div>

        <div className="space-y-4 lg:col-span-5">
          {/* Original Stand Seat Colours Strip */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Palette className="h-3.5 w-3.5 text-emerald-400" />
              Original Stand Seat Colours
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {stadium.seatColors.swatches.map((sw) => (
                <span
                  key={sw.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/25"
                    style={{ backgroundColor: sw.hex }}
                  />
                  {sw.name}
                </span>
              ))}
            </div>
          </div>

          {/* Ticket Category Filter Pills */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Filter by ticket category (click to spotlight)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {usedTiers.map((key) => {
                const t = getTierMeta(stadium.id, key);
                const active = highlightTier === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setHighlightTier(active ? null : key)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/20 text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-sm border border-white/20"
                      style={{ backgroundColor: t.hex }}
                    />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live 3D Seat Preview Panel (updates immediately when hovering any 3D seat!) */}
          {selected && previewSeat && (
            <SeatPreview
              stadium={stadium}
              enclosureName={selected.name}
              tierName={selectedTierMeta?.label || selected.tier}
              seat={previewSeat}
              isSelected={isPreviewSeatSelected}
              atLimit={selectedSeats.length >= MAX_SEATS_PER_BOOKING}
              onBookSeat={handleToggleSeat}
            />
          )}

          {/* Selected Seats & Quick Checkout (appears as soon as a customer picks seats in 3D) */}
          {selected && seating && (selectedSeats.length > 0 || savedPass) && (
            <BookingSummary
              stadium={stadium}
              matchTitle={matchTitle}
              tierName={selectedTierMeta?.label || selected.tier}
              tierColor={selected.seatColor || selectedTierMeta?.hex}
              enclosureName={selected.name}
              gate={selected.gate || null}
              enclosureNote={selected.note}
              selectedSeats={selectedSeats}
              onRemoveSeat={handleToggleSeat}
              unitPrice={seating.unitPrice}
              maxSeats={MAX_SEATS_PER_BOOKING}
              savedPass={savedPass}
              onConfirmBooking={handleConfirmBooking}
              onProceedToCheckout={handleProceedToCheckout}
            />
          )}

          {/* Selected enclosure summary card */}
          {!previewSeat && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              {selected ? (
                <>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm border border-white/20"
                      style={{
                        backgroundColor:
                          selected.seatColor || selectedTierMeta?.hex || '#15994E',
                      }}
                    />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {selectedTierMeta?.label}
                    </span>
                  </div>
                  <h4 className="mt-2 font-display text-xl font-bold text-white">
                    {selected.name}
                  </h4>
                  <div className="mt-3 space-y-1.5 text-sm text-slate-300">
                    <p className="flex items-center gap-2">
                      <DoorOpen className="h-4 w-4 text-emerald-400" />
                      {selected.gate
                        ? `Gate ${selected.gate}`
                        : selected.tier === 'pavilion'
                          ? 'Pavilion / hospitality box access'
                          : 'Gate number TBA'}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-400" />
                      {stadium.name}, {stadium.city}
                    </p>
                    {selected.indicatedCapacity && (
                      <p className="text-xs font-semibold text-emerald-300">
                        Source capacity (RCS4.png): Max {selected.indicatedCapacity.toLocaleString()} seats
                      </p>
                    )}
                  </div>
                  {selected.note && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-300">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{selected.note}</span>
                    </p>
                  )}
                  <p className="mt-3 text-xs text-emerald-300">
                    In <strong>3D View</strong>, hover over any separated 3D seat in{' '}
                    <strong>{selected.name}</strong> to inspect details and click to select.
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-400">
                  Switch to <strong>3D View</strong> and click any stand to reveal separated
                  individual 3D seats—hover any seat for details and click to select &amp; buy.
                </p>
              )}
            </div>
          )}

          <p className="text-xs leading-relaxed text-slate-500">
            Layout source: {stadium.layoutSource}.{' '}
            {stadium.seatingPlanImage && (
              <>
                <a
                  href={stadium.seatingPlanImage}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  <ImageIcon className="h-3 w-3" />
                  {stadium.isApproximateLayout
                    ? 'View older reference plan (NSK8.png)'
                    : 'Compare with the original plan'}
                </a>
                .{' '}
              </>
            )}
            Both the 2D plan and 3D model render the stadium&apos;s original stand seat colours.{' '}
            {stadium.seatColors.description}
          </p>
        </div>
      </div>
    </div>
  );
}
