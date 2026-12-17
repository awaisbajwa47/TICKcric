import { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Monitor,
  Info,
  AlertCircle,
} from 'lucide-react';
import SeatLegend from './SeatLegend';
import SeatRow from './SeatRow';

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 1.4;
const ZOOM_STEP = 0.15;

export default function SeatGrid({
  stadiumName,
  enclosureName,
  enclosureNote,
  sections,
  counts,
  selectedSeats,
  onToggleSeat,
  onHoverSeat,
  onAutoPick,
  onClear,
  maxSeats = 6,
}) {
  const [zoom, setZoom] = useState(1);
  const [hoveredSeat, setHoveredSeat] = useState(null);

  const handleSeatHover = (seat) => {
    setHoveredSeat(seat);
    if (seat) {
      onHoverSeat?.(seat);
    }
  };

  const selectedSeatUids = new Set(selectedSeats.map((s) => s.uid));
  const atLimit = selectedSeats.length >= maxSeats;

  const zoomOut = () => setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  const zoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  const resetZoom = () => setZoom(1);

  const legendCounts = counts
    ? {
        available: Math.max(0, counts.availableSeats - selectedSeats.length),
        selected: selectedSeats.length,
        booked: counts.bookedSeats,
        unavailable: counts.unavailableSeats,
      }
    : undefined;

  return (
    <div
      id="seat-selection-section"
      className="scroll-mt-24 rounded-3xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6"
    >
      {/* Header + Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              DEMO Seating Map
            </span>
            <span className="text-xs text-slate-400">{stadiumName}</span>
          </div>
          <h3 className="mt-1.5 font-display text-lg font-bold text-white sm:text-xl">
            {enclosureName} — Row &amp; Seat Selection
          </h3>
        </div>

        {/* Zoom Controls + Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-950 p-1"
            role="group"
            aria-label="Seat map zoom controls"
          >
            <button
              type="button"
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out seat map"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              title="Reset zoom to 100%"
              className="px-2 text-[11px] font-semibold text-slate-200 hover:text-emerald-300"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in seat map"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onAutoPick?.(2)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Auto-pick 2
          </button>

          {selectedSeats.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear ({selectedSeats.length})
            </button>
          )}
        </div>
      </div>

      {/* Seat Legend */}
      <div className="mt-4">
        <SeatLegend counts={legendCounts} />
      </div>

      {/* Live Hover Info & Limit Banner */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="min-h-[18px] text-slate-400">
          {hoveredSeat ? (
            <span className="font-medium text-emerald-300">
              Row {hoveredSeat.row} · Seat {hoveredSeat.id} ·{' '}
              {selectedSeatUids.has(hoveredSeat.uid)
                ? 'Selected'
                : hoveredSeat.status === 'available'
                  ? `Available — PKR ${hoveredSeat.unitPrice.toLocaleString()} (Demo)`
                  : hoveredSeat.status === 'booked'
                    ? 'Booked'
                    : 'Temporarily Unavailable'}
            </span>
          ) : (
            <span>Click green seats to select or yellow seats to deselect (max {maxSeats}).</span>
          )}
        </div>
      </div>

      {atLimit && (
        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-yellow-400/40 bg-yellow-500/10 px-3.5 py-2 text-xs text-yellow-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-yellow-400" />
          Maximum limit of {maxSeats} seats reached. Click a yellow seat or remove one in Booking
          Summary to change your pick.
        </div>
      )}

      {/* Zoomable Scrollable Seat Canvas */}
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4">
        <div
          className="mx-auto min-w-[560px] max-w-3xl origin-top transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            marginBottom: zoom > 1 ? `${Math.round((zoom - 1) * 340)}px` : '0px',
          }}
        >
          <p className="mb-4 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            ▲ Back of Stand / Upper Concourse ▲
          </p>

          <div className="space-y-5">
            {sections.map((section) => (
              <div
                key={section.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 sm:p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm border border-white/25"
                      style={{ backgroundColor: section.standAccent }}
                      title="Original physical stand colour"
                    />
                    <h4 className="font-display text-sm font-bold text-white">{section.title}</h4>
                  </div>
                  <span className="text-[11px] text-slate-400">{section.subtitle}</span>
                </div>

                <div className="space-y-2">
                  {section.rows.map((row) => (
                    <SeatRow
                      key={row.label}
                      row={row}
                      selectedSeatUids={selectedSeatUids}
                      atLimit={atLimit}
                      onToggleSeat={onToggleSeat}
                      onHoverSeat={handleSeatHover}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Pitch Sightline Indicator */}
          <div className="mt-5">
            <div className="mx-auto max-w-xl rounded-b-[40px] border-t-4 border-emerald-400/70 bg-gradient-to-b from-emerald-900/50 via-emerald-950/30 to-transparent px-6 py-3.5 text-center">
              <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
                ▼ Outfield Boundary &amp; Cricket Pitch This Way ▼
              </p>
              {enclosureNote && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                  {enclosureNote.toLowerCase().includes('screen') ? (
                    <Monitor className="h-3.5 w-3.5 text-sky-400" />
                  ) : (
                    <Info className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                  {enclosureNote}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Data Accuracy Disclaimer */}
      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
        <strong className="text-slate-400">DEMO seating data:</strong> Sample rows, seat numbers,
        availability states, and prices are for preview purposes only and do not represent official
        PCB seat counts or physical seat numbering.
      </p>
    </div>
  );
}
