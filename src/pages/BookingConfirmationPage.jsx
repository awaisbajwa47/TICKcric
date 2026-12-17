import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Check,
  Ticket,
  Calendar,
  Clock,
  MapPin,
  DoorOpen,
  User,
  Mail,
  Phone,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  Download,
  Printer,
} from 'lucide-react';
import { getDemoPassByReference } from '../utils/demoPasses';
import { downloadTicketPdf, normalizeTicket } from '../utils/eTicket';
import DigitalTicketCard from '../components/tickets/DigitalTicketCard';

export default function BookingConfirmationPage() {
  const { bookingRef } = useParams();
  const location = useLocation();
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const booking = location.state?.booking || getDemoPassByReference(bookingRef);

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-center sm:p-12">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Demo Booking Not Found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-slate-400">
            We could not locate that demo booking reference in your browser&apos;s local storage.
            Check your saved demo passes in My Tickets or start a new booking.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/my-tickets"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Ticket className="h-4 w-4" />
              Go to My Tickets
            </Link>
            <Link
              to="/matches"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse Matches
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const normalizedTicket = normalizeTicket(booking);
  const refCode = normalizedTicket.bookingReference;
  const rowsList = normalizedTicket.rows;
  const seatsList = normalizedTicket.seats;
  const subtotal = normalizedTicket.subtotal;
  const serviceCharge = normalizedTicket.serviceCharge;
  const finalTotal = normalizedTicket.totalPrice;

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted environments
    }
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadTicketPdf(booking);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Main Confirmation Card */}
      <div className="overflow-hidden rounded-3xl border border-emerald-500/35 bg-slate-900/85 shadow-2xl shadow-emerald-950/30">
        {/* Header Banner */}
        <div className="border-b border-slate-800 bg-gradient-to-br from-emerald-500/15 via-slate-900 to-slate-950 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Demo Booking Saved
            </span>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Demo Only • Not a Paid PCB Ticket
            </span>
          </div>

          <div className="mt-5 flex items-center gap-4">
            {/* Animation #10: 600ms Animated Booking Success Checkmark */}
            <div
              data-testid="booking-success-checkmark"
              className="animate-success-circle flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#35D07F]/15"
            >
              <svg viewBox="0 0 56 56" className="h-14 w-14" aria-hidden="true">
                <circle
                  cx="28"
                  cy="28"
                  r="25"
                  fill="none"
                  stroke="#35D07F"
                  strokeWidth="3"
                  className="animate-success-ring"
                />
                <path
                  d="M17 28.5 L24.5 36 L39.5 20.5"
                  fill="none"
                  stroke="#35D07F"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-success-check"
                />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
                Demo Booking Confirmation
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-300">
                Your simulated TICKcric booking has been recorded locally in your browser. No real
                payment was processed and this is not a confirmed real-world stadium reservation.
              </p>
            </div>
          </div>

          {/* Unique Demo Reference Box */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-slate-950/90 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                Unique Demo Booking Reference
              </p>
              <p
                className="mt-1 font-mono text-xl font-bold tracking-wider text-emerald-300 sm:text-2xl"
                data-testid="confirmation-booking-ref"
              >
                {refCode}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyRef}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Reference
                </>
              )}
            </button>
          </div>
        </div>

        {/* Body Details */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Demo Notice */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              <strong className="text-white">Demo Pass Distinction:</strong> This booking is a
              preview record saved to your browser&apos;s local storage. It cannot be used for
              physical entry at {booking.stadiumName} and no money was charged.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Match & Seat Summary */}
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-5 text-xs">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-400">
                Match &amp; Seating Details
              </h2>

              <div className="space-y-2 text-slate-300">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Match</span>
                  <span className="text-right font-semibold text-white">{booking.matchTitle}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    Stadium
                  </span>
                  <span className="text-right font-medium text-white">
                    {booking.stadiumName}, {booking.city}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    Date
                  </span>
                  <span className="font-medium text-white">{booking.displayDate}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-emerald-400" />
                    Time
                  </span>
                  <span className="font-medium text-white">{booking.time}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Enclosure</span>
                  <span className="font-semibold text-emerald-300">{booking.enclosure}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Category</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-white">
                    {booking.tierColor && (
                      <span
                        className="h-2.5 w-2.5 rounded-sm border border-white/25"
                        style={{ backgroundColor: booking.tierColor }}
                      />
                    )}
                    {booking.tierName}
                  </span>
                </div>
                {booking.gate && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Entry Gate</span>
                    <span className="inline-flex items-center gap-1 font-medium text-white">
                      <DoorOpen className="h-3.5 w-3.5 text-emerald-400" />
                      Gate {booking.gate}
                    </span>
                  </div>
                )}
                {rowsList.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Row{rowsList.length > 1 ? 's' : ''}</span>
                    <span className="font-semibold text-white">{rowsList.join(', ')}</span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Seats</span>
                  <span className="text-right font-semibold text-yellow-200">
                    {seatsList.join(', ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Customer & Pricing Breakdown */}
            <div className="space-y-4">
              <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-5 text-xs">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-400">
                  Customer Information
                </h2>
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <User className="h-3.5 w-3.5 text-emerald-400" />
                    Full Name
                  </span>
                  <span className="font-semibold text-white" data-testid="confirmation-customer-name">
                    {booking.attendeeName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Mail className="h-3.5 w-3.5 text-emerald-400" />
                    Email
                  </span>
                  <span className="font-medium text-white">{booking.attendeeEmail}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    Phone
                  </span>
                  <span className="font-medium text-white">{booking.attendeePhone}</span>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/90 p-5 text-xs">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-400">
                  Demo Price Summary
                </h2>
                <div className="flex justify-between gap-2 text-slate-300">
                  <span className="text-slate-400">
                    Tickets ({booking.quantity} × PKR {(booking.unitPrice || 0).toLocaleString()})
                  </span>
                  <span className="font-medium text-white">PKR {subtotal.toLocaleString()}</span>
                </div>
                {serviceCharge > 0 && (
                  <div className="flex justify-between gap-2 text-slate-300">
                    <span className="text-slate-400">
                      {booking.serviceChargeLabel || 'Platform Service Charge (Demo)'}
                    </span>
                    <span className="font-medium text-white">
                      PKR {serviceCharge.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2 border-t border-slate-800 pt-2.5 text-sm">
                  <span className="font-bold text-white">Final Demo Total</span>
                  <span
                    className="font-display text-base font-bold text-yellow-300"
                    data-testid="confirmation-final-total"
                  >
                    PKR {finalTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Digital E-Ticket Preview with QR Code */}
          <div className="space-y-3">
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-400">
                Your Digital Demo E-Ticket
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  data-testid="confirmation-download-pdf-btn"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  {downloadingPdf ? 'Generating PDF...' : 'Download PDF E-Ticket'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5 text-emerald-400" />
                  Print
                </button>
              </div>
            </div>
            <DigitalTicketCard pass={booking} variant="full" />
          </div>

          {/* Navigation CTAs */}
          <div className="no-print flex flex-col gap-3 border-t border-slate-800 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to="/my-tickets"
              data-testid="confirmation-my-tickets-link"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <Ticket className="h-4 w-4" />
              View in My Tickets
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              {booking.matchId && booking.matchId !== 'demo-match' && (
                <Link
                  to={`/matches/${booking.matchId}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
                >
                  Back to Match Page
                </Link>
              )}
              <Link
                to="/matches"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
              >
                Browse More Matches
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
