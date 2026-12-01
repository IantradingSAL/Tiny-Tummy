// Tiny Tummy — Shopify sync + data for the dashboard.
//
//   POST ?action=sync    Pulls products, customers and orders from Shopify into the locked
//                        tt_shopify_* tables. Allowed with the cron secret (pg_cron, every
//                        30 min) or with the staff access code ("Sync now" in the dashboard).
//   GET  ?action=data    Returns the synced data + last sync. Needs the staff access code
//                        in the header x-tt-code.
//   GET  ?action=status  Last sync only. Needs the access code.
//   GET  ?action=orders_since&since=ISO   Orders synced after `since` (the dashboard polls this
//                        every 30 s to put new online orders into Sales -> Orders). Access code.
//   POST ?action=webhook Called by Shopify the moment an order is created, updated or cancelled
//                        (signed with the app's client secret, X-Shopify-Hmac-Sha256).
//   POST ?action=register_webhooks   Subscribes those Shopify webhooks. Access code.
//   GET  ?action=catalog Public, no code: the store's ACTIVE products only (name, type, price,
//                        photo, variants with availability) for the website's Buy online buttons.
//                        No customer or order data.
//
// The Shopify key lives in public.shopify_connection (expiring, renewed here with the refresh
// token). Requests leave from Supabase (AWS Tokyo), allowed in the app's IP allowlist.
import { createClient, SupabaseClient } from 'jsr:@supabase/supabase-js@2';

