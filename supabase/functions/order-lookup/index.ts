// Looks up the Shopify order created from a given Storefront cart, so the
// /thank-you page can show the real order number after checkout.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const SHOP_DOMAIN = 'shopbotify.myshopify.com'
const REST_URL = `https://${SHOP_DOMAIN}/admin/api/2025-07/orders.json?status=any&limit=20&fields=id,name,order_number,cart_token,created_at`

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let cartToken: string | null = null
  try {
    const body = await req.json()
    const raw = typeof body?.cartToken === 'string' ? body.cartToken : ''
    // Accept either a raw token or a full cart gid; keep only safe characters.
    const tail = raw.split('/').pop() ?? ''
    const cleaned = tail.replace(/[^a-zA-Z0-9_-]/g, '')
    if (cleaned.length >= 8 && cleaned.length <= 128) cartToken = cleaned
  } catch {
    // fall through to validation error
  }
  if (!cartToken) return json({ error: 'invalid_cart_token' }, 400)

  const token = Deno.env.get('SHOPIFY_ADMIN_API_TOKEN') ?? Deno.env.get('SHOPIFY_ACCESS_TOKEN')
  if (!token) return json({ error: 'not_configured' }, 500)

  try {
    const res = await fetch(REST_URL, {
      headers: { 'X-Shopify-Access-Token': token, 'Content-Type': 'application/json' },
    })
    if (!res.ok) return json({ error: 'shopify_unavailable' }, 502)
    const data = await res.json()
    const orders: { name?: string; order_number?: number; cart_token?: string; created_at?: string }[] =
      data?.orders ?? []
    const match = orders
      .filter((o) => o.cart_token === cartToken)
      .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))[0]
    if (!match) return json({ order: null })
    const number = String(match.order_number ?? match.name ?? '').replace(/^#/, '')
    return json({ order: number || null })
  } catch {
    return json({ error: 'shopify_unavailable' }, 502)
  }
})
