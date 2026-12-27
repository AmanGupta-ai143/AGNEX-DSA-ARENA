import type { ArenaPublicQuestion } from './types.ts'

export type EditorLanguage = 'java' | 'cpp' | 'python' | 'javascript'

export interface EditorLanguageMeta {
  id: EditorLanguage
  label: string
  extension: string
}

export const EDITOR_LANGUAGES: readonly EditorLanguageMeta[] = [
  { id: 'java', label: 'Java', extension: 'java' },
  { id: 'cpp', label: 'C++', extension: 'cpp' },
  { id: 'python', label: 'Python', extension: 'py' },
  { id: 'javascript', label: 'JavaScript', extension: 'js' },
] as const

export function slugToIdentifier(slug: string, pascalCase = false): string {
  const parts = slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.toLowerCase())
  if (parts.length === 0) return pascalCase ? 'Solution' : 'solve'
  return parts
    .map((part, index) => {
      if (index === 0 && !pascalCase) return part
      return part.charAt(0).toUpperCase() + part.slice(1)
    })
    .join('')
}

/**
 * Generates clean, original starter code for each supported language.
 * Note: Actual code compilation and execution require the isolated online
 * judge (Phase 8).
 */
export function getStarterCode(
  question: Pick<ArenaPublicQuestion, 'id' | 'title' | 'slug' | 'timeComplexity' | 'spaceComplexity'>,
  language: EditorLanguage,
): string {
  const fnName = slugToIdentifier(question.slug, false)
  const pyName = question.slug.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'solve'
  const header = `${question.id} — ${question.title}`

  switch (language) {
    case 'java':
      return `// ${header}
// Target: Time ${question.timeComplexity} | Space ${question.spaceComplexity}

import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        // Read the input, solve, then print the answer
    }
}
`
    case 'cpp':
      return `// ${header}
// Target: Time ${question.timeComplexity} | Space ${question.spaceComplexity}

#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    // Read with cin, solve, then print the answer
    return 0;
}
`
    case 'python':
      return `# ${header}
# Target: Time ${question.timeComplexity} | Space ${question.spaceComplexity}

import sys

def ${pyName}(data):
    # data is a list of the input tokens; return the answer
    pass


if __name__ == "__main__":
    print(${pyName}(sys.stdin.read().split()))
`
    case 'javascript':
      return `// ${header}
// Target: Time ${question.timeComplexity} | Space ${question.spaceComplexity}

function ${fnName}(data) {
  // data is an array of the input tokens; return the answer
}

const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/)
console.log(${fnName}(data))
`
  }
}

const DRAFT_PREFIX = 'agnex-arena-draft-v1:'

export function readCodeDraft(questionId: string, language: EditorLanguage): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(`${DRAFT_PREFIX}${questionId}:${language}`)
  } catch {
    return null
  }
}

export function writeCodeDraft(questionId: string, language: EditorLanguage, code: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(`${DRAFT_PREFIX}${questionId}:${language}`, code)
  } catch {
    // Ignore quota errors in restricted browsing modes.
  }
}

export function clearCodeDraft(questionId: string, language: EditorLanguage): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(`${DRAFT_PREFIX}${questionId}:${language}`)
  } catch {
    // Ignore storage errors.
  }
}