const SHOP = 'fcc747-07.myshopify.com';
const API = '2026-10';
const CLIENT_ID = 'f6a1e57db744791d90ada986c1051716';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, x-tt-code, authorization, apikey',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function clientSecret(): string {
  const a = (Deno.env.get('SHOPIFY_CLIENT_SECRET') || '').trim();
  if (a) return a;
  const b = (Deno.env.get('SHOPIFY_ADMIN_TOKEN') || '').trim();
  return b.startsWith('shpss_') ? b : '';
}
async function sha256(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function same(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
async function config(sb: SupabaseClient, key: string) {
  const { data } = await sb.from('tt_shopify_config').select('value').eq('key', key).maybeSingle();
  return (data?.value as string) || '';
}

/* ── Shopify key: renew when it is about to expire ── */
async function token(sb: SupabaseClient): Promise<string> {
  const { data: row, error } = await sb.from('shopify_connection').select('*').eq('shop', SHOP).maybeSingle();
  if (error || !row) throw new Error('Shopify is not connected (no key stored). Approve the app again.');
  const soon = Date.now() + 5 * 60 * 1000;
  let body: Record<string, string> | null = null;
  if (!row.expires_at) {
    body = { client_id: CLIENT_ID, client_secret: clientSecret(), grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
      subject_token: row.access_token, subject_token_type: 'urn:shopify:params:oauth:token-type:offline-access-token', expiring: '1' };
  } else if (new Date(row.expires_at).getTime() < soon) {
    body = { client_id: CLIENT_ID, client_secret: clientSecret(), grant_type: 'refresh_token', refresh_token: row.refresh_token };
  }
  if (!body) return row.access_token;
  const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
  const txt = await r.text();
  let d: Record<string, any> = {}; try { d = JSON.parse(txt); } catch { /* html error page */ }
  if (!r.ok || !d.access_token) throw new Error(`Could not renew the Shopify key (${r.status}): ${txt.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').slice(0, 200)}`);
  const now = Date.now();
  await sb.from('shopify_connection').update({
    access_token: d.access_token, scope: d.scope || row.scope, refresh_token: d.refresh_token || row.refresh_token,
    expires_at: d.expires_in ? new Date(now + d.expires_in * 1000).toISOString() : null,
    refresh_expires_at: d.refresh_token_expires_in ? new Date(now + d.refresh_token_expires_in * 1000).toISOString() : row.refresh_expires_at,
    updated_at: new Date(now).toISOString(),
  }).eq('shop', SHOP);
  return d.access_token;
}

async function gql(tok: string, query: string, variables: Record<string, unknown>) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = await fetch(`https://${SHOP}/admin/api/${API}/graphql.json`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok }, body: JSON.stringify({ query, variables }) });
    if (r.status === 429) { await sleep(2000); continue; }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Shopify ${r.status}: ${JSON.stringify(d).slice(0, 300)}`);
    const errs = d.errors || [];
    if (errs.some((e: any) => e?.extensions?.code === 'THROTTLED')) { await sleep(2000); continue; }
    if (errs.length) throw new Error('Shopify: ' + errs.map((e: any) => e.message).join('; ').slice(0, 400));
    const t = d.extensions?.cost?.throttleStatus;
    if (t && t.currentlyAvailable < 300) await sleep(1500);
    return d.data;
  }
  throw new Error('Shopify kept throttling the requests');
}
async function all(tok: string, query: string, root: string) {
  const out: any[] = []; let after: string | null = null;
  for (let page = 0; page < 200; page++) {
    const d = await gql(tok, query, { after });
    const c = d[root]; out.push(...c.nodes);
    if (!c.pageInfo.hasNextPage) break; after = c.pageInfo.endCursor;
  }
  return out;
}

const Q_PRODUCTS = `query($after:String){ products(first:25, after:$after){ pageInfo{hasNextPage endCursor} nodes{
  id handle title status productType vendor totalInventory updatedAt
  featuredMedia{ preview{ image{ url } } }
  priceRangeV2{ minVariantPrice{ amount currencyCode } maxVariantPrice{ amount } }
  variants(first:20){ nodes{ id title sku price inventoryQuantity availableForSale } } } } }`;
const Q_CUSTOMERS = `query($after:String){ customers(first:100, after:$after){ pageInfo{hasNextPage endCursor} nodes{
  id displayName numberOfOrders createdAt updatedAt tags
  defaultEmailAddress{ emailAddress } defaultPhoneNumber{ phoneNumber }
  amountSpent{ amount currencyCode } defaultAddress{ address1 address2 city } } } }`;
const Q_ORDERS = `query($after:String){ orders(first:25, after:$after, sortKey:CREATED_AT, reverse:true){ pageInfo{hasNextPage endCursor} nodes{
  id name createdAt processedAt cancelledAt updatedAt displayFinancialStatus displayFulfillmentStatus note tags email phone
  totalPriceSet{ shopMoney{ amount currencyCode } }
  customer{ id displayName }
  shippingAddress{ name address1 address2 city phone }
  lineItems(first:20){ nodes{ title quantity sku variantTitle product{ handle } originalUnitPriceSet{ shopMoney{ amount } } } } } } }`;

const num = (v: unknown) => (v == null || v === '' ? null : Number(v));
const addr = (a: any) => (a ? [a.address1, a.address2].filter(Boolean).join(', ') : null);

function orderRow(o: any, syncedAt: string) {
  const items = (o.lineItems?.nodes || []).map((l: any) => ({ title: l.title, variant: l.variantTitle || null, handle: l.product?.handle || null,
    qty: l.quantity, sku: l.sku, price: num(l.originalUnitPriceSet?.shopMoney?.amount) }));
  const ship = o.shippingAddress;
  return {
    id: o.id, name: o.name, created_at: o.createdAt, processed_at: o.processedAt, cancelled_at: o.cancelledAt,
    financial_status: o.displayFinancialStatus, fulfillment_status: o.displayFulfillmentStatus,
    total: num(o.totalPriceSet?.shopMoney?.amount), currency: o.totalPriceSet?.shopMoney?.currencyCode || null,
    customer_id: o.customer?.id || null, customer_name: o.customer?.displayName || ship?.name || null,
    email: o.email || null, phone: o.phone || ship?.phone || null, ship_name: ship?.name || null,
    ship_address: addr(ship), ship_city: ship?.city || null,
    line_items: items, items_count: items.reduce((s: number, l: any) => s + (l.qty || 0), 0), note: o.note || null, tags: o.tags || [],
    shopify_updated_at: o.updatedAt, synced_at: syncedAt,
  };
}
const ORDER_FIELDS = Q_ORDERS.slice(Q_ORDERS.indexOf('nodes{') + 6, Q_ORDERS.lastIndexOf('} } }'));
const Q_ORDER = `query($id:ID!){ order(id:$id){ ${ORDER_FIELDS} } }`;

/* ── Webhooks: Shopify calls us the moment an order changes ── */
async function hmacB64(secret: string, raw: Uint8Array) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, raw));
  let b = ''; sig.forEach((x) => (b += String.fromCharCode(x))); return btoa(b);
}
async function webhook(sb: SupabaseClient, req: Request) {
  const raw = new Uint8Array(await req.arrayBuffer());
  const sig = req.headers.get('x-shopify-hmac-sha256') || '';
  if (!same(await hmacB64(clientSecret(), raw), sig)) return json({ ok: false, error: 'bad signature' }, 401);
  const topic = req.headers.get('x-shopify-topic') || '';
  if (!topic.startsWith('orders/')) return json({ ok: true, ignored: topic });
  let body: any = {}; try { body = JSON.parse(new TextDecoder().decode(raw)); } catch { /* */ }
  const gid = body.admin_graphql_api_id || (body.id ? `gid://shopify/Order/${body.id}` : '');
  if (!gid) return json({ ok: true, ignored: 'no order id' });
  try {
    const tok = await token(sb);
    const d = await gql(tok, Q_ORDER, { id: gid });
    if (d.order) await upsert(sb, 'tt_shopify_orders', [orderRow(d.order, new Date().toISOString())]);
    return json({ ok: true, topic, order: d.order?.name || null });
  } catch (e) {
    // Answer 200 anyway so Shopify does not drop the subscription; the 30-minute sync catches up.
    return json({ ok: false, error: String((e as Error).message || e).slice(0, 300) });
  }
}
const HOOK_URL = 'https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/tt-shopify?action=webhook';
async function registerWebhooks(sb: SupabaseClient) {
  const tok = await token(sb);
  const have = await gql(tok, `{ webhookSubscriptions(first:50){ nodes{ id topic uri } } }`, {});
  const existing = (have.webhookSubscriptions?.nodes || []).filter((w: any) => w.uri === HOOK_URL).map((w: any) => w.topic);
  const out: Record<string, string> = {};
  for (const topic of ['ORDERS_CREATE', 'ORDERS_UPDATED', 'ORDERS_CANCELLED']) {
    if (existing.includes(topic)) { out[topic] = 'already'; continue; }
    const r = await gql(tok, `mutation($t:WebhookSubscriptionTopic!,$u:String!){ webhookSubscriptionCreate(topic:$t, webhookSubscription:{ uri:$u, format:JSON }){ webhookSubscription{ id } userErrors{ message } } }`, { t: topic, u: HOOK_URL });
    const res = r.webhookSubscriptionCreate;
    out[topic] = res?.userErrors?.length ? 'error: ' + res.userErrors.map((e: any) => e.message).join('; ') : 'created';
  }
  return out;
}

