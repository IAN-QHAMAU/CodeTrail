import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { todayIn } from '@/lib/utils';

export type Momentum = {
  week: { date: string; label: string; active: boolean; isToday: boolean; future: boolean }[];
  activeDays: number;
  target: number;
  weekStreak: number;
  longestStreak: number;
  lastActive: string | null;
  daysSinceActive: number | null;
  todayXp: number;
};

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export async function getMomentum(userId: string, timezone: string, target: number): Promise<Momentum> {
  const supabase = await createClient();
  const today = todayIn(timezone);
  const dow = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const monday = addDays(today, -dow);

  const [{ data: days }, { data: streak }] = await Promise.all([
    supabase.from('user_daily_activity').select('activity_date, activities_completed, xp_earned').eq('user_id', userId).gte('activity_date', monday),
    supabase.from('user_streaks').select('current_streak, longest_streak, last_active_date').eq('user_id', userId).maybeSingle(),
  ]);
  const activeSet = new Set((days ?? []).filter((d) => d.activities_completed > 0).map((d) => d.activity_date as string));
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const week = labels.map((label, i) => {
    const date = addDays(monday, i);
    return { date, label, active: activeSet.has(date), isToday: date === today, future: date > today };
  });
  const lastActive = (streak?.last_active_date as string | null) ?? null;
  return {
    week,
    activeDays: week.filter((d) => d.active).length,
    target,
    weekStreak: streak?.current_streak ?? 0,
    longestStreak: streak?.longest_streak ?? 0,
    lastActive,
    daysSinceActive: lastActive ? Math.round((Date.parse(today) - Date.parse(lastActive)) / 86_400_000) : null,
    todayXp: (days ?? []).find((d) => d.activity_date === today)?.xp_earned ?? 0,
  };
}

/** Last N weeks of activity for the learning calendar. */
export async function getCalendar(userId: string, timezone: string, weeks = 16) {
  const supabase = await createClient();
  const today = todayIn(timezone);
  const dow = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const start = addDays(today, -dow - (weeks - 1) * 7);
  const { data } = await supabase.from('user_daily_activity').select('activity_date, xp_earned, activities_completed, minutes_learned').eq('user_id', userId).gte('activity_date', start);
  const byDate = new Map((data ?? []).map((d) => [d.activity_date as string, d]));
  const cols = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(start, w * 7 + d);
      const row = byDate.get(date);
      return { date, xp: row?.xp_earned ?? 0, activities: row?.activities_completed ?? 0, future: date > today };
    }),
  );
  const totals = (data ?? []).reduce((acc, d) => ({ minutes: acc.minutes + (d.minutes_learned ?? 0), days: acc.days + (d.activities_completed > 0 ? 1 : 0) }), { minutes: 0, days: 0 });
  return { cols, totals };
}
