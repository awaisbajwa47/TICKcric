const LEGEND_ITEMS = [
  {
    key: 'available',
    label: 'Available',
    seatClass: 'bg-green-600 border-green-400/60',
    baseClass: 'bg-green-700',
  },
  {
    key: 'selected',
    label: 'Selected',
    seatClass: 'bg-yellow-400 border-yellow-200 ring-1 ring-white',
    baseClass: 'bg-yellow-500',
  },
  {
    key: 'booked',
    label: 'Booked',
    seatClass: 'bg-slate-600 border-slate-500/60',
    baseClass: 'bg-slate-700',
  },
  {
    key: 'unavailable',
    label: 'Temporarily Unavailable',
    seatClass: 'bg-red-600 border-red-400/60',
    baseClass: 'bg-red-700',
  },
];

export default function SeatLegend({ counts }) {
  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-800/90 bg-slate-950/70 px-3.5 py-2.5 text-xs text-slate-200"
      aria-label="Seat status legend"
    >
      {LEGEND_ITEMS.map((item) => {
        const count = counts?.[item.key];
        return (
          <div key={item.key} className="inline-flex items-center gap-2">
            <span className="inline-flex flex-col items-center" aria-hidden="true">
              <span className={`h-3.5 w-4 rounded-t-md border ${item.seatClass}`} />
              <span className={`mt-[1px] h-[2px] w-4 rounded-b-sm ${item.baseClass}`} />
            </span>
            <span className="font-medium">{item.label}</span>
            {typeof count === 'number' && (
              <span className="text-[11px] text-slate-400">({count})</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
