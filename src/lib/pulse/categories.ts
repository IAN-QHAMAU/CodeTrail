export const CATEGORIES = [
  { key: 'ai', label: 'Artificial Intelligence' },
  { key: 'web', label: 'Web Development' },
  { key: 'languages', label: 'Programming Languages' },
  { key: 'dev_tools', label: 'Developer Tools' },
  { key: 'security', label: 'Cybersecurity' },
  { key: 'cloud', label: 'Cloud Computing' },
  { key: 'data', label: 'Data and Analytics' },
  { key: 'mobile_pwa', label: 'Mobile and PWA' },
  { key: 'startups', label: 'Startups and Entrepreneurship' },
  { key: 'african_tech', label: 'African Tech and Innovation' },
  { key: 'open_source', label: 'Open Source' },
  { key: 'emerging', label: 'Emerging Technologies' },
] as const;

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.label]));

export const SECTIONS = [
  { key: 'two_minutes', label: 'Tech in 2 Minutes', blurb: 'Important developments, explained simply.' },
  { key: 'radar', label: 'Developer Radar', blurb: 'Releases, tools and advisories, and what they mean in practice.' },
  { key: 'beyond', label: 'Beyond the Code', blurb: 'Business, careers and African innovation.' },
  { key: 'big_idea', label: 'The Big Idea', blurb: 'Evergreen explanations of how technology works.' },
] as const;

export const SECTION_LABEL: Record<string, string> = Object.fromEntries(SECTIONS.map((s) => [s.key, s.label]));

export const CONFIRMATION = {
  confirmed: { label: 'Confirmed', help: 'Officially announced or released.' },
  opinion: { label: 'Opinion', help: 'Someone\'s view, not an established fact.' },
  prediction: { label: 'Prediction', help: 'What someone expects may happen.' },
  rumour: { label: 'Rumour', help: 'Reported but not confirmed.' },
  evergreen: { label: 'Explainer', help: 'Background knowledge that stays true.' },
} as const;

/** Time-sensitive articles older than this are labelled as older updates. */
export const FRESH_DAYS = 90;

export function isOlderUpdate(publishedAt: string | null, section: string, now = new Date()) {
  if (section === 'big_idea' || !publishedAt) return false;
  return now.getTime() - new Date(publishedAt).getTime() > FRESH_DAYS * 86_400_000;
}
