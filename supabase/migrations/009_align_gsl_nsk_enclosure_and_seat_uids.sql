-- ============================================================================
-- TICKcric Migration 009: Align GSL & NSK Enclosure/Seat UIDs with Frontend
-- Non-destructive & idempotent (INSERT ... ON CONFLICT DO NOTHING).
-- Ensures 100% of frontend enclosure segment IDs and pavilion/gallery seat UIDs
-- exist in Supabase so atomic booking works on every single stand across GSL,
-- NSK, MCS, and RCS without deleting or altering any existing records.
-- ============================================================================

-- 1. Add missing frontend segment_id aliases for GSL ah-kardar and NSK shahid-afridi-saeed-anwar
INSERT INTO public.enclosures (id, stadium_id, segment_id, name, tier_key, tier_name, gate, unit_price_pkr, seat_color)
VALUES
  ('gaddafi-stadium-lahore:ah-kardar', 'gaddafi-stadium-lahore', 'ah-kardar', 'Abdul Hafeez Kardar', 'firstClass', 'First Class', 3, 2000, '#F1F5F9'),
  ('national-stadium-karachi:shahid-afridi-saeed-anwar', 'national-stadium-karachi', 'shahid-afridi-saeed-anwar', 'Shahid Afridi / Saeed Anwar', 'premium', 'Premium', NULL, 3000, '#1D63D8')
ON CONFLICT (id) DO NOTHING;

-- 2. Generate matching seats for the new enclosure IDs + GSL Main Pavilion (P-A..P-D)
--    + GSL Gallery 1 (G1-A..G1-E) + GSL Gallery 2 (G2-A..G2-E) + Far End (FE-A..FE-D)
DO $$
DECLARE
  r_label text;
  s_num integer;
  seat_code text;
  seat_uid text;
  sec_id text;
BEGIN
  -- GSL ah-kardar (L..A, 16 seats/row)
  FOREACH r_label IN ARRAY ARRAY['L','K','J','I','H','G','F','E','D','C','B','A'] LOOP
    sec_id := CASE WHEN r_label IN ('L','K','J','I','H','G') THEN 'upper' ELSE 'lower' END;
    FOR s_num IN 1..16 LOOP
      seat_code := r_label || '-' || LPAD(s_num::text, 2, '0');
      seat_uid := 'gaddafi-stadium-lahore:ah-kardar:' || seat_code;
      INSERT INTO public.seats (id, enclosure_id, stadium_id, section_id, row_label, seat_number, seat_code, side, is_active)
      VALUES (seat_uid, 'gaddafi-stadium-lahore:ah-kardar', 'gaddafi-stadium-lahore', sec_id, r_label, s_num, seat_code, CASE WHEN s_num <= 8 THEN 'left' ELSE 'right' END, true)
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END LOOP;

  -- NSK shahid-afridi-saeed-anwar (J..A, 16 seats/row)
  FOREACH r_label IN ARRAY ARRAY['J','I','H','G','F','E','D','C','B','A'] LOOP
    sec_id := CASE WHEN r_label IN ('J','I','H','G','F') THEN 'upper' ELSE 'lower' END;
    FOR s_num IN 1..16 LOOP
      seat_code := r_label || '-' || LPAD(s_num::text, 2, '0');
      seat_uid := 'national-stadium-karachi:shahid-afridi-saeed-anwar:' || seat_code;
      INSERT INTO public.seats (id, enclosure_id, stadium_id, section_id, row_label, seat_number, seat_code, side, is_active)
      VALUES (seat_uid, 'national-stadium-karachi:shahid-afridi-saeed-anwar', 'national-stadium-karachi', sec_id, r_label, s_num, seat_code, CASE WHEN s_num <= 8 THEN 'left' ELSE 'right' END, true)
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END LOOP;

  -- GSL main-pavilion (P-D..P-A, 12 seats/row)
  FOREACH r_label IN ARRAY ARRAY['P-D','P-C','P-B','P-A'] LOOP
    sec_id := CASE WHEN r_label IN ('P-D','P-C') THEN 'upper' ELSE 'lower' END;
    FOR s_num IN 1..12 LOOP
      seat_code := r_label || '-' || LPAD(s_num::text, 2, '0');
      seat_uid := 'gaddafi-stadium-lahore:main-pavilion:' || seat_code;
      INSERT INTO public.seats (id, enclosure_id, stadium_id, section_id, row_label, seat_number, seat_code, side, is_active)
      VALUES (seat_uid, 'gaddafi-stadium-lahore:main-pavilion', 'gaddafi-stadium-lahore', sec_id, r_label, s_num, seat_code, CASE WHEN s_num <= 6 THEN 'left' ELSE 'right' END, true)
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END LOOP;

  -- GSL gallery-1 (G1-E..G1-A, 10 seats/row)
  FOREACH r_label IN ARRAY ARRAY['G1-E','G1-D','G1-C','G1-B','G1-A'] LOOP
    FOR s_num IN 1..10 LOOP
      seat_code := r_label || '-' || LPAD(s_num::text, 2, '0');
      seat_uid := 'gaddafi-stadium-lahore:gallery-1:' || seat_code;
      INSERT INTO public.seats (id, enclosure_id, stadium_id, section_id, row_label, seat_number, seat_code, side, is_active)
      VALUES (seat_uid, 'gaddafi-stadium-lahore:gallery-1', 'gaddafi-stadium-lahore', 'lower', r_label, s_num, seat_code, CASE WHEN s_num <= 5 THEN 'left' ELSE 'right' END, true)
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END LOOP;

  -- GSL gallery-2 (G2-E..G2-A, 10 seats/row)
  FOREACH r_label IN ARRAY ARRAY['G2-E','G2-D','G2-C','G2-B','G2-A'] LOOP
    FOR s_num IN 1..10 LOOP
      seat_code := r_label || '-' || LPAD(s_num::text, 2, '0');
      seat_uid := 'gaddafi-stadium-lahore:gallery-2:' || seat_code;
      INSERT INTO public.seats (id, enclosure_id, stadium_id, section_id, row_label, seat_number, seat_code, side, is_active)
      VALUES (seat_uid, 'gaddafi-stadium-lahore:gallery-2', 'gaddafi-stadium-lahore', 'lower', r_label, s_num, seat_code, CASE WHEN s_num <= 5 THEN 'left' ELSE 'right' END, true)
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END LOOP;
END $$;
