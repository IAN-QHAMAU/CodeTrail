import { notFound } from 'next/navigation';
import { Lock } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getLessonPage } from '@/lib/data/trail';
import { LessonWorkspace } from '@/components/lesson/workspace';
import { CompanionNote } from '@/components/companions/companion';
import { ButtonLink } from '@/components/ui/button';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) };
}

export default async function LessonPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ revise?: string }> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const profile = await requireProfile();
  const data = await getLessonPage(profile.id, slug);
  if (!data) notFound();

  if (!data.stage.unlocked) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <CompanionNote who="sprout" expression="thinking">This lesson is further along the trail.</CompanionNote>
        <p className="mt-6 flex items-start gap-2 text-slate-deep"><Lock size={18} className="mt-1 shrink-0" aria-hidden /> {data.stage.lockReason}</p>
        <ButtonLink href="/learn" variant="secondary" className="mt-6">Back to my lessons</ButtonLink>
      </div>
    );
  }

  return (
    <LessonWorkspace
      lesson={data.lesson}
      blocks={data.blocks}
      exercises={data.exercises}
      attempts={data.attempts}
      status={data.status}
      stageNumber={data.stage.stage_number}
      moduleTitle={data.module.title}
      prev={data.prev ? { slug: data.prev.slug, title: data.prev.title } : null}
      next={data.next && (data.next as unknown as { stage: { unlocked: boolean } }).stage.unlocked ? { slug: data.next.slug, title: data.next.title } : null}
      links={data.links}
      revise={Boolean(sp.revise)}
    />
  );
}
