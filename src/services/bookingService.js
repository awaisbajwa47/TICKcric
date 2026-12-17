import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { loadDemoPasses, removeDemoPass, saveDemoPass } from '../utils/demoPasses';
import { generateDemoBookingReference } from '../utils/checkoutSession';
import { buildBookingVerification } from '../utils/eTicket';

/**
 * Queries server-side booked seat codes for a match + enclosure via privacy-safe
 * RPC `get_match_booked_seat_ids` (returns seat IDs/codes only, zero PII).
 * Falls back cleanly to localStorage passes when Supabase is not configured.
 */
export async function fetchBookedSeatCodes({
  matchId,
  stadiumId,
  segmentId,
  enclosureName,
}) {
  const localCodes = loadDemoPasses()
    .filter(
      (p) =>
        p.matchId === matchId &&
        (!p.stadiumId || p.stadiumId === stadiumId) &&
        (p.segmentId === segmentId || p.enclosure === enclosureName) &&
        Array.isArray(p.seats)
    )
    .flatMap((p) => p.seats);

  if (!isSupabaseConfigured || !supabase || !matchId || !stadiumId || !segmentId) {
    return Array.from(new Set(localCodes));
  }

  const enclosureId = `${stadiumId}:${segmentId}`;
  try {
    const { data, error } = await supabase.rpc('get_match_booked_seat_ids', {
      p_match_id: matchId,
      p_enclosure_id: enclosureId,
    });
    if (error || !Array.isArray(data)) {
      return Array.from(new Set(localCodes));
    }
    const serverCodes = data.map((row) => row.seat_code).filter(Boolean);
    return Array.from(new Set([...localCodes, ...serverCodes]));
  } catch {
    return Array.from(new Set(localCodes));
  }
}

/**
 * Executes an atomic server-side booking via `create_atomic_booking` RPC when
 * Supabase is configured & user is signed in.
 * Guarantees row-level seat locking, double-booking prevention, server pricing,
 * and separate `payments` status storage.
 *
 * Falls back to local demo pass storage when Supabase is not configured yet.
 */
