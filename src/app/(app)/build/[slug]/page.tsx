import { notFound } from 'next/navigation';
import { Lock } from 'lucide-react';
import { requireProfile } from '@/lib/auth';
import { getTrail } from '@/lib/data/trail';
import { ProjectWorkshop } from '@/components/build/workshop';
import { CompanionNote } from '@/components/companions/companion';
import { ButtonLink } from '@/components/ui/button';

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireProfile();
  const trail = await getTrail(profile.id);
  const stage = trail.find((s) => s.projects.some((p) => p.slug === slug));
  const project = stage?.projects.find((p) => p.slug === slug);
  if (!stage || !project) notFound();

  if (!stage.unlocked) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <CompanionNote who="pixel" expression="thinking">This project belongs to Stage {stage.stage_number}. Get the lessons before it done first, so you have the tools for it.</CompanionNote>
        <p className="mt-6 flex items-start gap-2 text-slate-deep"><Lock size={18} className="mt-1 shrink-0" aria-hidden /> {stage.lockReason}</p>
        <ButtonLink href="/build" variant="secondary" className="mt-6">All projects</ButtonLink>
      </div>
    );
  }

  const { submission, ...p } = project;
  return <ProjectWorkshop project={p} submission={submission} stageNumber={stage.stage_number} stageTitle={stage.title} />;
}
