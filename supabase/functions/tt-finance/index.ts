// Tiny Tummy — Analytics, VAT and invoices (dashboard → Analytics), and the public invoice-request form.
//   GET  ?action=state                 settings, monthly figures, invoices, invoice requests      (staff code)
//   POST ?action=save_settings         { key: company|tax|costs, value }                          (staff code)
//   POST ?action=save_monthly          { rows: [{ month, kind, label, amount, note, delete? }] } (staff code)
//   POST ?action=issue_invoice         { order_id, order_name, bill_to, lines, issued_by, request_id } (staff code)
//   POST ?action=void_invoice          { id, reason }                                             (staff code)
//   POST ?action=request_status        { id, status }                                             (staff code)
//   POST ?action=request_invoice       public form on invoice.html (no code; validated and capped)
// Staff code: header x-tt-code, the same code as the Shopify Store page.
import { createClient } from 'jsr:@supabase/supabase-js@2';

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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const action = new URL(req.url).searchParams.get('action') || 'state';
  const body: any = req.method === 'POST' ? await req.json().catch(() => ({})) : {};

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
      const [s, m, inv, rq] = await Promise.all([
        settings(),
        sb.from('tt_fin_monthly').select('*').order('month'),
        sb.from('tt_fin_invoices').select('*').order('id', { ascending: false }).limit(2000),
        sb.from('tt_fin_invoice_requests').select('*').order('id', { ascending: false }).limit(1000),
      ]);
      return json({ ok: true, settings: s, monthly: m.data || [], invoices: inv.data || [], requests: rq.data || [] });
    }
    if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);

    if (action === 'save_settings') {
      if (!['company', 'tax', 'costs'].includes(body.key) || typeof body.value !== 'object' || !body.value) return json({ ok: false, error: 'bad request' }, 400);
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
