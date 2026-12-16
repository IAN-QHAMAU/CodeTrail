-- CodeTrail: Code Trail curriculum, exercises, projects and learner progress.

-- ---------------------------------------------------------------------------
-- Curriculum
-- ---------------------------------------------------------------------------

create table public.learning_stages (
  id                  uuid primary key default gen_random_uuid(),
  stage_number        smallint not null unique check (stage_number between 1 and 12),
  slug                text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title               text not null,
  subtitle            text,
  description         text not null,
  estimated_weeks     smallint not null default 4,
  learning_objectives text[] not null default '{}',
  completion_requirements text[] not null default '{}',
  published           boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table public.modules (
  id           uuid primary key default gen_random_uuid(),
  stage_id     uuid not null references public.learning_stages (id) on delete cascade,
  title        text not null,
  description  text,
  module_order smallint not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (stage_id, module_order)
);
create index modules_stage_idx on public.modules (stage_id, module_order);

create table public.lessons (
  id                uuid primary key default gen_random_uuid(),
  module_id         uuid not null references public.modules (id) on delete cascade,
  slug              text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title             text not null,
  description       text,
  lesson_order      smallint not null,
  estimated_minutes smallint not null default 10 check (estimated_minutes between 1 and 60),
  difficulty        text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  skill             text not null check (skill ~ '^[a-z_]+$'),
  companion         text not null default 'sprout' check (companion in ('sprout', 'pixel', 'byte')),
  published         boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (module_id, lesson_order)
);
create index lessons_module_idx on public.lessons (module_id, lesson_order);

create table public.lesson_blocks (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null references public.lessons (id) on delete cascade,
  block_order smallint not null,
  block_type  text not null check (block_type in ('explanation', 'illustration', 'code_example', 'callout', 'exercise', 'summary')),
  content     jsonb not null default '{}'::jsonb,
  unique (lesson_id, block_order)
);
create index lesson_blocks_lesson_idx on public.lesson_blocks (lesson_id, block_order);

create table public.exercises (
  id             uuid primary key default gen_random_uuid(),
  lesson_id      uuid not null references public.lessons (id) on delete cascade,
  exercise_order smallint not null,
  exercise_type  text not null check (exercise_type in ('multiple_choice', 'predict_output', 'fill_in_code', 'code', 'debug')),
  instructions   text not null,
  starter_code   text,
  language       text check (language in ('html', 'css', 'javascript', 'web')),
  options        jsonb,          -- multiple choice / predict output: [{ "id": "a", "text": "..." }]
  checks         jsonb,          -- code / debug: checks run in the sandboxed preview
  hints          text[] not null default '{}',
  xp             smallint not null default 10 check (xp between 0 and 100),
  unique (lesson_id, exercise_order)
);
create index exercises_lesson_idx on public.exercises (lesson_id, exercise_order);

-- Answers and solutions are never readable from the browser.
create table public.exercise_answers (
  exercise_id     uuid primary key references public.exercises (id) on delete cascade,
  expected_answer jsonb,          -- multiple choice: "b"; predict: ["4"]; fill: [["h1"],["p"]]
  option_feedback jsonb,          -- { "a": "Why a is not right..." }
  explanation     text not null,  -- why the right answer is right
  solution        text            -- full solution, revealed after an attempt
);

create table public.projects (
  id              uuid primary key default gen_random_uuid(),
  stage_id        uuid not null references public.learning_stages (id) on delete cascade,
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title           text not null,
  description     text not null,
  objectives      text[] not null default '{}',
  requirements    text[] not null default '{}',
  milestones      text[] not null default '{}',
  hints           text[] not null default '{}',
  skills          text[] not null default '{}',
  difficulty      text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  estimated_hours smallint not null default 4,
  project_order   smallint not null,
  is_final        boolean not null default false,
  published       boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (stage_id, project_order)
);

create trigger learning_stages_updated_at before update on public.learning_stages for each row execute function public.set_updated_at();
create trigger modules_updated_at before update on public.modules for each row execute function public.set_updated_at();
create trigger lessons_updated_at before update on public.lessons for each row execute function public.set_updated_at();
create trigger projects_updated_at before update on public.projects for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Learner progress
-- ---------------------------------------------------------------------------

create table public.user_lesson_progress (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  lesson_id     uuid not null references public.lessons (id) on delete cascade,
  status        text not null default 'started' check (status in ('started', 'completed')),
  mastery_level text not null default 'introduced'
                check (mastery_level in ('introduced', 'practising', 'developing', 'confident')),
  attempts      integer not null default 0 check (attempts >= 0),
  revisions_passed integer not null default 0 check (revisions_passed >= 0),
  started_at    timestamptz not null default now(),
  completed_at  timestamptz,
  updated_at    timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index user_lesson_progress_user_idx on public.user_lesson_progress (user_id, updated_at desc);

create table public.user_exercise_attempts (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  exercise_id    uuid not null references public.exercises (id) on delete cascade,
  answer         jsonb,
  is_correct     boolean not null,
  attempt_number integer not null check (attempt_number >= 1),
  created_at     timestamptz not null default now(),
  unique (user_id, exercise_id, attempt_number)
);
create index user_exercise_attempts_user_idx on public.user_exercise_attempts (user_id, exercise_id);

create table public.user_project_submissions (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  project_id        uuid not null references public.projects (id) on delete cascade,
  project_url       text check (project_url ~* '^https?://' and char_length(project_url) <= 500),
  repo_url          text check (repo_url ~* '^https?://' and char_length(repo_url) <= 500),
  description       text check (char_length(description) <= 2000),
  reflection        text check (char_length(reflection) <= 3000),
  checklist         jsonb not null default '[]'::jsonb,
  completion_status text not null default 'planning' check (completion_status in ('planning', 'building', 'submitted')),
  submitted_at      timestamptz,
  updated_at        timestamptz not null default now(),
  unique (user_id, project_id)
);

create table public.user_revision_queue (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  lesson_id     uuid not null references public.lessons (id) on delete cascade,
  due_on        date not null,
  interval_days smallint not null default 1,
  unique (user_id, lesson_id)
);
create index user_revision_queue_due_idx on public.user_revision_queue (user_id, due_on);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.learning_stages          enable row level security;
alter table public.modules                  enable row level security;
alter table public.lessons                  enable row level security;
alter table public.lesson_blocks            enable row level security;
alter table public.exercises                enable row level security;
alter table public.exercise_answers         enable row level security;
alter table public.projects                 enable row level security;
alter table public.user_lesson_progress     enable row level security;
alter table public.user_exercise_attempts   enable row level security;
alter table public.user_project_submissions enable row level security;
alter table public.user_revision_queue      enable row level security;

-- Stage and project outlines are public so the landing page can show the curriculum.
create policy "stages: read published" on public.learning_stages
  for select to anon, authenticated using (published or public.is_admin());
create policy "projects: read published" on public.projects
  for select to anon, authenticated using (published or public.is_admin());

create policy "modules: read" on public.modules
  for select to authenticated using (
    public.is_admin() or exists (select 1 from public.learning_stages s where s.id = stage_id and s.published)
  );
create policy "lessons: read published" on public.lessons
  for select to authenticated using (published or public.is_admin());
create policy "blocks: read published lesson" on public.lesson_blocks
  for select to authenticated using (
    public.is_admin() or exists (select 1 from public.lessons l where l.id = lesson_id and l.published)
  );
create policy "exercises: read published lesson" on public.exercises
  for select to authenticated using (
    public.is_admin() or exists (select 1 from public.lessons l where l.id = lesson_id and l.published)
  );

-- Admin write access to curriculum.
create policy "stages: admin write"    on public.learning_stages  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "modules: admin write"   on public.modules          for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "lessons: admin write"   on public.lessons          for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "blocks: admin write"    on public.lesson_blocks    for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "exercises: admin write" on public.exercises        for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "answers: admin only"    on public.exercise_answers for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "projects: admin write"  on public.projects         for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Learner data: read own (admins can review). Writes go through functions below.
create policy "lesson progress: read own" on public.user_lesson_progress
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "exercise attempts: read own" on public.user_exercise_attempts
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "revision: read own" on public.user_revision_queue
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "submissions: read own" on public.user_project_submissions
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "submissions: insert own" on public.user_project_submissions
  for insert to authenticated with check (user_id = auth.uid());
create policy "submissions: update own" on public.user_project_submissions
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

create or replace function public.normalise_answer(p text)
returns text
language sql
immutable
as $$
  select lower(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g'));
$$;

-- Recomputes one skill from first-try exercise accuracy and completed projects.
create or replace function public.refresh_code_skill(p_user uuid, p_skill text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total    integer;
  v_correct  integer;
  v_projects integer;
  v_score    numeric;
  v_evidence integer;
begin
  select count(*), count(*) filter (where a.is_correct)
    into v_total, v_correct
  from public.user_exercise_attempts a
  join public.exercises e on e.id = a.exercise_id
  join public.lessons l on l.id = e.lesson_id
  where a.user_id = p_user and a.attempt_number = 1 and l.skill = p_skill;

  select count(*) into v_projects
  from public.user_project_submissions s
  join public.projects p on p.id = s.project_id
  where s.user_id = p_user and s.completion_status = 'submitted' and p_skill = any (p.skills);

  v_evidence := v_total + v_projects * 3;
  if v_evidence = 0 then
    return;
  end if;
  -- A submitted project counts as three fully correct pieces of evidence.
  v_score := round(100.0 * (v_correct + v_projects * 3) / v_evidence, 2);

  insert into public.user_skill_progress (user_id, skill_name, mastery_level, assessment_score, evidence_count, updated_at)
  values (p_user, p_skill, public.mastery_from(v_score, v_evidence), v_score, v_evidence, now())
  on conflict (user_id, skill_name) do update
    set mastery_level = excluded.mastery_level,
        assessment_score = excluded.assessment_score,
        evidence_count = excluded.evidence_count,
        updated_at = now();
end;
$$;

-- Lesson mastery: completion is not mastery.
--   practising: completed, under 60% first-try accuracy
--   developing: 60% or more
--   confident:  85% or more AND at least one spaced revision passed
create or replace function public.refresh_lesson_mastery(p_user uuid, p_lesson uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total     integer;
  v_correct   integer;
  v_status    text;
  v_revisions integer;
  v_score     numeric;
  v_level     text;
begin
  select status, revisions_passed into v_status, v_revisions
  from public.user_lesson_progress where user_id = p_user and lesson_id = p_lesson;

  select count(*), count(*) filter (where a.is_correct)
    into v_total, v_correct
  from public.user_exercise_attempts a
  join public.exercises e on e.id = a.exercise_id
  where a.user_id = p_user and e.lesson_id = p_lesson and a.attempt_number = 1;

  v_score := case when v_total = 0 then 100 else 100.0 * v_correct / v_total end;

  v_level := case
    when v_status is distinct from 'completed' then 'introduced'
    when v_score >= 85 and coalesce(v_revisions, 0) >= 1 then 'confident'
    when v_score >= 60 then 'developing'
    else 'practising'
  end;

  update public.user_lesson_progress
     set mastery_level = v_level, updated_at = now()
   where user_id = p_user and lesson_id = p_lesson;

  return v_level;
end;
$$;

-- Marks a lesson as started (used for "continue learning").
create or replace function public.start_lesson(p_lesson_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if not exists (select 1 from public.lessons where id = p_lesson_id and published) then
    raise exception 'Lesson not found';
  end if;
  insert into public.user_lesson_progress (user_id, lesson_id)
  values (auth.uid(), p_lesson_id)
  on conflict (user_id, lesson_id) do update set updated_at = now();
end;
$$;

-- Checks an answer on the server and returns feedback.
-- For code and debug exercises the checks run in the sandboxed preview and
-- p_client_passed carries the result (low stakes, no answer is exposed).
create or replace function public.submit_exercise(p_exercise_id uuid, p_answer jsonb, p_client_passed boolean default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user      uuid := auth.uid();
  v_ex        public.exercises%rowtype;
  v_ans       public.exercise_answers%rowtype;
  v_skill     text;
  v_correct   boolean := false;
  v_attempt   integer;
  v_prev_ok   boolean;
  v_xp        integer := 0;
  v_feedback  text;
  v_given     text;
  v_blank     jsonb;
  i           integer;
begin
  if v_user is null then raise exception 'Not signed in'; end if;

  select * into v_ex from public.exercises where id = p_exercise_id;
  if not found or not exists (select 1 from public.lessons l where l.id = v_ex.lesson_id and l.published) then
    raise exception 'Exercise not found';
  end if;
  select * into v_ans from public.exercise_answers where exercise_id = p_exercise_id;
  select skill into v_skill from public.lessons where id = v_ex.lesson_id;

  if v_ex.exercise_type in ('code', 'debug') then
    v_correct := coalesce(p_client_passed, false);

  elsif v_ex.exercise_type = 'multiple_choice' then
    v_given := p_answer #>> '{}';
    v_correct := v_given = (v_ans.expected_answer #>> '{}');
    v_feedback := v_ans.option_feedback ->> v_given;

  elsif v_ex.exercise_type = 'predict_output' then
    v_given := public.normalise_answer(p_answer #>> '{}');
    if jsonb_typeof(v_ans.expected_answer) = 'array' then
      v_correct := exists (
        select 1 from jsonb_array_elements_text(v_ans.expected_answer) x
        where public.normalise_answer(x) = v_given
      );
    else
      v_correct := v_given = public.normalise_answer(v_ans.expected_answer #>> '{}');
    end if;
    if not v_correct then
      -- Feedback for common wrong answers, keyed by the normalised answer.
      v_feedback := v_ans.option_feedback ->> v_given;
    end if;

  elsif v_ex.exercise_type = 'fill_in_code' then
    v_correct := jsonb_typeof(p_answer) = 'array'
             and jsonb_array_length(p_answer) = jsonb_array_length(v_ans.expected_answer);
    if v_correct then
      for i in 0 .. jsonb_array_length(v_ans.expected_answer) - 1 loop
        v_blank := v_ans.expected_answer -> i;
        if not exists (
          select 1 from jsonb_array_elements_text(v_blank) x
          where public.normalise_answer(x) = public.normalise_answer(p_answer ->> i)
        ) then
          v_correct := false;
          exit;
        end if;
      end loop;
    end if;
  end if;

  select coalesce(max(attempt_number), 0) + 1,
         coalesce(bool_or(is_correct), false)
    into v_attempt, v_prev_ok
  from public.user_exercise_attempts
  where user_id = v_user and exercise_id = p_exercise_id;

  insert into public.user_exercise_attempts (user_id, exercise_id, answer, is_correct, attempt_number)
  values (v_user, p_exercise_id, p_answer, v_correct, v_attempt);

  insert into public.user_lesson_progress (user_id, lesson_id, attempts)
  values (v_user, v_ex.lesson_id, 1)
  on conflict (user_id, lesson_id) do update
    set attempts = public.user_lesson_progress.attempts + 1, updated_at = now();

  if v_correct and not v_prev_ok then
    v_xp := v_ex.xp;
    perform public.award_activity(v_user, v_xp, 0);
  end if;

  perform public.refresh_code_skill(v_user, v_skill);

  return jsonb_build_object(
    'correct', v_correct,
    'attempt', v_attempt,
    'xp_awarded', v_xp,
    'feedback', v_feedback,
    'explanation', case when v_correct or v_attempt >= 2 then v_ans.explanation end,
    'solution', case when v_correct or v_attempt >= 2 then v_ans.solution end
  );
end;
$$;

-- Completes a lesson, awards XP once, updates mastery and schedules spaced revision.
create or replace function public.complete_lesson(p_lesson_id uuid, p_minutes integer default 0)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user       uuid := auth.uid();
  v_lesson     public.lessons%rowtype;
  v_was_done   boolean;
  v_xp         integer := 0;
  v_queue      public.user_revision_queue%rowtype;
  v_today      date;
  v_next       integer;
  v_level      text;
  v_revision   boolean := false;
  v_new_badges text[] := '{}';
  v_count      integer;
begin
  if v_user is null then raise exception 'Not signed in'; end if;
  select * into v_lesson from public.lessons where id = p_lesson_id and published;
  if not found then raise exception 'Lesson not found'; end if;

  v_today := public.learner_today(v_user);

  select status = 'completed' into v_was_done
  from public.user_lesson_progress where user_id = v_user and lesson_id = p_lesson_id;

  insert into public.user_lesson_progress (user_id, lesson_id, status, completed_at)
  values (v_user, p_lesson_id, 'completed', now())
  on conflict (user_id, lesson_id) do update
    set status = 'completed',
        completed_at = coalesce(public.user_lesson_progress.completed_at, now()),
        updated_at = now();

  if not coalesce(v_was_done, false) then
    v_xp := 20;
    insert into public.user_revision_queue (user_id, lesson_id, due_on, interval_days)
    values (v_user, p_lesson_id, v_today + 1, 1)
    on conflict (user_id, lesson_id) do nothing;
  else
    -- A revisit on or after the due date counts as a passed revision.
    select * into v_queue from public.user_revision_queue
    where user_id = v_user and lesson_id = p_lesson_id;
    if found and v_queue.due_on <= v_today then
      v_revision := true;
      v_xp := 10;
      update public.user_lesson_progress
         set revisions_passed = revisions_passed + 1
       where user_id = v_user and lesson_id = p_lesson_id;
      v_next := case v_queue.interval_days when 1 then 3 when 3 then 7 when 7 then 21 else null end;
      if v_next is null then
        delete from public.user_revision_queue where id = v_queue.id;
      else
        update public.user_revision_queue
           set interval_days = v_next, due_on = v_today + v_next
         where id = v_queue.id;
      end if;
    end if;
  end if;

  if v_xp > 0 then
    perform public.award_activity(v_user, v_xp, greatest(least(coalesce(p_minutes, 0), 120), 0));
  end if;

  v_level := public.refresh_lesson_mastery(v_user, p_lesson_id);

  select count(*) into v_count from public.user_lesson_progress where user_id = v_user and status = 'completed';
  if v_count >= 1 and public.grant_achievement(v_user, 'first_lesson') then v_new_badges := array_append(v_new_badges, 'first_lesson'); end if;
  if v_count >= 10 and public.grant_achievement(v_user, 'ten_lessons') then v_new_badges := array_append(v_new_badges, 'ten_lessons'); end if;
  if v_revision and public.grant_achievement(v_user, 'first_revision') then v_new_badges := array_append(v_new_badges, 'first_revision'); end if;

  return jsonb_build_object(
    'xp_awarded', v_xp,
    'mastery', v_level,
    'revision', v_revision,
    'achievements', to_jsonb(v_new_badges)
  );
end;
$$;

-- Submits a project; XP once, on first submission.
create or replace function public.submit_project(p_project_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user   uuid := auth.uid();
  v_sub    public.user_project_submissions%rowtype;
  v_skill  text;
  v_xp     integer := 0;
  v_badges text[] := '{}';
begin
  if v_user is null then raise exception 'Not signed in'; end if;
  select * into v_sub from public.user_project_submissions where user_id = v_user and project_id = p_project_id;
  if not found then raise exception 'Save your project details first'; end if;
  if v_sub.project_url is null and v_sub.repo_url is null then
    raise exception 'Add a project link or repository link before submitting';
  end if;
  if coalesce(char_length(btrim(v_sub.reflection)), 0) < 40 then
    raise exception 'Write a short reflection (at least a couple of sentences) before submitting';
  end if;

  if v_sub.completion_status <> 'submitted' then
    update public.user_project_submissions
       set completion_status = 'submitted', submitted_at = now(), updated_at = now()
     where id = v_sub.id;
    v_xp := 100;
    perform public.award_activity(v_user, v_xp, 0);
    if public.grant_achievement(v_user, 'first_project') then v_badges := array_append(v_badges, 'first_project'); end if;
    if (select is_final from public.projects where id = p_project_id)
       and public.grant_achievement(v_user, 'final_project') then v_badges := array_append(v_badges, 'final_project'); end if;
  end if;

  for v_skill in select unnest(skills) from public.projects where id = p_project_id loop
    perform public.refresh_code_skill(v_user, v_skill);
  end loop;

  return jsonb_build_object('xp_awarded', v_xp, 'achievements', to_jsonb(v_badges));
end;
$$;

-- Learners may not mark a project submitted directly; only submit_project can.
create or replace function public.guard_project_status()
returns trigger
language plpgsql
as $$
begin
  if current_user = 'authenticated' then
    if tg_op = 'INSERT' and new.completion_status = 'submitted' then
      new.completion_status := 'building';
      new.submitted_at := null;
    elsif tg_op = 'UPDATE' and new.completion_status = 'submitted' and old.completion_status <> 'submitted' then
      new.completion_status := old.completion_status;
      new.submitted_at := old.submitted_at;
    elsif tg_op = 'UPDATE' then
      new.submitted_at := old.submitted_at;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger user_project_submissions_guard
  before insert or update on public.user_project_submissions
  for each row execute function public.guard_project_status();

revoke execute on function public.refresh_code_skill(uuid, text) from public, anon, authenticated;
revoke execute on function public.refresh_lesson_mastery(uuid, uuid) from public, anon, authenticated;
