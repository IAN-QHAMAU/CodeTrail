-- CodeTrail: foundation
-- Profiles, roles, shared progress (XP, daily activity, momentum, achievements, skills).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  display_name        text check (char_length(btrim(display_name)) between 1 and 40),
  avatar              text check (avatar in ('sprout', 'pixel', 'byte', 'echo', 'flux')),
  experience_level    text check (experience_level in ('none', 'a_little', 'some')),
  learning_goal       text check (learning_goal in ('career', 'build_idea', 'school', 'curiosity')),
  prior_exposure      text check (char_length(prior_exposure) <= 300),
  weekly_target       smallint not null default 4 check (weekly_target between 3 and 5),
  timezone            text not null default 'UTC' check (char_length(timezone) <= 64),
  trail_notes_enabled boolean not null default true,
  onboarded           boolean not null default false,
  role                text not null default 'learner' check (role in ('learner', 'admin')),
  total_xp            integer not null default 0 check (total_xp >= 0),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- A profile row is created for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 40), '')
  )
  on conflict (id) do nothing;

  insert into public.user_streaks (user_id) values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Admin check used by RLS policies. Admin is a database role, never set by the browser.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Learners may only change their own preference columns, never role or XP.
revoke update on public.profiles from anon, authenticated;
grant update (
  display_name, avatar, experience_level, learning_goal, prior_exposure,
  weekly_target, timezone, trail_notes_enabled, onboarded
) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Shared progress
-- ---------------------------------------------------------------------------

create table public.user_streaks (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null unique references auth.users (id) on delete cascade,
  current_streak   integer not null default 0 check (current_streak >= 0), -- consecutive weeks meeting the weekly target
  longest_streak   integer not null default 0 check (longest_streak >= 0),
  last_active_date date,
  weekly_target    smallint not null default 4 check (weekly_target between 3 and 5),
  updated_at       timestamptz not null default now()
);

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.user_daily_activity (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users (id) on delete cascade,
  activity_date        date not null,
  xp_earned            integer not null default 0 check (xp_earned >= 0),
  minutes_learned      integer not null default 0 check (minutes_learned >= 0),
  activities_completed integer not null default 0 check (activities_completed >= 0),
  unique (user_id, activity_date)
);
create index user_daily_activity_user_date_idx on public.user_daily_activity (user_id, activity_date desc);

create table public.achievements (
  id               uuid primary key default gen_random_uuid(),
  key              text not null unique,
  title            text not null,
  description      text not null,
  icon             text not null default 'award',
  xp_reward        integer not null default 0 check (xp_reward >= 0),
  achievement_type text not null check (achievement_type in ('learning', 'project', 'communication', 'pulse', 'momentum')),
  sort_order       integer not null default 0
);

create table public.user_achievements (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  earned_at      timestamptz not null default now(),
  unique (user_id, achievement_id)
);
create index user_achievements_user_idx on public.user_achievements (user_id, earned_at desc);

