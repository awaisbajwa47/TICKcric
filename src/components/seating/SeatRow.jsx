import SeatItem from './SeatItem';

export default function SeatRow({
  row,
  selectedSeatUids,
  atLimit,
  onToggleSeat,
  onHoverSeat,
}) {
  const leftSeats = row.seats.filter((s) => s.side === 'left');
  const rightSeats = row.seats.filter((s) => s.side === 'right');

  return (
    <div className="flex items-center justify-center gap-2" data-row-label={row.label}>
      {/* Left Row Label */}
      <span className="w-11 shrink-0 text-right font-mono text-[11px] font-bold text-slate-300">
        {row.label}
      </span>

      {/* Left Seat Block */}
      <div className="flex items-center gap-1">
        {leftSeats.map((seat) => {
          const isSelected = selectedSeatUids.has(seat.uid);
          const isDisabled = seat.status !== 'available' || (atLimit && !isSelected);
          return (
            <SeatItem
              key={seat.uid}
              seat={seat}
              selected={isSelected}
              disabled={isDisabled}
              onToggle={onToggleSeat}
              onHover={onHoverSeat}
            />
          );
        })}
      </div>

      {/* Central Aisle Walkway */}
      <div
        className="flex w-6 shrink-0 items-center justify-center text-[10px] font-semibold text-slate-600"
        aria-hidden="true"
      >
        │
      </div>

      {/* Right Seat Block */}
      <div className="flex items-center gap-1">
        {rightSeats.map((seat) => {
          const isSelected = selectedSeatUids.has(seat.uid);
          const isDisabled = seat.status !== 'available' || (atLimit && !isSelected);
          return (
            <SeatItem
              key={seat.uid}
              seat={seat}
              selected={isSelected}
              disabled={isDisabled}
              onToggle={onToggleSeat}
              onHover={onHoverSeat}
            />
          );
        })}
      </div>

      {/* Right Row Label */}
      <span className="w-11 shrink-0 text-left font-mono text-[11px] font-bold text-slate-300">
        {row.label}
      </span>
    </div>
  );
}
