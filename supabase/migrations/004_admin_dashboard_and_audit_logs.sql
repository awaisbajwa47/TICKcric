-- ============================================================================
-- TICKcric Migration 004: Admin Dashboard RPCs, Strict Stadium Isolation,
-- Real Database Statistics, Cancellations/Refunds, and Immutable Audit Logs
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ADMIN AUDIT LOGS (Immutable record of every administrative action)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  admin_email text NOT NULL DEFAULT '',
  stadium_id text REFERENCES public.stadiums(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  summary text NOT NULL,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_stadium_id ON public.admin_audit_logs(stadium_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin_user_id ON public.admin_audit_logs(admin_user_id);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins may read audit logs; no direct client writes/updates/deletes allowed
DROP POLICY IF EXISTS "Admins read audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins read audit logs"
  ON public.admin_audit_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Internal helper to write an audit entry (called ONLY from admin RPCs)
CREATE OR REPLACE FUNCTION public.write_admin_audit_log(
  p_stadium_id text,
  p_action text,
  p_entity_type text,
  p_entity_id text,
  p_summary text,
  p_before_data jsonb DEFAULT NULL,
  p_after_data jsonb DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid := (SELECT auth.uid());
  v_email text := '';
  v_log_id uuid;
BEGIN
  IF v_admin_id IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED: Only administrators can write audit logs.';
  END IF;

  SELECT COALESCE(email, '') INTO v_email FROM public.profiles WHERE id = v_admin_id;

  INSERT INTO public.admin_audit_logs (
    admin_user_id,
    admin_email,
    stadium_id,
    action,
    entity_type,
    entity_id,
    summary,
    before_data,
    after_data
  )
  VALUES (
    v_admin_id,
    v_email,
    p_stadium_id,
    p_action,
    p_entity_type,
    p_entity_id,
    p_summary,
    p_before_data,
    p_after_data
  )
  RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$$;

REVOKE ALL ON FUNCTION public.write_admin_audit_log(text, text, text, text, text, jsonb, jsonb) FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. ADMIN RPC: Add or Edit Match & Schedule (with stadium lock safety)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_upsert_match(
  p_id text,
  p_stadium_id text,
  p_series text,
  p_category text,
  p_format text,
  p_home_team jsonb,
  p_away_team jsonb,
  p_match_date date,
  p_display_date text,
  p_match_time text,
  p_status text DEFAULT 'scheduled',
  p_low_stock boolean DEFAULT false
)
RETURNS public.matches
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.matches;
  v_result public.matches;
  v_has_bookings boolean;
  v_clean_id text := LOWER(REGEXP_REPLACE(TRIM(p_id), '[^a-z0-9-]+', '-', 'g'));
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED: Administrator privileges are required.';
  END IF;

  IF v_clean_id = '' THEN
    RAISE EXCEPTION 'INVALID_MATCH_ID: Match ID is required.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.stadiums WHERE id = p_stadium_id) THEN
    RAISE EXCEPTION 'INVALID_STADIUM: Selected stadium does not exist.';
  END IF;

  IF p_category NOT IN ('International', 'PSL', 'Domestic') THEN
    RAISE EXCEPTION 'INVALID_CATEGORY: Category must be International, PSL, or Domestic.';
  END IF;

  SELECT * INTO v_existing FROM public.matches WHERE id = v_clean_id;

  IF FOUND THEN
    -- Prevent moving a match to another stadium if bookings already exist
    IF v_existing.stadium_id <> p_stadium_id THEN
      SELECT EXISTS (
        SELECT 1 FROM public.bookings WHERE match_id = v_clean_id AND booking_status <> 'cancelled'
      ) INTO v_has_bookings;
      IF v_has_bookings THEN
        RAISE EXCEPTION 'STADIUM_LOCKED: Cannot change stadium for a match that already has active bookings.';
      END IF;
    END IF;

    UPDATE public.matches
    SET
      stadium_id = p_stadium_id,
      series = TRIM(p_series),
      category = p_category,
      format = TRIM(p_format),
      home_team = p_home_team,
      away_team = p_away_team,
      match_date = p_match_date,
      display_date = TRIM(p_display_date),
      match_time = TRIM(p_match_time),
      status = TRIM(p_status),
      low_stock = COALESCE(p_low_stock, false)
    WHERE id = v_clean_id
    RETURNING * INTO v_result;

    PERFORM public.write_admin_audit_log(
      p_stadium_id,
      'MATCH_UPDATED',
      'match',
      v_clean_id,
      'Updated match schedule/details for ' || (p_home_team ->> 'name') || ' vs ' || (p_away_team ->> 'name'),
      to_jsonb(v_existing),
      to_jsonb(v_result)
    );
  ELSE
    INSERT INTO public.matches (
      id, stadium_id, series, category, format,
      home_team, away_team, match_date, display_date, match_time,
      status, is_demo, low_stock
    )
    VALUES (
      v_clean_id, p_stadium_id, TRIM(p_series), p_category, TRIM(p_format),
      p_home_team, p_away_team, p_match_date, TRIM(p_display_date), TRIM(p_match_time),
      TRIM(p_status), true, COALESCE(p_low_stock, false)
    )
    RETURNING * INTO v_result;

    PERFORM public.write_admin_audit_log(
      p_stadium_id,
      'MATCH_CREATED',
      'match',
      v_clean_id,
      'Created match ' || (p_home_team ->> 'name') || ' vs ' || (p_away_team ->> 'name') || ' (' || p_display_date || ')',
      NULL,
      to_jsonb(v_result)
    );
  END IF;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_upsert_match(text, text, text, text, text, jsonb, jsonb, date, text, text, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_upsert_match(text, text, text, text, text, jsonb, jsonb, date, text, text, text, boolean) TO authenticated;

-- ----------------------------------------------------------------------------
-- 3. ADMIN RPC: Update Enclosure Ticket Price (strictly scoped by stadium_id)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_update_enclosure_price(
  p_stadium_id text,
  p_enclosure_id text,
  p_unit_price_pkr integer
)
RETURNS public.enclosures
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_before public.enclosures;
  v_after public.enclosures;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED: Administrator privileges are required.';
  END IF;

  IF p_unit_price_pkr IS NULL OR p_unit_price_pkr < 0 THEN
    RAISE EXCEPTION 'INVALID_PRICE: Ticket price must be 0 or higher.';
  END IF;

  SELECT * INTO v_before
  FROM public.enclosures
  WHERE id = p_enclosure_id AND stadium_id = p_stadium_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'STADIUM_MISMATCH: Enclosure does not belong to the selected stadium.';
  END IF;

  UPDATE public.enclosures
  SET unit_price_pkr = p_unit_price_pkr
  WHERE id = p_enclosure_id AND stadium_id = p_stadium_id
  RETURNING * INTO v_after;

  PERFORM public.write_admin_audit_log(
    p_stadium_id,
    'ENCLOSURE_PRICE_UPDATED',
    'enclosure',
    p_enclosure_id,
    'Changed ' || v_after.name || ' price from PKR ' || v_before.unit_price_pkr || ' to PKR ' || v_after.unit_price_pkr,
    jsonb_build_object('unit_price_pkr', v_before.unit_price_pkr, 'name', v_before.name),
    jsonb_build_object('unit_price_pkr', v_after.unit_price_pkr, 'name', v_after.name)
  );

  RETURN v_after;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_enclosure_price(text, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_enclosure_price(text, text, integer) TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. ADMIN RPC: Toggle Individual or Bulk Seat Availability (strict stadium + enclosure scope)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_set_seat_availability(
  p_stadium_id text,
  p_enclosure_id text,
  p_seat_ids text[],
  p_is_active boolean
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_enclosure_name text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED: Administrator privileges are required.';
  END IF;

  SELECT name INTO v_enclosure_name
  FROM public.enclosures
  WHERE id = p_enclosure_id AND stadium_id = p_stadium_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'STADIUM_MISMATCH: Enclosure does not belong to the selected stadium.';
  END IF;

  UPDATE public.seats
  SET is_active = p_is_active
  WHERE id = ANY(p_seat_ids)
    AND enclosure_id = p_enclosure_id
    AND stadium_id = p_stadium_id;

  GET DIAGNOSTICS v_count = ROW_COUNT;

  IF v_count > 0 THEN
    PERFORM public.write_admin_audit_log(
      p_stadium_id,
      'SEAT_AVAILABILITY_UPDATED',
      'seat',
      p_enclosure_id,
      'Set ' || v_count || ' seat(s) in ' || v_enclosure_name || ' to ' || CASE WHEN p_is_active THEN 'ACTIVE (Available)' ELSE 'DISABLED (Unavailable)' END,
      jsonb_build_object('enclosure_id', p_enclosure_id, 'seat_count', v_count),
      jsonb_build_object('seat_ids', p_seat_ids, 'is_active', p_is_active)
    );
  END IF;

  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_seat_availability(text, text, text[], boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_seat_availability(text, text, text[], boolean) TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. ADMIN RPC: Manage Cancellations & Refunds (strict stadium scope + audit log)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_manage_booking(
  p_stadium_id text,
  p_booking_id uuid,
  p_action text, -- 'cancel' | 'cancel_and_refund' | 'mark_refunded'
  p_reason text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking public.bookings;
  v_payment public.payments;
  v_new_booking_status text;
  v_new_payment_status text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED: Administrator privileges are required.';
  END IF;

  IF p_action NOT IN ('cancel', 'cancel_and_refund', 'mark_refunded') THEN
    RAISE EXCEPTION 'INVALID_ACTION: Supported actions are cancel, cancel_and_refund, mark_refunded.';
  END IF;

  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id AND stadium_id = p_stadium_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'STADIUM_MISMATCH: Booking not found for the selected stadium.';
  END IF;

  SELECT * INTO v_payment
  FROM public.payments
  WHERE booking_id = p_booking_id
  ORDER BY created_at DESC
  LIMIT 1;

  v_new_booking_status := v_booking.booking_status;
  v_new_payment_status := COALESCE(v_payment.payment_status, 'unpaid_demo');

  IF p_action IN ('cancel', 'cancel_and_refund') THEN
    v_new_booking_status := 'cancelled';
    UPDATE public.bookings
    SET booking_status = 'cancelled'
    WHERE id = p_booking_id AND stadium_id = p_stadium_id;

    UPDATE public.booking_seats
    SET status = 'released'
    WHERE booking_id = p_booking_id;
  END IF;

  IF p_action IN ('cancel_and_refund', 'mark_refunded') THEN
    v_new_payment_status := 'refunded';
    UPDATE public.payments
    SET
      payment_status = 'refunded',
      provider_reference = COALESCE(NULLIF(TRIM(p_reason), ''), provider_reference, 'admin_refund')
    WHERE booking_id = p_booking_id;
  END IF;

  PERFORM public.write_admin_audit_log(
    p_stadium_id,
    CASE WHEN p_action = 'cancel' THEN 'BOOKING_CANCELLED' ELSE 'BOOKING_REFUNDED' END,
    'booking',
    v_booking.booking_reference,
    'Admin action "' || p_action || '" on booking ' || v_booking.booking_reference ||
      CASE WHEN TRIM(COALESCE(p_reason, '')) <> '' THEN ' — Reason: ' || TRIM(p_reason) ELSE '' END,
    jsonb_build_object(
      'booking_status', v_booking.booking_status,
      'payment_status', COALESCE(v_payment.payment_status, 'none'),
      'total_pkr', v_booking.total_pkr
    ),
    jsonb_build_object(
      'booking_status', v_new_booking_status,
      'payment_status', v_new_payment_status,
      'reason', TRIM(COALESCE(p_reason, ''))
    )
  );

  RETURN jsonb_build_object(
    'booking_id', p_booking_id,
    'booking_reference', v_booking.booking_reference,
    'booking_status', v_new_booking_status,
    'payment_status', v_new_payment_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_manage_booking(text, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_manage_booking(text, uuid, text, text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 6. ADMIN RPC: Real Database Statistics & Ticket Sales (Zero Fabricated Data)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_get_stadium_stats(p_stadium_id text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED: Administrator privileges are required.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.stadiums WHERE id = p_stadium_id) THEN
    RAISE EXCEPTION 'INVALID_STADIUM: Unknown stadium.';
  END IF;

  SELECT jsonb_build_object(
    'stadium_id', p_stadium_id,
    'total_matches', (SELECT count(*) FROM public.matches WHERE stadium_id = p_stadium_id),
    'scheduled_matches', (SELECT count(*) FROM public.matches WHERE stadium_id = p_stadium_id AND status = 'scheduled'),
    'total_enclosures', (SELECT count(*) FROM public.enclosures WHERE stadium_id = p_stadium_id),
    'total_seats', (SELECT count(*) FROM public.seats WHERE stadium_id = p_stadium_id),
    'active_seats', (SELECT count(*) FROM public.seats WHERE stadium_id = p_stadium_id AND is_active = true),
    'disabled_seats', (SELECT count(*) FROM public.seats WHERE stadium_id = p_stadium_id AND is_active = false),
    'total_bookings', (SELECT count(*) FROM public.bookings WHERE stadium_id = p_stadium_id),
    'active_bookings', (SELECT count(*) FROM public.bookings WHERE stadium_id = p_stadium_id AND booking_status <> 'cancelled'),
    'cancelled_bookings', (SELECT count(*) FROM public.bookings WHERE stadium_id = p_stadium_id AND booking_status = 'cancelled'),
    'active_tickets_sold', COALESCE((SELECT sum(quantity) FROM public.bookings WHERE stadium_id = p_stadium_id AND booking_status <> 'cancelled'), 0),
    'paid_revenue_pkr', COALESCE((
      SELECT sum(p.amount_pkr)
      FROM public.payments p
      JOIN public.bookings b ON b.id = p.booking_id
      WHERE b.stadium_id = p_stadium_id AND p.payment_status = 'paid'
    ), 0),
    'demo_revenue_pkr', COALESCE((
      SELECT sum(p.amount_pkr)
      FROM public.payments p
      JOIN public.bookings b ON b.id = p.booking_id
      WHERE b.stadium_id = p_stadium_id AND p.payment_status = 'unpaid_demo' AND b.booking_status <> 'cancelled'
    ), 0),
    'refunded_count', (
      SELECT count(*)
      FROM public.payments p
      JOIN public.bookings b ON b.id = p.booking_id
      WHERE b.stadium_id = p_stadium_id AND p.payment_status = 'refunded'
    ),
    'refunded_amount_pkr', COALESCE((
      SELECT sum(p.amount_pkr)
      FROM public.payments p
      JOIN public.bookings b ON b.id = p.booking_id
      WHERE b.stadium_id = p_stadium_id AND p.payment_status = 'refunded'
    ), 0),
    'sales_by_match', COALESCE((
      SELECT jsonb_agg(row_to_json(m_stats) ORDER BY m_stats.match_date ASC)
      FROM (
        SELECT
          m.id AS match_id,
          (m.home_team ->> 'name') || ' vs ' || (m.away_team ->> 'name') AS match_title,
          m.format,
          m.match_date,
          m.display_date,
          count(b.id) FILTER (WHERE b.booking_status <> 'cancelled') AS booking_count,
          COALESCE(sum(b.quantity) FILTER (WHERE b.booking_status <> 'cancelled'), 0) AS tickets_sold,
          COALESCE(sum(b.total_pkr) FILTER (WHERE b.booking_status <> 'cancelled'), 0) AS total_pkr
        FROM public.matches m
        LEFT JOIN public.bookings b ON b.match_id = m.id AND b.stadium_id = p_stadium_id
        WHERE m.stadium_id = p_stadium_id
        GROUP BY m.id, m.home_team, m.away_team, m.format, m.match_date, m.display_date
      ) m_stats
    ), '[]'::jsonb),
    'sales_by_enclosure', COALESCE((
      SELECT jsonb_agg(row_to_json(e_stats) ORDER BY e_stats.tickets_sold DESC, e_stats.enclosure_name ASC)
      FROM (
        SELECT
          e.id AS enclosure_id,
          e.name AS enclosure_name,
          e.tier_name,
          e.unit_price_pkr,
          count(b.id) FILTER (WHERE b.booking_status <> 'cancelled') AS booking_count,
          COALESCE(sum(b.quantity) FILTER (WHERE b.booking_status <> 'cancelled'), 0) AS tickets_sold,
          COALESCE(sum(b.total_pkr) FILTER (WHERE b.booking_status <> 'cancelled'), 0) AS total_pkr
        FROM public.enclosures e
        LEFT JOIN public.bookings b ON b.enclosure_id = e.id AND b.stadium_id = p_stadium_id
        WHERE e.stadium_id = p_stadium_id
        GROUP BY e.id, e.name, e.tier_name, e.unit_price_pkr
      ) e_stats
    ), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_get_stadium_stats(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_stadium_stats(text) TO authenticated;
