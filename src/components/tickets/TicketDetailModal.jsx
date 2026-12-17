import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Download,
  Printer,
  Copy,
  Check,
  User,
  Mail,
  Phone,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import DigitalTicketCard from './DigitalTicketCard';
import { downloadTicketPdf, normalizeTicket } from '../../utils/eTicket';

export default function TicketDetailModal({ pass, onClose, onPrint }) {
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!pass) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pass, onClose]);

  if (!pass) return null;

  const ticket = normalizeTicket(pass);

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(ticket.bookingReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadTicketPdf(pass);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Digital E-Ticket ${ticket.bookingReference}`}
      data-testid="ticket-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-950 p-5 shadow-2xl sm:p-7">
        {/* Top Modal Controls */}
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Digital E-Ticket Details
            </p>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              {ticket.stadiumDisplayName} — {ticket.bookingReference}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyRef}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied Ref
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Ref
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              data-testid="modal-download-pdf-btn"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadingPdf ? 'Generating PDF...' : 'Download PDF'}
            </button>

            <button
              type="button"
              onClick={() => onPrint?.(pass)}
              data-testid="modal-print-ticket-btn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
            >
              <Printer className="h-3.5 w-3.5 text-emerald-400" />
              Print Ticket
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close ticket details"
              data-testid="close-ticket-modal-btn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Full Digital Cricket Ticket */}
        <DigitalTicketCard pass={pass} variant="full" />

        {/* Booking Breakdown & Customer Details (kept on screen only — never encoded into QR) */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-emerald-400">
              Demo Price Breakdown
            </h3>
            <div className="mt-3 space-y-2 text-slate-300">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">
                  Tickets ({ticket.quantity} × PKR {ticket.unitPrice.toLocaleString()})
                </span>
                <span className="font-medium text-white">
                  PKR {ticket.subtotal.toLocaleString()}
                </span>
              </div>
              {ticket.serviceCharge > 0 && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">{ticket.serviceChargeLabel}</span>
                  <span className="font-medium text-white">
                    PKR {ticket.serviceCharge.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2 border-t border-slate-800 pt-2 text-sm">
                <span className="font-bold text-white">Final Demo Total</span>
                <span className="font-display font-bold text-yellow-300">
                  PKR {ticket.totalPrice.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-1 text-[11px]">
                <span className="text-slate-400">Payment Status</span>
                <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-amber-300">
                  {ticket.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-emerald-400">
              Booking Holder (Not Encoded in QR)
            </h3>
            <div className="mt-3 space-y-2 text-slate-300">
              <div className="flex justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <User className="h-3.5 w-3.5 text-emerald-400" />
                  Name
                </span>
                <span className="font-semibold text-white">
                  {ticket.attendeeName || 'Demo Spectator'}
                </span>
              </div>
              {ticket.attendeeEmail && (
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Mail className="h-3.5 w-3.5 text-emerald-400" />
                    Email
                  </span>
                  <span className="font-medium text-slate-200">{ticket.attendeeEmail}</span>
                </div>
              )}
              {ticket.attendeePhone && (
                <div className="flex justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    Phone
                  </span>
                  <span className="font-medium text-slate-200">{ticket.attendeePhone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Prominent Demo Limitation Footer */}
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-100 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p className="leading-relaxed">
              <strong className="text-white">Demonstration E-Ticket Notice:</strong> Generated QR
              codes encode only a TICKcric demo verification identifier (
              <span className="font-mono text-amber-200">{ticket.verificationId}</span>) and are{' '}
              <strong>not accepted</strong> by official PCB or stadium entry systems.
            </p>
          </div>
          {ticket.matchId && ticket.matchId !== 'demo-match' && (
            <Link
              to={`/matches/${ticket.matchId}`}
              onClick={onClose}
              className="no-print inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:border-emerald-500/50 hover:text-white"
            >
              Match Page
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
