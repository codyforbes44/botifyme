import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

// Constant-time string comparison to avoid timing attacks on the access key.
function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder()
  const bufA = encoder.encode(a)
  const bufB = encoder.encode(b)
  if (bufA.length !== bufB.length) return false
  let diff = 0
  for (let i = 0; i < bufA.length; i++) {
    diff |= bufA[i] ^ bufB[i]
  }
  return diff === 0
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'GET') {
    return json({ error: 'method_not_allowed' }, 405)
  }

  const accessKey = Deno.env.get('GROK_ACCESS_KEY')
  const providedKey = new URL(req.url).searchParams.get('key') ?? ''

  if (!accessKey || !providedKey || !timingSafeEqual(providedKey, accessKey)) {
    return json({ error: 'forbidden' }, 403)
  }

  const slackToken = Deno.env.get('SLACK_BOT_TOKEN')
  if (!slackToken) {
    return json({ error: 'not_configured' }, 500)
  }

  // Never log the token — return it directly to the authorized caller only.
  return json({ ok: true, token: slackToken }, 200)
})
