// Tiny Tummy — Finance books: numbering, invoices / credit notes / proformas, receipts, journal,
// payroll, month close and the email center. Used by index.ts (staff actions need the access code).
import { SupabaseClient } from 'jsr:@supabase/supabase-js@2';

type Sb = SupabaseClient;
const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
export const r2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100;
const num = (v: unknown) => { const n = Number(v); return isFinite(n) ? n : 0; };
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });
const isDate = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const addDays = (d: string, n: number) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

/* ── Settings ── */
export const DEFAULTS: Record<string, any> = {
  company: { legal_name: 'Tiny Tummy', vat_no: '', address: '', phone: '', email: '', footer: 'Thank you for choosing Tiny Tummy.' },
  tax: { vat_rate: 11, prices_include_vat: true, invoice_prefix: 'TT', vat_period: 'monthly', rates: [{ code: 'S', label: 'Standard', rate: 11 }, { code: 'Z', label: 'Zero-rated', rate: 0 }, { code: 'E', label: 'Exempt', rate: 0 }] },
  costs: { default_food_cost_pct: 35, packaging_per_order: 1.5, delivery_per_order: 3, payment_fee_pct: 0 },
  payments: { card_enabled: false, digest: 'md5', whish_note: '' },
  fiscal: { start_month: 1, start_day: 1, lock_before: '' },
  numbering: Object.fromEntries([['invoice', 'TT', 5], ['credit_note', 'CN', 5], ['proforma', 'PF', 4], ['receipt', 'RC', 5], ['journal', 'JV', 5]]
    .map(([k, p, n]) => [k, { prefix: p, pattern: '{PREFIX}-{FY}-{SEQ}', pad: n, reset: 'fiscal' }]).concat([['customer', { prefix: 'CU', pattern: '{PREFIX}-{SEQ}', pad: 6, reset: 'never' }]])),
  rules: { block_zero: true, due_days: 15, proforma_valid_days: 15, allow_void: false },
  methods: [['cash', 'Cash', '5300'], ['bank transfer', 'Bank transfer', '5120'], ['whish', 'Whish', '5140'], ['omt', 'OMT', '5140'], ['card (pos)', 'Card machine', '5121'],
    ['card (montypay)', 'Card — MontyPay link', '5122'], ['cheque', 'Cheque', '5110'], ['other', 'Other', '5120']].map(([code, label, account]) => ({ code, label, account, fee_pct: 0, enabled: true })),
  email: { sender_name: 'Tiny Tummy', sender_email: '', reply_to: '', reminder_days: [3, 10, 30], templates: {} },
  payroll: { nssf_employee_mode: 'pct', nssf_employee_pct: 3, nssf_employee_flat: 0, nssf_employer_mode: 'pct', nssf_employer_pct: 22.5, nssf_employer_flat: 0, nssf_ceiling: 0, default_paid_from: '5120' },
};
export const SETTING_KEYS = Object.keys(DEFAULTS);
export async function loadSettings(sb: Sb) {
  const { data } = await sb.from('tt_fin_settings').select('key, value');
  const raw: Record<string, any> = {}; (data || []).forEach((r: any) => { raw[r.key] = r.value; });
  const out: Record<string, any> = {};
  for (const k of SETTING_KEYS) {
    const d = DEFAULTS[k], v = raw[k];
    if (Array.isArray(d)) out[k] = Array.isArray(v) && v.length ? v : d;
    else if (k === 'numbering') { out[k] = {}; for (const t of Object.keys(d)) out[k][t] = { ...d[t], ...((v || {})[t] || {}) }; if (!(v || {}).invoice && raw.tax?.invoice_prefix) out[k].invoice.prefix = raw.tax.invoice_prefix; }
    else out[k] = { ...d, ...(v || {}) };
  }
  return out;
}

/* ── Fiscal year and numbering ── */
export function fyOf(date: string, S: any) {
  const m = Math.min(12, Math.max(1, Number(S.fiscal.start_month) || 1)), dd = Math.min(28, Math.max(1, Number(S.fiscal.start_day) || 1));
  const y = Number(date.slice(0, 4)), md = date.slice(5);
  const startMd = String(m).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
  const sy = md >= startMd ? y : y - 1;
  const calendar = m === 1 && dd === 1;
  const start = sy + '-' + startMd, end = addDays((sy + 1) + '-' + startMd, -1);
  return { label: calendar ? String(sy) : sy + '-' + String((sy + 1) % 100).padStart(2, '0'), startYear: sy, start, end };
}
export function formatNumber(cfg: any, fy: { label: string; startYear: number }, n: number) {
  const seq = String(n).padStart(Math.min(8, Math.max(1, Number(cfg.pad) || 5)), '0');
  return String(cfg.pattern || '{PREFIX}-{FY}-{SEQ}').replace(/\{PREFIX\}/g, cfg.prefix || '').replace(/\{FY\}/g, fy.label)
    .replace(/\{YYYY\}/g, String(fy.startYear)).replace(/\{YY\}/g, String(fy.startYear % 100).padStart(2, '0')).replace(/\{SEQ\}/g, seq).slice(0, 40);
}
export const seqName = (doc: string, cfg: any, fy: { label: string }) => doc + ':' + (cfg.reset === 'never' ? 'all' : fy.label);
async function nextNumber(sb: Sb, S: any, doc: string, date: string) {
  const cfg = S.numbering[doc], fy = fyOf(date, S);
  for (let i = 0; i < 5; i++) {
    const { data: n, error } = await sb.rpc('tt_fin_next_seq', { seq: seqName(doc, cfg, fy) });
    if (error) throw error;
    const number = formatNumber(cfg, fy, Number(n));
    // a number set by hand to an old value (or an earlier pattern) may already exist: skip it, never reuse
    const tbl = doc === 'receipt' ? 'tt_fin_receipts' : doc === 'journal' ? 'tt_fin_journal' : doc === 'customer' ? 'tt_fin_customers' : 'tt_fin_invoices';
    const { count } = await sb.from(tbl).select('id', { count: 'exact', head: true }).eq('number', number);
    if (!count) return { number, fy: fy.label };
  }
  throw new Error('Could not find a free ' + doc + ' number: check the numbering settings.');
}

