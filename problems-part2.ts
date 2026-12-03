import type { ProblemDefinition } from './types.ts';

const ALGO_LANGS = ['javascript', 'typescript', 'python', 'cpp', 'java'] as const;
const ALGO_EXEC = ['javascript', 'typescript'] as const;

export const PROBLEMS_PART_2: ProblemDefinition[] = [
  // =========================================================================
  // C. COMPETITIVE PROGRAMMING (CONTINUED: 22–23)
  // =========================================================================
  {
    id: 22,
    slug: 'maximum-compatible-events',
    title: 'Maximum Compatible Events',
    category: 'Competitive Programming',
    topic: 'Greedy & Interval Scheduling',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'maxCompatibleEvents',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of half-open event intervals [start, end), return the maximum number of non-overlapping events you can attend. Because intervals are half-open, an event ending at time t is compatible with another event starting at time t.',
    ioSpecification: 'Implement maxCompatibleEvents(events) returning the maximum count of compatible events.',
    constraints: ['0 <= events.length <= 200,000', 'start < end for each interval.'],
    examples: [
      { input: 'events = [[1,3],[2,4],[3,5]]', output: '2', explanation: 'Choose [1,3] and [3,5].' },
      { input: 'events = [[1,10],[2,3],[3,4],[4,5]]', output: '3', explanation: 'Skipping the long [1,10] event lets you attend 3 shorter events.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function maxCompatibleEvents(events) {\n  // Return the maximum number of non-overlapping half-open intervals [start, end).\n  \n}\n`,
      typescript: `function maxCompatibleEvents(events: [number, number][]): number {\n  \n}\n`,
      python: `def max_compatible_events(events: list[list[int]]) -> int:\n    pass\n`,
      cpp: `#include <vector>\nint maxCompatibleEvents(std::vector<std::pair<int,int>> events) { return 0; }\n`,
      java: `class Solution {\n    public int maxCompatibleEvents(int[][] events) { return 0; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Half-open touching intervals', args: [[[1, 3], [2, 4], [3, 5]]], expected: 2 },
      { id: 'v2', label: 'Long event spans shorter ones', args: [[[1, 10], [2, 3], [3, 4], [4, 5]]], expected: 3 },
      { id: 'h1', label: 'Empty input', args: [[]], expected: 0, hidden: true },
      { id: 'h2', label: 'Identical intervals', args: [[[2, 5], [2, 5], [2, 5]]], expected: 1, hidden: true },
    ],
    editorial: {
      summary: 'Sort events by end time ascending, then greedily select every event whose start >= lastSelectedEnd.',
      approach: 'Choosing the event that finishes earliest leaves the maximum remaining timeline for future events.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Half-open intervals allow start === lastEnd.', 'Empty input.', 'Sorting by start instead of end fails on [[1,10],[2,3],[3,4]].'],
      optimizedCode: {
        javascript: `function maxCompatibleEvents(events) {\n  const sorted = events.slice().sort((a, b) => a[1] - b[1]);\n  let count = 0, lastEnd = -Infinity;\n  for (const [s, e] of sorted) {\n    if (s >= lastEnd) { count++; lastEnd = e; }\n  }\n  return count;\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'indexing'],
  },

  {
    id: 23,
    slug: 'modular-power',
    title: 'Modular Power',
    category: 'Competitive Programming',
    topic: 'Number Theory & Binary Exponentiation',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'modPow',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Compute (a^b) mod m for integers a >= 0, b >= 0, and m >= 2 using integer-safe binary exponentiation. Return the result as a standard JavaScript number in [0, m - 1]. For large inputs where intermediate products exceed 2^53 - 1, use BigInt internally before converting the final remainder back to Number.',
    ioSpecification: 'Implement modPow(a, b, m) with m >= 2 and b >= 0. Return (a^b) % m as a number.',
    constraints: ['0 <= a <= 10^12', '0 <= b <= 10^12', '2 <= m <= 10^9 + 7', 'Define 0^0 mod m = 1.'],
    examples: [
      { input: 'a = 2, b = 10, m = 1000', output: '24', explanation: '2^10 = 1024; 1024 mod 1000 = 24.' },
      { input: 'a = 7, b = 0, m = 13', output: '1', explanation: 'Any base raised to exponent 0 is 1 mod m (since m >= 2).' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function modPow(a, b, m) {\n  // Compute (a^b) mod m for m >= 2 and b >= 0 using integer-safe BigInt arithmetic.\n  \n}\n`,
      typescript: `function modPow(a: number, b: number, m: number): number {\n  \n}\n`,
      python: `def mod_pow(a: int, b: int, m: int) -> int:\n    pass\n`,
      cpp: `long long modPow(long long a, long long b, long long m) { return 0; }\n`,
      java: `class Solution {\n    public long modPow(long a, long b, long m) { return 0; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Small power mod 1000', args: [2, 10, 1000], expected: 24 },
      { id: 'v2', label: 'Zero exponent', args: [7, 0, 13], expected: 1 },
      { id: 'h1', label: 'Large exponent and prime modulus (requires BigInt)', args: [123456789, 1000000000, 1000000007], expected: 749059958, hidden: true },
      { id: 'h2', label: 'Base zero positive exponent', args: [0, 5, 7], expected: 0, hidden: true },
      { id: 'h3', label: 'Large base exceeding modulus', args: [999999937, 999999936, 999999937], expected: 0, hidden: true },
    ],
    editorial: {
      summary: 'Convert inputs to BigInt and run binary exponentiation (exponentiation by squaring) in O(log b) multiplications.',
      approach: 'In JavaScript, multiplying two 10^9 numbers exceeds Number.MAX_SAFE_INTEGER (9e15), silently losing precision unless BigInt is used.',
      timeComplexity: 'O(log b)',
      spaceComplexity: 'O(1)',
      edgeCases: ['Intermediate overflow beyond 2^53 - 1.', 'b = 0.', 'Base >= m.'],
      optimizedCode: {
        javascript: `function modPow(a, b, m) {\n  let base = BigInt(a) % BigInt(m);\n  let exp = BigInt(b);\n  const mod = BigInt(m);\n  let res = 1n;\n  while (exp > 0n) {\n    if (exp & 1n) res = (res * base) % mod;\n    base = (base * base) % mod;\n    exp >>= 1n;\n  }\n  return Number(res);\n}`,
      },
    },
    relatedBugCategories: ['performance', 'boundary_errors'],
  },

  // =========================================================================
  // D. STORY-BASED PROBLEM SOLVING — 4 QUESTIONS (24–27)
  // =========================================================================
  {
    id: 24,
    slug: 'pune-metro-platforms',
    title: 'Pune Metro Platforms',
    category: 'Story-Based Problem Solving',
    topic: 'Sweep Line & Sorting',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'minMetroPlatforms',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'At Civil Court interchange on the Pune Metro, you are given arrays of train arrival times and corresponding departure times (in HHMM integer format, e.g., 910 for 09:10). Find the minimum number of platforms required so no train ever waits. A platform becomes immediately reusable at the exact departure time (if train A departs at 920 and train B arrives at 920, they can share the same platform).',
    ioSpecification: 'Implement minMetroPlatforms(arrivals, departures) returning an integer.',
    constraints: ['0 <= arrivals.length === departures.length <= 100,000', 'arrivals[i] <= departures[i]', 'Platform is reusable when nextArrival >= departure.'],
    examples: [
      { input: 'arrivals = [900, 910, 920], departures = [930, 920, 950]', output: '2', explanation: 'At 920, the second train departs just as the third train arrives, reusing platform 2.' },
      { input: 'arrivals = [900, 910, 915], departures = [940, 930, 925]', output: '3', explanation: 'All three trains occupy platforms simultaneously at 915.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function minMetroPlatforms(arrivals, departures) {\n  // Return minimum platforms required; a platform is reusable at exact departure time.\n  \n}\n`,
      typescript: `function minMetroPlatforms(arrivals: number[], departures: number[]): number {\n  \n}\n`,
      python: `def min_metro_platforms(arrivals: list[int], departures: list[int]) -> int:\n    pass\n`,
      cpp: `#include <vector>\nint minMetroPlatforms(std::vector<int> arrivals, std::vector<int> departures) { return 0; }\n`,
      java: `class Solution {\n    public int minMetroPlatforms(int[] arrivals, int[] departures) { return 0; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Reuse at exact departure time 920', args: [[900, 910, 920], [930, 920, 950]], expected: 2 },
      { id: 'v2', label: 'All three overlap', args: [[900, 910, 915], [940, 930, 925]], expected: 3 },
      { id: 'h1', label: 'No trains', args: [[], []], expected: 0, hidden: true },
      { id: 'h2', label: 'Unsorted schedule', args: [[1100, 900, 940, 950], [1130, 910, 1200, 1120]], expected: 3, hidden: true },
    ],
    editorial: {
      summary: 'Sort arrivals and departures independently and sweep with two pointers. When arrivals[i] < departures[j], allocate a platform; when departures[j] <= arrivals[i], free a platform first.',
      approach: 'Processing departures <= arrivals before arrivals honors the rule that a platform is reusable at the exact departure time.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Using <= vs < for arrival === departure.', 'Unsorted input arrays.', 'Empty schedule.'],
      optimizedCode: {
        javascript: `function minMetroPlatforms(arrivals, departures) {\n  const arr = arrivals.slice().sort((a, b) => a - b);\n  const dep = departures.slice().sort((a, b) => a - b);\n  let i = 0, j = 0, inUse = 0, best = 0;\n  while (i < arr.length) {\n    if (arr[i] < dep[j]) {\n      inUse++;\n      if (inUse > best) best = inUse;\n      i++;\n    } else {\n      inUse--;\n      j++;\n    }\n  }\n  return best;\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'loop_conditions'],
  },

  {
    id: 25,
    slug: 'campus-shuttle-capacity',
    title: 'Campus Shuttle Capacity',
    category: 'Story-Based Problem Solving',
    topic: 'Sweep Line & Event Ordering',
    difficulty: 'Easy',
    estimatedMinutes: 14,
    kind: 'algorithm',
    functionName: 'evaluateShuttle',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'A campus shuttle makes trips represented as [passengers, startStop, endStop]. At any stop where both pickups and drop-offs occur, drop-offs are processed strictly before pickups. Return an object { peak, exceeded } indicating the peak number of passengers on board at any time and whether peak > capacity.',
    ioSpecification: 'Implement evaluateShuttle(trips, capacity) returning { peak: number, exceeded: boolean }.',
    constraints: ['0 <= trips.length <= 100,000', 'passengers >= 0, startStop < endStop', 'capacity >= 0'],
    examples: [
      { input: 'trips = [[2, 1, 4], [3, 2, 5]], capacity = 4', output: '{ peak: 5, exceeded: true }', explanation: 'Between stops 2 and 4, 2 + 3 = 5 passengers are aboard, exceeding capacity 4.' },
      { input: 'trips = [[3, 1, 3], [4, 3, 5]], capacity = 4', output: '{ peak: 4, exceeded: false }', explanation: 'At stop 3, 3 passengers alight before 4 board, so peak is 4.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function evaluateShuttle(trips, capacity) {\n  // Each trip is [passengers, start, end]. Drop-offs happen before pickups at the same stop.\n  // Return { peak, exceeded }.\n  \n}\n`,
      typescript: `function evaluateShuttle(trips: [number, number, number][], capacity: number): { peak: number; exceeded: boolean } {\n  \n}\n`,
      python: `def evaluate_shuttle(trips: list[list[int]], capacity: int) -> dict:\n    pass\n`,
      cpp: `#include <vector>\nstruct ShuttleResult { int peak; bool exceeded; };\nShuttleResult evaluateShuttle(const std::vector<std::vector<int>>& trips, int capacity) { return {0, false}; }\n`,
      java: `class Solution {\n    public int[] evaluateShuttle(int[][] trips, int capacity) { return new int[]{0, 0}; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Capacity exceeded', args: [[[2, 1, 4], [3, 2, 5]], 4], expected: { peak: 5, exceeded: true } },
      { id: 'v2', label: 'Drop-off before pickup at same stop', args: [[[3, 1, 3], [4, 3, 5]], 4], expected: { peak: 4, exceeded: false } },
      { id: 'h1', label: 'Empty trips', args: [[], 5], expected: { peak: 0, exceeded: false }, hidden: true },
      { id: 'h2', label: 'Exact capacity match not exceeded', args: [[[2, 0, 2], [2, 1, 3], [4, 3, 6]], 4], expected: { peak: 4, exceeded: false }, hidden: true },
    ],
    editorial: {
      summary: 'Convert each trip into two delta events [start, +passengers] and [end, -passengers], sort by stop then delta ascending (negatives first), and track the running sum.',
      approach: 'Sorting negative deltas before positive deltas at equal stops automatically processes drop-offs before pickups.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Same-stop drop-off before pickup.', 'peak === capacity means exceeded is false.'],
      optimizedCode: {
        javascript: `function evaluateShuttle(trips, capacity) {\n  const events = [];\n  for (const [p, s, e] of trips) {\n    events.push([s, p], [e, -p]);\n  }\n  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n  let current = 0, peak = 0;\n  for (const [, delta] of events) {\n    current += delta;\n    if (current > peak) peak = current;\n  }\n  return { peak, exceeded: peak > capacity };\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'indexing'],
  },

  {
    id: 26,
    slug: 'food-stall-tokens',
    title: 'Food Stall Tokens',
    category: 'Story-Based Problem Solving',
    topic: 'Frequency Maps',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'firstUniqueToken',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'A festival food stall logs order tokens as integers in arrival order. Some tokens were scanned more than once due to printer retries. Return the first token in arrival order that appears exactly once in the log, or null if every token appears multiple times.',
    ioSpecification: 'Implement firstUniqueToken(tokens) returning the first unique integer token or null.',
    constraints: ['0 <= tokens.length <= 200,000', 'Tokens can be any integer (including 0 or negative).'],
    examples: [
      { input: 'tokens = [12, 15, 12, 18, 15, 21]', output: '18', explanation: '12 and 15 repeat; 18 is the first token appearing once.' },
      { input: 'tokens = [4, 4, 9, 9]', output: 'null', explanation: 'No token appears once.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function firstUniqueToken(tokens) {\n  // Return the first token appearing exactly once, or null.\n  \n}\n`,
      typescript: `function firstUniqueToken(tokens: number[]): number | null {\n  \n}\n`,
      python: `def first_unique_token(tokens: list[int]) -> int | None:\n    pass\n`,
      cpp: `#include <optional>\n#include <vector>\nstd::optional<int> firstUniqueToken(const std::vector<int>& tokens) { return std::nullopt; }\n`,
      java: `class Solution {\n    public Integer firstUniqueToken(int[] tokens) { return null; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Festival token queue', args: [[12, 15, 12, 18, 15, 21]], expected: 18 },
      { id: 'v2', label: 'No unique token', args: [[4, 4, 9, 9]], expected: null },
      { id: 'h1', label: 'Token zero is valid', args: [[5, 0, 5]], expected: 0, hidden: true },
      { id: 'h2', label: 'Empty log', args: [[]], expected: null, hidden: true },
    ],
    editorial: {
      summary: 'Count frequencies in a Map during the first pass, then return the first token whose count is 1 in the second pass.',
      approach: 'Preserve arrival order by scanning the original tokens array rather than assuming key order.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Token 0 is falsy in JS; return explicitly.', 'Empty array.'],
      optimizedCode: {
        javascript: `function firstUniqueToken(tokens) {\n  const freq = new Map();\n  for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);\n  for (const t of tokens) if (freq.get(t) === 1) return t;\n  return null;\n}`,
      },
    },
    relatedBugCategories: ['duplicates', 'boundary_errors'],
  },

  {
    id: 27,
    slug: 'workshop-seat-allocation',
    title: 'Workshop Seat Allocation',
    category: 'Story-Based Problem Solving',
    topic: 'Sets & Queues',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'allocateSeats',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Students submit registration IDs for a workshop with a fixed seat limit. Allocate seats strictly in first-come registration order while ignoring any repeat registrations from an already-seen student. Students beyond the seat limit are placed on the waitlist in first-come order.',
    ioSpecification: 'Implement allocateSeats(registrations, seats) returning { admitted: string[], waitlist: string[] }.',
    constraints: ['0 <= registrations.length <= 100,000', '0 <= seats <= 100,000'],
    examples: [
      { input: 'registrations = ["A","B","A","C","D"], seats = 2', output: '{ admitted: ["A","B"], waitlist: ["C","D"] }', explanation: 'The second "A" is ignored; A and B are admitted, C and D are waitlisted.' },
      { input: 'registrations = ["X","X"], seats = 0', output: '{ admitted: [], waitlist: ["X"] }', explanation: 'With 0 seats, the deduplicated registrant goes to the waitlist.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function allocateSeats(registrations, seats) {\n  // Deduplicate registrations in arrival order and return { admitted, waitlist }.\n  \n}\n`,
      typescript: `function allocateSeats(registrations: string[], seats: number): { admitted: string[]; waitlist: string[] } {\n  \n}\n`,
      python: `def allocate_seats(registrations: list[str], seats: int) -> dict:\n    pass\n`,
      cpp: `#include <vector>\n#include <string>\nstruct Allocation { std::vector<std::string> admitted; std::vector<std::string> waitlist; };\nAllocation allocateSeats(const std::vector<std::string>& regs, int seats) { return {}; }\n`,
      java: `import java.util.*;\nclass Solution {\n    public Map<String, List<String>> allocateSeats(List<String> regs, int seats) { return new HashMap<>(); }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Duplicate ignored before waitlist', args: [['A', 'B', 'A', 'C', 'D'], 2], expected: { admitted: ['A', 'B'], waitlist: ['C', 'D'] } },
      { id: 'v2', label: 'Zero seats', args: [['X', 'X'], 0], expected: { admitted: [], waitlist: ['X'] } },
      { id: 'h1', label: 'Repeat among waitlisted students', args: [['A', 'B', 'C', 'C', 'D', 'B'], 1], expected: { admitted: ['A'], waitlist: ['B', 'C', 'D'] }, hidden: true },
      { id: 'h2', label: 'More seats than students', args: [['M', 'N'], 5], expected: { admitted: ['M', 'N'], waitlist: [] }, hidden: true },
    ],
    editorial: {
      summary: 'Use a Set to skip previously seen IDs; push unique IDs to admitted while admitted.length < seats, else to waitlist.',
      approach: 'Deduplicating into a Set guarantees a waitlisted student is never listed twice either.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Duplicate registrations after seats fill up.', 'seats === 0.'],
      optimizedCode: {
        javascript: `function allocateSeats(registrations, seats) {\n  const seen = new Set();\n  const admitted = [];\n  const waitlist = [];\n  for (const id of registrations) {\n    if (seen.has(id)) continue;\n    seen.add(id);\n    if (admitted.length < seats) admitted.push(id);\n    else waitlist.push(id);\n  }\n  return { admitted, waitlist };\n}`,
      },
    },
    relatedBugCategories: ['duplicates', 'boundary_errors'],
  },

  // =========================================================================
  // E. SQL AND DATABASES — 5 QUESTIONS (28–32)
  // =========================================================================
  {
    id: 28,
    slug: 'customers-without-orders',
    title: 'Customers Without Orders',
    category: 'SQL and Databases',
    topic: 'LEFT JOIN & NULL Filtering',
    difficulty: 'Easy',
    estimatedMinutes: 12,
    kind: 'sql',
    statement:
      'Given tables customers(id, name) and orders(id, customer_id, amount), write a SQL query that returns the id and name of every customer who has placed zero orders, ordered by id ascending.',
    ioSpecification: 'Return columns: id, name (ordered by id ASC). Query is evaluated on both the sample dataset and a hidden alternate dataset.',
    constraints: ['A customer may have multiple orders or zero orders.', 'Hard-coded values will fail on the alternate evaluation dataset.'],
    examples: [
      { input: 'customers: (1, Asha), (2, Rohan), (3, Meera); orders for customer_id 1 (twice) and 3', output: '[(2, "Rohan")]', explanation: 'Rohan has zero rows in orders.' },
      { input: 'All customers have at least one order', output: '[] (0 rows)', explanation: 'Empty result set.' },
    ],
    supportedLanguages: ['sql'],
    executableLanguages: ['sql'],
    starterCode: {
      sql: `-- Return id, name of customers with zero orders, ordered by id ASC\nSELECT c.id, c.name\nFROM customers c\n-- Complete your query below\n`,
    },
    sqlSchemaDescription: 'customers(id INTEGER PRIMARY KEY, name TEXT)\norders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER)',
    sqlDatasets: [
      {
        id: 'sample',
        label: 'Primary Dataset',
        setupSql: `
          CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
          CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER);
          INSERT INTO customers VALUES (1, 'Asha'), (2, 'Rohan'), (3, 'Meera'), (4, 'Kabir');
          INSERT INTO orders VALUES (101, 1, 500), (102, 1, 250), (103, 3, 900);
        `,
        expectedColumns: ['id', 'name'],
        expectedRows: [
          [2, 'Rohan'],
          [4, 'Kabir'],
        ],
        orderMatters: true,
      },
      {
        id: 'alt_hidden',
        label: 'Alternate Evaluation Dataset',
        hidden: true,
        setupSql: `
          CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
          CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER);
          INSERT INTO customers VALUES (10, 'Neha'), (11, 'Vikram'), (12, 'Priya');
          INSERT INTO orders VALUES (201, 10, 120), (202, 12, 340), (203, 12, 80);
        `,
        expectedColumns: ['id', 'name'],
        expectedRows: [[11, 'Vikram']],
        orderMatters: true,
      },
    ],
    editorial: {
      summary: 'LEFT JOIN customers to orders on c.id = o.customer_id and keep only rows WHERE o.id IS NULL.',
      approach: 'Alternatively use NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id), which also handles NULL customer_ids safely.',
      timeComplexity: 'O(C + O) with an index on orders.customer_id.',
      spaceComplexity: 'O(1) streaming join.',
      edgeCases: ['Customers with multiple orders.', 'NOT IN fails if orders.customer_id contains NULL; LEFT JOIN / NOT EXISTS avoids that pitfall.'],
      optimizedCode: {
        sql: `SELECT c.id, c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL\nORDER BY c.id ASC;`,
      },
    },
    relatedBugCategories: ['sql_joins', 'boundary_errors'],
  },

  {
    id: 29,
    slug: 'top-earner-per-department',
    title: 'Top Earner per Department',
    category: 'SQL and Databases',
    topic: 'Window Functions & Ties',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'sql',
    statement:
      'Given employees(id, name, department, salary), return every employee tied for the highest salary within their department. Output columns: department, name, salary ordered by department ASC, name ASC.',
    ioSpecification: 'Return columns: department, name, salary ordered by department ASC, name ASC.',
    constraints: ['Multiple employees may tie for the highest salary in a department — include all tied earners.'],
    examples: [
      { input: 'Engineering: Ananya (140k), Dev (140k), Kiran (120k)', output: 'Engineering | Ananya | 140000 and Engineering | Dev | 140000', explanation: 'Both tied top earners are returned.' },
      { input: 'Design: Tara (115k)', output: 'Design | Tara | 115000', explanation: 'Single employee is top earner.' },
    ],
    supportedLanguages: ['sql'],
    executableLanguages: ['sql'],
    starterCode: {
      sql: `-- Return department, name, salary for all employees tied for highest salary in each department\n-- Order by department ASC, name ASC\nSELECT department, name, salary\nFROM employees\n`,
    },
    sqlSchemaDescription: 'employees(id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER)',
    sqlDatasets: [
      {
        id: 'sample',
        label: 'Primary Dataset (With Tie)',
        setupSql: `
          CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees VALUES
            (1, 'Ananya', 'Engineering', 140000),
            (2, 'Dev', 'Engineering', 140000),
            (3, 'Kiran', 'Engineering', 120000),
            (4, 'Tara', 'Design', 115000),
            (5, 'Omar', 'Design', 105000),
            (6, 'Sana', 'Data', 130000);
        `,
        expectedColumns: ['department', 'name', 'salary'],
        expectedRows: [
          ['Data', 'Sana', 130000],
          ['Design', 'Tara', 115000],
          ['Engineering', 'Ananya', 140000],
          ['Engineering', 'Dev', 140000],
        ],
        orderMatters: true,
      },
      {
        id: 'alt_hidden',
        label: 'Alternate Evaluation Dataset',
        hidden: true,
        setupSql: `
          CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees VALUES
            (1, 'Riya', 'Ops', 90000),
            (2, 'Arjun', 'Ops', 95000),
            (3, 'Zoya', 'Ops', 95000),
            (4, 'Nikhil', 'Product', 125000);
        `,
        expectedColumns: ['department', 'name', 'salary'],
        expectedRows: [
          ['Ops', 'Arjun', 95000],
          ['Ops', 'Zoya', 95000],
          ['Product', 'Nikhil', 125000],
        ],
        orderMatters: true,
      },
    ],
    editorial: {
      summary: 'Use DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) or join against GROUP BY department MAX(salary).',
      approach: 'ROW_NUMBER() drops ties; DENSE_RANK() = 1 or RANK() = 1 preserves all tied top earners.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Salary ties within a department.', 'Departments with a single employee.'],
      optimizedCode: {
        sql: `WITH ranked AS (\n  SELECT department, name, salary,\n         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT department, name, salary\nFROM ranked\nWHERE rnk = 1\nORDER BY department ASC, name ASC;`,
      },
    },
    relatedBugCategories: ['sql_joins', 'duplicates'],
  },

  {
    id: 30,
    slug: 'monthly-revenue',
    title: 'Monthly Revenue',
    category: 'SQL and Databases',
    topic: 'Aggregation & Date Grouping',
    difficulty: 'Easy',
    estimatedMinutes: 12,
    kind: 'sql',
    statement:
      'Given orders(id, order_date, status, amount) where order_date is stored as ISO text YYYY-MM-DD, compute total revenue per calendar month (formatted YYYY-MM) strictly for orders with status = \'completed\' (excluding \'cancelled\' and any other status). Order results by month ASC.',
    ioSpecification: 'Return columns: month (YYYY-MM), total_revenue ordered by month ASC.',
    constraints: ['Exclude status = "cancelled".', 'Month format must be YYYY-MM (e.g., 2026-01).'],
    examples: [
      { input: '2026-01 completed (100, 250), 2026-01 cancelled (900), 2026-02 completed (400)', output: '2026-01 | 350 and 2026-02 | 400', explanation: 'Cancelled 900 is excluded.' },
      { input: 'A month with only cancelled orders', output: 'Omitted from output', explanation: 'Filtering WHERE status = "completed" before GROUP BY excludes cancelled-only months.' },
    ],
    supportedLanguages: ['sql'],
    executableLanguages: ['sql'],
    starterCode: {
      sql: `-- Return month (YYYY-MM) and total_revenue for completed orders, ordered by month ASC\nSELECT substr(order_date, 1, 7) AS month,\n       SUM(amount) AS total_revenue\nFROM orders\n`,
    },
    sqlSchemaDescription: 'orders(id INTEGER PRIMARY KEY, order_date TEXT, status TEXT, amount INTEGER)',
    sqlDatasets: [
      {
        id: 'sample',
        label: 'Primary Dataset',
        setupSql: `
          CREATE TABLE orders (id INTEGER PRIMARY KEY, order_date TEXT, status TEXT, amount INTEGER);
          INSERT INTO orders VALUES
            (1, '2026-01-05', 'completed', 100),
            (2, '2026-01-19', 'completed', 250),
            (3, '2026-01-21', 'cancelled', 900),
            (4, '2026-02-02', 'completed', 400),
            (5, '2026-03-10', 'cancelled', 300);
        `,
        expectedColumns: ['month', 'total_revenue'],
        expectedRows: [
          ['2026-01', 350],
          ['2026-02', 400],
        ],
        orderMatters: true,
      },
      {
        id: 'alt_hidden',
        label: 'Alternate Evaluation Dataset',
        hidden: true,
        setupSql: `
          CREATE TABLE orders (id INTEGER PRIMARY KEY, order_date TEXT, status TEXT, amount INTEGER);
          INSERT INTO orders VALUES
            (1, '2026-04-01', 'completed', 550),
            (2, '2026-04-15', 'cancelled', 200),
            (3, '2026-05-03', 'completed', 125),
            (4, '2026-05-20', 'completed', 275);
        `,
        expectedColumns: ['month', 'total_revenue'],
        expectedRows: [
          ['2026-04', 550],
          ['2026-05', 400],
        ],
        orderMatters: true,
      },
    ],
    editorial: {
      summary: 'Filter WHERE status = \'completed\', group by substr(order_date, 1, 7) (or strftime(\'%Y-%m\', order_date)), sum amount, and order by month ASC.',
      approach: 'Filtering in WHERE prior to GROUP BY avoids emitting 0-sum rows for cancelled-only months.',
      timeComplexity: 'O(n log m)',
      spaceComplexity: 'O(m)',
      edgeCases: ['Cancelled-only months.', 'Lexicographical ordering works cleanly on YYYY-MM.'],
      optimizedCode: {
        sql: `SELECT substr(order_date, 1, 7) AS month,\n       SUM(amount) AS total_revenue\nFROM orders\nWHERE status = 'completed'\nGROUP BY substr(order_date, 1, 7)\nORDER BY month ASC;`,
      },
    },
    relatedBugCategories: ['sql_joins', 'boundary_errors'],
  },

  {
    id: 31,
    slug: 'consecutive-login-days',
    title: 'Consecutive Login Days',
    category: 'SQL and Databases',
    topic: 'Gaps & Islands / Window Functions',
    difficulty: 'Hard',
    estimatedMinutes: 20,
    kind: 'sql',
    statement:
      'Given logins(user_id, login_date) where login_date is YYYY-MM-DD, return the distinct user_ids of users who logged in on three or more consecutive calendar days. Multiple logins on the same calendar day count only once. Order by user_id ASC.',
    ioSpecification: 'Return column: user_id ordered by user_id ASC.',
    constraints: ['Multiple logins by the same user on the same day must be deduplicated first.'],
    examples: [
      { input: 'User 1 logs in 2026-05-01, 2026-05-02, 2026-05-03; User 2 logs in 2026-05-01 (twice) and 2026-05-02', output: '[1]', explanation: 'User 1 has 3 consecutive days; User 2 only has 2 distinct days.' },
      { input: 'User 3 logs in 2026-05-01, 2026-05-02, 2026-05-04', output: '[]', explanation: 'Gap on May 3 breaks the streak.' },
    ],
    supportedLanguages: ['sql'],
    executableLanguages: ['sql'],
    starterCode: {
      sql: `-- Return distinct user_id with >= 3 consecutive calendar login days, ordered by user_id ASC\nWITH distinct_days AS (\n  SELECT DISTINCT user_id, login_date\n  FROM logins\n)\nSELECT user_id FROM distinct_days\n`,
    },
    sqlSchemaDescription: 'logins(user_id INTEGER, login_date TEXT)',
    sqlDatasets: [
      {
        id: 'sample',
        label: 'Primary Dataset (With Duplicate Same-Day Logins)',
        setupSql: `
          CREATE TABLE logins (user_id INTEGER, login_date TEXT);
          INSERT INTO logins VALUES
            (1, '2026-05-01'), (1, '2026-05-02'), (1, '2026-05-03'),
            (2, '2026-05-01'), (2, '2026-05-01'), (2, '2026-05-02'),
            (3, '2026-05-01'), (3, '2026-05-02'), (3, '2026-05-04'),
            (4, '2026-05-10'), (4, '2026-05-11'), (4, '2026-05-11'), (4, '2026-05-12'), (4, '2026-05-13');
        `,
        expectedColumns: ['user_id'],
        expectedRows: [[1], [4]],
        orderMatters: true,
      },
      {
        id: 'alt_hidden',
        label: 'Alternate Evaluation Dataset',
        hidden: true,
        setupSql: `
          CREATE TABLE logins (user_id INTEGER, login_date TEXT);
          INSERT INTO logins VALUES
            (7, '2026-06-29'), (7, '2026-06-30'), (7, '2026-07-01'),
            (8, '2026-06-01'), (8, '2026-06-01'), (8, '2026-06-01');
        `,
        expectedColumns: ['user_id'],
        expectedRows: [[7]],
        orderMatters: true,
      },
    ],
    editorial: {
      summary: 'Deduplicate (user_id, login_date), then compare LEAD(login_date, 2) against date(login_date, \'+2 day\') — or subtract ROW_NUMBER() from julianday(login_date) to group consecutive islands.',
      approach: 'Using SQLite date(login_date, \'+2 day\') handles month rollovers like June 30 -> July 1 accurately.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Duplicate same-day logins.', 'Month boundary rollovers (June 29, 30, July 1).'],
      optimizedCode: {
        sql: `WITH distinct_days AS (\n  SELECT DISTINCT user_id, login_date\n  FROM logins\n),\nstreaks AS (\n  SELECT user_id, login_date,\n         LEAD(login_date, 2) OVER (PARTITION BY user_id ORDER BY login_date) AS plus_two\n  FROM distinct_days\n)\nSELECT DISTINCT user_id\nFROM streaks\nWHERE plus_two = date(login_date, '+2 day')\nORDER BY user_id ASC;`,
      },
    },
    relatedBugCategories: ['duplicates', 'sql_joins'],
  },

  {
    id: 32,
    slug: 'second-distinct-salary',
    title: 'Second Distinct Salary',
    category: 'SQL and Databases',
    topic: 'Subqueries & NULL Handling',
    difficulty: 'Medium',
    estimatedMinutes: 12,
    kind: 'sql',
    statement:
      'Given salaries(id, amount), write a SQL query returning a single row with column second_highest_salary containing the second-highest distinct salary, or NULL if fewer than two distinct salaries exist.',
    ioSpecification: 'Return exactly 1 row with column: second_highest_salary (integer or NULL).',
    constraints: ['Must return 1 row with NULL (not 0 rows!) when fewer than two distinct salaries exist.'],
    examples: [
      { input: 'salaries: 100, 200, 200, 300', output: '200', explanation: 'Distinct salaries are 300, 200, 100; second highest is 200.' },
      { input: 'salaries: 150, 150', output: 'NULL (1 row)', explanation: 'Only one distinct salary exists.' },
    ],
    supportedLanguages: ['sql'],
    executableLanguages: ['sql'],
    starterCode: {
      sql: `-- Return a single row with column second_highest_salary (or NULL if it does not exist)\nSELECT (\n  SELECT DISTINCT amount\n  FROM salaries\n  -- Complete subquery\n) AS second_highest_salary;\n`,
    },
    sqlSchemaDescription: 'salaries(id INTEGER PRIMARY KEY, amount INTEGER)',
    sqlDatasets: [
      {
        id: 'sample',
        label: 'Primary Dataset (With Duplicate Max)',
        setupSql: `
          CREATE TABLE salaries (id INTEGER PRIMARY KEY, amount INTEGER);
          INSERT INTO salaries VALUES (1, 100), (2, 200), (3, 300), (4, 300);
        `,
        expectedColumns: ['second_highest_salary'],
        expectedRows: [[200]],
        orderMatters: true,
      },
      {
        id: 'alt_single_hidden',
        label: 'Alternate Dataset (All Identical -> Single NULL Row)',
        hidden: true,
        setupSql: `
          CREATE TABLE salaries (id INTEGER PRIMARY KEY, amount INTEGER);
          INSERT INTO salaries VALUES (1, 500), (2, 500);
        `,
        expectedColumns: ['second_highest_salary'],
        expectedRows: [[null]],
        orderMatters: true,
      },
    ],
    editorial: {
      summary: 'Wrap SELECT DISTINCT amount FROM salaries ORDER BY amount DESC LIMIT 1 OFFSET 1 inside a scalar SELECT (...) AS second_highest_salary.',
      approach: 'A scalar subquery automatically yields a single NULL row when the inner query returns 0 rows.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Returning 0 rows instead of 1 NULL row.', 'Forgetting DISTINCT when the top salary appears twice.'],
      optimizedCode: {
        sql: `SELECT (\n  SELECT DISTINCT amount\n  FROM salaries\n  ORDER BY amount DESC\n  LIMIT 1 OFFSET 1\n) AS second_highest_salary;`,
      },
    },
    relatedBugCategories: ['duplicates', 'boundary_errors'],
  },

  // =========================================================================
  // F. WEB DEVELOPMENT — 4 QUESTIONS (33–36)
  // =========================================================================
  {
    id: 33,
    slug: 'responsive-product-grid',
    title: 'Responsive Product Grid',
    category: 'Web Development',
    topic: 'Responsive CSS Grid',
    difficulty: 'Easy',
    estimatedMinutes: 15,
    kind: 'web',
    statement:
      'Build a responsive product catalog grid inside #product-grid that displays 1 column below 600px, 2 columns from 600px to 899px, and 3 columns at 900px or above. The evaluator renders your solution inside isolated viewports at 375px, 768px, and 1024px and inspects computed grid column geometry.',
    ioSpecification: 'Style #product-grid and its .product-card items using CSS Grid media queries at 600px and 900px.',
    constraints: ['Viewport 375px -> 1 column.', 'Viewport 768px -> 2 columns.', 'Viewport 1024px -> 3 columns.', 'Keep all 6 .product-card elements visible without horizontal overflow.'],
    examples: [
      { input: 'Viewport width = 375px', output: '1 card per row', explanation: 'Below 600px breakpoint.' },
      { input: 'Viewport width = 768px / 1024px', output: '2 cards / 3 cards per row', explanation: 'Breakpoints at 600px and 900px.' },
    ],
    supportedLanguages: ['html_css_js'],
    executableLanguages: ['html_css_js'],
    starterCode: {},
    webStarter: {
      html: `<main class="catalog">\n  <h1>Hardware Catalog</h1>\n  <section id="product-grid">\n    <article class="product-card"><h3>Mechanical Keyset</h3><p>₹3,400</p></article>\n    <article class="product-card"><h3>USB-C Dock</h3><p>₹4,900</p></article>\n    <article class="product-card"><h3>Desk Lamp</h3><p>₹2,150</p></article>\n    <article class="product-card"><h3>Monitor Stand</h3><p>₹2,800</p></article>\n    <article class="product-card"><h3>Precision Mouse</h3><p>₹3,200</p></article>\n    <article class="product-card"><h3>Studio Mic</h3><p>₹6,500</p></article>\n  </section>\n</main>`,
      css: `* { box-sizing: border-box; }\nbody { margin: 0; font-family: system-ui, sans-serif; padding: 16px; background: #f8fafc; color: #0f172a; }\n#product-grid {\n  display: grid;\n  gap: 16px;\n  /* TODO: 1 column below 600px, 2 columns 600px-899px, 3 columns >= 900px */\n  grid-template-columns: 1fr;\n}\n.product-card {\n  background: #ffffff;\n  border: 1px solid #cbd5e1;\n  border-radius: 8px;\n  padding: 16px;\n}`,
      js: `// Pure CSS media queries are sufficient for this layout task.\n`,
    },
    webChecks: [
      { id: 'w375', label: '375px viewport renders 1 column', viewportWidth: 375, description: 'Measures grid-template-columns track count at 375px.' },
      { id: 'w768', label: '768px viewport renders 2 columns', viewportWidth: 768, description: 'Measures grid-template-columns track count at 768px.' },
      { id: 'w1024', label: '1024px viewport renders 3 columns', viewportWidth: 1024, description: 'Measures grid-template-columns track count at 1024px.' },
      { id: 'w599', label: 'Boundary 599px stays 1 column', viewportWidth: 599, description: 'Verifies breakpoint starts strictly at 600px.', hidden: true },
    ],
    editorial: {
      summary: 'Use mobile-first CSS Grid: 1fr by default, @media (min-width: 600px) { repeat(2, minmax(0, 1fr)) }, and @media (min-width: 900px) { repeat(3, minmax(0, 1fr)) }.',
      approach: 'minmax(0, 1fr) prevents wide children from expanding tracks unevenly.',
      timeComplexity: 'N/A (CSS layout)',
      spaceComplexity: 'N/A',
      edgeCases: ['599px vs 600px exact boundary.', '899px vs 900px exact boundary.'],
      optimizedCode: {},
      webReference: {
        html: `<main class="catalog">\n  <h1>Hardware Catalog</h1>\n  <section id="product-grid">\n    <article class="product-card"><h3>Mechanical Keyset</h3><p>₹3,400</p></article>\n    <article class="product-card"><h3>USB-C Dock</h3><p>₹4,900</p></article>\n    <article class="product-card"><h3>Desk Lamp</h3><p>₹2,150</p></article>\n    <article class="product-card"><h3>Monitor Stand</h3><p>₹2,800</p></article>\n    <article class="product-card"><h3>Precision Mouse</h3><p>₹3,200</p></article>\n    <article class="product-card"><h3>Studio Mic</h3><p>₹6,500</p></article>\n  </section>\n</main>`,
        css: `* { box-sizing: border-box; }\nbody { margin: 0; font-family: system-ui, sans-serif; padding: 16px; background: #f8fafc; color: #0f172a; }\n#product-grid {\n  display: grid;\n  gap: 16px;\n  grid-template-columns: minmax(0, 1fr);\n}\n@media (min-width: 600px) {\n  #product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n}\n@media (min-width: 900px) {\n  #product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n}\n.product-card {\n  background: #ffffff;\n  border: 1px solid #cbd5e1;\n  border-radius: 8px;\n  padding: 16px;\n}`,
        js: '',
      },
    },
    relatedBugCategories: ['boundary_errors', 'language_syntax'],
  },

  {
    id: 34,
    slug: 'accessible-signup-form',
    title: 'Accessible Sign-up Form',
    category: 'Web Development',
    topic: 'Form Validation & Accessibility',
    difficulty: 'Medium',
    estimatedMinutes: 18,
    kind: 'web',
    statement:
      'Build an accessible sign-up form (#signup-form) with associated <label for="..."> elements for #email and #password, client-side email validation, an 8-character minimum password check, and keyboard-accessible error feedback (role="alert" or aria-live="polite" plus aria-invalid="true" on failing fields). After an invalid submit, preserve the user’s valid field entries.',
    ioSpecification: 'Use IDs #signup-form, #email, #password, #form-status. Prevent default submit and display errors cleanly.',
    constraints: ['Labels must programmatically associate with inputs.', 'Password must be >= 8 characters.', 'Valid email must remain intact when password fails validation.'],
    examples: [
      { input: 'email = "dev@codelens.edu", password = "short"', output: 'Error shown for password; email value remains "dev@codelens.edu"', explanation: 'Valid entries are preserved on failed submit.' },
      { input: 'email = "dev@codelens.edu", password = "strongpass"', output: 'Success confirmation in #form-status', explanation: 'Both validations pass.' },
    ],
    supportedLanguages: ['html_css_js'],
    executableLanguages: ['html_css_js'],
    starterCode: {},
    webStarter: {
      html: `<form id="signup-form" novalidate>\n  <h2>Create Student Account</h2>\n  <div class="field">\n    <label for="email">Email address</label>\n    <input id="email" name="email" type="email" autocomplete="email" />\n    <p id="email-error" class="error" role="alert"></p>\n  </div>\n  <div class="field">\n    <label for="password">Password (min 8 chars)</label>\n    <input id="password" name="password" type="password" />\n    <p id="password-error" class="error" role="alert"></p>\n  </div>\n  <button type="submit">Sign up</button>\n  <div id="form-status" role="status" aria-live="polite"></div>\n</form>`,
      css: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }\nform { max-width: 380px; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 20px; }\n.field { margin-bottom: 14px; display: flex; flex-direction: column; gap: 4px; }\ninput { padding: 8px 10px; border: 1px solid #94a3b8; border-radius: 6px; }\n.error { color: #b91c1c; font-size: 13px; margin: 2px 0 0; min-height: 18px; }\nbutton { background: #4f46e5; color: #fff; border: 0; border-radius: 6px; padding: 10px 16px; cursor: pointer; }`,
      js: `const form = document.getElementById('signup-form');\n// TODO: Validate email & 8-char password on submit, set aria-invalid, show errors, and preserve valid values.\n`,
    },
    webChecks: [
      { id: 'labels', label: 'Inputs have programmatic <label for> bindings', description: 'Checks label[for="email"] and label[for="password"].' },
      { id: 'invalid_pw', label: 'Short password shows error & preserves valid email', description: 'Submits valid email + 5-char password, verifies email preserved & error alert shown.' },
      { id: 'invalid_email', label: 'Invalid email triggers aria-invalid and alert', description: 'Submits malformed email + valid password.' },
      { id: 'valid_submit', label: 'Valid email & 8+ char password succeeds', description: 'Submits valid inputs and checks #form-status.', hidden: true },
    ],
    editorial: {
      summary: 'Listen to submit with e.preventDefault(), validate email regex and password.length >= 8, update aria-invalid and role="alert" messages, move focus to the first invalid control, and never call form.reset() on failure.',
      approach: 'Using novalidate on the form lets your custom accessible alert regions announce errors consistently.',
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
      edgeCases: ['Clearing stale errors when a previously invalid field becomes valid.', 'Preserving valid field entries on error.'],
      optimizedCode: {},
      webReference: {
        html: `<form id="signup-form" novalidate>\n  <h2>Create Student Account</h2>\n  <div class="field">\n    <label for="email">Email address</label>\n    <input id="email" name="email" type="email" aria-describedby="email-error" />\n    <p id="email-error" class="error" role="alert"></p>\n  </div>\n  <div class="field">\n    <label for="password">Password (min 8 chars)</label>\n    <input id="password" name="password" type="password" aria-describedby="password-error" />\n    <p id="password-error" class="error" role="alert"></p>\n  </div>\n  <button type="submit">Sign up</button>\n  <div id="form-status" role="status" aria-live="polite"></div>\n</form>`,
        css: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }\nform { max-width: 380px; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 20px; }\n.field { margin-bottom: 14px; display: flex; flex-direction: column; gap: 4px; }\ninput { padding: 8px 10px; border: 1px solid #94a3b8; border-radius: 6px; }\n.error { color: #b91c1c; font-size: 13px; margin: 2px 0 0; min-height: 18px; }\nbutton { background: #4f46e5; color: #fff; border: 0; border-radius: 6px; padding: 10px 16px; cursor: pointer; }`,
        js: `const form = document.getElementById('signup-form');\nconst email = document.getElementById('email');\nconst password = document.getElementById('password');\nconst emailErr = document.getElementById('email-error');\nconst passErr = document.getElementById('password-error');\nconst status = document.getElementById('form-status');\n\nform.addEventListener('submit', (e) => {\n  e.preventDefault();\n  const validEmail = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.value.trim());\n  const validPass = password.value.length >= 8;\n  email.setAttribute('aria-invalid', String(!validEmail));\n  password.setAttribute('aria-invalid', String(!validPass));\n  emailErr.textContent = validEmail ? '' : 'Enter a valid email address.';\n  passErr.textContent = validPass ? '' : 'Password must be at least 8 characters.';\n  if (!validEmail) { status.textContent = ''; email.focus(); return; }\n  if (!validPass) { status.textContent = ''; password.focus(); return; }\n  status.textContent = 'Account created successfully.';\n});`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'language_syntax'],
  },

  {
    id: 35,
    slug: 'debounced-search',
    title: 'Debounced Search',
    category: 'Web Development',
    topic: 'Async Timers & DOM Filtering',
    difficulty: 'Medium',
    estimatedMinutes: 16,
    kind: 'web',
    statement:
      'Filter the provided list of topics in #results-list 300ms after the user stops typing in #search-input. Filtering must be case-insensitive, rapid typing must cancel pending timers so filtering waits until typing pauses for 300ms, and clearing the field restores all items.',
    ioSpecification: 'Use #search-input and render matching <li> elements inside #results-list.',
    constraints: ['Debounce delay: 300ms.', 'Case-insensitive substring match.', 'Clearing the field restores all 6 items.'],
    examples: [
      { input: 'Type "g", "r", "a" rapidly within 50ms', output: 'List does not update immediately; updates after 300ms to ["Graphs"]', explanation: 'Previous timers are cancelled via clearTimeout.' },
      { input: 'Clear input to "" and wait 300ms', output: 'All 6 items restored', explanation: 'Empty query shows full list.' },
    ],
    supportedLanguages: ['html_css_js'],
    executableLanguages: ['html_css_js'],
    starterCode: {},
    webStarter: {
      html: `<div class="search-box">\n  <label for="search-input">Filter Topics</label>\n  <input id="search-input" type="search" placeholder="Type to filter..." />\n  <ul id="results-list"></ul>\n</div>`,
      css: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }\n.search-box { max-width: 420px; }\ninput { width: 100%; padding: 8px 10px; border: 1px solid #94a3b8; border-radius: 6px; margin: 6px 0 12px; }\nul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }\nli { background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px; }`,
      js: `const ITEMS = ['Binary Search', 'Dynamic Programming', 'Graphs', 'Hash Maps', 'Sliding Window', 'SQL Joins'];\nconst input = document.getElementById('search-input');\nconst list = document.getElementById('results-list');\n\nfunction render(items) {\n  list.innerHTML = '';\n  for (const item of items) {\n    const li = document.createElement('li');\n    li.textContent = item;\n    list.appendChild(li);\n  }\n}\n\nrender(ITEMS);\n// TODO: Add 300ms debounced case-insensitive filtering on input events.\n`,
    },
    webChecks: [
      { id: 'debounce_wait', label: 'Rapid typing does not filter prematurely (<150ms)', description: 'Dispatches rapid keystrokes and verifies list stays unchanged at 100ms.' },
      { id: 'debounce_apply', label: 'Filters case-insensitively after 300ms', description: 'Checks list shows only matching items after 360ms.' },
      { id: 'clear_restore', label: 'Clearing input restores all 6 items', description: 'Clears input and checks all 6 items reappear after 360ms.' },
    ],
    editorial: {
      summary: 'Store a timer handle; on each input event call clearTimeout(timer) and schedule setTimeout(..., 300) to filter ITEMS by item.toLowerCase().includes(query).',
      approach: 'Using createElement + textContent avoids HTML injection while keeping updates fast.',
      timeComplexity: 'O(n) per debounced render.',
      spaceComplexity: 'O(n)',
      edgeCases: ['Rapid input cancelling previous timeout.', 'Case-insensitive matching.', 'Restoring full list when cleared.'],
      optimizedCode: {},
      webReference: {
        html: `<div class="search-box">\n  <label for="search-input">Filter Topics</label>\n  <input id="search-input" type="search" placeholder="Type to filter..." />\n  <ul id="results-list"></ul>\n</div>`,
        css: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }\n.search-box { max-width: 420px; }\ninput { width: 100%; padding: 8px 10px; border: 1px solid #94a3b8; border-radius: 6px; margin: 6px 0 12px; }\nul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }\nli { background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px; }`,
        js: `const ITEMS = ['Binary Search', 'Dynamic Programming', 'Graphs', 'Hash Maps', 'Sliding Window', 'SQL Joins'];\nconst input = document.getElementById('search-input');\nconst list = document.getElementById('results-list');\n\nfunction render(items) {\n  list.innerHTML = '';\n  for (const item of items) {\n    const li = document.createElement('li');\n    li.textContent = item;\n    list.appendChild(li);\n  }\n}\n\nrender(ITEMS);\nlet timer = null;\ninput.addEventListener('input', () => {\n  clearTimeout(timer);\n  timer = setTimeout(() => {\n    const q = input.value.trim().toLowerCase();\n    render(q ? ITEMS.filter((item) => item.toLowerCase().includes(q)) : ITEMS);\n  }, 300);\n});`,
      },
    },
    relatedBugCategories: ['performance', 'language_syntax'],
  },

  {
    id: 36,
    slug: 'sortable-expense-table',
    title: 'Sortable Expense Table',
    category: 'Web Development',
    topic: 'Numeric & Stable Sorting',
    difficulty: 'Medium',
    estimatedMinutes: 16,
    kind: 'web',
    statement:
      'Make the expense table sortable by numeric amount when clicking #sort-amount. Clicking toggles ascending (₹9, ₹80, ₹80, ₹100) and descending (₹100, ₹80, ₹80, ₹9) while strictly preserving the original relative order of tied amounts ("Notebook" must stay before "Coffee" for both ₹80 ties).',
    ioSpecification: 'Attach click handler to #sort-amount to re-render #expense-body rows sorted numerically and stably.',
    constraints: ['Must sort numerically (₹9 before ₹80 before ₹100), not lexicographically ("₹100" < "₹80" < "₹9").', 'Must preserve original relative order for equal amounts.'],
    examples: [
      { input: 'First click on #sort-amount (ascending)', output: '₹9, ₹80 (Notebook), ₹80 (Coffee), ₹100', explanation: 'Numeric ascending with stable tie order.' },
      { input: 'Second click on #sort-amount (descending)', output: '₹100, ₹80 (Notebook), ₹80 (Coffee), ₹9', explanation: 'Numeric descending while keeping Notebook before Coffee.' },
    ],
    supportedLanguages: ['html_css_js'],
    executableLanguages: ['html_css_js'],
    starterCode: {},
    webStarter: {
      html: `<table id="expense-table">\n  <thead>\n    <tr>\n      <th>Item</th>\n      <th><button id="sort-amount" type="button">Amount (Sort)</button></th>\n    </tr>\n  </thead>\n  <tbody id="expense-body"></tbody>\n</table>`,
      css: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }\ntable { width: 100%; max-width: 440px; border-collapse: collapse; background: #fff; border: 1px solid #cbd5e1; }\nth, td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }\nbutton { background: #e0e7ff; color: #3730a3; border: 0; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-weight: 600; }`,
      js: `const EXPENSES = [\n  { item: 'Bus Ticket', amount: 100, idx: 0 },\n  { item: 'Notebook', amount: 80, idx: 1 },\n  { item: 'Pen Refill', amount: 9, idx: 2 },\n  { item: 'Coffee', amount: 80, idx: 3 },\n];\nconst tbody = document.getElementById('expense-body');\nconst sortBtn = document.getElementById('sort-amount');\n\nfunction render(rows) {\n  tbody.innerHTML = '';\n  for (const r of rows) {\n    const tr = document.createElement('tr');\n    const td1 = document.createElement('td');\n    td1.textContent = r.item;\n    const td2 = document.createElement('td');\n    td2.textContent = '₹' + r.amount;\n    tr.append(td1, td2);\n    tbody.appendChild(tr);\n  }\n}\n\nrender(EXPENSES);\n// TODO: Toggle numeric ascending/descending sort on #sort-amount click while keeping tie order stable.\n`,
    },
    webChecks: [
      { id: 'sort_asc', label: 'Ascending click orders ₹9, ₹80, ₹80, ₹100 (numeric)', description: 'Catches string sorting where ₹100 would come before ₹80 and ₹9.' },
      { id: 'tie_asc', label: 'Preserves Notebook before Coffee on ascending ties', description: 'Verifies stable sort on ₹80 ties.' },
      { id: 'sort_desc', label: 'Descending click orders ₹100, ₹80, ₹80, ₹9 with stable ties', description: 'Verifies toggle direction and tie stability.' },
    ],
    editorial: {
      summary: 'Sort numerically with (a.amount - b.amount) * dir || (a.idx - b.idx) so ties always preserve original index order regardless of sort direction.',
      approach: 'Explicitly breaking ties with a.idx - b.idx guarantees stability in both ascending and descending directions.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Lexicographical comparison of "₹9", "₹80", "₹100".', 'Reversing tie order when clicking descending.'],
      optimizedCode: {},
      webReference: {
        html: `<table id="expense-table">\n  <thead>\n    <tr>\n      <th>Item</th>\n      <th><button id="sort-amount" type="button">Amount (Sort)</button></th>\n    </tr>\n  </thead>\n  <tbody id="expense-body"></tbody>\n</table>`,
        css: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }\ntable { width: 100%; max-width: 440px; border-collapse: collapse; background: #fff; border: 1px solid #cbd5e1; }\nth, td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }\nbutton { background: #e0e7ff; color: #3730a3; border: 0; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-weight: 600; }`,
        js: `const EXPENSES = [\n  { item: 'Bus Ticket', amount: 100, idx: 0 },\n  { item: 'Notebook', amount: 80, idx: 1 },\n  { item: 'Pen Refill', amount: 9, idx: 2 },\n  { item: 'Coffee', amount: 80, idx: 3 },\n];\nconst tbody = document.getElementById('expense-body');\nconst sortBtn = document.getElementById('sort-amount');\nlet asc = true;\n\nfunction render(rows) {\n  tbody.innerHTML = '';\n  for (const r of rows) {\n    const tr = document.createElement('tr');\n    const td1 = document.createElement('td');\n    td1.textContent = r.item;\n    const td2 = document.createElement('td');\n    td2.textContent = '₹' + r.amount;\n    tr.append(td1, td2);\n    tbody.appendChild(tr);\n  }\n}\n\nrender(EXPENSES);\nsortBtn.addEventListener('click', () => {\n  const dir = asc ? 1 : -1;\n  const sorted = EXPENSES.slice().sort((a, b) => (a.amount - b.amount) * dir || (a.idx - b.idx));\n  render(sorted);\n  asc = !asc;\n});`,
      },
    },
    relatedBugCategories: ['language_syntax', 'duplicates'],
  },

  // =========================================================================
  // G. DEBUGGING AND OPTIMIZATION — 3 QUESTIONS (37–39)
  // =========================================================================
  {
    id: 37,
    slug: 'binary-search-never-ends',
    title: 'Binary Search That Never Ends',
    category: 'Debugging and Optimization',
    topic: 'Binary Search Loop Invariants',
    difficulty: 'Medium',
    estimatedMinutes: 12,
    kind: 'algorithm',
    functionName: 'binarySearchIndex',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'The starter code implements binary search on a sorted array nums to return the index of target (or -1 if absent), but contains a classic loop-stall bug: one branch sets low = mid on a two-element range where Math.floor((low + high) / 2) equals low, causing an infinite loop. Identify the failing trace and repair the loop so every input terminates in O(log n).',
    ioSpecification: 'Fix binarySearchIndex(nums, target) to return the index of target or -1.',
    constraints: ['0 <= nums.length <= 200,000', 'nums is strictly increasing.', 'Must terminate within O(log n) iterations without hanging on 2-element ranges.'],
    examples: [
      { input: 'nums = [10, 20], target = 20', output: '1', explanation: 'Buggy code computes mid = 0, sees 10 < 20, sets low = mid = 0, and loops forever.' },
      { input: 'nums = [1, 3, 5, 7], target = 4', output: '-1', explanation: 'Target is absent.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `// BUGGY STARTER CODE — stalls on two-element ranges when target is on the right!\nfunction binarySearchIndex(nums, target) {\n  let low = 0;\n  let high = nums.length - 1;\n\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) {\n      low = mid; // <-- BUG: stalls when high === low + 1\n    } else {\n      high = mid - 1;\n    }\n  }\n  return -1;\n}\n`,
      typescript: `// BUGGY STARTER CODE — stalls on two-element ranges!\nfunction binarySearchIndex(nums: number[], target: number): number {\n  let low = 0;\n  let high = nums.length - 1;\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid;\n    else high = mid - 1;\n  }\n  return -1;\n}\n`,
      python: `def binary_search_index(nums: list[int], target: int) -> int:\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            low = mid  # BUG\n        else:\n            high = mid - 1\n    return -1\n`,
      cpp: `#include <vector>\nint binarySearchIndex(const std::vector<int>& nums, int target) {\n    int low = 0, high = (int)nums.size() - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) low = mid;\n        else high = mid - 1;\n    }\n    return -1;\n}\n`,
      java: `class Solution {\n    public int binarySearchIndex(int[] nums, int target) {\n        int low = 0, high = nums.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) low = mid;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Two-element right target (exposes stall)', args: [[10, 20], 20], expected: 1 },
      { id: 'v2', label: 'Missing value in middle', args: [[1, 3, 5, 7], 4], expected: -1 },
      { id: 'h1', label: 'Target greater than max (also stalls buggy code)', args: [[1, 2, 3], 9], expected: -1, hidden: true },
      { id: 'h2', label: 'Empty array', args: [[], 5], expected: -1, hidden: true },
      { id: 'h3', label: 'Single element found', args: [[42], 42], expected: 0, hidden: true },
    ],
    editorial: {
      summary: 'Change low = mid to low = mid + 1 so the search interval strictly shrinks on every iteration.',
      approach: 'Because nums[mid] !== target was already checked, mid can safely be excluded from both branches (low = mid + 1 and high = mid - 1).',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      edgeCases: ['Two-element ranges where mid === low.', 'Target greater than all elements.', 'Empty array.'],
      optimizedCode: {
        javascript: `function binarySearchIndex(nums, target) {\n  let low = 0;\n  let high = nums.length - 1;\n  while (low <= high) {\n    const mid = low + ((high - low) >> 1);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
      },
    },
    relatedBugCategories: ['loop_conditions', 'boundary_errors'],
  },

  {
    id: 38,
    slug: 'duplicate-maximum-bug',
    title: 'Duplicate Maximum Bug',
    category: 'Debugging and Optimization',
    topic: 'Debugging Distinctness Logic',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'fixSecondLargest',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'The starter implementation attempts to return the second-largest distinct integer in nums, but returns 5 for [5, 5, 3] because it allows duplicate copies of the maximum to spill into second. Repair the function so it preserves strict distinctness and returns null when all elements are equal or fewer than two distinct integers exist.',
    ioSpecification: 'Repair fixSecondLargest(nums) to return the second-largest distinct integer or null.',
    constraints: ['0 <= nums.length <= 200,000', '-10^9 <= nums[i] <= 10^9'],
    examples: [
      { input: 'nums = [5, 5, 3]', output: '3', explanation: 'Buggy starter code returns 5; repaired code skips the duplicate 5 and returns 3.' },
      { input: 'nums = [4, 4, 4]', output: 'null', explanation: 'All elements are equal.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `// BUGGY STARTER CODE — returns 5 for [5, 5, 3]\nfunction fixSecondLargest(nums) {\n  if (nums.length < 2) return null;\n  let max1 = -Infinity;\n  let max2 = -Infinity;\n  for (const n of nums) {\n    if (n >= max1) {\n      max2 = max1;\n      max1 = n;\n    } else if (n > max2) {\n      max2 = n;\n    }\n  }\n  return max2 === -Infinity ? null : max2;\n}\n`,
      typescript: `function fixSecondLargest(nums: number[]): number | null {\n  if (nums.length < 2) return null;\n  let max1 = -Infinity;\n  let max2 = -Infinity;\n  for (const n of nums) {\n    if (n >= max1) {\n      max2 = max1;\n      max1 = n;\n    } else if (n > max2) {\n      max2 = n;\n    }\n  }\n  return max2 === -Infinity ? null : max2;\n}\n`,
      python: `def fix_second_largest(nums: list[int]) -> int | None:\n    max1 = max2 = None\n    for n in nums:\n        if max1 is None or n >= max1:  # BUG\n            max2 = max1\n            max1 = n\n        elif max2 is None or n > max2:\n            max2 = n\n    return max2\n`,
      cpp: `#include <optional>\n#include <vector>\nstd::optional<int> fixSecondLargest(const std::vector<int>& nums) { return std::nullopt; }\n`,
      java: `class Solution {\n    public Integer fixSecondLargest(int[] nums) { return null; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Duplicate max', args: [[5, 5, 3]], expected: 3 },
      { id: 'v2', label: 'All equal values', args: [[4, 4, 4]], expected: null },
      { id: 'h1', label: 'Negative duplicates', args: [[-2, -2, -8, -5]], expected: -5, hidden: true },
      { id: 'h2', label: 'Single value', args: [[9]], expected: null, hidden: true },
    ],
    editorial: {
      summary: 'Skip any element equal to max1 or max2 (or use strict > with n !== max1) and initialize both trackers to null.',
      approach: 'Changing >= to > and guarding n !== max1 prevents duplicates from corrupting max2.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      edgeCases: ['Repeated max values.', 'All equal arrays.', 'Negative values.'],
      optimizedCode: {
        javascript: `function fixSecondLargest(nums) {\n  let max1 = null;\n  let max2 = null;\n  for (const n of nums) {\n    if (n === max1 || n === max2) continue;\n    if (max1 === null || n > max1) {\n      max2 = max1;\n      max1 = n;\n    } else if (max2 === null || n > max2) {\n      max2 = n;\n    }\n  }\n  return max2;\n}`,
      },
    },
    relatedBugCategories: ['duplicates', 'boundary_errors'],
  },

  {
    id: 39,
    slug: 'speed-up-duplicate-detection',
    title: 'Speed Up Duplicate Detection',
    category: 'Debugging and Optimization',
    topic: 'Time-Space Trade-offs & Hash Sets',
    difficulty: 'Easy',
    estimatedMinutes: 12,
    kind: 'algorithm',
    functionName: 'hasDuplicate',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'The starter code correctly detects whether an array contains any duplicate integer, but runs in O(n^2) time using nested loops and times out on large arrays. Refactor it to average O(n) time using a Set and consider the O(n) memory trade-off.',
    ioSpecification: 'Optimize hasDuplicate(nums) returning boolean in average O(n) time.',
    constraints: ['0 <= nums.length <= 100,000', 'Hidden evaluation includes a 60,000-element unique array that fails O(n^2) time limits.'],
    examples: [
      { input: 'nums = [1, 4, 2, 4]', output: 'true', explanation: '4 appears twice.' },
      { input: 'nums = [1, 2, 3, 4]', output: 'false', explanation: 'All values are distinct.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `// CORRECT BUT SLOW O(n^2) STARTER CODE — refactor to average O(n) time\nfunction hasDuplicate(nums) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] === nums[j]) return true;\n    }\n  }\n  return false;\n}\n`,
      typescript: `function hasDuplicate(nums: number[]): boolean {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] === nums[j]) return true;\n    }\n  }\n  return false;\n}\n`,
      python: `def has_duplicate(nums: list[int]) -> bool:\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]:\n                return True\n    return False\n`,
      cpp: `#include <vector>\nbool hasDuplicate(const std::vector<int>& nums) { return false; }\n`,
      java: `class Solution {\n    public boolean hasDuplicate(int[] nums) { return false; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Contains duplicate', args: [[1, 4, 2, 4]], expected: true },
      { id: 'v2', label: 'All unique', args: [[1, 2, 3, 4]], expected: false },
      { id: 'h1', label: 'Empty array', args: [[]], expected: false, hidden: true },
      {
        id: 'h2',
        label: 'Large unique array (n = 60,000, catches O(n^2))',
        args: [Array.from({ length: 60000 }, (_, i) => i)],
        expected: false,
        hidden: true,
      },
      {
        id: 'h3',
        label: 'Duplicate at very end of large array',
        args: [[...Array.from({ length: 40000 }, (_, i) => i), 0]],
        expected: true,
        hidden: true,
      },
    ],
    editorial: {
      summary: 'Track visited numbers in a Set and return true immediately upon encountering an element already in the Set.',
      approach: 'Time improves from O(n^2) to average O(n), trading O(1) auxiliary space for O(n) hash-set memory. If memory is severely constrained, sorting in O(n log n) uses O(1) extra space.',
      timeComplexity: 'O(n) average time.',
      spaceComplexity: 'O(n) extra space for the Set.',
      edgeCases: ['Early exit on duplicate vs scanning full array.', 'Large unique arrays.'],
      optimizedCode: {
        javascript: `function hasDuplicate(nums) {\n  const seen = new Set();\n  for (const n of nums) {\n    if (seen.has(n)) return true;\n    seen.add(n);\n  }\n  return false;\n}`,
      },
    },
    relatedBugCategories: ['performance', 'duplicates'],
  },

  // =========================================================================
  // H. COMPANY-STYLE CODING ASSESSMENTS — 3 QUESTIONS (40–42)
  // =========================================================================
  {
    id: 40,
    slug: 'time-limited-request-counter',
    title: 'Time-Limited Request Counter',
    category: 'Company-Style Coding Assessments',
    topic: 'Sliding Window Queue',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'countWindowRequests',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of non-decreasing integer timestamps (in seconds) representing incoming API requests, return an array where each position i equals the total number of requests (including request i) received within the inclusive 60-second window [t - 59, t], where t = timestamps[i].',
    ioSpecification: 'Implement countWindowRequests(timestamps) returning number[].',
    constraints: ['0 <= timestamps.length <= 200,000', 'timestamps are non-decreasing (duplicates allowed).', 'Window is strictly inclusive: [t - 59, t].'],
    examples: [
      { input: 'timestamps = [1, 2, 60, 61]', output: '[1, 2, 3, 3]', explanation: 'At t=60, window [1,60] holds [1,2,60] -> 3. At t=61, window [2,61] drops 1 and holds [2,60,61] -> 3.' },
      { input: 'timestamps = [10, 10, 10]', output: '[1, 2, 3]', explanation: 'Simultaneous requests all fall inside the inclusive window.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function countWindowRequests(timestamps) {\n  // For each timestamp t, count requests in inclusive window [t - 59, t].\n  \n}\n`,
      typescript: `function countWindowRequests(timestamps: number[]): number[] {\n  \n}\n`,
      python: `def count_window_requests(timestamps: list[int]) -> list[int]:\n    pass\n`,
      cpp: `#include <vector>\nstd::vector<int> countWindowRequests(const std::vector<int>& timestamps) { return {}; }\n`,
      java: `class Solution {\n    public int[] countWindowRequests(int[] timestamps) { return new int[0]; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Window boundary at 60 and 61', args: [[1, 2, 60, 61]], expected: [1, 2, 3, 3] },
      { id: 'v2', label: 'Duplicate timestamps', args: [[10, 10, 10]], expected: [1, 2, 3] },
      { id: 'h1', label: 'Empty input', args: [[]], expected: [], hidden: true },
      { id: 'h2', label: 'Large gaps between bursts', args: [[1, 2, 100, 159, 160]], expected: [1, 2, 1, 2, 2], hidden: true },
    ],
    editorial: {
      summary: 'Maintain a sliding left pointer over timestamps: advance left while timestamps[left] < timestamps[i] - 59, then record i - left + 1.',
      approach: 'Each index enters and leaves the window at most once, guaranteeing O(n) total time and O(1) extra space beyond the output.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1) auxiliary',
      edgeCases: ['Off-by-one between < t - 59 and <= t - 59 (60 and 1 are both in [1, 60]).', 'Duplicate timestamps.'],
      optimizedCode: {
        javascript: `function countWindowRequests(timestamps) {\n  const counts = new Array(timestamps.length);\n  let left = 0;\n  for (let i = 0; i < timestamps.length; i++) {\n    const minTime = timestamps[i] - 59;\n    while (timestamps[left] < minTime) left++;\n    counts[i] = i - left + 1;\n  }\n  return counts;\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'indexing'],
  },

  {
    id: 41,
    slug: 'most-frequently-used-features',
    title: 'Most Frequently Used Features',
    category: 'Company-Style Coding Assessments',
    topic: 'Frequency Counting & Tie-Breaking Sort',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'topKFeatures',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of feature usage event names and a positive integer k, return the top k features ordered by usage count descending, breaking ties by feature name ascending (standard alphabetical order). If fewer than k distinct features exist, return all distinct features in that order.',
    ioSpecification: 'Implement topKFeatures(events, k) returning string[].',
    constraints: ['0 <= events.length <= 200,000', '0 <= k <= 50,000'],
    examples: [
      { input: 'events = ["search","pay","pay","chat","search"], k = 2', output: '["pay","search"]', explanation: 'Both "pay" and "search" appear twice; "pay" precedes "search" alphabetically.' },
      { input: 'events = ["map","map","nav"], k = 1', output: '["map"]', explanation: '"map" has the highest count (2).' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function topKFeatures(events, k) {\n  // Return k features ordered by count descending, then name ascending for ties.\n  \n}\n`,
      typescript: `function topKFeatures(events: string[], k: number): string[] {\n  \n}\n`,
      python: `def top_k_features(events: list[str], k: int) -> list[str]:\n    pass\n`,
      cpp: `#include <vector>\n#include <string>\nstd::vector<std::string> topKFeatures(const std::vector<std::string>& events, int k) { return {}; }\n`,
      java: `import java.util.*;\nclass Solution {\n    public List<String> topKFeatures(List<String> events, int k) { return new ArrayList<>(); }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Alphabetical tie break', args: [['search', 'pay', 'pay', 'chat', 'search'], 2], expected: ['pay', 'search'] },
      { id: 'v2', label: 'Clear top 1', args: [['map', 'map', 'nav'], 1], expected: ['map'] },
      { id: 'h1', label: 'k larger than unique count', args: [['beta', 'alpha'], 5], expected: ['alpha', 'beta'], hidden: true },
      { id: 'h2', label: 'k equals 0', args: [['pay', 'chat'], 0], expected: [], hidden: true },
    ],
    editorial: {
      summary: 'Count occurrences with a Map, then sort distinct entries by (bCount - aCount) || (aName < bName ? -1 : 1) and slice the first k names.',
      approach: 'Use lexicographical comparison (< / >) rather than locale-dependent defaults when exact ASCII ordering is expected.',
      timeComplexity: 'O(n + u log u) where u is distinct features.',
      spaceComplexity: 'O(u)',
      edgeCases: ['Ties must sort ascending alphabetically while counts sort descending.', 'k = 0 or k > unique count.'],
      optimizedCode: {
        javascript: `function topKFeatures(events, k) {\n  if (k <= 0) return [];\n  const counts = new Map();\n  for (const name of events) counts.set(name, (counts.get(name) ?? 0) + 1);\n  return Array.from(counts.entries())\n    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))\n    .slice(0, k)\n    .map(([name]) => name);\n}`,
      },
    },
    relatedBugCategories: ['duplicates', 'language_syntax'],
  },

  {
    id: 42,
    slug: 'dependency-build-order',
    title: 'Dependency Build Order',
    category: 'Company-Style Coding Assessments',
    topic: 'Graphs & Topological Sort',
    difficulty: 'Hard',
    estimatedMinutes: 22,
    kind: 'algorithm',
    functionName: 'dependencyBuildOrder',
    harnessType: 'standard',
    validatorType: 'dependency_build_order',
    statement:
      'Given an array of task names and an array of directed dependencies [prereq, task] meaning prereq must finish before task starts, return ANY valid build order containing every task exactly once. If a circular dependency makes building impossible, return null. The judge validates any topologically valid ordering rather than a single fixed array.',
    ioSpecification: 'Implement dependencyBuildOrder(tasks, dependencies) returning string[] or null if a cycle exists.',
    constraints: ['0 <= tasks.length <= 50,000', '0 <= dependencies.length <= 100,000', 'Any valid topological order is accepted.'],
    examples: [
      { input: 'tasks = ["A","B","C"], dependencies = [["A","C"],["B","C"]]', output: '["A","B","C"] or ["B","A","C"]', explanation: 'Both A and B precede C, so either order is valid.' },
      { input: 'tasks = ["A","B"], dependencies = [["A","B"],["B","A"]]', output: 'null', explanation: 'A and B form a cycle.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function dependencyBuildOrder(tasks, dependencies) {\n  // Return any valid build order (array of all tasks) or null if a cycle exists.\n  \n}\n`,
      typescript: `function dependencyBuildOrder(tasks: string[], dependencies: [string, string][]): string[] | null {\n  \n}\n`,
      python: `def dependency_build_order(tasks: list[str], dependencies: list[list[str]]) -> list[str] | None:\n    pass\n`,
      cpp: `#include <vector>\n#include <string>\nstd::vector<std::string> dependencyBuildOrder(const std::vector<std::string>& tasks, const std::vector<std::pair<std::string,std::string>>& deps) { return {}; }\n`,
      java: `import java.util.*;\nclass Solution {\n    public List<String> dependencyBuildOrder(List<String> tasks, List<List<String>> deps) { return null; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Two valid orderings accepted', args: [['A', 'B', 'C'], [['A', 'C'], ['B', 'C']]], expected: ['A', 'B', 'C'] },
      { id: 'v2', label: 'Direct cycle returns null', args: [['A', 'B'], [['A', 'B'], ['B', 'A']]], expected: null },
      { id: 'h1', label: 'Disconnected DAG', args: [['ui', 'api', 'db', 'docs'], [['db', 'api'], ['api', 'ui']]], expected: ['db', 'docs', 'api', 'ui'], hidden: true },
      { id: 'h2', label: 'Self-dependency cycle', args: [['A', 'B'], [['A', 'A']]], expected: null, hidden: true },
      { id: 'h3', label: 'Empty tasks', args: [[], []], expected: [], hidden: true },
    ],
    editorial: {
      summary: 'Run Kahn’s Algorithm (BFS topological sort): compute in-degrees, enqueue all 0-indegree tasks, decrement neighbors as tasks are emitted, and return null if emitted count < tasks.length.',
      approach: 'Kahn’s algorithm naturally detects any cycle (including self-loops) without recursion depth risk.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      edgeCases: ['Self-loop [A, A].', 'Disconnected tasks with no edges.', 'Multiple valid topological orderings.'],
      optimizedCode: {
        javascript: `function dependencyBuildOrder(tasks, dependencies) {\n  const indegree = new Map();\n  const adj = new Map();\n  for (const t of tasks) { indegree.set(t, 0); adj.set(t, []); }\n  for (const [pre, next] of dependencies) {\n    adj.get(pre).push(next);\n    indegree.set(next, indegree.get(next) + 1);\n  }\n  const queue = [];\n  for (const [t, deg] of indegree) if (deg === 0) queue.push(t);\n  const order = [];\n  let head = 0;\n  while (head < queue.length) {\n    const cur = queue[head++];\n    order.push(cur);\n    for (const nxt of adj.get(cur)) {\n      const d = indegree.get(nxt) - 1;\n      indegree.set(nxt, d);\n      if (d === 0) queue.push(nxt);\n    }\n  }\n  return order.length === tasks.length ? order : null;\n}`,
      },
    },
    relatedBugCategories: ['loop_conditions', 'boundary_errors'],
  },
];
