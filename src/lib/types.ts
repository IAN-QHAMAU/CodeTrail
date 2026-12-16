export type Mastery = 'introduced' | 'practising' | 'developing' | 'confident';
export type CompanionName = 'sprout' | 'pixel' | 'byte' | 'echo' | 'flux';

export type Profile = {
  id: string;
  display_name: string | null;
  avatar: CompanionName | null;
  experience_level: 'none' | 'a_little' | 'some' | null;
  learning_goal: 'career' | 'build_idea' | 'school' | 'curiosity' | null;
  prior_exposure: string | null;
  weekly_target: number;
  timezone: string;
  trail_notes_enabled: boolean;
  onboarded: boolean;
  role: 'learner' | 'admin';
  total_xp: number;
  created_at: string;
};

export type Stage = {
  id: string;
  stage_number: number;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  estimated_weeks: number;
  learning_objectives: string[];
  completion_requirements: string[];
  published: boolean;
};

export type Module = { id: string; stage_id: string; title: string; description: string | null; module_order: number };

export type Lesson = {
  id: string;
  module_id: string;
  slug: string;
  title: string;
  description: string | null;
  lesson_order: number;
  estimated_minutes: number;
  difficulty: string;
  skill: string;
  companion: 'sprout' | 'pixel' | 'byte';
  published: boolean;
};

export type Block = { id: string; block_order: number; block_type: string; content: Record<string, unknown> };

export type Check = {
  type: string;
  selector?: string;
  property?: string;
  value?: unknown;
  text?: string;
  min?: number;
  attr?: string;
  name?: string;
  args?: unknown[];
  count?: number;
  message: string;
};

export type Exercise = {
  id: string;
  lesson_id: string;
  exercise_order: number;
  exercise_type: 'multiple_choice' | 'predict_output' | 'fill_in_code' | 'code' | 'debug';
  instructions: string;
  starter_code: string | null;
  language: 'html' | 'css' | 'javascript' | 'web' | null;
  options: { id: string; text: string }[] | null;
  checks: Check[] | null;
  hints: string[];
  xp: number;
};

export type ExerciseResult = {
  correct: boolean;
  attempt: number;
  xp_awarded: number;
  feedback: string | null;
  explanation: string | null;
  solution: string | null;
};

export type Project = {
  id: string;
  stage_id: string;
  slug: string;
  title: string;
  description: string;
  objectives: string[];
  requirements: string[];
  milestones: string[];
  hints: string[];
  skills: string[];
  difficulty: string;
  estimated_hours: number;
  project_order: number;
  is_final: boolean;
};

export type ProjectSubmission = {
  id: string;
  project_id: string;
  project_url: string | null;
  repo_url: string | null;
  description: string | null;
  reflection: string | null;
  checklist: number[];
  completion_status: 'planning' | 'building' | 'submitted';
  submitted_at: string | null;
  updated_at: string;
};

export type LabCriterion = {
  id: string;
  criterion: 'clarity' | 'structure' | 'relevance' | 'tone' | 'completeness' | 'audience';
  type: string;
  params: Record<string, unknown>;
  label: string;
  pass: string;
  fail: string;
  why: string;
  weight?: number;
};

export type LabTrack = { id: string; slug: string; letter: string; title: string; description: string; skill: string; order_index: number };

export type LabLesson = {
  id: string;
  track_id: string;
  slug: string;
  title: string;
  summary: string;
  content: {
    intro?: string;
    framework?: { name: string; steps: string[] };
    key_points?: string[];
    before?: string;
    after?: string;
    why?: string;
  };
  exercise_type: string;
  prompt: string;
  scenario: string | null;
  audience: string | null;
  starter_text: string | null;
  assessment_criteria: LabCriterion[];
  self_review: string[];
  model_answer: string;
  min_words: number | null;
  max_words: number | null;
  time_limit_seconds: number | null;
  estimated_minutes: number;
  related_stage: number | null;
  xp: number;
  order_index: number;
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  section: 'two_minutes' | 'radar' | 'beyond' | 'big_idea';
  category: string;
  content_type: string;
  confirmation: 'confirmed' | 'opinion' | 'prediction' | 'rumour' | 'evergreen';
  what_happened: string | null;
  what_is_it: string | null;
  why_it_matters: string | null;
  who_is_affected: string | null;
  beginner_takeaway: string | null;
  content: string;
  deeper_content: string | null;
  diagram: { steps: { label: string; note?: string }[] } | null;
  source_name: string | null;
  source_url: string | null;
  published_at: string | null;
  retrieved_at: string | null;
  reading_minutes: number;
  tags: string[];
  min_stage: number;
  related_skills: string[];
  reflection_question: string | null;
  exploration_task: string | null;
  further_reading: { title: string; url: string }[];
  status: 'draft' | 'published' | 'archived';
  updated_at: string;
};