export async function submitBooking({
  draft,
  customer,
  pricing,
  user,
}) {
  const selectedRows = Array.from(new Set(draft.selectedSeats.map((s) => s.row)));
  const selectedSeatLabels = draft.selectedSeats.map((s) => s.id);
  const selectedSeatUids = draft.selectedSeats.map((s) => s.uid);

  // Server-backed atomic Supabase booking path
  if (isSupabaseConfigured && supabase && user) {
    const enclosureId = `${draft.stadiumId}:${draft.segmentId}`;
    const { data, error } = await supabase.rpc('create_atomic_booking', {
      p_match_id: draft.matchId,
      p_stadium_id: draft.stadiumId,
      p_enclosure_id: enclosureId,
      p_seat_ids: selectedSeatUids,
      p_customer_name: customer.fullName,
      p_customer_email: customer.email,
      p_customer_phone: customer.phone,
      p_is_demo: true,
      p_source: 'web_checkout',
    });

    if (error) {
      const msg = error.message || 'Could not complete server booking.';
      if (msg.includes('SEAT_ALREADY_BOOKED')) {
        return {
          booking: null,
          error: new Error(
            msg.replace(/^.*SEAT_ALREADY_BOOKED:\s*/i, '') +
              ' Please return to seat selection and pick different seats.'
          ),
        };
      }
      return { booking: null, error: new Error(msg) };
    }

    const pass = {
      id: data.booking_id,
      bookingReference: data.booking_reference,
      verificationId: data.verification_id,
      ticketStatus: data.booking_status === 'confirmed' ? 'Confirmed' : 'Demo Confirmed',
      paymentStatus: data.payment_status || 'unpaid_demo',
      storageBackend: 'supabase',
      isDemo: true,
      matchId: draft.matchId,
      stadiumId: draft.stadiumId,
      segmentId: draft.segmentId,
      series: draft.series || 'TICKcric Demo Fixture',
      format: draft.format || 'T20I',
      matchTitle: draft.matchTitle,
      flags: draft.flags || '',
      stadiumName: draft.stadiumName,
      city: draft.stadiumCity,
      displayDate: draft.displayDate || 'TBA',
      time: draft.time || 'TBA',
      tierName: draft.tierName,
      tierColor: draft.tierColor || '#35D07F',
      enclosure: draft.enclosure,
      gate: draft.gate || null,
      quantity: data.quantity,
      unitPrice: data.unit_price_pkr,
      subtotal: data.subtotal_pkr,
      serviceCharge: data.service_charge_pkr,
      serviceChargeLabel: pricing.serviceChargeLabel,
      totalPrice: data.total_pkr,
      rows: selectedRows,
      seats: selectedSeatLabels,
      seatUids: selectedSeatUids,
      attendeeName: customer.fullName,
      attendeeEmail: customer.email,
      attendeePhone: customer.phone,
      createdAt: new Date().toISOString(),
    };

    window.dispatchEvent(new Event('tickcric:passes-changed'));
    return { booking: pass, error: null };
  }

  // Local browser demo fallback (when Supabase env is not configured)
  const bookingReference = generateDemoBookingReference(draft.stadiumId);
  const bookingId = `demo-${Date.now()}`;
  const verification = buildBookingVerification({
    id: bookingId,
    bookingReference,
    stadiumId: draft.stadiumId,
    stadiumName: draft.stadiumName,
    city: draft.stadiumCity,
    matchId: draft.matchId || 'demo-match',
    seats: selectedSeatLabels,
  });

  const pass = {
    id: bookingId,
    bookingReference,
    verificationId: verification.verificationId,
    ticketStatus: 'Demo Confirmed',
    paymentStatus: 'unpaid_demo',
    storageBackend: 'local',
    isDemo: true,
    matchId: draft.matchId || 'demo-match',
    stadiumId: draft.stadiumId,
    segmentId: draft.segmentId || null,
    series: draft.series || 'TICKcric Demo Fixture',
    format: draft.format || 'T20I',
    matchTitle: draft.matchTitle,
    flags: draft.flags || '',
    stadiumName: draft.stadiumName,
    city: draft.stadiumCity,
    displayDate: draft.displayDate || 'TBA',
    time: draft.time || 'TBA',
    tierName: draft.tierName,
    tierColor: draft.tierColor || '#35D07F',
    enclosure: draft.enclosure,
    gate: draft.gate || null,
    quantity: pricing.quantity,
    unitPrice: pricing.unitPrice,
    subtotal: pricing.subtotal,
    serviceCharge: pricing.serviceCharge,
    serviceChargeLabel: pricing.serviceChargeLabel,
    totalPrice: pricing.finalTotal,
    rows: selectedRows,
    seats: selectedSeatLabels,
    seatUids: selectedSeatUids,
    attendeeName: customer.fullName,
    attendeeEmail: customer.email,
    attendeePhone: customer.phone,
    createdAt: new Date().toISOString(),
  };

  saveDemoPass(pass);
  return { booking: pass, error: null };
}

/**
 * Fetches all bookings for the signed-in user from Supabase (with joined stadium,
 * match, enclosure, seats, and separate payment status).
 * Falls back to localStorage passes when Supabase is not configured.
 */
