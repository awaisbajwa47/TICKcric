-- ============================================================================
-- TICKcric Migration 007: Sync MCS & RCS Enclosure Names and Diagram Colours
-- Non-destructive UPDATE only — preserves all seats, matches, and bookings.
-- Matches MCS16.jpg (VIP Red, Premium Yellow, First Class Green, General Blue,
-- Hospitality Grey) and RCS4.png (VIP Red, Premium Yellow, First Class Green,
-- General Blue, plus original source spellings & Buksh discrepancy label).
-- ============================================================================

-- MCS (Multan Cricket Stadium — MCS16.jpg)
UPDATE public.enclosures SET seat_color = '#94A3B8' WHERE id IN ('multan-cricket-stadium:main-pavilion', 'multan-cricket-stadium:waqar-younis');
UPDATE public.enclosures SET seat_color = '#DC2626' WHERE id IN ('multan-cricket-stadium:fazal-mahmood', 'multan-cricket-stadium:imran-khan');
UPDATE public.enclosures SET seat_color = '#EAB308' WHERE id IN ('multan-cricket-stadium:javed-miandad', 'multan-cricket-stadium:zaheer-abbas');
UPDATE public.enclosures SET seat_color = '#16A34A' WHERE id IN ('multan-cricket-stadium:wasim-akram', 'multan-cricket-stadium:elahi-brothers');
UPDATE public.enclosures SET seat_color = '#2563EB' WHERE id IN ('multan-cricket-stadium:mushtaq-ahmed', 'multan-cricket-stadium:hanif-mohammad');
UPDATE public.enclosures SET name = 'Hanif Mohd' WHERE id = 'multan-cricket-stadium:hanif-mohammad';

-- RCS (Rawalpindi Cricket Stadium — RCS4.png)
UPDATE public.enclosures SET seat_color = '#94A3B8' WHERE id = 'rawalpindi-cricket-stadium:main-pavilion';
UPDATE public.enclosures SET seat_color = '#CBD5E1' WHERE id = 'rawalpindi-cricket-stadium:shell-end-pavilion';
UPDATE public.enclosures SET seat_color = '#DC2626' WHERE id IN (
  'rawalpindi-cricket-stadium:imran-khan',
  'rawalpindi-cricket-stadium:javed-akhtar',
  'rawalpindi-cricket-stadium:azhar-mahmood',
  'rawalpindi-cricket-stadium:javed-miandad'
);
UPDATE public.enclosures SET seat_color = '#EAB308' WHERE id = 'rawalpindi-cricket-stadium:shoaib-akhtar';
UPDATE public.enclosures SET seat_color = '#16A34A' WHERE id = 'rawalpindi-cricket-stadium:sohail-tanvir';
UPDATE public.enclosures SET seat_color = '#2563EB' WHERE id IN (
  'rawalpindi-cricket-stadium:miran-bakhsh',
  'rawalpindi-cricket-stadium:yasir-arafat'
);

UPDATE public.enclosures SET name = 'Sohail Tanveer' WHERE id = 'rawalpindi-cricket-stadium:sohail-tanvir';
UPDATE public.enclosures SET name = 'Javed Akhter' WHERE id = 'rawalpindi-cricket-stadium:javed-akhtar';
UPDATE public.enclosures SET name = 'Azhar Mehmood' WHERE id = 'rawalpindi-cricket-stadium:azhar-mahmood';
UPDATE public.enclosures SET name = 'Miran Buksh / Imran Buksh' WHERE id = 'rawalpindi-cricket-stadium:miran-bakhsh';
