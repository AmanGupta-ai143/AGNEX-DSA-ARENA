import type {
  ArenaDifficultyMeta,
  ArenaLanguage,
  ArenaNavItem,
  ArenaRoadmapStage,
  ArenaTopicMeta,
} from './types.ts'

export const ARENA_LANGUAGES: readonly ArenaLanguage[] = ['Java', 'C++', 'Python']

export const ARENA_NAV_ITEMS: readonly ArenaNavItem[] = [
  { id: 'dashboard', label: 'DSA Dashboard', shortLabel: 'Dashboard', to: '/arena', end: true },
  { id: 'questions', label: 'All Questions', shortLabel: 'Questions', to: '/arena/questions' },
  { id: 'topics', label: 'Topic-wise Practice', shortLabel: 'Topics', to: '/arena/topics' },
  { id: 'difficulty', label: 'Difficulty-wise Practice', shortLabel: 'Difficulty', to: '/arena/difficulty' },
  { id: 'roadmap', label: 'Learning Roadmap', shortLabel: 'Roadmap', to: '/arena/roadmap' },
  { id: 'bookmarks', label: 'Bookmarked Questions', shortLabel: 'Bookmarks', to: '/arena/bookmarks' },
  { id: 'submissions', label: 'My Submissions', shortLabel: 'Submissions', to: '/arena/submissions' },
  { id: 'revision', label: 'Revision Centre', shortLabel: 'Revision', to: '/arena/revision' },
  { id: 'analytics', label: 'Performance Analytics', shortLabel: 'Analytics', to: '/arena/analytics' },
]

export const ARENA_DIFFICULTIES: readonly ArenaDifficultyMeta[] = [
  {
    id: 'easy',
    label: 'Easy',
    summary:
      'Core syntax, single-pass traversal, straightforward math, and foundational data-structure operations.',
    focusAreas: [
      'Input/output & control flow',
      'Single-loop array and string patterns',
      'Direct hashing, stacks, and simple traversal',
    ],
  },
  {
    id: 'medium',
    label: 'Medium',
    summary:
      'Multi-step reasoning combining classic algorithms, invariants, and time/space trade-offs.',
    focusAreas: [
      'Binary search on answers & rotated arrays',
      'Sliding window, two pointers, and backtracking',
      'Trees, BSTs, graph traversals, and standard DP',
    ],
  },
  {
    id: 'hard',
    label: 'Hard',
    summary:
      'Optimal solutions requiring tight bounds, composite data structures, or non-obvious state transitions.',
    focusAreas: [
      'Advanced DP & interval optimization',
      'Hard graph algorithms (bridges, articulation points)',
      'Custom designs such as LRU Cache and stream medians',
    ],
  },
]

/**
 * Initial 18 DSA topic categories from the AGNEX DSA Arena specification.
 *
 * `publishedCount` remains 0 until verified original problem statements,
 * test cases, reference solutions, and editorials are added in Phase 5+.
 * `plannedCount` reflects the exact numbered titles in the initial spec.
 */
