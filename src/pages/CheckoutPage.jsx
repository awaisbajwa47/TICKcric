import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  DoorOpen,
  Ticket,
  User,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Armchair,
  Info,
  LogIn,
} from 'lucide-react';
import {
  calculateCheckoutTotals,
  clearCheckoutDraft,
  loadCheckoutDraft,
  saveCheckoutDraft,
  validateCustomerInfo,
} from '../utils/checkoutSession';
import { useAuth } from '../context/AuthContext';
import { submitBooking } from '../services/bookingService';

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isSupabaseConfigured } = useAuth();

  // Prefer navigation state if provided, otherwise fall back to persisted session draft
  const [draft] = useState(() => {
    const fromState = location.state?.checkoutDraft;
    if (fromState && Array.isArray(fromState.selectedSeats) && fromState.selectedSeats.length > 0) {
      saveCheckoutDraft(fromState);
      return fromState;
    }
    return loadCheckoutDraft();
  });

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
  });
  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    phone: false,
  });
  const [errors, setErrors] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill customer fields from authenticated Supabase profile when available
  useEffect(() => {
    if (!user && !profile) return;
    setForm((prev) => ({
      fullName: prev.fullName || profile?.full_name || user?.user_metadata?.full_name || '',
      email: prev.email || user?.email || profile?.email || '',
      phone: prev.phone || profile?.phone || user?.user_metadata?.phone || '',
    }));
  }, [user, profile]);

  if (!draft || !Array.isArray(draft.selectedSeats) || draft.selectedSeats.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <Armchair className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
            No Seats Selected for Checkout
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            Please choose a match at Gaddafi Stadium Lahore or National Stadium Karachi and select
            your individual seats before proceeding to demo checkout.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/matches"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Ticket className="h-4 w-4" />
              Browse Matches
            </Link>
            <Link
              to="/stadiums"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
            >
              Explore Stadiums
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pricing = calculateCheckoutTotals(draft.selectedSeats, draft.unitPrice);
  const selectedRows = Array.from(new Set(draft.selectedSeats.map((s) => s.row)));
  const selectedSeatLabels = draft.selectedSeats.map((s) => s.id);
  const returnPath = draft.returnPath || (draft.matchId ? `/matches/${draft.matchId}` : '/matches');

  const handleFieldChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (touched[field] || submitAttempted) {
      const validation = validateCustomerInfo(nextForm);
      setErrors(validation.errors);
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const validation = validateCustomerInfo(form);
    setErrors(validation.errors);
  };

  const handleBackToSeats = () => {
    // Keep checkout draft in sessionStorage so the seat selection page restores every selected seat
    saveCheckoutDraft(draft);
    navigate(returnPath, {
      state: {
        restoreCheckoutDraft: true,
        restoredDraft: draft,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setTouched({ fullName: true, email: true, phone: true });
    setServerError('');

    const validation = validateCustomerInfo(form);
    setErrors(validation.errors);
    if (!validation.isValid) {
      setShakeCount((c) => c + 1);
      return;
    }

    if (isSupabaseConfigured && !user) {
      setServerError('Please sign in first so your seats can be atomically reserved on the server.');
      return;
    }

    setSubmitting(true);
    try {
      const { booking: pass, error } = await submitBooking({
        draft,
        customer: validation.cleaned,
        pricing,
        user,
      });

      if (error || !pass) {
        setServerError(error?.message || 'Booking could not be completed. Please try again.');
        return;
      }

      clearCheckoutDraft();
      navigate(`/booking-confirmation/${encodeURIComponent(pass.bookingReference)}`, {
        replace: true,
        state: { booking: pass },
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Bar: Back Button + Step Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBackToSeats}
          data-testid="back-to-seat-selection"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Seat Selection
        </button>

        <ol className="flex items-center gap-2 text-[11px] font-semibold">
          <li className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            1. Seats Selected
          </li>
          <span className="text-slate-600">→</span>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-amber-200">
            2. Demo Checkout
          </li>
          <span className="text-slate-600">→</span>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-slate-500">
            3. Confirmation
          </li>
        </ol>
      </div>

      {/* Prominent Demo Checkout Disclaimer */}
      <div
        role="note"
        className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div>
          <p className="font-semibold text-white">
            Demo Checkout Preview — No Real Payment Processed
          </p>
          <p className="mt-1 text-amber-100/90">
            This is a simulated TICKcric booking flow for demonstration purposes. No payment card is
            charged, no real-world PCB ticket is issued, and your demo booking is stored locally in
            this browser under <strong>My Tickets</strong>.
          </p>
        </div>
      </div>

      {/* Page Heading */}
      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
          TICKcric Demo Checkout • {draft.stadiumName}
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
          Complete Your Demo Ticket Booking
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Review your match details and selected seats, then enter your contact information to
          generate a unique demo booking reference.
        </p>
      </div>

      {/* Responsive 2-Column Checkout Layout */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Customer Information Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            data-testid="checkout-form"
            className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Customer Information</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Required to personalize your demo booking confirmation and local pass.
                </p>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                No CNIC Required
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {/* Full Name */}
              <div
                key={`name-field-${errors.fullName ? shakeCount : 0}`}
                className={errors.fullName && shakeCount > 0 ? 'animate-field-shake' : ''}
              >
                <label
                  htmlFor="checkout-full-name"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  <User className="h-3.5 w-3.5 text-emerald-400" />
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  id="checkout-full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  onBlur={() => handleFieldBlur('fullName')}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'error-full-name' : undefined}
                  placeholder="e.g. Muhammad Ali Raza"
                  className={`mt-2 w-full rounded-xl border bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition ${
                    errors.fullName
                      ? 'border-rose-500/80 focus:border-rose-400'
                      : 'border-slate-700 focus:border-emerald-500'
                  }`}
                />
                {errors.fullName && (
                  <p
                    id="error-full-name"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div
                key={`email-field-${errors.email ? shakeCount : 0}`}
                className={errors.email && shakeCount > 0 ? 'animate-field-shake' : ''}
              >
                <label
                  htmlFor="checkout-email"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  <Mail className="h-3.5 w-3.5 text-emerald-400" />
                  Email Address <span className="text-rose-400">*</span>
                </label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={() => handleFieldBlur('email')}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'error-email' : undefined}
                  placeholder="e.g. ali.raza@example.com"
                  className={`mt-2 w-full rounded-xl border bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition ${
                    errors.email
                      ? 'border-rose-500/80 focus:border-rose-400'
                      : 'border-slate-700 focus:border-emerald-500'
                  }`}
                />
                {errors.email && (
                  <p
                    id="error-email"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div
                key={`phone-field-${errors.phone ? shakeCount : 0}`}
                className={errors.phone && shakeCount > 0 ? 'animate-field-shake' : ''}
              >
                <label
                  htmlFor="checkout-phone"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  <Phone className="h-3.5 w-3.5 text-emerald-400" />
                  Phone Number <span className="text-rose-400">*</span>
                </label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  onBlur={() => handleFieldBlur('phone')}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'error-phone' : undefined}
                  placeholder="e.g. 0300-1234567 or +92 300 1234567"
                  className={`mt-2 w-full rounded-xl border bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition ${
                    errors.phone
                      ? 'border-rose-500/80 focus:border-rose-400'
                      : 'border-slate-700 focus:border-emerald-500'
                  }`}
                />
                {errors.phone && (
                  <p
                    id="error-phone"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Privacy / Demo Notice */}
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-xs leading-relaxed text-slate-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <p>
                We intentionally do <strong className="text-slate-200">not</strong> collect CNIC or
                payment card details in this demo checkout. Confirming generates a simulated demo
                booking reference saved locally on your device.
              </p>
            </div>

            {/* Server Sign-In Prompt (only shown when Supabase is active & user is signed out) */}
            {isSupabaseConfigured && !user && (
              <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#35D07F]/40 bg-[#35D07F]/10 p-4 text-xs sm:flex-row sm:items-center">
                <p className="text-slate-200">
                  <strong className="text-white">Sign in required for server booking:</strong> Your
                  selected seats are safely saved while you sign in.
                </p>
                <Link
                  to="/login?redirect=%2Fcheckout"
                  className="btn-book-feedback inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#35D07F] px-4 py-2 text-xs font-bold text-[#101820]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Link>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="animate-field-shake mt-5 flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Form Action Buttons */}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleBackToSeats}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Seat Selection
              </button>

              <button
                type="submit"
                disabled={submitting}
                data-testid="confirm-booking-btn"
                className="btn-book-feedback inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 disabled:opacity-60"
              >
                <Ticket className="h-4 w-4" />
                {submitting
                  ? 'Confirming Booking...'
                  : `Confirm Demo Booking (PKR ${pricing.finalTotal.toLocaleString()})`}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Complete Booking Summary */}
        <div className="lg:col-span-5">
          <aside className="sticky top-24 rounded-3xl border border-slate-800 bg-slate-900/85 p-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <h2 className="font-display text-lg font-bold text-white">Booking Summary</h2>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Demo Reservation
              </span>
            </div>

            {/* Match & Venue Details */}
            <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
              {draft.format && (
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  {draft.format}
                  {draft.series ? ` • ${draft.series}` : ''}
                </p>
              )}
              <h3 className="mt-1 font-display text-lg font-bold text-white" data-testid="checkout-match-name">
                {draft.matchTitle}
              </h3>

              <div className="mt-3 space-y-2 text-xs text-slate-300">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    Stadium
                  </span>
                  <span className="text-right font-semibold text-white" data-testid="checkout-stadium-name">
                    {draft.stadiumName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">City</span>
                  <span className="font-medium text-white" data-testid="checkout-stadium-city">
                    {draft.stadiumCity}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    Match Date
                  </span>
                  <span className="font-medium text-white" data-testid="checkout-match-date">
                    {draft.displayDate}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-emerald-400" />
                    Match Time
                  </span>
                  <span className="font-medium text-white" data-testid="checkout-match-time">
                    {draft.time}
                  </span>
                </div>
              </div>
            </div>

            {/* Enclosure, Rows & Individual Seats */}
            <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Selected Enclosure</span>
                <span className="font-semibold text-emerald-300" data-testid="checkout-enclosure">
                  {draft.enclosure}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Ticket Category</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  {draft.tierColor && (
                    <span
                      className="h-2.5 w-2.5 rounded-sm border border-white/25"
                      style={{ backgroundColor: draft.tierColor }}
                    />
                  )}
                  {draft.tierName}
                </span>
              </div>

              {draft.gate && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Entry Gate</span>
                  <span className="inline-flex items-center gap-1 font-medium text-white">
                    <DoorOpen className="h-3.5 w-3.5 text-emerald-400" />
                    Gate {draft.gate}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">
                  Selected Row{selectedRows.length > 1 ? 's' : ''}
                </span>
                <span className="font-semibold text-white" data-testid="checkout-rows">
                  {selectedRows.join(', ')}
                </span>
              </div>

              <div className="border-t border-slate-800 pt-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Selected Seat Numbers
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5" data-testid="checkout-seats">
                  {draft.selectedSeats.map((seat) => (
                    <span
                      key={seat.uid}
                      className="inline-flex items-center rounded-lg border border-yellow-400/40 bg-yellow-400/15 px-2.5 py-1 text-xs font-semibold text-yellow-200"
                    >
                      Row {seat.row} · {seat.id}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Price & Service Charge Breakdown */}
            <div className="mt-4 space-y-2 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 text-xs">
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span className="text-slate-400">Ticket Quantity</span>
                <span className="font-semibold text-white" data-testid="checkout-quantity">
                  {pricing.quantity} Ticket{pricing.quantity === 1 ? '' : 's'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span className="text-slate-400">Individual Ticket Price (Demo)</span>
                <span className="font-medium text-white" data-testid="checkout-unit-price">
                  PKR {pricing.unitPrice.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span className="text-slate-400">
                  Tickets Subtotal ({pricing.quantity} × PKR {pricing.unitPrice.toLocaleString()})
                </span>
                <span className="font-medium text-white" data-testid="checkout-subtotal">
                  PKR {pricing.subtotal.toLocaleString()}
                </span>
              </div>

              {pricing.serviceChargeEnabled && (
                <div className="flex items-center justify-between gap-2 text-slate-300">
                  <span className="text-slate-400">{pricing.serviceChargeLabel}</span>
                  <span className="font-medium text-white" data-testid="checkout-service-charge">
                    PKR {pricing.serviceCharge.toLocaleString()}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-3 text-sm">
                <span className="font-bold text-white">Final Payable Amount (Demo)</span>
                <span
                  className="font-display text-lg font-bold text-yellow-300"
                  data-testid="checkout-final-total"
                >
                  PKR {pricing.finalTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {draft.stadiumId === 'national-stadium-karachi' && (
              <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-200">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>
                  NSK pre-demolition demo seating layout shown; Phase 2 redevelopment targets 50,000
                  seats by March 2027.
                </span>
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
