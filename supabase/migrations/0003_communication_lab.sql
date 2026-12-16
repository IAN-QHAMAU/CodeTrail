-- CodeTrail: Communication Lab

create table public.communication_tracks (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  letter      char(1) not null unique,
  title       text not null,
  description text not null,
  skill       text not null check (skill ~ '^[a-z_]+$'),   -- skill map key, e.g. comm_writing
  order_index smallint not null unique,
  published   boolean not null default false
);

create table public.communication_lessons (
  id                  uuid primary key default gen_random_uuid(),
  track_id            uuid not null references public.communication_tracks (id) on delete cascade,
  slug                text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title               text not null,
  summary             text not null,
  content             jsonb not null default '{}'::jsonb,   -- { intro, key_points[], framework{name,steps[]}, before, after, why }
  exercise_type       text not null check (exercise_type in (
                        'writing', 'rewrite', 'speaking', 'project_explanation', 'workplace_scenario',
                        'client_conversation', 'technical_explanation', 'interview', 'presentation')),
  prompt              text not null,
  scenario            text,
  audience            text,
  starter_text        text,                                  -- rewrite: the weak original
  assessment_criteria jsonb not null default '[]'::jsonb,   -- transparent automated checks
  self_review         jsonb not null default '[]'::jsonb,   -- checklist items
  model_answer        text not null,
  min_words           smallint,
  max_words           smallint,
  time_limit_seconds  smallint,
  estimated_minutes   smallint not null default 10,
  related_stage       smallint check (related_stage between 1 and 12),
  xp                  smallint not null default 25 check (xp between 0 and 200),
  order_index         smallint not null,
  published           boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (track_id, order_index)
);
create index communication_lessons_track_idx on public.communication_lessons (track_id, order_index);
create trigger communication_lessons_updated_at before update on public.communication_lessons
  for each row execute function public.set_updated_at();

create table public.communication_submissions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  lesson_id      uuid not null references public.communication_lessons (id) on delete cascade,
  response       text not null check (char_length(response) <= 8000),
  feedback       jsonb not null default '{}'::jsonb,
  self_review    jsonb not null default '{}'::jsonb,
  score          smallint not null check (score between 0 and 100),
  attempt_number integer not null check (attempt_number >= 1),
  submitted_at   timestamptz not null default now(),
  unique (user_id, lesson_id, attempt_number)
);
create index communication_submissions_user_idx on public.communication_submissions (user_id, submitted_at desc);

alter table public.communication_tracks      enable row level security;
alter table public.communication_lessons     enable row level security;
alter table public.communication_submissions enable row level security;

create policy "comm tracks: read published" on public.communication_tracks
  for select to authenticated using (published or public.is_admin());
create policy "comm lessons: read published" on public.communication_lessons
  for select to authenticated using (published or public.is_admin());
create policy "comm tracks: admin write" on public.communication_tracks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "comm lessons: admin write" on public.communication_lessons
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "comm submissions: read own" on public.communication_submissions
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- Saves an attempt with its structured feedback. XP is awarded once per lesson.
-- The score comes from the transparent rule checks plus the learner's self-review;
-- it is a practice signal, not a grade.
create or replace function public.submit_lab_response(
  p_lesson_id uuid, p_response text, p_feedback jsonb, p_score integer,
  p_self_review jsonb default '{}'::jsonb, p_minutes integer default 0)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user    uuid := auth.uid();
  v_lesson  public.communication_lessons%rowtype;
  v_skill   text;
  v_attempt integer;
  v_xp      integer := 0;
  v_badges  text[] := '{}';
  v_best    numeric;
  v_count   integer;
begin
  if v_user is null then raise exception 'Not signed in'; end if;
  select * into v_lesson from public.communication_lessons where id = p_lesson_id and published;
  if not found then raise exception 'Activity not found'; end if;
  if char_length(btrim(coalesce(p_response, ''))) = 0 then raise exception 'Write or note your response first'; end if;

  select skill into v_skill from public.communication_tracks where id = v_lesson.track_id;

  select coalesce(max(attempt_number), 0) + 1 into v_attempt
  from public.communication_submissions where user_id = v_user and lesson_id = p_lesson_id;

  insert into public.communication_submissions (user_id, lesson_id, response, feedback, self_review, score, attempt_number)
  values (v_user, p_lesson_id, p_response, coalesce(p_feedback, '{}'::jsonb), coalesce(p_self_review, '{}'::jsonb),
          greatest(least(coalesce(p_score, 0), 100), 0), v_attempt);

  if v_attempt = 1 then
    v_xp := v_lesson.xp;
  elsif v_attempt <= 3 then
    v_xp := 5;  -- small reward for deliberate retries
  end if;
  if v_xp > 0 then
    perform public.award_activity(v_user, v_xp, greatest(least(coalesce(p_minutes, 0), 120), 0));
  end if;

  -- Skill: average of best score per lesson in this track.
  select avg(best), count(*) into v_best, v_count from (
    select max(s.score) as best
    from public.communication_submissions s
    join public.communication_lessons l on l.id = s.lesson_id
    where s.user_id = v_user and l.track_id = v_lesson.track_id
    group by s.lesson_id
  ) t;

  insert into public.user_skill_progress (user_id, skill_name, mastery_level, assessment_score, evidence_count, updated_at)
  values (v_user, v_skill, public.mastery_from(v_best, v_count), round(v_best, 2), v_count, now())
  on conflict (user_id, skill_name) do update
    set mastery_level = excluded.mastery_level,
        assessment_score = excluded.assessment_score,
        evidence_count = excluded.evidence_count,
        updated_at = now();

  select count(distinct lesson_id) into v_count from public.communication_submissions where user_id = v_user;
  if v_count >= 1 and public.grant_achievement(v_user, 'first_lab') then v_badges := array_append(v_badges, 'first_lab'); end if;
  if v_count >= 5 and public.grant_achievement(v_user, 'five_labs') then v_badges := array_append(v_badges, 'five_labs'); end if;
  if v_attempt >= 2 and public.grant_achievement(v_user, 'lab_retry') then v_badges := array_append(v_badges, 'lab_retry'); end if;

  return jsonb_build_object('attempt', v_attempt, 'xp_awarded', v_xp, 'achievements', to_jsonb(v_badges));
end;
$$;
