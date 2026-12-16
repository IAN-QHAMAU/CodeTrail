import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { getLabLesson } from '@/lib/data/lab';
import { LabActivity } from '@/components/lab/activity';

export default async function LabLessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireProfile();
  const data = await getLabLesson(profile.id, slug);
  if (!data) notFound();
  return <LabActivity key={data.lesson.id} lesson={data.lesson} track={data.track} submissions={data.submissions} />;
}
