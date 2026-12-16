import { createClient } from '@/lib/supabase/server';
import { Card, SectionTitle } from '@/components/ui/card';
import { FormAction, PublishToggle } from '@/components/admin/controls';
import { Input, Label, Textarea } from '@/components/ui/field';
import { addFact } from '@/app/actions/admin';

export default async function AdminFacts() {
  const supabase = await createClient();
  const { data: facts } = await supabase.from('tech_facts').select('id, fact, source_name, source_url, published').order('created_at', { ascending: false });
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <Card>
        <ul className="divide-y divide-line">
          {(facts ?? []).map((f) => (
            <li key={f.id} className="flex items-start justify-between gap-4 px-4 py-3">
              <div>
                <p>{f.fact}</p>
                <a href={f.source_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-slate-deep underline">{f.source_name}</a>
              </div>
              <PublishToggle table="tech_facts" id={f.id} initial={f.published} />
            </li>
          ))}
        </ul>
      </Card>
      <Card className="h-fit p-5">
        <SectionTitle title="Add a Trail Note" />
        <FormAction action={addFact} submit="Add fact">
          <div><Label htmlFor="fact">Fact</Label><Textarea id="fact" name="fact" maxLength={280} required /></div>
          <div><Label htmlFor="sn">Source name</Label><Input id="sn" name="source_name" required /></div>
          <div><Label htmlFor="su">Source link</Label><Input id="su" name="source_url" type="url" required /></div>
          <div><Label htmlFor="ms">Show from stage</Label><Input id="ms" name="min_stage" type="number" min={1} max={6} defaultValue={1} /></div>
        </FormAction>
        <p className="mt-3 text-xs text-slate-deep">Every fact needs a source a learner can check. No source, no fact.</p>
      </Card>
    </div>
  );
}
