import { DoorOpen, MapPin, Armchair, Info, Sparkles } from 'lucide-react';

export default function StandInformation({
  stadium,
  tierName,
  tierColor,
  enclosureName,
  gate,
  unitPrice,
  enclosureNote,
  availableCount,
  totalCount,
  exploringSeats,
  onExploreSeats,
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/85 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
          <Sparkles className="h-3.5 w-3.5" />
          Selected Stand
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
          <span
            className="h-2.5 w-2.5 rounded-sm border border-white/25"
            style={{ backgroundColor: tierColor }}
          />
          {tierName}
        </span>
      </div>

      <h3 className="mt-2 font-display text-xl font-bold text-white">{enclosureName}</h3>

      <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">Venue</p>
          <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-slate-200">
            <MapPin className="h-3 w-3 shrink-0 text-emerald-400" />
            <span className="truncate">{stadium.city}</span>
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">Gate</p>
          <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-slate-200">
            <DoorOpen className="h-3 w-3 shrink-0 text-emerald-400" />
            {gate ? `Gate ${gate}` : 'Pavilion / Gate TBA'}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">Demo Price</p>
          <p className="mt-0.5 font-semibold text-amber-300">
            PKR {unitPrice.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">Demo Seats Open</p>
          <p className="mt-0.5 font-semibold text-emerald-300">
            {availableCount} / {totalCount}
          </p>
        </div>
      </div>

      {enclosureNote && (
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-300">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>{enclosureNote}</span>
        </p>
      )}

      <button
        type="button"
        onClick={onExploreSeats}
        data-testid="explore-seats-btn"
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
      >
        <Armchair className="h-4 w-4" />
        {exploringSeats ? `Viewing Seats in ${enclosureName}` : `Explore Seats in ${enclosureName}`}
      </button>
    </div>
  );
}
