export type LanguageId =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'cpp'
  | 'c'
  | 'java'
  | 'sql'
  | 'html_css_js';

export type BugCategory =
  | 'boundary_errors'
  | 'duplicates'
  | 'loop_conditions'
  | 'indexing'
  | 'sql_joins'
  | 'performance'
  | 'language_syntax';

export const BUG_CATEGORY_LABELS: Record<BugCategory, string> = {
  boundary_errors: 'Boundary errors',
  duplicates: 'Duplicates',
  loop_conditions: 'Loop conditions',
  indexing: 'Indexing',
  sql_joins: 'SQL joins',
  performance: 'Performance',
  language_syntax: 'Language syntax',
};

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  cpp: 'C++',
  c: 'C',
  java: 'Java',
  sql: 'SQL (SQLite)',
  html_css_js: 'HTML / CSS / JS',
};

export interface UserProfile {
  id: string;
  handle: string;
  displayName: string;
  email: string | null;
  isGuest: boolean;
  goal: string;
  preferredLanguage: string;
  level: string;
  dailyMinutes: number;
  onboardingCompleted: boolean;
  weeklyGoal: number;
  remindersEnabled: boolean;
  reminderTime: string;
}

export interface ProblemRef {
  slug: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  category: string;
}

export interface DashboardData {
  user: UserProfile;
  recommendation: {
    problemSlug: string;
    title: string;
    category: string;
    topic: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    estimatedMinutes: number;
    reason: string;
    triggerType: 'mistake_followup' | 'starter' | 'planner';
    sourceMistakeId: string | null;
  };
  continueDraft: {
    problemSlug: string;
    problemTitle: string;
    language: string;
    updatedAt: string;
  } | null;
  counts: {
    totalProblems: number;
    uniqueSolved: number;
    attempted: number;
    awaitingRevision: number;
    independentSolves: number;
    hintAssistedSolves: number;
    solutionsRevealed: number;
    totalSubmissions: number;
  };
  buckets: {
    solved: ProblemRef[];
    attempted: ProblemRef[];
    awaitingRevision: ProblemRef[];
    independent: ProblemRef[];
    hintAssisted: ProblemRef[];
    solutionsRevealed: ProblemRef[];
  };
  difficulty: {
    Easy: { solved: number; total: number };
    Medium: { solved: number; total: number };
    Hard: { solved: number; total: number };
  };
  distinctMetrics: {
    contestRank: number | null;
    contestRating: number | null;
    assessmentScore: number | null;
    practicePoints: number;
  };
  skills: {
    categoryBreakdown: Array<{ category: string; solved: number; total: number; percent: number }>;
    strongTopics: Array<{ category: string; solved: number; total: number; percent: number }>;
    recurringMistakes: Array<{ category: string; count: number }>;
    recentImprovements: string[];
    recommendedTopics: Array<{ category: string; solved: number; total: number; percent: number }>;
  };
  habits: {
    currentStreak: number;
    longestStreak: number;
    weeklyGoal: number;
    weeklySolvedCount: number;
    badges: Array<{ id: string; label: string; earnedAt: string; reason: string }>;
    calendar: Array<{ date: string; count: number }>;
  };
  contestsSummary: {
    participated: number;
    wins: number;
    olympiadQualifications: number;
    upcomingDemoEvents: Array<{
      id: string;
      title: string;
      category: string;
      tierLabel: string;
      startLabel: string;
      durationMinutes: number;
      isDemoEvent: boolean;
    }>;
  };
  demoReferenceData: {
    label: string;
    note: string;
    sampleStudents: Array<{
      name: string;
      uniqueSolved: number;
      independentSolves: number;
      hintAssisted: number;
      solutionsRevealed: number;
      contestRating: number;
      olympiadNote: string;
    }>;
  };
}

export interface ProblemSummary {
  id: number;
  slug: string;
  title: string;
  category: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  estimatedMinutes: number;
  kind: 'algorithm' | 'sql' | 'web';
  supportedLanguages: LanguageId[];
  executableLanguages: LanguageId[];
  status: 'not_started' | 'attempted' | 'solved' | 'needs_revision';
  bestAssistance: 'independent' | 'hint_assisted' | 'solution_revealed' | null;
  attemptsCount: number;
  isFeaturedDemo: boolean;
}

export interface ProblemEditorial {
  summary: string;
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  edgeCases: string[];
  optimizedCode: Partial<Record<LanguageId, string>>;
  webReference?: { html: string; css: string; js: string };
}

