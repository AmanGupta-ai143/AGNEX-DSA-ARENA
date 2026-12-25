import { findArenaTopic } from './topics.ts'
import type { ArenaDifficulty, ArenaPublicQuestion } from './types.ts'

export interface AdminQuestionDraft {
  id: string
  slug: string
  title: string
  topicId: string
  difficulty: ArenaDifficulty
  statement: string
  inputFormat: string
  outputFormat: string
  constraintsText: string // newline separated
  sampleInput: string
  sampleOutput: string
  sampleExplanation: string
  hintsText: string // newline separated
  editorial: string
  optimalApproach: string
  timeComplexity: string
  spaceComplexity: string
  published: boolean
}

export function validateAdminQuestion(draft: AdminQuestionDraft): string[] {
  const errors: string[] = []
  if (!/^AGX-[A-Z]+-\d{3}$/.test(draft.id.trim())) {
    errors.push('Question ID must match AGX-<CODE>-<NNN> (e.g. AGX-ARR-011).')
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug.trim())) {
    errors.push('Slug must be lowercase kebab-case (e.g. balanced-running-sum).')
  }
  if (draft.title.trim().length < 3) {
    errors.push('Title must be at least 3 characters.')
  }
  if (!findArenaTopic(draft.topicId)) {
    errors.push('Selected topic/stage does not exist.')
  }
  if (draft.statement.trim().length < 20) {
    errors.push('Problem statement must be at least 20 characters.')
  }
  if (draft.constraintsText.trim() === '') {
    errors.push('At least one constraint is required.')
  }
  if (draft.sampleInput.trim() === '' || draft.sampleOutput.trim() === '') {
    errors.push('Sample input and sample output are required.')
  }
  if (draft.editorial.trim().length < 20) {
    errors.push('Editorial explanation must be at least 20 characters.')
  }
  if (draft.timeComplexity.trim() === '' || draft.spaceComplexity.trim() === '') {
    errors.push('Time and space complexity are required.')
  }
  return errors
}

export function draftToPublicQuestion(draft: AdminQuestionDraft): ArenaPublicQuestion {
  const topic = findArenaTopic(draft.topicId)
  return {
    id: draft.id.trim(),
    slug: draft.slug.trim(),
    title: draft.title.trim(),
    topicId: draft.topicId,
    stageOrder: topic?.order ?? 1,
    difficulty: draft.difficulty,
    tags: [draft.topicId, draft.difficulty],
    estimatedMinutes: draft.difficulty === 'easy' ? 15 : draft.difficulty === 'medium' ? 25 : 40,
    statement: draft.statement.trim(),
    inputFormat: draft.inputFormat.trim() || 'Standard input.',
    outputFormat: draft.outputFormat.trim() || 'Standard output.',
    constraints: draft.constraintsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    examples: [
      {
        input: draft.sampleInput.trim(),
        output: draft.sampleOutput.trim(),
        explanation: draft.sampleExplanation.trim() || 'Validated sample case.',
      },
    ],
    hints: draft.hintsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    editorial: draft.editorial.trim(),
    optimalApproach: draft.optimalApproach.trim() || 'Optimal algorithmic approach.',
    timeComplexity: draft.timeComplexity.trim(),
    spaceComplexity: draft.spaceComplexity.trim(),
    placementTags: ['Core DSA Concept'],
    patternTags: [draft.topicId],
    relatedIds: [],
    verified: true,
  }
}
