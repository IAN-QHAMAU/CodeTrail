/**
 * Communication Lab feedback engine.
 *
 * This is deliberately a transparent rule engine, not AI. Each rule checks
 * something observable in the text (length, structure, required elements,
 * phrases to avoid) and says exactly what it checked and why it matters.
 * It does not claim to understand meaning, so every result also asks the
 * learner to compare against a model answer and complete a self-review.
 */
import type { LabCriterion, LabLesson } from '@/lib/types';

export type CriterionResult = {
  id: string;
  criterion: LabCriterion['criterion'];
  label: string;
  passed: boolean;
  message: string;
  why: string;
};

export type LabFeedback = {
  version: 1;
  words: number;
  sentences: number;
  auto_score: number;
  self_score: number;
  score: number;
  results: CriterionResult[];
  strengths: string[];
  improvements: { text: string; why: string }[];
};

const GREETINGS = /^(hi|hello|hey|dear|good (morning|afternoon|evening)|greetings)\b/i;
const SIGNOFFS = /\b(thanks|thank you|regards|kind regards|best|best wishes|sincerely|cheers|many thanks)\b[^\n]*\n?[^\n]*$/i;

export function words(text: string) {
  return text.trim().match(/[\p{L}\p{N}'’-]+/gu)?.length ?? 0;
}

export function sentences(text: string) {
  return text
    .replace(/\b(e\.g|i\.e|etc|mr|mrs|ms|dr)\./gi, '$1')
    .split(/(?<=[.!?])\s+|\n{2,}/)
    .map((s) => s.trim())
    .filter((s) => words(s) > 0);
}

function norm(text: string) {
  return ` ${text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ')} `;
}

function hasTerm(haystack: string, term: string) {
  const t = term.toLowerCase().replace(/[’‘]/g, "'");
  // Whole-word match for single short words, substring for phrases.
  if (/^[a-z]+$/.test(t) && t.length <= 6) return new RegExp(`(^|[^a-z])${t}([^a-z]|$)`).test(haystack);
  return haystack.includes(t);
}

function check(c: LabCriterion, text: string): boolean {
  const p = c.params ?? {};
  const n = norm(text);
  const terms = (p.terms as string[] | undefined) ?? [];
  switch (c.type) {
    case 'min_words':
      return words(text) >= Number(p.min ?? 0);
    case 'max_words':
      return words(text) <= Number(p.max ?? Infinity);
    case 'includes_any':
      return terms.some((t) => hasTerm(n, t));
    case 'includes_all':
      return terms.every((t) => hasTerm(n, t));
    case 'excludes_any':
      return !terms.some((t) => hasTerm(n, t));
    case 'has_question':
      return text.includes('?');
    case 'has_greeting':
      return GREETINGS.test(text.trim());
    case 'has_signoff':
      return SIGNOFFS.test(text.trim().split('\n').slice(-3).join('\n'));
    case 'has_number':
      return /\d/.test(text);
    case 'max_sentence_words':
      return sentences(text).every((s) => words(s) <= Number(p.max ?? 30));
    case 'min_sentences':
      return sentences(text).length >= Number(p.min ?? 1);
    case 'min_paragraphs':
      return text.split(/\n\s*\n/).filter((x) => x.trim()).length >= Number(p.min ?? 1) || text.split(/\n/).filter((x) => x.trim()).length >= Number(p.min ?? 1);
    default:
      return true;
  }
}

/** Length rules from the lesson itself, added when the author did not write their own. */
function implicitCriteria(lesson: Pick<LabLesson, 'min_words' | 'max_words' | 'assessment_criteria'>): LabCriterion[] {
  const has = (t: string) => lesson.assessment_criteria.some((c) => c.type === t);
  const out: LabCriterion[] = [];
  if (lesson.min_words && !has('min_words')) {
    out.push({ id: '_min', criterion: 'completeness', type: 'min_words', params: { min: lesson.min_words }, label: `At least ${lesson.min_words} words`, pass: 'Your response is long enough to cover the task.', fail: `Your response is under ${lesson.min_words} words. Check you covered every part of the task.`, why: 'Very short answers usually skip something the reader needs.' });
  }
  if (lesson.max_words && !has('max_words')) {
    out.push({ id: '_max', criterion: 'clarity', type: 'max_words', params: { max: lesson.max_words }, label: `No more than ${lesson.max_words} words`, pass: 'Your response stays within the length limit.', fail: `Your response is over ${lesson.max_words} words. Cut anything that does not help the reader.`, why: 'Respecting the reader\'s time is part of being clear.' });
  }
  return out;
}

export function assess(
  lesson: Pick<LabLesson, 'min_words' | 'max_words' | 'assessment_criteria' | 'self_review'>,
  text: string,
  selfChecked: number[],
): LabFeedback {
  const criteria = [...lesson.assessment_criteria, ...implicitCriteria(lesson)];
  const results: CriterionResult[] = criteria.map((c) => {
    const passed = text.trim().length > 0 && check(c, text);
    return { id: c.id, criterion: c.criterion, label: c.label, passed, message: passed ? c.pass : c.fail, why: c.why };
  });

  const totalWeight = criteria.reduce((s, c) => s + (c.weight ?? 1), 0);
  const passedWeight = criteria.reduce((s, c, i) => s + (results[i].passed ? (c.weight ?? 1) : 0), 0);
  const auto = totalWeight ? passedWeight / totalWeight : 1;
  const self = lesson.self_review.length ? Math.min(selfChecked.length, lesson.self_review.length) / lesson.self_review.length : 1;

  return {
    version: 1,
    words: words(text),
    sentences: sentences(text).length,
    auto_score: Math.round(auto * 100),
    self_score: Math.round(self * 100),
    score: Math.round(auto * 80 + self * 20),
    results,
    strengths: results.filter((r) => r.passed).map((r) => r.message),
    improvements: results.filter((r) => !r.passed).map((r) => ({ text: r.message, why: r.why })),
  };
}

export const CRITERION_LABEL: Record<LabCriterion['criterion'], string> = {
  clarity: 'Clarity',
  structure: 'Structure',
  relevance: 'Relevance',
  tone: 'Tone',
  completeness: 'Completeness',
  audience: 'Audience awareness',
};
