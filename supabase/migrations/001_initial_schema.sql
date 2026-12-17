-- ============================================================================
-- TICKcric Migration 001: Initial Database Schema
-- Supports:
--   1. Gaddafi Stadium Lahore (gaddafi-stadium-lahore)
--   2. National Stadium Karachi (national-stadium-karachi)
--
-- Tables:
--   1. profiles
--   2. stadiums
--   3. matches
--   4. enclosures
--   5. seats
--   6. bookings
--   7. booking_seats
--   8. payments
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper trigger function for updated_at timestamps
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (1-to-1 with Supabase auth.users)
--    Intentionally does NOT collect CNIC.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Automatically provision a profile row whenever a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'phone', ''),
    'customer'
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = CASE WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name ELSE public.profiles.full_name END,
        phone = CASE WHEN public.profiles.phone = '' THEN EXCLUDED.phone ELSE public.profiles.phone END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. STADIUMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.stadiums (
  id text PRIMARY KEY,
  name text NOT NULL,
  official_name text NOT NULL,
  city text NOT NULL,
  province text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT 'Pakistan',
  capacity_headline text NOT NULL DEFAULT '',
  status_badge text NOT NULL DEFAULT '',
  is_approximate_layout boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_stadiums_updated_at ON public.stadiums;
CREATE TRIGGER trg_stadiums_updated_at
  BEFORE UPDATE ON public.stadiums
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. MATCHES (One stadium has many matches)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.matches (
  id text PRIMARY KEY,
  stadium_id text NOT NULL REFERENCES public.stadiums(id) ON DELETE RESTRICT,
  series text NOT NULL,
  category text NOT NULL CHECK (category IN ('International', 'PSL', 'Domestic')),
  format text NOT NULL,
  home_team jsonb NOT NULL,
  away_team jsonb NOT NULL,
  match_date date NOT NULL,
  display_date text NOT NULL,
  match_time text NOT NULL,
  status text NOT NULL DEFAULT 'scheduled',
  is_demo boolean NOT NULL DEFAULT true,
  low_stock boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_matches_stadium_id ON public.matches(stadium_id);
CREATE INDEX IF NOT EXISTS idx_matches_date ON public.matches(match_date);

DROP TRIGGER IF EXISTS trg_matches_updated_at ON public.matches;
CREATE TRIGGER trg_matches_updated_at
  BEFORE UPDATE ON public.matches
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. ENCLOSURES (One stadium has many enclosures)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enclosures (
  id text PRIMARY KEY, -- e.g. 'gaddafi-stadium-lahore:imran-khan'
  stadium_id text NOT NULL REFERENCES public.stadiums(id) ON DELETE CASCADE,
  segment_id text NOT NULL,
  name text NOT NULL,
  tier_key text NOT NULL,
  tier_name text NOT NULL,
  gate integer,
  unit_price_pkr integer NOT NULL CHECK (unit_price_pkr >= 0),
  seat_color text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (stadium_id, segment_id)
);

CREATE INDEX IF NOT EXISTS idx_enclosures_stadium_id ON public.enclosures(stadium_id);

DROP TRIGGER IF EXISTS trg_enclosures_updated_at ON public.enclosures;
CREATE TRIGGER trg_enclosures_updated_at
  BEFORE UPDATE ON public.enclosures
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. SEATS (One enclosure has many seats)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.seats (
  id text PRIMARY KEY, -- Matches global seat UID: 'stadiumId:segmentId:row-seat'
  enclosure_id text NOT NULL REFERENCES public.enclosures(id) ON DELETE CASCADE,
  stadium_id text NOT NULL REFERENCES public.stadiums(id) ON DELETE CASCADE,
  section_id text NOT NULL DEFAULT 'main',
  row_label text NOT NULL,
  seat_number integer NOT NULL CHECK (seat_number > 0),
  seat_code text NOT NULL, -- e.g. 'H-04'
  side text NOT NULL DEFAULT 'left',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (enclosure_id, row_label, seat_number)
);

CREATE INDEX IF NOT EXISTS idx_seats_enclosure_id ON public.seats(enclosure_id);
CREATE INDEX IF NOT EXISTS idx_seats_stadium_id ON public.seats(stadium_id);

-- ----------------------------------------------------------------------------
-- 6. BOOKINGS (One match has many bookings; one user has many bookings)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference text NOT NULL UNIQUE,
  verification_id text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  match_id text NOT NULL REFERENCES public.matches(id) ON DELETE RESTRICT,
  stadium_id text NOT NULL REFERENCES public.stadiums(id) ON DELETE RESTRICT,
  enclosure_id text NOT NULL REFERENCES public.enclosures(id) ON DELETE RESTRICT,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 6),
  unit_price_pkr integer NOT NULL CHECK (unit_price_pkr >= 0),
  subtotal_pkr integer NOT NULL CHECK (subtotal_pkr >= 0),
  service_charge_pkr integer NOT NULL DEFAULT 0 CHECK (service_charge_pkr >= 0),
  total_pkr integer NOT NULL CHECK (total_pkr >= 0),
  booking_status text NOT NULL DEFAULT 'demo_confirmed'
    CHECK (booking_status IN ('pending', 'confirmed', 'demo_confirmed', 'cancelled')),
  is_demo boolean NOT NULL DEFAULT true,
  source text NOT NULL DEFAULT 'web_checkout',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_match_id ON public.bookings(match_id);
CREATE INDEX IF NOT EXISTS idx_bookings_stadium_id ON public.bookings(stadium_id);
CREATE INDEX IF NOT EXISTS idx_bookings_enclosure_id ON public.bookings(enclosure_id);

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. BOOKING_SEATS (One booking can contain multiple seats)
--    Partial UNIQUE index guarantees TWO customers can NEVER book the same
--    seat for the same match concurrently.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.booking_seats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  match_id text NOT NULL REFERENCES public.matches(id) ON DELETE RESTRICT,
  seat_id text NOT NULL REFERENCES public.seats(id) ON DELETE RESTRICT,
  seat_code text NOT NULL,
  row_label text NOT NULL,
  unit_price_pkr integer NOT NULL CHECK (unit_price_pkr >= 0),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'released')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_booking_seats_booking_id ON public.booking_seats(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_seats_match_id ON public.booking_seats(match_id);
CREATE INDEX IF NOT EXISTS idx_booking_seats_seat_id ON public.booking_seats(seat_id);

-- Database-level double-booking prevention lock
CREATE UNIQUE INDEX IF NOT EXISTS idx_booking_seats_unique_active_match_seat
  ON public.booking_seats (match_id, seat_id)
  WHERE (status = 'active');

-- ----------------------------------------------------------------------------
-- 8. PAYMENTS (Payment status stored separately from bookings)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  amount_pkr integer NOT NULL CHECK (amount_pkr >= 0),
  currency text NOT NULL DEFAULT 'PKR',
  payment_status text NOT NULL DEFAULT 'unpaid_demo'
    CHECK (payment_status IN ('unpaid_demo', 'pending', 'authorized', 'paid', 'failed', 'refunded')),
  provider text NOT NULL DEFAULT 'demo_simulator',
  provider_reference text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments(user_id);

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
