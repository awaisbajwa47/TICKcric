# TICKcric Supabase Setup & Migration Guide

This directory contains the PostgreSQL schema, Row Level Security (RLS) policies, atomic seat-booking RPCs, and stadium seed data for **Gaddafi Stadium Lahore** and **National Stadium Karachi**.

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
3. [`supabase/seed.sql`](./seed.sql)
   - Idempotently seeds both stadiums, 8 demo matches, all GSL & NSK enclosures, and matching seat records.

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
