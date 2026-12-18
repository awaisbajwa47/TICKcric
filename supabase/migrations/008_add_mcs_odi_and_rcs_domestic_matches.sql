-- ============================================================================
-- TICKcric Migration 008: Add MCS ODI & RCS Domestic T20 Demo Fixtures
-- Non-destructive & idempotent (INSERT ... ON CONFLICT DO NOTHING).
-- Preserves all existing GSL, NSK, MCS, and RCS records, bookings, and users.
-- ============================================================================

INSERT INTO public.matches (
  id, stadium_id, series, category, format,
  home_team, away_team, match_date, display_date, match_time,
  status, is_demo, low_stock
)
VALUES
  (
    'pak-vs-nz-2nd-odi-mul',
    'multan-cricket-stadium',
    'Pakistan vs New Zealand ODI Series',
    'International',
    'ODI',
    '{"name":"Pakistan","code":"PAK"}'::jsonb,
    '{"name":"New Zealand","code":"NZ"}'::jsonb,
    '2027-04-13',
    'Tue, 13 Apr 2027',
    '2:30 PM PKT',
    'scheduled',
    true,
    false
  ),
  (
    'rwp-region-vs-isb-dom-rwp',
    'rawalpindi-cricket-stadium',
    'National T20 Cup — Twin Cities Clash',
    'Domestic',
    'Domestic',
    '{"name":"Rawalpindi Region","code":"RWP"}'::jsonb,
    '{"name":"Islamabad Region","code":"ISB"}'::jsonb,
    CURRENT_DATE + 7,
    to_char(CURRENT_DATE + 7, 'Dy, DD Mon YYYY'),
    '7:00 PM PKT',
    'scheduled',
    true,
    false
  )
ON CONFLICT (id) DO NOTHING;
