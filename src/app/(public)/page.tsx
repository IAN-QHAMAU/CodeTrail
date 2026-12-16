import Link from 'next/link';
import { ArrowRight, BookOpen, Hammer, MessagesSquare, Newspaper, Sparkles, Route } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { ButtonLink } from '@/components/ui/button';
import { Companion, COMPANIONS } from '@/components/companions/companion';
import { stages as stageContent, projects as projectContent } from '../../../supabase/content/stages.mjs';
import { supabaseEnv } from '@/lib/supabase/env';
import { getUserId } from '@/lib/auth';

export const metadata = { title: 'Learn to build, from zero' };

type StageSummary = { stage_number: number; title: string; subtitle: string | null; description: string };

export default async function Landing() {
  const signedIn = supabaseEnv().configured ? Boolean(await getUserId().catch(() => null)) : false;
  const stages: StageSummary[] = stageContent;
  const showcase = projectContent.filter((p: { slug: string }) => ['personal-profile-page', 'quiz-app', 'weather-app', 'finance-tracker', 'final-project'].includes(p.slug));

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <nav className="flex items-center gap-2" aria-label="Account">
          {signedIn ? (
            <ButtonLink href="/home" variant="secondary" size="sm">Open CodeTrail</ButtonLink>
          ) : (
            <>
              <ButtonLink href="/auth/sign-in" variant="quiet" size="sm">Sign in</ButtonLink>
              <ButtonLink href="/auth/sign-up" variant="secondary" size="sm">Start free</ButtonLink>
            </>
          )}
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-12 pt-4 md:grid-cols-[1.2fr_0.8fr] md:gap-12 md:pb-14 md:pt-8">
          <div className="animate-rise">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-fern/50 bg-mint px-3 py-1 text-sm font-bold text-fern-deep">
              <Sparkles size={15} aria-hidden /> No coding experience needed
            </p>
            <h1 className="text-[2.2rem] font-bold leading-[1.06] tracking-tight md:text-[3rem]">
              <span className="block">Don&apos;t just learn to code.</span>
              <span className="block text-fern-deep">Become someone who can build</span>
              <span className="block">and explain what you built.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[17px] text-slate-deep md:text-lg">
              A guided six-month trail from your very first HTML tag to deploying your own full-stack app, with practice in communicating like a professional and a calm guide to the tech world along the way.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={signedIn ? '/home' : '/auth/sign-up'} variant="primary" size="lg">
                {signedIn ? 'Continue learning' : 'Start the trail'} <ArrowRight size={18} aria-hidden />
              </ButtonLink>
              <ButtonLink href="#how" variant="ghost" size="lg">How it works</ButtonLink>
            </div>
            <p className="mt-3 text-sm text-slate-deep">Free. Works on your phone. Learn at your own pace.</p>
          </div>

          <div className="relative mx-auto mb-4 w-full max-w-sm md:mb-0 md:mr-0" aria-hidden>
            <div className="rounded-[20px] border border-line bg-card p-5 shadow-[var(--shadow-raised)]">
              <div className="flex items-center gap-3">
                <Companion who="sprout" expression="encouraging" size={64} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-deep">Today · 8 minutes</p>
                  <p className="font-display text-lg font-semibold">Your first HTML page</p>
                </div>
              </div>
              <pre className="mt-4 overflow-hidden rounded-lg bg-ink p-4 text-[13px] leading-6 text-paper"><code><span className="text-fern">&lt;h1&gt;</span>Hello, I am learning<span className="text-fern">&lt;/h1&gt;</span>{'\n'}<span className="text-fern">&lt;p&gt;</span>One day I will build...<span className="text-fern">&lt;/p&gt;</span></code></pre>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="font-bold text-fern-deep">Lesson 3 of 12</span>
                <span className="rounded-full bg-ember-soft px-2.5 py-0.5 font-bold text-ember-deep">3 of 4 days this week</span>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 flex items-center gap-2 rounded-full border border-line bg-dusk px-3 py-1.5 text-sm font-bold text-dusk-deep shadow-[var(--shadow-raised)]">
              <MessagesSquare size={16} /> Explain what you built
            </div>
          </div>
        </section>

        {/* Three abilities */}
        <section id="how" className="border-y border-line bg-card">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="max-w-2xl text-3xl font-bold">Three abilities, one trail</h2>
            <p className="mt-3 max-w-2xl text-slate-deep">Great developers do more than write code. CodeTrail grows all three abilities together, so each one makes the others stronger.</p>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                { icon: Hammer, who: 'pixel' as const, title: 'Build technology', tone: 'bg-mint', body: 'Short lessons, instant practice in a real code playground, and 16 projects, from a profile page to your own deployed full-stack app.' },
                { icon: MessagesSquare, who: 'echo' as const, title: 'Communicate effectively', tone: 'bg-dusk', body: 'Communication Lab: write emails and READMEs, present your projects, handle clients and interviews, with clear feedback you can act on.' },
                { icon: Newspaper, who: 'flux' as const, title: 'Understand the industry', tone: 'bg-paper-deep', body: 'Tech Pulse: a calm, curated, sourced guide to what is happening in tech, from AI to African innovation, explained for where you are.' },
              ].map((c) => (
                <article key={c.title} className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
                  <div className={`mb-5 flex h-24 items-center justify-center rounded-[10px] ${c.tone}`}>
                    <Companion who={c.who} expression="encouraging" size={76} />
                  </div>
                  <h3 className="flex items-center gap-2 text-lg font-semibold"><c.icon size={18} aria-hidden /> {c.title}</h3>
                  <p className="mt-2 text-[15px] text-slate-deep">{c.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How a lesson works */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-bold">How learning works here</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['Learn something small', 'One idea at a time, in 5 to 15 minutes.'],
              ['Practise immediately', 'Write real code and get feedback right away.'],
              ['Understand why', 'Wrong answers come with an explanation and a hint.'],
              ['Build something real', 'Every stage ends in projects for your portfolio.'],
              ['Explain it', 'Present what you built in Communication Lab.'],
            ].map(([t, b], i) => (
              <li key={t} className="rounded-[var(--radius-card)] border border-line bg-card p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-paper">{i + 1}</span>
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-slate-deep">{b}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Curriculum */}
        <section className="bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-fern">The six-month trail</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-bold">From your first tag to your own deployed app</h2>
            <p className="mt-3 max-w-2xl text-paper/75">Six stages at a guided pace. Go faster or slower; the trail waits for you.</p>
            <ol className="relative mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {stages.map((s) => (
                <li key={s.stage_number} className="rounded-[var(--radius-card)] border border-paper/15 bg-ink-soft p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-fern"><Route size={15} aria-hidden /> Month {s.stage_number}</p>
                  <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                  <p className="text-sm text-paper/70">{s.subtitle}</p>
                  <p className="mt-3 text-[15px] text-paper/85">{s.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Projects */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-bold">Things you will build</h2>
          <p className="mt-3 max-w-2xl text-slate-deep">Real projects you can show people, each with milestones, hints and a checklist.</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {showcase.map((p: { slug: string; title: string; description: string; stage: number }) => (
              <li key={p.slug} className="flex flex-col rounded-[var(--radius-card)] border border-line bg-card p-5">
                <Hammer size={18} className="text-fern-deep" aria-hidden />
                <h3 className="mt-3 font-semibold">{p.title}</h3>
                <p className="mt-1 line-clamp-4 text-sm text-slate-deep">{p.description}</p>
                <p className="mt-auto pt-3 text-xs font-bold uppercase tracking-wider text-slate-deep">Stage {p.stage}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Different */}
        <section className="border-t border-line bg-card">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold">Why it feels different</h2>
              <ul className="mt-6 space-y-4">
                {[
                  ['Progress you can trust', 'Mastery is earned through accurate practice and revision, not by opening pages.'],
                  ['No guilt streaks', 'Choose 3, 4 or 5 days a week. Missing a day never wipes your progress.'],
                  ['Made for your phone', 'Install it like an app. Lessons you have opened work offline.'],
                  ['Honest feedback', 'Clear explanations, transparent checks, and no made-up news or fake praise.'],
                ].map(([t, b]) => (
                  <li key={t} className="flex gap-3">
                    <BookOpen size={20} className="mt-1 shrink-0 text-fern-deep" aria-hidden />
                    <div><p className="font-semibold">{t}</p><p className="text-[15px] text-slate-deep">{b}</p></div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-3xl font-bold">Meet your companions</h2>
              <p className="mt-3 text-slate-deep">They show up when they can help, and stay out of your way when they cannot.</p>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(Object.keys(COMPANIONS) as (keyof typeof COMPANIONS)[]).map((k) => (
                  <li key={k} className="flex flex-col items-center rounded-[var(--radius-card)] border border-line bg-paper p-4 text-center">
                    <Companion who={k} expression="neutral" size={64} />
                    <p className="mt-2 font-semibold">{COMPANIONS[k].name}</p>
                    <p className="text-xs text-slate-deep">{COMPANIONS[k].role}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20 text-center">
          <Companion who="sprout" expression="celebrating" size={88} className="mx-auto" />
          <h2 className="mx-auto mt-4 max-w-xl text-3xl font-bold">Your first lesson takes about six minutes</h2>
          <p className="mx-auto mt-3 max-w-md text-slate-deep">Start with what programming actually is. No setup, no installs, nothing to buy.</p>
          <ButtonLink href={signedIn ? '/home' : '/auth/sign-up'} variant="primary" size="lg" className="mt-8">
            {signedIn ? 'Continue learning' : 'Create your free account'} <ArrowRight size={18} aria-hidden />
          </ButtonLink>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-slate-deep">
          <Logo className="text-base" />
          <p>Built for first-time builders.</p>
          <Link href="/auth/sign-in" className="underline underline-offset-4">Sign in</Link>
        </div>
      </footer>
    </div>
  );
}
