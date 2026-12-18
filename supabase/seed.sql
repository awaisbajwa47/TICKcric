-- ============================================================================
-- TICKcric Seed Script (Idempotent — All 4 Stadiums)
-- Populates:
--   - 4 Stadiums: GSL (Lahore), NSK (Karachi), MCS (Multan), RCS (Rawalpindi)
--   - 16 Demo Matches (5 GSL, 3 NSK, 4 MCS, 4 RCS)
--   - 59 Enclosures matching frontend layout segment IDs & diagram colours
--   - 9,520 Individual Seats matching frontend seat UID format (stadium:segment:row-num)
-- ============================================================================

-- 1. STADIUMS
INSERT INTO public.stadiums (id, name, official_name, city, province, country, capacity_headline, status_badge, is_approximate_layout)
VALUES
  (
    'gaddafi-stadium-lahore',
    'Gaddafi Stadium',
    'Gaddafi Stadium Lahore',
    'Lahore',
    'Punjab',
    'Pakistan',
    '35,000',
    '2025 Reconstruction Complete',
    false
  ),
  (
    'national-stadium-karachi',
    'National Stadium Karachi',
    'National Bank Cricket Arena',
    'Karachi',
    'Sindh',
    'Pakistan',
    '30,000 – 34,238',
    'Phase 2 rebuild under way (target 50,000 by March 2027)',
    true
  ),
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
    '2024–25 Renovated · 15,000–20,000 Capacity',
    false
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  official_name = EXCLUDED.official_name,
  city = EXCLUDED.city,
  capacity_headline = EXCLUDED.capacity_headline,
  status_badge = EXCLUDED.status_badge,
  is_approximate_layout = EXCLUDED.is_approximate_layout;

-- 2. DEMO MATCHES
INSERT INTO public.matches (id, stadium_id, series, category, format, home_team, away_team, match_date, display_date, match_time, status, is_demo, low_stock)
VALUES
  (
    'pak-vs-aus-1st-t20i-lhr',
    'gaddafi-stadium-lahore',
    'Pakistan vs Australia T20I Series',
    'International',
    'T20I',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"Australia","code":"AUS"}'::jsonb,
    '2027-01-24', 'Sun, 24 Jan 2027', '7:00 PM PKT', 'scheduled', true, true
  ),
  (
    'pak-vs-aus-2nd-t20i-lhr',
    'gaddafi-stadium-lahore',
    'Pakistan vs Australia T20I Series',
    'International',
    'T20I',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"Australia","code":"AUS"}'::jsonb,
    '2027-01-27', 'Wed, 27 Jan 2027', '7:00 PM PKT', 'scheduled', true, false
  ),
  (
    'lq-vs-kk-psl-opener-lhr',
    'gaddafi-stadium-lahore',
    'HBL PSL 12 — Opening Clash',
    'PSL',
    'PSL',
    '{"name":"Lahore Qalandars","code":"LQ"}'::jsonb,
    '{"name":"Karachi Kings","code":"KK"}'::jsonb,
    '2027-02-14', 'Sun, 14 Feb 2027', '7:30 PM PKT', 'scheduled', true, true
  ),
  (
    'kk-vs-pz-nsk-reopening',
    'national-stadium-karachi',
    'HBL PSL 12 — Karachi Clash',
    'PSL',
    'PSL',
    '{"name":"Karachi Kings","code":"KK"}'::jsonb,
    '{"name":"Peshawar Zalmi","code":"PZ"}'::jsonb,
    '2027-03-28', 'Sun, 28 Mar 2027', '7:30 PM PKT', 'scheduled', true, false
  ),
  (
    'pak-vs-nz-1st-odi-khi',
    'national-stadium-karachi',
    'Pakistan vs New Zealand ODI Series',
    'International',
    'ODI',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"New Zealand","code":"NZ"}'::jsonb,
    '2027-04-10', 'Sat, 10 Apr 2027', '2:30 PM PKT', 'scheduled', true, false
  ),
  (
    'pak-vs-eng-test-lhr',
    'gaddafi-stadium-lahore',
    'ICC World Test Championship',
    'International',
    'Test',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"England","code":"ENG"}'::jsonb,
    '2027-05-02', 'Sun, 02 May 2027', '10:00 AM PKT', 'scheduled', true, false
  ),
  (
    'lhr-whites-vs-khi-blues-dom-lhr',
    'gaddafi-stadium-lahore',
    'National T20 Cup — Domestic',
    'Domestic',
    'Domestic',
    '{"name":"Lahore Whites","code":"LHW"}'::jsonb,
    '{"name":"Karachi Blues","code":"KHB"}'::jsonb,
    CURRENT_DATE + 1, to_char(CURRENT_DATE + 1, 'Dy, DD Mon YYYY'), '6:30 PM PKT', 'scheduled', true, false
  ),
  (
    'khi-whites-vs-sialkot-dom-khi',
    'national-stadium-karachi',
    'Quaid-e-Azam Trophy — Domestic',
    'Domestic',
    'Domestic',
    '{"name":"Karachi Whites","code":"KHW"}'::jsonb,
    '{"name":"Sialkot Region","code":"SLK"}'::jsonb,
    CURRENT_DATE + 7, to_char(CURRENT_DATE + 7, 'Dy, DD Mon YYYY'), '10:00 AM PKT', 'scheduled', true, false
  ),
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
    'pak-vs-nz-2nd-odi-mul',
    'multan-cricket-stadium',
    'Pakistan vs New Zealand ODI Series',
    'International',
    'ODI',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"New Zealand","code":"NZ"}'::jsonb,
    '2027-04-13', 'Tue, 13 Apr 2027', '2:30 PM PKT', 'scheduled', true, false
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
  ),
  (
    'rwp-region-vs-isb-dom-rwp',
    'rawalpindi-cricket-stadium',
    'National T20 Cup — Twin Cities Clash',
    'Domestic',
    'Domestic',
    '{"name":"Rawalpindi Region","code":"RWP"}'::jsonb,
    '{"name":"Islamabad Region","code":"ISB"}'::jsonb,
    CURRENT_DATE + 7, to_char(CURRENT_DATE + 7, 'Dy, DD Mon YYYY'), '7:00 PM PKT', 'scheduled', true, false
  )
