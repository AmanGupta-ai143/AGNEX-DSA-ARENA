import type { EditorLanguage } from './starterCode.ts'

export type JudgeVerdict =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Compilation Error'
  | 'Runtime Error'
  | 'Time Limit Exceeded'
  | 'Service Unavailable'

export interface JudgeTestCaseResult {
  caseIndex: number
  passed: boolean
  stdout?: string
  expected?: string
  runtimeMs?: number
}

export interface JudgeExecutionResponse {
  configured: boolean
  verdict: JudgeVerdict
  message: string
  runtimeMs?: number
  memoryKb?: number
  stderr?: string
  caseResults?: readonly JudgeTestCaseResult[]
}

export interface JudgeExecutionRequest {
  questionId: string
  mode: 'run' | 'submit'
  language: EditorLanguage
  code: string
  customInput?: string
}

const rawJudgeUrl = import.meta.env.VITE_JUDGE_API_URL

export function isValidJudgeUrl(value: string | undefined): value is string {
  if (!value) return false
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export const isJudgeConfigured = isValidJudgeUrl(rawJudgeUrl)

/**
 * Sends student code to an isolated external/edge judge endpoint.
 * Never executes untrusted code in the browser or main app server.
 */
export async function executeJudgeRequest(
  payload: JudgeExecutionRequest,
  accessToken?: string,
): Promise<JudgeExecutionResponse> {
  if (!isValidJudgeUrl(rawJudgeUrl)) {
    return {
      configured: false,
      verdict: 'Service Unavailable',
      message:
        payload.mode === 'run'
          ? 'Online Judge endpoint (VITE_JUDGE_API_URL) is not configured yet. Code execution requires an isolated server-side sandbox.'
          : 'Online Judge endpoint (VITE_JUDGE_API_URL) is not configured yet. Use the status pill in the top bar to track manual progress.',
    }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15_000)

  try {
    const response = await fetch(rawJudgeUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    if (response.status === 429) {
      return {
        configured: true,
        verdict: 'Service Unavailable',
        message: 'Rate limit exceeded. Please wait a few seconds before submitting again.',
      }
    }

    if (!response.ok) {
      return {
        configured: true,
        verdict: 'Service Unavailable',
        message: `Judge service returned HTTP ${response.status}.`,
      }
    }

    const data = (await response.json()) as Partial<JudgeExecutionResponse>
    return {
      configured: true,
      verdict: data.verdict ?? 'Service Unavailable',
      message: data.message ?? 'Execution completed.',
      runtimeMs: data.runtimeMs,
      memoryKb: data.memoryKb,
      stderr: data.stderr,
      caseResults: data.caseResults,
    }
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError'
    return {
      configured: true,
      verdict: isAbort ? 'Time Limit Exceeded' : 'Service Unavailable',
      message: isAbort
        ? 'Judge request timed out after 15 seconds.'
        : 'Could not reach the isolated judge service.',
    }
  } finally {
    clearTimeout(timeout)
  }
}
