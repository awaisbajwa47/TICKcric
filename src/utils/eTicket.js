import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { getMatchById } from '../data/matches';

/**
 * Deterministic 32-bit FNV-1a hash (hex) for generating a stable, opaque
 * verification token per booking without including any customer PII.
 */
function hashToHex(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

/**
 * Resolves official venue display naming and stadium-specific styling.
 * Ensures GSL always renders as "Gaddafi Stadium Lahore" and
 * NSK always renders as "National Stadium Karachi".
 */
export function getTicketStadiumInfo(pass) {
  const id = pass?.stadiumId || '';
  const combined = `${pass?.stadiumName || ''} ${pass?.city || ''}`.toLowerCase();

  if (id === 'national-stadium-karachi' || combined.includes('karachi') || combined.includes('national')) {
    return {
      stadiumId: 'national-stadium-karachi',
      stadiumDisplayName: 'National Stadium Karachi',
      officialSubtitle: 'National Bank Cricket Arena',
      venueCode: 'NSK',
      city: 'Karachi',
      accentHex: '#1D63D8',
      accentBgClass: 'from-blue-600/25 via-slate-900 to-slate-950',
      accentBorderClass: 'border-blue-500/35',
      accentTextClass: 'text-blue-300',
      isRebuildVenue: true,
      rebuildNote:
        'Pre-demolition schematic demo ticket — NSK Phase 2 redevelopment targets 50,000 seats by March 2027.',
    };
  }

  if (id === 'multan-cricket-stadium' || combined.includes('multan')) {
    return {
      stadiumId: 'multan-cricket-stadium',
      stadiumDisplayName: 'Multan Cricket Stadium',
      officialSubtitle: 'Gulshan-e-Yousaf, Multan',
      venueCode: 'MCS',
      city: 'Multan',
      accentHex: '#2F6F62',
      accentBgClass: 'from-teal-600/25 via-slate-900 to-slate-950',
      accentBorderClass: 'border-teal-500/35',
      accentTextClass: 'text-teal-300',
      isRebuildVenue: false,
      rebuildNote: null,
    };
  }

  if (id === 'rawalpindi-cricket-stadium' || combined.includes('rawalpindi') || combined.includes('pindi')) {
    return {
      stadiumId: 'rawalpindi-cricket-stadium',
      stadiumDisplayName: 'Rawalpindi Cricket Stadium',
      officialSubtitle: 'Pindi Cricket Stadium · Stadium Road',
      venueCode: 'RCS',
      city: 'Rawalpindi',
      accentHex: '#0E5A36',
      accentBgClass: 'from-emerald-700/25 via-slate-900 to-slate-950',
      accentBorderClass: 'border-emerald-500/35',
      accentTextClass: 'text-emerald-300',
      isRebuildVenue: false,
      rebuildNote: null,
    };
  }

  return {
    stadiumId: 'gaddafi-stadium-lahore',
    stadiumDisplayName: 'Gaddafi Stadium Lahore',
    officialSubtitle: 'Home of Pakistan Cricket',
    venueCode: 'GSL',
    city: 'Lahore',
    accentHex: '#15994E',
    accentBgClass: 'from-emerald-600/25 via-slate-900 to-slate-950',
    accentBorderClass: 'border-emerald-500/35',
    accentTextClass: 'text-emerald-300',
    isRebuildVenue: false,
    rebuildNote: null,
  };
}

/**
 * Resolves structured home and away team details from match catalog or title.
 */
export function getTicketTeams(pass) {
  const catalogMatch = pass?.matchId ? getMatchById(pass.matchId) : null;
  if (catalogMatch?.homeTeam && catalogMatch?.awayTeam) {
    return {
      homeTeam: catalogMatch.homeTeam,
      awayTeam: catalogMatch.awayTeam,
    };
  }

  const title = pass?.matchTitle || 'Team A vs Team B';
  const parts = title.split(/\s+vs\.?\s+/i);
  const homeName = parts[0]?.trim() || title;
  const awayName = parts[1]?.trim() || 'Opponent';

  return {
    homeTeam: {
      name: homeName,
      short: homeName.slice(0, 3).toUpperCase(),
      flag: '',
    },
    awayTeam: {
      name: awayName,
      short: awayName.slice(0, 3).toUpperCase(),
      flag: '',
    },
  };
}

/**
 * Generates an opaque, privacy-safe QR verification identifier.
 * Strictly encodes ONLY a booking verification identifier — never customer
 * personal information (name, email, phone, or CNIC).
 */
export function buildBookingVerification(pass) {
  const venue = getTicketStadiumInfo(pass);
  const baseId = pass?.id || 'demo-ticket';
  const fallbackDigest = hashToHex(`${baseId}|${pass?.matchId || ''}|${venue.venueCode}`);

  const bookingReference =
    pass?.bookingReference || `TC-DEMO-${venue.venueCode}-${fallbackDigest}`;

  const seatsKey = Array.isArray(pass?.seats) ? pass.seats.join(',') : '';
  const verificationHash = hashToHex(
    `${bookingReference}|${baseId}|${venue.venueCode}|${pass?.matchId || ''}|${seatsKey}`
  );
  const verificationId = pass?.verificationId || `VER-${venue.venueCode}-${verificationHash}`;

  // Opaque booking verification string only — zero customer PII
  const qrPayload = `TICKCRIC:DEMO:V1|REF=${bookingReference}|VID=${verificationId}`;

  return {
    bookingReference,
    verificationId,
    qrPayload,
  };
}

/**
 * Normalizes any saved pass from demoPasses.js (both legacy and checkout passes)
 * into a complete digital e-ticket model.
 */
export function normalizeTicket(pass) {
  const venue = getTicketStadiumInfo(pass);
  const { homeTeam, awayTeam } = getTicketTeams(pass);
  const { bookingReference, verificationId, qrPayload } = buildBookingVerification(pass);

  const seats = Array.isArray(pass?.seats) && pass.seats.length > 0 ? pass.seats : [];
  const rows =
    Array.isArray(pass?.rows) && pass.rows.length > 0
      ? pass.rows
      : Array.from(
          new Set(
            seats
              .map((s) => String(s).split('-')[0])
              .filter(Boolean)
          )
        );

  const quantity = pass?.quantity || seats.length || 1;
  const unitPrice = typeof pass?.unitPrice === 'number' ? pass.unitPrice : 0;
  const subtotal =
    typeof pass?.subtotal === 'number' ? pass.subtotal : unitPrice * quantity;
  const serviceCharge = typeof pass?.serviceCharge === 'number' ? pass.serviceCharge : 0;
  const totalPrice =
    typeof pass?.totalPrice === 'number' ? pass.totalPrice : subtotal + serviceCharge;

  return {
    raw: pass,
    id: pass?.id || bookingReference,
    bookingReference,
    verificationId,
    qrPayload,
    ticketStatus: pass?.ticketStatus || 'Demo Confirmed',
    paymentStatus: pass?.paymentStatus || 'unpaid_demo',
    storageBackend: pass?.storageBackend || 'local',
    isDemo: true,
    matchId: pass?.matchId || 'demo-match',
    segmentId: pass?.segmentId || null,
    matchName: pass?.matchTitle || `${homeTeam.name} vs ${awayTeam.name}`,
    format: pass?.format || 'T20I',
    series: pass?.series || 'TICKcric Demo Fixture',
    homeTeam,
    awayTeam,
    displayDate: pass?.displayDate || 'TBA',
    time: pass?.time || 'TBA',
    stadiumId: venue.stadiumId,
    stadiumDisplayName: venue.stadiumDisplayName,
    officialSubtitle: venue.officialSubtitle,
    venueCode: venue.venueCode,
    city: venue.city,
    accentHex: venue.accentHex,
    accentBgClass: venue.accentBgClass,
    accentBorderClass: venue.accentBorderClass,
    accentTextClass: venue.accentTextClass,
    isRebuildVenue: venue.isRebuildVenue,
    rebuildNote: venue.rebuildNote,
    enclosure: pass?.enclosure || 'General Stand',
    tierName: pass?.tierName || 'General',
    tierColor: pass?.tierColor || venue.accentHex,
    gate: pass?.gate || null,
    rows,
    rowsLabel: rows.length > 0 ? rows.join(', ') : 'TBA',
    seats,
    seatsLabel: seats.length > 0 ? seats.join(', ') : `${quantity} Demo Seat${quantity > 1 ? 's' : ''}`,
    quantity,
    unitPrice,
    subtotal,
    serviceCharge,
    serviceChargeLabel: pass?.serviceChargeLabel || 'Platform Service Charge (5% Demo)',
    totalPrice,
    attendeeName: pass?.attendeeName || '',
    attendeeEmail: pass?.attendeeEmail || '',
    attendeePhone: pass?.attendeePhone || '',
    createdAt: pass?.createdAt || null,
  };
}

/**
 * Generates a crisp QR code PNG data URL for the opaque verification identifier.
 */
export async function generateTicketQrDataUrl(qrPayload, width = 240) {
  return QRCode.toDataURL(qrPayload, {
    width,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#020617',
      light: '#FFFFFF',
    },
  });
}

