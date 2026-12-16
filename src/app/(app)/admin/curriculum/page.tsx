import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, SectionTitle } from '@/components/ui/card';
import { FormAction, PublishToggle } from '@/components/admin/controls';
import { Input, Label, Select } from '@/components/ui/field';
import { createLesson, createModule } from '@/app/actions/admin';
import { SKILLS } from '@/lib/learning/levels';

export default async function AdminCurriculum() {
  const supabase = await createClient();
  const [stages, modules, lessons, projects] = await Promise.all([
    supabase.from('learning_stages').select('id, stage_number, title, published').order('stage_number'),
    supabase.from('modules').select('id, stage_id, title, module_order').order('module_order'),
    supabase.from('lessons').select('id, module_id, slug, title, lesson_order, published').order('lesson_order'),
    supabase.from('projects').select('id, stage_id, title, published, project_order').order('project_order'),
  ]);

  return (
    <div className="space-y-10">
      {(stages.data ?? []).map((s) => (
        <section key={s.id}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Stage {s.stage_number}: {s.title}</h2>
            <PublishToggle table="learning_stages" id={s.id} initial={s.published} />
          </div>
          {(modules.data ?? []).filter((m) => m.stage_id === s.id).map((m) => (
            <Card key={m.id} className="mb-3">
              <p className="border-b border-line px-4 py-2.5 text-sm font-bold">{m.title}</p>
              <ul className="divide-y divide-line">
                {(lessons.data ?? []).filter((l) => l.module_id === m.id).map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                    <Link href={`/admin/curriculum/${l.id}`} className="font-semibold hover:underline">{l.lesson_order}. {l.title}</Link>
                    <PublishToggle table="lessons" id={l.id} initial={l.published} />
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          <div className="mt-2 text-sm">
            <p className="mb-1 font-semibold text-slate-deep">Projects</p>
            <ul className="space-y-1">
              {(projects.data ?? []).filter((p) => p.stage_id === s.id).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3"><span>{p.title}</span><PublishToggle table="projects" id={p.id} initial={p.published} /></li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <SectionTitle title="New module" />
          <FormAction action={createModule} submit="Create module">
            <div><Label htmlFor="m-stage">Stage</Label><Select id="m-stage" name="stage_id" required>{(stages.data ?? []).map((s) => <option key={s.id} value={s.id}>Stage {s.stage_number}: {s.title}</option>)}</Select></div>
            <div><Label htmlFor="m-title">Title</Label><Input id="m-title" name="title" required /></div>
            <div><Label htmlFor="m-desc">Description</Label><Input id="m-desc" name="description" /></div>
          </FormAction>
        </Card>
        <Card className="p-5">
          <SectionTitle title="New lesson" />
          <FormAction action={createLesson} submit="Create and edit">
            <div><Label htmlFor="l-mod">Module</Label><Select id="l-mod" name="module_id" required>{(modules.data ?? []).map((m) => { const st = (stages.data ?? []).find((s) => s.id === m.stage_id); return <option key={m.id} value={m.id}>Stage {st?.stage_number}: {m.title}</option>; })}</Select></div>
            <div><Label htmlFor="l-title">Title</Label><Input id="l-title" name="title" required /></div>
            <div><Label htmlFor="l-slug">Slug</Label><Input id="l-slug" name="slug" required pattern="[a-z0-9-]+" placeholder="lowercase-with-hyphens" /></div>
            <div><Label htmlFor="l-skill">Skill</Label><Select id="l-skill" name="skill">{SKILLS.filter((s) => s.group === 'code').map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</Select></div>
          </FormAction>
          <p className="mt-3 text-xs text-slate-deep">New lessons start hidden. Publish once the content is ready.</p>
        </Card>
      </section>
    </div>
  );
}
