-- CodeTrail: repair accounts that have no profile.
-- Accounts created before 0001 was run never got a profile from the sign-up
-- trigger. This backfills them now, and gives the app a safe way to create a
-- missing profile for the signed-in user only.

insert into public.profiles (id, display_name)
select u.id, nullif(left(btrim(coalesce(u.raw_user_meta_data ->> 'display_name', '')), 40), '')
from auth.users u
on conflict (id) do nothing;

insert into public.user_streaks (user_id)
select u.id from auth.users u
on conflict (user_id) do nothing;

create or replace function public.ensure_profile()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then return; end if;
  insert into public.profiles (id, display_name)
  select u.id, nullif(left(btrim(coalesce(u.raw_user_meta_data ->> 'display_name', '')), 40), '')
  from auth.users u where u.id = v_user
  on conflict (id) do nothing;
  insert into public.user_streaks (user_id) values (v_user)
  on conflict (user_id) do nothing;
end;
$$;

revoke execute on function public.ensure_profile() from public, anon;
grant execute on function public.ensure_profile() to authenticated;