export const ARENA_TOPICS: readonly ArenaTopicMeta[] = [
  {
    id: 'programming-basics',
    categoryNumber: '01',
    name: 'Programming Basics',
    description: 'Variables, conditionals, loops, digit manipulation, and first problem-solving habits.',
    levelRange: 'Beginner',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'basic-mathematics',
    categoryNumber: '02',
    name: 'Basic Mathematics',
    description: 'Primes, divisibility, GCD/LCM, base conversion, modular arithmetic, and integer roots.',
    levelRange: 'Beginner–Easy',
    plannedCount: 20,
    publishedCount: 0,
  },
  {
    id: 'time-space-complexity',
    categoryNumber: '03',
    name: 'Time and Space Complexity',
    description: 'Big-O analysis for loops, nested dependencies, recursion trees, and memory trade-offs.',
    levelRange: 'Beginner–Easy',
    plannedCount: 10,
    publishedCount: 0,
  },
  {
    id: 'arrays',
    categoryNumber: '04',
    name: 'Arrays',
    description: 'Traversal, rotation, prefix techniques, subarrays, voting, and classic in-place problems.',
    levelRange: 'Easy–Hard',
    plannedCount: 30,
    publishedCount: 0,
  },
  {
    id: 'strings',
    categoryNumber: '05',
    name: 'Strings',
    description: 'Frequency maps, palindromes, anagrams, pattern matching, compression, and windows.',
    levelRange: 'Easy–Hard',
    plannedCount: 20,
    publishedCount: 0,
  },
  {
    id: 'searching',
    categoryNumber: '06',
    name: 'Searching',
    description: 'Linear search, binary search bounds, rotated arrays, peak finding, and 2D search.',
    levelRange: 'Easy–Hard',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'sorting',
    categoryNumber: '07',
    name: 'Sorting',
    description: 'Elementary and divide-and-conquer sorts, partitioning, intervals, inversions, and kth order.',
    levelRange: 'Easy–Hard',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'hashing',
    categoryNumber: '08',
    name: 'Hashing',
    description: 'Frequency lookup, prefix-sum maps, grouping, distinct window counts, and pair matching.',
    levelRange: 'Easy–Medium',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'two-pointers',
    categoryNumber: '09',
    name: 'Two Pointers',
    description: 'Opposing and fast/slow pointers for sorted pairs, triplets, water containers, and compaction.',
    levelRange: 'Easy–Hard',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'sliding-window',
    categoryNumber: '10',
    name: 'Sliding Window',
    description: 'Fixed and variable windows for subarray sums, distinct characters, and optimal spans.',
    levelRange: 'Easy–Hard',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'recursion-backtracking',
    categoryNumber: '11',
    name: 'Recursion and Backtracking',
    description: 'Call-stack reasoning, subsets, permutations, N-Queens, Sudoku, and grid search.',
    levelRange: 'Easy–Hard',
    plannedCount: 20,
    publishedCount: 0,
  },
  {
    id: 'linked-lists',
    categoryNumber: '12',
    name: 'Linked Lists',
    description: 'Pointer manipulation, reversal, cycle detection, merging, intersection, and k-group transforms.',
    levelRange: 'Easy–Hard',
    plannedCount: 20,
    publishedCount: 0,
  },
  {
    id: 'stacks-queues',
    categoryNumber: '13',
    name: 'Stacks and Queues',
    description: 'LIFO/FIFO implementations, monotonic stacks, histograms, LRU cache, and stock span.',
    levelRange: 'Easy–Hard',
    plannedCount: 20,
    publishedCount: 0,
  },
  {
    id: 'binary-search-trees',
    categoryNumber: '14',
    name: 'Binary Search Trees',
    description: 'BST operations, validation, LCA, successor/predecessor, balancing, and recovery.',
    levelRange: 'Easy–Hard',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'trees-binary-trees',
    categoryNumber: '15',
    name: 'Trees and Binary Trees',
    description: 'DFS/BFS traversals, depth, diameter, views, reconstruction, symmetry, and max path sum.',
    levelRange: 'Easy–Hard',
    plannedCount: 20,
    publishedCount: 0,
  },
  {
    id: 'heaps-priority-queues',
    categoryNumber: '16',
    name: 'Heaps and Priority Queues',
    description: 'Heap mechanics, heapify, kth elements, k-way merges, scheduling, and stream medians.',
    levelRange: 'Medium–Hard',
    plannedCount: 15,
    publishedCount: 0,
  },
  {
    id: 'graphs',
    categoryNumber: '17',
    name: 'Graphs',
    description: 'Representations, BFS/DFS, cycles, topological sort, shortest paths, MSTs, and bridges.',
    levelRange: 'Medium–Hard',
    plannedCount: 22,
    publishedCount: 0,
  },
  {
    id: 'dynamic-programming',
    categoryNumber: '18',
    name: 'Dynamic Programming',
    description: 'Memoization, tabulation, knapsack, subsequences, grids, partitions, and interval DP.',
    levelRange: 'Easy–Hard',
    plannedCount: 30,
    publishedCount: 0,
  },
]

