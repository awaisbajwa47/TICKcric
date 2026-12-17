-- ============================================================================
-- TICKcric Migration 002: Hardened Row Level Security (RLS), Server Seat Checks,
-- Atomic Booking RPC, and Demo Self-Cancel RPC
-- Follows Supabase Postgres Best Practices:
--   - (select auth.uid()) initPlan caching in every RLS policy
--   - Explicit TO anon / TO authenticated target roles
--   - REVOKE EXECUTE FROM PUBLIC on all SECURITY DEFINER functions
--   - Immutable search_path on every function
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Admin Helper Function (used in RLS policies; never trusts user_metadata)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- Prevent regular users from elevating their own role column on profile updates
CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'FORBIDDEN_ROLE_CHANGE: Only administrators can modify account roles.';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_profile_role_escalation() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_profiles_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- ----------------------------------------------------------------------------
-- Enable Row Level Security on ALL 8 tables
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stadiums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enclosures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. PROFILES POLICIES (Customer PII protected)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin())
  WITH CHECK ((SELECT auth.uid()) = id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 2–5. PUBLIC CATALOG TABLES (Read-only for anon/authenticated; admin write only)
--      Separate INSERT/UPDATE/DELETE policies so SELECT never has multiple permissive policies.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read stadiums" ON public.stadiums;
CREATE POLICY "Public read stadiums"
  ON public.stadiums FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage stadiums" ON public.stadiums;
DROP POLICY IF EXISTS "Admin insert stadiums" ON public.stadiums;
DROP POLICY IF EXISTS "Admin update stadiums" ON public.stadiums;
DROP POLICY IF EXISTS "Admin delete stadiums" ON public.stadiums;
CREATE POLICY "Admin insert stadiums" ON public.stadiums FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin update stadiums" ON public.stadiums FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete stadiums" ON public.stadiums FOR DELETE TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Public read matches" ON public.matches;
CREATE POLICY "Public read matches"
  ON public.matches FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage matches" ON public.matches;
DROP POLICY IF EXISTS "Admin insert matches" ON public.matches;
DROP POLICY IF EXISTS "Admin update matches" ON public.matches;
DROP POLICY IF EXISTS "Admin delete matches" ON public.matches;
CREATE POLICY "Admin insert matches" ON public.matches FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin update matches" ON public.matches FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete matches" ON public.matches FOR DELETE TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Public read enclosures" ON public.enclosures;
CREATE POLICY "Public read enclosures"
  ON public.enclosures FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage enclosures" ON public.enclosures;
DROP POLICY IF EXISTS "Admin insert enclosures" ON public.enclosures;
DROP POLICY IF EXISTS "Admin update enclosures" ON public.enclosures;
DROP POLICY IF EXISTS "Admin delete enclosures" ON public.enclosures;
CREATE POLICY "Admin insert enclosures" ON public.enclosures FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin update enclosures" ON public.enclosures FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete enclosures" ON public.enclosures FOR DELETE TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Public read seats" ON public.seats;
CREATE POLICY "Public read seats"
  ON public.seats FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manage seats" ON public.seats;
DROP POLICY IF EXISTS "Admin insert seats" ON public.seats;
DROP POLICY IF EXISTS "Admin update seats" ON public.seats;
DROP POLICY IF EXISTS "Admin delete seats" ON public.seats;
CREATE POLICY "Admin insert seats" ON public.seats FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin update seats" ON public.seats FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete seats" ON public.seats FOR DELETE TO authenticated USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. BOOKINGS POLICIES (Strictly scoped to owning user or admin)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users read own bookings" ON public.bookings;
CREATE POLICY "Users read own bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admin insert bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admin update bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admin delete bookings" ON public.bookings;
CREATE POLICY "Admin insert bookings" ON public.bookings FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin update bookings" ON public.bookings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete bookings" ON public.bookings FOR DELETE TO authenticated USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. BOOKING_SEATS POLICIES (Users read only their own; admin manages writes)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users read own booking seats" ON public.booking_seats;
CREATE POLICY "Users read own booking seats"
  ON public.booking_seats FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_seats.booking_id
        AND (b.user_id = (SELECT auth.uid()) OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Admin manage booking seats" ON public.booking_seats;
DROP POLICY IF EXISTS "Admin insert booking seats" ON public.booking_seats;
DROP POLICY IF EXISTS "Admin update booking seats" ON public.booking_seats;
DROP POLICY IF EXISTS "Admin delete booking seats" ON public.booking_seats;
CREATE POLICY "Admin insert booking seats" ON public.booking_seats FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin update booking seats" ON public.booking_seats FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete booking seats" ON public.booking_seats FOR DELETE TO authenticated USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. PAYMENTS POLICIES (Users read only their own payment status; admin writes)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users read own payments" ON public.payments;
CREATE POLICY "Users read own payments"
  ON public.payments FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage payments" ON public.payments;
DROP POLICY IF EXISTS "Admin insert payments" ON public.payments;
DROP POLICY IF EXISTS "Admin update payments" ON public.payments;
DROP POLICY IF EXISTS "Admin delete payments" ON public.payments;
CREATE POLICY "Admin insert payments" ON public.payments FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin update payments" ON public.payments FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete payments" ON public.payments FOR DELETE TO authenticated USING (public.is_admin());

-- ============================================================================
-- RPC 1: Public Privacy-Safe Server Seat Availability Check
-- Returns ONLY booked seat_id & seat_code for a match/enclosure (zero PII)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_match_booked_seat_ids(
  p_match_id text,
  p_enclosure_id text DEFAULT NULL
)
RETURNS TABLE (
  seat_id text,
  seat_code text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT bs.seat_id, bs.seat_code
  FROM public.booking_seats bs
  JOIN public.seats s ON s.id = bs.seat_id
  WHERE bs.match_id = p_match_id
    AND bs.status = 'active'
    AND (p_enclosure_id IS NULL OR s.enclosure_id = p_enclosure_id);
$$;

REVOKE ALL ON FUNCTION public.get_match_booked_seat_ids(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_match_booked_seat_ids(text, text) TO anon, authenticated;

-- ============================================================================
-- RPC 2: Atomic Seat Booking Operation
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_atomic_booking(
  p_match_id text,
  p_stadium_id text,
  p_enclosure_id text,
  p_seat_ids text[],
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_is_demo boolean DEFAULT true,
  p_source text DEFAULT 'web_checkout'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := (SELECT auth.uid());
  v_match record;
  v_enclosure record;
  v_seat_count integer;
  v_locked_count integer;
  v_conflict_codes text[];
  v_subtotal integer;
  v_service_charge integer;
  v_total integer;
  v_venue_code text;
  v_booking_ref text;
  v_ver_id text;
  v_booking_id uuid;
  v_payment_id uuid;
  v_booking_status text;
  v_payment_status text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED: You must be signed in to complete a booking.';
  END IF;

  SELECT ARRAY(SELECT DISTINCT unnest(p_seat_ids) ORDER BY 1) INTO p_seat_ids;
  v_seat_count := COALESCE(array_length(p_seat_ids, 1), 0);

  IF v_seat_count < 1 OR v_seat_count > 6 THEN
    RAISE EXCEPTION 'INVALID_SEAT_COUNT: You must select between 1 and 6 seats.';
  END IF;

  SELECT * INTO v_match
  FROM public.matches
  WHERE id = p_match_id AND stadium_id = p_stadium_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVALID_MATCH: Match not found for the selected stadium.';
  END IF;

  SELECT * INTO v_enclosure
  FROM public.enclosures
  WHERE id = p_enclosure_id AND stadium_id = p_stadium_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVALID_ENCLOSURE: Enclosure not found for this stadium.';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, phone)
  VALUES (v_user_id, TRIM(p_customer_name), TRIM(p_customer_email), TRIM(p_customer_phone))
  ON CONFLICT (id) DO NOTHING;

  -- Lock requested seat rows in deterministic order to eliminate race conditions
  SELECT COUNT(*) INTO v_locked_count
  FROM (
    SELECT id
    FROM public.seats
    WHERE id = ANY(p_seat_ids)
      AND enclosure_id = p_enclosure_id
      AND stadium_id = p_stadium_id
      AND is_active = true
    ORDER BY id
    FOR UPDATE
  ) locked_seats;

  IF v_locked_count <> v_seat_count THEN
    RAISE EXCEPTION 'INVALID_SEATS: One or more selected seats do not exist or are inactive.';
  END IF;

  -- Check server-side seat availability for this match
  SELECT ARRAY_AGG(seat_code ORDER BY seat_code) INTO v_conflict_codes
  FROM public.booking_seats
  WHERE match_id = p_match_id
    AND seat_id = ANY(p_seat_ids)
    AND status = 'active';

  IF v_conflict_codes IS NOT NULL AND array_length(v_conflict_codes, 1) > 0 THEN
    RAISE EXCEPTION 'SEAT_ALREADY_BOOKED: Seat(s) % are already booked by another customer.',
      array_to_string(v_conflict_codes, ', ');
  END IF;

  v_subtotal := v_enclosure.unit_price_pkr * v_seat_count;
  v_service_charge := ROUND(v_subtotal * 0.05)::integer;
  v_total := v_subtotal + v_service_charge;

  v_venue_code := CASE
    WHEN p_stadium_id = 'national-stadium-karachi' THEN 'NSK'
    ELSE 'GSL'
  END;

  v_booking_ref := 'TC-DEMO-' || v_venue_code || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::text, '-', ''), 1, 8));
  v_ver_id := 'VER-' || v_venue_code || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::text, '-', ''), 1, 8));

  v_booking_status := CASE WHEN p_is_demo THEN 'demo_confirmed' ELSE 'pending' END;
  v_payment_status := CASE WHEN p_is_demo THEN 'unpaid_demo' ELSE 'pending' END;

  INSERT INTO public.bookings (
    booking_reference,
    verification_id,
    user_id,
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
    source
  )
  VALUES (
    v_booking_ref,
    v_ver_id,
    v_user_id,
    p_match_id,
    p_stadium_id,
    p_enclosure_id,
    TRIM(p_customer_name),
    TRIM(p_customer_email),
    TRIM(p_customer_phone),
    v_seat_count,
    v_enclosure.unit_price_pkr,
    v_subtotal,
    v_service_charge,
    v_total,
    v_booking_status,
    p_is_demo,
    p_source
  )
  RETURNING id INTO v_booking_id;

  INSERT INTO public.booking_seats (
    booking_id,
    match_id,
    seat_id,
    seat_code,
    row_label,
    unit_price_pkr,
    status
  )
  SELECT
    v_booking_id,
    p_match_id,
    s.id,
    s.seat_code,
    s.row_label,
    v_enclosure.unit_price_pkr,
    'active'
  FROM public.seats s
  WHERE s.id = ANY(p_seat_ids)
  ORDER BY s.row_label, s.seat_number;

  INSERT INTO public.payments (
    booking_id,
    user_id,
    amount_pkr,
    currency,
    payment_status,
    provider
  )
  VALUES (
    v_booking_id,
    v_user_id,
    v_total,
    'PKR',
    v_payment_status,
    CASE WHEN p_is_demo THEN 'demo_simulator' ELSE 'unconfigured' END
  )
  RETURNING id INTO v_payment_id;

  RETURN jsonb_build_object(
    'booking_id', v_booking_id,
    'payment_id', v_payment_id,
    'booking_reference', v_booking_ref,
    'verification_id', v_ver_id,
    'booking_status', v_booking_status,
    'payment_status', v_payment_status,
    'quantity', v_seat_count,
    'unit_price_pkr', v_enclosure.unit_price_pkr,
    'subtotal_pkr', v_subtotal,
    'service_charge_pkr', v_service_charge,
    'total_pkr', v_total
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_atomic_booking(text, text, text, text[], text, text, text, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_atomic_booking(text, text, text, text[], text, text, text, boolean, text) TO authenticated;

-- ============================================================================
-- RPC 3: User Self-Cancel Demo Booking (releases seats safely)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.cancel_own_demo_booking(p_booking_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := (SELECT auth.uid());
  v_updated integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  UPDATE public.bookings
  SET booking_status = 'cancelled'
  WHERE id = p_booking_id
    AND user_id = v_user_id
    AND is_demo = true;

  GET DIAGNOSTICS v_updated = ROW_COUNT;

  IF v_updated > 0 THEN
    UPDATE public.booking_seats
    SET status = 'released'
    WHERE booking_id = p_booking_id;

    UPDATE public.payments
    SET payment_status = 'refunded'
    WHERE booking_id = p_booking_id
      AND payment_status = 'unpaid_demo';
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_own_demo_booking(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_own_demo_booking(uuid) TO authenticated;
