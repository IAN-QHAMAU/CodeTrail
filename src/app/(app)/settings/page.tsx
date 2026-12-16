import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { SettingsForm } from '@/components/settings/settings-form';
import { TopicPicker } from '@/components/pulse/topic-picker';
import { Card } from '@/components/ui/card';
import { Button, ButtonLink } from '@/components/ui/button';
import { signOut } from '@/app/actions/auth';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const [{ data: claims }, { data: topics }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from('user_topic_preferences').select('topic').eq('user_id', profile.id),
  ]);
  const email = (claims?.claims?.email as string | undefined) ?? '';
  const zones = Intl.supportedValuesOf('timeZone');
  const timezones = zones.includes(profile.timezone) ? zones : [profile.timezone, ...zones];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-bold">Settings</h1>

      <Card className="mt-6 p-5">
        <h2 className="mb-4 text-lg font-semibold">Profile and learning</h2>
        <SettingsForm profile={profile} timezones={timezones} />
      </Card>

      <Card className="mt-4 p-5">
        <h2 className="mb-1 text-lg font-semibold">Tech Pulse topics</h2>
        <p className="mb-4 text-sm text-slate-deep">Shape your front page and suggestions.</p>
        <TopicPicker initial={(topics ?? []).map((t) => t.topic as string)} />
      </Card>

      <Card className="mt-4 p-5">
        <h2 className="mb-1 text-lg font-semibold">Account</h2>
        {email && <p className="text-sm text-slate-deep">Signed in as <span className="font-semibold text-ink">{email}</span></p>}
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href="/auth/reset" variant="ghost" size="sm">Change password</ButtonLink>
          <form action={signOut}><Button type="submit" variant="ghost" size="sm">Sign out</Button></form>
        </div>
      </Card>
    </div>
  );
}
