# CodeTrail

> **Don't just learn to code. Become someone who can build and explain what you built.**

CodeTrail is a mobile-first Progressive Web App that takes a complete beginner,
someone who has never written a line of code, on a six-month path to planning,
building and deploying real full-stack web applications. Along the way it
teaches them to communicate like a professional and to understand the
technology industry they are joining.

It is not a video course. It is a guided trail: small lessons, immediate
practice, real projects, and a few friendly companions who show up when they
are useful and stay quiet when they are not.

---

## Contents

1. [Who it is for](#1-who-it-is-for)
2. [Three abilities, one product](#2-three-abilities-one-product)
3. [Product principles](#3-product-principles)
4. [The six-month curriculum](#4-the-six-month-curriculum)
5. [Communication Lab](#5-communication-lab)
6. [Tech Pulse](#6-tech-pulse)
7. [How the three connect](#7-how-the-three-connect)
8. [The companions](#8-the-companions)
9. [Visual design system](#9-visual-design-system)
10. [Learning engine](#10-learning-engine)
11. [Trail Momentum](#11-trail-momentum)
12. [Navigation and app areas](#12-navigation-and-app-areas)
13. [Architecture](#13-architecture)
14. [Data model](#14-data-model)
15. [PWA and offline](#15-pwa-and-offline)
16. [Setting up Supabase](#16-setting-up-supabase)
17. [Running locally](#17-running-locally)
18. [Build phases](#18-build-phases)
19. [Working on this repo](#19-working-on-this-repo)

---

## 1. Who it is for

- People who have just finished high school.
- University beginners and career explorers.
- Anyone who wants to learn web and application development from zero.

**No programming experience is required.** If a lesson assumes something the
learner has not met yet, that is a bug in CodeTrail, not a gap in the learner.

The test every screen must pass:

> Someone who has never heard the word "HTML" opens CodeTrail, understands what
> to do, enjoys it, keeps going, and six months later shows another person an
> app they built, explains clearly how it works, and talks with confidence
> about where the industry is heading.

---

## 2. Three abilities, one product

| Ability | Where it lives | What it builds |
| --- | --- | --- |
| **Build technology** | **Learn** and **Build** (the Code Trail) | HTML through Next.js, Supabase and deployment, through lessons, exercises, a playground and real projects |
| **Communicate effectively** | **Communication Lab** | Speaking, writing, presenting and interviewing, through practice with structured feedback |
| **Understand the industry** | **Tech Pulse** | Curated, sourced explanations of what is happening in technology and why it matters |

The Code Trail is the spine. Communication Lab and Tech Pulse are separate
modules with their own pages, but they share the same account, profile and
progress system, and they appear inside the Code Trail only when the moment is
right (see [How the three connect](#7-how-the-three-connect)).

---

## 3. Product principles

1. **Learn something small.**
2. **Put it into practice immediately.**
3. **Understand why it works.**
4. **Apply it to something real.**
5. **Build independence gradually.**
6. **Say it out loud.** If you can explain it, you understand it.

Every feature must help the learner do at least one of these:

- learn something new;
- get better at applying what they know;
- build confidence through progress they can actually measure.

What we avoid: crowded dashboards, walls of text, animation for its own sake,
fake progress, fake AI feedback, made-up news, guilt-driven streaks, endless
feeds, and gamification that rewards opening the app rather than learning.

---

## 4. The six-month curriculum

Six months is a **guided pace, not a deadline.** Learners move at their own
speed and can revisit any completed stage.

| Stage | Month | Theme | Projects |
| --- | --- | --- | --- |
| 1. The Beginning | 1 | How the web works, HTML, CSS, Flexbox, Grid, responsive design, first JavaScript | Personal profile page · Responsive landing page · Simple portfolio |
| 2. Making Things Interactive | 2 | Variables, types, conditions, loops, functions, arrays, objects, DOM, events, form validation, debugging basics | Calculator · Quiz app · Task manager |
| 3. Thinking Like a Developer | 3 | ES6+, modules, array methods, JSON, HTTP, fetch, async/await, error handling, DevTools, Git and GitHub | Weather app · Movie discovery app · Data dashboard |
| 4. Modern Frontend | 4 | Components, JSX, props, state, hooks, forms, routing, TypeScript, reusable UI, accessibility | Product catalogue · Dynamic dashboard · Multi-page app |
| 5. Building the Backend | 5 | Frontend vs backend, SQL, PostgreSQL, Supabase, auth, CRUD, relationships, Row Level Security, storage, security basics | Auth app · Personal finance tracker · Full-stack app with persistent data |
| 6. From Developer to Builder | 6 | Next.js App Router, server/client components, PWAs, service workers, performance, SEO, Vercel, env vars, production debugging, responsible AI use, reading docs | **Final project:** plan, design, build and deploy an original full-stack PWA, then present it |

All curriculum lives in the database and is managed from the admin area. The
seed ships real lessons with real exercises, never lorem ipsum. Stages that are
not fully written yet show their objectives and projects with an honest
"lessons in progress" label rather than empty filler.

---

## 5. Communication Lab

A developer who can explain their work clearly gets helped faster, hired
sooner and trusted more. Communication Lab treats communication as a practical
skill that improves through deliberate practice, feedback and repetition.

### Tracks

| Track | Covers |
| --- | --- |
| **A. Everyday Communication** | Organising thoughts before speaking, expressing ideas clearly, active listening, asking meaningful questions, giving and receiving feedback, confidence in conversations, communicating respectfully |
| **B. Professional Writing** | Emails, workplace messages, concise explanations, professional introductions, meeting summaries, project documentation, requests and follow-ups, communicating delays |
| **C. Technical Communication** | Explaining concepts to beginners, explaining code and logic, code comments, README files, GitHub issues, commit messages, documenting APIs, explaining technical decisions |
| **D. Presentations and Speaking** | Structuring a talk, introducing yourself, presenting projects, explaining technical work, speaking in meetings, short presentations, answering unexpected questions |
| **E. Collaboration and Workplace Readiness** | Working in teams, professional etiquette, client communication, managing expectations, technical discussions, handling disagreement, receiving criticism, code reviews |
| **F. Interviews and Career Communication** | Introducing yourself, explaining your experience, discussing projects, behavioural questions, explaining technical challenges, asking interviewers good questions, networking and LinkedIn |

### Activity types

| Type | What the learner does |
| --- | --- |
| `writing` | Writes a message, email, README section or explanation |
| `rewrite` | Improves a weak example, then compares before and after |
| `speaking` | Answers a prompt aloud with a timer; optional on-device recording |
| `project_explanation` | Explains something they built in the Code Trail |
| `workplace_scenario` | Responds to a realistic team situation |
| `client_conversation` | Responds to a non-technical client |
| `technical_explanation` | Explains a technical idea to a specific audience |
| `interview` | Answers an interview question using a structure such as STAR |
| `presentation` | Plans and delivers a short talk from an outline |

### The feedback engine, honestly

Every activity is assessed against six criteria: **clarity, structure,
relevance, professional tone, completeness and audience awareness.**

Feedback comes from three clearly labelled sources:

1. **Automated checks.** Each lesson defines concrete, transparent checks for
   its criteria, for example "states what you expected and what happened",
   "under 120 words", "includes a clear request", "avoids filler openers".
   These check structure and required elements. They do not claim to
   understand meaning, and the UI says so.
2. **Self-review.** A short checklist the learner scores honestly, which
   matters most for speaking, where we do **not** claim to assess voice,
   accent or pronunciation.
3. **Optional AI feedback (not built yet).** If added later, it runs only when
   an AI key is configured on the server, is always labelled as AI feedback,
   is never shown as the only judgement, and is never used to grade voice.

The score is 80% automated checks and 20% self-review. The rules live with each
activity in the database and are re-run on the server when a response is
submitted. Spoken practice can be recorded in the browser; the recording stays
on the device, is never uploaded and is never scored.

Every piece of feedback shows:

- what they did well;
- what could improve;
- why it matters;
- a stronger example response;
- a button to try again, with a before-and-after comparison of attempts.

**Voice recording** uses the browser's MediaRecorder when the learner allows
microphone access. Recordings stay on the device for playback and reflection.
Nothing is uploaded.

### Ongoing, not one-off

Communication Lab is a track the learner returns to for all six months. The
Code Trail points into it at the right moments, so practice is always about
something real they just did.

---

## 6. Tech Pulse

A calm, curated technology publication for learners. Not a news aggregator and
not an endless feed.

### Sections

| Section | What it is |
| --- | --- |
| **Tech in 2 Minutes** | Short explainers of important developments: *What happened? What is it? Why does it matter? Who is affected? What should a beginner understand?* |
| **Developer Radar** | Framework and language releases, new tools, open-source releases, AI coding tools and security advisories, explained by their practical impact rather than as version lists |
| **Beyond the Code** | Technology businesses, industry shifts, African and Kenyan innovation, startups, careers and the economics of technology |
| **The Big Idea** | An evergreen library: how the internet works, what happens when a page loads, databases, cloud, APIs, authentication, AI models, cybersecurity, open source, how software companies make money |
| **Trail Notes** | Small, true, sourced facts shown occasionally as a dismissible card at natural pauses |

### Categories

Artificial Intelligence · Web Development · Programming Languages · Developer
Tools · Cybersecurity · Cloud Computing · Data and Analytics · Mobile and PWA ·
Startups and Entrepreneurship · African Tech and Innovation · Open Source ·
Emerging Technologies

### Content pipeline: no fabricated news

```
Trusted sources ──► Feed ingestion ──► Candidate items ──► Editor writes ──► Published
(official blogs,     (scheduled job,     (headline, link,     the explainer,     article with
 engineering blogs,   stores only what    source, published    sets status        dates and
 African tech press)  the feed says)      and retrieved dates) and confirmation   source shown
```

- **Sources** are a curated list of official blogs, engineering blogs,
  reputable publications, research institutions and African technology
  outlets, stored in the database.
- **Ingestion** reads their public feeds and stores only what the feed states:
  title, link, source, publication date and retrieval date. It never invents
  summaries, quotes or dates.
- **Nothing auto-publishes.** An editor (admin) turns a candidate into an
  article, writes the explanation and publishes it.
- **Every time-sensitive article stores** headline, summary, category, source
  name, original URL, publication date, retrieval date, tags and content type.
- **Confirmation status** is shown on every article: *Confirmed*, *Opinion*,
  *Prediction* or *Rumour*.
- **Publication date is prominent**, and articles older than a set window are
  labelled *Older update* so nothing stale looks current.

### Personalisation without a feed

- Learners follow the categories they care about.
- Each explainer has a **beginner layer** and a **deeper layer**. Learners in
  early stages see the beginner layer first; the deeper layer is one tap away.
- The home of Tech Pulse shows a **small, finite set** of items with reading
  time, and says "You're up to date" when you are.

### Knowledge retention

Selected articles end with an optional quick quiz, a reflection question, a
concept check, further reading or a small exploration task. Saved articles,
completed reads and quiz results are tracked.

---

## 7. How the three connect

Connections are suggestions at natural moments, never interruptions.

| When the learner... | CodeTrail suggests... |
| --- | --- |
| Completes their first HTML page | Communication Lab: *Explain what you built* in 60 seconds |
| Finishes their first project | Communication Lab: a short project presentation |
| Learns Git and GitHub | Communication Lab: write a README and three commit messages |
| Studies APIs | Tech Pulse: The Big Idea *How APIs connect applications*, plus related Developer Radar items |
| Starts React | Tech Pulse: beginner layer of relevant React updates |
| Builds a full-stack app | Communication Lab: explain your app's architecture to a non-developer |
| Approaches the final project | Communication Lab: mock interview and final presentation challenge |

These links are stored as data (`curriculum_links`), so editors can add more
without code changes.

---

## 8. The companions

Original characters with one coherent illustration style: simple geometric
shapes, a thick ink outline, flat palette fills, one highlight. Each has a clear
job and a small set of expressions. They appear where they help and nowhere
else.

| Companion | Role | Personality | Appears in |
| --- | --- | --- | --- |
| **Sprout** | Guide | Warm, patient, plain-spoken | Welcome, onboarding, dashboard, first lesson of a stage, return after a break |
| **Pixel** | Challenger | Curious, playful, a little cheeky | Practice, challenges, projects, milestone celebrations |
| **Byte** | Debugger | Calm, precise, never condescending | Hints, wrong answers, error recovery, difficult concepts |
| **Echo** | Communication coach | Encouraging, direct, a good listener | Communication Lab, demo and interview practice |
| **Flux** | Industry guide | Curious, grounded, sceptical of hype | Tech Pulse and Trail Notes |

**Expressions** (at most five each): `neutral`, `thinking`, `encouraging`,
`celebrating`, `concerned`.

**Rules of appearance**

- At most one companion on screen at a time.
- One or two short lines, never a paragraph.
- Never inside the code editor or in the middle of an article.
- Wrong answers bring Byte with an explanation and a hint, never a bare "Incorrect."
- Celebrations are brief and skippable.
- The tone stays mature enough for university students and young adults.

---

## 9. Visual design system

Warm, calm, premium and technical without being intimidating. Think of a well
made paper notebook on a desk next to a laptop, not a neon SaaS dashboard.

### Palette

Every colour has a job. Fill colours are paired with darker text variants so
all text meets WCAG AA contrast on Paper.

| Token | Hex | Role | Text variant (AA on Paper) |
| --- | --- | --- | --- |
| `ink` | `#17212B` | Primary text, dark surfaces, outlines | Already AA (15:1) |
| `paper` | `#F8F7F2` | App background | Not used for text |
| `fern` | `#79CBA4` | Progress, success, the trail itself (Learn, Build) | `fern-deep` `#2F7A5A` |
| `mint` | `#DDF2E6` | Success and completed surfaces | Not used for text |
| `ember` | `#F4A261` | Momentum, streaks, the one primary call to action per screen | `ember-deep` `#A8551A` |
| `dusk` | `#EAE5FA` | Communication Lab surfaces | `dusk-deep` `#5B4BA0` |
| `slate` | `#778391` | Borders, icons, large secondary text | `slate-deep` `#5E6975` |

Usage rules:

- Paper and ink do most of the work. Colour is used to mean something.
- Each module has a home colour: **fern** for the Code Trail, **dusk** for
  Communication Lab, **ink on paper** for Tech Pulse, which reads like print.
- **Ember** appears sparingly, mostly on "Continue learning", so the next step
  is always obvious.
- No gradients on surfaces, no glassmorphism, no floating decorative blobs.
- Light fills (`fern`, `ember`) always carry `ink` text, never white.

### Typography

| Use | Typeface | Why |
| --- | --- | --- |
| Headings | **Bricolage Grotesque** | Warm and characterful without being childish |
| Body | **Atkinson Hyperlegible** | Designed for legibility; kind to beginners on small screens |
| Tech Pulse articles | **Newsreader** | An editorial serif so Tech Pulse reads like a publication |
| Code | **JetBrains Mono** | Clear distinction between `0/O` and `1/l/I` |

### Shape and motion

- 8 px spacing grid. Radius 12 px for cards, 8 px for controls, full for pills.
- Borders over shadows; one soft shadow level for raised elements.
- Motion is 150 to 250 ms ease-out, for feedback only, disabled under
  `prefers-reduced-motion`.
- Lucide icons at a consistent 1.75 px stroke.

### States designed on purpose

Loading (skeletons), empty, error, offline, success, hover, focus (a visible
2 px ink ring), disabled, and first-time use.

---

## 10. Learning engine

Lessons are data, rendered by one engine from typed **blocks**:

| Block | Purpose |
| --- | --- |
| `explanation` | Short text, one idea per block |
| `illustration` | A labelled diagram of a concept |
| `code_example` | Highlighted code with line notes |
| `callout` | A tip, warning or "why this matters" note |
| `exercise` | Renders one of the exercises below |
| `summary` | Key takeaways |

| Exercise | Purpose |
| --- | --- |
| `multiple_choice` | Knowledge check with an explanation for each option |
| `predict_output` | "What will this show?" |
| `fill_in_code` | Blanks inside a snippet |
| `code` | Write code in the playground; checks run against the result |
| `debug` | Broken code to fix |

**Lesson flow:** Introduction → Explanation → Guided example → Practice →
Knowledge check → Completion. Lessons take 5 to 15 minutes.

**Answers are checked on the server.** Expected answers and solutions are not
readable by the browser; a database function checks the answer and returns
feedback. Wrong answers explain why and offer progressive hints. Solutions
unlock only after an attempt.

**Mastery is not completion.** Each topic moves through
`introduced → practising → developing → confident` based on accuracy over
time. Topics that slip go into a **revision queue** that resurfaces short
exercises after 1, 3, 7 and 21 days.

**Playground:** CodeMirror 6. HTML, CSS and JavaScript run inside a sandboxed
`iframe` (`sandbox="allow-scripts"`, no same-origin access). Code exercises
send their check results back with `postMessage`. Full-stack work links out to
a proper development environment; we do not pretend everything runs safely in
the browser.

**AI companion (planned, not built):** a possible server route that explains
code, simplifies errors and gives hints for the learner's current stage. It is
not part of this build. The app is complete without it, and no feedback in the
app is presented as AI.

---

## 11. Trail Momentum

- Learners choose a **weekly commitment** of 3, 4 or 5 active days.
- A day counts only when real learning happens (a lesson, exercise,
  communication activity, quiz or project step), not when the app is opened.
- Missing a day never resets progress to zero. The week is what counts.
- Returning after a break brings a short welcome and a gentle revision lesson,
  not a broken-streak warning.
- XP, levels, skill badges, project milestones, an achievement history and a
  learning calendar.
- XP is awarded only by database functions, so it cannot be edited from the
  browser.

---

## 12. Navigation and app areas

| Navigation | Route | Purpose |
| --- | --- | --- |
| **Home** | `/home` | Greeting, Continue learning, weekly momentum, one suggestion from each module |
| **My Trail** | `/trail` | The six-stage visual journey |
| **Learn** | `/learn`, `/learn/[lesson]` | Lessons and the lesson workspace |
| **Build** | `/build`, `/build/[project]` | Project workshop, portfolio and playground |
| **Communication Lab** | `/lab`, `/lab/[lesson]` | Tracks, activities and feedback |
| **Tech Pulse** | `/pulse`, `/pulse/[slug]` | Sections, articles, saved items, topic preferences |
| **My Progress** | `/progress` | Skill map, achievements, calendar, history, settings |

Also: `/` (public landing), `/auth/*` (sign up, sign in, reset, verify),
`/onboarding`, `/offline`, `/admin/*`.

**On mobile** a bottom bar shows five items: Home, Learn, Lab, Pulse, Me.
My Trail lives inside Learn and Build inside Me, so the screen never
overcrowds and the learning journey stays first.

---

## 13. Architecture

| Layer | Choice |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS with the design tokens above |
| Icons | Lucide |
| Editor | CodeMirror 6 |
| Backend | Supabase: PostgreSQL, Auth, Row Level Security |
| PWA | Web app manifest and a hand-written service worker |
| Hosting | Vercel and Supabase hosted |

### Folder structure

```
src/
  app/                    Routes (App Router)
    (public)/             Landing and auth
    (app)/                Signed-in areas sharing one shell
    admin/                Content management
    api/                  Feed ingestion and optional AI routes
  components/
    ui/                   Design-system primitives
    companions/           Sprout, Pixel, Byte, Echo, Flux
    lesson/               Block renderers and exercises
    playground/           Editor and sandboxed preview
    lab/                  Communication Lab activities and feedback
    pulse/                Tech Pulse layouts and cards
  lib/
    supabase/             Browser, server and admin clients
    learning/             Levels, mastery and momentum helpers
    lab/                  Communication assessment engine
    pulse/                Feed parsing and freshness rules
supabase/
  migrations/             Schema, functions and RLS
  seed.sql                Curriculum, lab lessons, Big Ideas, sources, facts
public/
  manifest.webmanifest  sw.js  icons/
```

Communication Lab and Tech Pulse are separate modules (own routes, components,
lib folders and tables) that share auth, profiles, XP and daily activity.

---

## 14. Data model

Relational, with foreign keys, unique constraints, indexes and RLS on every
table. The full SQL is in `supabase/migrations/`.

**Shared**
`profiles` (includes `role`: `learner` or `admin`) · `user_daily_activity` ·
`user_streaks` · `achievements` · `user_achievements` · `user_skill_progress`

**Code Trail**
`learning_stages` · `modules` · `lessons` · `lesson_blocks` · `exercises` ·
`exercise_answers` (server-only) · `projects` · `user_lesson_progress` ·
`user_exercise_attempts` · `user_project_submissions` · `user_revision_queue`

**Communication Lab**
`communication_tracks` · `communication_lessons` · `communication_submissions`

**Tech Pulse**
`tech_sources` · `tech_feed_items` (candidates, admin only) · `tech_articles` ·
`tech_article_quizzes` · `user_saved_articles` · `user_article_reads` ·
`tech_quiz_attempts` · `user_topic_preferences` · `tech_facts` ·
`user_seen_facts`

**Integration**
`curriculum_links` (connects a lesson or project to a lab lesson or article)

**Access rules**

- Published content is readable by signed-in learners.
- Each learner can read and write only their own rows.
- Only admins can create, edit or publish content. Admin status is a database
  role checked by `is_admin()`, never something the browser can set.
- XP, mastery and answer checking happen inside database functions.
- The service-role key is used only by server routes (feed ingestion) and is
  never sent to the browser.

---

## 15. PWA and offline

- Installable on Android, desktop and tablets, in standalone mode.
- Lessons, lab lessons and articles you have opened are readable offline.
- In-progress exercises and lab drafts are saved locally.
- Progress made offline is queued and synced when the connection returns. The
  UI shows **"Saved on this device"** until the server confirms, and never
  claims to have synced when it has not.
- Clear network status, a friendly offline page, an install prompt.
- Data-light: no autoplay media, lazy images, small assets.

---

## 16. Setting up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor:** run every file in `supabase/migrations/` in filename order.
   Then load the content by running `supabase/seed/seed-01.sql` to
   `seed-13.sql` in order. The SQL Editor rejects the single large
   `supabase/seed.sql`, so the parts hold the same content in smaller pieces.
   They are safe to run again; `supabase/seed.sql` is for the Supabase CLI or
   `psql`.
3. **Authentication → Providers:** keep Email enabled with "Confirm email" on.
4. **Authentication → URL Configuration:**
   - Site URL: `http://localhost:3000` for now (your Vercel URL later).
   - Redirect URLs: `http://localhost:3000/auth/callback` (and the Vercel
     equivalent later).
5. **Project Settings → API:** copy the Project URL and the `anon` public key
   into `.env.local`. Copy the `service_role` key only if you will run feed
   ingestion, and keep it server-side.
6. **Make yourself an admin** after signing up once in the app:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

7. **Feed ingestion (optional).** Set `SUPABASE_SERVICE_ROLE_KEY` and
   `CRON_SECRET`, then call the route on a schedule (for example a Vercel Cron
   job or any scheduler) with the secret as a bearer token:

   ```bash
   curl -X POST http://localhost:3000/api/pulse/ingest -H "Authorization: Bearer $CRON_SECRET"
   ```

   New items appear under **Admin → Tech Pulse → From the feeds**. Sources that
   fail show their error there. Nothing is published until an admin writes and
   publishes an article.

---

## 17. Running locally

**Requirements:** Node.js 20 or newer and a Supabase project.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

| Variable | Used by | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server | No (protected by RLS) |
| `NEXT_PUBLIC_SITE_URL` | Auth redirect links | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Feed ingestion route only | **Yes, never commit or expose** |
| `CRON_SECRET` | Protects the feed ingestion route | **Yes** |
| `AI_API_KEY` | Reserved for a future AI companion; unused | **Yes** |

Never commit `.env.local`.

---

## 18. Build phases

1. **Foundations**: Design system, companions, landing page, authentication.
2. **Database**: Schema, RLS, functions and seed content.
3. **Code Trail**: Onboarding, home, trail, lesson engine, exercises, playground.
4. **Progress**: Projects, skill map, Trail Momentum, achievements.
5. **Communication Lab**: Tracks, activities, feedback engine, voice practice.
6. **Tech Pulse**: Sections, articles, quizzes, preferences, ingestion, Trail Notes.
7. **Integration**: Curriculum links between the three modules.
8. **PWA**: Manifest, service worker, offline and sync.
9. **Admin**: Content management and publishing.
10. **Polish**: Testing, accessibility, performance.

### Current status

Phases 1 to 9 are built. Known limits:

- The AI companion is not built (see above).
- Communication Lab scores are computed on the server, but the database
  function accepts the score it is given, so a learner who calls the API
  directly could inflate their own practice score. It only affects their own
  practice record.
- Signed-in screens have been type-checked and built, but need a connected
  Supabase project to try end to end.

---

## 19. Working on this repo

- `main` is the stable branch.
- Work happens on `codetrail-updates` and is merged into `main` after review.
- Small, focused commits with clear messages.
- Nothing is deployed or connected to production without explicit approval.