/* ── VAT ── */
export function computeLines(rawLines: any[], S: any) {
  const incl = S.tax.prices_include_vat !== false, def = num(S.tax.vat_rate);
  const lines = (Array.isArray(rawLines) ? rawLines : []).slice(0, 80).map((l: any) => ({
    desc: str(l.desc, 200), qty: num(l.qty), unit: num(l.unit), vat: l.vat === '' || l.vat == null ? def : Math.max(0, Math.min(100, num(l.vat))), code: str(l.code, 4),
  })).filter((l: any) => l.desc && l.qty !== 0);
  const byRate: Record<string, { rate: number; net: number; vat: number }> = {};
  const out = lines.map((l: any) => {
    const amt = r2(l.qty * l.unit), net = incl ? amt / (1 + l.vat / 100) : amt, gross = incl ? amt : amt * (1 + l.vat / 100);
    const k = String(l.vat); byRate[k] = byRate[k] || { rate: l.vat, net: 0, vat: 0 }; byRate[k].net += net; byRate[k].vat += gross - net;
    return { ...l, amount: amt, net: r2(net) };
  });
  const vat_lines = Object.values(byRate).map((v) => ({ rate: v.rate, net: r2(v.net), vat: r2(v.vat) }));
  const subtotal = r2(vat_lines.reduce((s, v) => s + v.net, 0)), vat = r2(vat_lines.reduce((s, v) => s + v.vat, 0));
  return { lines: out, vat_lines, subtotal, vat, total: r2(subtotal + vat), rate: def };
}

/* ── Journal ── */
export async function postJournal(sb: Sb, S: any, j: { date: string; memo: string; source: string; source_key?: string; created_by?: string; reversal_of?: number }, lines: any[]) {
  if (j.source_key) {
    const { data: ex } = await sb.from('tt_fin_journal').select('id').eq('source_key', j.source_key).maybeSingle();
    if (ex) return ex.id as number;
  }
  const { number, fy } = await nextNumber(sb, S, 'journal', j.date);
  const { data, error } = await sb.rpc('tt_fin_post_journal', { j: { ...j, number, fy }, lines });
  if (error) throw new Error(error.message);
  return Number(data);
}
const methodOf = (S: any, code: string) => (S.methods as any[]).find((m) => m.code === code) || { code, label: code, account: '5120', fee_pct: 0 };
const party = (d: any) => str((d.bill_to || {}).name, 120);

async function postDocJournal(sb: Sb, S: any, d: any, by: string) {
  if (d.doc_type === 'proforma' || d.order_id) return null;             // proformas post nothing; Shopify orders post with the monthly Shopify sales
  const inv = d.doc_type === 'invoice', p = party(d), memo = (inv ? 'Invoice ' : 'Credit note ') + d.number + (p ? ' — ' + p : '');
  const L = [
    { account: '4110', debit: inv ? d.total : 0, credit: inv ? 0 : d.total, party: p, memo },
    { account: '7010', debit: inv ? 0 : d.subtotal, credit: inv ? d.subtotal : 0, memo },
    { account: '4427', debit: inv ? 0 : d.vat, credit: inv ? d.vat : 0, memo: 'VAT' },
  ];
  const id = await postJournal(sb, S, { date: d.issued_at.slice(0, 10), memo, source: d.doc_type, source_key: d.doc_type + ':' + d.id, created_by: by }, L);
  await sb.from('tt_fin_invoices').update({ journal_id: id }).eq('id', d.id);
  return id;
}
async function postReceiptJournal(sb: Sb, S: any, r: any) {
  const m = methodOf(S, r.method), fee = r2(r.fee), out = r.kind === 'refund';
  const memo = (out ? 'Refund ' : 'Receipt ') + r.number + (r.party ? ' — ' + r.party : '') + ' (' + m.label + ')';
  const L = out
    ? [{ account: '4110', debit: r.amount, credit: 0, party: r.party, memo }, { account: m.account, debit: 0, credit: r.amount, memo }]
    : [{ account: m.account, debit: r2(r.amount - fee), credit: 0, memo }, { account: '6270', debit: fee, credit: 0, memo: 'Payment fee' }, { account: '4110', debit: 0, credit: r.amount, party: r.party, memo }];
  const id = await postJournal(sb, S, { date: r.date, memo, source: r.kind, source_key: r.kind + ':' + r.id, created_by: r.created_by }, L);
  await sb.from('tt_fin_receipts').update({ journal_id: id }).eq('id', r.id);
}
export async function reverseJournal(sb: Sb, S: any, id: number, reason: string, by: string, date?: string) {
  const { data: j } = await sb.from('tt_fin_journal').select('*').eq('id', id).maybeSingle();
  if (!j) throw new Error('Entry not found');
  if (j.status === 'reversed') return null;
  const { data: lines } = await sb.from('tt_fin_journal_lines').select('*').eq('journal_id', id);
  const d = date || today();
  const rid = await postJournal(sb, S, { date: d < j.date ? j.date : d, memo: 'Reversal of ' + j.number + (reason ? ' — ' + reason : ''), source: 'reversal', source_key: 'reversal:' + id, created_by: by, reversal_of: id },
    (lines || []).map((l: any) => ({ account: l.account, debit: l.credit, credit: l.debit, memo: l.memo, party: l.party })));
  await sb.from('tt_fin_journal').update({ status: 'reversed' }).eq('id', id);
  return rid;
}

/* ── Invoice balance and payment status ── */
export async function recalcInvoice(sb: Sb, id: number) {
  const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('id', id).maybeSingle();
  if (!inv || inv.doc_type !== 'invoice') return inv;
  const [{ data: recs }, { data: cns }] = await Promise.all([
    sb.from('tt_fin_receipts').select('*').eq('status', 'posted').contains('allocations', [{ invoice_id: id }]),
    sb.from('tt_fin_invoices').select('total').eq('related_id', id).eq('doc_type', 'credit_note').eq('status', 'issued'),
  ]);
  let paid = 0, refunds = 0, last: any = null;
  for (const r of recs || []) {
    const a = (r.allocations || []).filter((x: any) => Number(x.invoice_id) === id).reduce((s: number, x: any) => s + num(x.amount), 0);
    if (r.kind === 'refund') refunds += a; else { paid += a; if (!last || r.date >= last.date) last = r; }
  }
  const net = r2(paid - refunds), credited = r2((cns || []).reduce((s: number, c: any) => s + num(c.total), 0)), total = num(inv.total);
  const due = r2(total - credited - net);
  const ps = credited >= total - 0.005 ? 'credited' : net > 0 && due <= 0.005 ? 'paid' : net > 0.005 ? 'partial' : refunds > 0 ? 'refunded' : 'unpaid';
  const upd: any = { amount_paid: net, credited, pay_status: ps, paid_amount: net || null, paid_at: ps === 'paid' && last ? new Date(last.date + 'T12:00:00Z').toISOString() : null,
    pay_method: last ? last.method : '', pay_ref: last ? (last.payment_id || last.ref || last.number) : '' };
  if (credited >= total - 0.005 && inv.status === 'issued') upd.status = 'cancelled';
  if (credited < total - 0.005 && inv.status === 'cancelled') upd.status = 'issued';
  const { data } = await sb.from('tt_fin_invoices').update(upd).eq('id', id).select('*').single();
  return data;
}
export const balanceOf = (inv: any) => r2(num(inv.total) - num(inv.credited) - num(inv.amount_paid));

