import { CompanionNote } from '@/components/companions/companion';
import { ButtonLink } from '@/components/ui/button';

export default function LessonNotFound() {
  return (
    <div className="mx-auto max-w-lg py-8">
      <CompanionNote who="byte" expression="thinking">I could not find that lesson. It may have moved or not be published yet.</CompanionNote>
      <ButtonLink href="/learn" variant="secondary" className="mt-6">See all lessons</ButtonLink>
    </div>
  );
}
