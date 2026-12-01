// Shopify OAuth callback for the "Tiny Tummy Dashboard" app.
// Shopify redirects here with ?code=...&hmac=...&shop=...  We verify the HMAC with the
// app's client secret, swap the code for the Admin API access key, and store it in the
// locked table public.shopify_connection. The key is never shown to anyone.
// tt-shopify then turns it into an expiring key and renews it with the refresh token.
//
// To reconnect (e.g. after the refresh token expires or scopes change), open in a browser
// logged into the store's admin:
//   https://fcc747-07.myshopify.com/admin/oauth/authorize?client_id=f6a1e57db744791d90ada986c1051716
//     &scope=read_products,read_orders,read_customers,read_inventory
//     &redirect_uri=https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/shopify-oauth&state=tinytummy
import { createClient } from 'jsr:@supabase/supabase-js@2';

const SHOP = 'fcc747-07.myshopify.com';
const CLIENT_ID = 'f6a1e57db744791d90ada986c1051716';

function clientSecret(): string {
  const a = (Deno.env.get('SHOPIFY_CLIENT_SECRET') || '').trim();
  if (a) return a;
  const b = (Deno.env.get('SHOPIFY_ADMIN_TOKEN') || '').trim();
  return b.startsWith('shpss_') ? b : '';
}

async function hmacHex(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function page(title: string, text: string, status = 200) {
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:system-ui,sans-serif;max-width:520px;margin:60px auto;padding:0 16px;color:#222"><h1 style="font-size:22px">${title}</h1><p>${text}</p></body>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const p = url.searchParams;
  const code = p.get('code');
  const shop = p.get('shop');
  const hmac = p.get('hmac');
  if (!code || !shop || !hmac) return page('Tiny Tummy – Shopify', 'Missing parameters. Open the approval link again.', 400);
  if (shop !== SHOP) return page('Not allowed', 'This connection only accepts the Tiny Tummy store.', 403);

  const secret = clientSecret();
  if (!secret) return page('Setup needed', 'The client secret is not configured on the server.', 500);

  // Verify Shopify's HMAC signature over the other query parameters.
  const msg = [...p.entries()].filter(([k]) => k !== 'hmac' && k !== 'signature')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${k}=${v}`).join('&');
  if ((await hmacHex(secret, msg)) !== hmac) return page('Not verified', 'The request signature did not match. Open the approval link again.', 401);

  const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ client_id: CLIENT_ID, client_secret: secret, code }),
  });
  const txt = await r.text();
  let data: { access_token?: string; scope?: string } = {};
  try { data = JSON.parse(txt); } catch { /* not json */ }
  if (!r.ok || !data.access_token) {
    return page('Shopify refused the code', `Status ${r.status}. The code may have expired – open the approval link again. ${txt.replace(/<[^>]*>/g, ' ').slice(0, 200)}`, 502);
  }

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  // A fresh (non-expiring) key: clear the expiry so tt-shopify converts it to an expiring one.
  const { error } = await sb.from('shopify_connection').upsert({ shop: SHOP, access_token: data.access_token, scope: data.scope || null,
    refresh_token: null, expires_at: null, refresh_expires_at: null, updated_at: new Date().toISOString() });
  if (error) return page('Could not save', `Database error: ${error.message}`, 500);

  return page('Tiny Tummy is connected to Shopify ✓', `Access granted: ${(data.scope || '').replace(/,/g, ', ')}. You can close this tab.`);
});
