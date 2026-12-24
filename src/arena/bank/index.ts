import type { ArenaPublicQuestion } from '../types.ts'
import { BATCH_01_FOUNDATIONS } from './batch01_foundations.ts'
import { BATCH_02_ARRAYS_STRINGS } from './batch02_arrays_strings.ts'
import { BATCH_03_HASH_POINTERS_WINDOW } from './batch03_hashing_pointers_window.ts'
import { BATCH_04_SEARCH_SORT_RECURSION } from './batch04_search_sort_recursion.ts'
import { BATCH_05_LISTS_STACKS_QUEUES } from './batch05_lists_stacks_queues.ts'
import { BATCH_06_TREES_HEAPS_GREEDY } from './batch06_trees_heaps_greedy.ts'
import { BATCH_07_GRAPHS_DP_TRIES_BITS } from './batch07_graphs_dp_tries_bits.ts'

/**
 * Validated initial 100-question original AGNEX DSA Arena bank
 * organized across all 19 roadmap stages.
 */
export const ARENA_QUESTION_BANK: readonly ArenaPublicQuestion[] = [
  ...BATCH_01_FOUNDATIONS,
  ...BATCH_02_ARRAYS_STRINGS,
  ...BATCH_03_HASH_POINTERS_WINDOW,
  ...BATCH_04_SEARCH_SORT_RECURSION,
  ...BATCH_05_LISTS_STACKS_QUEUES,
  ...BATCH_06_TREES_HEAPS_GREEDY,
  ...BATCH_07_GRAPHS_DP_TRIES_BITS,
] as const
