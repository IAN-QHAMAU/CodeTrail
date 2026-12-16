// Achievements and contextual links between the three modules.

export const achievements = [
  { key: 'first_lesson', title: 'First step', description: 'Completed your first lesson.', icon: 'footprints', xp_reward: 10, achievement_type: 'learning' },
  { key: 'ten_lessons', title: 'Finding your stride', description: 'Completed ten lessons.', icon: 'route', xp_reward: 50, achievement_type: 'learning' },
  { key: 'first_revision', title: 'It stuck', description: 'Passed your first spaced revision.', icon: 'repeat', xp_reward: 20, achievement_type: 'learning' },
  { key: 'week_met', title: 'Week complete', description: 'Met your weekly learning commitment.', icon: 'calendar-check', xp_reward: 25, achievement_type: 'momentum' },
  { key: 'three_weeks', title: 'Steady momentum', description: 'Met your weekly commitment three weeks in a row.', icon: 'flame', xp_reward: 75, achievement_type: 'momentum' },
  { key: 'first_project', title: 'Builder', description: 'Submitted your first project.', icon: 'hammer', xp_reward: 50, achievement_type: 'project' },
  { key: 'final_project', title: 'From developer to builder', description: 'Submitted your final project.', icon: 'trophy', xp_reward: 250, achievement_type: 'project' },
  { key: 'first_lab', title: 'Found your voice', description: 'Completed your first Communication Lab activity.', icon: 'message-circle', xp_reward: 15, achievement_type: 'communication' },
  { key: 'five_labs', title: 'Clear communicator', description: 'Completed five different Communication Lab activities.', icon: 'messages-square', xp_reward: 50, achievement_type: 'communication' },
  { key: 'lab_retry', title: 'Deliberate practice', description: 'Improved an answer by trying again.', icon: 'refresh-cw', xp_reward: 15, achievement_type: 'communication' },
  { key: 'first_quiz', title: 'Checked in', description: 'Completed your first Tech Pulse quiz.', icon: 'circle-check', xp_reward: 10, achievement_type: 'pulse' },
  { key: 'five_reads', title: 'Informed', description: 'Read five Tech Pulse articles.', icon: 'newspaper', xp_reward: 25, achievement_type: 'pulse' },
];

// from: { lesson | project | stage }, to: { lab | article }
export const links = [
  { from: { lesson: 'forms-and-semantic-html' }, to: { lab: 'present-your-project' }, message: 'You have built real pages. Practise presenting one in two minutes.' },
  { from: { lesson: 'how-a-website-reaches-you' }, to: { article: 'what-happens-when-a-page-loads' }, message: 'Go deeper: what happens, step by step, when a page loads.' },
  { from: { lesson: 'how-a-website-reaches-you' }, to: { lab: 'explain-it-to-a-beginner' }, message: 'Can you explain this to someone who does not code? Try it in Communication Lab.' },
  { from: { lesson: 'what-is-programming' }, to: { lab: 'organise-before-you-speak' }, message: 'Practise saying why you are learning to code, clearly, in under a minute.' },
  { from: { lesson: 'hello-javascript' }, to: { lab: 'asking-meaningful-questions' }, message: 'Bugs are coming. Learn to ask for help in a way that gets fast answers.' },
  { from: { lesson: 'what-is-an-api' }, to: { article: 'how-apis-connect-applications' }, message: 'See how real apps use APIs in The Big Idea.' },
  { from: { lesson: 'what-is-an-api' }, to: { lab: 'writing-commit-messages' }, message: 'Starting Git soon? Learn to write commit messages your team will thank you for.' },
  { from: { lesson: 'frontend-vs-backend' }, to: { article: 'how-databases-work' }, message: 'Next up: how databases actually store your data.' },
  { from: { lesson: 'frontend-vs-backend' }, to: { article: 'how-authentication-works' }, message: 'Before you build sign-in, read how authentication works.' },
  { from: { lesson: 'what-is-a-pwa' }, to: { lab: 'tell-me-about-yourself' }, message: 'The final stretch: start preparing for interviews.' },
  { from: { project: 'personal-profile-page' }, to: { lab: 'present-your-project' }, message: 'Present your profile page in two minutes.' },
  { from: { project: 'weather-app' }, to: { lab: 'writing-a-readme' }, message: 'Give your weather app a README a recruiter would enjoy reading.' },
  { from: { project: 'finance-tracker' }, to: { lab: 'client-conversation' }, message: 'Practise explaining your app to a non-technical client.' },
  { from: { project: 'final-project' }, to: { lab: 'behavioural-star' }, message: 'Turn your final project into a strong interview story.' },
];