/**
 * Generates and downloads a formatted PDF demonstration e-ticket using jsPDF + QRCode.
 */
export async function downloadTicketPdf(pass) {
  const ticket = normalizeTicket(pass);
  const qrDataUrl = await generateTicketQrDataUrl(ticket.qrPayload, 320);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = 210;
  const marginX = 14;
  const cardW = pageW - marginX * 2;
  const topY = 16;

  // Stadium RGB accent
  const accentRgb =
    ticket.venueCode === 'NSK'
      ? [29, 99, 216]
      : ticket.venueCode === 'MCS'
        ? [47, 111, 98]
        : ticket.venueCode === 'RCS'
          ? [14, 90, 54]
          : [21, 153, 78];

  // Outer card background (clean light paper-friendly ticket with dark header)
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.roundedRect(marginX, topY, cardW, 178, 4, 4, 'FD');

  // Dark slate branded header bar
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(marginX, topY, cardW, 28, 4, 4, 'F');
  doc.rect(marginX, topY + 20, cardW, 8, 'F');

  // Top stadium accent strip
  doc.setFillColor(...accentRgb);
  doc.rect(marginX, topY, cardW, 3, 'F');

  // TICKcric Branding
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('TICKcric', marginX + 7, topY + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text('DIGITAL CRICKET E-TICKET  •  DEMONSTRATION PASS', marginX + 7, topY + 19.5);

  // Status badge on header right
  doc.setFillColor(...accentRgb);
  doc.roundedRect(marginX + cardW - 46, topY + 8, 39, 9, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(ticket.ticketStatus.toUpperCase(), marginX + cardW - 26.5, topY + 13.7, {
    align: 'center',
  });

  // Amber demonstration warning strip
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.35);
  doc.rect(marginX + 6, topY + 33, cardW - 12, 11, 'FD');
  doc.setTextColor(146, 64, 14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.text(
    'DEMONSTRATION TICKET ONLY — Not an official PCB ticket. QR code is NOT accepted by official stadium entry systems.',
    pageW / 2,
    topY + 39.8,
    { align: 'center' }
  );

  // Main left section (Match + Stadium + Seating) & Right QR stub
  const bodyY = topY + 50;
  const leftW = 116;
  const stubX = marginX + leftW + 10;
  const stubW = cardW - leftW - 16;

  // Series & Format
  doc.setTextColor(...accentRgb);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`${ticket.format}  •  ${ticket.series}`.toUpperCase(), marginX + 7, bodyY);

  // Match Name
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(ticket.matchName, marginX + 7, bodyY + 8);

  // Teams line
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    `Teams: ${ticket.homeTeam.name} (${ticket.homeTeam.short}) vs ${ticket.awayTeam.name} (${ticket.awayTeam.short})`,
    marginX + 7,
    bodyY + 14.5
  );

  // Stadium & Date/Time box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX + 7, bodyY + 19, leftW - 2, 28, 2.5, 2.5, 'FD');

  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.text('STADIUM', marginX + 11, bodyY + 25);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.text(ticket.stadiumDisplayName, marginX + 11, bodyY + 30.5);

  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('MATCH DATE & TIME', marginX + 11, bodyY + 37.5);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9.5);
  doc.text(`${ticket.displayDate}  •  ${ticket.time}`, marginX + 11, bodyY + 42.8);

  // Seating Specs Grid (Enclosure, Category, Gate, Row, Seat, Reference)
  const gridY = bodyY + 52;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX + 7, gridY, leftW - 2, 54, 2.5, 2.5, 'FD');

  const drawField = (label, value, x, y, maxWidth = 52) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(label.toUpperCase(), x, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    const lines = doc.splitTextToSize(String(value), maxWidth);
    doc.text(lines[0] || String(value), x, y + 5);
  };

  drawField('Enclosure', ticket.enclosure, marginX + 11, gridY + 7, 54);
  drawField('Category', ticket.tierName, marginX + 68, gridY + 7, 50);

  drawField('Row Number(s)', ticket.rowsLabel, marginX + 11, gridY + 21, 54);
  drawField('Entry Gate', ticket.gate ? `Gate ${ticket.gate}` : 'Pavilion / Gate TBA', marginX + 68, gridY + 21, 50);

  drawField('Seat Number(s)', ticket.seatsLabel, marginX + 11, gridY + 35, 54);
  drawField('Ticket Status', ticket.ticketStatus, marginX + 68, gridY + 35, 50);

  drawField('Booking Reference', ticket.bookingReference, marginX + 11, gridY + 46.5, 104);

  // Perforated vertical divider line
  doc.setDrawColor(148, 163, 184);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(stubX - 4, bodyY - 2, stubX - 4, gridY + 56);
  doc.setLineDashPattern([], 0);

  // Right QR Stub Panel
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(stubX, bodyY, stubW, 106, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('DEMO VERIFICATION QR', stubX + stubW / 2, bodyY + 8, { align: 'center' });

  // QR Image
  const qrSize = 44;
  doc.addImage(qrDataUrl, 'PNG', stubX + (stubW - qrSize) / 2, bodyY + 12, qrSize, qrSize);

  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(ticket.bookingReference, stubX + stubW / 2, bodyY + 63, { align: 'center' });

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  doc.text(ticket.verificationId, stubX + stubW / 2, bodyY + 68.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  const qrPrivacyNote = doc.splitTextToSize(
    'QR encodes only a demo verification identifier (no personal info). Not valid for official venue entry.',
    stubW - 8
  );
  doc.text(qrPrivacyNote, stubX + stubW / 2, bodyY + 76, { align: 'center' });

  // Quantity & Demo Total inside stub bottom
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(stubX + 4, bodyY + 90, stubW - 8, 12, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text(`${ticket.quantity} TICKET${ticket.quantity > 1 ? 'S' : ''} (DEMO)`, stubX + stubW / 2, bodyY + 94.8, {
    align: 'center',
  });
  doc.setFontSize(9.5);
  doc.setTextColor(...accentRgb);
  doc.text(`PKR ${ticket.totalPrice.toLocaleString()}`, stubX + stubW / 2, bodyY + 99.8, {
    align: 'center',
  });

  // Footer inside card
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  const footerLine = ticket.isRebuildVenue && ticket.rebuildNote
    ? ticket.rebuildNote
    : 'Generated by TICKcric Demo Platform • Saved locally in browser • No payment processed.';
  doc.text(footerLine, marginX + 7, topY + 170);

  doc.save(`TICKcric-Demo-Ticket-${ticket.bookingReference}.pdf`);
}