/* ── Receipts ── */
export async function createReceipt(sb: Sb, S: any, b: any) {
  const kind = b.kind === 'refund' ? 'refund' : 'receipt', date = isDate(b.date) ? b.date : today(), amount = r2(b.amount);
  if (!(amount > 0)) throw new Error('The amount must be more than zero.');
  const m = methodOf(S, str(b.method, 30));
  if (!(S.methods as any[]).some((x) => x.code === m.code)) throw new Error('Choose a payment method.');
  const alloc: any[] = [];
  for (const a of (Array.isArray(b.allocations) ? b.allocations : []).slice(0, 50)) {
    const amt = r2(a.amount); if (!(amt > 0)) continue;
    const { data: inv } = await sb.from('tt_fin_invoices').select('id, number, doc_type, status, total, credited, amount_paid').eq('id', Number(a.invoice_id)).maybeSingle();
    if (!inv || inv.doc_type !== 'invoice') throw new Error('Invoice not found');
    if (kind === 'receipt' && amt > balanceOf(inv) + 0.005 && !b.allow_over) throw new Error(inv.number + ' has only ' + balanceOf(inv).toFixed(2) + ' left to pay.');
    alloc.push({ invoice_id: inv.id, number: inv.number, amount: amt });
  }
  const allocated = r2(alloc.reduce((s, a) => s + a.amount, 0));
  if (allocated > amount + 0.005) throw new Error('More is allocated to invoices than the amount received.');
  const fee = b.fee !== undefined && b.fee !== '' ? r2(b.fee) : r2(amount * num(m.fee_pct) / 100);
  const { number, fy } = await nextNumber(sb, S, 'receipt', date);
  const { data: r, error } = await sb.from('tt_fin_receipts').insert({ number, kind, date, fy, party: str(b.party, 160), method: m.code, amount, fee: kind === 'refund' ? 0 : fee,
    ref: str(b.ref, 120), note: str(b.note, 300), allocations: alloc, source: str(b.source, 20) || 'manual', payment_id: b.payment_id || null, created_by: str(b.created_by, 80) }).select('*').single();
  if (error) throw error;
  await postReceiptJournal(sb, S, r);
  for (const a of alloc) await recalcInvoice(sb, a.invoice_id);
  return r;
}
// Apply the unused part of a posted receipt (paid in advance / on account) to open invoices. No journal: the money is already in 4110.
export async function applyReceipt(sb: Sb, b: any) {
  const { data: r } = await sb.from('tt_fin_receipts').select('*').eq('id', Number(b.id)).maybeSingle();
  if (!r || r.status !== 'posted' || r.kind !== 'receipt') throw new Error('Only a posted payment can be applied.');
  const used = r2((r.allocations || []).reduce((s: number, a: any) => s + num(a.amount), 0));
  let left = r2(num(r.amount) - used);
  const al = [...(r.allocations || [])];
  for (const a of (Array.isArray(b.allocations) ? b.allocations : []).slice(0, 50)) {
    const amt = r2(a.amount); if (!(amt > 0)) continue;
    const { data: inv } = await sb.from('tt_fin_invoices').select('id, number, doc_type, status, total, credited, amount_paid').eq('id', Number(a.invoice_id)).maybeSingle();
    if (!inv || inv.doc_type !== 'invoice' || inv.status !== 'issued') throw new Error('Invoice not found or not open');
    if (amt > balanceOf(inv) + 0.005) throw new Error(inv.number + ' has only ' + balanceOf(inv).toFixed(2) + ' left to pay.');
    if (amt > left + 0.005) throw new Error('Only ' + left.toFixed(2) + ' is unused on ' + r.number + '.');
    const ex = al.find((x: any) => Number(x.invoice_id) === inv.id);
    if (ex) ex.amount = r2(num(ex.amount) + amt); else al.push({ invoice_id: inv.id, number: inv.number, amount: amt });
    left = r2(left - amt);
  }
  const { error } = await sb.from('tt_fin_receipts').update({ allocations: al }).eq('id', r.id);
  if (error) throw error;
  for (const a of al) await recalcInvoice(sb, Number(a.invoice_id));
  return { ...r, allocations: al };
}
export async function voidReceipt(sb: Sb, S: any, id: number, reason: string, by: string) {
  const { data: r } = await sb.from('tt_fin_receipts').select('*').eq('id', id).maybeSingle();
  if (!r || r.status === 'void') return r;
  if (r.journal_id) await reverseJournal(sb, S, r.journal_id, 'receipt ' + r.number + ' cancelled' + (reason ? ': ' + reason : ''), by);
  await sb.from('tt_fin_receipts').update({ status: 'void', void_reason: str(reason, 300) }).eq('id', id);
  for (const a of r.allocations || []) await recalcInvoice(sb, Number(a.invoice_id));
  return { ...r, status: 'void' };
}

