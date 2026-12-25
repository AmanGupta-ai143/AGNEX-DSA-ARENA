// AGNEX DSA Arena — Reference Supabase Edge Function for Isolated Online Judge
// Deploy with: `supabase functions deploy judge-submit`
//
// Required secrets (set via `supabase secrets set`):
// - SANDBOX_JUDGE_URL   (e.g. self-hosted Judge0 / Piston isolated container)
// - SANDBOX_JUDGE_KEY   (optional API key for the isolated sandbox)
// - SUPABASE_SERVICE_ROLE_KEY (to read hidden test cases & write judge_verified verdicts)

// @ts-expect-error Deno runtime URL import
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

const RATE_WINDOW_MS = 10_000
const lastRequestByUser = new Map<string, number>()

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Authentication required' }), { status: 401 })
  }

  const userKey = authHeader.slice(7, 39)
  const now = Date.now()
  const prev = lastRequestByUser.get(userKey) ?? 0
  if (now - prev < RATE_WINDOW_MS) {
    return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 })
  }
  lastRequestByUser.set(userKey, now)

  const sandboxUrl = Deno.env.get('SANDBOX_JUDGE_URL')
  if (!sandboxUrl) {
    return new Response(
      JSON.stringify({
        verdict: 'Service Unavailable',
        message: 'SANDBOX_JUDGE_URL is not configured on the server.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    )
  }

  const body = await req.json()
  // Forward to isolated sandbox with strict CPU/memory limits (never eval locally).
  const sandboxRes = await fetch(sandboxUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      questionId: body.questionId,
      language: body.language,
      code: body.code,
      mode: body.mode,
      timeLimitMs: 2000,
      memoryLimitMb: 256,
    }),
  })

  const result = await sandboxRes.json()
  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
})
