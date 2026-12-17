import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DoorOpen,
  Info,
  CheckCircle2,
  Ticket,
  X,
  ArrowRight,
  Box,
  ShieldCheck,
} from 'lucide-react';

export default function BookingSummary({
  stadium,
  matchTitle,
  tierName,
  tierColor,
  enclosureName,
  enclosureOptions,
  enclosureGroups,
  selectedOptionValue,
  onChangeOption,
  gate,
  enclosureNote,
  selectedSeats,
  onRemoveSeat,
  unitPrice,
  maxSeats = 6,
  savedPass,
  onConfirmBooking,
  onProceedToCheckout,
  onOpenSeatPicker,
}) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [attendeePhone, setAttendeePhone] = useState('');

  const quantity = selectedSeats.length;
  const totalPrice = selectedSeats.reduce((sum, seat) => sum + (seat.unitPrice ?? unitPrice), 0);
  const selectedRows = Array.from(new Set(selectedSeats.map((s) => s.row)));

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (quantity === 0) return;
    onConfirmBooking?.({
      attendeeName: attendeeName.trim(),
      attendeeEmail: attendeeEmail.trim(),
      attendeePhone: attendeePhone.trim(),
    });
    setCheckoutOpen(false);
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/85 p-6">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-white">Booking Summary</h3>
        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
          Demo Pricing
        </span>
      </div>

      {/* Optional Enclosure Dropdown (grouped across all tiers or single-tier list) */}
      {((Array.isArray(enclosureGroups) && enclosureGroups.length > 0) ||
        (Array.isArray(enclosureOptions) && enclosureOptions.length > 0)) && (
        <div className="mt-4">
          <label
            htmlFor="enclosure-select"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
          >
            Select Enclosure ({tierName})
          </label>
          <select
            id="enclosure-select"
            value={selectedOptionValue || ''}
            onChange={(e) => {
              onChangeOption?.(e.target.value);
              setCheckoutOpen(false);
            }}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
          >
            {Array.isArray(enclosureGroups) && enclosureGroups.length > 0
              ? enclosureGroups.map((group) => (
                  <optgroup key={group.tierId} label={group.tierName}>
                    {group.options.map((opt) => (
                      <option key={opt.compositeValue} value={opt.compositeValue}>
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                ))
              : enclosureOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
          </select>
        </div>
      )}

      {/* Venue / Match / Category / Gate / Pricing Specs */}
      <div className="mt-4 space-y-2 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-xs text-slate-300">
        <div className="flex justify-between gap-2">
          <span className="text-slate-400">Stadium</span>
          <span className="font-medium text-white">{stadium.name}</span>
        </div>
        {matchTitle && (
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Match</span>
            <span className="text-right font-medium text-white">{matchTitle}</span>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <span className="text-slate-400">Category</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-white">
            {tierColor && (
              <span
                className="h-2.5 w-2.5 rounded-sm border border-white/25"
                style={{ backgroundColor: tierColor }}
              />
            )}
            {tierName}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-400">Enclosure</span>
          <span className="font-semibold text-emerald-300">{enclosureName}</span>
        </div>
        {gate && (
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Entry Gate</span>
            <span className="inline-flex items-center gap-1 font-medium text-white">
              <DoorOpen className="h-3.5 w-3.5 text-emerald-400" />
              Gate {gate}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <span className="text-slate-400">Selected Rows</span>
          <span className="font-medium text-white" data-testid="summary-rows">
            {selectedRows.length > 0 ? selectedRows.join(', ') : '—'}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-400">Price / Ticket (Demo)</span>
          <span className="font-medium text-white">PKR {unitPrice.toLocaleString()}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-400">Ticket Quantity</span>
          <span
            key={quantity}
            className={`inline-flex items-center font-semibold text-white ${
              quantity > 0 ? 'animate-cart-bounce text-[#35D07F]' : ''
            }`}
            data-testid="summary-quantity"
          >
            {quantity} / {maxSeats} Seat{quantity === 1 ? '' : 's'}
          </span>
        </div>
        <div className="flex justify-between gap-2 border-t border-slate-800 pt-2.5 text-sm">
          <span className="font-semibold text-slate-200">Total (Demo)</span>
          <span className="font-display font-bold text-yellow-300" data-testid="summary-total">
            PKR {totalPrice.toLocaleString()}
          </span>
        </div>
      </div>

      {enclosureNote && (
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-300">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>{enclosureNote}</span>
        </p>
      )}

      {/* Selected Seats List */}
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Selected Seats
          </span>
          {onOpenSeatPicker && quantity === 0 && (
            <button
              type="button"
              onClick={onOpenSeatPicker}
              className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Open Seat Map ↓
            </button>
          )}
        </div>

        {quantity === 0 ? (
          <div className="mt-2 rounded-2xl border border-dashed border-slate-800 bg-slate-950/50 p-3.5 text-center text-xs text-slate-400">
            Click or tap any stand in the 3D stadium, then select green seats to update your total.
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {selectedSeats.map((seat) => (
              <span
                key={seat.uid}
                className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-400/40 bg-yellow-400/15 px-2.5 py-1 text-xs font-semibold text-yellow-200"
              >
                <span>
                  Row {seat.row} · {seat.id}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveSeat?.(seat)}
                  aria-label={`Deselect seat ${seat.id}`}
                  className="rounded p-0.5 text-yellow-300 hover:bg-yellow-400/20 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Confirmed Pass / Checkout Form / Continue to Checkout CTA */}
      {savedPass ? (
        <div className="mt-5 space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-xs text-emerald-200">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="font-semibold text-white">Demo Booking Confirmed</p>
              <p className="mt-1">
                Saved <strong>{savedPass.seats.join(', ')}</strong> in{' '}
                <strong>{savedPass.enclosure}</strong>
                {savedPass.gate ? ` (Gate ${savedPass.gate})` : ''} •{' '}
                <strong>PKR {savedPass.totalPrice?.toLocaleString()}</strong> (Demo).
              </p>
            </div>
          </div>
          <Link
            to="/my-tickets"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            View Pass in My Tickets
          </Link>
        </div>
      ) : checkoutOpen && quantity > 0 ? (
        <form
          onSubmit={handleCheckoutSubmit}
          className="mt-5 space-y-3 rounded-2xl border border-emerald-500/30 bg-slate-950/90 p-4"
        >
          <div className="flex items-center justify-between">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Demo Checkout
            </p>
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div>
            <label htmlFor="checkout-name" className="block text-[11px] font-medium text-slate-400">
              Attendee Name
            </label>
            <input
              id="checkout-name"
              type="text"
              required
              value={attendeeName}
              onChange={(e) => setAttendeeName(e.target.value)}
              placeholder="e.g. Ali Raza"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-email"
              className="block text-[11px] font-medium text-slate-400"
            >
              Email for Demo Pass
            </label>
            <input
              id="checkout-email"
              type="email"
              required
              value={attendeeEmail}
              onChange={(e) => setAttendeeEmail(e.target.value)}
              placeholder="ali@example.com"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-[11px] font-medium text-slate-400"
            >
              Mobile Number (Optional)
            </label>
            <input
              id="checkout-phone"
              type="tel"
              value={attendeePhone}
              onChange={(e) => setAttendeePhone(e.target.value)}
              placeholder="0300-1234567"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Ticket className="h-4 w-4" />
            Confirm Demo Booking (PKR {totalPrice.toLocaleString()})
          </button>
          <p className="text-[10px] text-slate-500">
            Demo checkout only — no real payment is processed and passes are saved locally in your
            browser.
          </p>
        </form>
      ) : (
        <button
          type="button"
          disabled={quantity === 0}
          data-testid="continue-to-checkout-btn"
          onClick={() => {
            if (onProceedToCheckout) {
              onProceedToCheckout();
            } else {
              setCheckoutOpen(true);
            }
          }}
          className="btn-book-feedback mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none"
        >
          <span>
            {quantity > 0
              ? `Continue to Checkout (${quantity} Seat${quantity > 1 ? 's' : ''})`
              : 'Select Seats to Continue'}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-[11px] text-slate-400">
        <Box className="h-4 w-4 shrink-0 text-emerald-400" />
        Demo seat pricing &amp; layout preview; official PCB prices and physical seat numbering are
        TBA.
      </div>
    </div>
  );
}
