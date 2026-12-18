-- ============================================================================
-- TICKcric Migration 005: Allow Trusted DB Owner / SQL Editor Admin Bootstrap
-- Keeps strict role-escalation protection for all client ('anon', 'authenticated')
-- sessions while allowing the project owner in Supabase SQL Editor ('postgres',
-- 'supabase_admin') or server-side 'service_role' to assign the initial admin.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_jwt_role text := COALESCE(NULLIF(current_setting('request.jwt.claim.role', true), ''), '');
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    -- Trusted SQL Editor / superuser / service_role (without an anon/authenticated client JWT)
    IF current_user IN ('postgres', 'supabase_admin', 'service_role')
       AND v_jwt_role NOT IN ('anon', 'authenticated') THEN
      RETURN NEW;
    END IF;

    -- Otherwise require an active admin user
    IF NOT public.is_admin() THEN
      RAISE EXCEPTION 'FORBIDDEN_ROLE_CHANGE: Only administrators can modify account roles.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_profile_role_escalation() FROM PUBLIC, anon, authenticated;
