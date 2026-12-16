import { FreePlayground } from '@/components/playground/free-playground';
import { CompanionNote } from '@/components/companions/companion';

export const metadata = { title: 'Playground' };

export default function PlaygroundPage() {
  return (
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-deep">Practice space</p>
      <h1 className="mb-4 text-3xl font-bold">Playground</h1>
      <CompanionNote who="pixel" expression="encouraging" className="mb-6">
        No checks, no score. Experiment, break things and see what happens. Your code stays on this device.
      </CompanionNote>
      <FreePlayground />
    </div>
  );
}