/* ── Documents ── */
async function issueDoc(sb: Sb, S: any, b: any) {
  const type = ['invoice', 'proforma', 'credit_note'].includes(b.doc_type) ? b.doc_type : 'invoice';
  const c = computeLines(b.lines, S);
  if (!c.lines.length) throw new Error('The document needs at least one line.');
  if (type !== 'credit_note' && c.lines.some((l: any) => l.qty < 0) && c.total <= 0) throw new Error('The total must be more than zero.');
  if (S.rules.block_zero && Math.abs(c.total) < 0.005) throw new Error('An invoice of 0 is not allowed (Finance → Settings → Rules). To correct an invoice, use Correct: it issues a credit note and a new invoice.');
  if (c.total < 0) throw new Error('The total cannot be negative. Use a credit note instead.');
  const bt = b.bill_to || {};
  const bill_to = { name: str(bt.name, 160), vat_no: str(bt.vat_no, 40), address: str(bt.address, 300), email: str(bt.email, 160), phone: str(bt.phone, 40) };
  if (!bill_to.name) throw new Error('Bill-to name is required.');
  const date = isDate(b.date) ? b.date : today();
  const lock = S.fiscal.lock_before; if (lock && date < lock && type !== 'proforma') throw new Error('The books are closed before ' + lock + '.');
  const { number, fy } = await nextNumber(sb, S, type, date);
  const due = type === 'invoice' ? (isDate(b.due_date) ? b.due_date : addDays(date, num(S.rules.due_days) || 0))
    : type === 'proforma' ? (isDate(b.due_date) ? b.due_date : addDays(date, num(S.rules.proforma_valid_days) || 15)) : null;
  const row = { number, doc_type: type, issued_at: new Date(date + 'T' + new Date().toISOString().slice(11)).toISOString(), fy, order_id: str(b.order_id, 80) || null, order_name: str(b.order_name, 40) || null,
    bill_to, lines: c.lines, vat_lines: c.vat_lines, currency: str(b.currency, 3).toUpperCase() || 'USD', vat_rate: c.rate, subtotal: c.subtotal, vat: c.vat, total: c.total,
    status: type === 'proforma' ? 'open' : 'issued', issued_by: str(b.issued_by, 80), request_id: Number(b.request_id) || null, related_id: Number(b.related_id) || null,
    reason: str(b.reason, 300), due_date: due };
  const { data, error } = await sb.from('tt_fin_invoices').insert(row).select('*').single();
  if (error) throw error;
  await postDocJournal(sb, S, data, row.issued_by);
  if (b.request_id) await sb.from('tt_fin_invoice_requests').update({ status: 'done', invoice_id: data.id, handled_at: new Date().toISOString() }).eq('id', Number(b.request_id));
  return data;
}
async function creditNote(sb: Sb, S: any, b: any) {
  const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('id', Number(b.invoice_id)).maybeSingle();
  if (!inv || inv.doc_type !== 'invoice') throw new Error('Invoice not found');
  if (inv.status !== 'issued') throw new Error(inv.number + ' is ' + inv.status + ': nothing left to credit.');
  const reason = str(b.reason, 300); if (!reason) throw new Error('Give the reason for the credit note.');
  const left = r2(num(inv.total) - num(inv.credited));
  const full = !Array.isArray(b.lines) || !b.lines.length;
  const lines = full ? (inv.lines || []).map((l: any) => ({ desc: l.desc, qty: l.qty, unit: l.unit, vat: l.vat ?? inv.vat_rate })) : b.lines;
  if (full && num(inv.credited) > 0) throw new Error('Part of this invoice is already credited: enter the lines to credit.');
  const c = computeLines(lines, S);
  if (c.total > left + 0.005) throw new Error('The credit note (' + c.total.toFixed(2) + ') is more than what is left on the invoice (' + left.toFixed(2) + ').');
  const cn = await issueDoc(sb, S, { doc_type: 'credit_note', lines, bill_to: inv.bill_to, currency: inv.currency, order_id: inv.order_id, order_name: inv.order_name,
    related_id: inv.id, reason, issued_by: b.issued_by, date: b.date });
  const upd = await recalcInvoice(sb, inv.id);
  return { credit_note: cn, invoice: upd };
}
// Correct = full credit note of the original + a new invoice with the corrected data; payments move to the new invoice.
async function correctInvoice(sb: Sb, S: any, b: any) {
  const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('id', Number(b.invoice_id)).maybeSingle();
  if (!inv || inv.doc_type !== 'invoice' || inv.status !== 'issued') throw new Error('Only an issued invoice can be corrected.');
  if (num(inv.credited) > 0) throw new Error('This invoice already has a credit note, so it cannot be corrected in one step: credit the rest, then issue a new invoice.');
  const check = computeLines(b.lines, S);
  if (!check.lines.length || (S.rules.block_zero && check.total < 0.005)) throw new Error('The corrected invoice needs lines and a total above zero.');
  const reason = str(b.reason, 300) || 'Correction';
  const { data: moved } = await sb.from('tt_fin_receipts').select('*').eq('status', 'posted').contains('allocations', [{ invoice_id: inv.id }]);
  const cn = await issueDoc(sb, S, { doc_type: 'credit_note', lines: (inv.lines || []).map((l: any) => ({ desc: l.desc, qty: l.qty, unit: l.unit, vat: l.vat ?? inv.vat_rate })),
    bill_to: inv.bill_to, currency: inv.currency, order_id: inv.order_id, order_name: inv.order_name, related_id: inv.id, reason: 'Correction: ' + reason, issued_by: b.issued_by });
  const ni = await issueDoc(sb, S, { doc_type: 'invoice', lines: b.lines, bill_to: b.bill_to || inv.bill_to, currency: inv.currency, order_id: inv.order_id, order_name: inv.order_name,
    related_id: inv.id, reason: 'Replaces ' + inv.number + ' (' + reason + ')', issued_by: b.issued_by, due_date: b.due_date });
  let room = num(ni.total);
  for (const r of moved || []) {   // move the payments of the old invoice to the new one (as far as the new total allows)
    const al = (r.allocations || []).map((a: any) => {
      if (Number(a.invoice_id) !== inv.id || r.kind !== 'receipt') return a;
      const take = r2(Math.min(num(a.amount), room)); room = r2(room - take);
      return take > 0 ? { invoice_id: ni.id, number: ni.number, amount: take } : null;
    }).filter(Boolean);
    await sb.from('tt_fin_receipts').update({ allocations: al }).eq('id', r.id);
  }
  await recalcInvoice(sb, inv.id);
  const fresh = await recalcInvoice(sb, ni.id);
  return { credit_note: cn, invoice: fresh, original: inv.id };
}
async function convertProforma(sb: Sb, S: any, b: any) {
  const { data: pf } = await sb.from('tt_fin_invoices').select('*').eq('id', Number(b.id)).maybeSingle();
  if (!pf || pf.doc_type !== 'proforma' || pf.status !== 'open') throw new Error('Only an open proforma can be converted.');
  const inv = await issueDoc(sb, S, { doc_type: 'invoice', lines: (pf.lines || []).map((l: any) => ({ desc: l.desc, qty: l.qty, unit: l.unit, vat: l.vat ?? pf.vat_rate })),
    bill_to: pf.bill_to, currency: pf.currency, order_id: pf.order_id, order_name: pf.order_name, related_id: pf.id, reason: 'From proforma ' + pf.number, issued_by: b.issued_by });
  await sb.from('tt_fin_invoices').update({ status: 'converted', related_id: inv.id }).eq('id', pf.id);
  return { invoice: inv };
}

