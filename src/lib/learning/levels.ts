import type { Mastery } from '@/lib/types';

/** Level n starts at 50 * (n - 1)^2 XP: 0, 50, 200, 450, 800, ... */
export function levelFromXp(xp: number) {
  const level = Math.floor(Math.sqrt(Math.max(xp, 0) / 50)) + 1;
  const floor = 50 * (level - 1) ** 2;
  const next = 50 * level ** 2;
  return { level, floor, next, progress: (xp - floor) / (next - floor) };
}

export const MASTERY_ORDER: Mastery[] = ['introduced', 'practising', 'developing', 'confident'];

export const MASTERY_LABEL: Record<Mastery, string> = {
  introduced: 'Introduced',
  practising: 'Practising',
  developing: 'Developing',
  confident: 'Confident',
};

export const MASTERY_HELP: Record<Mastery, string> = {
  introduced: 'You have met this topic.',
  practising: 'You are practising. Accuracy is still building.',
  developing: 'You get this right most of the time.',
  confident: 'Consistently accurate, and it has stuck after revision.',
};

export type SkillDef = { key: string; label: string; group: 'code' | 'communication'; description: string };

export const SKILLS: SkillDef[] = [
  { key: 'web_basics', label: 'How the web works', group: 'code', description: 'Clients, servers, browsers and requests' },
  { key: 'html', label: 'HTML', group: 'code', description: 'Structure and meaning' },
  { key: 'css', label: 'CSS', group: 'code', description: 'Style, spacing and layout' },
  { key: 'responsive', label: 'Responsive design', group: 'code', description: 'Layouts for every screen' },
  { key: 'javascript', label: 'JavaScript', group: 'code', description: 'Logic, data and functions' },
  { key: 'dom', label: 'DOM and events', group: 'code', description: 'Changing pages with code' },
  { key: 'apis', label: 'APIs', group: 'code', description: 'Fetching and using data' },
  { key: 'git', label: 'Git and GitHub', group: 'code', description: 'Version control and collaboration' },
  { key: 'react', label: 'React', group: 'code', description: 'Components, props and state' },
  { key: 'typescript', label: 'TypeScript', group: 'code', description: 'Types that catch mistakes' },
  { key: 'sql', label: 'SQL', group: 'code', description: 'Querying relational data' },
  { key: 'supabase', label: 'Supabase', group: 'code', description: 'Auth, database and RLS' },
  { key: 'backend', label: 'Backend development', group: 'code', description: 'Servers, data and security' },
  { key: 'nextjs', label: 'Next.js', group: 'code', description: 'Full-stack React apps' },
  { key: 'pwa', label: 'PWA development', group: 'code', description: 'Installable, offline-friendly apps' },
  { key: 'deployment', label: 'Deployment', group: 'code', description: 'Shipping to real users' },
  { key: 'comm_everyday', label: 'Everyday communication', group: 'communication', description: 'Clarity, listening and feedback' },
  { key: 'comm_writing', label: 'Professional writing', group: 'communication', description: 'Emails, updates and summaries' },
  { key: 'comm_technical', label: 'Technical communication', group: 'communication', description: 'READMEs, commits, explanations' },
  { key: 'comm_speaking', label: 'Presenting and speaking', group: 'communication', description: 'Introductions and demos' },
  { key: 'comm_collaboration', label: 'Collaboration', group: 'communication', description: 'Teams, clients and code review' },
  { key: 'comm_career', label: 'Interviews and career', group: 'communication', description: 'Interviews and networking' },
];

export const SKILL_LABEL: Record<string, string> = Object.fromEntries(SKILLS.map((s) => [s.key, s.label]));
