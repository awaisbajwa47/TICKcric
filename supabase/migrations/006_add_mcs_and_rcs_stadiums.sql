-- ============================================================================
-- TICKcric Migration 006: Add Multan Cricket Stadium (MCS) &
-- Rawalpindi Cricket Stadium (RCS / Pindi Stadium)
-- Non-destructive & idempotent: never overwrites existing bookings or users.
-- ============================================================================

-- 1. Update create_atomic_booking() to emit accurate venue codes for all 4 stadiums
--    (GSL, NSK, MCS, RCS) while preserving identical locking & security guarantees.
CREATE OR REPLACE FUNCTION public.create_atomic_booking(
  p_match_id text,
  p_stadium_id text,
  p_enclosure_id text,
  p_seat_ids text[],
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_is_demo boolean DEFAULT true,
  p_source text DEFAULT 'web'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := (SELECT auth.uid());
  v_enclosure public.enclosures;
  v_match public.matches;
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

  IF p_seat_ids IS NULL OR array_length(p_seat_ids, 1) IS NULL THEN
    RAISE EXCEPTION 'INVALID_SEATS: At least one seat must be selected.';
  END IF;

  SELECT array_agg(DISTINCT s ORDER BY s) INTO p_seat_ids FROM unnest(p_seat_ids) AS s;
  v_seat_count := array_length(p_seat_ids, 1);

  IF v_seat_count < 1 OR v_seat_count > 6 THEN
    RAISE EXCEPTION 'SEAT_LIMIT_EXCEEDED: You may book between 1 and 6 seats per reservation.';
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
    WHEN p_stadium_id = 'multan-cricket-stadium' THEN 'MCS'
    WHEN p_stadium_id = 'rawalpindi-cricket-stadium' THEN 'RCS'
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

REVOKE ALL ON FUNCTION public.create_atomic_booking(text, text, text, text[], text, text, text, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_atomic_booking(text, text, text, text[], text, text, text, boolean, text) TO authenticated;

-- 2. STADIUMS — Multan Cricket Stadium (MCS) & Rawalpindi Cricket Stadium (RCS)
INSERT INTO public.stadiums (id, name, official_name, city, province, country, capacity_headline, status_badge, is_approximate_layout)
VALUES
  (
    'multan-cricket-stadium',
    'Multan Cricket Stadium',
    'Multan Cricket Stadium',
    'Multan',
    'Punjab',
    'Pakistan',
    '30,000 – 35,000',
    'International Venue · 30,000–35,000 Capacity',
    false
  ),
  (
    'rawalpindi-cricket-stadium',
    'Rawalpindi Cricket Stadium',
    'Rawalpindi Cricket Stadium (Pindi Stadium)',
    'Rawalpindi',
    'Punjab',
    'Pakistan',
    '15,000 – 20,000',
    '2024–25 Renovated · LED Lights & Bucket Seats',
    false
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  official_name = EXCLUDED.official_name,
  city = EXCLUDED.city,
  capacity_headline = EXCLUDED.capacity_headline,
  status_badge = EXCLUDED.status_badge,
  is_approximate_layout = EXCLUDED.is_approximate_layout;

-- 3. DEMO MATCHES — MCS & RCS
INSERT INTO public.matches (id, stadium_id, series, category, format, home_team, away_team, match_date, display_date, match_time, status, is_demo, low_stock)
VALUES
  (
    'ms-vs-lq-psl-multan',
    'multan-cricket-stadium',
    'HBL PSL 12 — Punjab Derby',
    'PSL',
    'PSL',
    '{"name":"Multan Sultans","code":"MS"}'::jsonb,
    '{"name":"Lahore Qalandars","code":"LQ"}'::jsonb,
    '2027-02-19', 'Fri, 19 Feb 2027', '7:30 PM PKT', 'scheduled', true, true
  ),
  (
    'pak-vs-eng-2nd-test-mul',
    'multan-cricket-stadium',
    'ICC World Test Championship — Multan Test',
    'International',
    'Test',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"England","code":"ENG"}'::jsonb,
    '2027-05-12', 'Wed, 12 May 2027', '10:00 AM PKT', 'scheduled', true, false
  ),
  (
    'mul-region-vs-faisalabad-dom-mul',
    'multan-cricket-stadium',
    'National T20 Cup — Multan Leg',
    'Domestic',
    'Domestic',
    '{"name":"Multan Region","code":"MLR"}'::jsonb,
    '{"name":"Faisalabad Wolves","code":"FSW"}'::jsonb,
    CURRENT_DATE + 1, to_char(CURRENT_DATE + 1, 'Dy, DD Mon YYYY'), '7:00 PM PKT', 'scheduled', true, false
  ),
  (
    'iu-vs-pz-psl-pindi',
    'rawalpindi-cricket-stadium',
    'HBL PSL 12 — Pindi Showdown',
    'PSL',
    'PSL',
    '{"name":"Islamabad United","code":"IU"}'::jsonb,
    '{"name":"Peshawar Zalmi","code":"PZ"}'::jsonb,
    '2027-02-23', 'Tue, 23 Feb 2027', '7:30 PM PKT', 'scheduled', true, true
  ),
  (
    'pak-vs-sa-1st-odi-rwp',
    'rawalpindi-cricket-stadium',
    'Pakistan vs South Africa ODI Series',
    'International',
    'ODI',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"South Africa","code":"SA"}'::jsonb,
    '2027-04-16', 'Fri, 16 Apr 2027', '2:30 PM PKT', 'scheduled', true, false
  ),
  (
    'pak-vs-aus-3rd-t20i-rwp',
    'rawalpindi-cricket-stadium',
    'Pakistan vs Australia T20I Series',
    'International',
    'T20I',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"Australia","code":"AUS"}'::jsonb,
    '2027-01-30', 'Sat, 30 Jan 2027', '7:00 PM PKT', 'scheduled', true, true
  )
