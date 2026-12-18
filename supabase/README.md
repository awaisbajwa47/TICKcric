# TICKcric Supabase Setup & Migration Guide

This directory contains the PostgreSQL schema, Row Level Security (RLS) policies, atomic seat-booking RPCs, and stadium seed data for **Gaddafi Stadium Lahore (GSL)**, **National Stadium Karachi (NSK)**, **Multan Cricket Stadium (MCS)**, and **Rawalpindi Cricket Stadium (RCS / Pindi Stadium)**.

## 1. Create Your Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
3. Copy `.env.example` to `.env` in the project root and paste those two values.
   > **Security Rule**: Never place `service_role` keys in `.env` or any `VITE_` variable.

## 2. Run SQL Migrations (In Order)
Open **Supabase Dashboard → SQL Editor** and execute each file in order:

1. [`supabase/migrations/001_initial_schema.sql`](./migrations/001_initial_schema.sql)
   - Creates all 8 tables (`profiles`, `stadiums`, `matches`, `enclosures`, `seats`, `bookings`, `booking_seats`, `payments`), foreign keys, auto-profile signup trigger, and the partial unique index `idx_booking_seats_unique_active_match_seat` preventing double bookings at the database level.
2. [`supabase/migrations/002_rls_and_atomic_booking.sql`](./migrations/002_rls_and_atomic_booking.sql)
   - Enables Row Level Security on all 8 tables, blocks self role-escalation, exposes privacy-safe `get_match_booked_seat_ids()`, and creates `create_atomic_booking()` (locks seat rows `FOR UPDATE`, verifies availability on the server, calculates authoritative prices, and atomically writes `bookings`, `booking_seats`, and `payments`).
3. [`supabase/migrations/003_harden_function_privileges.sql`](./migrations/003_harden_function_privileges.sql)
   - Hardens `SECURITY DEFINER` RPC execution privileges so `anon` can only invoke `get_match_booked_seat_ids` and cannot execute booking or helper functions.
4. [`supabase/migrations/004_admin_dashboard_and_audit_logs.sql`](./migrations/004_admin_dashboard_and_audit_logs.sql)
   - Creates the immutable `public.admin_audit_logs` table (admin-only `SELECT` via RLS) and 5 role-protected (`public.is_admin()`), stadium-isolated admin RPCs (`admin_upsert_match`, `admin_update_enclosure_price`, `admin_set_seat_availability`, `admin_manage_booking`, `admin_get_stadium_stats`).
5. [`supabase/migrations/005_allow_sql_editor_admin_bootstrap.sql`](./migrations/005_allow_sql_editor_admin_bootstrap.sql)
   - Allows trusted SQL Editor (`postgres` / `supabase_admin`) and `service_role` sessions to bootstrap the initial admin while keeping non-admin client role changes blocked.
6. [`supabase/migrations/006_add_mcs_and_rcs_stadiums.sql`](./migrations/006_add_mcs_and_rcs_stadiums.sql)
   - Non-destructively adds **Multan Cricket Stadium (MCS)** and **Rawalpindi Cricket Stadium (RCS)** stadiums, initial MCS/RCS demo matches, 20 enclosures, 2,752 seats, and updates `create_atomic_booking()` venue reference codes (`GSL`, `NSK`, `MCS`, `RCS`).
7. [`supabase/migrations/007_update_mcs_rcs_diagram_colors_and_names.sql`](./migrations/007_update_mcs_rcs_diagram_colors_and_names.sql)
   - Synchronizes MCS and RCS enclosure diagram category colours (`MCS16.jpg` & `RCS4.png`) and preserves source spellings (including the `Miran Buksh / Imran Buksh` discrepancy label).
8. [`supabase/migrations/008_add_mcs_odi_and_rcs_domestic_matches.sql`](./migrations/008_add_mcs_odi_and_rcs_domestic_matches.sql)
   - Idempotently adds the Pakistan vs New Zealand ODI at Multan and the National T20 Cup Twin Cities Clash at Rawalpindi (bringing both MCS and RCS to 4 diverse demo fixtures each across PSL, International, and Domestic formats).
9. [`supabase/migrations/009_align_gsl_nsk_enclosure_and_seat_uids.sql`](./migrations/009_align_gsl_nsk_enclosure_and_seat_uids.sql)
   - Non-destructively aligns GSL (`ah-kardar`, `main-pavilion` `P-A..P-D`, `gallery-1` `G1-*`, `gallery-2` `G2-*`) and NSK (`shahid-afridi-saeed-anwar`) enclosure/seat UIDs with frontend `seatingGenerator.js` so 100% of stands across all 4 stadiums book cleanly on Supabase.
10. [`supabase/seed.sql`](./seed.sql)
   - Complete idempotent seed script for all **4** stadiums, **16** demo matches, all enclosures, and matching demo seats.

## 2b. Promoting an Admin Account (`/admin`)
Users cannot self-promote to `admin` via the client app (blocked by RLS policy `profiles_update_own`). To grant an account access to `/admin`, run this in **Supabase Dashboard → SQL Editor**:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin@example.com';
```

Once promoted, sign in on TICKcric and open **`/admin`** (or click **Admin** in the navbar / **Open Admin Dashboard** in your Profile). All GSL and NSK operations are strictly stadium-scoped on both the UI and backend RPCs, and every mutation is written to `public.admin_audit_logs`.

## 3. Configure Authentication
In **Authentication → Providers → Email**:
- Ensure **Email** sign-up is enabled.
- For quick local testing you may disable "Confirm email", or keep it enabled for production verification.
- Add `http://localhost:5173` and `http://127.0.0.1:5173` under **Authentication → URL Configuration → Redirect URLs**.

## 4. Safe Migration from `localStorage` to Supabase
Existing demo passes stored in `localStorage` (`tickcric_demo_passes`) are **preserved** until migrated:
1. Sign in or register on TICKcric (`/register` or `/login`).
2. Visit **Profile** (`/profile`) or **My Tickets** (`/my-tickets`).
3. If local browser passes are detected, click **Migrate Local Passes to Account**:
   - Each local pass is submitted through `create_atomic_booking()` on the server.
   - Any seat already taken on the server is skipped safely with a clear summary (no data loss, no partial booking).
   - Successfully migrated passes are removed from `localStorage` only after server confirmation.

## 5. Important Demo Disclaimer
Until a verified payment gateway (e.g. Stripe / JazzCash / PayFast) and webhook verification are connected, bookings created through Supabase are recorded with `is_demo = true`, `booking_status = 'demo_confirmed'`, and `payment_status = 'unpaid_demo'`. Do not present them as paid real-world PCB reservations.
