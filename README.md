# CodeTrail

> **Don't just learn to code. Become someone who can build and explain what you built.**

CodeTrail is a mobile-first Progressive Web App that walks a complete beginner,
someone who has never written a line of code, through a six-month path to
planning, building, deploying and *talking about* real full-stack web
applications.

It is not a video course. It is a guided trail: small lessons, immediate
practice, real projects, and a few friendly companions who show up when they
are useful and stay quiet when they are not.

---

## Contents

1. [Who it is for](#1-who-it-is-for)
2. [The three trails](#2-the-three-trails)
3. [Product principles](#3-product-principles)
4. [The six-month curriculum](#4-the-six-month-curriculum)
5. [The Communication Trail](#5-the-communication-trail)
6. [Trail Notes: tech facts](#6-trail-notes-tech-facts)
7. [The companions](#7-the-companions)
8. [Visual design system](#8-visual-design-system)
9. [Learning engine](#9-learning-engine)
10. [Trail Momentum (progress without guilt)](#10-trail-momentum-progress-without-guilt)
11. [Architecture](#11-architecture)
12. [Data model](#12-data-model)
13. [PWA and offline](#13-pwa-and-offline)
14. [Build phases](#14-build-phases)
15. [Getting started (developers)](#15-getting-started-developers)
16. [Working on this repo](#16-working-on-this-repo)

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
> app they built, and can explain how it works with confidence.

---

## 2. The three trails

Writing code is half the job. The other half is explaining it, asking for help
well, and presenting your work. CodeTrail runs three trails side by side:

| Trail | What it builds | How it shows up |
| --- | --- | --- |
| **Code Trail** | Technical skill: HTML through Next.js, Supabase and deployment | Lessons, exercises, playground, projects |
| **Communication Trail** | Confidence speaking and writing like a developer | Short paired lessons, sample scripts, rewrite drills, say-it-aloud practice |
| **Trail Notes** | Curiosity and context about the tech world | Occasional, dismissible "did you know" cards tied to what you are learning |

The Code Trail is the spine. The Communication Trail is paired with it stage by
stage, so the learner practises explaining exactly what they just learned.
Trail Notes are seasoning, never the meal.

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
fake progress, guilt-driven streaks, and gamification that rewards opening the
app rather than learning.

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

Each stage contains real instructional content, interactive exercises,
practical projects and measurable learning outcomes. All curriculum lives in
the database and is seeded with real lessons; there is no lorem ipsum.

---

## 5. The Communication Trail

A developer who can explain their work clearly gets helped faster, hired
sooner and trusted more. The Communication Trail teaches that skill in the same
small-lesson style as the code, and it is paired to each stage so the learner
always has something real to talk about.

### Paired skills by stage

| Stage | Communication skill | What the learner practises |
| --- | --- | --- |
| 1 | **Explaining simply** | A 30-second "what I'm learning" intro. Explaining how a website reaches your phone to a friend who doesn't code. |
| 2 | **Asking for help well** | The bug report formula: *what I expected → what happened → what I tried → my question.* |
| 3 | **Writing like a developer** | Clear commit messages, a project README, a GitHub issue someone else can act on. |
| 4 | **Showing your work** | A two-minute project demo walkthrough. Giving and receiving feedback without getting defensive. |
| 5 | **Talking to non-developers** | Explaining a trade-off, giving an honest estimate, saying "I don't know yet. Here's how I'll find out." |
| 6 | **Pitching and interviewing** | Presenting the final project, answering "tell me about something you built", the written project explanation. |

### Lesson formats

- **Before / after scripts.** A weak example next to a strong rewrite, with the
  specific changes highlighted and explained.

  > *Before:* "My code doesn't work, can someone help?"
  >
  > *After:* "My quiz app should show the score after the last question, but
  > the page goes blank. The console says `score is not defined` on line 42.
  > I checked that `score` is declared inside `startQuiz()`. Is it a scope
  > problem?"

- **Rewrite drills.** The learner rewrites a vague message using a checklist,
  then compares against a model answer.
- **Fill-the-frame templates.** Sentence frames that make a hard thing easy to
  start: *"I built ___ so that ___. The trickiest part was ___, and I solved it
  by ___."*
- **Say it aloud.** A short prompt, a timer, and an optional recording that
  **stays on the device** for the learner to play back. Nothing is uploaded.
- **Confidence phrase bank.** Honest, professional phrases for moments that
  feel awkward: not knowing an answer, disagreeing, asking for more time,
  admitting a mistake.

Communication lessons earn XP and feed a **Communication** branch of the Skill
Map (Explaining, Asking, Writing, Presenting). Mastery is based on completed
drills and self-review checklists, not on how often a page was opened.

The final project requires a written explanation and a short presentation
script, so the trail ends where it began: someone proudly explaining what they
built.

---

## 6. Trail Notes: tech facts

Small, true, interesting facts that give context to what the learner is doing.

**Examples**

- The first website, made by Tim Berners-Lee at CERN in 1991, is still online
  at `info.cern.ch`.
- The first version of JavaScript was written by Brendan Eich in about ten
  days in 1995.
- CSS was first proposed by Håkon Wium Lie in 1994, when the web had no
  standard way to style pages.
- In 1947, Grace Hopper's team taped a moth into their logbook with the note
  "first actual case of bug being found."

**Rules**

- **Accurate and sourced.** Every fact stores a source link, shown on the card.
- **Stage-aware.** A fact about React never appears before React is taught.
- **Polite.** Shown as a small dismissible card, at most once per session,
  never during a quiz, exercise or code challenge, and only at natural pauses
  (lesson completed, dashboard return).
- **Optional.** Learners can turn Trail Notes off in settings; a "Trail Notes"
  page lists every fact they have seen.
- **Database-driven,** so new facts are added from the admin area, not in code.

---

## 7. The companions

Original characters with a single, coherent illustration style: simple
geometric shapes, a thick ink outline, flat palette fills, one highlight. Each
has a clear job and a small set of expressions. They appear where they help and
nowhere else.

| Companion | Role | Personality | Appears at |
| --- | --- | --- | --- |
| **Sprout** 🌱 | Guide | Warm, patient, plain-spoken | Welcome, onboarding, first lesson of each stage, return after a break |
| **Pixel** 🎨 | Challenger | Curious, playful, a little cheeky | Practice, mini challenges, projects, milestone celebrations |
| **Byte** 🔧 | Debugger | Calm, precise, never condescending | Hints, wrong answers, error recovery, difficult concepts |
| **Echo** 💬 | Communication coach | Encouraging, direct, good listener | Communication Trail lessons, demo and pitch practice |

**Expressions** (each companion has at most five): `neutral`, `thinking`,
`encouraging`, `celebrating`, `concerned`.

**Rules of appearance**

- At most **one** companion on screen at a time.
- A companion speaks in one or two short lines, never a paragraph.
- No companion inside the code editor itself.
- Wrong answers bring Byte with an explanation and a hint, never a bare "Incorrect."
- Celebrations are brief and skippable.
- The tone stays mature enough for university students and young adults.

---

## 8. Visual design system

Warm, calm, premium and technical without being intimidating. Think of a well
made paper notebook on a desk next to a laptop, not a neon SaaS dashboard.

### Palette

Every colour has a job. Fill colours are paired with darker *text* variants so
all text meets WCAG AA contrast on Paper.

| Token | Hex | Role | Text variant (AA on Paper) |
| --- | --- | --- | --- |
| `ink` | `#17212B` | Primary text, dark surfaces, outlines | Already AA (15:1) |
| `paper` | `#F8F7F2` | App background | Not used for text |
| `fern` | `#79CBA4` | Progress, success, the "trail" itself | `fern-deep` `#2F7A5A` |
| `mint` | `#DDF2E6` | Success and completed surfaces | Not used for text |
| `ember` | `#F4A261` | Momentum, streaks, the one primary call to action per screen | `ember-deep` `#A8551A` |
| `dusk` | `#EAE5FA` | Communication Trail and Echo surfaces | `dusk-deep` `#5B4BA0` |
| `slate` | `#778391` | Borders, icons, large secondary text | `slate-deep` `#5E6975` |

Usage rules:

- Paper and ink do most of the work. Colour is used to *mean* something.
- **Ember** appears sparingly, mostly on the "Continue learning" action, so the
  next step is always obvious.
- No gradients on surfaces, no glassmorphism, no floating decorative blobs.
- Light fills (`fern`, `ember`) always carry `ink` text, never white.
- A dark theme mirrors the system with `ink` as the surface and `paper` as text.

### Typography

| Use | Typeface | Why |
| --- | --- | --- |
| Headings | **Bricolage Grotesque** | Warm and characterful without being childish |
| Body | **Atkinson Hyperlegible** | Designed for legibility; kind to beginners reading on small screens |
| Code | **JetBrains Mono** | Clear distinction between `0/O` and `1/l/I` |

Headings stay modest in size. Body text is 16–18 px with a 1.6 line height.

### Shape and motion

- 8 px spacing grid. Radius 12 px for cards, 8 px for controls, full for pills.
- Borders over shadows; one soft shadow level for raised elements.
- Motion is 150–250 ms ease-out, used for feedback only, and fully disabled
  under `prefers-reduced-motion`.
- Lucide icons at a consistent 1.75 px stroke.

### States we design for, not leave to chance

Loading (skeletons), empty, error, offline, success, hover, focus (visible
2 px `ink` ring), disabled, and first-time use.

---

## 9. Learning engine

Lessons are data, rendered by a single engine from typed **blocks**:

| Block | Purpose |
| --- | --- |
| `explanation` | Short text, one idea per block |
| `illustration` | Diagram or annotated image of a concept |
| `code_example` | Highlighted, copyable code with line notes |
| `exercise_code` | Editable code with tests or expected output |
| `multiple_choice` | Knowledge check with per-option explanations |
| `fill_in_code` | Blanks inside a code snippet |
| `predict_output` | "What will this print?" |
| `debug_challenge` | Broken code to fix |
| `mini_project` | Small build with a checklist |
| `script_compare` | Communication: before / after example |
| `rewrite_drill` | Communication: rewrite with checklist and model answer |
| `template_fill` | Communication: sentence frames |
| `speak_aloud` | Communication: prompt, timer, on-device recording |
| `summary` | Key takeaways |

**Lesson flow:** Introduction → Explanation → Guided example → Practice →
Knowledge check → Completion. Lessons take 5–15 minutes.

**Feedback:** every wrong answer explains *why* and offers a progressive hint
(nudge → pointer → near-solution). Solutions unlock only after an attempt.

**Mastery is not completion.** Each topic moves through
`introduced → practising → developing → confident`, based on exercise accuracy
over time and project results. Topics that slip are scheduled for **spaced
revision**: short review exercises that reappear after 1, 3, 7 and 21 days.

**Playground:** CodeMirror 6 editor. HTML, CSS and JavaScript run in a
sandboxed `iframe` (`sandbox="allow-scripts"`, no same-origin access).
React and TypeScript are compiled in the browser for exercises. Full-stack work
links out to a proper development environment; we do not pretend everything
can run safely in the browser.

**AI companion (optional, later):** a modular interface that explains code,
simplifies errors and gives hints, using the learner's current stage so it
never jumps ahead. It encourages thinking before revealing answers. The app is
fully usable without it.

---

## 10. Trail Momentum (progress without guilt)

- Learners choose a **weekly commitment** of 3, 4 or 5 active days.
- A day counts only when real learning happens (a lesson, exercise, drill or
  project step), not when the app is opened.
- Missing a day never resets progress to zero. The week is what counts.
- Coming back after a break is met with a short welcome and a gentle revision
  lesson, not a broken-streak warning.
- XP, levels, skill badges, project milestones, optional weekly quests, an
  achievement history and a learning calendar.
- No artificial urgency, no endless engagement loops.

---

## 11. Architecture

| Layer | Choice |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS with the tokens above; shadcn/ui primitives where useful |
| Icons | Lucide |
| Editor | CodeMirror 6 |
| Backend | Supabase: PostgreSQL, Auth, Storage, Row Level Security |
| PWA | Web app manifest + service worker |
| Hosting | Vercel (frontend), Supabase hosted (backend) |

### App areas

```
/                     Public landing page
/auth/*               Sign up, sign in, forgot / reset password, verify email
/onboarding           Name, experience, goal, weekly commitment (one short flow)
/dashboard            Greeting, continue learning, weekly momentum, next milestone, revision
/trail                Six-stage visual journey
/learn/[lesson]       Lesson workspace (split view on desktop, stacked on mobile)
/communicate          Communication Trail hub and phrase bank
/projects             Project workshop and portfolio
/skills               Skill map (code + communication)
/notes                Trail Notes seen so far
/profile              Profile, history, achievements, settings
/admin/*              Content management (admins only)
```

### Planned folder structure

```
src/
  app/                  Routes (App Router)
  components/
    ui/                 Design-system primitives
    lesson/             Block renderers and lesson shell
    companions/         Sprout, Pixel, Byte, Echo (SVG + expression states)
    playground/         Editor and sandboxed preview
  lib/
    supabase/           Browser and server clients
    learning/           Mastery, spaced revision, XP, momentum
    offline/            Cache helpers and sync queue
  types/
supabase/
  migrations/           SQL schema and RLS policies
  seed/                 Curriculum, exercises, facts, achievements
public/
  icons/  manifest.webmanifest
```

---

## 12. Data model

Relational, not a single JSON blob. Full SQL with constraints, indexes and RLS
will live in `supabase/migrations/`.

**Curriculum (readable by signed-in learners when published; writable by admins)**
`learning_stages` · `modules` · `lessons` (with `track`: `code` | `communication`) ·
`lesson_blocks` · `exercises` · `projects` · `achievements` · `tech_facts`

**Learner data (each learner can only read and write their own rows)**
`profiles` · `user_lesson_progress` · `user_exercise_attempts` ·
`user_project_submissions` · `user_streaks` · `user_daily_activity` ·
`user_achievements` · `user_skill_progress` · `user_revision_queue` ·
`user_seen_facts`

**Security**

- Row Level Security on every table.
- Admin rights come from a server-checked role, never from the client.
- The Supabase service-role key is used only on the server and is never shipped
  to the browser.
- Important writes (XP, achievements, mastery) are validated in the database or
  on the server.

---

## 13. PWA and offline

- Installable on Android, desktop and tablets, standalone display mode.
- Previously opened lessons are readable offline.
- In-progress exercises are saved locally.
- Progress made offline is queued and synced when the connection returns; the
  UI shows **"Saved on this device"** until the server confirms, and never
  claims to have synced when it has not.
- Clear network status indicator and a friendly offline fallback page.
- Data-light by default: no autoplay video, lazy-loaded images, small assets.

---

## 14. Build phases

Each phase is tested before the next begins.

1. **Foundations**: Design system, landing page, authentication.
2. **Profiles**: Supabase schema, RLS, onboarding.
3. **Trail**: Dashboard and curriculum architecture.
4. **Learning engine**: Block renderer, exercises, playground, feedback.
5. **Progress**: Projects, skill map, Trail Momentum, achievements.
6. **Communication Trail and Trail Notes**: Paired lessons, drills, fact cards.
7. **PWA**: Manifest, service worker, offline and sync.
8. **Admin**: Content management for stages, lessons, blocks, facts.
9. **Polish**: Testing, accessibility audit, performance.

---

## 15. Getting started (developers)

> The app code arrives in Phase 1. These are the requirements it will need.

**Requirements:** Node.js 20+, a Supabase project, and (later) a Vercel account.

Copy the example environment file and fill in your own values:

```bash
cp .env.example .env.local
```

| Variable | Where it is used | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server | No (protected by RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only: seeding, admin tasks | **Yes, never commit or expose** |
| `NEXT_PUBLIC_SITE_URL` | Auth redirect links | No |
| `AI_API_KEY` | Optional AI companion, server only | **Yes** |

Never commit `.env.local`.

---

## 16. Working on this repo

- `main` is the stable branch.
- Work happens on `codetrail-updates` and is merged into `main` after review.
- Small, focused commits with clear messages (the Communication Trail applies
  to us too).
- Nothing is deployed or connected to production without explicit approval.