ON CONFLICT (id) DO NOTHING;

-- 3. ENCLOSURES — Gaddafi Stadium Lahore (19 bowl segments + Far End Pavilion)
INSERT INTO public.enclosures (id, stadium_id, segment_id, name, tier_key, tier_name, gate, unit_price_pkr, seat_color)
VALUES
  ('gaddafi-stadium-lahore:main-pavilion', 'gaddafi-stadium-lahore', 'main-pavilion', 'Main Pavilion', 'pavilion', 'Hospitality / Boxes', NULL, 15000, '#C69214'),
  ('gaddafi-stadium-lahore:far-end-pavilion', 'gaddafi-stadium-lahore', 'far-end-pavilion', 'Far End Box/Seat', 'pavilion', 'Hospitality / Boxes', NULL, 15000, '#C69214'),
  ('gaddafi-stadium-lahore:majid-khan', 'gaddafi-stadium-lahore', 'majid-khan', 'Majid Khan (Jinnah End)', 'vvip', 'VVIP', 1, 10000, '#15994E'),
  ('gaddafi-stadium-lahore:fazal-mahmood', 'gaddafi-stadium-lahore', 'fazal-mahmood', 'Fazal Mahmood', 'vip', 'VIP', 2, 6000, '#15994E'),
  ('gaddafi-stadium-lahore:abdul-hafeez-kardar', 'gaddafi-stadium-lahore', 'abdul-hafeez-kardar', 'Abdul Hafeez Kardar', 'firstClass', 'First Class', 3, 2500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:imtiaz-ahmed', 'gaddafi-stadium-lahore', 'imtiaz-ahmed', 'Imtiaz Ahmed', 'general', 'General', 4, 1500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:hanif-mohammad', 'gaddafi-stadium-lahore', 'hanif-mohammad', 'Hanif Mohammad', 'general', 'General', 5, 1500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:abdul-qadir', 'gaddafi-stadium-lahore', 'abdul-qadir', 'Abdul Qadir', 'firstClass', 'First Class', 6, 2500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:rajas', 'gaddafi-stadium-lahore', 'rajas', 'Raja''s', 'premium', 'Premium', 7, 4000, '#15994E'),
  ('gaddafi-stadium-lahore:gallery-2', 'gaddafi-stadium-lahore', 'gallery-2', 'Gallery 2', 'pavilion', 'Hospitality / Boxes', NULL, 15000, '#C69214'),
  ('gaddafi-stadium-lahore:waqar-younis', 'gaddafi-stadium-lahore', 'waqar-younis', 'Waqar Younis (Iqbal End)', 'vvip', 'VVIP', 8, 10000, '#15994E'),
  ('gaddafi-stadium-lahore:wasim-akram', 'gaddafi-stadium-lahore', 'wasim-akram', 'Wasim Akram (Iqbal End)', 'vvip', 'VVIP', 9, 10000, '#15994E'),
  ('gaddafi-stadium-lahore:gallery-1', 'gaddafi-stadium-lahore', 'gallery-1', 'Gallery 1', 'pavilion', 'Hospitality / Boxes', NULL, 15000, '#C69214'),
  ('gaddafi-stadium-lahore:saeed-anwar', 'gaddafi-stadium-lahore', 'saeed-anwar', 'Saeed Anwar', 'premium', 'Premium', 10, 4000, '#15994E'),
  ('gaddafi-stadium-lahore:sarfaraz-nawaz', 'gaddafi-stadium-lahore', 'sarfaraz-nawaz', 'Sarfaraz Nawaz', 'firstClass', 'First Class', 11, 2500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:saeed-ahmed', 'gaddafi-stadium-lahore', 'saeed-ahmed', 'Saeed Ahmed', 'general', 'General', 12, 1500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:inzamam-ul-haq', 'gaddafi-stadium-lahore', 'inzamam-ul-haq', 'Inzamam-ul-Haq', 'general', 'General', 13, 1500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:javed-miandad', 'gaddafi-stadium-lahore', 'javed-miandad', 'Javed Miandad', 'firstClass', 'First Class', 14, 2500, '#F1F5F9'),
  ('gaddafi-stadium-lahore:imran-khan', 'gaddafi-stadium-lahore', 'imran-khan', 'Imran Khan', 'vip', 'VIP', 15, 6000, '#15994E'),
  ('gaddafi-stadium-lahore:zaheer-abbas', 'gaddafi-stadium-lahore', 'zaheer-abbas', 'Zaheer Abbas (Jinnah End)', 'vvip', 'VVIP', 16, 10000, '#15994E')
ON CONFLICT (id) DO NOTHING;

-- 4. ENCLOSURES — National Stadium Karachi (18 bowl segments + Opposite Pavilion)
INSERT INTO public.enclosures (id, stadium_id, segment_id, name, tier_key, tier_name, gate, unit_price_pkr, seat_color)
VALUES
  ('national-stadium-karachi:main-pavilion', 'national-stadium-karachi', 'main-pavilion', 'Main Pavilion Building', 'pavilion', 'Hospitality & VVIP', NULL, 12000, '#E2E8F0'),
  ('national-stadium-karachi:far-end-pavilion', 'national-stadium-karachi', 'far-end-pavilion', 'Opposite Pavilion', 'pavilion', 'Hospitality & VVIP', NULL, 12000, '#E2E8F0'),
  ('national-stadium-karachi:hanif-mohammad', 'national-stadium-karachi', 'hanif-mohammad', 'Hanif Mohammad', 'vvip', 'Hospitality & VVIP', NULL, 10000, '#F2B705'),
  ('national-stadium-karachi:waqar-younis', 'national-stadium-karachi', 'waqar-younis', 'Waqar Younis', 'vip', 'VIP', NULL, 5500, '#0F9677'),
  ('national-stadium-karachi:wasim-akram', 'national-stadium-karachi', 'wasim-akram', 'Wasim Akram', 'premium', 'Premium', NULL, 3000, '#5B4BC4'),
  ('national-stadium-karachi:asif-iqbal', 'national-stadium-karachi', 'asif-iqbal', 'Asif Iqbal', 'firstClassGeneral', 'First-Class & General', NULL, 1800, '#1D63D8'),
  ('national-stadium-karachi:waqar-hasan', 'national-stadium-karachi', 'waqar-hasan', 'Waqar Hasan', 'firstClassGeneral', 'First-Class & General', NULL, 1800, '#D92D20'),
  ('national-stadium-karachi:wasim-bari', 'national-stadium-karachi', 'wasim-bari', 'Wasim Bari', 'premium', 'Premium', NULL, 3000, '#F2B705'),
  ('national-stadium-karachi:mohammad-brothers', 'national-stadium-karachi', 'mohammad-brothers', 'Mohammad Brothers', 'firstClassGeneral', 'First-Class & General', NULL, 1800, '#0F9677'),
  ('national-stadium-karachi:iqbal-qasim', 'national-stadium-karachi', 'iqbal-qasim', 'Iqbal Qasim', 'firstClassGeneral', 'First-Class & General', NULL, 1800, '#D92D20'),
  ('national-stadium-karachi:nasimul-ghani', 'national-stadium-karachi', 'nasimul-ghani', 'Nasimul Ghani', 'firstClassGeneral', 'First-Class & General', NULL, 1800, '#1D63D8'),
  ('national-stadium-karachi:intikhab-alam', 'national-stadium-karachi', 'intikhab-alam', 'Intikhab Alam', 'firstClassGeneral', 'First-Class & General', NULL, 1800, '#F2B705'),
  ('national-stadium-karachi:younis-khan', 'national-stadium-karachi', 'younis-khan', 'Younis Khan', 'firstClassGeneral', 'First-Class & General', NULL, 1800, '#5B4BC4'),
  ('national-stadium-karachi:shahid-afridi', 'national-stadium-karachi', 'shahid-afridi', 'Shahid Afridi / Saeed Anwar', 'premium', 'Premium', NULL, 3000, '#1D63D8'),
  ('national-stadium-karachi:imran-khan', 'national-stadium-karachi', 'imran-khan', 'Imran Khan', 'premium', 'Premium', NULL, 3000, '#F2B705'),
  ('national-stadium-karachi:fazal-mahmood', 'national-stadium-karachi', 'fazal-mahmood', 'Fazal Mahmood', 'vip', 'VIP', NULL, 5500, '#D92D20'),
  ('national-stadium-karachi:javed-miandad', 'national-stadium-karachi', 'javed-miandad', 'Javed Miandad', 'vip', 'VIP', NULL, 5500, '#0F9677'),
  ('national-stadium-karachi:majid-khan', 'national-stadium-karachi', 'majid-khan', 'Majid Khan', 'vvip', 'Hospitality & VVIP', NULL, 10000, '#1D63D8'),
  ('national-stadium-karachi:zaheer-abbas', 'national-stadium-karachi', 'zaheer-abbas', 'Zaheer Abbas', 'vvip', 'Hospitality & VVIP', NULL, 10000, '#5B4BC4')
ON CONFLICT (id) DO NOTHING;

-- 4b. ENCLOSURES — Multan Cricket Stadium (10 enclosures, MCS16.jpg colours & Gates 1–8)
INSERT INTO public.enclosures (id, stadium_id, segment_id, name, tier_key, tier_name, gate, unit_price_pkr, seat_color)
VALUES
  ('multan-cricket-stadium:main-pavilion', 'multan-cricket-stadium', 'main-pavilion', 'Inzamam-ul-Haq Pavilion', 'pavilion', 'Hospitality', NULL, 12000, '#94A3B8'),
  ('multan-cricket-stadium:waqar-younis', 'multan-cricket-stadium', 'waqar-younis', 'Waqar Younis', 'pavilion', 'Hospitality', NULL, 12000, '#94A3B8'),
  ('multan-cricket-stadium:imran-khan', 'multan-cricket-stadium', 'imran-khan', 'Imran Khan', 'vip', 'VIP', 8, 6000, '#DC2626'),
  ('multan-cricket-stadium:fazal-mahmood', 'multan-cricket-stadium', 'fazal-mahmood', 'Fazal Mahmood', 'vip', 'VIP', 1, 6000, '#DC2626'),
  ('multan-cricket-stadium:zaheer-abbas', 'multan-cricket-stadium', 'zaheer-abbas', 'Zaheer Abbas', 'premium', 'Premium', 5, 3500, '#EAB308'),
  ('multan-cricket-stadium:javed-miandad', 'multan-cricket-stadium', 'javed-miandad', 'Javed Miandad', 'premium', 'Premium', 4, 3500, '#EAB308'),
  ('multan-cricket-stadium:elahi-brothers', 'multan-cricket-stadium', 'elahi-brothers', 'Elahi Brothers', 'firstClass', 'First Class', 3, 2200, '#16A34A'),
  ('multan-cricket-stadium:wasim-akram', 'multan-cricket-stadium', 'wasim-akram', 'Wasim Akram', 'firstClass', 'First Class', 2, 2200, '#16A34A'),
  ('multan-cricket-stadium:hanif-mohammad', 'multan-cricket-stadium', 'hanif-mohammad', 'Hanif Mohd', 'general', 'General', 7, 1200, '#2563EB'),
  ('multan-cricket-stadium:mushtaq-ahmed', 'multan-cricket-stadium', 'mushtaq-ahmed', 'Mushtaq Ahmed', 'general', 'General', 6, 1200, '#2563EB')
ON CONFLICT (id) DO NOTHING;

-- 4c. ENCLOSURES — Rawalpindi Cricket Stadium (10 enclosures, RCS4.png colours & Gates 1–8)
INSERT INTO public.enclosures (id, stadium_id, segment_id, name, tier_key, tier_name, gate, unit_price_pkr, seat_color)
VALUES
  ('rawalpindi-cricket-stadium:main-pavilion', 'rawalpindi-cricket-stadium', 'main-pavilion', 'Main Pavilion', 'pavilion', 'Pavilion / VIP Boxes', NULL, 14000, '#94A3B8'),
  ('rawalpindi-cricket-stadium:shell-end-pavilion', 'rawalpindi-cricket-stadium', 'shell-end-pavilion', 'Shell End Media Center', 'pavilion', 'Pavilion / VIP Boxes', NULL, 14000, '#CBD5E1'),
  ('rawalpindi-cricket-stadium:imran-khan', 'rawalpindi-cricket-stadium', 'imran-khan', 'Imran Khan', 'vip', 'VIP', 1, 6500, '#DC2626'),
  ('rawalpindi-cricket-stadium:javed-akhtar', 'rawalpindi-cricket-stadium', 'javed-akhtar', 'Javed Akhter', 'vip', 'VIP', 4, 6500, '#DC2626'),
  ('rawalpindi-cricket-stadium:azhar-mahmood', 'rawalpindi-cricket-stadium', 'azhar-mahmood', 'Azhar Mehmood', 'vip', 'VIP', 5, 6500, '#DC2626'),
  ('rawalpindi-cricket-stadium:javed-miandad', 'rawalpindi-cricket-stadium', 'javed-miandad', 'Javed Miandad', 'vip', 'VIP', 8, 6500, '#DC2626'),
  ('rawalpindi-cricket-stadium:shoaib-akhtar', 'rawalpindi-cricket-stadium', 'shoaib-akhtar', 'Shoaib Akhtar', 'premium', 'Premium', 2, 4000, '#EAB308'),
  ('rawalpindi-cricket-stadium:sohail-tanvir', 'rawalpindi-cricket-stadium', 'sohail-tanvir', 'Sohail Tanveer', 'firstClass', 'First Class', 3, 2500, '#16A34A'),
  ('rawalpindi-cricket-stadium:miran-bakhsh', 'rawalpindi-cricket-stadium', 'miran-bakhsh', 'Miran Buksh / Imran Buksh', 'general', 'General', 6, 1500, '#2563EB'),
  ('rawalpindi-cricket-stadium:yasir-arafat', 'rawalpindi-cricket-stadium', 'yasir-arafat', 'Yasir Arafat', 'general', 'General', 7, 1500, '#2563EB')
ON CONFLICT (id) DO NOTHING;

-- 5. GENERATE SEATS FOR EVERY ENCLOSURE (mirrors frontend seatingGenerator.js UIDs)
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
  FOR enc IN SELECT * FROM public.enclosures LOOP
    IF enc.segment_id = 'main-pavilion' AND enc.stadium_id = 'national-stadium-karachi' THEN
      row_labels := ARRAY['B3-C','B3-B','B3-A','B2-C','B2-B','B2-A'];
      seats_per_row := 12;
    ELSIF enc.stadium_id IN ('multan-cricket-stadium', 'rawalpindi-cricket-stadium') AND enc.tier_key = 'pavilion' THEN
      row_labels := ARRAY['D','C','B','A'];
      seats_per_row := 12;
    ELSIF enc.stadium_id IN ('multan-cricket-stadium', 'rawalpindi-cricket-stadium') THEN
      row_labels := ARRAY['J','I','H','G','F','E','D','C','B','A'];
      seats_per_row := 16;
    ELSIF enc.segment_id IN ('main-pavilion', 'far-end-pavilion') OR enc.segment_id LIKE 'gallery-%' THEN
      row_labels := ARRAY['F','E','D','C','B','A'];
      seats_per_row := 12;
    ELSE
      row_labels := ARRAY['L','K','J','I','H','G','F','E','D','C','B','A'];
      seats_per_row := 16;
    END IF;

    FOREACH r_label IN ARRAY row_labels LOOP
      sec_id := CASE
        WHEN r_label IN ('L','K','J','I','H','G','B3-C','B3-B','B3-A') THEN 'upper'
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
