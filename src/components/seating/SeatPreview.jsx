import { Eye, Ticket, CheckCircle2, Ban, Info, X } from 'lucide-react';
import { getSeatViewReference } from '../../utils/seatViewReferences';
import SafeImage from '../common/SafeImage';

const STATUS_BADGE = {
  available: {
    label: 'Available',
    className: 'border-green-500/40 bg-green-500/15 text-green-300',
  },
  selected: {
    label: 'Selected',
    className: 'border-yellow-400/50 bg-yellow-400/20 text-yellow-200',
  },
  booked: {
    label: 'Booked',
    className: 'border-slate-500/40 bg-slate-600/25 text-slate-300',
  },
  unavailable: {
    label: 'Temporarily Unavailable',
    className: 'border-red-500/40 bg-red-500/15 text-red-300',
  },
};

export default function SeatPreview({
  stadium,
  enclosureName,
  tierName,
  seat,
  isSelected,
  atLimit,
  onBookSeat,
}) {
  if (!seat) {
    return (
      <div
        className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5"
        data-testid="seat-preview-panel"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
          <Eye className="h-4 w-4" />
          Seat-View Preview
        </div>
        <div className="mt-3 rounded-2xl border border-dashed border-slate-700 bg-slate-950/70 p-6 text-center">
          <p className="font-display text-sm font-bold text-white">
            Hover Over Any Seat to Preview View &amp; Details
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Move your cursor over any numbered chair in{' '}
            <strong className="text-slate-200">{enclosureName}</strong> to inspect its row, seat
            number, demo price, representative ground perspective, and book it directly.
          </p>
        </div>
      </div>
    );
  }

  const effectiveStatus = isSelected ? 'selected' : seat.status;
  const badge = STATUS_BADGE[effectiveStatus] || STATUS_BADGE.available;
  const viewRef = getSeatViewReference({
    stadiumId: stadium.id,
    segmentId: seat.enclosureId,
    sectionId: seat.sectionId,
    side: seat.side,
  });

  const canBook = seat.status === 'available' && (!atLimit || isSelected);

  return (
    <div
      className="overflow-hidden rounded-3xl border border-emerald-500/30 bg-slate-900/90 shadow-xl"
      data-testid="seat-preview-panel"
      data-preview-seat-id={seat.id}
    >
      {/* Representative Stand-View Photograph with Resilient Fallback */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-950">
        <SafeImage
          src={viewRef.src}
          alt={`${stadium.name} — ${viewRef.label}`}
          placeholderTitle={stadium.name}
          placeholderSubtitle="Stand-view photo unavailable"
          className="h-full w-full object-cover transition-all duration-300"
          style={{ objectPosition: viewRef.objectPosition }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-sm">
            <Eye className="h-3 w-3 text-emerald-400" />
            Representative Stand View
          </span>
        </div>

        <div className="absolute right-3 top-3">
          <span
            className={`rounded-full border px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm ${badge.className}`}
            data-testid="preview-seat-status"
          >
            {badge.label}
          </span>
        </div>

        <div className="absolute bottom-2.5 left-3 right-3">
          <p className="text-[11px] font-semibold text-white">{viewRef.label}</p>
          <p className="text-[10px] text-slate-300">{viewRef.perspective}</p>
        </div>
      </div>

      {/* Seat Metadata + Book This Seat CTA */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              {stadium.name}
            </p>
            <h4 className="mt-0.5 font-display text-lg font-bold text-white">
              Row {seat.row} · Seat {seat.number}
            </h4>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Demo Price</p>
            <p className="font-display text-base font-bold text-yellow-300">
              PKR {seat.unitPrice.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Detailed Spec Table */}
        <dl className="mt-3.5 space-y-1.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-slate-400">Enclosure</dt>
            <dd className="text-right font-semibold text-emerald-300">{enclosureName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-400">Stand / Section</dt>
            <dd className="text-right font-medium text-slate-200">
              {seat.sectionTitle || 'Main Stand Section'}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-400">Row / Seat No.</dt>
            <dd className="text-right font-medium text-white">
              Row {seat.row} · Seat #{seat.number}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-400">Seat ID</dt>
            <dd className="text-right font-mono text-[11px] font-semibold text-white">
              {seat.id}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-400">Ticket Category</dt>
            <dd className="text-right font-medium text-white">{tierName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-400">Unique Ref</dt>
            <dd className="max-w-[180px] truncate text-right font-mono text-[10px] text-slate-400" title={seat.uid}>
              {seat.uid}
            </dd>
          </div>
        </dl>

        {/* Book This Seat / Remove Seat CTA */}
        {isSelected ? (
          <button
            type="button"
            onClick={() => onBookSeat?.(seat)}
            data-testid="book-this-seat-btn"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-yellow-400/50 bg-yellow-400/15 px-4 py-2.5 text-xs font-bold text-yellow-200 transition hover:bg-yellow-400/25"
          >
            <CheckCircle2 className="h-4 w-4 text-yellow-300" />
            <span>Selected — Click to Remove Seat ({seat.id})</span>
            <X className="h-3.5 w-3.5" />
          </button>
        ) : canBook ? (
          <button
            type="button"
            onClick={() => onBookSeat?.(seat)}
            data-testid="book-this-seat-btn"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300"
          >
            <Ticket className="h-4 w-4" />
            Book This Seat ({seat.id})
          </button>
        ) : (
          <button
            type="button"
            disabled
            data-testid="book-this-seat-btn"
            className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-400"
          >
            <Ban className="h-4 w-4" />
            {seat.status === 'booked'
              ? 'Seat Already Booked'
              : seat.status === 'unavailable'
                ? 'Temporarily Unavailable'
                : 'Maximum 6 Seats Reached'}
          </button>
        )}

        {/* Honest Illustrative Photo Disclaimer */}
        <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-400">
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" />
          <span>{viewRef.disclaimer}</span>
        </p>
      </div>
    </div>
  );
}
