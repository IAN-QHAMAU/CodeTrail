-- CodeTrail: Tech Pulse, Trail Notes and links between modules.

create table public.tech_sources (
  id           uuid primary key default gen_random_uuid(),
  name         text not null unique,
  homepage_url text not null check (homepage_url ~* '^https://'),
  feed_url     text check (feed_url ~* '^https://'),
  source_type  text not null check (source_type in ('official', 'engineering_blog', 'publication', 'research', 'african_tech', 'security')),
  category     text not null,
  region       text not null default 'global',
  active       boolean not null default true,
  last_fetched_at timestamptz,
  last_error   text,          -- set when the feed fails, so admins can fix or retire it
  created_at   timestamptz not null default now()
);

-- Raw candidates from feeds. Only what the feed states; never shown to learners.
create table public.tech_feed_items (
  id           uuid primary key default gen_random_uuid(),
  source_id    uuid not null references public.tech_sources (id) on delete cascade,
  title        text not null,
  url          text not null unique check (url ~* '^https?://'),
  published_at timestamptz,
  retrieved_at timestamptz not null default now(),
  status       text not null default 'new' check (status in ('new', 'drafted', 'dismissed'))
);
create index tech_feed_items_status_idx on public.tech_feed_items (status, published_at desc);

create table public.tech_articles (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title             text not null,
  summary           text not null,
  section           text not null check (section in ('two_minutes', 'radar', 'beyond', 'big_idea')),
  category          text not null check (category in (
                      'ai', 'web', 'languages', 'dev_tools', 'security', 'cloud', 'data',
                      'mobile_pwa', 'startups', 'african_tech', 'open_source', 'emerging')),
  content_type      text not null check (content_type in ('explainer', 'release', 'advisory', 'analysis', 'evergreen')),
  confirmation      text not null default 'confirmed' check (confirmation in ('confirmed', 'opinion', 'prediction', 'rumour', 'evergreen')),
  -- Tech in 2 Minutes structure
  what_happened     text,
  what_is_it        text,
  why_it_matters    text,
  who_is_affected   text,
  beginner_takeaway text,
  -- Body in two layers (simple markdown)
  content           text not null default '',   -- beginner layer
  deeper_content    text,                        -- deeper layer
  diagram           jsonb,                       -- optional labelled flow: { "steps": [{ "label": "...", "note": "..." }] }
  source_name       text,
  source_url        text check (source_url ~* '^https?://'),
  published_at      timestamptz,                 -- when the source published it
  retrieved_at      timestamptz,                 -- when we retrieved it
  reading_minutes   smallint not null default 3 check (reading_minutes between 1 and 30),
  tags              text[] not null default '{}',
  min_stage         smallint not null default 1,
  related_skills    text[] not null default '{}',
  reflection_question text,
  exploration_task  text,
  further_reading   jsonb not null default '[]'::jsonb,  -- [{ "title": "...", "url": "..." }]
  status            text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  feed_item_id      uuid references public.tech_feed_items (id) on delete set null,
  created_by        uuid references auth.users (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  -- Time-sensitive articles must carry their source and dates before publishing.
  constraint tech_articles_sourced check (
    status <> 'published' or section = 'big_idea'
    or (source_name is not null and source_url is not null and published_at is not null and retrieved_at is not null)
  ),
  constraint tech_articles_evergreen check (
    (section = 'big_idea') = (confirmation = 'evergreen')
  )
);
create index tech_articles_feed_idx on public.tech_articles (status, section, published_at desc);
create index tech_articles_category_idx on public.tech_articles (category);
create trigger tech_articles_updated_at before update on public.tech_articles
  for each row execute function public.set_updated_at();

create table public.tech_article_quizzes (
  id             uuid primary key default gen_random_uuid(),
  article_id     uuid not null references public.tech_articles (id) on delete cascade,
  question_order smallint not null,
  question       text not null,
  options        jsonb not null,   -- [{ "id": "a", "text": "..." }]
  correct_option text not null,
  explanation    text not null,
  unique (article_id, question_order)
);

create table public.user_saved_articles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  article_id uuid not null references public.tech_articles (id) on delete cascade,
  saved_at   timestamptz not null default now(),
  unique (user_id, article_id)
);

create table public.user_article_reads (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  article_id uuid not null references public.tech_articles (id) on delete cascade,
  read_at    timestamptz not null default now(),
  unique (user_id, article_id)
);

create table public.tech_quiz_attempts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  article_id   uuid not null references public.tech_articles (id) on delete cascade,
  score        smallint not null check (score >= 0),
  total        smallint not null check (total > 0),
  answers      jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);
create index tech_quiz_attempts_user_idx on public.tech_quiz_attempts (user_id, article_id);

create table public.user_topic_preferences (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  topic      text not null check (topic in (
               'ai', 'web', 'languages', 'dev_tools', 'security', 'cloud', 'data',
               'mobile_pwa', 'startups', 'african_tech', 'open_source', 'emerging')),
  created_at timestamptz not null default now(),
  unique (user_id, topic)
);

