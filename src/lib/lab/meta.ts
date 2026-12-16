export const EXERCISE_LABEL: Record<string, string> = {
  writing: 'Writing',
  rewrite: 'Rewrite',
  speaking: 'Speaking',
  project_explanation: 'Project explanation',
  workplace_scenario: 'Workplace scenario',
  client_conversation: 'Client conversation',
  technical_explanation: 'Technical explanation',
  interview: 'Interview practice',
  presentation: 'Presentation',
};

/** Activities practised out loud. The typed notes are what gets checked. */
export const SPOKEN = new Set(['speaking', 'presentation', 'interview', 'project_explanation']);
