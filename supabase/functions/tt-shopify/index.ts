// Tiny Tummy — Shopify sync + data for the dashboard.
//
//   POST ?action=sync    Pulls products, customers and orders from Shopify into the locked
//                        tt_shopify_* tables. Allowed with the cron secret (pg_cron, every
//                        30 min) or with the staff access code ("Sync now" in the dashboard).
//   GET  ?action=data    Returns the synced data + last sync. Needs the staff access code
//                        in the header x-tt-code.
//   GET  ?action=status  Last sync only. Needs the access code.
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
  variants(first:20){ nodes{ id title sku price inventoryQuantity } } } } }`;
const Q_CUSTOMERS = `query($after:String){ customers(first:100, after:$after){ pageInfo{hasNextPage endCursor} nodes{
  id displayName numberOfOrders createdAt updatedAt tags
  defaultEmailAddress{ emailAddress } defaultPhoneNumber{ phoneNumber }
  amountSpent{ amount currencyCode } defaultAddress{ address1 address2 city } } } }`;
const Q_ORDERS = `query($after:String){ orders(first:25, after:$after, sortKey:CREATED_AT, reverse:true){ pageInfo{hasNextPage endCursor} nodes{
  id name createdAt processedAt cancelledAt updatedAt displayFinancialStatus displayFulfillmentStatus note tags email phone
  totalPriceSet{ shopMoney{ amount currencyCode } }
  customer{ id displayName }
  shippingAddress{ name address1 address2 city }
  lineItems(first:20){ nodes{ title quantity sku originalUnitPriceSet{ shopMoney{ amount } } } } } } }`;

const num = (v: unknown) => (v == null || v === '' ? null : Number(v));
const addr = (a: any) => (a ? [a.address1, a.address2].filter(Boolean).join(', ') : null);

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
      variants: (p.variants?.nodes || []).map((v: any) => ({ title: v.title, sku: v.sku, price: num(v.price), qty: v.inventoryQuantity })),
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
    const orders = (await all(tok, Q_ORDERS, 'orders')).map((o) => {
      const items = (o.lineItems?.nodes || []).map((l: any) => ({ title: l.title, qty: l.quantity, sku: l.sku, price: num(l.originalUnitPriceSet?.shopMoney?.amount) }));
      return {
        id: o.id, name: o.name, created_at: o.createdAt, processed_at: o.processedAt, cancelled_at: o.cancelledAt,
        financial_status: o.displayFinancialStatus, fulfillment_status: o.displayFulfillmentStatus,
        total: num(o.totalPriceSet?.shopMoney?.amount), currency: o.totalPriceSet?.shopMoney?.currencyCode || null,
        customer_id: o.customer?.id || null, customer_name: o.customer?.displayName || o.shippingAddress?.name || null,
        email: o.email || null, phone: o.phone || null, ship_name: o.shippingAddress?.name || null,
        ship_address: addr(o.shippingAddress), ship_city: o.shippingAddress?.city || null,
        line_items: items, items_count: items.reduce((s: number, l: any) => s + (l.qty || 0), 0), note: o.note || null, tags: o.tags || [],
        shopify_updated_at: o.updatedAt, synced_at: started,
      };
    });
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
  const action = new URL(req.url).searchParams.get('action') || 'status';
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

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