ON CONFLICT (id) DO NOTHING;

-- 4. ENCLOSURES — Multan Cricket Stadium (10 enclosures, Gates 1–8 from MCS16.jpg)
INSERT INTO public.enclosures (id, stadium_id, segment_id, name, tier_key, tier_name, gate, unit_price_pkr, seat_color)
VALUES
  ('multan-cricket-stadium:main-pavilion', 'multan-cricket-stadium', 'main-pavilion', 'Inzamam-ul-Haq Pavilion', 'pavilion', 'Hospitality', NULL, 12000, '#15803D'),
  ('multan-cricket-stadium:waqar-younis', 'multan-cricket-stadium', 'waqar-younis', 'Waqar Younis', 'pavilion', 'Hospitality', NULL, 12000, '#15803D'),
  ('multan-cricket-stadium:imran-khan', 'multan-cricket-stadium', 'imran-khan', 'Imran Khan', 'vip', 'VIP', 8, 6000, '#D99B26'),
  ('multan-cricket-stadium:fazal-mahmood', 'multan-cricket-stadium', 'fazal-mahmood', 'Fazal Mahmood', 'vip', 'VIP', 1, 6000, '#D99B26'),
  ('multan-cricket-stadium:zaheer-abbas', 'multan-cricket-stadium', 'zaheer-abbas', 'Zaheer Abbas', 'premium', 'Premium', 5, 3500, '#D99B26'),
  ('multan-cricket-stadium:javed-miandad', 'multan-cricket-stadium', 'javed-miandad', 'Javed Miandad', 'premium', 'Premium', 4, 3500, '#D99B26'),
  ('multan-cricket-stadium:elahi-brothers', 'multan-cricket-stadium', 'elahi-brothers', 'Elahi Brothers', 'firstClass', 'First Class', 3, 2200, '#D99B26'),
  ('multan-cricket-stadium:wasim-akram', 'multan-cricket-stadium', 'wasim-akram', 'Wasim Akram', 'firstClass', 'First Class', 2, 2200, '#D99B26'),
  ('multan-cricket-stadium:hanif-mohammad', 'multan-cricket-stadium', 'hanif-mohammad', 'Hanif Mohammad', 'general', 'General', 7, 1200, '#D99B26'),
  ('multan-cricket-stadium:mushtaq-ahmed', 'multan-cricket-stadium', 'mushtaq-ahmed', 'Mushtaq Ahmed', 'general', 'General', 6, 1200, '#D99B26')
ON CONFLICT (id) DO NOTHING;

