import type { ArenaPublicQuestion } from '../types.ts'

/**
 * Phase 3 ORIGINAL SAMPLE SET (6 public records only).
 *
 * Strictly public student-facing problem specifications authored for AGNEX.
 * Contains ZERO hidden test cases, reference solutions, answer keys, hint
 * bodies, or editorial bodies. Those belong solely to server-side storage
 * (see docs/ARENA_DATA_ARCHITECTURE.md).
 *
 * Full Batch 1 (50 verified problems tested against an isolated judge) is
 * scheduled for Phase 5.
 */
export const PUBLIC_ARENA_QUESTIONS: readonly ArenaPublicQuestion[] = [
  {
    id: 'AGX-BAS-001',
    slug: 'print-hello-world',
    title: 'Print Hello World',
    topicId: 'programming-basics',
    subtopic: 'Standard Output',
    difficulty: 'easy',
    description:
      'Write a program that prints the exact greeting "Hello, World!" (without quotes) to standard output. This warm-up confirms that you can produce exact formatted output with no extra spaces or trailing prompts.',
    constraints: ['No input is provided.', 'Output must match capitalization and punctuation exactly.'],
    inputFormat: 'There is no input for this problem.',
    outputFormat: 'Print a single line containing: Hello, World!',
    examples: [
      {
        input: '(none)',
        output: 'Hello, World!',
        explanation: 'A single line matching the exact casing, comma, space, and exclamation mark.',
      },
      {
        input: '(empty stdin)',
        output: 'Hello, World!',
        explanation: 'Even with empty standard input, output remains unchanged.',
      },
    ],
    tags: ['basics', 'io', 'beginner'],
    supportedLanguages: ['Java', 'C++', 'Python'],
    starterCode: {
      Java: `public class Main {\n  public static void main(String[] args) {\n    // Print Hello, World!\n  }\n}\n`,
      'C++': `#include <iostream>\nusing namespace std;\n\nint main() {\n  // Print Hello, World!\n  return 0;\n}\n`,
      Python: `def solve() -> None:\n    # Print Hello, World!\n    pass\n\nif __name__ == "__main__":\n    solve()\n`,
    },
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    externalResourceUrl: null,
    hintCount: 1,
    hasEditorial: true,
    isSamplePreview: true,
  },
  {
    id: 'AGX-ARR-001',
    slug: 'find-largest-element',
    title: 'Find the Largest Element in an Array',
    topicId: 'arrays',
    subtopic: 'Array Traversal',
    difficulty: 'easy',
    description:
      'Given an array of N integers (which may include negative values and duplicates), determine and return the largest value present in the array. Avoid assuming that elements are positive or sorted.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= arr[i] <= 10^9'],
    inputFormat: 'First line: integer N. Second line: N space-separated integers arr[0] ... arr[N-1].',
    outputFormat: 'Print a single integer representing the maximum element in the array.',
    examples: [
      {
        input: '5\n3 8 2 9 5',
        output: '9',
        explanation: '9 is greater than every other value in [3, 8, 2, 9, 5].',
      },
      {
        input: '4\n-12 -5 -9 -3',
        output: '-3',
        explanation: 'All elements are negative, so -3 is the largest value.',
      },
      {
        input: '1\n42',
        output: '42',
        explanation: 'With a single element, that element is automatically the maximum.',
      },
    ],
    tags: ['arrays', 'traversal', 'linear-scan'],
    supportedLanguages: ['Java', 'C++', 'Python'],
    starterCode: {
      Java: `class Solution {\n  public int findLargest(int[] arr) {\n    // Write your solution here\n    return 0;\n  }\n}\n`,
      'C++': `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n  int findLargest(const vector<int>& arr) {\n    // Write your solution here\n    return 0;\n  }\n};\n`,
      Python: `def find_largest(arr: list[int]) -> int:\n    # Write your solution here\n    pass\n`,
    },
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    externalResourceUrl: null,
    hintCount: 2,
    hasEditorial: true,
    isSamplePreview: true,
  },
  {
    id: 'AGX-STR-001',
    slug: 'check-string-palindrome',
    title: 'Check Whether a String Is a Palindrome',
    topicId: 'strings',
    subtopic: 'Character Comparison',
    difficulty: 'easy',
    description:
      'Given a lowercase string containing only English letters, determine whether it reads the same from left to right as it does from right to left.',
    constraints: ['1 <= |s| <= 10^5', 's consists solely of lowercase ASCII letters (a-z).'],
    inputFormat: 'A single line containing the string s.',
    outputFormat: 'Print true if s is a palindrome, otherwise print false.',
    examples: [
      {
        input: 'level',
        output: 'true',
        explanation: 'Reversing "level" produces "level".',
      },
      {
        input: 'agnex',
        output: 'false',
        explanation: 'Reversing "agnex" produces "xenga", which differs from "agnex".',
      },
      {
        input: 'a',
        output: 'true',
        explanation: 'Every single-character string is a palindrome.',
      },
    ],
    tags: ['strings', 'two-pointers', 'palindrome'],
    supportedLanguages: ['Java', 'C++', 'Python'],
    starterCode: {
      Java: `class Solution {\n  public boolean isPalindrome(String s) {\n    // Write your solution here\n    return false;\n  }\n}\n`,
      'C++': `#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n  bool isPalindrome(const string& s) {\n    // Write your solution here\n    return false;\n  }\n};\n`,
      Python: `def is_palindrome(s: str) -> bool:\n    # Write your solution here\n    pass\n`,
    },
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    externalResourceUrl: null,
    hintCount: 2,
    hasEditorial: true,
    isSamplePreview: true,
  },
  {
    id: 'AGX-SRC-001',
    slug: 'implement-binary-search',
    title: 'Implement Binary Search',
    topicId: 'searching',
    subtopic: 'Binary Search',
    difficulty: 'easy',
    description:
      'Given a strictly increasing array of N distinct integers and a target value T, return the 0-based index of T using binary search. If T does not appear in the array, return -1.',
    constraints: [
      '1 <= N <= 2 * 10^5',
      '-10^9 <= arr[i], T <= 10^9',
      'arr is sorted in strictly ascending order.',
    ],
    inputFormat: 'Line 1: N and T. Line 2: N space-separated integers in ascending order.',
    outputFormat: 'Print the 0-based index of T, or -1 if absent.',
    examples: [
      {
        input: '6 16\n2 5 8 12 16 23',
        output: '4',
        explanation: 'arr[4] equals 16.',
      },
      {
        input: '6 9\n2 5 8 12 16 23',
        output: '-1',
        explanation: '9 does not exist in the array.',
      },
    ],
    tags: ['searching', 'binary-search', 'divide-and-conquer'],
    supportedLanguages: ['Java', 'C++', 'Python'],
    starterCode: {
      Java: `class Solution {\n  public int binarySearch(int[] arr, int target) {\n    // Write your solution here\n    return -1;\n  }\n}\n`,
      'C++': `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n  int binarySearch(const vector<int>& arr, int target) {\n    // Write your solution here\n    return -1;\n  }\n};\n`,
      Python: `def binary_search(arr: list[int], target: int) -> int:\n    # Write your solution here\n    pass\n`,
    },
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
    externalResourceUrl: null,
    hintCount: 2,
    hasEditorial: true,
    isSamplePreview: true,
  },
  {
    id: 'AGX-HSH-001',
    slug: 'find-two-sum-pair',
    title: 'Find the Two Sum Pair',
    topicId: 'hashing',
    subtopic: 'Hash Map Lookup',
    difficulty: 'medium',
    description:
      'Given an unsorted array of N integers and a target sum T, find the unique pair of distinct indices (i, j) with i < j such that arr[i] + arr[j] == T. Aim for a single-pass solution faster than quadratic search.',
    constraints: [
      '2 <= N <= 10^5',
      '-10^9 <= arr[i], T <= 10^9',
      'Exactly one valid index pair exists for each input.',
    ],
    inputFormat: 'Line 1: N and T. Line 2: N space-separated integers.',
    outputFormat: 'Print two space-separated 0-based indices i and j with i < j.',
    examples: [
      {
        input: '5 10\n3 8 12 5 2',
        output: '1 4',
        explanation: 'arr[1] + arr[4] = 8 + 2 = 10, and it is the only matching pair.',
      },
      {
        input: '4 7\n-4 2 1 11',
        output: '0 3',
        explanation: 'arr[0] + arr[3] = -4 + 11 = 7.',
      },
    ],
    tags: ['hashing', 'arrays', 'lookup'],
    supportedLanguages: ['Java', 'C++', 'Python'],
    starterCode: {
      Java: `class Solution {\n  public int[] twoSum(int[] arr, int target) {\n    // Write your solution here\n    return new int[] {-1, -1};\n  }\n}\n`,
      'C++': `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n  vector<int> twoSum(const vector<int>& arr, int target) {\n    // Write your solution here\n    return {-1, -1};\n  }\n};\n`,
      Python: `def two_sum(arr: list[int], target: int) -> tuple[int, int]:\n    # Write your solution here\n    pass\n`,
    },
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    externalResourceUrl: null,
    hintCount: 2,
    hasEditorial: true,
    isSamplePreview: true,
  },
  {
    id: 'AGX-DP-001',
    slug: 'climbing-stairs',
    title: 'Climbing Stairs',
    topicId: 'dynamic-programming',
    subtopic: '1D Recurrence',
    difficulty: 'easy',
    description:
      'A staircase has N steps. Starting from step 0, each move lets you climb either 1 step or 2 steps. Compute the total number of distinct step sequences that reach exactly step N.',
    constraints: ['1 <= N <= 45', 'The answer fits within a signed 64-bit integer.'],
    inputFormat: 'A single integer N.',
    outputFormat: 'Print the number of distinct ways to reach step N.',
    examples: [
      {
        input: '2',
        output: '2',
        explanation: 'Two sequences: (1, 1) and (2).',
      },
      {
        input: '4',
        output: '5',
        explanation: 'Five sequences: (1,1,1,1), (1,1,2), (1,2,1), (2,1,1), and (2,2).',
      },
      {
        input: '1',
        output: '1',
        explanation: 'Only one move: (1).',
      },
    ],
    tags: ['dynamic-programming', 'recursion', 'fibonacci'],
    supportedLanguages: ['Java', 'C++', 'Python'],
    starterCode: {
      Java: `class Solution {\n  public long climbStairs(int n) {\n    // Write your solution here\n    return 0;\n  }\n}\n`,
      'C++': `class Solution {\npublic:\n  long long climbStairs(int n) {\n    // Write your solution here\n    return 0;\n  }\n};\n`,
      Python: `def climb_stairs(n: int) -> int:\n    # Write your solution here\n    pass\n`,
    },
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    externalResourceUrl: null,
    hintCount: 2,
    hasEditorial: true,
    isSamplePreview: true,
  },
]
