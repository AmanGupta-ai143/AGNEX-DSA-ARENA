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

const cors = {
  'Access-Control-Allow-Origin': '*', // Tighten to your site's address if you like.
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405)

  // Ask Supabase Auth who this token belongs to.
  // @ts-expect-error Deno global
  const env = (name: string): string => Deno.env.get(name) ?? ''
  const who = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, {
    headers: {
      apikey: env('SUPABASE_ANON_KEY'),
      Authorization: req.headers.get('Authorization') ?? '',
    },
  })
  if (!who.ok) return reply({ error: 'Authentication required' }, 401)
  const userKey: string = (await who.json()).id

  const now = Date.now()
  const prev = lastRequestByUser.get(userKey) ?? 0
  if (now - prev < RATE_WINDOW_MS) return reply({ error: 'Rate limit exceeded' }, 429)
  lastRequestByUser.set(userKey, now)

  // @ts-expect-error Deno global
  const sandboxUrl = Deno.env.get('SANDBOX_JUDGE_URL')
  if (!sandboxUrl) {
    return reply(
      { verdict: 'Service Unavailable', message: 'SANDBOX_JUDGE_URL is not configured on the server.' },
      503,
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
  return reply(result)
})
