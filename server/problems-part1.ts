import type { ProblemDefinition } from './types.ts';

const ALGO_LANGS = ['javascript', 'typescript', 'python', 'cpp', 'java'] as const;
const ALGO_EXEC = ['javascript', 'typescript'] as const;

export const PROBLEMS_PART_1: ProblemDefinition[] = [
  // =========================================================================
  // A. PROGRAMMING FUNDAMENTALS — 8 QUESTIONS
  // =========================================================================
  {
    id: 1,
    slug: 'second-distinct-maximum',
    title: 'Second Distinct Maximum',
    category: 'Programming Fundamentals',
    topic: 'Arrays & Distinct Tracking',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'secondDistinctMax',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of integers nums, return the second-largest distinct integer in the array. If fewer than two distinct integers exist (including an empty array, a single-element array, or an array where all values are identical), return null.',
    ioSpecification:
      'Implement secondDistinctMax(nums) where nums is an array of integers. Return a number (the second-largest distinct value) or null.',
    constraints: [
      '0 <= nums.length <= 200,000',
      '-10^9 <= nums[i] <= 10^9',
      'Aim for O(n) time and O(1) extra space without mutating the input.',
    ],
    examples: [
      {
        input: 'nums = [5, 5, 3]',
        output: '3',
        explanation: 'The distinct values are 5 and 3. The largest is 5, so the second-largest distinct integer is 3.',
      },
      {
        input: 'nums = [7, 7]',
        output: 'null',
        explanation: 'Only one distinct value (7) exists in the array, so no second distinct maximum exists.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function secondDistinctMax(nums) {\n  // Return the second-largest distinct integer, or null if fewer than two distinct values exist.\n  \n}\n`,
      typescript: `function secondDistinctMax(nums: number[]): number | null {\n  // Return the second-largest distinct integer, or null if fewer than two distinct values exist.\n  \n}\n`,
      python: `def second_distinct_max(nums: list[int]) -> int | None:\n    # Return the second-largest distinct integer, or None if fewer than two distinct values exist.\n    pass\n`,
      cpp: `#include <optional>\n#include <vector>\n\nstd::optional<int> secondDistinctMax(const std::vector<int>& nums) {\n    // Return the second-largest distinct integer, or std::nullopt.\n    return std::nullopt;\n}\n`,
      java: `class Solution {\n    public Integer secondDistinctMax(int[] nums) {\n        // Return the second-largest distinct integer, or null.\n        return null;\n    }\n}\n`,
    },
    buggySampleAttempt: {
      language: 'javascript',
      label: 'Demo Buggy Attempt (Duplicate Maximum Bug)',
      description:
        'Explicitly labeled demo code: tracks top two positions without skipping duplicates, causing [5, 5, 3] to return 5 instead of 3.',
      code: `// DEMO BUGGY SAMPLE ATTEMPT — does not skip duplicate values of the maximum
function secondDistinctMax(nums) {
  if (nums.length < 2) return null;
  let first = -Infinity;
  let second = -Infinity;

  for (const value of nums) {
    if (value >= first) {
      second = first;
      first = value;
    } else if (value > second) {
      second = value;
    }
  }

  return second === -Infinity ? null : second;
}
`,
    },
    tests: [
      { id: 'v1', label: 'Duplicates at maximum', args: [[5, 5, 3]], expected: 3 },
      { id: 'v2', label: 'All identical values', args: [[7, 7]], expected: null },
      { id: 'v3', label: 'Standard unsorted array', args: [[12, 4, 19, 8, 19]], expected: 12 },
      { id: 'h1', label: 'Negative integers', args: [[-10, -3, -5, -3]], expected: -5, hidden: true },
      { id: 'h2', label: 'Single element array', args: [[42]], expected: null, hidden: true },
      { id: 'h3', label: 'Empty array', args: [[]], expected: null, hidden: true },
      { id: 'h4', label: 'All negative equal', args: [[-9, -9, -9]], expected: null, hidden: true },
      { id: 'h5', label: 'Two distinct ascending', args: [[1, 2]], expected: 1, hidden: true },
      { id: 'h6', label: 'Zero and negative', args: [[0, -1, 0]], expected: -1, hidden: true },
    ],
    editorial: {
      summary:
        'Maintain two variables (first and second) initialized to null, updating them in a single pass while explicitly ignoring any element equal to first or second.',
      approach:
        'Using null instead of sentinel numbers like 0 or -Infinity cleanly handles negative integers. For each num in nums: if num === first || num === second, continue. If first === null || num > first, shift second = first and set first = num. Otherwise if second === null || num > second, set second = num.',
      timeComplexity: 'O(n) — single linear scan through nums.',
      spaceComplexity: 'O(1) — only two scalar variables are stored.',
      edgeCases: [
        'Duplicate maximum values such as [5, 5, 3] must skip value === first so second is not overwritten by 5.',
        'Arrays of all negative values such as [-10, -3, -5] fail if initialized to 0.',
        'Arrays with length 0, length 1, or all-equal elements return null.',
      ],
      optimizedCode: {
        javascript: `function secondDistinctMax(nums) {\n  let first = null;\n  let second = null;\n\n  for (const value of nums) {\n    if (value === first || value === second) continue;\n    if (first === null || value > first) {\n      second = first;\n      first = value;\n    } else if (second === null || value > second) {\n      second = value;\n    }\n  }\n\n  return second;\n}`,
        typescript: `function secondDistinctMax(nums: number[]): number | null {\n  let first: number | null = null;\n  let second: number | null = null;\n\n  for (const value of nums) {\n    if (value === first || value === second) continue;\n    if (first === null || value > first) {\n      second = first;\n      first = value;\n    } else if (second === null || value > second) {\n      second = value;\n    }\n  }\n\n  return second;\n}`,
      },
    },
    recommendedFollowUpSlug: 'first-non-repeating-character',
    recommendedFollowUpReason:
      'Reinforces distinguishing repeated values from unique values by counting frequencies before selecting the first qualifying element.',
    relatedBugCategories: ['duplicates', 'boundary_errors'],
    similarSolvedExample: {
      title: 'Minimum Distinct Positive Value',
      concept: 'Single-pass tracking with null initialization',
      summary:
        'Track the smallest positive integer without sentinel traps by initializing best to null and checking best === null || x < best.',
      code: `function smallestPositive(nums) {\n  let best = null;\n  for (const x of nums) {\n    if (x > 0 && (best === null || x < best)) best = x;\n  }\n  return best;\n}`,
    },
  },

  {
    id: 2,
    slug: 'first-non-repeating-character',
    title: 'First Non-Repeating Character',
    category: 'Programming Fundamentals',
    topic: 'Hash Maps & Frequency Counting',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'firstNonRepeatingChar',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given a string text, return the first character that appears exactly once in the entire string. Character matching is case-sensitive. If every character repeats or the string is empty, return null.',
    ioSpecification:
      'Implement firstNonRepeatingChar(text) where text is a string. Return a single-character string or null.',
    constraints: [
      '0 <= text.length <= 200,000',
      'Case-sensitive comparison: "a" and "A" are distinct characters.',
      'Aim for O(n) time using a frequency map.',
    ],
    examples: [
      {
        input: 'text = "swiss"',
        output: '"w"',
        explanation: '"s" appears 3 times, while "w" and "i" appear once. "w" comes first.',
      },
      {
        input: 'text = "aabb"',
        output: 'null',
        explanation: 'Both "a" and "b" appear twice, so no character is unique.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function firstNonRepeatingChar(text) {\n  // Return the first character appearing exactly once, or null.\n  \n}\n`,
      typescript: `function firstNonRepeatingChar(text: string): string | null {\n  // Return the first character appearing exactly once, or null.\n  \n}\n`,
      python: `def first_non_repeating_char(text: str) -> str | None:\n    pass\n`,
      cpp: `#include <optional>\n#include <string>\nstd::optional<char> firstNonRepeatingChar(const std::string& text) {\n    return std::nullopt;\n}\n`,
      java: `class Solution {\n    public String firstNonRepeatingChar(String text) {\n        return null;\n    }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Classic swiss case', args: ['swiss'], expected: 'w' },
      { id: 'v2', label: 'All repeating', args: ['aabb'], expected: null },
      { id: 'v3', label: 'Unique at end', args: ['redividerx'], expected: 'x' },
      { id: 'h1', label: 'Empty string', args: [''], expected: null, hidden: true },
      { id: 'h2', label: 'Single character', args: ['z'], expected: 'z', hidden: true },
      { id: 'h3', label: 'Case sensitivity', args: ['aAbB'], expected: 'a', hidden: true },
      { id: 'h4', label: 'Repeated spaces and symbols', args: ['  !@!'], expected: '@', hidden: true },
    ],
    editorial: {
      summary: 'Perform two linear passes: first count occurrences of every character in a Map, then scan the string in order and return the first character whose count equals 1.',
      approach: 'A Map guarantees O(1) average updates and lookups without prototype key collisions (unlike plain objects with keys like "__proto__" or "toString").',
      timeComplexity: 'O(n) across two linear passes.',
      spaceComplexity: 'O(k) where k is the number of distinct characters.',
      edgeCases: ['Empty string returns null.', 'Case sensitivity treats "A" and "a" separately.', 'Characters at the end of a long repeating prefix.'],
      optimizedCode: {
        javascript: `function firstNonRepeatingChar(text) {\n  const counts = new Map();\n  for (const ch of text) {\n    counts.set(ch, (counts.get(ch) ?? 0) + 1);\n  }\n  for (const ch of text) {\n    if (counts.get(ch) === 1) return ch;\n  }\n  return null;\n}`,
      },
    },
    prerequisites: ['second-distinct-maximum'],
    recommendedFollowUpSlug: 'food-stall-tokens',
    recommendedFollowUpReason: 'Applies the same first-unique frequency pattern to numeric event tokens in a real-world queue scenario.',
    relatedBugCategories: ['duplicates', 'boundary_errors'],
  },

  {
    id: 3,
    slug: 'reverse-words',
    title: 'Reverse Words',
    category: 'Programming Fundamentals',
    topic: 'Strings & Parsing',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'reverseWords',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given a string sentence containing words separated by one or more spaces, trim leading and trailing whitespace, collapse any repeated internal spaces into a single space, and reverse the order of the words.',
    ioSpecification: 'Implement reverseWords(sentence) returning the cleaned string with words in reverse order.',
    constraints: [
      '0 <= sentence.length <= 100,000',
      'Words consist of non-whitespace characters.',
      'Whitespace-only strings should return "".',
    ],
    examples: [
      {
        input: 'sentence = "  code  every day "',
        output: '"day every code"',
        explanation: 'Leading/trailing and extra middle spaces are removed, then ["code", "every", "day"] is reversed.',
      },
      {
        input: 'sentence = "   "',
        output: '""',
        explanation: 'No words remain after trimming whitespace.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function reverseWords(sentence) {\n  // Trim, collapse repeated spaces, and reverse word order.\n  \n}\n`,
      typescript: `function reverseWords(sentence: string): string {\n  \n}\n`,
      python: `def reverse_words(sentence: str) -> str:\n    pass\n`,
      cpp: `#include <string>\nstd::string reverseWords(const std::string& sentence) { return ""; }\n`,
      java: `class Solution {\n    public String reverseWords(String sentence) { return ""; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Extra spaces around and inside', args: ['  code  every day '], expected: 'day every code' },
      { id: 'v2', label: 'Whitespace only', args: ['   '], expected: '' },
      { id: 'v3', label: 'Single word', args: ['algorithm'], expected: 'algorithm' },
      { id: 'h1', label: 'Tabs and multiple spaces', args: ['\talpha   beta\t gamma  '], expected: 'gamma beta alpha', hidden: true },
      { id: 'h2', label: 'Empty string', args: [''], expected: '', hidden: true },
      { id: 'h3', label: 'Punctuation kept in words', args: ['hello,   world!'], expected: 'world! hello,', hidden: true },
    ],
    editorial: {
      summary: 'Trim whitespace, split on any whitespace run (/\\s+/), reverse the array of tokens, and join with a single space.',
      approach: 'Guard against an empty trimmed string so split does not return [""].',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Empty or whitespace-only inputs.', 'Tabs and multiple consecutive spaces.', 'Single word with trailing spaces.'],
      optimizedCode: {
        javascript: `function reverseWords(sentence) {\n  const trimmed = sentence.trim();\n  if (!trimmed) return '';\n  return trimmed.split(/\\s+/).reverse().join(' ');\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'language_syntax'],
  },

  {
    id: 4,
    slug: 'digit-frequency',
    title: 'Digit Frequency',
    category: 'Programming Fundamentals',
    topic: 'Hash Maps & Strings',
    difficulty: 'Easy',
    estimatedMinutes: 8,
    kind: 'algorithm',
    functionName: 'digitFrequency',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given a string of decimal digits (which may include leading zeroes), return an object mapping each digit character that appears in the string to its occurrence count. Omit digits that never appear.',
    ioSpecification: 'Implement digitFrequency(digits) returning a plain object such as {"0": 3, "1": 1, "2": 1}.',
    constraints: [
      '0 <= digits.length <= 200,000',
      'Every character in digits is between "0" and "9".',
      'Do not convert the string into a Number, as leading zeroes would be lost and large strings would overflow.',
    ],
    examples: [
      {
        input: 'digits = "00120"',
        output: '{"0": 3, "1": 1, "2": 1}',
        explanation: 'Zero appears three times (including two leading zeroes), 1 once, and 2 once.',
      },
      {
        input: 'digits = ""',
        output: '{}',
        explanation: 'An empty string contains no digits.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function digitFrequency(digits) {\n  // Count each digit in the numeric string, preserving leading zeroes.\n  \n}\n`,
      typescript: `function digitFrequency(digits: string): Record<string, number> {\n  \n}\n`,
      python: `def digit_frequency(digits: str) -> dict[str, int]:\n    pass\n`,
      cpp: `#include <map>\n#include <string>\nstd::map<char, int> digitFrequency(const std::string& digits) { return {}; }\n`,
      java: `import java.util.*;\nclass Solution {\n    public Map<String, Integer> digitFrequency(String digits) { return new HashMap<>(); }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Leading zeroes preserved', args: ['00120'], expected: { '0': 3, '1': 1, '2': 1 } },
      { id: 'v2', label: 'Empty string', args: [''], expected: {} },
      { id: 'h1', label: 'Very long numeric string (> 2^53)', args: ['000999888777666555444333222111'], expected: { '0': 3, '1': 3, '2': 3, '3': 3, '4': 3, '5': 3, '6': 3, '7': 3, '8': 3, '9': 3 }, hidden: true },
      { id: 'h2', label: 'Single zero', args: ['0'], expected: { '0': 1 }, hidden: true },
    ],
    editorial: {
      summary: 'Iterate directly over the characters of the string and increment counts[ch].',
      approach: 'Treating the input strictly as characters avoids both leading-zero loss and floating-point precision loss for long inputs.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1) — at most 10 digit keys.',
      edgeCases: ['Leading zeroes.', 'Strings longer than 16 digits.', 'Empty string.'],
      optimizedCode: {
        javascript: `function digitFrequency(digits) {\n  const counts = {};\n  for (const ch of digits) {\n    counts[ch] = (counts[ch] || 0) + 1;\n  }\n  return counts;\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'language_syntax'],
  },

  {
    id: 5,
    slug: 'merge-inventory-counts',
    title: 'Merge Inventory Counts',
    category: 'Programming Fundamentals',
    topic: 'Hash Maps & Dictionaries',
    difficulty: 'Easy',
    estimatedMinutes: 8,
    kind: 'algorithm',
    functionName: 'mergeInventory',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given two inventory count objects stockA and stockB mapping item names to non-negative integer counts, return a new object combining the counts from both maps without mutating either input.',
    ioSpecification: 'Implement mergeInventory(stockA, stockB) returning a new plain object with summed counts.',
    constraints: [
      '0 <= keys in each object <= 50,000',
      'All counts are non-negative integers.',
      'Do not mutate stockA or stockB.',
    ],
    examples: [
      {
        input: 'stockA = {"pen": 3}, stockB = {"pen": 2, "book": 1}',
        output: '{"pen": 5, "book": 1}',
        explanation: 'Counts for "pen" are summed (3 + 2 = 5), while "book" is carried over.',
      },
      {
        input: 'stockA = {}, stockB = {"lamp": 4}',
        output: '{"lamp": 4}',
        explanation: 'Empty first inventory yields a copy of the second.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function mergeInventory(stockA, stockB) {\n  // Combine counts from both objects without mutating inputs.\n  \n}\n`,
      typescript: `function mergeInventory(stockA: Record<string, number>, stockB: Record<string, number>): Record<string, number> {\n  \n}\n`,
      python: `def merge_inventory(stock_a: dict[str, int], stock_b: dict[str, int]) -> dict[str, int]:\n    pass\n`,
      cpp: `#include <unordered_map>\n#include <string>\nstd::unordered_map<std::string, int> mergeInventory(const std::unordered_map<std::string, int>& a, const std::unordered_map<std::string, int>& b) { return {}; }\n`,
      java: `import java.util.*;\nclass Solution {\n    public Map<String, Integer> mergeInventory(Map<String, Integer> a, Map<String, Integer> b) { return new HashMap<>(); }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Overlapping and unique keys', args: [{ pen: 3 }, { pen: 2, book: 1 }], expected: { pen: 5, book: 1 } },
      { id: 'v2', label: 'One empty map', args: [{}, { lamp: 4 }], expected: { lamp: 4 } },
      { id: 'h1', label: 'Both empty', args: [{}, {}], expected: {}, hidden: true },
      { id: 'h2', label: 'Zero quantities preserved', args: [{ tape: 0, glue: 2 }, { tape: 0, clip: 5 }], expected: { tape: 0, glue: 2, clip: 5 }, hidden: true },
    ],
    editorial: {
      summary: 'Copy entries from stockA into a fresh object, then add each entry from stockB using (merged[key] ?? 0) + count.',
      approach: 'Creating a new object prevents unintended side effects on caller data.',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(n + m)',
      edgeCases: ['Zero counts must not be treated as missing.', 'Both inputs empty.'],
      optimizedCode: {
        javascript: `function mergeInventory(stockA, stockB) {\n  const merged = { ...stockA };\n  for (const [item, qty] of Object.entries(stockB)) {\n    merged[item] = (merged[item] ?? 0) + qty;\n  }\n  return merged;\n}`,
      },
    },
    relatedBugCategories: ['language_syntax', 'boundary_errors'],
  },

  {
    id: 6,
    slug: 'run-length-encoding',
    title: 'Run-Length Encoding',
    category: 'Programming Fundamentals',
    topic: 'Strings & Two Pointers',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'runLengthEncode',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Encode a string of lowercase English letters by replacing each maximal consecutive run of identical characters with the character followed immediately by its run length. Return "" for an empty string.',
    ioSpecification: 'Implement runLengthEncode(input) returning the encoded string.',
    constraints: [
      '0 <= input.length <= 200,000',
      'input contains only lowercase letters a-z.',
    ],
    examples: [
      {
        input: 'input = "aaabbc"',
        output: '"a3b2c1"',
        explanation: 'Three "a"s, two "b"s, and one "c".',
      },
      {
        input: 'input = "aba"',
        output: '"a1b1a1"',
        explanation: 'Runs are strictly consecutive; non-adjacent "a"s are encoded separately.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function runLengthEncode(input) {\n  // Encode consecutive lowercase letters as character-count pairs.\n  \n}\n`,
      typescript: `function runLengthEncode(input: string): string {\n  \n}\n`,
      python: `def run_length_encode(text: str) -> str:\n    pass\n`,
      cpp: `#include <string>\nstd::string runLengthEncode(const std::string& input) { return ""; }\n`,
      java: `class Solution {\n    public String runLengthEncode(String input) { return ""; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Standard runs', args: ['aaabbc'], expected: 'a3b2c1' },
      { id: 'v2', label: 'Non-adjacent repeats', args: ['aba'], expected: 'a1b1a1' },
      { id: 'h1', label: 'Empty string', args: [''], expected: '', hidden: true },
      { id: 'h2', label: 'Single character', args: ['x'], expected: 'x1', hidden: true },
      { id: 'h3', label: 'Multi-digit run length', args: ['aaaaaaaaaaaa'], expected: 'a12', hidden: true },
    ],
    editorial: {
      summary: 'Walk the string with a run counter and flush the final run after the loop terminates.',
      approach: 'Push chunks into an array and join at the end to avoid quadratic string concatenation on large inputs.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Forgetting to flush the final run after the loop.', 'Empty input string.', 'Run lengths >= 10.'],
      optimizedCode: {
        javascript: `function runLengthEncode(input) {\n  if (!input.length) return '';\n  const parts = [];\n  let count = 1;\n  for (let i = 1; i <= input.length; i++) {\n    if (i < input.length && input[i] === input[i - 1]) {\n      count++;\n    } else {\n      parts.push(input[i - 1] + count);\n      count = 1;\n    }\n  }\n  return parts.join('');\n}`,
      },
    },
    relatedBugCategories: ['loop_conditions', 'boundary_errors'],
  },

  {
    id: 7,
    slug: 'rotate-array',
    title: 'Rotate an Array',
    category: 'Programming Fundamentals',
    topic: 'Arrays & Indexing',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'rotateRight',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array nums and a non-negative integer k, return a new array rotated to the right by k positions. Handle empty arrays and values of k larger than nums.length gracefully.',
    ioSpecification: 'Implement rotateRight(nums, k) returning the rotated array.',
    constraints: [
      '0 <= nums.length <= 200,000',
      '0 <= k <= 10^9',
    ],
    examples: [
      {
        input: 'nums = [1, 2, 3, 4], k = 5',
        output: '[4, 1, 2, 3]',
        explanation: '5 % 4 = 1, so rotating right by 5 is identical to rotating right by 1.',
      },
      {
        input: 'nums = [], k = 3',
        output: '[]',
        explanation: 'Rotating an empty array produces an empty array.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function rotateRight(nums, k) {\n  // Rotate right by k, handling empty input and k > nums.length.\n  \n}\n`,
      typescript: `function rotateRight(nums: number[], k: number): number[] {\n  \n}\n`,
      python: `def rotate_right(nums: list[int], k: int) -> list[int]:\n    pass\n`,
      cpp: `#include <vector>\nstd::vector<int> rotateRight(const std::vector<int>& nums, long long k) { return {}; }\n`,
      java: `class Solution {\n    public int[] rotateRight(int[] nums, int k) { return new int[0]; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'k greater than length', args: [[1, 2, 3, 4], 5], expected: [4, 1, 2, 3] },
      { id: 'v2', label: 'Empty input', args: [[], 3], expected: [] },
      { id: 'h1', label: 'k equals 0', args: [[10, 20, 30], 0], expected: [10, 20, 30], hidden: true },
      { id: 'h2', label: 'k is exact multiple of length', args: [[1, 2, 3], 9], expected: [1, 2, 3], hidden: true },
      { id: 'h3', label: 'Huge k', args: [[5, 6, 7, 8, 9], 1000000002], expected: [8, 9, 5, 6, 7], hidden: true },
    ],
    editorial: {
      summary: 'Reduce k modulo nums.length (after guarding length === 0), then place the last shift elements before the remaining prefix.',
      approach: 'Computing shift = k % n avoids O(k) repeated single-step shifts and prevents NaN when n === 0.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n) for the returned array (or O(1) extra space with the three-reversal algorithm in place).',
      edgeCases: ['Empty array (0 % 0 is NaN if unguarded).', 'k = 0.', 'k larger than 10^9.'],
      optimizedCode: {
        javascript: `function rotateRight(nums, k) {\n  const n = nums.length;\n  if (n === 0) return [];\n  const shift = k % n;\n  if (shift === 0) return nums.slice();\n  return nums.slice(n - shift).concat(nums.slice(0, n - shift));\n}`,
      },
    },
    relatedBugCategories: ['indexing', 'boundary_errors'],
  },

  {
    id: 8,
    slug: 'student-gradebook',
    title: 'Student Gradebook',
    category: 'Programming Fundamentals',
    topic: 'Object-Oriented Design & Maps',
    difficulty: 'Easy',
    estimatedMinutes: 12,
    kind: 'algorithm',
    functionName: 'Gradebook',
    harnessType: 'gradebook',
    validatorType: 'deep_equal',
    statement:
      'Design a Gradebook class that supports two operations: addScore(name, score) records a numeric score for a student, and average(name) returns the arithmetic mean of all scores recorded for that student, or null if the student has no recorded scores.',
    ioSpecification:
      'Implement class Gradebook with methods addScore(name, score) and average(name). In Python templates, use add_score(self, name, score) and average(self, name).',
    constraints: [
      'Up to 50,000 operations per test.',
      '0 <= score <= 100 (may be decimal).',
      'average(name) must run in O(1) time by tracking running sum and count.',
    ],
    examples: [
      {
        input: 'addScore("Asha", 60), addScore("Asha", 80), average("Asha")',
        output: '70',
        explanation: '(60 + 80) / 2 = 70.',
      },
      {
        input: 'average("Unknown")',
        output: 'null',
        explanation: 'No scores have been recorded for "Unknown".',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `class Gradebook {\n  constructor() {\n    // Initialize student score storage\n  }\n\n  addScore(name, score) {\n    \n  }\n\n  average(name) {\n    \n  }\n}\n`,
      typescript: `class Gradebook {\n  private records = new Map<string, { sum: number; count: number }>();\n\n  addScore(name: string, score: number): void {\n    \n  }\n\n  average(name: string): number | null {\n    \n  }\n}\n`,
      python: `class Gradebook:\n    def __init__(self) -> None:\n        pass\n\n    def add_score(self, name: str, score: float) -> None:\n        pass\n\n    def average(self, name: str) -> float | None:\n        pass\n`,
      cpp: `#include <optional>\n#include <string>\n#include <unordered_map>\nclass Gradebook {\npublic:\n    void addScore(const std::string& name, double score) {}\n    std::optional<double> average(const std::string& name) const { return std::nullopt; }\n};\n`,
      java: `class Gradebook {\n    public void addScore(String name, double score) {}\n    public Double average(String name) { return null; }\n}\n`,
    },
    tests: [
      {
        id: 'v1',
        label: 'Two scores and unknown student',
        args: [[['addScore', 'Asha', 60], ['addScore', 'Asha', 80], ['average', 'Asha'], ['average', 'Unknown']]],
        expected: [70, null],
      },
      {
        id: 'v2',
        label: 'Multiple students',
        args: [[['addScore', 'Dev', 100], ['addScore', 'Mia', 50], ['addScore', 'Dev', 50], ['average', 'Dev'], ['average', 'Mia']]],
        expected: [75, 50],
      },
      {
        id: 'h1',
        label: 'Score of zero is valid',
        args: [[['addScore', 'Leo', 0], ['average', 'Leo'], ['addScore', 'Leo', 100], ['average', 'Leo']]],
        expected: [0, 50],
        hidden: true,
      },
      {
        id: 'h2',
        label: 'Reserved prototype names like constructor',
        args: [[['average', 'constructor'], ['addScore', 'constructor', 90], ['average', 'constructor']]],
        expected: [null, 90],
        hidden: true,
      },
    ],
    editorial: {
      summary: 'Store { sum, count } per student in a Map so both addScore and average execute in O(1) time.',
      approach: 'Using a Map avoids collisions with JavaScript Object.prototype keys like "constructor" or "toString".',
      timeComplexity: 'O(1) per addScore and average call.',
      spaceComplexity: 'O(u) where u is the number of unique students.',
      edgeCases: ['Score of 0 must not be treated as falsy/missing.', 'Unknown student returns null.', 'Object prototype property names.'],
      optimizedCode: {
        javascript: `class Gradebook {\n  constructor() {\n    this.stats = new Map();\n  }\n  addScore(name, score) {\n    const entry = this.stats.get(name) ?? { sum: 0, count: 0 };\n    entry.sum += score;\n    entry.count += 1;\n    this.stats.set(name, entry);\n  }\n  average(name) {\n    const entry = this.stats.get(name);\n    return entry ? entry.sum / entry.count : null;\n  }\n}`,
      },
    },
    relatedBugCategories: ['language_syntax', 'boundary_errors'],
  },

  // =========================================================================
  // B. DATA STRUCTURES AND ALGORITHMS — 10 QUESTIONS
  // =========================================================================
  {
    id: 9,
    slug: 'pair-sum-indices',
    title: 'Pair Sum Indices',
    category: 'Data Structures and Algorithms',
    topic: 'Hash Maps',
    difficulty: 'Easy',
    estimatedMinutes: 12,
    kind: 'algorithm',
    functionName: 'pairSumIndices',
    harnessType: 'standard',
    validatorType: 'pair_sum_indices',
    statement:
      'Given an array of integers nums and an integer target, return any two distinct indices [i, j] such that nums[i] + nums[j] === target. If no such pair exists, return null. Any valid distinct index pair in either order is accepted.',
    ioSpecification: 'Implement pairSumIndices(nums, target) returning [i, j] with i !== j, or null.',
    constraints: [
      '0 <= nums.length <= 100,000',
      '-10^9 <= nums[i], target <= 10^9',
      'You may not use the same index twice.',
    ],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'nums[0] + nums[1] = 2 + 7 = 9.',
      },
      {
        input: 'nums = [3, 3], target = 6',
        output: '[0, 1]',
        explanation: 'Indices 0 and 1 are distinct and sum to 6.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function pairSumIndices(nums, target) {\n  // Return any two distinct indices [i, j] where nums[i] + nums[j] === target, or null.\n  \n}\n`,
      typescript: `function pairSumIndices(nums: number[], target: number): [number, number] | null {\n  \n}\n`,
      python: `def pair_sum_indices(nums: list[int], target: int) -> list[int] | None:\n    pass\n`,
      cpp: `#include <vector>\nstd::vector<int> pairSumIndices(const std::vector<int>& nums, int target) { return {}; }\n`,
      java: `class Solution {\n    public int[] pairSumIndices(int[] nums, int target) { return null; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Basic pair', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: 'v2', label: 'Duplicate values summing to target', args: [[3, 3], 6], expected: [0, 1] },
      { id: 'h1', label: 'Multiple valid pairs accepted', args: [[1, 4, 3, 2, 5], 6], expected: [0, 4], hidden: true },
      { id: 'h2', label: 'Same element cannot be reused', args: [[4, 1, 9], 8], expected: null, hidden: true },
      { id: 'h3', label: 'Negative numbers', args: [[-5, 12, -7, 3], -12], expected: [0, 2], hidden: true },
    ],
    editorial: {
      summary: 'Store each visited number and its index in a Map; for each element, check if target - nums[i] is already present.',
      approach: 'Checking the complement before inserting the current index naturally prevents pairing an element with itself.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Reusing the same index when target === 2 * nums[i].', 'Duplicate values that form a valid pair.', 'No valid pair exists.'],
      optimizedCode: {
        javascript: `function pairSumIndices(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}`,
      },
    },
    relatedBugCategories: ['duplicates', 'indexing'],
  },

  {
    id: 10,
    slug: 'first-and-last-position',
    title: 'First and Last Position',
    category: 'Data Structures and Algorithms',
    topic: 'Binary Search',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'firstAndLastPosition',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of integers nums sorted in non-decreasing order and a target value, find the starting and ending zero-based index of target in O(log n) time. If target is not found, return [-1, -1].',
    ioSpecification: 'Implement firstAndLastPosition(nums, target) returning [firstIdx, lastIdx].',
    constraints: [
      '0 <= nums.length <= 200,000',
      'nums is sorted in non-decreasing order.',
      'Required time complexity: O(log n).',
    ],
    examples: [
      {
        input: 'nums = [1, 2, 2, 2, 4], target = 2',
        output: '[1, 3]',
        explanation: '2 first appears at index 1 and last appears at index 3.',
      },
      {
        input: 'nums = [1, 3, 5], target = 2',
        output: '[-1, -1]',
        explanation: '2 is not in the array.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function firstAndLastPosition(nums, target) {\n  // Find [firstIndex, lastIndex] in O(log n), or [-1, -1].\n  \n}\n`,
      typescript: `function firstAndLastPosition(nums: number[], target: number): [number, number] {\n  \n}\n`,
      python: `def first_and_last_position(nums: list[int], target: int) -> list[int]:\n    pass\n`,
      cpp: `#include <vector>\nstd::vector<int> firstAndLastPosition(const std::vector<int>& nums, int target) { return {-1, -1}; }\n`,
      java: `class Solution {\n    public int[] firstAndLastPosition(int[] nums, int target) { return new int[]{-1, -1}; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Repeated target', args: [[1, 2, 2, 2, 4], 2], expected: [1, 3] },
      { id: 'v2', label: 'Missing target', args: [[1, 3, 5], 2], expected: [-1, -1] },
      { id: 'h1', label: 'Empty array', args: [[], 5], expected: [-1, -1], hidden: true },
      { id: 'h2', label: 'Single occurrence at start', args: [[2, 4, 6, 8], 2], expected: [0, 0], hidden: true },
      { id: 'h3', label: 'Entire array equals target', args: [[7, 7, 7, 7], 7], expected: [0, 3], hidden: true },
    ],
    editorial: {
      summary: 'Run two binary searches: lowerBound(target) to find the leftmost index, and lowerBound(target + 1) - 1 (or upperBound) to find the rightmost index.',
      approach: 'Using half-open interval [lo, hi) with hi = nums.length eliminates infinite-loop off-by-one bugs.',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      edgeCases: ['Empty array.', 'Target smaller than all elements or larger than all elements.', 'All elements identical to target.'],
      optimizedCode: {
        javascript: `function firstAndLastPosition(nums, target) {\n  function lowerBound(val) {\n    let lo = 0, hi = nums.length;\n    while (lo < hi) {\n      const mid = lo + ((hi - lo) >> 1);\n      if (nums[mid] < val) lo = mid + 1;\n      else hi = mid;\n    }\n    return lo;\n  }\n  const left = lowerBound(target);\n  if (left === nums.length || nums[left] !== target) return [-1, -1];\n  const right = lowerBound(target + 1) - 1;\n  return [left, right];\n}`,
      },
    },
    recommendedFollowUpSlug: 'binary-search-never-ends',
    recommendedFollowUpReason: 'Tests your mastery of binary search loop invariants by debugging a subtle infinite-loop stall.',
    relatedBugCategories: ['loop_conditions', 'indexing', 'boundary_errors'],
  },

  {
    id: 11,
    slug: 'valid-brackets',
    title: 'Valid Brackets',
    category: 'Data Structures and Algorithms',
    topic: 'Stacks',
    difficulty: 'Easy',
    estimatedMinutes: 10,
    kind: 'algorithm',
    functionName: 'isValidBrackets',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given a string containing only bracket characters "(", ")", "[", "]", "{", and "}", determine whether every opening bracket is closed by the same type of bracket in the correct nested order.',
    ioSpecification: 'Implement isValidBrackets(s) returning a boolean.',
    constraints: ['0 <= s.length <= 100,000', 'An empty string is considered validly balanced.'],
    examples: [
      { input: 's = "{[()]}"', output: 'true', explanation: 'Every inner pair closes before its enclosing pair.' },
      { input: 's = "([)]"', output: 'false', explanation: '")" closes before "[" has been closed.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function isValidBrackets(s) {\n  // Return true if (), [], {} are properly nested.\n  \n}\n`,
      typescript: `function isValidBrackets(s: string): boolean {\n  \n}\n`,
      python: `def is_valid_brackets(s: str) -> bool:\n    pass\n`,
      cpp: `#include <string>\nbool isValidBrackets(const std::string& s) { return false; }\n`,
      java: `class Solution {\n    public boolean isValidBrackets(String s) { return false; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Nested valid', args: ['{[()]}'], expected: true },
      { id: 'v2', label: 'Interleaved invalid', args: ['([)]'], expected: false },
      { id: 'h1', label: 'Empty string', args: [''], expected: true, hidden: true },
      { id: 'h2', label: 'Unclosed opening bracket', args: ['((['], expected: false, hidden: true },
      { id: 'h3', label: 'Extra closing bracket', args: ['()]'], expected: false, hidden: true },
    ],
    editorial: {
      summary: 'Push expected closing brackets onto a stack whenever an opening bracket is encountered; verify matches on closing brackets and ensure the stack is empty at the end.',
      approach: 'Early exit if s.length is odd.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Closing bracket when stack is empty.', 'Unclosed brackets left on stack at end.', 'Empty string.'],
      optimizedCode: {
        javascript: `function isValidBrackets(s) {\n  if (s.length % 2 === 1) return false;\n  const pairs = { '(': ')', '[': ']', '{': '}' };\n  const stack = [];\n  for (const ch of s) {\n    if (pairs[ch]) stack.push(pairs[ch]);\n    else if (stack.pop() !== ch) return false;\n  }\n  return stack.length === 0;\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'loop_conditions'],
  },

  {
    id: 12,
    slug: 'longest-unique-substring',
    title: 'Longest Unique Substring',
    category: 'Data Structures and Algorithms',
    topic: 'Sliding Window',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'longestUniqueSubstring',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given a string s, return the length of the longest contiguous substring that contains no repeating characters.',
    ioSpecification: 'Implement longestUniqueSubstring(s) returning an integer length.',
    constraints: ['0 <= s.length <= 200,000', 's may contain any ASCII or Unicode characters.'],
    examples: [
      { input: 's = "abba"', output: '2', explanation: 'The longest substrings without repeats are "ab" and "ba", both length 2.' },
      { input: 's = "pwwkew"', output: '3', explanation: '"wke" has length 3 with all distinct characters.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function longestUniqueSubstring(s) {\n  // Return the length of the longest substring with all distinct characters.\n  \n}\n`,
      typescript: `function longestUniqueSubstring(s: string): number {\n  \n}\n`,
      python: `def longest_unique_substring(s: str) -> int:\n    pass\n`,
      cpp: `#include <string>\nint longestUniqueSubstring(const std::string& s) { return 0; }\n`,
      java: `class Solution {\n    public int longestUniqueSubstring(String s) { return 0; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Left pointer must not move backward', args: ['abba'], expected: 2 },
      { id: 'v2', label: 'Repeated middle character', args: ['pwwkew'], expected: 3 },
      { id: 'h1', label: 'Empty string', args: [''], expected: 0, hidden: true },
      { id: 'h2', label: 'All same character', args: ['aaaaa'], expected: 1, hidden: true },
      { id: 'h3', label: 'All unique characters', args: ['abcdefg'], expected: 7, hidden: true },
    ],
    editorial: {
      summary: 'Maintain a sliding window [left, right] and a Map of each character’s most recent index. Advance left = Math.max(left, lastSeen + 1).',
      approach: 'The classic bug on "abba" is setting left = lastSeen + 1 without Math.max, which moves left backward to index 1 when seeing the second "a".',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(min(n, alphabet))',
      edgeCases: ['"abba" tests monotonic left pointer movement.', 'Empty string.', 'Single character.'],
      optimizedCode: {
        javascript: `function longestUniqueSubstring(s) {\n  const last = new Map();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    const ch = s[right];\n    if (last.has(ch) && last.get(ch) >= left) {\n      left = last.get(ch) + 1;\n    }\n    last.set(ch, right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}`,
      },
    },
    relatedBugCategories: ['indexing', 'duplicates'],
  },

  {
    id: 13,
    slug: 'merge-overlapping-intervals',
    title: 'Merge Overlapping Intervals',
    category: 'Data Structures and Algorithms',
    topic: 'Sorting & Intervals',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'mergeIntervals',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of closed intervals [start, end], merge all overlapping intervals (including intervals that touch at an endpoint, like [1, 3] and [3, 5]) and return the merged intervals sorted by start time.',
    ioSpecification: 'Implement mergeIntervals(intervals) returning a sorted array of non-overlapping closed intervals.',
    constraints: ['0 <= intervals.length <= 100,000', 'start <= end for every interval.'],
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10]]', output: '[[1,6],[8,10]]', explanation: '[1,3] and [2,6] overlap and merge into [1,6].' },
      { input: 'intervals = [[4,5],[1,4]]', output: '[[1,5]]', explanation: 'Unsorted intervals touching at 4 merge into [1,5].' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function mergeIntervals(intervals) {\n  // Merge all overlapping closed intervals.\n  \n}\n`,
      typescript: `function mergeIntervals(intervals: [number, number][]): [number, number][] {\n  \n}\n`,
      python: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:\n    pass\n`,
      cpp: `#include <vector>\nstd::vector<std::vector<int>> mergeIntervals(std::vector<std::vector<int>> intervals) { return {}; }\n`,
      java: `class Solution {\n    public int[][] mergeIntervals(int[][] intervals) { return new int[0][0]; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Overlapping and separate', args: [[[1, 3], [2, 6], [8, 10]]], expected: [[1, 6], [8, 10]] },
      { id: 'v2', label: 'Unsorted touching endpoints', args: [[[4, 5], [1, 4]]], expected: [[1, 5]] },
      { id: 'h1', label: 'Nested interval inside wider one', args: [[[1, 10], [2, 3], [4, 8]]], expected: [[1, 10]], hidden: true },
      { id: 'h2', label: 'Empty input', args: [[]], expected: [], hidden: true },
    ],
    editorial: {
      summary: 'Sort intervals by start ascending, then sweep once extending the end of the last merged interval using Math.max.',
      approach: 'Always take Math.max(last[1], end) so a shorter nested interval like [2, 3] inside [1, 10] does not shrink the merged end.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Unsorted input.', 'Nested intervals.', 'Touching endpoints [a, b] and [b, c].'],
      optimizedCode: {
        javascript: `function mergeIntervals(intervals) {\n  if (!intervals.length) return [];\n  const sorted = intervals.map(([s, e]) => [s, e]).sort((a, b) => a[0] - b[0]);\n  const merged = [sorted[0]];\n  for (let i = 1; i < sorted.length; i++) {\n    const last = merged[merged.length - 1];\n    if (sorted[i][0] <= last[1]) last[1] = Math.max(last[1], sorted[i][1]);\n    else merged.push(sorted[i]);\n  }\n  return merged;\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'indexing'],
  },

  {
    id: 14,
    slug: 'reverse-linked-list',
    title: 'Reverse a Linked List',
    category: 'Data Structures and Algorithms',
    topic: 'Linked Lists',
    difficulty: 'Easy',
    estimatedMinutes: 12,
    kind: 'algorithm',
    functionName: 'reverseList',
    harnessType: 'linked_list',
    validatorType: 'deep_equal',
    statement:
      'Given the head of a singly linked list where each node has properties { val, next }, reverse the node links in place and return the new head node. Test cases display arrays strictly for serialization — your function receives a real ListNode head (or null) and must return a ListNode (or null).',
    ioSpecification:
      'Implement reverseList(head). ListNode is provided as { val, next }. Return the new head ListNode (or null for an empty list).',
    constraints: ['0 <= number of nodes <= 50,000', 'Reverse the pointer links rather than creating an array copy.'],
    examples: [
      { input: 'head = [1, 2, 3] (serialized)', output: '[3, 2, 1]', explanation: 'Links become 3 -> 2 -> 1 -> null.' },
      { input: 'head = []', output: '[]', explanation: 'An empty list (null) reverses to null.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `// ListNode shape: { val: number, next: ListNode | null }\nfunction reverseList(head) {\n  // Reverse node links and return the new head.\n  \n}\n`,
      typescript: `interface ListNode { val: number; next: ListNode | null; }\nfunction reverseList(head: ListNode | null): ListNode | null {\n  \n}\n`,
      python: `def reverse_list(head):\n    pass\n`,
      cpp: `struct ListNode { int val; ListNode* next; };\nListNode* reverseList(ListNode* head) { return nullptr; }\n`,
      java: `class Solution {\n    public ListNode reverseList(ListNode head) { return null; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Three nodes', args: [[1, 2, 3]], expected: [3, 2, 1] },
      { id: 'v2', label: 'Empty list', args: [[]], expected: [] },
      { id: 'h1', label: 'Single node', args: [[99]], expected: [99], hidden: true },
      { id: 'h2', label: 'Five nodes', args: [[10, 20, 30, 40, 50]], expected: [50, 40, 30, 20, 10], hidden: true },
    ],
    editorial: {
      summary: 'Iterate with three pointers (prev = null, curr = head, next = curr.next), flipping curr.next = prev at each step.',
      approach: 'Save curr.next before overwriting it so you never lose the remainder of the list.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      edgeCases: ['Empty list (null).', 'Single node.', 'Cycle prevention by starting prev at null.'],
      optimizedCode: {
        javascript: `function reverseList(head) {\n  let prev = null;\n  let curr = head;\n  while (curr !== null) {\n    const next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  return prev;\n}`,
      },
    },
    relatedBugCategories: ['loop_conditions', 'boundary_errors'],
  },

  {
    id: 15,
    slug: 'binary-tree-level-order',
    title: 'Binary Tree Level Order',
    category: 'Data Structures and Algorithms',
    topic: 'Trees & BFS',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'levelOrder',
    harnessType: 'binary_tree',
    validatorType: 'deep_equal',
    statement:
      'Given the root of a binary tree where each node has { val, left, right }, return its node values grouped level by level from top to bottom and left to right. Input arrays in tests are level-order serializations constructed into real TreeNode objects before calling your function.',
    ioSpecification: 'Implement levelOrder(root) returning number[][] grouped by depth.',
    constraints: ['0 <= number of nodes <= 50,000', 'Node values may be negative or zero.'],
    examples: [
      { input: 'root = [3, 9, 20, null, null, 15, 7]', output: '[[3], [9, 20], [15, 7]]', explanation: 'Depth 0: [3], Depth 1: [9, 20], Depth 2: [15, 7].' },
      { input: 'root = []', output: '[]', explanation: 'An empty tree (null) returns [].' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `// TreeNode shape: { val: number, left: TreeNode | null, right: TreeNode | null }\nfunction levelOrder(root) {\n  // Return node values grouped by depth.\n  \n}\n`,
      typescript: `interface TreeNode { val: number; left: TreeNode | null; right: TreeNode | null; }\nfunction levelOrder(root: TreeNode | null): number[][] {\n  \n}\n`,
      python: `def level_order(root) -> list[list[int]]:\n    pass\n`,
      cpp: `#include <vector>\nstruct TreeNode { int val; TreeNode *left, *right; };\nstd::vector<std::vector<int>> levelOrder(TreeNode* root) { return {}; }\n`,
      java: `import java.util.*;\nclass Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) { return new ArrayList<>(); }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Balanced example', args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]] },
      { id: 'v2', label: 'Empty tree', args: [[]], expected: [] },
      { id: 'h1', label: 'Single zero node', args: [[0]], expected: [[0]], hidden: true },
      { id: 'h2', label: 'Left-skewed tree', args: [[1, 2, null, 3, null]], expected: [[1], [2], [3]], hidden: true },
    ],
    editorial: {
      summary: 'Perform Breadth-First Search with a queue, snapshotting levelSize before processing each level.',
      approach: 'Use a head index pointer instead of Array.prototype.shift() to keep queue dequeue O(1).',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Null root.', 'Nodes with value 0.', 'Skewed trees.'],
      optimizedCode: {
        javascript: `function levelOrder(root) {\n  if (!root) return [];\n  const result = [];\n  const queue = [root];\n  let head = 0;\n  while (head < queue.length) {\n    const size = queue.length - head;\n    const level = [];\n    for (let i = 0; i < size; i++) {\n      const node = queue[head++];\n      level.push(node.val);\n      if (node.left) queue.push(node.left);\n      if (node.right) queue.push(node.right);\n    }\n    result.push(level);\n  }\n  return result;\n}`,
      },
    },
    relatedBugCategories: ['loop_conditions', 'boundary_errors'],
  },

  {
    id: 16,
    slug: 'shortest-unweighted-path',
    title: 'Shortest Unweighted Path',
    category: 'Data Structures and Algorithms',
    topic: 'Graphs & BFS',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'shortestPath',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of undirected edges [u, v], a start node, and an end node, return the minimum number of edges required to travel from start to end. If start === end, return 0. If end is unreachable from start, return -1.',
    ioSpecification: 'Implement shortestPath(edges, start, end) returning the minimum edge count or -1.',
    constraints: ['0 <= edges.length <= 100,000', 'Graph may be disconnected or contain cycles.'],
    examples: [
      {
        input: 'edges = [["A","B"],["A","C"],["B","D"],["C","E"],["E","D"]], start = "A", end = "D"',
        output: '2',
        explanation: 'A -> B -> D uses 2 edges (shorter than A -> C -> E -> D which uses 3).',
      },
      {
        input: 'edges = [["A","B"],["C","D"]], start = "A", end = "D"',
        output: '-1',
        explanation: 'A and D are in separate connected components.',
      },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function shortestPath(edges, start, end) {\n  // Return minimum number of edges from start to end, or -1 if unreachable.\n  \n}\n`,
      typescript: `function shortestPath(edges: [string, string][], start: string, end: string): number {\n  \n}\n`,
      python: `def shortest_path(edges: list[list[str]], start: str, end: str) -> int:\n    pass\n`,
      cpp: `#include <vector>\n#include <string>\nint shortestPath(const std::vector<std::pair<std::string,std::string>>& edges, const std::string& start, const std::string& end) { return -1; }\n`,
      java: `import java.util.*;\nclass Solution {\n    public int shortestPath(List<List<String>> edges, String start, String end) { return -1; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Two paths of length 2 and 3', args: [[['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['E', 'D']], 'A', 'D'], expected: 2 },
      { id: 'v2', label: 'Unreachable node', args: [[['A', 'B'], ['C', 'D']], 'A', 'D'], expected: -1 },
      { id: 'h1', label: 'Start equals end', args: [[['A', 'B']], 'A', 'A'], expected: 0, hidden: true },
      { id: 'h2', label: 'Cycle in graph', args: [[['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'F']], 'A', 'F'], expected: 2, hidden: true },
      { id: 'h3', label: 'Empty edges distinct nodes', args: [[], 'X', 'Y'], expected: -1, hidden: true },
    ],
    editorial: {
      summary: 'Build an undirected adjacency list and run Breadth-First Search from start with a visited set.',
      approach: 'Mark nodes visited when enqueuing (not when dequeuing) so no node is enqueued multiple times.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      edgeCases: ['start === end returns 0.', 'Disconnected graphs.', 'Cycles causing infinite loops without a visited set.'],
      optimizedCode: {
        javascript: `function shortestPath(edges, start, end) {\n  if (start === end) return 0;\n  const adj = new Map();\n  for (const [u, v] of edges) {\n    if (!adj.has(u)) adj.set(u, []);\n    if (!adj.has(v)) adj.set(v, []);\n    adj.get(u).push(v);\n    adj.get(v).push(u);\n  }\n  const visited = new Set([start]);\n  const queue = [[start, 0]];\n  let head = 0;\n  while (head < queue.length) {\n    const [node, dist] = queue[head++];\n    for (const next of adj.get(node) ?? []) {\n      if (next === end) return dist + 1;\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push([next, dist + 1]);\n      }\n    }\n  }\n  return -1;\n}`,
      },
    },
    relatedBugCategories: ['loop_conditions', 'boundary_errors'],
  },

  {
    id: 17,
    slug: 'minimum-coins',
    title: 'Minimum Coins',
    category: 'Data Structures and Algorithms',
    topic: 'Dynamic Programming',
    difficulty: 'Medium',
    estimatedMinutes: 18,
    kind: 'algorithm',
    functionName: 'minCoins',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of positive integer coin denominations (with unlimited supply of each coin) and a non-negative target amount, return the fewest coins needed to make exactly amount. If amount cannot be formed, return -1.',
    ioSpecification: 'Implement minCoins(coins, amount) returning minimum coin count or -1.',
    constraints: ['1 <= coins.length <= 50', '0 <= amount <= 10,000', 'Greedy selection does not always work (e.g., [1, 3, 4], amount 6).'],
    examples: [
      { input: 'coins = [1, 3, 4], amount = 6', output: '2', explanation: '3 + 3 = 6 uses 2 coins (greedy 4 + 1 + 1 uses 3).' },
      { input: 'coins = [2], amount = 3', output: '-1', explanation: 'Odd amount 3 cannot be made using only 2-unit coins.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function minCoins(coins, amount) {\n  // Return fewest coins needed to form amount, or -1.\n  \n}\n`,
      typescript: `function minCoins(coins: number[], amount: number): number {\n  \n}\n`,
      python: `def min_coins(coins: list[int], amount: int) -> int:\n    pass\n`,
      cpp: `#include <vector>\nint minCoins(const std::vector<int>& coins, int amount) { return -1; }\n`,
      java: `class Solution {\n    public int minCoins(int[] coins, int amount) { return -1; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Non-greedy canonical trap', args: [[1, 3, 4], 6], expected: 2 },
      { id: 'v2', label: 'Impossible amount', args: [[2], 3], expected: -1 },
      { id: 'h1', label: 'Zero amount', args: [[1, 5], 0], expected: 0, hidden: true },
      { id: 'h2', label: 'Standard coins', args: [[1, 2, 5], 11], expected: 3, hidden: true },
      { id: 'h3', label: 'Coin larger than amount', args: [[10, 20], 5], expected: -1, hidden: true },
    ],
    editorial: {
      summary: 'Use bottom-up 1D dynamic programming where dp[a] is the fewest coins needed for sum a.',
      approach: 'Initialize dp[0] = 0 and all other entries to amount + 1. For each sum a from 1..amount, try every coin <= a.',
      timeComplexity: 'O(amount * coins.length)',
      spaceComplexity: 'O(amount)',
      edgeCases: ['Greedy failure on [1, 3, 4] for 6.', 'amount === 0 returns 0.', 'Coins larger than amount.'],
      optimizedCode: {
        javascript: `function minCoins(coins, amount) {\n  const dp = new Array(amount + 1).fill(amount + 1);\n  dp[0] = 0;\n  for (let a = 1; a <= amount; a++) {\n    for (const c of coins) {\n      if (c <= a && dp[a - c] + 1 < dp[a]) {\n        dp[a] = dp[a - c] + 1;\n      }\n    }\n  }\n  return dp[amount] > amount ? -1 : dp[amount];\n}`,
      },
    },
    relatedBugCategories: ['boundary_errors', 'performance'],
  },

  {
    id: 18,
    slug: 'count-islands',
    title: 'Count Islands',
    category: 'Data Structures and Algorithms',
    topic: 'Graphs & Grid Traversal',
    difficulty: 'Medium',
    estimatedMinutes: 15,
    kind: 'algorithm',
    functionName: 'countIslands',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given a 2D grid of 0s (water) and 1s (land), count the number of islands. An island is a group of 1s connected horizontally or vertically (4-directional). Diagonal contact does NOT connect two islands.',
    ioSpecification: 'Implement countIslands(grid) where grid is number[][] of 0s and 1s. Return the integer count.',
    constraints: ['0 <= rows, cols <= 200', 'Do not connect cells diagonally.'],
    examples: [
      { input: 'grid = [[1,1,0],[0,0,1],[0,1,1]]', output: '2', explanation: 'Top-left (0,0)-(0,1) and bottom-right (1,2)-(2,1)-(2,2) only touch diagonally, so they are 2 separate islands.' },
      { input: 'grid = [[0,0],[0,0]]', output: '0', explanation: 'No land cells exist.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function countIslands(grid) {\n  // Count 4-directionally connected groups of 1s.\n  \n}\n`,
      typescript: `function countIslands(grid: number[][]): number {\n  \n}\n`,
      python: `def count_islands(grid: list[list[int]]) -> int:\n    pass\n`,
      cpp: `#include <vector>\nint countIslands(std::vector<std::vector<int>> grid) { return 0; }\n`,
      java: `class Solution {\n    public int countIslands(int[][] grid) { return 0; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Diagonal touch stays separate', args: [[[1, 1, 0], [0, 0, 1], [0, 1, 1]]], expected: 2 },
      { id: 'v2', label: 'All water', args: [[[0, 0], [0, 0]]], expected: 0 },
      { id: 'h1', label: 'Empty grid', args: [[]], expected: 0, hidden: true },
      { id: 'h2', label: 'Checkerboard pattern', args: [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], expected: 5, hidden: true },
      { id: 'h3', label: 'Single U-shaped island', args: [[[1, 0, 1], [1, 0, 1], [1, 1, 1]]], expected: 1, hidden: true },
    ],
    editorial: {
      summary: 'Iterate over every cell; when an unvisited 1 is found, increment count and flood-fill its 4-directional neighbors iteratively.',
      approach: 'Using an explicit stack/queue avoids recursion stack overflow on large snake-shaped grids.',
      timeComplexity: 'O(rows * cols)',
      spaceComplexity: 'O(rows * cols)',
      edgeCases: ['Diagonal adjacency must NOT merge islands.', 'Empty grid.', 'Non-rectangular or 1-row grids.'],
      optimizedCode: {
        javascript: `function countIslands(grid) {\n  const rows = grid.length;\n  if (!rows) return 0;\n  const cols = grid[0].length;\n  const seen = Array.from({ length: rows }, () => new Uint8Array(cols));\n  let islands = 0;\n  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < cols; c++) {\n      if (grid[r][c] === 1 && !seen[r][c]) {\n        islands++;\n        const stack = [[r, c]];\n        seen[r][c] = 1;\n        while (stack.length) {\n          const [cr, cc] = stack.pop();\n          for (const [dr, dc] of dirs) {\n            const nr = cr + dr, nc = cc + dc;\n            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1 && !seen[nr][nc]) {\n              seen[nr][nc] = 1;\n              stack.push([nr, nc]);\n            }\n          }\n        }\n      }\n    }\n  }\n  return islands;\n}`,
      },
    },
    relatedBugCategories: ['indexing', 'boundary_errors'],
  },

  // =========================================================================
  // C. COMPETITIVE PROGRAMMING — 5 QUESTIONS (19–21 here, 22–23 in Part 2)
  // =========================================================================
  {
    id: 19,
    slug: 'range-sum-queries',
    title: 'Range Sum Queries',
    category: 'Competitive Programming',
    topic: 'Prefix Sums',
    difficulty: 'Easy',
    estimatedMinutes: 12,
    kind: 'algorithm',
    functionName: 'rangeSumQueries',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an integer array nums and a list of inclusive, zero-based queries [left, right], return an array containing the sum of elements from index left through right for each query. Your solution must preprocess nums to answer up to 100,000 queries efficiently.',
    ioSpecification: 'Implement rangeSumQueries(nums, queries) returning number[].',
    constraints: [
      '1 <= nums.length <= 100,000',
      '0 <= queries.length <= 100,000',
      '0 <= left <= right < nums.length',
      'O(n + q) total time required; O(n * q) loops will time out on large inputs.',
    ],
    examples: [
      { input: 'nums = [3, 1, 4, 2], queries = [[1, 3]]', output: '[7]', explanation: 'nums[1] + nums[2] + nums[3] = 1 + 4 + 2 = 7.' },
      { input: 'nums = [-2, 5, -1], queries = [[0, 2], [0, 0]]', output: '[2, -2]', explanation: 'Full range sums to 2; single-index range [0,0] is -2.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function rangeSumQueries(nums, queries) {\n  // Preprocess prefix sums to answer inclusive [left, right] queries in O(1) each.\n  \n}\n`,
      typescript: `function rangeSumQueries(nums: number[], queries: [number, number][]): number[] {\n  \n}\n`,
      python: `def range_sum_queries(nums: list[int], queries: list[list[int]]) -> list[int]:\n    pass\n`,
      cpp: `#include <vector>\nstd::vector<long long> rangeSumQueries(const std::vector<int>& nums, const std::vector<std::pair<int,int>>& queries) { return {}; }\n`,
      java: `class Solution {\n    public long[] rangeSumQueries(int[] nums, int[][] queries) { return new long[0]; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Single inclusive query', args: [[3, 1, 4, 2], [[1, 3]]], expected: [7] },
      { id: 'v2', label: 'Negatives and single-index query', args: [[-2, 5, -1], [[0, 2], [0, 0]]], expected: [2, -2] },
      { id: 'h1', label: 'Empty queries list', args: [[1, 2, 3], []], expected: [], hidden: true },
      {
        id: 'h2',
        label: 'Performance stress (10,000 elems, 50,000 queries)',
        args: [
          Array.from({ length: 10000 }, (_, i) => (i % 7) - 3),
          Array.from({ length: 50000 }, (_, q) => {
            const l = (q * 13) % 5000;
            const r = l + 4999;
            return [l, r];
          }),
        ],
        expected: (() => {
          const arr = Array.from({ length: 10000 }, (_, i) => (i % 7) - 3);
          const pref = new Array(10001).fill(0);
          for (let i = 0; i < 10000; i++) pref[i + 1] = pref[i] + arr[i];
          return Array.from({ length: 50000 }, (_, q) => {
            const l = (q * 13) % 5000;
            return pref[l + 5000] - pref[l];
          });
        })(),
        hidden: true,
      },
    ],
    editorial: {
      summary: 'Build a 1-indexed prefix sum array prefix[i+1] = prefix[i] + nums[i], then answer each query [l, r] as prefix[r + 1] - prefix[l].',
      approach: 'Using length n + 1 with prefix[0] = 0 avoids special-casing l === 0.',
      timeComplexity: 'O(n + q)',
      spaceComplexity: 'O(n)',
      edgeCases: ['left === 0.', 'left === right.', 'Large query count causing O(n*q) timeout.'],
      optimizedCode: {
        javascript: `function rangeSumQueries(nums, queries) {\n  const prefix = new Array(nums.length + 1).fill(0);\n  for (let i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];\n  return queries.map(([l, r]) => prefix[r + 1] - prefix[l]);\n}`,
      },
    },
    relatedBugCategories: ['indexing', 'performance'],
  },

  {
    id: 20,
    slug: 'minimum-maximum-workload',
    title: 'Minimum Maximum Workload',
    category: 'Competitive Programming',
    topic: 'Binary Search on Answer',
    difficulty: 'Hard',
    estimatedMinutes: 22,
    kind: 'algorithm',
    functionName: 'minMaxWorkload',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an array of positive integer task workloads and an integer k, split the array into exactly k nonempty contiguous groups such that the largest group sum is as small as possible. Return that minimized largest group sum.',
    ioSpecification: 'Implement minMaxWorkload(workloads, k) returning the minimum achievable maximum group sum.',
    constraints: ['1 <= k <= workloads.length <= 100,000', '1 <= workloads[i] <= 10^6'],
    examples: [
      { input: 'workloads = [7, 2, 5, 10, 8], k = 2', output: '18', explanation: 'Split into [7, 2, 5] (sum 14) and [10, 8] (sum 18).' },
      { input: 'workloads = [1, 2, 3, 4, 5], k = 5', output: '5', explanation: 'Each task goes into its own group, max is 5.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function minMaxWorkload(workloads, k) {\n  // Split into k nonempty contiguous groups minimizing the largest group sum.\n  \n}\n`,
      typescript: `function minMaxWorkload(workloads: number[], k: number): number {\n  \n}\n`,
      python: `def min_max_workload(workloads: list[int], k: int) -> int:\n    pass\n`,
      cpp: `#include <vector>\nlong long minMaxWorkload(const std::vector<int>& workloads, int k) { return 0; }\n`,
      java: `class Solution {\n    public long minMaxWorkload(int[] workloads, int k) { return 0; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Two balanced partitions', args: [[7, 2, 5, 10, 8], 2], expected: 18 },
      { id: 'v2', label: 'k equals array length', args: [[1, 2, 3, 4, 5], 5], expected: 5 },
      { id: 'h1', label: 'k equals 1', args: [[4, 6, 10], 1], expected: 20, hidden: true },
      { id: 'h2', label: 'Three groups uneven', args: [[10, 20, 30, 40], 3], expected: 40, hidden: true },
    ],
    editorial: {
      summary: 'Binary search the candidate maximum sum between max(workloads) and sum(workloads), greedily checking whether the array can be partitioned into <= k groups within that cap.',
      approach: 'Feasibility is monotonic: if cap M works, any cap > M also works.',
      timeComplexity: 'O(n log(sum(workloads)))',
      spaceComplexity: 'O(1)',
      edgeCases: ['Lower bound must start at max(workloads), not 0.', 'k = 1 or k = n.'],
      optimizedCode: {
        javascript: `function minMaxWorkload(workloads, k) {\n  let lo = 0, hi = 0;\n  for (const w of workloads) {\n    if (w > lo) lo = w;\n    hi += w;\n  }\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    let groups = 1, cur = 0;\n    for (const w of workloads) {\n      if (cur + w > mid) { groups++; cur = w; }\n      else cur += w;\n    }\n    if (groups <= k) hi = mid;\n    else lo = mid + 1;\n  }\n  return lo;\n}`,
      },
    },
    relatedBugCategories: ['loop_conditions', 'boundary_errors'],
  },

  {
    id: 21,
    slug: 'count-inversions',
    title: 'Count Inversions',
    category: 'Competitive Programming',
    topic: 'Divide & Conquer / Merge Sort',
    difficulty: 'Hard',
    estimatedMinutes: 25,
    kind: 'algorithm',
    functionName: 'countInversions',
    harnessType: 'standard',
    validatorType: 'deep_equal',
    statement:
      'Given an integer array nums, count the number of inversion pairs (i, j) such that i < j and nums[i] > nums[j]. Large inputs require better than O(n^2) time.',
    ioSpecification: 'Implement countInversions(nums) returning the total inversion count.',
    constraints: ['0 <= nums.length <= 100,000', 'O(n log n) algorithm required (Merge Sort or Fenwick Tree).'],
    examples: [
      { input: 'nums = [2, 4, 1, 3, 5]', output: '3', explanation: 'Inversions are (2,1), (4,1), and (4,3).' },
      { input: 'nums = [1, 2, 3]', output: '0', explanation: 'Already sorted arrays have 0 inversions.' },
    ],
    supportedLanguages: [...ALGO_LANGS],
    executableLanguages: [...ALGO_EXEC],
    starterCode: {
      javascript: `function countInversions(nums) {\n  // Count pairs (i, j) with i < j and nums[i] > nums[j] in O(n log n).\n  \n}\n`,
      typescript: `function countInversions(nums: number[]): number {\n  \n}\n`,
      python: `def count_inversions(nums: list[int]) -> int:\n    pass\n`,
      cpp: `#include <vector>\nlong long countInversions(const std::vector<int>& nums) { return 0; }\n`,
      java: `class Solution {\n    public long countInversions(int[] nums) { return 0; }\n}\n`,
    },
    tests: [
      { id: 'v1', label: 'Standard 5-element array', args: [[2, 4, 1, 3, 5]], expected: 3 },
      { id: 'v2', label: 'Already sorted', args: [[1, 2, 3]], expected: 0 },
      { id: 'h1', label: 'Equal values are not inversions', args: [[3, 3, 3]], expected: 0, hidden: true },
      { id: 'h2', label: 'Reverse sorted small', args: [[5, 4, 3, 2, 1]], expected: 10, hidden: true },
      {
        id: 'h3',
        label: 'Large reverse-sorted input (n = 25,000, requires O(n log n))',
        args: [Array.from({ length: 25000 }, (_, i) => 25000 - i)],
        expected: (25000 * 24999) / 2,
        hidden: true,
      },
    ],
    editorial: {
      summary: 'Augment Merge Sort: whenever an element from the right half is strictly smaller than the current left-half element, add the number of remaining elements in the left half to the inversion count.',
      approach: 'Use <= when comparing left[i] <= right[j] so equal elements are NOT counted as inversions.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      edgeCases: ['Equal elements must use <= (not <).', 'Large n = 25,000 where O(n^2) exceeds the time limit.'],
      optimizedCode: {
        javascript: `function countInversions(nums) {\n  const arr = nums.slice();\n  const temp = new Array(arr.length);\n  function sort(l, r) {\n    if (r - l <= 1) return 0;\n    const m = (l + r) >> 1;\n    let inv = sort(l, m) + sort(m, r);\n    let i = l, j = m, k = l;\n    while (i < m && j < r) {\n      if (arr[i] <= arr[j]) temp[k++] = arr[i++];\n      else { temp[k++] = arr[j++]; inv += m - i; }\n    }\n    while (i < m) temp[k++] = arr[i++];\n    while (j < r) temp[k++] = arr[j++];\n    for (let p = l; p < r; p++) arr[p] = temp[p];\n    return inv;\n  }\n  return sort(0, arr.length);\n}`,
      },
    },
    relatedBugCategories: ['performance', 'duplicates'],
  },
];