/* ── Payroll ── */
// NSSF share: a % of the gross salary (capped at the salary ceiling when one is set) or a flat amount per person per month.
export function nssfOf(P: any, gross: number) {
  const base = num(P.nssf_ceiling) > 0 ? Math.min(gross, num(P.nssf_ceiling)) : gross;
  const f = (mode: string, pct: unknown, flat: unknown) => mode === 'flat' ? r2(num(flat)) : r2(base * num(pct) / 100);
  return { ee: f(P.nssf_employee_mode, P.nssf_employee_pct, P.nssf_employee_flat), er: f(P.nssf_employer_mode, P.nssf_employer_pct, P.nssf_employer_flat) };
}
async function payrollPost(sb: Sb, S: any, b: any) {
  const month = str(b.month, 7); if (!/^\d{4}-\d{2}$/.test(month)) throw new Error('Pick the month.');
  const P = S.payroll, out: any[] = [];
  const last = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).toISOString().slice(0, 10);
  for (const x of (Array.isArray(b.rows) ? b.rows : []).slice(0, 200)) {
    const employee = str(x.employee, 120), gross = r2(x.gross), allow = r2(x.allowances);
    if (!employee || !(gross + allow > 0)) continue;
    const auto = nssfOf(P, gross);
    const ee = x.nssf_employee != null && x.nssf_employee !== '' ? r2(x.nssf_employee) : auto.ee;
    const er = x.nssf_employer != null && x.nssf_employer !== '' ? r2(x.nssf_employer) : auto.er;
    const other = r2(x.other_deductions), net = r2(gross + allow - ee - other), from = str(x.paid_from, 6) || P.default_paid_from || '5120';
    const { data: ex } = await sb.from('tt_fin_payroll').select('id, status').eq('month', month).eq('employee', employee).maybeSingle();
    if (ex && ex.status === 'posted') throw new Error(employee + ' is already paid for ' + month + '. Reverse that line first.');
    if (ex) await sb.from('tt_fin_payroll').delete().eq('id', ex.id);
    const { data: row, error } = await sb.from('tt_fin_payroll').insert({ month, employee, role: str(x.role, 60), gross, allowances: allow, nssf_employee: ee, nssf_employer: er,
      other_deductions: other, net, hours: r2(x.hours), paid_from: from, created_by: str(b.created_by, 80) }).select('*').single();
    if (error) throw error;
    const memo = 'Salary ' + month + ' — ' + employee;
    const jid = await postJournal(sb, S, { date: last > today() ? today() : last, memo, source: 'payroll', source_key: 'payroll:' + row.id, created_by: str(b.created_by, 80) }, [
      { account: '6410', debit: r2(gross + allow), credit: 0, memo, party: employee },
      { account: '6450', debit: er, credit: 0, memo: 'NSSF employer', party: employee },
      { account: '4310', debit: 0, credit: r2(ee + er), memo: 'NSSF', party: employee },
      { account: from, debit: 0, credit: r2(net + other), memo: 'Net paid' + (other ? ' + deductions' : ''), party: employee },
    ]);
    await sb.from('tt_fin_payroll').update({ journal_id: jid }).eq('id', row.id);
    out.push({ ...row, journal_id: jid });
  }
  if (!out.length) throw new Error('No salary line to post.');
  return out;
}

/* ── Month close: Shopify sales, cost of food, supplier purchases, marketing, operating costs ── */
const CLOSE: Record<string, { label: string; build: (a: number, v: number, acc: string) => any[] }> = {
  shopify_sales: { label: 'Online store sales', build: (a, v) => [{ account: '5123', debit: a, credit: 0 }, { account: '7010', debit: 0, credit: r2(a - v) }, { account: '4427', debit: 0, credit: v, memo: 'VAT' }] },
  cost_of_sales: { label: 'Cost of food sold', build: (a) => [{ account: '6010', debit: a, credit: 0 }, { account: '3100', debit: 0, credit: a }] },
  purchases: { label: 'Supplier invoices', build: (a, v) => [{ account: '3100', debit: r2(a - v), credit: 0 }, { account: '4426', debit: v, credit: 0, memo: 'VAT' }, { account: '4010', debit: 0, credit: a }] },
  marketing: { label: 'Marketing', build: (a, _v, acc) => [{ account: '6230', debit: a, credit: 0 }, { account: acc || '5120', debit: 0, credit: a }] },
  opex: { label: 'Operating costs', build: (a, _v, acc) => [{ account: '6100', debit: a, credit: 0 }, { account: acc || '5120', debit: 0, credit: a }] },
  shopify_fees: { label: 'Online store payment fees', build: (a) => [{ account: '6270', debit: a, credit: 0 }, { account: '5123', debit: 0, credit: a }] },
};
async function closePost(sb: Sb, S: any, b: any) {
  const month = str(b.month, 7), kind = str(b.kind, 30), k = CLOSE[kind];
  if (!/^\d{4}-\d{2}$/.test(month) || !k) throw new Error('bad request');
  const a = r2(b.amount), v = r2(b.vat); if (!(a > 0)) throw new Error('Nothing to post.');
  const last = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).toISOString().slice(0, 10);
  const memo = k.label + ' — ' + month + (b.memo ? ' — ' + str(b.memo, 120) : '');
  return await postJournal(sb, S, { date: last > today() ? today() : last, memo, source: 'close', source_key: 'close:' + month + ':' + kind, created_by: str(b.created_by, 80) },
    k.build(a, v, str(b.account, 6)).map((l) => ({ ...l, memo: l.memo || memo })));
}

