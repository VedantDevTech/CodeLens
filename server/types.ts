export type ProblemCategory =
  | 'Programming Fundamentals'
  | 'Data Structures and Algorithms'
  | 'Competitive Programming'
  | 'Story-Based Problem Solving'
  | 'SQL and Databases'
  | 'Web Development'
  | 'Debugging and Optimization'
  | 'Company-Style Coding Assessments';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemKind = 'algorithm' | 'sql' | 'web';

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

export interface WorkedExample {
  input: string;
  output: string;
  explanation: string;
}

export interface AlgorithmTestCase {
  id: string;
  label: string;
  args: unknown[];
  expected?: unknown;
  hidden?: boolean;
  note?: string;
}

export interface SqlDataset {
  id: string;
  label: string;
  setupSql: string;
  expectedColumns: string[];
  expectedRows: unknown[][];
  orderMatters?: boolean;
  hidden?: boolean;
}

export interface WebCheckSpec {
  id: string;
  label: string;
  viewportWidth?: number;
  description: string;
  hidden?: boolean;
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

export interface ProblemDefinition {
  id: number;
  slug: string;
  title: string;
  category: ProblemCategory;
  topic: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  kind: ProblemKind;
  functionName?: string;
  harnessType?: 'standard' | 'gradebook' | 'linked_list' | 'binary_tree' | 'request_counter';
  validatorType?: 'deep_equal' | 'pair_sum_indices' | 'dependency_build_order';
  statement: string;
  ioSpecification: string;
  constraints: string[];
  examples: WorkedExample[];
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
  sqlDatasets?: SqlDataset[];
  webChecks?: WebCheckSpec[];
  tests?: AlgorithmTestCase[];
  editorial: ProblemEditorial;
  prerequisites?: string[];
  recommendedFollowUpSlug?: string;
  recommendedFollowUpReason?: string;
  relatedBugCategories?: BugCategory[];
  similarSolvedExample?: {
    title: string;
    concept: string;
    summary: string;
    code: string;
  };
}

export interface PublicProblemSummary {
  id: number;
  slug: string;
  title: string;
  category: ProblemCategory;
  topic: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  kind: ProblemKind;
  supportedLanguages: LanguageId[];
  executableLanguages: LanguageId[];
  status: 'not_started' | 'attempted' | 'solved' | 'needs_revision';
  bestAssistance: 'independent' | 'hint_assisted' | 'solution_revealed' | null;
  attemptsCount: number;
  isFeaturedDemo: boolean;
}

export interface PublicProblemDetail extends Omit<ProblemDefinition, 'tests' | 'sqlDatasets' | 'editorial'> {
  visibleTests: AlgorithmTestCase[];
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
  editorialUnlocked: boolean;
  editorial?: ProblemEditorial;
  status: 'not_started' | 'attempted' | 'solved' | 'needs_revision';
  bestAssistance: 'independent' | 'hint_assisted' | 'solution_revealed' | null;
  attemptsCount: number;
  solutionRevealed: boolean;
}