export interface ProblemDetail {
  id: number;
  slug: string;
  title: string;
  category: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  estimatedMinutes: number;
  kind: 'algorithm' | 'sql' | 'web';
  functionName?: string;
  harnessType?: 'standard' | 'gradebook' | 'linked_list' | 'binary_tree' | 'request_counter';
  validatorType?: 'deep_equal' | 'pair_sum_indices' | 'dependency_build_order';
  statement: string;
  ioSpecification: string;
  constraints: string[];
  examples: Array<{ input: string; output: string; explanation: string }>;
  supportedLanguages: LanguageId[];
  executableLanguages: LanguageId[];
  starterCode: Partial<Record<LanguageId, string>>;
  webStarter?: { html: string; css: string; js: string };
  buggySampleAttempt?: {
    language: LanguageId;
    label: string;
    description: string;
    code: string;
  };
  sqlSchemaDescription?: string;
  visibleTests: Array<{ id: string; label: string; args: unknown[]; expected?: unknown }>;
  totalTestCount: number;
  hiddenTestCount: number;
  visibleSqlDataset?: {
    id: string;
    label: string;
    setupSql: string;
    expectedColumns: string[];
    previewRowCount: number;
  };
  sqlDatasetCount?: number;
  webChecks?: Array<{ id: string; label: string; viewportWidth?: number; description: string; hidden?: boolean }>;
  editorialUnlocked: boolean;
  editorial?: ProblemEditorial;
  status: 'not_started' | 'attempted' | 'solved' | 'needs_revision';
  bestAssistance: 'independent' | 'hint_assisted' | 'solution_revealed' | null;
  attemptsCount: number;
  solutionRevealed: boolean;
  similarSolvedExample?: {
    title: string;
    concept: string;
    summary: string;
    code: string;
  };
}

export interface DraftRecord {
  language: string;
  code: string;
  web_html: string;
  web_css: string;
  web_js: string;
  updated_at: string;
}

export interface SubmissionRecord {
  id: string;
  problemSlug?: string;
  language: string;
  code: string;
  verdict: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded';
  passed_tests?: number;
  total_tests?: number;
  passedTests?: number;
  totalTests?: number;
  runtime_ms?: number;
  runtimeMs?: number;
  hints_used?: number;
  assistance_mode?: string;
  assistanceMode?: string;
  contest_id?: string | null;
  contest_mode?: string | null;
  paste_restricted?: number;
  failingCase?: {
    id?: string;
    label: string;
    inputDisplay: string;
    expectedDisplay: string;
    actualDisplay: string;
    error?: string;
    hidden?: boolean;
    reason?: string;
  } | null;
  detailedResults?: Array<{
    id: string;
    label: string;
    passed: boolean;
    hidden: boolean;
    inputDisplay?: string;
    expectedDisplay?: string;
    actualDisplay?: string;
    error?: string;
    runtimeMs?: number;
  }>;
  aiReview?: any;
  aiReviewError?: string | null;
  editorialUnlocked?: boolean;
  editorial?: ProblemEditorial;
  followUp?: {
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    reason: string;
  } | null;
  created_at?: string;
  createdAt?: string;
}

export interface DiaryEntry {
  id: string;
  problemSlug: string;
  problemTitle: string;
  problemTopic: string;
  submissionId: string | null;
  entryType: 'mistake' | 'optimization';
  bugCategory: BugCategory;
  triggeringInput: string;
  observedBehavior: string;
  explanation: string;
  hintUsed: string;
  eventualFix: string;
  status: 'open' | 'revisited' | 'improved';
  followupProblemSlug: string | null;
  followupProblemTitle: string | null;
  shareInReport: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudyPlanData {
  goal: string;
  level: string;
  dailyMinutes: number;
  weeklyGoal: number;
  remindersEnabled: boolean;
  reminderTime: string;
  openWeaknessCount: number;
  days: Array<{
    dayLabel: string;
    totalMinutes: number;
    items: Array<{
      slug: string;
      title: string;
      category: string;
      topic: string;
      difficulty: string;
      estimatedMinutes: number;
      selectionReason: string;
      focusTag: 'Weakness Revisit' | 'Goal Core' | 'Prerequisite' | 'Revision';
    }>;
  }>;
}

export interface ActiveContestSession {
  attemptId: string;
  contestId: string;
  contestTitle: string;
  mode: 'practice' | 'ranked';
  pasteRestricted: boolean;
  durationMinutes: number;
  startedAt: string;
  problemSlugs: string[];
}
