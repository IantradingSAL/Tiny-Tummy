// Tiny Tummy — Analytics, VAT and invoices (dashboard → Analytics), and the public invoice-request form.
//   GET  ?action=state                 settings, monthly figures, invoices, invoice requests      (staff code)
//   POST ?action=save_settings         { key: company|tax|costs, value }                          (staff code)
//   POST ?action=save_monthly          { rows: [{ month, kind, label, amount, note, delete? }] } (staff code)
//   POST ?action=issue_invoice         { order_id, order_name, bill_to, lines, issued_by, request_id } (staff code)
//   POST ?action=void_invoice          { id, reason }                                             (staff code)
//   POST ?action=request_status        { id, status }                                             (staff code)
//   POST ?action=request_invoice       public form on invoice.html (no code; validated and capped)
//   POST ?action=pay_link              { id } → the invoice's permanent pay token (pay.html?i=…)  (staff code)
//   POST ?action=mark_paid             { id, method, ref, amount } paid outside MontyPay          (staff code)
//   POST ?action=mark_unpaid           { id }                                                    (staff code)
//   POST ?action=pay_check             { id } asks MontyPay for the state of open card attempts  (staff code)
//   GET  ?action=pay_info&t=TOKEN      public: what pay.html shows (amount, lines, paid or not)
//   POST ?action=pay_start             public { t, back }: opens a MontyPay Checkout session, returns its URL
//   POST ?action=montypay_callback     MontyPay's signed notification (form-urlencoded) → invoice PAID
// Staff code: header x-tt-code, the same code as the Shopify Store page.
//
// MontyPay (Checkout protocol, hosted payment page — card numbers never reach us). Edge Function secrets:
//   MONTYPAY_CHECKOUT_URL  base URL given by MontyPay (sandbox or live)
//   MONTYPAY_MERCHANT_KEY  "Merchant key" (or the Merchant Test Key for the sandbox)
//   MONTYPAY_PASSWORD      merchant Password — only used to sign; never sent
// The notification URL to give MontyPay: <SUPABASE_URL>/functions/v1/tt-finance?action=montypay_callback
import { createClient, SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { crypto as stdCrypto } from 'jsr:@std/crypto@1';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, x-tt-code, authorization, apikey',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
async function sha256(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const r2 = (n: number) => Math.round(n * 100) / 100;

/* ── MontyPay Checkout ── */
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function digest(alg: string, s: string) { return hex(await stdCrypto.subtle.digest(alg as any, new TextEncoder().encode(s))); }
// Checkout signature: sha1(md5(UPPERCASE(concat))) — or sha1(sha256(…)) when MontyPay switched the mapping to SHA256.
async function mpSign(raw: string, mode: string) { return digest('SHA-1', await digest(mode === 'sha256' ? 'SHA-256' : 'MD5', raw)); }
const upAscii = (s: string) => s.replace(/[a-z]/g, (c) => c.toUpperCase());   // callbacks are uppercased with PHP strtoupper
function same(a: string, b: string) {
  a = (a || '').toLowerCase(); b = (b || '').toLowerCase();
  if (!a || a.length !== b.length) return false;
  let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
function mpConf() {
  const url = (Deno.env.get('MONTYPAY_CHECKOUT_URL') || '').trim().replace(/\/+$/, '');
  const key = (Deno.env.get('MONTYPAY_MERCHANT_KEY') || '').trim(), pass = (Deno.env.get('MONTYPAY_PASSWORD') || '').trim();
  return url && key && pass ? { url, key, pass } : null;
}
const SETTLING = ['sale', 'capture', 'recurring', 'debit'];
const METHODS = ['cash', 'bank transfer', 'whish', 'omt', 'card (pos)', 'card (montypay)', 'cheque', 'other'];
const token = () => hex(crypto.getRandomValues(new Uint8Array(18)).buffer);

// One outcome for a card attempt, from a callback or from the status API, applied once to the attempt and its invoice.
async function applyOutcome(sb: SupabaseClient, pay: any, o: { state: string; payment_id?: string; card?: string; reason?: string; amount?: number }) {
  const upd: Record<string, unknown> = { status: o.state, updated_at: new Date().toISOString() };
  if (o.payment_id) upd.payment_id = o.payment_id;
  if (o.card) upd.card = o.card;
  if (o.reason != null) upd.reason = String(o.reason).slice(0, 500);
  const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('id', pay.invoice_id).maybeSingle();
  if (o.state === 'paid' && inv) {
    const got = o.amount != null && isFinite(o.amount) ? o.amount : Number(pay.amount);
    if (got + 0.005 < Number(inv.total)) upd.reason = 'Paid ' + got.toFixed(2) + ', less than the invoice total ' + Number(inv.total).toFixed(2) + ': check it.';
    else if (inv.pay_status !== 'paid') {
      await sb.from('tt_fin_invoices').update({ pay_status: 'paid', paid_at: new Date().toISOString(), paid_amount: r2(got), pay_method: 'card (montypay)', pay_ref: o.payment_id || pay.payment_id || pay.order_number }).eq('id', inv.id);
    }
  }
  if ((o.state === 'refunded' || o.state === 'void') && inv && inv.pay_status === 'paid' && inv.pay_method === 'card (montypay)' && [pay.payment_id, o.payment_id, pay.order_number].includes(inv.pay_ref)) {
    await sb.from('tt_fin_invoices').update(o.state === 'refunded' ? { pay_status: 'refunded' } : { pay_status: 'unpaid', paid_at: null, paid_amount: null, pay_method: '', pay_ref: '' }).eq('id', inv.id);
  }
  await sb.from('tt_fin_payments').update(upd).eq('id', pay.id);
}
// Safety net (MontyPay does not resend a lost callback): ask for the state of open attempts.
async function reconcile(sb: SupabaseClient, invoiceId: number, mode: string) {
  const mp = mpConf(); if (!mp) return;
  const since = new Date(Date.now() - 3 * 864e5).toISOString();
  const { data } = await sb.from('tt_fin_payments').select('*').eq('invoice_id', invoiceId).in('status', ['created', 'pending']).gt('created_at', since).order('id', { ascending: false }).limit(3);
  for (const p of data || []) {
    try {
      const r = await fetch(mp.url + '/api/v1/payment/status', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchant_key: mp.key, order_id: p.order_number, hash: await mpSign((p.order_number + mp.pass).toUpperCase(), mode) }) });
      if (!r.ok) continue;
      const d = await r.json().catch(() => null); if (!d || !d.status) continue;
      const st = String(d.status).toLowerCase();
      const state = st === 'settled' ? 'paid' : st === 'decline' ? 'failed' : st === 'refund' || st === 'reversal' ? 'refunded' : st === 'void' ? 'void' : 'pending';
      if (state !== p.status) await applyOutcome(sb, p, { state, payment_id: d.payment_id, reason: d.reason || '', amount: d.order ? Number(d.order.amount) : undefined });
    } catch { /* MontyPay unreachable: try again next time */ }
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const action = new URL(req.url).searchParams.get('action') || 'state';
  const raw = req.method === 'POST' ? await req.text().catch(() => '') : '';
  let body: any = {}; try { body = raw ? JSON.parse(raw) : {}; } catch { body = {}; }
  const settingsP = async (sbc: SupabaseClient) => {
    const { data } = await sbc.from('tt_fin_settings').select('value').eq('key', 'payments').maybeSingle();
    return (data?.value as any) || {};
  };

  // ── Public: MontyPay notifies a payment state change (signed) ──
  if (action === 'montypay_callback') {
    if (req.method !== 'POST') return json({ ok: false }, 405);
    const f: Record<string, string> = {};
    if (raw.trim().startsWith('{')) Object.entries(body || {}).forEach(([k, v]) => { f[k] = String(v ?? ''); });
    else new URLSearchParams(raw).forEach((v, k) => { f[k] = v; });
    const mp = mpConf(), ps = await settingsP(sb);
    const want = mp ? await mpSign(upAscii((f.id || '') + (f.order_number || '') + (f.order_amount || '') + (f.order_currency || '') + (f.order_description || '') + mp.pass), ps.digest) : '';
    const valid = !!mp && same(f.hash || '', want);
    const ev = { payment_id: str(f.id, 80), order_number: str(f.order_number, 255), type: str(f.type, 36), status: str(f.status, 20), order_status: str(f.order_status, 30), valid, body: valid ? f : { note: 'bad signature', order_number: str(f.order_number, 255) } };
    const { error: dup } = await sb.from('tt_fin_pay_events').insert(ev);
    if (!valid) return new Response('bad hash', { status: 401 });
    if (dup) return new Response('ok', { status: 200 });              // same (payment, type, status) already applied
    const { data: pay } = await sb.from('tt_fin_payments').select('*').eq('order_number', f.order_number).maybeSingle();
    if (!pay) return new Response('ok', { status: 200 });              // not one of ours: acknowledge, nothing to do
    const type = (f.type || '').toLowerCase(), st = (f.status || '').toLowerCase(), os = (f.order_status || '').toLowerCase();
    let state = '';
    if (st === 'success' && SETTLING.includes(type) && os === 'settled') state = 'paid';
    else if (type === 'refund' && st === 'success' && (os === 'refund' || os === 'reversal')) state = 'refunded';
    else if (type === 'void' && st === 'success') state = 'void';
    else if (st === 'fail' || os === 'decline') state = 'failed';
    else if (pay.status === 'created') state = 'pending';               // 3ds / redirect / waiting: not final
    if (state) await applyOutcome(sb, pay, { state, payment_id: f.id, card: str(f.card, 40), reason: f.reason || '', amount: Number(f.order_amount) });
    return new Response('ok', { status: 200 });
  }

  // ── Public: the customer's pay page ──
  if (action === 'pay_info' || action === 'pay_start') {
    const t = str(action === 'pay_info' ? new URL(req.url).searchParams.get('t') : body.t, 64);
    if (!/^[0-9a-f]{24,64}$/.test(t)) return json({ ok: false, error: 'This payment link is not valid.' }, 404);
    const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('pay_token', t).maybeSingle();
    if (!inv) return json({ ok: false, error: 'This payment link is not valid.' }, 404);
    const ps = await settingsP(sb), mp = mpConf();
    if (inv.pay_status === 'unpaid') await reconcile(sb, inv.id, ps.digest);
    const { data: cur } = await sb.from('tt_fin_invoices').select('*').eq('id', inv.id).single();
    const canCard = !!(ps.card_enabled && mp && cur.status === 'issued' && cur.pay_status === 'unpaid');
    if (action === 'pay_info') {
      const { data: co } = await sb.from('tt_fin_settings').select('value').eq('key', 'company').maybeSingle();
      return json({ ok: true, card: canCard, whish_note: str(ps.whish_note, 300), seller: str((co?.value as any)?.legal_name, 160) || 'Tiny Tummy',
        invoice: { number: cur.number, issued_at: cur.issued_at, order_name: cur.order_name, bill_to: str((cur.bill_to || {}).name, 160),
          lines: (cur.lines || []).map((l: any) => ({ desc: l.desc, qty: l.qty, amount: l.amount })), subtotal: cur.subtotal, vat: cur.vat, vat_rate: cur.vat_rate,
          total: cur.total, currency: cur.currency, status: cur.status, pay_status: cur.pay_status, paid_at: cur.paid_at } });
    }
    if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);
    if (cur.pay_status === 'paid') return json({ ok: true, paid: true });
    if (!canCard) return json({ ok: false, error: 'Card payment is not available for this invoice. Please contact Tiny Tummy.' }, 400);
    let back: URL;
    try { back = new URL(String(body.back || '')); } catch { return json({ ok: false, error: 'bad request' }, 400); }
    if (back.protocol !== 'https:' || !/\/pay\.html$/.test(back.pathname)) return json({ ok: false, error: 'bad request' }, 400);
    back.search = ''; back.hash = '';
    const { data: tries } = await sb.from('tt_fin_payments').select('*').eq('invoice_id', cur.id).order('id', { ascending: false });
    const recent = (tries || []).find((p: any) => p.status === 'pending' && p.redirect_url && Date.now() - new Date(p.created_at).getTime() < 20 * 60000);
    if (recent) return json({ ok: true, url: recent.redirect_url });
    const today = (tries || []).filter((p: any) => Date.now() - new Date(p.created_at).getTime() < 864e5).length;
    if (today >= 15) return json({ ok: false, error: 'Too many attempts today. Please contact Tiny Tummy.' }, 429);
    const order = { number: cur.number + '-' + ((tries || []).length + 1), amount: Number(cur.total).toFixed(2), currency: String(cur.currency || 'USD').toUpperCase(), description: 'Tiny Tummy invoice ' + cur.number };
    const { data: pay, error: e0 } = await sb.from('tt_fin_payments').insert({ invoice_id: cur.id, order_number: order.number, amount: order.amount, currency: order.currency }).select('*').single();
    if (e0) return json({ ok: false, error: 'Please try again.' }, 500);
    const ok = new URL(back.href), ko = new URL(back.href);
    ok.searchParams.set('i', t); ok.searchParams.set('r', 'ok'); ko.searchParams.set('i', t); ko.searchParams.set('r', 'cancel');
    try {
      const r = await fetch(mp!.url + '/api/v1/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        merchant_key: mp!.key, operation: 'purchase', order, success_url: ok.href, cancel_url: ko.href, expiry_url: back.href + '?i=' + t,
        hash: await mpSign((order.number + order.amount + order.currency + order.description + mp!.pass).toUpperCase(), ps.digest) }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.redirect_url) {
        await sb.from('tt_fin_payments').update({ status: 'failed', reason: ('MontyPay ' + r.status + ': ' + JSON.stringify(d)).slice(0, 500), updated_at: new Date().toISOString() }).eq('id', pay.id);
        return json({ ok: false, error: 'The payment page could not be opened. Please try again in a few minutes or contact Tiny Tummy.' }, 502);
      }
      await sb.from('tt_fin_payments').update({ status: 'pending', redirect_url: d.redirect_url, updated_at: new Date().toISOString() }).eq('id', pay.id);
      return json({ ok: true, url: d.redirect_url });
    } catch (e) {
      await sb.from('tt_fin_payments').update({ status: 'failed', reason: String((e as any)?.message || e).slice(0, 500) }).eq('id', pay.id);
      return json({ ok: false, error: 'No connection to the payment service. Please try again.' }, 502);
    }
  }

  // ── Public: a customer sends their invoice details ──
  if (action === 'request_invoice') {
    if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);
    if (body.website) return json({ ok: true });                       // honeypot: bots fill every field
    const row = {
      order_ref: str(body.order_ref, 40), company: str(body.company, 160), vat_no: str(body.vat_no, 40),
      address: str(body.address, 300), contact_name: str(body.contact_name, 120), email: str(body.email, 160),
      phone: str(body.phone, 40), note: str(body.note, 500),
    };
    if (!row.order_ref || !row.company || (!row.email && !row.phone)) return json({ ok: false, error: 'Order number, company name and an email or phone are required.' }, 400);
    if (row.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) return json({ ok: false, error: 'That email address does not look right.' }, 400);
    const since = new Date(Date.now() - 10 * 60000).toISOString();
    const { count } = await sb.from('tt_fin_invoice_requests').select('id', { count: 'exact', head: true }).gt('created_at', since);
    if ((count || 0) > 40) return json({ ok: false, error: 'Too many requests right now. Please try again in a few minutes.' }, 429);
    const { error } = await sb.from('tt_fin_invoice_requests').insert(row);
    if (error) return json({ ok: false, error: 'Could not save your request.' }, 500);
    return json({ ok: true });
  }

  // ── Staff only ──
  const code = (req.headers.get('x-tt-code') || '').trim();
  const { data: cfg } = await sb.from('tt_shopify_config').select('value').eq('key', 'access_code_hash').maybeSingle();
  if (!code || !cfg || (await sha256(code)) !== cfg.value) return json({ ok: false, error: 'access code required' }, 401);

  const settings = async () => {
    const { data } = await sb.from('tt_fin_settings').select('key, value');
    const o: Record<string, any> = {}; (data || []).forEach((r: any) => { o[r.key] = r.value; }); return o;
  };

  try {
    if (action === 'state') {
      const [s, m, inv, rq, pays] = await Promise.all([
        settings(),
        sb.from('tt_fin_monthly').select('*').order('month'),
        sb.from('tt_fin_invoices').select('*').order('id', { ascending: false }).limit(2000),
        sb.from('tt_fin_invoice_requests').select('*').order('id', { ascending: false }).limit(1000),
        sb.from('tt_fin_payments').select('id, created_at, updated_at, invoice_id, order_number, amount, currency, status, payment_id, card, reason').order('id', { ascending: false }).limit(3000),
      ]);
      return json({ ok: true, settings: s, monthly: m.data || [], invoices: inv.data || [], requests: rq.data || [], payments: pays.data || [],
        montypay: { ready: !!mpConf(), notify_url: Deno.env.get('SUPABASE_URL') + '/functions/v1/tt-finance?action=montypay_callback' } });
    }
    if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);

    if (action === 'save_settings') {
      if (!['company', 'tax', 'costs', 'payments'].includes(body.key) || typeof body.value !== 'object' || !body.value) return json({ ok: false, error: 'bad request' }, 400);
      const { error } = await sb.from('tt_fin_settings').upsert({ key: body.key, value: body.value, updated_at: new Date().toISOString() });
      if (error) throw error;
      return json({ ok: true, settings: await settings() });
    }
    if (action === 'save_monthly') {
      const rows = Array.isArray(body.rows) ? body.rows.slice(0, 500) : [];
      for (const r of rows) {
        const month = str(r.month, 7), kind = str(r.kind, 20), label = str(r.label, 60);
        if (!/^\d{4}-\d{2}$/.test(month) || !['marketing', 'opex', 'input_vat'].includes(kind)) return json({ ok: false, error: 'bad row ' + month + ' ' + kind }, 400);
        if (r.delete) { await sb.from('tt_fin_monthly').delete().match({ month, kind, label }); continue; }
        const amount = Number(r.amount); if (!isFinite(amount)) return json({ ok: false, error: 'bad amount' }, 400);
        const { error } = await sb.from('tt_fin_monthly').upsert({ month, kind, label, amount: r2(amount), note: str(r.note, 200), updated_at: new Date().toISOString() });
        if (error) throw error;
      }
      const { data } = await sb.from('tt_fin_monthly').select('*').order('month');
      return json({ ok: true, monthly: data || [] });
    }
    if (action === 'issue_invoice') {
      const s = await settings(), tax = s.tax || {}, rate = Number(tax.vat_rate ?? 11), incl = tax.prices_include_vat !== false;
      const lines = (Array.isArray(body.lines) ? body.lines : []).slice(0, 60).map((l: any) => ({
        desc: str(l.desc, 200), qty: Number(l.qty) || 0, unit: Number(l.unit) || 0,
      })).filter((l: any) => l.desc && l.qty > 0);
      if (!lines.length) return json({ ok: false, error: 'The invoice needs at least one line.' }, 400);
      const bt = body.bill_to || {};
      const bill_to = { name: str(bt.name, 160), vat_no: str(bt.vat_no, 40), address: str(bt.address, 300), email: str(bt.email, 160), phone: str(bt.phone, 40) };
      if (!bill_to.name) return json({ ok: false, error: 'Bill-to name is required.' }, 400);
      let gross = 0, net = 0;
      const out = lines.map((l: any) => {
        const amt = r2(l.qty * l.unit);
        const lineNet = incl ? amt / (1 + rate / 100) : amt;
        net += lineNet; gross += incl ? amt : amt * (1 + rate / 100);
        return { ...l, amount: amt, net: r2(lineNet) };
      });
      const subtotal = r2(net), total = r2(gross), vat = r2(total - subtotal);
      const { data: num, error: e1 } = await sb.rpc('tt_fin_next_invoice', { prefix: str(tax.invoice_prefix, 10) || 'TT' });
      if (e1) throw e1;
      const { data, error } = await sb.from('tt_fin_invoices').insert({
        number: num, order_id: str(body.order_id, 80) || null, order_name: str(body.order_name, 40) || null, bill_to, lines: out,
        currency: str(body.currency, 3) || 'USD', vat_rate: rate, subtotal, vat, total, issued_by: str(body.issued_by, 80),
        request_id: Number(body.request_id) || null,
      }).select('*').single();
      if (error) throw error;
      if (body.request_id) await sb.from('tt_fin_invoice_requests').update({ status: 'done', invoice_id: data.id, handled_at: new Date().toISOString() }).eq('id', Number(body.request_id));
      return json({ ok: true, invoice: data, company: s.company || {} });
    }
    if (action === 'void_invoice') {
      const { data, error } = await sb.from('tt_fin_invoices').update({ status: 'void', void_reason: str(body.reason, 300) }).eq('id', Number(body.id)).select('*').maybeSingle();
      if (error) throw error;
      return json({ ok: true, invoice: data });
    }
    if (action === 'pay_link') {
      const { data: inv } = await sb.from('tt_fin_invoices').select('id, pay_token, status').eq('id', Number(body.id)).maybeSingle();
      if (!inv) return json({ ok: false, error: 'not found' }, 404);
      if (inv.pay_token) return json({ ok: true, token: inv.pay_token });
      const t = token();
      const { error } = await sb.from('tt_fin_invoices').update({ pay_token: t }).eq('id', inv.id);
      if (error) throw error;
      return json({ ok: true, token: t });
    }
    if (action === 'mark_paid' || action === 'mark_unpaid') {
      const id = Number(body.id);
      const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('id', id).maybeSingle();
      if (!inv) return json({ ok: false, error: 'not found' }, 404);
      let upd: Record<string, unknown>;
      if (action === 'mark_unpaid') upd = { pay_status: 'unpaid', paid_at: null, paid_amount: null, pay_method: '', pay_ref: '' };
      else {
        const method = str(body.method, 30).toLowerCase(), amount = body.amount === '' || body.amount == null ? Number(inv.total) : Number(body.amount);
        if (!METHODS.includes(method)) return json({ ok: false, error: 'Choose how it was paid.' }, 400);
        if (!isFinite(amount) || amount <= 0) return json({ ok: false, error: 'bad amount' }, 400);
        const at = body.date && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? new Date(body.date + 'T12:00:00Z').toISOString() : new Date().toISOString();
        upd = { pay_status: 'paid', paid_at: at, paid_amount: r2(amount), pay_method: method, pay_ref: str(body.ref, 120) };
      }
      const { data, error } = await sb.from('tt_fin_invoices').update(upd).eq('id', id).select('*').single();
      if (error) throw error;
      return json({ ok: true, invoice: data });
    }
    if (action === 'pay_check') {
      const ps = await settingsP(sb);
      await reconcile(sb, Number(body.id), ps.digest);
      const [{ data: inv }, { data: pays }] = await Promise.all([
        sb.from('tt_fin_invoices').select('*').eq('id', Number(body.id)).maybeSingle(),
        sb.from('tt_fin_payments').select('id, created_at, updated_at, invoice_id, order_number, amount, currency, status, payment_id, card, reason').eq('invoice_id', Number(body.id)).order('id', { ascending: false }),
      ]);
      return json({ ok: true, invoice: inv, payments: pays || [] });
    }
    if (action === 'request_status') {
      if (!['new', 'done', 'rejected'].includes(body.status)) return json({ ok: false, error: 'bad status' }, 400);
      const { error } = await sb.from('tt_fin_invoice_requests').update({ status: body.status, handled_at: new Date().toISOString() }).eq('id', Number(body.id));
      if (error) throw error;
      return json({ ok: true });
    }
    return json({ ok: false, error: 'unknown action' }, 400);
  } catch (e) {
    return json({ ok: false, error: String((e as any)?.message || e) }, 500);
  }
});