/* ── Email center (Brevo transactional API; key in the Edge Function secret BREVO_API_KEY) ── */
export const TEMPLATES: Record<string, { label: string; subject: string; body: string }> = {
  invoice: { label: 'New invoice', subject: 'Invoice {number} from {company}', body: 'Hello {customer},\n\nPlease find your invoice {number} dated {date} for {total}, due on {due_date}.\n\nThank you for choosing {company}.' },
  reminder1: { label: 'Reminder 1 — friendly', subject: 'Friendly reminder: invoice {number}', body: 'Hello {customer},\n\nA quick reminder that invoice {number} ({balance} left to pay) was due on {due_date}. If you already paid, thank you and please ignore this message.' },
  reminder2: { label: 'Reminder 2 — second notice', subject: 'Second notice: invoice {number} is {days_overdue} days overdue', body: 'Hello {customer},\n\nInvoice {number} is now {days_overdue} days overdue, with {balance} still open. Could you arrange payment this week? You can pay by card with the button below, or reply to this email.' },
  reminder3: { label: 'Reminder 3 — final notice', subject: 'Final notice: invoice {number}', body: 'Hello {customer},\n\nDespite our earlier reminders, invoice {number} ({balance}) is still unpaid, {days_overdue} days after its due date. Please settle it within 7 days or call us at {company_phone} so we can agree on a solution.' },
  receipt: { label: 'Payment received', subject: 'Payment received — thank you', body: 'Hello {customer},\n\nWe received your payment for invoice {number}. Thank you!' },
  credit_note: { label: 'Credit note', subject: 'Credit note {number} from {company}', body: 'Hello {customer},\n\nPlease find credit note {number} for {total}, against invoice {related}.' },
  proforma: { label: 'Proforma / quote', subject: 'Proforma {number} from {company}', body: 'Hello {customer},\n\nPlease find our proforma {number} for {total}, valid until {due_date}. Reply to this email to confirm and we will issue the invoice.' },
  statement: { label: 'Statement of account', subject: 'Your statement from {company}', body: 'Hello {customer},\n\nHere are your open invoices with {company}, {balance} in total.' },
};
const money = (n: number, c = 'USD') => (c === 'USD' ? '$' : c + ' ') + num(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const escH = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
export function renderEmail(S: any, tplKey: string, d: any, extra: { pay_url?: string; related?: string; rows?: any[] }) {
  const t = { ...TEMPLATES[tplKey], ...((S.email.templates || {})[tplKey] || {}) };
  const due = d.due_date || '', days = due ? Math.max(0, Math.floor((Date.parse(today()) - Date.parse(due)) / 864e5)) : 0;
  const ctx: Record<string, string> = { customer: party(d) || 'there', number: d.number || '', date: (d.issued_at || '').slice(0, 10), total: money(d.total, d.currency),
    balance: money(d.balance ?? balanceOf(d), d.currency), due_date: due, days_overdue: String(days), company: S.company.legal_name || 'Tiny Tummy',
    company_phone: S.company.phone || '', related: extra.related || '', pay_link: extra.pay_url || '' };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_m, k) => (k in ctx ? ctx[k] : '{' + k + '}'));
  const subject = fill(t.subject), text = fill(t.body);
  const rows = (extra.rows || (d.lines ? (d.lines || []).map((l: any) => [l.desc + (l.qty !== 1 ? ' × ' + l.qty : ''), money(l.amount, d.currency)]) : []))
    .map((r: any) => '<tr><td style="padding:6px 0;border-bottom:1px solid #eee">' + escH(r[0]) + '</td><td style="padding:6px 0;border-bottom:1px solid #eee;text-align:right">' + escH(r[1]) + '</td></tr>').join('');
  const btn = extra.pay_url && tplKey !== 'receipt' && tplKey !== 'credit_note' ? '<p style="margin:22px 0"><a href="' + escH(extra.pay_url) + '" style="background:#2e8770;color:#fff;text-decoration:none;padding:12px 22px;border-radius:24px;font-weight:700;display:inline-block">' + (tplKey === 'proforma' ? 'View the proforma' : 'View and pay ' + escH(ctx.balance)) + '</a></p>' : '';
  const html = '<div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:auto;color:#17455e"><div style="font-size:22px;font-weight:800;color:#90b94e;margin:10px 0 18px">' + escH(ctx.company) + '</div>' +
    text.split(/\n{2,}/).map((p) => '<p style="line-height:1.5">' + escH(p).replace(/\n/g, '<br>') + '</p>').join('') +
    (rows ? '<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:14px">' + rows + '<tr><td style="padding:8px 0"><b>' + (tplKey === 'statement' ? 'Total open' : 'Total') + '</b></td><td style="padding:8px 0;text-align:right"><b>' + escH(tplKey === 'statement' ? ctx.balance : ctx.total) + '</b></td></tr></table>' : '') + btn +
    '<p style="color:#64808e;font-size:12px;margin-top:26px">' + escH([S.company.legal_name, S.company.address, S.company.phone, S.company.email].filter(Boolean).join(' · ')) + (S.company.vat_no ? '<br>VAT / MOF no. ' + escH(S.company.vat_no) : '') + '</p></div>';
  return { subject, text, html };
}
async function sendOne(sb: Sb, S: any, m: { to: string; name: string; subject: string; html: string; text: string; template: string; invoice_id: number | null; by: string }) {
  const key = (Deno.env.get('BREVO_API_KEY') || '').trim();
  let status = 'sent', error = '', provider_id = '';
  if (!key || !S.email.sender_email) { status = 'failed'; error = !key ? 'Email is not set up: BREVO_API_KEY secret missing' : 'Sender email missing in Finance → Settings → Email'; }
  else {
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ sender: { name: S.email.sender_name || S.company.legal_name, email: S.email.sender_email }, to: [{ email: m.to, name: m.name || undefined }],
          replyTo: S.email.reply_to ? { email: S.email.reply_to } : undefined, subject: m.subject, htmlContent: m.html, textContent: m.text }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { status = 'failed'; error = ('Brevo ' + r.status + ': ' + (d.message || JSON.stringify(d))).slice(0, 300); } else provider_id = String(d.messageId || '');
    } catch (e) { status = 'failed'; error = String((e as any)?.message || e).slice(0, 300); }
  }
  const { data } = await sb.from('tt_fin_emails').insert({ template: m.template, invoice_id: m.invoice_id, party: m.name, to_email: m.to, subject: m.subject, body: m.text, status, error, provider_id, sent_by: m.by }).select('*').single();
  return data;
}
async function payToken(sb: Sb, inv: any) {
  if (inv.pay_token) return inv.pay_token;
  const t = [...crypto.getRandomValues(new Uint8Array(18))].map((x) => x.toString(16).padStart(2, '0')).join('');
  await sb.from('tt_fin_invoices').update({ pay_token: t }).eq('id', inv.id);
  return t;
}
async function sendEmails(sb: Sb, S: any, b: any) {
  const base = str(b.base_url, 300), by = str(b.sent_by, 80), out: any[] = [];
  const okBase = /^https:\/\/[^/]+\/.*pay\.html$/.test(base) ? base : '';
  for (const it of (Array.isArray(b.items) ? b.items : []).slice(0, 60)) {
    const tpl = TEMPLATES[it.template] ? it.template : 'invoice';
    const to = str(it.to, 160); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { out.push({ status: 'failed', error: 'No valid email for ' + (it.party || it.invoice_id) }); continue; }
    let d: any = { bill_to: { name: str(it.party, 160) }, currency: 'USD', total: 0 }, extra: any = {};
    if (it.invoice_id) {
      const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('id', Number(it.invoice_id)).maybeSingle();
      if (!inv) { out.push({ status: 'failed', error: 'Invoice not found' }); continue; }
      d = { ...inv, balance: balanceOf(inv) };
      if (inv.related_id) { const { data: rel } = await sb.from('tt_fin_invoices').select('number').eq('id', inv.related_id).maybeSingle(); extra.related = rel?.number || ''; }
      if (okBase && inv.doc_type === 'invoice' && inv.status === 'issued') extra.pay_url = okBase + '?i=' + await payToken(sb, inv);
    }
    if (tpl === 'statement') {   // all open invoices of this customer
      const { data: open } = await sb.from('tt_fin_invoices').select('*').eq('doc_type', 'invoice').eq('status', 'issued').in('pay_status', ['unpaid', 'partial']);
      const mine = (open || []).filter((i: any) => party(i).toLowerCase() === str(it.party, 160).toLowerCase());
      extra.rows = mine.map((i: any) => [i.number + ' · ' + (i.issued_at || '').slice(0, 10) + (i.due_date ? ' · due ' + i.due_date : ''), money(balanceOf(i), i.currency)]);
      d = { ...d, bill_to: { name: str(it.party, 160) }, balance: r2(mine.reduce((s: number, i: any) => s + balanceOf(i), 0)) };
    }
    const m = renderEmail(S, tpl, d, extra);
    out.push(await sendOne(sb, S, { to, name: party(d), subject: str(it.subject, 200) || m.subject, html: m.html, text: m.text, template: tpl, invoice_id: it.invoice_id ? Number(it.invoice_id) : null, by }));
  }
  return out;
}

