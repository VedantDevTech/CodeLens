export type ContestCategory =
  | 'weekly'
  | 'monthly'
  | 'olympiad'
  | 'company_mock'
  | 'employer_hosted';

export interface ContestEvent {
  id: string;
  title: string;
  category: ContestCategory;
  tierLabel: string;
  isDemoEvent: boolean;
  status: 'upcoming' | 'open_practice' | 'completed_demo';
  durationMinutes: number;
  startLabel: string;
  rulesSummary: string;
  scoringRules: string;
  problemSlugs: string[];
  maxScore: number;
  sampleLeaderboard: Array<{
    rank: number;
    handle: string;
    score: number;
    timeMinutes: number;
    mode: 'ranked' | 'practice';
    isDemo: boolean;
  }>;
  editorialNotes: string;
}

export const CONTEST_EVENTS: ContestEvent[] = [
  {
    id: 'weekly-sprint-42',
    title: 'CodeLens Weekly Contest #42 (Demo Event)',
    category: 'weekly',
    tierLabel: 'Weekly Contest · Demo Event',
    isDemoEvent: true,
    status: 'open_practice',
    durationMinutes: 60,
    startLabel: 'Open Demo Round · 60 min',
    rulesSummary:
      'Practice mode enables Gemini Live Coach. Ranked mode disables Gemini assistance and enables an external paste restriction inside the editor (note: paste restriction is a workspace rule, not proof that no outside help was used).',
    scoringRules: '100 pts per problem (300 pts total). Ties broken by earliest final accepted submission.',
    problemSlugs: ['second-distinct-maximum', 'valid-brackets', 'pune-metro-platforms'],
    maxScore: 300,
    sampleLeaderboard: [
      { rank: 1, handle: 'ananya_dev (Demo)', score: 300, timeMinutes: 24, mode: 'ranked', isDemo: true },
      { rank: 2, handle: 'rohan_cp (Demo)', score: 300, timeMinutes: 31, mode: 'ranked', isDemo: true },
      { rank: 3, handle: 'meera_sql (Demo)', score: 200, timeMinutes: 29, mode: 'ranked', isDemo: true },
    ],
    editorialNotes:
      'Key takeaways: skip duplicates cleanly in Second Distinct Maximum, validate empty stack before popping in Valid Brackets, and process departures before arrivals at equal timestamps in Pune Metro Platforms.',
  },
  {
    id: 'monthly-championship-dec',
    title: 'December Algorithmic Championship (Demo Event)',
    category: 'monthly',
    tierLabel: 'Monthly Championship · Demo Event',
    isDemoEvent: true,
    status: 'open_practice',
    durationMinutes: 90,
    startLabel: 'Monthly Cup · 90 min',
    rulesSummary:
      'Four-problem endurance round covering prefix sums, interval scheduling, binary search on answer, and topological ordering.',
    scoringRules: '100 pts per problem (400 pts total). Incorrect submissions add 5 minutes tie-break penalty in Ranked mode.',
    problemSlugs: [
      'range-sum-queries',
      'maximum-compatible-events',
      'minimum-maximum-workload',
      'dependency-build-order',
    ],
    maxScore: 400,
    sampleLeaderboard: [
      { rank: 1, handle: 'vikram_algo (Demo)', score: 400, timeMinutes: 58, mode: 'ranked', isDemo: true },
      { rank: 2, handle: 'tara_codes (Demo)', score: 300, timeMinutes: 46, mode: 'ranked', isDemo: true },
    ],
    editorialNotes:
      'Focus on monotonic feasibility in Minimum Maximum Workload and Kahn’s in-degree queue for Dependency Build Order.',
  },
  {
    id: 'olympiad-national-qualifier',
    title: 'National Computing Olympiad — Qualifier Round (Demo Event)',
    category: 'olympiad',
    tierLabel: 'State / National / International Olympiad · Demo Event',
    isDemoEvent: true,
    status: 'open_practice',
    durationMinutes: 120,
    startLabel: 'Qualifier Track · 120 min',
    rulesSummary:
      'Olympiad-format evaluation emphasizing O(n log n) scaling and integer-safe modular arithmetic. Simulated qualification threshold: >= 200 / 300 in Ranked mode.',
    scoringRules: '100 pts per task (300 pts total). Large stress tests enforce asymptotic bounds.',
    problemSlugs: ['count-inversions', 'modular-power', 'shortest-unweighted-path'],
    maxScore: 300,
    sampleLeaderboard: [
      { rank: 1, handle: 'kiran_ioi (Demo)', score: 300, timeMinutes: 64, mode: 'ranked', isDemo: true },
      { rank: 2, handle: 'sana_math (Demo)', score: 200, timeMinutes: 52, mode: 'ranked', isDemo: true },
    ],
    editorialNotes:
      'Count Inversions requires Merge Sort or Fenwick Tree to pass n=25,000; Modular Power requires BigInt to prevent 53-bit float overflow.',
  },
  {
    id: 'company-style-assessment-1',
    title: 'Backend & Systems Mock Assessment (Demo Event)',
    category: 'company_mock',
    tierLabel: 'Company-Style Mock Assessment · Demo Event',
    isDemoEvent: true,
    status: 'open_practice',
    durationMinutes: 75,
    startLabel: 'Original Mock Round · 75 min',
    rulesSummary:
      'Original assessment tasks modeled on practical engineering interviews (not attributed to any specific employer). Ranked mode hides detailed failing inputs until submission.',
    scoringRules: '100 pts per task (300 pts total).',
    problemSlugs: [
      'time-limited-request-counter',
      'most-frequently-used-features',
      'customers-without-orders',
    ],
    maxScore: 300,
    sampleLeaderboard: [
      { rank: 1, handle: 'neha_swe (Demo)', score: 300, timeMinutes: 39, mode: 'ranked', isDemo: true },
      { rank: 2, handle: 'arjun_be (Demo)', score: 200, timeMinutes: 41, mode: 'ranked', isDemo: true },
    ],
    editorialNotes:
      'Watch inclusive window boundaries [t - 59, t] and remember alphabetical ascending tie-breaks while sorting counts descending.',
  },
  {
    id: 'employer-hosted-fullstack',
    title: 'Open Engineering Hiring Challenge — Sample Host (Demo Event)',
    category: 'employer_hosted',
    tierLabel: 'Employer-Hosted Round · Demo Event',
    isDemoEvent: true,
    status: 'upcoming',
    durationMinutes: 60,
    startLabel: 'Scheduled Sample Round · 60 min',
    rulesSummary:
      'Sample employer-hosted challenge combining debugging, SQL aggregation, and accessible front-end UI verification. Clearly labeled as a sample event until an organizer publishes a live round.',
    scoringRules: '100 pts per task (300 pts total). Verified outcomes can optionally be attached to your student-controlled Recruiter Report.',
    problemSlugs: ['duplicate-maximum-bug', 'monthly-revenue', 'sortable-expense-table'],
    maxScore: 300,
    sampleLeaderboard: [
      { rank: 1, handle: 'priya_fs (Demo)', score: 300, timeMinutes: 35, mode: 'ranked', isDemo: true },
    ],
    editorialNotes:
      'Verify numeric vs string sorting on ₹9 / ₹80 / ₹100 and exclude cancelled rows prior to grouping by calendar month.',
  },
];
