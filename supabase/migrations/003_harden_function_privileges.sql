-- ============================================================================
-- TICKcric Migration 003: Explicitly Revoke Default Supabase anon/authenticated
-- EXECUTE Grants on Internal SECURITY DEFINER Functions
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

-- Revoke explicit Supabase default grants from anon & authenticated on trigger functions
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_profile_role_escalation() FROM PUBLIC, anon, authenticated;

-- Revoke anon execute on authenticated-only RPCs & admin helper
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.create_atomic_booking(text, text, text, text[], text, text, text, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_atomic_booking(text, text, text, text[], text, text, text, boolean, text) TO authenticated;

REVOKE ALL ON FUNCTION public.cancel_own_demo_booking(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_own_demo_booking(uuid) TO authenticated;

-- Privacy-safe read-only seat availability RPC (intentionally callable by anon & authenticated)
REVOKE ALL ON FUNCTION public.get_match_booked_seat_ids(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_match_booked_seat_ids(text, text) TO anon, authenticated;