/* ── State and actions ── */
export async function booksState(sb: Sb) {
  const S = await loadSettings(sb);
  const [docs, recs, accs, jr, jl, pay, em, cnt, rq, cu] = await Promise.all([
    sb.from('tt_fin_invoices').select('*').order('id', { ascending: false }).limit(5000),
    sb.from('tt_fin_receipts').select('*').order('id', { ascending: false }).limit(5000),
    sb.from('tt_fin_accounts').select('*').order('code'),
    sb.from('tt_fin_journal').select('*').order('date', { ascending: false }).order('id', { ascending: false }).limit(5000),
    sb.from('tt_fin_journal_lines').select('*').order('id', { ascending: false }).limit(30000),
    sb.from('tt_fin_payroll').select('*').order('month', { ascending: false }).limit(3000),
    sb.from('tt_fin_emails').select('id, created_at, template, invoice_id, party, to_email, subject, status, error, sent_by').order('id', { ascending: false }).limit(2000),
    sb.from('tt_fin_counters').select('*'),
    sb.from('tt_fin_invoice_requests').select('*').order('id', { ascending: false }).limit(1000),
    sb.from('tt_fin_customers').select('key, number, name, created_at').order('id').limit(20000),
  ]);
  const fy = fyOf(today(), S);
  const next: Record<string, string> = {};
  for (const doc of Object.keys(S.numbering)) {
    const c = (cnt.data || []).find((x: any) => x.name === seqName(doc, S.numbering[doc], fy));
    next[doc] = formatNumber(S.numbering[doc], fy, (c ? Number(c.value) : 0) + 1);
  }
  return { ok: true, ready: !accs.error, settings: S, templates: TEMPLATES, fy, next, docs: docs.data || [], receipts: recs.data || [], accounts: accs.data || [],
    journal: jr.data || [], lines: jl.data || [], payroll: pay.data || [], emails: em.data || [], requests: rq.data || [], customers: cu.data || [],
    email_ready: !!(Deno.env.get('BREVO_API_KEY') || '').trim() && !!S.email.sender_email };
}