export const ARENA_ROADMAP_STAGES: readonly ArenaRoadmapStage[] = [
  {
    stage: 1,
    title: 'Programming Foundations',
    description: 'Build fluency with input/output, control flow, loops, and basic numeric logic.',
    topicIds: ['programming-basics'],
    prerequisites: ['None — start here'],
  },
  {
    stage: 2,
    title: 'Basic Mathematics and Complexity',
    description: 'Strengthen number theory intuition and learn to measure runtime and memory growth.',
    topicIds: ['basic-mathematics', 'time-space-complexity'],
    prerequisites: ['Stage 1: Programming Foundations'],
  },
  {
    stage: 3,
    title: 'Arrays and Strings',
    description: 'Master linear data structures, manipulation patterns, and character/subarray reasoning.',
    topicIds: ['arrays', 'strings'],
    prerequisites: ['Stage 2: Basic Mathematics and Complexity'],
  },
  {
    stage: 4,
    title: 'Searching and Sorting',
    description: 'Move from linear scans to logarithmic search and structured ordering algorithms.',
    topicIds: ['searching', 'sorting'],
    prerequisites: ['Stage 3: Arrays and Strings'],
  },
  {
    stage: 5,
    title: 'Hashing and Problem-Solving Patterns',
    description: 'Trade space for time with hash maps, two pointers, and sliding windows.',
    topicIds: ['hashing', 'two-pointers', 'sliding-window'],
    prerequisites: ['Stage 3: Arrays and Strings', 'Stage 4: Searching and Sorting'],
  },
  {
    stage: 6,
    title: 'Recursion and Backtracking',
    description: 'Decompose problems into subproblems and explore constrained decision trees.',
    topicIds: ['recursion-backtracking'],
    prerequisites: ['Stage 2: Basic Mathematics and Complexity', 'Stage 3: Arrays and Strings'],
  },
  {
    stage: 7,
    title: 'Linked Lists',
    description: 'Work safely with node references, pointer reversals, and cycle detection.',
    topicIds: ['linked-lists'],
    prerequisites: ['Stage 5: Hashing and Problem-Solving Patterns'],
  },
  {
    stage: 8,
    title: 'Stacks and Queues',
    description: 'Design LIFO/FIFO structures and solve monotonic and expression-parsing challenges.',
    topicIds: ['stacks-queues'],
    prerequisites: ['Stage 7: Linked Lists'],
  },
  {
    stage: 9,
    title: 'Trees and BST',
    description: 'Navigate hierarchical data using traversals, recursion, and ordered tree invariants.',
    topicIds: ['trees-binary-trees', 'binary-search-trees'],
    prerequisites: ['Stage 6: Recursion and Backtracking', 'Stage 8: Stacks and Queues'],
  },
  {
    stage: 10,
    title: 'Heaps',
    description: 'Maintain dynamic min/max priorities for kth queries, merges, and scheduling.',
    topicIds: ['heaps-priority-queues'],
    prerequisites: ['Stage 4: Searching and Sorting', 'Stage 9: Trees and BST'],
  },
  {
    stage: 11,
    title: 'Graphs',
    description: 'Model networks and solve traversal, shortest-path, connectivity, and spanning-tree problems.',
    topicIds: ['graphs'],
    prerequisites: ['Stage 8: Stacks and Queues', 'Stage 9: Trees and BST'],
  },
  {
    stage: 12,
    title: 'Dynamic Programming',
    description: 'Optimize overlapping subproblems systematically using memoization and tabulation.',
    topicIds: ['dynamic-programming'],
    prerequisites: ['Stage 6: Recursion and Backtracking', 'Stage 11: Graphs (recommended)'],
  },
]

export const TOTAL_PLANNED_QUESTIONS = ARENA_TOPICS.reduce(
  (sum, topic) => sum + topic.plannedCount,
  0,
)

export const TOTAL_PUBLISHED_QUESTIONS = ARENA_TOPICS.reduce(
  (sum, topic) => sum + topic.publishedCount,
  0,
)

/** Featured core topics shown in the dashboard preview grid. */
export const DASHBOARD_CORE_TOPIC_IDS: readonly string[] = [
  'arrays',
  'strings',
  'searching',
  'sorting',
  'recursion-backtracking',
  'linked-lists',
  'trees-binary-trees',
  'graphs',
  'dynamic-programming',
]

export function getTopicById(topicId: string): ArenaTopicMeta | undefined {
  return ARENA_TOPICS.find((topic) => topic.id === topicId)
}

export function getStageQuestionCount(stage: ArenaRoadmapStage): number {
  return stage.topicIds.reduce((sum, id) => sum + (getTopicById(id)?.plannedCount ?? 0), 0)
}