async function upsert(sb: SupabaseClient, table: string, rows: any[]) {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await sb.from(table).upsert(rows.slice(i, i + 500));
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}

async function sync(sb: SupabaseClient, trigger: string) {
  const started = new Date().toISOString();
  const { data: log } = await sb.from('tt_shopify_sync_log').insert({ trigger }).select('id').single();
  try {
    const tok = await token(sb);
    const products = (await all(tok, Q_PRODUCTS, 'products')).map((p) => ({
      id: p.id, handle: p.handle, title: p.title, status: p.status, product_type: p.productType || null, vendor: p.vendor || null,
      total_inventory: p.totalInventory, price_min: num(p.priceRangeV2?.minVariantPrice?.amount), price_max: num(p.priceRangeV2?.maxVariantPrice?.amount),
      currency: p.priceRangeV2?.minVariantPrice?.currencyCode || null, image_url: p.featuredMedia?.preview?.image?.url || null,
      variants: (p.variants?.nodes || []).map((v: any) => ({ id: String(v.id).split('/').pop(), title: v.title, sku: v.sku, price: num(v.price), qty: v.inventoryQuantity, available: !!v.availableForSale })),
      shopify_updated_at: p.updatedAt, synced_at: started,
    }));
    await upsert(sb, 'tt_shopify_products', products);
    await sb.from('tt_shopify_products').delete().lt('synced_at', started);

    const customers = (await all(tok, Q_CUSTOMERS, 'customers')).map((c) => ({
      id: c.id, name: c.displayName || null, email: c.defaultEmailAddress?.emailAddress || null, phone: c.defaultPhoneNumber?.phoneNumber || null,
      city: c.defaultAddress?.city || null, address: addr(c.defaultAddress), orders_count: num(c.numberOfOrders),
      amount_spent: num(c.amountSpent?.amount), currency: c.amountSpent?.currencyCode || null, tags: c.tags || [],
      shopify_created_at: c.createdAt, shopify_updated_at: c.updatedAt, synced_at: started,
    }));
    await upsert(sb, 'tt_shopify_customers', customers);
    await sb.from('tt_shopify_customers').delete().lt('synced_at', started);

    // Orders: Shopify shows this app the last 60 days; older orders already synced are kept.
    const orders = (await all(tok, Q_ORDERS, 'orders')).map((o) => orderRow(o, started));
    await upsert(sb, 'tt_shopify_orders', orders);

    const counts = { products: products.length, customers: customers.length, orders: orders.length };
    await sb.from('tt_shopify_sync_log').update({ finished_at: new Date().toISOString(), ok: true, counts }).eq('id', log?.id);
    return { ok: true, counts };
  } catch (e) {
    const msg = String((e as Error).message || e).slice(0, 1000);
    await sb.from('tt_shopify_sync_log').update({ finished_at: new Date().toISOString(), ok: false, error: msg }).eq('id', log?.id);
    return { ok: false, error: msg };
  }
}

