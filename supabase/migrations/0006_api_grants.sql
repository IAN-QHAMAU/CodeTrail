-- CodeTrail: explicit table privileges for the Data API.
--
-- Since 30 October 2026, new Supabase projects no longer grant tables in the
-- public schema to anon, authenticated and service_role automatically, so
-- every request fails with "permission denied". This grants them explicitly.
--
-- Privileges only decide which operations a role may attempt. Row Level
-- Security (enabled on every table) still decides which rows it can see or
-- change, and admin-only writes are enforced by is_admin() in the policies.
-- Safe to run more than once.

grant usage on schema public to anon, authenticated, service_role;

-- Server-side jobs (feed ingestion) use the service role, which bypasses RLS.
grant select, insert, update, delete on all tables in schema public to service_role;

-- Signed-in users: RLS limits each table to their own rows or to admins.
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Profiles are created only by the sign-up trigger or ensure_profile(), and a
-- learner may change only their preference columns, never role or total_xp.
revoke insert, update, delete on public.profiles from authenticated;
grant update (
  display_name, avatar, experience_level, learning_goal, prior_exposure,
  weekly_target, timezone, trail_notes_enabled, onboarded
) on public.profiles to authenticated;

-- Visitors who are not signed in see only the public curriculum outline.
grant select on public.learning_stages, public.projects to anon;
