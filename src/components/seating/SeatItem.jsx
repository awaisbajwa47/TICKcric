import { useEffect, useRef, useState } from 'react';

export default function SeatItem({ seat, selected, disabled, onToggle, onHover }) {
  const effectiveStatus = selected ? 'selected' : seat.status;
  const [popping, setPopping] = useState(false);
  const prevSelectedRef = useRef(selected);

  useEffect(() => {
    if (prevSelectedRef.current !== selected && seat.status === 'available') {
      prevSelectedRef.current = selected;
      setPopping(true);
      const t = setTimeout(() => setPopping(false), 160);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [selected, seat.status]);

  let seatBodyClass = '';
  let seatBaseClass = '';

  if (effectiveStatus === 'selected') {
    // Yellow = Selected
    seatBodyClass =
      'bg-yellow-400 border-yellow-200 text-slate-950 ring-2 ring-white shadow-md shadow-yellow-400/30 scale-105 cursor-pointer z-10';
    seatBaseClass = 'bg-yellow-500';
  } else if (effectiveStatus === 'booked') {
    // Grey = Booked
    seatBodyClass =
      'bg-slate-600/80 border-slate-500/50 text-slate-300/70 cursor-not-allowed opacity-75';
    seatBaseClass = 'bg-slate-700';
  } else if (effectiveStatus === 'unavailable') {
    // Red = Temporarily unavailable
    seatBodyClass =
      'bg-red-600/85 border-red-400/60 text-red-100 cursor-not-allowed opacity-85';
    seatBaseClass = 'bg-red-800';
  } else {
    // Green = Available
    seatBodyClass = disabled
      ? 'bg-green-600/40 border-green-500/30 text-green-100/60 cursor-not-allowed'
      : 'bg-green-600 border-green-400/60 text-white hover:bg-green-500 hover:scale-110 cursor-pointer shadow-sm';
    seatBaseClass = disabled ? 'bg-green-800/40' : 'bg-green-700';
  }

  const statusLabel =
    effectiveStatus === 'selected'
      ? 'Selected'
      : effectiveStatus === 'booked'
        ? seat.bookedByUser
          ? 'Booked (Your Demo Pass)'
          : 'Booked'
        : effectiveStatus === 'unavailable'
          ? 'Temporarily Unavailable'
          : 'Available';

  return (
    <span
      className="inline-flex"
      onMouseEnter={() => onHover?.(seat)}
      onMouseLeave={() => onHover?.(null)}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) onToggle?.(seat);
        }}
        onFocus={() => onHover?.(seat)}
        onBlur={() => onHover?.(null)}
        aria-label={`Row ${seat.row} Seat ${seat.number} (${seat.id}) — ${statusLabel}`}
        aria-pressed={selected}
        data-seat-uid={seat.uid}
        data-seat-id={seat.id}
        data-seat-status={effectiveStatus}
        title={`Row ${seat.row} · Seat ${seat.id} (${statusLabel})`}
        className="group relative flex flex-col items-center focus:outline-none"
      >
        {/* Stadium seat backrest + numbered cushion */}
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-t-lg rounded-b-[3px] border text-[10px] font-bold transition ${seatBodyClass} ${
            popping ? 'animate-seat-pop' : ''
          } group-focus-visible:ring-2 group-focus-visible:ring-yellow-300`}
        >
          {seat.number}
        </span>
        {/* Seat base / armrest bar */}
        <span
          className={`mt-[1px] h-[3px] w-6 rounded-b-sm transition ${seatBaseClass}`}
          aria-hidden="true"
        />
      </button>
    </span>
  );
}