export async function booksAction(sb: Sb, action: string, b: any): Promise<any | null> {
  const S = await loadSettings(sb);
  switch (action) {
    case 'issue_doc': case 'issue_invoice': return { ok: true, invoice: await issueDoc(sb, S, { ...b, doc_type: action === 'issue_invoice' ? 'invoice' : b.doc_type }), company: S.company };
    case 'credit_note': return { ok: true, ...(await creditNote(sb, S, b)) };
    case 'correct_invoice': return { ok: true, ...(await correctInvoice(sb, S, b)) };
    case 'convert_proforma': return { ok: true, ...(await convertProforma(sb, S, b)) };
    case 'proforma_status': {
      if (!['open', 'expired'].includes(b.status)) throw new Error('bad status');
      const { data } = await sb.from('tt_fin_invoices').update({ status: b.status }).eq('id', Number(b.id)).eq('doc_type', 'proforma').in('status', ['open', 'expired']).select('*').maybeSingle();
      return { ok: true, invoice: data };
    }
    case 'void_invoice': {
      const { data: inv } = await sb.from('tt_fin_invoices').select('*').eq('id', Number(b.id)).maybeSingle();
      if (!inv) throw new Error('not found');
      if (inv.doc_type === 'invoice' && !S.rules.allow_void) throw new Error('Invoices are cancelled with a credit note (Finance → Invoices → Credit note), so the VAT stays traceable. Voiding can be allowed in Finance → Settings → Rules.');
      if (inv.journal_id) await reverseJournal(sb, S, inv.journal_id, 'void ' + inv.number, str(b.by, 80));
      const { data } = await sb.from('tt_fin_invoices').update({ status: 'void', void_reason: str(b.reason, 300) }).eq('id', inv.id).select('*').single();
      return { ok: true, invoice: data };
    }
    case 'receipt': {
      const r = await createReceipt(sb, S, b);
      const ids = (r.allocations || []).map((a: any) => a.invoice_id);
      const { data: invs } = ids.length ? await sb.from('tt_fin_invoices').select('*').in('id', ids) : { data: [] };
      return { ok: true, receipt: r, invoices: invs || [] };
    }
    case 'receipt_apply': {
      const r = await applyReceipt(sb, b);
      const { data: invs } = await sb.from('tt_fin_invoices').select('*').in('id', (r.allocations || []).map((a: any) => a.invoice_id));
      return { ok: true, receipt: r, invoices: invs || [] };
    }
    case 'void_receipt': {
      const r = await voidReceipt(sb, S, Number(b.id), str(b.reason, 300), str(b.by, 80));
      const ids = ((r || {}).allocations || []).map((a: any) => a.invoice_id);
      const { data: invs } = ids.length ? await sb.from('tt_fin_invoices').select('*').in('id', ids) : { data: [] };
      return { ok: true, receipt: r, invoices: invs || [] };
    }
    case 'journal_post': {
      const date = isDate(b.date) ? b.date : today();
      const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 60).map((l: any) => ({ account: str(l.account, 6), debit: r2(l.debit), credit: r2(l.credit), memo: str(l.memo, 160), party: str(l.party, 120) }))
        .filter((l: any) => l.account && (l.debit || l.credit));
      if (lines.length < 2) throw new Error('An entry needs at least two lines.');
      const id = await postJournal(sb, S, { date, memo: str(b.memo, 200) || 'Manual entry', source: 'manual', created_by: str(b.created_by, 80) }, lines);
      return { ok: true, id };
    }
    case 'journal_reverse': return { ok: true, id: await reverseJournal(sb, S, Number(b.id), str(b.reason, 200), str(b.by, 80), isDate(b.date) ? b.date : undefined) };
    case 'account_save': {
      const code = str(b.code, 6), type = str(b.type, 10);
      if (!/^\d{3,6}$/.test(code) || !['asset', 'liability', 'equity', 'income', 'expense'].includes(type) || !str(b.name, 80)) throw new Error('Account needs a number (3 to 6 digits), a name and a type.');
      const { data: ex } = await sb.from('tt_fin_accounts').select('*').eq('code', code).maybeSingle();
      if (ex?.system && ex.type !== type) throw new Error('The type of a system account cannot change.');
      const { error } = await sb.from('tt_fin_accounts').upsert({ code, name: str(b.name, 80), type, active: b.active !== false, system: ex?.system || false });
      if (error) throw error;
      return { ok: true };
    }
    case 'customer_numbers': {
      // number every customer of the list that has none yet (oldest first, as the page sends them); numbers never change
      const items = (Array.isArray(b.customers) ? b.customers : []).slice(0, 5000).map((c: any) => ({ name: str(c && c.name, 160) })).filter((c: any) => c.name);
      const cfg = S.numbering.customer, fy = fyOf(today(), S);
      const pattern = String(cfg.pattern || '{PREFIX}-{SEQ}').replace(/\{FY\}/g, fy.label).replace(/\{YYYY\}/g, String(fy.startYear)).replace(/\{YY\}/g, String(fy.startYear % 100).padStart(2, '0'));
      let added = 0;
      if (items.length) {
        const { data, error } = await sb.rpc('tt_fin_customer_numbers', { items, prefix: cfg.prefix || '', pattern: pattern.indexOf('{SEQ}') < 0 ? pattern + '{SEQ}' : pattern, pad: Math.min(9, Math.max(1, Number(cfg.pad) || 6)), seq: seqName('customer', cfg, fy) });
        if (error) throw error; added = Number(data) || 0;
      }
      const { data: all } = await sb.from('tt_fin_customers').select('key, number, name, created_at').order('id').limit(20000);
      return { ok: true, added, customers: all || [] };
    }
    case 'set_next': {
      const doc = str(b.doc, 20), cfg = S.numbering[doc], n = Math.floor(num(b.next));
      if (!cfg || n < 1) throw new Error('bad request');
      const fy = fyOf(today(), S), name = seqName(doc, cfg, fy);
      const { data: c } = await sb.from('tt_fin_counters').select('value').eq('name', name).maybeSingle();
      const cur = c ? Number(c.value) : 0;
      if (n <= cur) throw new Error('Numbers are never reused: the next number must be above ' + formatNumber(cfg, fy, cur) + '.');
      await sb.from('tt_fin_counters').upsert({ name, value: n - 1 });
      return { ok: true, next: formatNumber(cfg, fy, n) };
    }
    case 'payroll_post': return { ok: true, rows: await payrollPost(sb, S, b) };
    case 'payroll_reverse': {
      const { data: p } = await sb.from('tt_fin_payroll').select('*').eq('id', Number(b.id)).maybeSingle();
      if (!p || p.status !== 'posted') throw new Error('not found');
      if (p.journal_id) await reverseJournal(sb, S, p.journal_id, 'salary line reversed', str(b.by, 80));
      await sb.from('tt_fin_payroll').update({ status: 'reversed' }).eq('id', p.id);
      return { ok: true };
    }
    case 'close_post': return { ok: true, id: await closePost(sb, S, b) };
    case 'send_emails': return { ok: true, results: await sendEmails(sb, S, b) };
    case 'email_preview': {
      const { data: inv } = b.invoice_id ? await sb.from('tt_fin_invoices').select('*').eq('id', Number(b.invoice_id)).maybeSingle() : { data: null };
      const d = inv ? { ...inv, balance: balanceOf(inv) } : { bill_to: { name: 'Customer name' }, number: 'TT-2026-00012', total: 23, balance: 23, currency: 'USD', due_date: today(), issued_at: today(), lines: [{ desc: 'Carrot puree', qty: 4, amount: 20 }, { desc: 'Delivery', qty: 1, amount: 3 }] };
      const S2 = b.template_override ? { ...S, email: { ...S.email, templates: { ...(S.email.templates || {}), [b.template]: b.template_override } } } : S;
      return { ok: true, ...renderEmail(S2, TEMPLATES[b.template] ? b.template : 'invoice', d, { pay_url: 'https://example.com/pay.html?i=…', related: 'TT-2026-00011' }) };
    }
    case 'recalc_all': {
      const { data } = await sb.from('tt_fin_invoices').select('id').eq('doc_type', 'invoice');
      for (const x of data || []) await recalcInvoice(sb, x.id);
      return { ok: true, n: (data || []).length };
    }
  }
  return null;
}
