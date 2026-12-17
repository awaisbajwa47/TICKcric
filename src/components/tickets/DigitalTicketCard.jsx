import { useEffect, useState } from 'react';
import {
  Ticket,
  MapPin,
  Calendar,
  Clock,
  DoorOpen,
  ShieldAlert,
  CheckCircle2,
  Download,
  Printer,
  Eye,
  Trash2,
  QrCode,
  Info,
} from 'lucide-react';
import {
  downloadTicketPdf,
  generateTicketQrDataUrl,
  normalizeTicket,
} from '../../utils/eTicket';
import TeamFlag from '../common/TeamFlag';

export default function DigitalTicketCard({
  pass,
  variant = 'preview',
  onOpenDetails,
  onPrint,
  onRemove,
}) {
  const ticket = normalizeTicket(pass);
  const [qrUrl, setQrUrl] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    generateTicketQrDataUrl(ticket.qrPayload, variant === 'full' ? 280 : 196)
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [ticket.qrPayload, variant]);

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadTicketPdf(pass);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const isFull = variant === 'full';

  return (
    <article
      data-testid={isFull ? 'digital-ticket-full' : 'digital-ticket-preview'}
      data-stadium-code={ticket.venueCode}
      data-booking-ref={ticket.bookingReference}
      className={`ticket-printable overflow-hidden rounded-3xl border bg-slate-900/90 shadow-xl transition ${
        ticket.accentBorderClass
      } ${isFull ? 'shadow-emerald-950/30' : 'hover:border-emerald-400/50'}`}
    >
      {/* Top Stadium Accent Bar */}
      <div className="h-1.5 w-full" style={{ backgroundColor: ticket.accentHex }} />

      {/* Branded Ticket Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-gradient-to-r px-5 py-4 sm:px-6 ${ticket.accentBgClass}`}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#35D07F]/40 bg-white p-0.5 shadow-md">
            <img
              src="/media/logo-tickcric.jpeg"
              alt="TICKcric Logo"
              className="h-full w-full rounded-lg object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-bold tracking-wider text-white">
                TICK<span className="text-[#35D07F]">CRIC</span>
              </span>
              <span className="rounded-md border border-slate-700 bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Digital E-Ticket
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-300" data-testid="ticket-stadium-name">
              {ticket.stadiumDisplayName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            data-testid="ticket-status-badge"
            className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {ticket.ticketStatus}
          </span>
          <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Demo Ticket
          </span>
        </div>
      </div>

      {/* Main Ticket Body + Perforated QR Stub */}
      <div className="grid divide-y divide-dashed divide-slate-700/80 md:grid-cols-12 md:divide-x md:divide-y-0">
        {/* LEFT: Match, Teams, Venue & Seat Details */}
        <div className="p-5 sm:p-6 md:col-span-8">
          <p className={`text-[11px] font-bold uppercase tracking-wider ${ticket.accentTextClass}`}>
            {ticket.format} • {ticket.series}
          </p>

          <h2
            className={`mt-1.5 font-display font-bold text-white ${
              isFull ? 'text-2xl sm:text-3xl' : 'text-xl'
            }`}
            data-testid="ticket-match-name"
          >
            {ticket.matchName}
          </h2>

          {/* Teams Matchup Pill Bar with Real Flags */}
          <div
            className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-slate-200"
            data-testid="ticket-teams"
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-6 overflow-hidden rounded border border-white/25">
                <TeamFlag
                  code={ticket.homeTeam.code || ticket.homeTeam.short}
                  title={ticket.homeTeam.name}
                />
              </span>
              {ticket.homeTeam.name}
            </span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#F5B942]">
              vs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-6 overflow-hidden rounded border border-white/25">
                <TeamFlag
                  code={ticket.awayTeam.code || ticket.awayTeam.short}
                  title={ticket.awayTeam.name}
                />
              </span>
              {ticket.awayTeam.name}
            </span>
          </div>

          {/* Stadium, Date & Time Strip */}
          <div className="mt-4 grid gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/75 p-3.5 text-xs sm:grid-cols-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Stadium
              </p>
              <p className="mt-1 inline-flex items-center gap-1 font-semibold text-white">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{ticket.stadiumDisplayName}</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Match Date
              </p>
              <p className="mt-1 inline-flex items-center gap-1 font-semibold text-white">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{ticket.displayDate}</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Match Time
              </p>
              <p className="mt-1 inline-flex items-center gap-1 font-semibold text-white">
                <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{ticket.time}</span>
              </p>
            </div>
          </div>

          {/* Enclosure, Row, Seat & Reference Grid */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Enclosure
              </p>
              <p className="mt-1 text-xs font-bold text-emerald-300" data-testid="ticket-enclosure">
                {ticket.enclosure}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-slate-400">
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ backgroundColor: ticket.tierColor }}
                />
                {ticket.tierName}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Row{ticket.rows.length > 1 ? 's' : ''}
              </p>
              <p className="mt-1 font-display text-sm font-bold text-white" data-testid="ticket-row">
                {ticket.rowsLabel}
              </p>
              {ticket.gate && (
                <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-slate-400">
                  <DoorOpen className="h-3 w-3 text-emerald-400" />
                  Gate {ticket.gate}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Seat{ticket.seats.length > 1 ? 's' : ''}
              </p>
              <p
                className="mt-1 font-display text-sm font-bold text-yellow-300"
                data-testid="ticket-seats"
              >
                {ticket.seatsLabel}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                {ticket.quantity} Ticket{ticket.quantity > 1 ? 's' : ''}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Demo Total
              </p>
              <p className="mt-1 font-display text-sm font-bold text-white">
                PKR {ticket.totalPrice.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[10px] text-amber-300">Simulated</p>
            </div>
          </div>

          {/* Booking Reference Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-xs">
            <span className="text-slate-400">Booking Reference</span>
            <span
              className="font-mono font-bold tracking-wider text-emerald-300"
              data-testid="ticket-booking-ref"
            >
              {ticket.bookingReference}
            </span>
          </div>

          {ticket.isRebuildVenue && ticket.rebuildNote && (
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-200">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>{ticket.rebuildNote}</span>
            </p>
          )}
        </div>

        {/* RIGHT: Perforated QR Verification Stub */}
        <div className="flex flex-col items-center justify-between bg-slate-950/85 p-5 text-center sm:p-6 md:col-span-4">
          <div className="w-full">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <QrCode className="h-3.5 w-3.5 text-emerald-400" />
              Demo Verification QR
            </p>

            <div className="mx-auto mt-3 flex w-fit items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-2.5 shadow-lg">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`Demo verification QR code for ${ticket.bookingReference}`}
                  data-testid="ticket-qr-image"
                  data-qr-payload={ticket.qrPayload}
                  className={isFull ? 'h-40 w-40' : 'h-32 w-32'}
                />
              ) : (
                <div
                  className={`flex items-center justify-center bg-slate-100 text-[11px] font-medium text-slate-500 ${
                    isFull ? 'h-40 w-40' : 'h-32 w-32'
                  }`}
                >
                  Generating QR...
                </div>
              )}
            </div>

            <p
              className="mt-2.5 font-mono text-[11px] font-semibold text-slate-200"
              data-testid="ticket-verification-id"
            >
              {ticket.verificationId}
            </p>
          </div>

          <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-[10px] leading-relaxed text-amber-200">
            <p className="inline-flex items-center justify-center gap-1 font-bold text-amber-300">
              <ShieldAlert className="h-3 w-3 shrink-0" />
              Demo Only — Not Official Entry
            </p>
            <p className="mt-1 text-amber-100/90">
              Encodes verification ID only (no personal data). Not accepted by official stadium
              turnstiles.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Action Footer (hidden during print) */}
      {!isFull && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/90 px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenDetails?.(pass)}
              data-testid="open-ticket-details-btn"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <Eye className="h-3.5 w-3.5" />
              Open Ticket Details
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              data-testid="download-ticket-pdf-btn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              {downloadingPdf ? 'Generating PDF...' : 'Download PDF'}
            </button>

            <button
              type="button"
              onClick={() => onPrint?.(pass)}
              data-testid="print-ticket-btn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
            >
              <Printer className="h-3.5 w-3.5 text-emerald-400" />
              Print
            </button>
          </div>

          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(pass.id)}
              aria-label={`Remove ${ticket.matchName} demo ticket`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-800 px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      )}
    </article>
  );
}