async function lastSync(sb: SupabaseClient) {
  const { data } = await sb.from('tt_shopify_sync_log').select('started_at, finished_at, trigger, ok, counts, error').order('id', { ascending: false }).limit(1).maybeSingle();
  return data || null;
}
async function selectAll(sb: SupabaseClient, table: string, order: string) {
  const out: any[] = [];
  for (let from = 0; from < 50000; from += 1000) {
    const { data, error } = await sb.from(table).select('*').order(order, { ascending: false }).range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data || [])); if (!data || data.length < 1000) break;
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const url = new URL(req.url);
  const action = url.searchParams.get('action') || 'status';
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  if (action === 'webhook') return await webhook(sb, req);
  if (action === 'catalog') {
    const { data, error } = await sb.from('tt_shopify_products').select('handle, title, product_type, price_min, price_max, currency, image_url, variants, total_inventory').eq('status', 'ACTIVE').order('title');
    if (error) return json({ ok: false, error: error.message }, 500);
    const products = (data || []).map((p: any) => ({ handle: p.handle, title: p.title, type: p.product_type, price: p.price_min, price_max: p.price_max, currency: p.currency, image: p.image_url,
      variants: (p.variants || []).map((v: any) => ({ id: v.id || null, title: v.title, price: v.price, available: v.available !== false })),
      available: (p.variants || []).some((v: any) => v.available) }));
    return new Response(JSON.stringify({ ok: true, store: 'https://www.tinytummylb.com', products }), { headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' } });
  }

  let body: Record<string, any> = {};
  if (req.method === 'POST') body = await req.json().catch(() => ({}));
  const code = (req.headers.get('x-tt-code') || '').trim();
  const codeOk = !!code && same(await sha256(code), await config(sb, 'access_code_hash'));
  const cronOk = !!body.cron_secret && same(String(body.cron_secret), await config(sb, 'cron_secret'));

  if (action === 'sync') {
    if (!codeOk && !cronOk) return json({ ok: false, error: 'access code required' }, 401);
    return json(await sync(sb, cronOk ? 'cron' : 'dashboard'));
  }
  if (!codeOk) return json({ ok: false, error: 'access code required' }, 401);
  if (action === 'status') return json({ ok: true, last_sync: await lastSync(sb) });
  if (action === 'register_webhooks') {
    try { return json({ ok: true, webhooks: await registerWebhooks(sb) }); } catch (e) { return json({ ok: false, error: String((e as Error).message || e) }, 500); }
  }
  if (action === 'orders_since') {
    const since = url.searchParams.get('since') || new Date(Date.now() - 86400000).toISOString();
    const { data, error } = await sb.from('tt_shopify_orders').select('*').gt('synced_at', since).order('created_at', { ascending: false }).limit(500);
    if (error) return json({ ok: false, error: error.message }, 500);
    return json({ ok: true, now: new Date().toISOString(), orders: data || [] });
  }
  if (action === 'data') {
    try {
      const [products, customers, orders, last] = await Promise.all([
        selectAll(sb, 'tt_shopify_products', 'title'), selectAll(sb, 'tt_shopify_customers', 'shopify_updated_at'),
        selectAll(sb, 'tt_shopify_orders', 'created_at'), lastSync(sb)]);
      return json({ ok: true, shop: SHOP, last_sync: last, products, customers, orders });
    } catch (e) { return json({ ok: false, error: String((e as Error).message || e) }, 500); }
  }
  return json({ ok: false, error: 'unknown action' }, 400);
});