create table public.tech_facts (
  id          uuid primary key default gen_random_uuid(),
  fact        text not null check (char_length(fact) <= 280),
  source_name text not null,
  source_url  text not null check (source_url ~* '^https?://'),
  min_stage   smallint not null default 1,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.user_seen_facts (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  fact_id uuid not null references public.tech_facts (id) on delete cascade,
  seen_at timestamptz not null default now(),
  unique (user_id, fact_id)
);

-- Contextual links from the Code Trail into Communication Lab and Tech Pulse.
create table public.curriculum_links (
  id               uuid primary key default gen_random_uuid(),
  from_lesson_id   uuid references public.lessons (id) on delete cascade,
  from_project_id  uuid references public.projects (id) on delete cascade,
  from_stage       smallint,
  to_lab_lesson_id uuid references public.communication_lessons (id) on delete cascade,
  to_article_id    uuid references public.tech_articles (id) on delete cascade,
  message          text not null check (char_length(message) <= 200),
  constraint curriculum_links_one_from check (num_nonnulls(from_lesson_id, from_project_id, from_stage) = 1),
  constraint curriculum_links_one_to   check (num_nonnulls(to_lab_lesson_id, to_article_id) = 1)
);
create index curriculum_links_lesson_idx on public.curriculum_links (from_lesson_id);
create index curriculum_links_project_idx on public.curriculum_links (from_project_id);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.tech_sources           enable row level security;
alter table public.tech_feed_items        enable row level security;
alter table public.tech_articles          enable row level security;
alter table public.tech_article_quizzes   enable row level security;
alter table public.user_saved_articles    enable row level security;
alter table public.user_article_reads     enable row level security;
alter table public.tech_quiz_attempts     enable row level security;
alter table public.user_topic_preferences enable row level security;
alter table public.tech_facts             enable row level security;
alter table public.user_seen_facts        enable row level security;
alter table public.curriculum_links       enable row level security;

create policy "sources: read" on public.tech_sources for select to authenticated using (true);
create policy "sources: admin write" on public.tech_sources for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "feed items: admin only" on public.tech_feed_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "articles: read published" on public.tech_articles
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "articles: admin write" on public.tech_articles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "quizzes: read published" on public.tech_article_quizzes
  for select to authenticated using (
    public.is_admin() or exists (select 1 from public.tech_articles a where a.id = article_id and a.status = 'published')
  );
create policy "quizzes: admin write" on public.tech_article_quizzes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "saved: own" on public.user_saved_articles
  for select to authenticated using (user_id = auth.uid());
create policy "saved: insert own" on public.user_saved_articles
  for insert to authenticated with check (user_id = auth.uid());
create policy "saved: delete own" on public.user_saved_articles
  for delete to authenticated using (user_id = auth.uid());

create policy "reads: read own" on public.user_article_reads
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "quiz attempts: read own" on public.tech_quiz_attempts
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "topics: read own" on public.user_topic_preferences
  for select to authenticated using (user_id = auth.uid());
create policy "topics: insert own" on public.user_topic_preferences
  for insert to authenticated with check (user_id = auth.uid());
create policy "topics: delete own" on public.user_topic_preferences
  for delete to authenticated using (user_id = auth.uid());

create policy "facts: read published" on public.tech_facts
  for select to authenticated using (published or public.is_admin());
create policy "facts: admin write" on public.tech_facts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "seen facts: read own" on public.user_seen_facts
  for select to authenticated using (user_id = auth.uid());
create policy "seen facts: insert own" on public.user_seen_facts
  for insert to authenticated with check (user_id = auth.uid());

create policy "links: read" on public.curriculum_links for select to authenticated using (true);
create policy "links: admin write" on public.curriculum_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

create or replace function public.record_article_read(p_article_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_new  uuid;
  v_xp   integer := 0;
  v_mins integer;
begin
  if v_user is null then raise exception 'Not signed in'; end if;
  select reading_minutes into v_mins from public.tech_articles where id = p_article_id and status = 'published';
  if not found then raise exception 'Article not found'; end if;

  insert into public.user_article_reads (user_id, article_id) values (v_user, p_article_id)
  on conflict (user_id, article_id) do nothing
  returning id into v_new;

  if v_new is not null then
    v_xp := 5;
    perform public.award_activity(v_user, v_xp, v_mins);
    if (select count(*) from public.user_article_reads where user_id = v_user) >= 5 then
      perform public.grant_achievement(v_user, 'five_reads');
    end if;
  end if;
  return jsonb_build_object('xp_awarded', v_xp, 'first_read', v_new is not null);
end;
$$;

-- Scores a quiz on the server. XP only for the first attempt.
create or replace function public.submit_article_quiz(p_article_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user    uuid := auth.uid();
  v_total   integer;
  v_score   integer;
  v_first   boolean;
  v_xp      integer := 0;
  v_results jsonb;
begin
  if v_user is null then raise exception 'Not signed in'; end if;
  if not exists (select 1 from public.tech_articles where id = p_article_id and status = 'published') then
    raise exception 'Article not found';
  end if;

  select count(*),
         count(*) filter (where p_answers ->> q.id::text = q.correct_option),
         jsonb_object_agg(q.id::text, jsonb_build_object(
           'correct', p_answers ->> q.id::text = q.correct_option,
           'correct_option', q.correct_option,
           'explanation', q.explanation))
    into v_total, v_score, v_results
  from public.tech_article_quizzes q where q.article_id = p_article_id;

  if v_total = 0 then raise exception 'This article has no quiz'; end if;

  v_first := not exists (select 1 from public.tech_quiz_attempts where user_id = v_user and article_id = p_article_id);

  insert into public.tech_quiz_attempts (user_id, article_id, score, total, answers)
  values (v_user, p_article_id, v_score, v_total, coalesce(p_answers, '{}'::jsonb));

  if v_first then
    v_xp := 5 + 5 * v_score;
    perform public.award_activity(v_user, v_xp, 0);
    perform public.grant_achievement(v_user, 'first_quiz');
  end if;

  return jsonb_build_object('score', v_score, 'total', v_total, 'xp_awarded', v_xp, 'results', v_results);
end;
$$;