export async function fetchUserBookings(user) {
  if (!isSupabaseConfigured || !supabase || !user) {
    return loadDemoPasses();
  }

  const { data, error } = await supabase
    .from('bookings')
    .select(
      `
      id,
      booking_reference,
      verification_id,
      match_id,
      stadium_id,
      enclosure_id,
      customer_name,
      customer_email,
      customer_phone,
      quantity,
      unit_price_pkr,
      subtotal_pkr,
      service_charge_pkr,
      total_pkr,
      booking_status,
      is_demo,
      created_at,
      stadiums ( id, name, official_name, city ),
      matches ( id, series, format, home_team, away_team, display_date, match_time ),
      enclosures ( id, segment_id, name, tier_name, gate, seat_color ),
      booking_seats ( seat_id, seat_code, row_label, status ),
      payments ( id, payment_status, amount_pkr, provider )
    `
    )
    .eq('user_id', user.id)
    .neq('booking_status', 'cancelled')
    .order('created_at', { ascending: false });

  if (error || !Array.isArray(data)) {
    return loadDemoPasses();
  }

  return data.map((row) => {
    const activeSeats = (row.booking_seats || []).filter((s) => s.status !== 'released');
    const uniqueRows = Array.from(new Set(activeSeats.map((s) => s.row_label)));
    const payment = Array.isArray(row.payments) ? row.payments[0] : row.payments;
    const home = row.matches?.home_team?.name || 'Home';
    const away = row.matches?.away_team?.name || 'Away';

    return {
      id: row.id,
      bookingReference: row.booking_reference,
      verificationId: row.verification_id,
      ticketStatus:
        row.booking_status === 'confirmed'
          ? 'Confirmed'
          : row.booking_status === 'cancelled'
            ? 'Cancelled'
            : 'Demo Confirmed',
      paymentStatus: payment?.payment_status || 'unpaid_demo',
      storageBackend: 'supabase',
      isDemo: row.is_demo,
      matchId: row.match_id,
      stadiumId: row.stadium_id,
      segmentId: row.enclosures?.segment_id || null,
      series: row.matches?.series || 'TICKcric Fixture',
      format: row.matches?.format || 'T20I',
      matchTitle: `${home} vs ${away}`,
      stadiumName: row.stadiums?.official_name || row.stadiums?.name || row.stadium_id,
      city: row.stadiums?.city || '',
      displayDate: row.matches?.display_date || 'TBA',
      time: row.matches?.match_time || 'TBA',
      tierName: row.enclosures?.tier_name || 'Standard',
      tierColor: row.enclosures?.seat_color || '#35D07F',
      enclosure: row.enclosures?.name || row.enclosure_id,
      gate: row.enclosures?.gate ?? null,
      quantity: row.quantity,
      unitPrice: row.unit_price_pkr,
      subtotal: row.subtotal_pkr,
      serviceCharge: row.service_charge_pkr,
      totalPrice: row.total_pkr,
      rows: uniqueRows,
      seats: activeSeats.map((s) => s.seat_code),
      seatUids: activeSeats.map((s) => s.seat_id),
      attendeeName: row.customer_name,
      attendeeEmail: row.customer_email,
      attendeePhone: row.customer_phone,
      createdAt: row.created_at,
    };
  });
}

/**
 * Cancels/removes a booking from Supabase (or localStorage if local).
 */
export async function cancelOrRemoveBooking(pass) {
  if (pass?.storageBackend === 'supabase' && isSupabaseConfigured && supabase) {
    await supabase.rpc('cancel_own_demo_booking', { p_booking_id: pass.id });
    window.dispatchEvent(new Event('tickcric:passes-changed'));
    return;
  }
  removeDemoPass(pass.id);
}

/**
 * Safely migrates locally stored demo passes from localStorage into Supabase
 * for the authenticated user via `create_atomic_booking`.
 * Never removes a local pass unless the server confirms successful insertion.
 */
export async function migrateLocalPassesToSupabase({ user, profile }) {
  const localPasses = loadDemoPasses();
  if (!isSupabaseConfigured || !supabase || !user || localPasses.length === 0) {
    return { migrated: 0, skipped: 0, errors: [] };
  }

  let migrated = 0;
  let skipped = 0;
  const errors = [];

  for (const pass of localPasses) {
    const seatUids =
      Array.isArray(pass.seatUids) && pass.seatUids.length > 0
        ? pass.seatUids
        : Array.isArray(pass.seats) && pass.stadiumId && pass.segmentId
          ? pass.seats.map((code) => `${pass.stadiumId}:${pass.segmentId}:${code}`)
          : [];

    if (!pass.matchId || !pass.stadiumId || !pass.segmentId || seatUids.length === 0) {
      skipped += 1;
      errors.push(`Skipped ${pass.bookingReference || pass.id}: incomplete legacy seat metadata.`);
      continue;
    }

    const { error } = await supabase.rpc('create_atomic_booking', {
      p_match_id: pass.matchId,
      p_stadium_id: pass.stadiumId,
      p_enclosure_id: `${pass.stadiumId}:${pass.segmentId}`,
      p_seat_ids: seatUids,
      p_customer_name: pass.attendeeName || profile?.full_name || 'TICKcric User',
      p_customer_email: pass.attendeeEmail || user.email || 'user@example.com',
      p_customer_phone: pass.attendeePhone || profile?.phone || '0300-0000000',
      p_is_demo: true,
      p_source: 'localstorage_migration',
    });

    if (error) {
      skipped += 1;
      errors.push(`${pass.bookingReference || pass.id}: ${error.message}`);
    } else {
      removeDemoPass(pass.id);
      migrated += 1;
    }
  }

  window.dispatchEvent(new Event('tickcric:passes-changed'));
  return { migrated, skipped, errors };
}
