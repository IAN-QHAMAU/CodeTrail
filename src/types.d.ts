declare module '*/supabase/content/stages.mjs' {
  export const stages: Array<{ stage_number: number; slug: string; title: string; subtitle: string; description: string; estimated_weeks: number; learning_objectives: string[]; completion_requirements: string[] }>;
  export const projects: Array<{ stage: number; order: number; slug: string; title: string; description: string; difficulty: string; hours: number; skills: string[]; is_final?: boolean }>;
}