-- 5. ENCLOSURES — Rawalpindi Cricket Stadium (10 enclosures, Gates 1–8 from RCS4.png)
INSERT INTO public.enclosures (id, stadium_id, segment_id, name, tier_key, tier_name, gate, unit_price_pkr, seat_color)
VALUES
  ('rawalpindi-cricket-stadium:main-pavilion', 'rawalpindi-cricket-stadium', 'main-pavilion', 'Main Pavilion', 'pavilion', 'Pavilion / VIP Boxes', NULL, 14000, '#C81E2B'),
  ('rawalpindi-cricket-stadium:shell-end-pavilion', 'rawalpindi-cricket-stadium', 'shell-end-pavilion', 'Shell End Media Center', 'pavilion', 'Pavilion / VIP Boxes', NULL, 14000, '#E2E8F0'),
  ('rawalpindi-cricket-stadium:imran-khan', 'rawalpindi-cricket-stadium', 'imran-khan', 'Imran Khan', 'vip', 'VIP', 1, 6500, '#0E5A36'),
  ('rawalpindi-cricket-stadium:javed-akhtar', 'rawalpindi-cricket-stadium', 'javed-akhtar', 'Javed Akhtar', 'vip', 'VIP', 4, 6500, '#0E5A36'),
  ('rawalpindi-cricket-stadium:azhar-mahmood', 'rawalpindi-cricket-stadium', 'azhar-mahmood', 'Azhar Mahmood', 'vip', 'VIP', 5, 6500, '#0E5A36'),
  ('rawalpindi-cricket-stadium:javed-miandad', 'rawalpindi-cricket-stadium', 'javed-miandad', 'Javed Miandad', 'vip', 'VIP', 8, 6500, '#0E5A36'),
  ('rawalpindi-cricket-stadium:shoaib-akhtar', 'rawalpindi-cricket-stadium', 'shoaib-akhtar', 'Shoaib Akhtar', 'premium', 'Premium', 2, 4000, '#0E5A36'),
  ('rawalpindi-cricket-stadium:sohail-tanvir', 'rawalpindi-cricket-stadium', 'sohail-tanvir', 'Sohail Tanvir', 'firstClass', 'First Class', 3, 2500, '#0E5A36'),
  ('rawalpindi-cricket-stadium:miran-bakhsh', 'rawalpindi-cricket-stadium', 'miran-bakhsh', 'Miran Bakhsh', 'general', 'General', 6, 1500, '#0E5A36'),
  ('rawalpindi-cricket-stadium:yasir-arafat', 'rawalpindi-cricket-stadium', 'yasir-arafat', 'Yasir Arafat', 'general', 'General', 7, 1500, '#0E5A36')
ON CONFLICT (id) DO NOTHING;

-- 6. GENERATE SEATS FOR MCS & RCS (exact match to frontend seatingGenerator.js UIDs)
DO $$
DECLARE
  enc record;
  r_label text;
  s_num integer;
  seat_code text;
  seat_uid text;
  sec_id text;
  row_labels text[];
  seats_per_row integer;
BEGIN
  FOR enc IN
    SELECT * FROM public.enclosures
    WHERE stadium_id IN ('multan-cricket-stadium', 'rawalpindi-cricket-stadium')
  LOOP
    IF enc.tier_key = 'pavilion' THEN
      row_labels := ARRAY['D','C','B','A'];
      seats_per_row := 12;
    ELSE
      row_labels := ARRAY['J','I','H','G','F','E','D','C','B','A'];
      seats_per_row := 16;
    END IF;

    FOREACH r_label IN ARRAY row_labels LOOP
      sec_id := CASE
        WHEN enc.tier_key = 'pavilion' AND r_label IN ('D','C') THEN 'upper'
        WHEN enc.tier_key <> 'pavilion' AND r_label IN ('J','I','H','G','F') THEN 'upper'
        ELSE 'lower'
      END;
      FOR s_num IN 1..seats_per_row LOOP
        seat_code := r_label || '-' || LPAD(s_num::text, 2, '0');
        seat_uid := enc.stadium_id || ':' || enc.segment_id || ':' || seat_code;
        INSERT INTO public.seats (id, enclosure_id, stadium_id, section_id, row_label, seat_number, seat_code, side, is_active)
        VALUES (
          seat_uid,
          enc.id,
          enc.stadium_id,
          sec_id,
          r_label,
          s_num,
          seat_code,
          CASE WHEN s_num <= seats_per_row / 2 THEN 'left' ELSE 'right' END,
          true
        )
        ON CONFLICT (id) DO NOTHING;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;