create table public.user_skill_progress (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  skill_name       text not null check (skill_name ~ '^[a-z_]+$'),
  mastery_level    text not null default 'introduced'
                   check (mastery_level in ('introduced', 'practising', 'developing', 'confident')),
  assessment_score numeric(5, 2) not null default 0 check (assessment_score between 0 and 100),
  evidence_count   integer not null default 0 check (evidence_count >= 0),
  updated_at       timestamptz not null default now(),
  unique (user_id, skill_name)
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles            enable row level security;
alter table public.user_streaks        enable row level security;
alter table public.user_daily_activity enable row level security;
alter table public.achievements        enable row level security;
alter table public.user_achievements   enable row level security;
alter table public.user_skill_progress enable row level security;

create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "streaks: read own or admin" on public.user_streaks
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "activity: read own or admin" on public.user_daily_activity
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "achievements: read all" on public.achievements
  for select to authenticated using (true);
create policy "achievements: admin write" on public.achievements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "user achievements: read own or admin" on public.user_achievements
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "skills: read own or admin" on public.user_skill_progress
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Momentum: XP, daily activity and weekly streaks
-- ---------------------------------------------------------------------------

-- Today's date in the learner's own timezone.
create or replace function public.learner_today(p_user uuid)
returns date
language sql
stable
security definer
set search_path = public
as $$
  select (now() at time zone coalesce(
    (select timezone from public.profiles where id = p_user and timezone in (select name from pg_timezone_names)),
    'UTC'))::date;
$$;

-- Consecutive weeks (Monday start) in which active days met the weekly target.
-- The current week only adds to the streak once met; an unfinished week never breaks it.
create or replace function public.compute_week_streak(p_user uuid)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_target  integer;
  v_week    date := date_trunc('week', public.learner_today(p_user))::date;
  v_days    integer;
  v_streak  integer := 0;
  v_first   boolean := true;
begin
  select weekly_target into v_target from public.profiles where id = p_user;
  v_target := coalesce(v_target, 4);

  loop
    select count(*) into v_days
    from public.user_daily_activity
    where user_id = p_user
      and activities_completed > 0
      and activity_date >= v_week and activity_date < v_week + 7;

    if v_days >= v_target then
      v_streak := v_streak + 1;
    elsif not v_first then
      exit;
    end if;

    v_first := false;
    v_week := v_week - 7;
    exit when v_week < date '2020-01-01';
  end loop;

  return v_streak;
end;
$$;

-- Records real learning activity. Only called by other database functions.
create or replace function public.award_activity(p_user uuid, p_xp integer, p_minutes integer default 0)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today  date := public.learner_today(p_user);
  v_streak integer;
begin
  insert into public.user_daily_activity (user_id, activity_date, xp_earned, minutes_learned, activities_completed)
  values (p_user, v_today, greatest(p_xp, 0), greatest(p_minutes, 0), 1)
  on conflict (user_id, activity_date) do update
    set xp_earned            = public.user_daily_activity.xp_earned + greatest(p_xp, 0),
        minutes_learned      = public.user_daily_activity.minutes_learned + greatest(p_minutes, 0),
        activities_completed = public.user_daily_activity.activities_completed + 1;

  update public.profiles set total_xp = total_xp + greatest(p_xp, 0) where id = p_user;

  v_streak := public.compute_week_streak(p_user);

  insert into public.user_streaks (user_id, current_streak, longest_streak, last_active_date, weekly_target)
  values (p_user, v_streak, v_streak, v_today,
          coalesce((select weekly_target from public.profiles where id = p_user), 4))
  on conflict (user_id) do update
    set current_streak   = v_streak,
        longest_streak   = greatest(public.user_streaks.longest_streak, v_streak),
        last_active_date = v_today,
        weekly_target    = excluded.weekly_target,
        updated_at       = now();

  if v_streak >= 1 then perform public.grant_achievement(p_user, 'week_met'); end if;
  if v_streak >= 3 then perform public.grant_achievement(p_user, 'three_weeks'); end if;
end;
$$;

-- Grants an achievement once and adds its XP.
create or replace function public.grant_achievement(p_user uuid, p_key text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id  uuid;
  v_xp  integer;
  v_new uuid;
begin
  select id, xp_reward into v_id, v_xp from public.achievements where key = p_key;
  if v_id is null then
    return false;
  end if;

  insert into public.user_achievements (user_id, achievement_id)
  values (p_user, v_id)
  on conflict (user_id, achievement_id) do nothing
  returning id into v_new;

  if v_new is not null and v_xp > 0 then
    update public.profiles set total_xp = total_xp + v_xp where id = p_user;
  end if;

  return v_new is not null;
end;
$$;

-- Mastery label from evidence.
create or replace function public.mastery_from(p_score numeric, p_evidence integer)
returns text
language sql
immutable
as $$
  select case
    when p_evidence = 0 then 'introduced'
    when p_score >= 85 and p_evidence >= 3 then 'confident'
    when p_score >= 60 then 'developing'
    else 'practising'
  end;
$$;

-- Lets the learner update their weekly commitment and keeps streaks in sync.
create or replace function public.set_weekly_target(p_target integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if p_target not between 3 and 5 then
    raise exception 'Weekly target must be 3, 4 or 5';
  end if;
  update public.profiles set weekly_target = p_target where id = auth.uid();
  update public.user_streaks
     set weekly_target = p_target,
         current_streak = public.compute_week_streak(auth.uid()),
         updated_at = now()
   where user_id = auth.uid();
end;
$$;

revoke execute on function public.award_activity(uuid, integer, integer) from public, anon, authenticated;
revoke execute on function public.grant_achievement(uuid, text) from public, anon, authenticated;
revoke execute on function public.compute_week_streak(uuid) from public, anon, authenticated;
revoke execute on function public.learner_today(uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
