import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
  }
  return supabase;
}

/**
 * Loads real database statistics strictly scoped to one stadium (GSL or NSK).
 * Never returns fabricated numbers.
 */
export async function fetchAdminStadiumStats(stadiumId) {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_get_stadium_stats', {
    p_stadium_id: stadiumId,
  });
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Loads real matches strictly filtered to the selected stadium.
 */
export async function fetchAdminMatches(stadiumId) {
  const client = requireClient();
  const { data, error } = await client
    .from('matches')
    .select('*')
    .eq('stadium_id', stadiumId)
    .order('match_date', { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

/**
 * Creates or updates a match & schedule via protected admin RPC (audit-logged).
 */
export async function upsertAdminMatch({
  id,
  stadiumId,
  series,
  category,
  format,
  homeName,
  homeCode,
  awayName,
  awayCode,
  matchDate,
  displayDate,
  matchTime,
  status = 'scheduled',
  lowStock = false,
}) {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_upsert_match', {
    p_id: id,
    p_stadium_id: stadiumId,
    p_series: series,
    p_category: category,
    p_format: format,
    p_home_team: { name: homeName.trim(), code: homeCode.trim().toUpperCase() },
    p_away_team: { name: awayName.trim(), code: awayCode.trim().toUpperCase() },
    p_match_date: matchDate,
    p_display_date: displayDate,
    p_match_time: matchTime,
    p_status: status,
    p_low_stock: Boolean(lowStock),
  });
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Loads enclosures strictly for the selected stadium.
 */
export async function fetchAdminEnclosures(stadiumId) {
  const client = requireClient();
  const { data, error } = await client
    .from('enclosures')
    .select('*')
    .eq('stadium_id', stadiumId)
    .order('unit_price_pkr', { ascending: false })
    .order('name', { ascending: true });
  if (error) throw new Error(error.message);
  return data || [];
}

/**
 * Updates an enclosure's ticket price via protected admin RPC (enforces stadium isolation & audit log).
 */
export async function updateAdminEnclosurePrice({ stadiumId, enclosureId, unitPricePkr }) {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_update_enclosure_price', {
    p_stadium_id: stadiumId,
    p_enclosure_id: enclosureId,
    p_unit_price_pkr: Number(unitPricePkr),
  });
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Loads individual seats for an enclosure strictly scoped to `stadiumId`,
 * plus live booked seat IDs if a match is selected.
 */
export async function fetchAdminEnclosureSeats({ stadiumId, enclosureId, matchId = null }) {
  const client = requireClient();
  const { data: seats, error } = await client
    .from('seats')
    .select('*')
    .eq('stadium_id', stadiumId)
    .eq('enclosure_id', enclosureId)
    .order('row_label', { ascending: false })
    .order('seat_number', { ascending: true });

  if (error) throw new Error(error.message);

  let bookedSeatIds = new Set();
  if (matchId) {
    const { data: bookedRows } = await client.rpc('get_match_booked_seat_ids', {
      p_match_id: matchId,
      p_enclosure_id: enclosureId,
    });
    if (Array.isArray(bookedRows)) {
      bookedSeatIds = new Set(bookedRows.map((r) => r.seat_id));
    }
  }

  return (seats || []).map((seat) => ({
    ...seat,
    isBookedForMatch: bookedSeatIds.has(seat.id),
  }));
}

/**
 * Enables or disables one or more individual seats (strict stadium + enclosure isolation & audit log).
 */
export async function setAdminSeatsAvailability({ stadiumId, enclosureId, seatIds, isActive }) {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_set_seat_availability', {
    p_stadium_id: stadiumId,
    p_enclosure_id: enclosureId,
    p_seat_ids: seatIds,
    p_is_active: Boolean(isActive),
  });
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Loads customer bookings strictly scoped to the selected stadium, joined with match, enclosure, seats & payments.
 */
export async function fetchAdminBookings(stadiumId) {
  const client = requireClient();
  const { data, error } = await client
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
      source,
      created_at,
      matches ( id, format, series, home_team, away_team, display_date, match_time ),
      enclosures ( id, name, tier_name, gate ),
      booking_seats ( seat_code, row_label, status ),
      payments ( id, payment_status, amount_pkr, provider, provider_reference, updated_at )
    `
    )
    .eq('stadium_id', stadiumId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

/**
 * Cancels or refunds a booking via protected admin RPC (releases seats & writes audit log).
 */
export async function manageAdminBooking({ stadiumId, bookingId, action, reason = '' }) {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_manage_booking', {
    p_stadium_id: stadiumId,
    p_booking_id: bookingId,
    p_action: action,
    p_reason: reason,
  });
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Loads immutable audit logs (filtered to the active stadium or all stadiums).
 */
export async function fetchAdminAuditLogs(stadiumId = null) {
  const client = requireClient();
  let query = client
    .from('admin_audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (stadiumId) {
    query = query.eq('stadium_id', stadiumId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}
