/* Tiny Tummy — Finance page (dashboard, Money → Finance): the books.
   Overview (account cards, interactive charts), Invoices (invoices, credit notes, proformas, corrections),
   Payments (receipts, refunds, allocation), Collections & Email center (aging, reminders, statements, templates,
   sent log), Accounting (journal, ledger, trial balance, P&L, balance sheet, chart of accounts, month close),
   Payroll (NSSF, posting), Performance (labour %, food cost %, prime cost, DSO, collection, kitchen output)
   and Settings (fiscal year, numbering, rules, VAT, methods, email, payroll, card payments, company).
   Data: Edge Function tt-finance (?action=books, ?action=state) and tt-shopify (?action=data), staff access
   code in the x-tt-code header (same key as Analytics / Shopify Store). Every list uses ttList, every action logAct.
   Loaded before js/dash-ui.js. */
(function () {
  'use strict';
  if (typeof RENDER === 'undefined') return;
  var BASE = 'https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/';
  var K_CODE = 'tt_shopify_code', K_TAB = 'tt_fin_tab', K_SUB = 'tt_fin_sub', K_THEME = 'tt_fin_theme';
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var F = { b: null, st: null, sh: null, loading: false, err: '', tab: lsGet(K_TAB) || 'overview', sub: lsGet(K_SUB) || 'journal', theme: lsGet(K_THEME) || 'light',
    hide: {}, cust: '', cSub: 'tx', cFrom: '', cTo: '', jMonth: '', ledger: '', closeMonth: '', payMonth: '', bucket: '', tpl: 'reminder1', sel: {}, pl: 'fy' };

  /* ── styles (scoped to .fin; dark theme with the circular reveal) ── */
  (function css() {
    var s = document.createElement('style');
    s.textContent = '.fin{--f-bg:transparent;--f-card:#fff;--f-ink:var(--ink);--f-soft:var(--soft);--f-line:var(--line);--f-acc:#2b7a8c;--f-acc2:#90b94e;--f-acc3:#f0b64b;--f-bad:#c0504d;--f-chip:#eef4f6;transition:color .2s}' +
      '.fin.dark{--f-bg:#0f1d26;--f-card:#172a36;--f-ink:#e8f1f4;--f-soft:#9db4bf;--f-line:#2a4250;--f-chip:#20384a;background:var(--f-bg);color:var(--f-ink);border-radius:18px;padding:16px;margin:-6px}' +
      '.fin.dark .panel,.fin.dark .kpi,.fin.dark table.t,.fin.dark .tl-bar select,.fin.dark input,.fin.dark select,.fin.dark textarea{background:var(--f-card);color:var(--f-ink);border-color:var(--f-line)}.fin.dark h1,.fin.dark h2,.fin.dark h3,.fin.dark th,.fin.dark .kpi .v{color:var(--f-ink)}.fin.dark .muted,.fin.dark .sub{color:var(--f-soft)}.fin.dark td{border-color:var(--f-line)}' +
      '.fin .pagehead{align-items:flex-start}.fin-head-r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.fin-fy{background:var(--f-chip);border-radius:99px;padding:5px 12px;font-size:.82rem;font-weight:700}' +
      '.fin-theme{width:38px;height:38px;border-radius:50%;border:1px solid var(--f-line);background:var(--f-card);cursor:pointer;display:grid;place-items:center;color:var(--f-ink)}.fin-theme svg{width:18px;height:18px}.fin.dark .u-tabs{background:#20384a}.fin.dark .u-tabs button{color:var(--f-soft)}.fin.dark .u-tabs button.on{background:var(--f-card);color:var(--f-ink)}.fin.dark .btn.o{background:transparent;color:var(--f-ink);border-color:var(--f-line)}.fin.dark .fin-note{background:#1d3442;border-color:#2a4250;color:var(--f-ink)}.fin.dark .fin-note.warn{background:#3a3020;border-color:#5a4a28}.fin.dark .fin-chip.ok{background:#1f4a3c;color:#9be0c4}.fin.dark .fin-chip.warn{background:#4a3a1a;color:#f5cf86}.fin.dark .fin-chip.bad{background:#4a2224;color:#f2a8a8}.fin.dark table.t tbody tr:nth-child(even) td{background:#1b3140}.fin.dark table.t tbody tr:hover td{background:#22404f}.fin.dark table.t td{color:var(--f-ink)}' +
      '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}' +
      '.fin-tabs{flex-wrap:wrap;margin-bottom:16px}.fin-sub{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}.fin-sub button{border:1px solid var(--f-line);background:var(--f-card);color:var(--f-ink);border-radius:99px;padding:6px 12px;font:inherit;font-size:.85rem;cursor:pointer}.fin-sub button.on{background:var(--f-acc);border-color:var(--f-acc);color:#fff}' +
      '.fin-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:14px;margin-bottom:16px}' +
      '.fin-card{position:relative;border-radius:18px;padding:16px 16px 12px;color:#fff;overflow:hidden;cursor:pointer;box-shadow:0 10px 24px rgba(23,69,94,.18);transition:transform .2s,box-shadow .2s;animation:finUp .5s both}' +
      '.fin-card:hover{transform:translateY(-3px);box-shadow:0 16px 30px rgba(23,69,94,.26)}.fin-card .n{font-size:.78rem;opacity:.85;text-transform:uppercase;letter-spacing:.06em;font-weight:700}.fin-card .v{font-size:1.55rem;font-weight:800;margin:6px 0 2px;font-variant-numeric:tabular-nums}.fin-card .c{font-size:.75rem;opacity:.85}' +
      '.fin-card svg{position:absolute;right:0;bottom:0;width:60%;height:46px;opacity:.55}.fin-card:after{content:"";position:absolute;right:-30px;top:-30px;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.12)}' +
      '.fin-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:16px}.fin-kpi{background:var(--f-card);border:1px solid var(--f-line);border-radius:14px;padding:12px 14px;animation:finUp .5s both}.fin-kpi b{display:block;font-size:1.3rem;font-variant-numeric:tabular-nums}.fin-kpi span{font-size:.76rem;color:var(--f-soft);text-transform:uppercase;letter-spacing:.04em;font-weight:700}.fin-kpi i{display:block;font-style:normal;font-size:.76rem;color:var(--f-soft);margin-top:3px}.fin-kpi.ok b{color:var(--ok)}.fin-kpi.bad b{color:var(--bad)}.fin-kpi.warn b{color:var(--warn)}' +
      '.fin-2{display:grid;grid-template-columns:1.6fr 1fr;gap:16px}.fin-2e{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:1000px){.fin-2,.fin-2e{grid-template-columns:1fr}}.fin-2>.panel,.fin-2e>.panel{min-width:0}' +
      '.fin-ch{width:100%;height:auto;display:block;overflow:visible}.fin-ch text{font-size:10px;fill:var(--f-soft)}.fin-ch .g{stroke:var(--f-line);stroke-width:1}.fin-ch .b{transform-box:fill-box;transform-origin:bottom;animation:finGrow .7s cubic-bezier(.2,.8,.2,1) both;cursor:pointer;transition:opacity .2s}.fin-ch .b:hover{opacity:.75}' +
      '.fin-ch .ln{fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:2000;stroke-dashoffset:2000;animation:finDraw 1.2s ease forwards}.fin-ch .dot{cursor:pointer}.fin-ch .hit{fill:transparent;cursor:pointer}.fin-ch .hit:hover{fill:rgba(43,122,140,.07)}' +
      '.fin-ch .arc{fill:none;cursor:pointer;transition:stroke-width .2s;animation:finArc 1s ease both}.fin-ch .arc:hover{stroke-width:30}' +
      '.fin-leg{display:flex;gap:12px;flex-wrap:wrap;margin:4px 0 8px;font-size:.82rem}.fin-leg button{border:0;background:none;color:var(--f-ink);font:inherit;cursor:pointer;display:flex;gap:6px;align-items:center;padding:2px 4px;border-radius:6px}.fin-leg button.off{opacity:.4;text-decoration:line-through}.fin-leg i{width:12px;height:12px;border-radius:3px;display:inline-block}' +
      '.fin-tip{position:fixed;z-index:9999;pointer-events:none;background:#17455e;color:#fff;font-size:.8rem;padding:7px 11px;border-radius:9px;box-shadow:0 6px 18px rgba(0,0,0,.25);display:none;max-width:280px;line-height:1.4}' +
      '.fin-hb{display:grid;grid-template-columns:120px 1fr 90px;gap:8px;align-items:center;margin:7px 0;font-size:.86rem;cursor:pointer}.fin-hb>div{height:12px;background:var(--f-chip);border-radius:6px;overflow:hidden}.fin-hb>div>i{display:block;height:100%;border-radius:6px;background:var(--f-acc);animation:finW .9s cubic-bezier(.2,.8,.2,1) both;transform-origin:left}.fin-hb b{text-align:right;font-variant-numeric:tabular-nums}' +
      '.fin-gauge{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}.fin-g .av{stroke-dasharray:200;stroke-dashoffset:200;animation:finDraw 1.2s ease forwards}.fin-g{background:var(--f-card);border:1px solid var(--f-line);border-radius:14px;padding:12px;text-align:center}.fin-g svg{width:130px;height:76px}.fin-g b{display:block;font-size:1.15rem;margin-top:-6px}.fin-g span{font-size:.78rem;color:var(--f-soft)}.fin-g small{display:block;font-size:.72rem;color:var(--f-soft);margin-top:4px}' +
      '.fin-chip{display:inline-block;border-radius:99px;padding:2px 9px;font-size:.74rem;font-weight:700;background:var(--f-chip);white-space:nowrap}.fin-chip.ok{background:#e3f4ec;color:#1d6e5b}.fin-chip.warn{background:#fdf1dc;color:#9a6400}.fin-chip.bad{background:#fbe5e5;color:#a33b3b}.fin-chip.mut{background:#eceff1;color:#62737c}.fin-chip.blue{background:#e4eefb;color:#2f5ea8}' +
      '.fin-acts{display:flex;gap:4px;flex-wrap:wrap}.fin-acts button{border:1px solid var(--f-line);background:var(--f-card);color:var(--f-ink);border-radius:8px;padding:3px 8px;font:inherit;font-size:.76rem;cursor:pointer;white-space:nowrap}.fin-acts button:hover{border-color:var(--f-acc);color:var(--f-acc)}' +
      '.fin-dlg{position:fixed;inset:0;background:rgba(12,32,46,.5);z-index:500;display:grid;place-items:center;padding:14px;animation:finFade .2s}.fin-dlg-in{background:#fff;color:#17455e;border-radius:18px;padding:20px;width:min(940px,100%);max-height:92vh;overflow:auto;animation:finUp .25s}.fin-dlg-in h2{display:flex;gap:8px;align-items:center;margin:0 0 12px}' +
      '.fin-dlg *{box-sizing:border-box}.fin-f{display:grid;gap:10px}.fin-f label{display:grid;gap:4px;font-size:.8rem;font-weight:700;min-width:0}.fin-f input,.fin-f select,.fin-f textarea,.fin-in{font:inherit;font-weight:400;padding:7px 9px;border:1px solid var(--line);border-radius:9px;width:100%;min-width:0;background:#fff;color:inherit}.fin-f small{font-weight:400;color:var(--soft)}.fin-f input[type=checkbox],.fin-f input[type=radio]{width:auto;flex:none;padding:0}.fin p{overflow-wrap:anywhere}' +
      '.fin-r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fin-r3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.fin-r4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}@media(max-width:700px){.fin-r2,.fin-r3,.fin-r4{grid-template-columns:1fr}}' +
      '.fin-lines{width:100%;border-collapse:collapse}.fin-lines td,.fin-lines th{padding:4px;font-size:.84rem;text-align:left}.fin-lines .n{text-align:right;font-variant-numeric:tabular-nums}.fin-lines input,.fin-lines select{padding:6px 7px}.fin-lines .q{width:70px}.fin-lines .u{width:95px}.fin-lines .vt{width:110px}' +
      '.fin-tot{margin-left:auto;width:min(340px,100%);border-collapse:collapse;margin-top:8px}.fin-tot td{padding:4px 6px;font-size:.88rem}.fin-tot .n{text-align:right;font-variant-numeric:tabular-nums}.fin-tot tr.g td{font-weight:800;font-size:1rem;border-top:2px solid #17455e}' +
      '.fin-note{display:flex;gap:10px;align-items:flex-start;background:#eef6f8;border:1px solid #cfe3ea;border-radius:12px;padding:11px 13px;margin:0 0 14px;font-size:.88rem;color:#17455e}.fin-note.warn{background:#fdf5e6;border-color:#f0d9a8}.fin-note.bad{background:#fbecec;border-color:#efc6c6}.fin-note svg{flex:none;margin-top:2px}' +
      '.fin-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.fin-bar .sp{flex:1}.fin-t{width:100%;border-collapse:collapse}.fin-t td,.fin-t th{padding:6px 8px;border-bottom:1px solid var(--f-line);text-align:left;font-size:.86rem}.fin-t .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.fin-t tr.h td{font-weight:800;background:var(--f-chip)}.fin-t tr.tot td{font-weight:800;border-top:2px solid var(--f-ink)}.fin-t tr.ind td:first-child{padding-left:22px}' +
      '.fin-pv{border:1px solid var(--line);border-radius:12px;width:100%;height:420px;background:#fff}.fin-steps{counter-reset:s;list-style:none;padding:0;margin:0}.fin-steps li{counter-increment:s;padding:6px 0 6px 34px;position:relative;font-size:.88rem}.fin-steps li:before{content:counter(s);position:absolute;left:0;top:4px;width:24px;height:24px;border-radius:50%;background:var(--f-acc);color:#fff;display:grid;place-items:center;font-size:.75rem;font-weight:800}' +
      '.fin-ok{color:var(--ok)}.fin-bad{color:var(--bad)}.fin-wa{color:var(--warn)}.fin-mono{font-variant-numeric:tabular-nums}' +
      '@keyframes finUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes finFade{from{opacity:0}to{opacity:1}}@keyframes finGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes finDraw{to{stroke-dashoffset:0}}@keyframes finW{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes finArc{from{stroke-dasharray:0 1000}}' +
      '@media(prefers-reduced-motion:reduce){.fin *{animation:none!important;transition:none!important}.fin-ch .ln{stroke-dasharray:none;stroke-dashoffset:0}}';
    document.head.appendChild(s);
  })();

  /* ── helpers ── */
  function log(a, d, kind) { if (typeof logAct === 'function') logAct('Finance', a, d || '', kind); }
  function toast(m) { if (typeof uToast === 'function') uToast(m); }
  function rerender() { if (typeof current !== 'undefined' && current === 'finance') render(); }
  function code() { return lsGet(K_CODE); }
  function me() { try { return (currentUser() || {}).name || ''; } catch (e) { return ''; } }
  function call(fn, action, body) {
    return fetch(BASE + fn + '?action=' + action, { method: body ? 'POST' : 'GET', headers: { 'x-tt-code': code(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (d) { d.status = r.status; return d; }, function () { return { ok: false, status: r.status, error: 'HTTP ' + r.status }; }); });
  }
  function load(quiet) {
    if (!code() || F.loading) return; F.loading = true; F.err = ''; if (!quiet) rerender();
    Promise.all([call('tt-finance', 'books'), call('tt-finance', 'state'), call('tt-shopify', 'data')]).then(function (r) {
      F.loading = false;
      if (r[0].status === 401 || r[1].status === 401) { lsSet(K_CODE, ''); F.err = 'That access code is not valid.'; }
      else if (!r[0].ok) F.err = r[0].error || 'Could not load the books.';
      else { F.b = r[0]; F.st = r[1].ok ? r[1] : null; F.sh = r[2].ok ? r[2] : { orders: [], customers: [], products: [] }; custNumbers(); }
      rerender();
    }, function () { F.loading = false; F.err = 'No connection to the server.'; rerender(); });
  }
  /* run a books action, then refresh */
  function act(action, body, done, label) {
    body = Object.assign({ by: me(), created_by: me(), issued_by: me(), sent_by: me() }, body || {});
    return call('tt-finance', action, body).then(function (d) {
      if (!d.ok) { toast(d.error || 'Not saved'); alertErr(d.error); return d; }
      log(label || action.replace(/_/g, ' '), shortOf(body, d), 'action');
      if (done) done(d);
      load(true); return d;
    }, function () { toast('No connection to the server.'); return { ok: false }; });
  }
  function alertErr(e) { var x = document.getElementById('fin-err'); if (x) { x.textContent = e || 'Not saved'; x.style.display = 'block'; } }
  function shortOf(b, d) { return (d.invoice && d.invoice.number) || (d.credit_note && d.credit_note.number) || (d.receipt && d.receipt.number) || b.month || b.key || b.doc || (b.id ? '#' + b.id : '') || ''; }
  function n(v) { var x = Number(v); return isFinite(x) ? x : 0; }
  function r2(v) { return Math.round(n(v) * 100) / 100; }
  function m$(v, c) { var x = n(v); return (x < 0 ? '−' : '') + (c && c !== 'USD' ? c + ' ' : '$') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function k$(v) { var x = n(v), a = Math.abs(x); return (x < 0 ? '−' : '') + '$' + (a >= 10000 ? (a / 1000).toFixed(1) + 'k' : a.toLocaleString('en-US', { maximumFractionDigits: 0 })); }
  function pc(a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; }
  function d10(x) { return String(x || '').slice(0, 10); }
  function todayS() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function mk(x) { return String(x || '').slice(0, 7); }
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function mLabel(k) { return MN[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(0, 4); }
  function mShort(k) { return MN[Number(k.slice(5, 7)) - 1]; }
  function lastMonths(c) { var o = [], d = new Date(); for (var i = c - 1; i >= 0; i--) { var x = new Date(d.getFullYear(), d.getMonth() - i, 1); o.push(x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2)); } return o; }
  function prevMonth() { return lastMonths(2)[0]; }
  function days(a, b) { return Math.floor((Date.parse(b) - Date.parse(a)) / 864e5); }
  function q(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;'); }
  function S() { return (F.b && F.b.settings) || {}; }
  function docs() { return (F.b && F.b.docs) || []; }
  function party(d) { return ((d && d.bill_to) || {}).name || ''; }
  function bal(d) { return r2(n(d.total) - n(d.credited) - n(d.amount_paid)); }
  function docById(id) { return docs().filter(function (d) { return d.id === Number(id); })[0]; }
  function invoices() { return docs().filter(function (d) { return d.doc_type === 'invoice'; }); }
  function openInv() { return invoices().filter(function (d) { return d.status === 'issued' && bal(d) > 0.004; }); }
  /* Online-store orders count as invoices: each order not cancelled and not already invoiced (TT number) is read here as an
     invoice numbered with the order (#5793). Paid orders are settled; pending ones are open until the store marks them paid.
     They are not posted one by one: the month close books store sales in the journal. */
  var OD = { sh: null, b: null, v: [] };
  function orderDocs() {
    if (OD.sh === F.sh && OD.b === F.b) return OD.v;
    var have = {}; docs().forEach(function (d) { if (d.doc_type === 'invoice' && d.status !== 'void') { if (d.order_id) have[d.order_id] = 1; if (d.order_name) have[d.order_name] = 1; } });
    var T = S().tax || {}, rate = n(T.vat_rate) / 100, incl = T.prices_include_vat !== false, dd = n((S().rules || {}).due_days || 15);
    var v = ((F.sh && F.sh.orders) || []).filter(function (o) { var fs = String(o.financial_status || '').toUpperCase(); return o.name && !o.cancelled_at && fs !== 'VOIDED' && !have[o.id] && !have[o.name]; }).map(function (o) {
      var fs = String(o.financial_status || '').toUpperCase(), tot = r2(o.total), vat = r2(incl ? tot - tot / (1 + rate) : tot * rate / (1 + rate));
      var paid = fs === 'PAID' || fs === 'PARTIALLY_REFUNDED' || fs === 'REFUNDED', due = new Date(Date.parse(o.created_at) + dd * 864e5).toISOString().slice(0, 10);
      return { id: 'o:' + o.name, src: 'order', fs: fs, ful: o.fulfillment_status || '', number: o.name, doc_type: 'invoice', status: 'issued', issued_at: o.created_at, due_date: due, order_id: o.id, order_name: o.name,
        bill_to: { name: o.customer_name || o.ship_name || 'Online-store customer', email: o.email || '', phone: o.phone || '', address: shipAddr(o) },
        lines: (o.line_items || []).map(function (l) { return { desc: (l.title || '') + (l.variant ? ' · ' + l.variant : ''), qty: n(l.qty || 1), unit: n(l.price), vat: n(T.vat_rate), amount: r2(n(l.qty || 1) * n(l.price)) }; }),
        currency: o.currency || 'USD', vat_rate: n(T.vat_rate), vat: vat, subtotal: r2(tot - vat), total: tot, credited: 0, amount_paid: paid ? tot : 0,
        pay_status: fs === 'REFUNDED' ? 'refunded' : paid ? 'paid' : 'unpaid', paid_at: paid ? o.processed_at || o.created_at : null };
    });
    OD = { sh: F.sh, b: F.b, v: v }; return v;
  }
  function shipAddr(o) { var a = String(o.ship_address || ''), c = String(o.ship_city || ''); return c && a.toLowerCase().indexOf(c.toLowerCase()) < 0 ? [a, c].filter(Boolean).join(', ') : a; }
  function allDocs() { return docs().concat(orderDocs()); }
  function allInv() { return allDocs().filter(function (d) { return d.doc_type === 'invoice'; }); }
  function allOpen() { return allInv().filter(function (d) { return d.status === 'issued' && bal(d) > 0.004; }); }
  function viewJs(d) { return d.src === 'order' ? "finOrderView('" + q(d.number) + "')" : 'finView(' + d.id + ')'; }
  function dueOf(d) { return d.due_date || d10(d.issued_at); }
  function overdueDays(d) { return Math.max(0, days(dueOf(d), todayS())); }
  function accName(c) { var a = ((F.b && F.b.accounts) || []).filter(function (x) { return x.code === c; })[0]; return a ? a.name : c; }
  function accType(c) { var a = ((F.b && F.b.accounts) || []).filter(function (x) { return x.code === c; })[0]; return a ? a.type : ({ 1: 'equity', 2: 'asset', 3: 'asset', 4: 'liability', 5: 'asset', 6: 'expense', 7: 'income' })[String(c)[0]] || 'asset'; }
  function method(c) { return (S().methods || []).filter(function (m) { return m.code === c; })[0] || { code: c, label: c }; }
  function chip(t, c) { return '<span class="fin-chip ' + (c || '') + '">' + esc(t) + '</span>'; }
  var DT = { invoice: 'Invoice', credit_note: 'Credit note', proforma: 'Proforma' };
  function statusChip(d) {
    if (d.doc_type === 'proforma') return chip(d.status === 'open' ? 'Open' : d.status === 'converted' ? 'Converted' : d.status === 'expired' ? 'Expired' : d.status, d.status === 'open' ? 'blue' : d.status === 'converted' ? 'ok' : 'mut');
    if (d.doc_type === 'credit_note') return chip('Issued', 'mut');
    if (d.status === 'void') return chip('Void', 'mut');
    if (d.status === 'cancelled') return chip('Cancelled (credit note)', 'mut');
    var ps = d.pay_status, od = bal(d) > 0 && overdueDays(d) > 0;
    if (ps === 'paid') return chip('Paid', 'ok');
    if (ps === 'refunded') return chip('Refunded', 'mut');
    if (ps === 'partial') return chip(od ? 'Partial · overdue' : 'Partially paid', od ? 'bad' : 'warn');
    return chip(od ? 'Overdue ' + overdueDays(d) + ' d' : 'Unpaid', od ? 'bad' : 'warn');
  }

  /* ── journal maths ── */
  function jById() { var m = {}; ((F.b && F.b.journal) || []).forEach(function (j) { m[j.id] = j; }); return m; }
  function jLines(from, to) {
    var J = jById();
    return ((F.b && F.b.lines) || []).map(function (l) { var j = J[l.journal_id] || {}; return Object.assign({ date: j.date || '', jmemo: j.memo || '', number: j.number || '', source: j.source || '' }, l); })
      .filter(function (l) { return (!from || l.date >= from) && (!to || l.date <= to); });
  }
  function balances(from, to) {
    var o = {}; jLines(from, to).forEach(function (l) { o[l.account] = r2((o[l.account] || 0) + n(l.debit) - n(l.credit)); }); return o;
  }
  function sumType(B, type) { return r2(Object.keys(B).filter(function (c) { return accType(c) === type; }).reduce(function (s, c) { return s + B[c]; }, 0)); }
  function monthEnd(k) { var d = new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)), 0); return k + '-' + ('0' + d.getDate()).slice(-2); }
  function fyRange() { var fy = (F.b && F.b.fy) || {}; return { from: fy.start || (new Date().getFullYear() + '-01-01'), to: fy.end || todayS(), label: fy.label || String(new Date().getFullYear()) }; }
  function monthPL(k) {
    var B = balances(k + '-01', monthEnd(k)), inc = -sumType(B, 'income'), exp = sumType(B, 'expense');
    return { k: k, inc: r2(inc), exp: r2(exp), net: r2(inc - exp), vatOut: r2(-(B['4427'] || 0)), vatIn: r2(B['4426'] || 0), labour: r2((B['6410'] || 0) + (B['6450'] || 0)), food: r2(B['6010'] || 0) };
  }

  /* ── tooltip + charts ── */
  var TIP;
  function tipInit() {
    if (TIP) return; TIP = document.createElement('div'); TIP.className = 'fin-tip'; document.body.appendChild(TIP);
    document.addEventListener('mousemove', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-ftip]') : null;
      if (!t) { TIP.style.display = 'none'; return; }
      TIP.innerHTML = t.getAttribute('data-ftip'); TIP.style.display = 'block';
      TIP.style.left = Math.min(e.clientX + 14, window.innerWidth - TIP.offsetWidth - 8) + 'px'; TIP.style.top = Math.max(4, e.clientY - TIP.offsetHeight - 12) + 'px';
    });
  }
  function nice(max) { if (max <= 0) return 1; var st = Math.pow(10, Math.floor(Math.log10(max))), v = Math.ceil(max / st) * st; if (v / st > 6) { st *= 2; v = Math.ceil(max / st) * st; } return v; }
  function legend(id, series) {
    return '<div class="fin-leg">' + series.map(function (s) { var off = F.hide[id + ':' + s.k]; return '<button class="' + (off ? 'off' : '') + '" onclick="finToggle(\'' + id + ':' + s.k + '\')" title="Show / hide"><i style="background:' + s.c + '"></i>' + esc(s.l) + '</button>'; }).join('') + '</div>';
  }
  /* grouped bars + optional line; points [{k,label,v:{key:val}}], series [{k,l,c,type:'bar'|'line'}] */
  function combo(id, points, series, o) {
    tipInit(); o = o || {};
    var on = series.filter(function (s) { return !F.hide[id + ':' + s.k]; }), bars = on.filter(function (s) { return s.type !== 'line'; }), lines = on.filter(function (s) { return s.type === 'line'; });
    var W = 680, H = o.h || 240, L = 52, B = 24, T = 10, ih = H - B - T, cnt = points.length || 1, bw = (W - L) / cnt;
    var vals = []; points.forEach(function (p) { on.forEach(function (s) { vals.push(n(p.v[s.k])); }); });
    var mx = nice(Math.max.apply(null, vals.concat([0]))), mn = Math.min.apply(null, vals.concat([0])); mn = mn < 0 ? -nice(-mn) : 0;
    var span = mx - mn || 1, y = function (v) { return T + ih - (v - mn) / span * ih; };
    var g = '';
    for (var i = 0; i <= 4; i++) { var v = mn + span * i / 4, yy = y(v); g += '<line x1="' + L + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" class="g"/><text x="' + (L - 6) + '" y="' + (yy + 3) + '" text-anchor="end">' + k$(v) + '</text>'; }
    if (mn < 0) g += '<line x1="' + L + '" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="var(--f-soft)" stroke-width="1.2"/>';
    var body = '', gap = Math.max(3, bw * .22), inner = bw - gap, each = bars.length ? inner / bars.length : 0;
    points.forEach(function (p, i) {
      var tip = '<b>' + esc(p.label) + '</b><br>' + on.map(function (s) { return '<span style="color:' + s.c + '">●</span> ' + esc(s.l) + ': ' + m$(p.v[s.k]); }).join('<br>') + (o.click ? '<br><i>Click for the detail</i>' : '');
      body += '<rect class="hit" x="' + (L + i * bw) + '" y="' + T + '" width="' + bw + '" height="' + ih + '" data-ftip="' + esc(tip) + '"' + (o.click ? ' onclick="' + o.click(p) + '"' : '') + '/>';
      bars.forEach(function (s, j) {
        var v = n(p.v[s.k]), y0 = y(Math.max(0, v)), h = Math.abs(y(v) - y(0)); if (h < .5) return;
        body += '<rect class="b" style="animation-delay:' + (i * 30) + 'ms" x="' + (L + i * bw + gap / 2 + j * each) + '" y="' + y0 + '" width="' + Math.max(1, each - 2) + '" height="' + h + '" rx="3" fill="' + s.c + '" data-ftip="' + esc(tip) + '"' + (o.click ? ' onclick="' + o.click(p) + '"' : '') + '/>';
      });
      if (i % Math.ceil(cnt / 12) === 0) body += '<text x="' + (L + i * bw + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(p.short || p.label) + '</text>';
    });
    lines.forEach(function (s) {
      var pts = points.map(function (p, i) { return [L + i * bw + bw / 2, y(n(p.v[s.k]))]; });
      body += '<path class="ln" stroke="' + s.c + '" d="M' + pts.map(function (x) { return x[0].toFixed(1) + ',' + x[1].toFixed(1); }).join('L') + '"/>';
      pts.forEach(function (x, i) { body += '<circle class="dot" cx="' + x[0] + '" cy="' + x[1] + '" r="3.5" fill="' + s.c + '" stroke="#fff" stroke-width="1.5" data-ftip="' + esc(points[i].label + ' · ' + s.l + ': ' + m$(points[i].v[s.k])) + '"/>'; });
    });
    return legend(id, series) + '<svg class="fin-ch" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title || 'chart') + '">' + g + body + '</svg>';
  }
  function donut(parts, o) {
    tipInit(); o = o || {};
    var tot = parts.reduce(function (s, p) { return s + Math.max(0, p.v); }, 0), R = 70, C = 2 * Math.PI * R, off = 0, body = '';
    parts.forEach(function (p, i) {
      if (p.v <= 0) return; var len = p.v / tot * C;
      body += '<circle class="arc" style="animation-delay:' + i * 90 + 'ms" r="' + R + '" cx="100" cy="100" stroke="' + p.c + '" stroke-width="24" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 100 100)" data-ftip="' + esc('<b>' + p.l + '</b><br>' + m$(p.v) + ' · ' + pc(p.v, tot) + '%' + (p.cnt != null ? ' · ' + p.cnt + ' invoice(s)' : '') + (p.click ? '<br><i>Click to open</i>' : '')) + '"' + (p.click ? ' onclick="' + p.click + '"' : '') + '/>';
      off += len;
    });
    if (!tot) body = '<circle r="' + R + '" cx="100" cy="100" fill="none" stroke="var(--f-line)" stroke-width="24"/>';
    return '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><svg class="fin-ch" viewBox="0 0 200 200" style="width:190px">' + body + '<text x="100" y="96" text-anchor="middle" style="font-size:20px;font-weight:800;fill:var(--f-ink)">' + k$(tot) + '</text><text x="100" y="116" text-anchor="middle">' + esc(o.center || 'total') + '</text></svg>' +
      '<div style="flex:1;min-width:160px">' + parts.map(function (p) { return '<div class="fin-hb" style="grid-template-columns:14px 1fr auto"' + (p.click ? ' onclick="' + p.click + '"' : '') + '><i style="width:12px;height:12px;border-radius:3px;background:' + p.c + '"></i><span>' + esc(p.l) + (p.cnt != null ? ' <span class="muted">(' + p.cnt + ')</span>' : '') + '</span><b>' + m$(p.v) + '</b></div>'; }).join('') + '</div></div>';
  }
  function hbars(rows, color) {
    var mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([0])) || 1;
    return rows.map(function (r, i) { return '<div class="fin-hb"' + (r.click ? ' onclick="' + r.click + '"' : '') + ' data-ftip="' + esc(r.tip || (r.l + ': ' + m$(r.v))) + '"><span>' + esc(r.l) + '</span><div><i style="width:' + (r.v / mx * 100) + '%;background:' + (r.c || color || 'var(--f-acc)') + ';animation-delay:' + i * 60 + 'ms"></i></div><b>' + (r.fmt || m$)(r.v) + '</b></div>'; }).join('') || '<p class="muted">Nothing yet.</p>';
  }
  function spark(vals) {
    var mx = Math.max.apply(null, vals.concat([1])), mn = Math.min.apply(null, vals.concat([0])), sp = mx - mn || 1;
    var pts = vals.map(function (v, i) { return (i / Math.max(1, vals.length - 1) * 100).toFixed(1) + ',' + (44 - (v - mn) / sp * 38).toFixed(1); });
    return '<svg viewBox="0 0 100 46" preserveAspectRatio="none"><polyline points="' + pts.join(' ') + '" fill="none" stroke="#fff" stroke-width="2"/><polygon points="0,46 ' + pts.join(' ') + ' 100,46" fill="rgba(255,255,255,.18)"/></svg>';
  }
  function gauge(val, max, label, sub, good) {
    var p = Math.max(0, Math.min(1, val / (max || 1))), a = Math.PI * (1 - p), x = 65 + 52 * Math.cos(a), y = 68 - 52 * Math.sin(a);
    var col = good == null ? 'var(--f-acc)' : good ? 'var(--ok)' : 'var(--bad)';
    return '<div class="fin-g"><svg viewBox="0 0 130 76"><path d="M13,68 A52,52 0 0 1 117,68" fill="none" stroke="var(--f-chip)" stroke-width="11" stroke-linecap="round"/>' +
      (p > 0 ? '<path d="M13,68 A52,52 0 0 1 ' + x.toFixed(1) + ',' + y.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="11" stroke-linecap="round" class="av"/>' : '') + '</svg><b>' + label + '</b><span>' + sub + '</span></div>';
  }
  function panel(title, inner, sub, extra) { return '<div class="panel" style="margin-bottom:16px">' + (extra ? '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">' + title + '</h3>' + extra + '</div>' : '<h3>' + title + '</h3>') + (sub ? '<p class="muted" style="margin:2px 0 10px;font-size:.84rem">' + sub + '</p>' : '') + inner + '</div>'; }
  function kp(v, l, cls, sub, click) { return '<div class="fin-kpi ' + (cls || '') + '"' + (click ? ' style="cursor:pointer" onclick="' + click + '"' : '') + '><span>' + esc(l) + '</span><b>' + v + '</b>' + (sub ? '<i>' + sub + '</i>' : '') + '</div>'; }
  function note(html, cls) { return '<div class="fin-note ' + (cls || '') + '">' + ic(cls === 'bad' || cls === 'warn' ? 'alert' : 'info') + '<div>' + html + '</div></div>'; }
  function table(head, rows, foot) {
    return '<div class="tbl-scroll"><table class="fin-t"><thead><tr>' + head.map(function (h) { return '<th' + (h.n ? ' class="n"' : '') + '>' + h.l + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { var cls = r.cls ? ' class="' + r.cls + '"' : ''; var cells = r.c || r; return '<tr' + cls + '>' + cells.map(function (c, i) { return '<td' + (head[i] && head[i].n ? ' class="n"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>' +
      (foot ? '<tfoot><tr class="tot">' + foot.map(function (c, i) { return '<td' + (head[i] && head[i].n ? ' class="n"' : '') + '>' + c + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>';
  }

  /* ── dialogs ── */
  function dlg(title, inner, wide) {
    closeDlg();
    document.body.insertAdjacentHTML('beforeend', '<div class="fin-dlg" id="fin-dlg" onclick="if(event.target===this)finClose()"><div class="fin-dlg-in"' + (wide ? ' style="width:min(1100px,100%)"' : '') + '><h2>' + title + '</h2><div class="fin-note bad" id="fin-err" style="display:none"></div>' + inner + '</div></div>');
  }
  function closeDlg() { var d = document.getElementById('fin-dlg'); if (d) d.remove(); }
  window.finClose = closeDlg;
  function val(id) { var e = document.getElementById(id); return e ? (e.type === 'checkbox' ? e.checked : e.value) : ''; }
  function busy(btn, on) { if (btn) { btn.disabled = on; if (on) btn.dataset.t = btn.innerHTML, btn.innerHTML = 'Working…'; else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; } }

  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>', SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  /* ── theme toggle: circular reveal from the button (View Transitions), Finance page only ── */
  window.finTheme = function (ev) {
    var next = F.theme === 'dark' ? 'light' : 'dark';
    var apply = function () { F.theme = next; lsSet(K_THEME, next); var r = document.querySelector('.fin'); if (r) r.classList.toggle('dark', next === 'dark'); var b = document.querySelector('.fin-theme'); if (b) b.innerHTML = next === 'dark' ? SUN : MOON; };
    log('theme', next, 'click');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { apply(); return; }
    var x = ev ? ev.clientX : innerWidth - 40, y = ev ? ev.clientY : 40, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var t = document.startViewTransition(apply);
    t.ready.then(function () {
      document.documentElement.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 550, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' });
    });
  };
  window.finToggle = function (k) { F.hide[k] = !F.hide[k]; log('chart series', k + (F.hide[k] ? ' hidden' : ' shown'), 'click'); rerender(); };
  window.finTab = function (t, sub) { F.tab = t; lsSet(K_TAB, t); if (sub) { F.sub = sub; lsSet(K_SUB, sub); } log('tab', t + (sub ? ' · ' + sub : ''), 'page'); rerender(); };
  window.finSub = function (s) { F.sub = s; lsSet(K_SUB, s); log('accounting view', s, 'page'); rerender(); };
  window.finCode = function () { var v = ((document.getElementById('fin-code') || {}).value || '').trim().toUpperCase(); if (!v) return; lsSet(K_CODE, v); log('access code entered', '', 'action'); load(); };
  window.finReload = function () { log('reload', '', 'click'); load(); };
  window.finDrillMonth = function (k) { F.jMonth = k; F.tab = 'accounting'; F.sub = 'journal'; lsSet(K_TAB, 'accounting'); lsSet(K_SUB, 'journal'); log('drill month', k, 'click'); rerender(); };
  window.finDrillBucket = function (b) { F.bucket = b; F.tab = 'collections'; lsSet(K_TAB, 'collections'); log('drill aging', b, 'click'); rerender(); };
  window.finDrillAcc = function (c) { F.ledger = c; F.tab = 'accounting'; F.sub = 'ledger'; lsSet(K_TAB, 'accounting'); lsSet(K_SUB, 'ledger'); log('drill account', c, 'click'); rerender(); };
  window.finSet = function (k, v) { F[k] = v; log('view', k + ' = ' + v, 'click'); rerender(); };

  /* ═════ OVERVIEW ═════ */
  var CARD_GRAD = ['linear-gradient(135deg,#17455e,#2b7a8c)', 'linear-gradient(135deg,#2e8770,#90b94e)', 'linear-gradient(135deg,#b5531f,#f0b64b)', 'linear-gradient(135deg,#3a5ba8,#6f8fd8)', 'linear-gradient(135deg,#7a4aa8,#b07ad8)', 'linear-gradient(135deg,#a33b3b,#d9735f)'];
  function overview() {
    var all = balances(), fy = fyRange(), BF = balances(fy.from, fy.to), months = lastMonths(12);
    var series = months.map(monthPL);
    var cash = function (codes) { return r2(codes.reduce(function (s, c) { return s + (all[c] || 0); }, 0)); };
    var hist = function (codes) { var run = 0, J = jLines(), per = {}; J.forEach(function (l) { if (codes.indexOf(l.account) >= 0) per[mk(l.date)] = (per[mk(l.date)] || 0) + n(l.debit) - n(l.credit); }); return months.map(function (k) { Object.keys(per).forEach(function (m) { if (m <= k && !per['_' + m]) { run += per[m]; per['_' + m] = 1; } }); return run; }); };
    var cards = [
      { n: 'Bank', c: ['5120'], d: 'Bank account 5120' }, { n: 'Cash', c: ['5300'], d: 'Cash box 5300' }, { n: 'Whish / OMT', c: ['5140'], d: 'Wallets 5140' },
      { n: 'Card & online', c: ['5121', '5122', '5123'], d: 'Card machine, MontyPay, Shopify' }, { n: 'Customers owe', c: ['4110'], d: openInv().length + ' open invoice(s)' }, { n: 'VAT to pay', c: ['4427', '4426'], d: 'Collected − paid', neg: true }
    ].map(function (x, i) { var v = cash(x.c); if (x.neg) v = -v; return '<div class="fin-card" style="background:' + CARD_GRAD[i] + ';animation-delay:' + i * 60 + 'ms" onclick="finDrillAcc(\'' + x.c[0] + '\')" title="Open the ledger"><div class="n">' + esc(x.n) + '</div><div class="v">' + m$(v) + '</div><div class="c">' + esc(x.d) + '</div>' + spark(hist(x.c).map(function (h) { return x.neg ? -h : h; })) + '</div>'; }).join('');
    var inc = -sumType(BF, 'income'), exp = sumType(BF, 'expense'), net = inc - exp;
    var open = allOpen(), ar = open.reduce(function (s, d) { return s + bal(d); }, 0), od = open.filter(function (d) { return overdueDays(d) > 0; }), odT = od.reduce(function (s, d) { return s + bal(d); }, 0);
    var inv90 = allInv().filter(function (d) { return d.status !== 'void' && days(d10(d.issued_at), todayS()) <= 90; }).reduce(function (s, d) { return s + n(d.total); }, 0);
    var dso = inv90 ? Math.round(ar / (inv90 / 90)) : 0;
    var kpis = kp(m$(inc), 'Revenue · FY ' + esc(fy.label), '', 'Income accounts (7…)') + kp(m$(exp), 'Expenses · FY ' + esc(fy.label), '', 'Expense accounts (6…)') +
      kp(m$(net), 'Net profit', net >= 0 ? 'ok' : 'bad', 'Margin ' + pc(net, inc) + '%') + kp(m$(ar), 'Receivables', '', open.length + ' open', "finTab('collections')") +
      kp(m$(odT), 'Overdue', odT > 0 ? 'bad' : 'ok', od.length + ' invoice(s)', "finTab('collections')") + kp(dso + ' days', 'DSO', dso > 45 ? 'warn' : '', 'Days sales outstanding (90 d)');
    var trend = combo('pl', series.map(function (s) { return { k: s.k, label: mLabel(s.k), short: mShort(s.k), v: { inc: s.inc, exp: s.exp, net: s.net } }; }),
      [{ k: 'inc', l: 'Revenue', c: '#2b7a8c' }, { k: 'exp', l: 'Expenses', c: '#f0b64b' }, { k: 'net', l: 'Profit', c: '#90b94e', type: 'line' }],
      { title: 'Revenue, expenses and profit by month', click: function (p) { return "finDrillMonth('" + p.k + "')"; } });
    var B = [['current', 'Not due yet', '#2b7a8c', 0, 0], ['1-30', '1–30 days', '#f0b64b', 1, 30], ['31-60', '31–60 days', '#e08a3c', 31, 60], ['61-90', '61–90 days', '#d0603a', 61, 90], ['90+', 'Over 90 days', '#a33b3b', 91, 1e9]];
    var aging = donut(B.map(function (b) { var xs = open.filter(function (d) { var o = overdueDays(d); return b[0] === 'current' ? o === 0 : o >= b[3] && o <= b[4]; }); return { l: b[1], c: b[2], v: xs.reduce(function (s, d) { return s + bal(d); }, 0), cnt: xs.length, click: "finDrillBucket('" + b[0] + "')" }; }), { center: 'open' });
    var since = lastMonths(3)[0] + '-01', byM = {};
    ((F.b && F.b.receipts) || []).forEach(function (r) { if (r.status !== 'posted' || r.date < since) return; byM[r.method] = (byM[r.method] || 0) + (r.kind === 'refund' ? -1 : 1) * n(r.amount); });
    var cols = ['#2b7a8c', '#90b94e', '#f0b64b', '#3a5ba8', '#7a4aa8', '#b5531f', '#1d6e5b', '#64808e'];
    var cashIn = hbars(Object.keys(byM).sort(function (a, b) { return byM[b] - byM[a]; }).map(function (k, i) { return { l: method(k).label || k, v: r2(byM[k]), c: cols[i % cols.length], click: "finTab('payments')" }; }));
    var vat = combo('vat', series.slice(-6).map(function (s) { return { k: s.k, label: mLabel(s.k), short: mShort(s.k), v: { out: s.vatOut, inn: s.vatIn, due: r2(s.vatOut - s.vatIn) } }; }),
      [{ k: 'out', l: 'VAT collected', c: '#2b7a8c' }, { k: 'inn', l: 'VAT paid on purchases', c: '#90b94e' }, { k: 'due', l: 'VAT due', c: '#a33b3b', type: 'line' }], { h: 200, title: 'VAT by month', click: function (p) { return "finDrillMonth('" + p.k + "')"; } });
    var warn = '';
    if (F.b && F.b.ready === false) warn += note('The books tables are not on the database yet. Run <code>supabase/schema11_books.sql</code> in Supabase (SQL editor), then reload.', 'bad');
    if (!S().company || !S().company.vat_no) warn += note('Your VAT / MOF number is empty, so documents print without it. <a href="#" onclick="finTab(\'settings\');return false">Finance → Settings → Company</a>.', 'warn');
    var lock = (S().fiscal || {}).lock_before; var lm = prevMonth();
    var closed = ((F.b && F.b.journal) || []).some(function (j) { return j.source_key === 'close:' + lm + ':shopify_sales'; });
    if (!closed) warn += note('<b>' + mLabel(lm) + '</b> is not closed yet: post the online-store sales, cost of food, purchases and costs in <a href="#" onclick="finTab(\'accounting\',\'close\');return false">Accounting → Month close</a>' + (lock ? '' : ', then lock the month') + '.', '');
    return warn + '<div class="fin-cards">' + cards + '</div><div class="fin-kpis">' + kpis + '</div>' +
      '<div class="fin-2">' + panel(ic('bars') + ' Revenue, expenses & profit', trend, 'Last 12 months from the journal. Click a month to open its entries; click the legend to hide a series.') +
      panel(ic('alarm') + ' Receivables aging', aging, 'Open invoices by days past due. Click a slice to collect.') + '</div>' +
      '<div class="fin-2e">' + panel(ic('wallet') + ' Money in by method · 3 months', '<div style="margin-top:6px">' + cashIn + '</div>', 'Receipts minus refunds.') + panel(ic('receipt') + ' VAT', vat, 'Collected on sales vs paid on purchases (accounts 4427 / 4426).') + '</div>';
  }

  /* ═════ INVOICES (invoices, credit notes, proformas) ═════ */
  F.allActs = function (d) {
      var b = [];
      b.push('<button onclick="event.stopPropagation();finPrint(' + d.id + ')">Print</button>');
      if (d.doc_type === 'invoice' && d.status === 'issued') {
        if (bal(d) > 0) b.push('<button onclick="event.stopPropagation();finReceipt(' + d.id + ')">Payment</button>', '<button onclick="event.stopPropagation();finPayLink(' + d.id + ')">Pay link</button>');
        b.push('<button onclick="event.stopPropagation();finCredit(' + d.id + ')">Credit note</button>');
        if (!n(d.credited)) b.push('<button onclick="event.stopPropagation();finCorrect(' + d.id + ')">Correct</button>');
      }
      if (d.doc_type === 'proforma' && d.status === 'open') b.push('<button onclick="event.stopPropagation();finConvert(' + d.id + ')">Convert to invoice</button>', '<button onclick="event.stopPropagation();finPfExpire(' + d.id + ')">Expire</button>');
      if (d.status !== 'void') b.push('<button onclick="event.stopPropagation();finEmailDoc(' + d.id + ')">Email</button>');
      return b.join('');
    };
  function docsTab() {
    var rows = allDocs(), req = ((F.b && F.b.requests) || []).filter(function (r) { return r.status === 'new'; });
    var acts = function (d) {
      var b = [];
      if (d.src === 'order') return '<div class="fin-acts" style="flex-wrap:nowrap"><button onclick="event.stopPropagation();finOrderPrint(\'' + q(d.number) + '\')">Print</button><button onclick="event.stopPropagation();finOrderGo(\'' + q(d.order_id) + '\')" title="Issue a tax invoice with a TT number">Tax invoice</button></div>';
      if (d.doc_type === 'invoice' && d.status === 'issued' && bal(d) > 0) b.push('<button onclick="event.stopPropagation();finReceipt(' + d.id + ')">Payment</button>');
      if (d.doc_type === 'proforma' && d.status === 'open') b.push('<button onclick="event.stopPropagation();finConvert(' + d.id + ')">Convert</button>');
      b.push('<button onclick="event.stopPropagation();finView(' + d.id + ')" title="All actions">More…</button>');
      return '<div class="fin-acts" style="flex-wrap:nowrap">' + b.join('') + '</div>';
    };
    var types = [['invoice', 'Invoices'], ['credit_note', 'Credit notes'], ['proforma', 'Proformas']];
    var list = ttList({ id: 'fin-docs', page: 'finance', rows: rows, search: function (d) { return [d.number, party(d), d.order_name, d.reason, (d.lines || []).map(function (l) { return l.desc; }).join(' ')].join(' '); }, ph: 'Search number, customer, order, line…',
      filters: [{ k: 'type', l: 'Type', opts: types, test: function (d, v) { return d.doc_type === v; } },
        { k: 'pay', l: 'Payment', opts: [['open', 'Open (to collect)'], ['overdue', 'Overdue'], ['partial', 'Partially paid'], ['paid', 'Paid'], ['credited', 'Credited / cancelled']], test: function (d, v) { return v === 'open' ? d.doc_type === 'invoice' && d.status === 'issued' && bal(d) > 0 : v === 'overdue' ? d.doc_type === 'invoice' && d.status === 'issued' && bal(d) > 0 && overdueDays(d) > 0 : v === 'credited' ? d.status === 'cancelled' || n(d.credited) > 0 : d.pay_status === v && d.doc_type === 'invoice'; } },
        { k: 'month', l: 'Month', opts: lastMonths(12).reverse().map(function (k) { return [k, mLabel(k)]; }), test: function (d, v) { return mk(d.issued_at) === v; } },
        { k: 'src', l: 'Source', opts: [['order', 'Online-store orders'], ['shop', 'Tax invoices for an order'], ['direct', 'Direct (B2B, catering…)']], test: function (d, v) { return v === 'order' ? d.src === 'order' : v === 'shop' ? !!d.order_id && d.src !== 'order' : !d.order_id; } }],
      cols: [{ k: 'number', l: 'Number', html: function (d) { return '<b>' + esc(d.number) + '</b>' + (d.src === 'order' ? ' ' + chip('Order', 'blue') : '') + (d.related_id ? '<div class="muted" style="font-size:.75rem">' + esc((docById(d.related_id) || {}).number || '') + '</div>' : ''); }, text: function (d) { return d.number; } },
        { k: 'type', l: 'Type', html: function (d) { return esc(DT[d.doc_type] || d.doc_type); } },
        { k: 'date', l: 'Date', html: function (d) { return esc(d10(d.issued_at)); }, sort: function (d) { return d.issued_at; } },
        { k: 'cust', l: 'Customer', wrap: true, html: function (d) { return esc(party(d)) + (d.order_name ? ' <span class="muted">' + esc(d.order_name) + '</span>' : ''); }, text: party },
        { k: 'due', l: 'Due', html: function (d) { return d.doc_type === 'invoice' ? esc(d.due_date || '') : d.doc_type === 'proforma' ? '<span class="muted">valid ' + esc(d.due_date || '') + '</span>' : ''; } },
        { k: 'vat', l: 'VAT', num: true, html: function (d) { return m$(d.vat, d.currency); }, sort: function (d) { return n(d.vat); } },
        { k: 'total', l: 'Total', num: true, html: function (d) { return '<b>' + m$(d.doc_type === 'credit_note' ? -n(d.total) : d.total, d.currency) + '</b>'; }, sort: function (d) { return n(d.total); } },
        { k: 'bal', l: 'Balance', num: true, html: function (d) { return d.doc_type === 'invoice' && d.status === 'issued' ? (bal(d) > 0 ? '<b class="fin-bad">' + m$(bal(d), d.currency) + '</b>' : '<span class="fin-ok">0.00</span>') : ''; }, sort: function (d) { return d.doc_type === 'invoice' && d.status === 'issued' ? bal(d) : 0; } },
        { k: 'st', l: 'Status', html: statusChip, text: function (d) { return d.status + ' ' + (d.pay_status || ''); } },
        { k: 'acts', l: '', html: acts, csv: false, sortable: false }],
      foot: function (r) { var inv = r.filter(function (d) { return d.doc_type === 'invoice' && d.status !== 'void'; }), cn = r.filter(function (d) { return d.doc_type === 'credit_note'; }); return '<tr><th colspan="5">' + inv.length + ' invoice(s), ' + cn.length + ' credit note(s)</th><th class="num">' + m$(inv.reduce(function (s, d) { return s + n(d.vat); }, 0) - cn.reduce(function (s, d) { return s + n(d.vat); }, 0)) + '</th><th class="num">' + m$(inv.reduce(function (s, d) { return s + n(d.total); }, 0) - cn.reduce(function (s, d) { return s + n(d.total); }, 0)) + '</th><th class="num">' + m$(inv.filter(function (d) { return d.status === 'issued'; }).reduce(function (s, d) { return s + bal(d); }, 0)) + '</th><th colspan="2"></th></tr>'; },
      onRow: viewJs, empty: 'No document yet. Create the first invoice with “New invoice”.' });
    var nx = (F.b && F.b.next) || {};
    return '<div class="fin-bar"><button class="btn p s" onclick="finNew(\'invoice\')">' + ic('plus') + ' New invoice</button><button class="btn o s" onclick="finNew(\'proforma\')">' + ic('clipboard') + ' New proforma</button><button class="btn o s" onclick="finFromOrder()">' + ic('cart') + ' Invoice an online order</button>' +
      '<span class="sp"></span><span class="muted" style="font-size:.82rem">Next: <b>' + esc(nx.invoice || '') + '</b> · ' + esc(nx.credit_note || '') + ' · ' + esc(nx.proforma || '') + '</span></div>' +
      (req.length ? note('<b>' + req.length + ' invoice request(s)</b> from customers are waiting (website form). ' + req.slice(0, 3).map(function (r) { return '<a href="#" onclick="finFromRequest(' + r.id + ');return false">' + esc(r.order_name || r.order_ref || ('#' + r.id)) + ' · ' + esc(r.name || r.company || '') + '</a>'; }).join(' · '), 'warn') : '') +
      note('An issued invoice is never edited or deleted. <b>Correct</b> issues a credit note for the full invoice and opens a new invoice with all its data (payments move to the new one). <b>Credit note</b> cancels all or part of an invoice: the VAT is reversed in the books. Amount 0 invoices are blocked' + ((S().rules || {}).block_zero === false ? ' <b>(currently allowed in Settings)</b>' : '') + '.') + list;
  }
  /* document editor: new invoice / proforma, correction, partial credit note */
  function rateOpts(sel) {
    var rates = ((S().tax || {}).rates || [{ code: 'S', label: 'Standard', rate: n((S().tax || {}).vat_rate) || 11 }]), def = n((S().tax || {}).vat_rate);
    if (sel == null || sel === '') sel = def;
    return rates.map(function (r) { return '<option value="' + r.rate + '"' + (n(sel) === n(r.rate) ? ' selected' : '') + '>' + esc(r.label) + ' ' + r.rate + '%</option>'; }).join('') + (rates.some(function (r) { return n(r.rate) === n(sel); }) ? '' : '<option value="' + sel + '" selected>' + sel + '%</option>');
  }
  function lineRow(l) {
    return '<tr><td><input class="fin-in" data-f="desc" value="' + esc(l.desc || '') + '" placeholder="Description" oninput="finTotals()"></td><td><input class="fin-in q" data-f="qty" type="number" step="any" value="' + (l.qty == null ? 1 : l.qty) + '" oninput="finTotals()"></td>' +
      '<td><input class="fin-in u" data-f="unit" type="number" step="0.01" value="' + (l.unit == null ? '' : l.unit) + '" oninput="finTotals()"></td><td><select class="fin-in vt" data-f="vat" onchange="finTotals()">' + rateOpts(l.vat) + '</select></td><td class="n" data-amt>0.00</td>' +
      '<td><button class="btn o s" type="button" onclick="this.closest(\'tr\').remove();finTotals()" title="Remove line">' + ic('x') + '</button></td></tr>';
  }
  function readLines() {
    return Array.prototype.map.call(document.querySelectorAll('#fin-lines tbody tr'), function (tr) {
      var g = function (f) { var e = tr.querySelector('[data-f="' + f + '"]'); return e ? e.value : ''; };
      return { desc: g('desc').trim(), qty: n(g('qty')), unit: n(g('unit')), vat: n(g('vat')) };
    }).filter(function (l) { return l.desc && l.qty; });
  }
  function calc(lines) {
    var incl = (S().tax || {}).prices_include_vat !== false, by = {};
    lines.forEach(function (l) { var a = r2(l.qty * l.unit), net = incl ? a / (1 + l.vat / 100) : a, gr = incl ? a : a * (1 + l.vat / 100); by[l.vat] = by[l.vat] || { rate: l.vat, net: 0, vat: 0 }; by[l.vat].net += net; by[l.vat].vat += gr - net; });
    var vl = Object.keys(by).map(function (k) { return { rate: by[k].rate, net: r2(by[k].net), vat: r2(by[k].vat) }; });
    var sub = r2(vl.reduce(function (s, v) { return s + v.net; }, 0)), vat = r2(vl.reduce(function (s, v) { return s + v.vat; }, 0));
    return { vl: vl, sub: sub, vat: vat, total: r2(sub + vat) };
  }
  window.finTotals = function () {
    document.querySelectorAll('#fin-lines tbody tr').forEach(function (tr) { var q1 = n(tr.querySelector('[data-f="qty"]').value), u = n(tr.querySelector('[data-f="unit"]').value); tr.querySelector('[data-amt]').textContent = r2(q1 * u).toFixed(2); });
    var c = calc(readLines()), el = document.getElementById('fin-tot'); if (!el) return;
    var incl = (S().tax || {}).prices_include_vat !== false;
    el.innerHTML = '<tr><td>Subtotal before VAT</td><td class="n">' + m$(c.sub) + '</td></tr>' + c.vl.map(function (v) { return '<tr><td>VAT ' + v.rate + '% on ' + m$(v.net) + '</td><td class="n">' + m$(v.vat) + '</td></tr>'; }).join('') +
      '<tr class="g"><td>Total</td><td class="n">' + m$(c.total) + '</td></tr><tr><td colspan="2" class="muted" style="font-size:.75rem">Unit prices ' + (incl ? 'include' : 'exclude') + ' VAT (Settings → VAT).</td></tr>';
    var b = document.getElementById('fin-issue'), zero = c.total < 0.005 && (S().rules || {}).block_zero !== false;
    if (b) { b.disabled = zero || !readLines().length; b.title = zero ? 'Amount 0 is not allowed (Settings → Rules)' : ''; }
    var lim = document.getElementById('fin-limit'); if (lim) { var mx = n(lim.dataset.max); lim.innerHTML = c.total > mx + 0.005 ? '<b class="fin-bad">More than the ' + m$(mx) + ' left on the invoice.</b>' : 'Up to ' + m$(mx) + ' left to credit.'; if (b && c.total > mx + 0.005) b.disabled = true; }
  };
  window.finLineAdd = function () { document.querySelector('#fin-lines tbody').insertAdjacentHTML('beforeend', lineRow({ qty: 1 })); finTotals(); };
  function editor(o) {
    var bt = o.bill_to || {}, lines = (o.lines && o.lines.length ? o.lines : [{ qty: 1 }]);
    var dueLbl = o.mode === 'proforma' ? 'Valid until' : 'Due date';
    var defDue = new Date(Date.now() + 864e5 * n(o.mode === 'proforma' ? (S().rules || {}).proforma_valid_days || 15 : (S().rules || {}).due_days || 15)).toISOString().slice(0, 10);
    return '<div class="fin-f">' + (o.mode === 'credit' ? '' : '<div class="fin-r3"><label>Customer / company<input id="fb-name" value="' + esc(bt.name || '') + '" placeholder="Name on the invoice"></label><label>VAT / MOF no.<input id="fb-vat" value="' + esc(bt.vat_no || '') + '"></label><label>Phone<input id="fb-phone" value="' + esc(bt.phone || '') + '"></label></div>' +
      '<div class="fin-r3"><label>Email <small>for sending and reminders</small><input id="fb-email" type="email" value="' + esc(bt.email || '') + '"></label><label>Address<input id="fb-addr" value="' + esc(bt.address || '') + '"></label><label>' + dueLbl + '<input id="fb-due" type="date" value="' + esc(o.due_date || defDue) + '"></label></div>') +
      (o.mode === 'credit' || o.mode === 'correct' ? '<label>Reason <small>(printed on the credit note, kept in the audit trail)</small><input id="fb-reason" placeholder="' + (o.mode === 'credit' ? 'e.g. returned items, discount, wrong price' : 'e.g. wrong quantity, wrong customer details') + '"></label>' : '') +
      '<table class="fin-lines" id="fin-lines"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>VAT</th><th class="n">Amount</th><th></th></tr></thead><tbody>' + lines.map(lineRow).join('') + '</tbody></table>' +
      '<div><button class="btn o s" type="button" onclick="finLineAdd()">' + ic('plus') + ' Add line</button></div><table class="fin-tot" id="fin-tot"></table>' + (o.limit != null ? '<p class="muted" id="fin-limit" data-max="' + o.limit + '"></p>' : '') + '</div>';
  }
  function billTo() { return { name: val('fb-name').trim(), vat_no: val('fb-vat').trim(), phone: val('fb-phone').trim(), email: val('fb-email').trim(), address: val('fb-addr').trim() }; }
  window.finNew = function (type, pre) {
    pre = pre || {};
    log('new ' + type + ' opened', pre.order_name || '', 'click');
    dlg(ic(type === 'proforma' ? 'clipboard' : 'receipt') + ' New ' + (type === 'proforma' ? 'proforma' : 'invoice') + ' · ' + esc(((F.b && F.b.next) || {})[type] || ''), editor({ mode: type, bill_to: pre.bill_to, lines: pre.lines }) +
      '<p style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" id="fin-issue" onclick="finIssue(\'' + type + '\',this,' + (pre.order_id ? "'" + q(pre.order_id) + "','" + q(pre.order_name || '') + "'" : 'null,null') + ',' + (pre.request_id || 'null') + ')">' + ic('check') + ' Issue ' + (type === 'proforma' ? 'proforma' : 'invoice') + '</button></p>' +
      (type === 'invoice' ? '<p class="muted" style="font-size:.8rem">Issuing gives the next number, posts the sale in the journal (Dr 4110 customers / Cr 7010 sales / Cr 4427 VAT) and cannot be undone except by a credit note.' + (pre.order_id ? ' This invoice is for an online-store order: the sale is already in the monthly online-store posting, so no second sale is posted.' : '') + '</p>' : '<p class="muted" style="font-size:.8rem">A proforma is a quote: no VAT and no sale in the books until it is converted to an invoice.</p>'));
    finTotals();
  };
  window.finIssue = function (type, btn, orderId, orderName, reqId) {
    var bt = billTo(); if (!bt.name) { alertErr('Give the customer name.'); return; }
    var lines = readLines(); if (!lines.length) { alertErr('Add at least one line.'); return; }
    busy(btn, true);
    act('issue_doc', { doc_type: type, bill_to: bt, lines: lines, due_date: val('fb-due'), order_id: orderId || undefined, order_name: orderName || undefined, request_id: reqId || undefined }, function (d) {
      closeDlg(); toast((type === 'proforma' ? 'Proforma ' : 'Invoice ') + d.invoice.number + ' issued'); F.lastIssued = d.invoice;
    }, 'issue ' + type).then(function () { busy(btn, false); });
  };
  window.finFromOrder = function () {
    var orders = ((F.sh && F.sh.orders) || []).slice(0, 300), done = {};
    docs().forEach(function (d) { if (d.order_id && d.doc_type === 'invoice' && d.status === 'issued') done[d.order_id] = d.number; });
    log('invoice from order opened', '', 'click');
    dlg(ic('cart') + ' Invoice an online-store order', '<div class="fin-f"><label>Order<select id="fo-ord">' + orders.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.name) + ' · ' + esc(d10(o.created_at)) + ' · ' + esc(o.customer_name || o.ship_name || o.email || '') + ' · ' + m$(o.total || 0) + (done[o.id] ? ' · already ' + esc(done[o.id]) : '') + '</option>'; }).join('') + '</select></label>' +
      '<p class="muted" style="font-size:.82rem">The lines, customer and prices are copied from the order; you can change them before issuing.</p><p style="display:flex;gap:8px;justify-content:flex-end"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" onclick="finOrderGo()">Continue</button></p></div>');
  };
  window.finOrderGo = function (oid) {
    var id = oid || val('fo-ord'), o = ((F.sh && F.sh.orders) || []).filter(function (x) { return String(x.id) === String(id); })[0]; if (!o) return;
    var lines = (o.line_items || []).map(function (l) { return { desc: (l.title || l.name || '') + (l.variant ? ' · ' + l.variant : ''), qty: n(l.qty || l.quantity || 1), unit: n(l.price) }; });
    var diff = r2(n(o.total) - lines.reduce(function (s, l) { return s + l.qty * l.unit; }, 0));
    if (Math.abs(diff) > 0.004) lines.push({ desc: diff > 0 ? 'Delivery' : 'Discount', qty: 1, unit: diff });
    finNew('invoice', { order_id: String(o.id), order_name: o.name, bill_to: { name: o.customer_name || o.ship_name || '', email: o.email || '', phone: o.phone || '', address: shipAddr(o) }, lines: lines.length ? lines : [{ desc: 'Order ' + o.name, qty: 1, unit: n(o.total) }] });
  };
  window.finOrderView = function (name) {
    var d = orderDocs().filter(function (x) { return x.number === name; })[0]; if (!d) return; log('order invoice opened', name, 'click');
    var fsL = { PAID: 'Paid', PENDING: 'Payment pending', REFUNDED: 'Refunded', PARTIALLY_REFUNDED: 'Partly refunded', PARTIALLY_PAID: 'Partly paid', AUTHORIZED: 'Authorised' }[d.fs] || d.fs;
    dlg(ic('cart') + ' Invoice · order ' + esc(d.number) + ' ' + statusChip(d), '<div class="fin-r3" style="margin-bottom:10px">' + kp(m$(d.total, d.currency), 'Total', '', 'VAT ' + m$(d.vat)) + kp(m$(d.amount_paid), 'Paid', 'ok', 'Store: ' + esc(fsL)) + kp(m$(bal(d)), 'Balance', bal(d) > 0 ? 'bad' : '', d.ful ? 'Delivery: ' + esc(String(d.ful).toLowerCase().replace(/_/g, ' ')) : '') + '</div>' +
      note('This online-store order counts as an invoice. Its payment follows the store (paid online or marked paid on delivery). For a customer who needs a tax invoice with a TT number, use <b>Issue tax invoice</b>.') +
      docHtml(d, true) +
      '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px"><button class="btn o" onclick="finOrderPrint(\'' + q(d.number) + '\')">Print</button><button class="btn o" onclick="finClose();finCust(\'' + q(party(d)) + '\')">' + ic('users') + ' Customer</button><button class="btn o" onclick="finClose();finOrderGo(\'' + q(d.order_id) + '\')">' + ic('receipt') + ' Issue tax invoice</button><button class="btn p" onclick="finClose()">Close</button></div>', true);
  };
  window.finOrderPrint = function (name) { var d = orderDocs().filter(function (x) { return x.number === name; })[0]; if (!d) return; log('order invoice printed', name, 'click'); openDoc('Invoice ' + d.number, docHtml(d)); };
  window.finFromRequest = function (id) {
    var r = ((F.b && F.b.requests) || []).filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var o = ((F.sh && F.sh.orders) || []).filter(function (x) { return x.name === r.order_name || x.name === '#' + String(r.order_ref || '').replace('#', ''); })[0];
    var bt = { name: r.company || r.name || '', vat_no: r.vat_no || '', email: r.email || '', phone: r.phone || '', address: r.address || '' };
    if (o) { var lines = (o.line_items || []).map(function (l) { return { desc: (l.title || l.name || '') + (l.variant ? ' · ' + l.variant : ''), qty: n(l.qty || l.quantity || 1), unit: n(l.price) }; }); finNew('invoice', { order_id: String(o.id), order_name: o.name, bill_to: bt, lines: lines, request_id: id }); }
    else finNew('invoice', { bill_to: bt, request_id: id });
  };
  window.finCorrect = function (id) {
    var d = docById(id); if (!d) return; log('correct invoice opened', d.number, 'click');
    dlg(ic('pencil') + ' Correct ' + esc(d.number), note('This issues credit note <b>' + esc(((F.b && F.b.next) || {}).credit_note || '') + '</b> for the full ' + m$(d.total) + ' (VAT reversed) and a new invoice <b>' + esc(((F.b && F.b.next) || {}).invoice || '') + '</b> with the data below. ' + (n(d.amount_paid) ? 'The ' + m$(d.amount_paid) + ' already paid moves to the new invoice.' : '')) +
      editor({ mode: 'correct', bill_to: d.bill_to, lines: d.lines, due_date: d.due_date }) +
      '<p style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" id="fin-issue" onclick="finCorrectGo(' + id + ',this)">' + ic('check') + ' Credit and re-issue</button></p>');
    finTotals();
  };
  window.finCorrectGo = function (id, btn) {
    var reason = val('fb-reason').trim(); if (!reason) { alertErr('Give the reason for the correction.'); return; }
    busy(btn, true);
    act('correct_invoice', { invoice_id: id, reason: reason, bill_to: billTo(), lines: readLines(), due_date: val('fb-due') }, function (d) { closeDlg(); toast('Credit note ' + d.credit_note.number + ' and new invoice ' + d.invoice.number + ' issued'); }, 'correct invoice').then(function () { busy(btn, false); });
  };
  window.finCredit = function (id) {
    var d = docById(id); if (!d) return; var left = r2(n(d.total) - n(d.credited)); log('credit note opened', d.number, 'click');
    dlg(ic('undo') + ' Credit note for ' + esc(d.number) + ' · ' + esc(party(d)),
      '<div class="fin-f"><div class="fin-r2"><label class="an-cb" style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="radio" name="fcn" checked onchange="finCnMode(true)"> Full credit — cancels the invoice (' + m$(left) + ')</label><label style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="radio" name="fcn" onchange="finCnMode(false)"> Partial credit — some lines or an amount</label></div></div>' +
      '<div id="fcn-part" style="display:none">' + editor({ mode: 'credit', lines: (d.lines || []).map(function (l) { return { desc: l.desc, qty: l.qty, unit: l.unit, vat: l.vat == null ? d.vat_rate : l.vat }; }), limit: left }) + '</div>' +
      '<div class="fin-f" id="fcn-full"><label>Reason <small>(printed on the credit note)</small><input id="fb-reason2" placeholder="e.g. order cancelled, invoice issued by mistake"></label></div>' +
      note('The credit note gets its own number, takes the sale back out of your sales (account 7010), takes the VAT back out of the VAT you owe the state (4427), and lowers what this customer owes you (4110). ' + (n(d.amount_paid) ? 'The customer has paid ' + m$(d.amount_paid) + ': record a refund in Payments if you give the money back.' : '')) +
      '<p style="display:flex;gap:8px;justify-content:flex-end"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" id="fin-issue" onclick="finCreditGo(' + id + ',this)">' + ic('check') + ' Issue credit note</button></p>');
    F.cnFull = true;
  };
  window.finCnMode = function (full) {
    F.cnFull = full; document.getElementById('fcn-part').style.display = full ? 'none' : 'block'; document.getElementById('fcn-full').style.display = full ? 'block' : 'none';
    var b = document.getElementById('fin-issue'); if (full && b) b.disabled = false; else finTotals();
  };
  window.finCreditGo = function (id, btn) {
    var reason = (F.cnFull ? val('fb-reason2') : val('fb-reason')).trim(); if (!reason) { alertErr('Give the reason for the credit note.'); return; }
    busy(btn, true);
    act('credit_note', { invoice_id: id, reason: reason, lines: F.cnFull ? [] : readLines() }, function (d) { closeDlg(); toast('Credit note ' + d.credit_note.number + ' issued'); }, 'credit note').then(function () { busy(btn, false); });
  };
  window.finConvert = function (id) { var d = docById(id); if (!d || !confirm('Convert proforma ' + d.number + ' to an invoice? This issues invoice ' + (((F.b && F.b.next) || {}).invoice || '') + ' and posts the sale.')) return; act('convert_proforma', { id: id }, function (r) { toast('Invoice ' + r.invoice.number + ' issued'); }, 'convert proforma'); };
  window.finPfExpire = function (id) { act('proforma_status', { id: id, status: 'expired' }, function () { toast('Proforma marked expired'); }, 'proforma expired'); };
  window.finView = function (id) {
    var d = docById(id); if (!d) return; log('document opened', d.number, 'click');
    var rel = docs().filter(function (x) { return x.related_id === d.id || x.id === d.related_id; });
    var recs = ((F.b && F.b.receipts) || []).filter(function (r) { return (r.allocations || []).some(function (a) { return Number(a.invoice_id) === d.id; }); });
    var mails = ((F.b && F.b.emails) || []).filter(function (e) { return e.invoice_id === d.id; });
    dlg(ic('receipt') + ' ' + esc(DT[d.doc_type] || '') + ' ' + esc(d.number) + ' ' + statusChip(d), '<div class="fin-r3" style="margin-bottom:10px">' + kp(m$(d.total, d.currency), 'Total', '', 'VAT ' + m$(d.vat)) + kp(m$(d.amount_paid), 'Paid', 'ok') + kp(m$(d.doc_type === 'invoice' && d.status === 'issued' ? bal(d) : 0), 'Balance', bal(d) > 0 ? 'bad' : '', n(d.credited) ? 'Credited ' + m$(d.credited) : '') + '</div>' +
      docHtml(d, true) +
      (rel.length ? '<h3>Linked documents</h3>' + table([{ l: 'Number' }, { l: 'Type' }, { l: 'Date' }, { l: 'Total', n: 1 }], rel.map(function (x) { return ['<a href="#" onclick="finView(' + x.id + ');return false">' + esc(x.number) + '</a>', esc(DT[x.doc_type]), d10(x.issued_at), m$(x.total)]; })) : '') +
      (recs.length ? '<h3>Payments</h3>' + table([{ l: 'Receipt' }, { l: 'Date' }, { l: 'Method' }, { l: 'Status' }, { l: 'Applied', n: 1 }], recs.map(function (r) { var a = (r.allocations || []).filter(function (x) { return Number(x.invoice_id) === d.id; })[0] || {}; return [esc(r.number || ''), esc(r.date), esc(method(r.method).label), r.status === 'void' ? chip('Void', 'mut') : r.kind === 'refund' ? chip('Refund', 'warn') : chip('Posted', 'ok'), m$(a.amount)]; })) : '') +
      (mails.length ? '<h3>Emails</h3>' + table([{ l: 'Date' }, { l: 'Template' }, { l: 'To' }, { l: 'Status' }], mails.map(function (e) { return [d10(e.created_at), esc(e.template), esc(e.to_email), e.status === 'sent' ? chip('Sent', 'ok') : chip(e.status, 'bad')]; })) : '') +
      '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px;align-items:center"><div class="fin-acts" style="font-size:1rem">' + (F.allActs ? F.allActs(d).replace(/event\.stopPropagation\(\);/g, 'finClose();') : '') + '</div><button class="btn p" onclick="finClose()">Close</button></div>', true);
  };
  // Printed / shown documents: one light, branded layout (logo on white, three info columns, clean lines table, totals card,
  // footer). Scoped CSS (.ttdoc) so it looks the same in the dashboard dialog, the print window and a saved PDF.
  var LOGO = (function () { try { return new URL('images/tt-logo-light.png', location.href).href; } catch (e) { return 'images/tt-logo-light.png'; } })();
  // inline it once loaded, so the print window and saved PDFs never depend on fetching the file
  try { fetch(LOGO).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { if (!b) return; var fr = new FileReader(); fr.onload = function () { LOGO = fr.result; }; fr.readAsDataURL(b); }).catch(function () {}); } catch (e) {}
  var X = '.ttdoc.ttdoc';
  var TTDOC_CSS = [
    X + '{font-family:"Quicksand","Helvetica Neue",Arial,sans-serif!important;color:#17455e;background:#fff;font-size:13px;line-height:1.5;padding:34px 38px 26px;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    X + ' *{font-family:inherit!important;box-sizing:border-box}',
    X + ' .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}',
    X + ' .lg{height:66px;width:auto;display:block}',
    X + ' .ttl{text-align:right}',
    X + ' .ttl .t{font-family:"Baloo 2","Quicksand",sans-serif!important;font-size:30px;font-weight:700;line-height:1.05;color:#123c56;letter-spacing:.01em}',
    X + ' .ttl .no{font-size:14px;font-weight:700;color:#64808e;margin-top:2px}',
    X + ' .pill{display:inline-block;margin-top:8px;padding:3px 12px;border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}',
    X + ' .p-ok{background:#e6f3ee;color:#2e8770}' + X + ' .p-due{background:#fdf1dc;color:#a86a12}' + X + ' .p-bad{background:#fbe9ec;color:#b23a48}' + X + ' .p-mut{background:#eef2f4;color:#64808e}',
    X + ' .rule{height:3px;margin:20px 0 22px;border-radius:3px;background:linear-gradient(90deg,#90b94e 0 90px,#e6ecef 90px)}',
    X + ' .cols{display:flex;gap:18px;flex-wrap:wrap}',
    X + ' .col{flex:1 1 180px;min-width:0;font-size:12.5px;color:#4c6b7a}',
    X + ' .col b{display:block;font-size:14px;color:#123c56;margin-bottom:1px}',
    X + ' .k{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#90b94e;margin-bottom:6px}',
    X + ' .meta{border-collapse:collapse;width:100%}',
    X + ' .meta td{padding:2px 0;border:0;font-size:12.5px;background:none;color:#4c6b7a}',
    X + ' .meta td+td{text-align:right;font-weight:700;color:#123c56;white-space:nowrap}',
    X + ' .why{margin:18px 0 0;padding:9px 12px;border-radius:8px;background:#f5f7f8;font-size:12.5px;color:#4c6b7a}',
    X + ' table.ln{width:100%;border-collapse:collapse;margin-top:24px;table-layout:fixed}',
    X + ' table.ln th{background:#f2f6f8;color:#123c56;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:10px 12px;border:0;text-align:left}',
    X + ' table.ln th:first-child{border-radius:8px 0 0 8px}' + X + ' table.ln th:last-child{border-radius:0 8px 8px 0}',
    X + ' table.ln td{padding:11px 12px;border:0;border-bottom:1px solid #edf1f3;color:#17455e;background:none;vertical-align:top;font-size:13px}',
    X + ' table.ln .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}',
    X + ' table.ln .c{text-align:center;color:#9aaeb8}',
    X + ' table.ln td.d{font-weight:600}',
    X + ' .bot{display:flex;justify-content:space-between;gap:24px;margin-top:18px;flex-wrap:wrap;align-items:flex-start}',
    X + ' .note{flex:1 1 220px;font-size:12px;color:#64808e;padding-top:6px}',
    X + ' .thx{font-family:"Baloo 2","Quicksand",sans-serif!important;font-size:17px;font-weight:700;color:#90b94e;margin-bottom:4px}',
    X + ' .tot{flex:0 0 290px;border-collapse:collapse}',
    X + ' .tot td{padding:6px 12px;border:0;background:none;font-size:13px;color:#4c6b7a}',
    X + ' .tot td+td{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;color:#17455e}',
    X + ' .tot tr.g td{background:#123c56;color:#fff;font-weight:700;font-size:15px;padding:10px 12px}',
    X + ' .tot tr.g td:first-child{border-radius:8px 0 0 8px}' + X + ' .tot tr.g td:last-child{border-radius:0 8px 8px 0}',
    X + ' .tot tr.due td{background:#eef6e3;color:#2f5d1e;font-weight:700;font-size:14px;padding:9px 12px}',
    X + ' .tot tr.due td:first-child{border-radius:8px 0 0 8px}' + X + ' .tot tr.due td:last-child{border-radius:0 8px 8px 0}',
    X + ' .tot tr.sp td{height:6px;padding:0}',
    X + ' .ft{margin-top:30px;padding-top:12px;border-top:1px solid #edf1f3;text-align:center;font-size:11px;color:#8aa0ab}',
    X + ' table.st{width:100%;border-collapse:collapse;margin-top:20px}',
    X + ' table.st th{background:#f2f6f8;color:#123c56;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:9px 10px;border:0;text-align:left}',
    X + ' table.st td{padding:8px 10px;border:0;border-bottom:1px solid #edf1f3;background:none;color:#17455e;font-size:12.5px}',
    X + ' table.st .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}',
    X + ' table.st tr.g td{background:#123c56;color:#fff;font-weight:700}',
    X + ' .sum td{padding:3px 0 3px 18px;border:0;background:none;font-size:12.5px;color:#4c6b7a}' + X + ' .sum td+td{text-align:right;font-weight:700;color:#123c56}',
    '@media (max-width:620px){' + X + '{padding:22px 18px}' + X + ' .lg{height:50px}' + X + ' .ttl .t{font-size:24px}}'
  ].join('');
  var NV = '#17455e', SF = '#64808e';
  function pill(t, k) { return '<span class="pill p-' + k + '">' + t + '</span>'; }
  function brandHead(title, sub, stamp) {
    var c = S().company || {};
    return '<div class="hd"><img class="lg" src="' + esc(LOGO) + '" alt="' + esc(c.legal_name || 'Tiny Tummy') + '"><div class="ttl"><div class="t">' + title + '</div>' + (sub ? '<div class="no">' + sub + '</div>' : '') + (stamp || '') + '</div></div><div class="rule"></div>';
  }
  function coBlock() {
    var c = S().company || {};
    return '<div class="col"><div class="k">From</div><b>' + esc(c.legal_name || 'Tiny Tummy') + '</b>' + (c.address ? '<div>' + esc(c.address) + '</div>' : '') + (c.phone ? '<div>' + esc(c.phone) + '</div>' : '') + (c.email ? '<div>' + esc(c.email) + '</div>' : '') + (c.vat_no ? '<div>VAT / MOF no. ' + esc(c.vat_no) + '</div>' : '') + '</div>';
  }
  function metaTbl(rows, label) { return '<div class="col">' + (label === false ? '' : '<div class="k">' + (label || 'Details') + '</div>') + '<table class="meta">' + rows.filter(function (r) { return r && r[1]; }).map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table></div>'; }
  function docFoot(extra) {
    var c = S().company || {};
    return '<div class="ft">' + (extra ? extra + '<br>' : '') + esc([c.legal_name || 'Tiny Tummy', c.address, c.phone, c.email].filter(Boolean).join('  ·  ')) + (c.vat_no ? '  ·  VAT / MOF no. ' + esc(c.vat_no) : '') + '</div>';
  }
  function sheet(inner, inDlg) {
    return '<style>' + TTDOC_CSS + '</style><div class="inv ttdoc" style="' + (inDlg ? 'border:1px solid #e3e8eb;border-radius:14px;margin-bottom:12px' : 'max-width:820px;margin:0 auto;border-radius:6px') + '">' + inner + '</div>';
  }
  function docHtml(i, inDlg) {
    var bt = i.bill_to || {}, cur = function (v) { return n(v).toFixed(2); }, ccy = esc(i.currency || 'USD');
    var title = i.doc_type === 'credit_note' ? 'Credit Note' : i.doc_type === 'proforma' ? 'Proforma' : 'Tax Invoice', rel = i.related_id ? docById(i.related_id) : null;
    var vl = (i.vat_lines && i.vat_lines.length ? i.vat_lines : [{ rate: i.vat_rate, net: i.subtotal, vat: i.vat }]);
    var isInv = i.doc_type === 'invoice', open = isInv && i.status === 'issued', due = open ? bal(i) : 0;
    var st = i.status === 'void' ? pill('Void', 'bad') : i.status === 'cancelled' ? pill('Cancelled', 'bad') : i.doc_type === 'proforma' ? pill(i.status === 'converted' ? 'Converted' : i.status === 'expired' ? 'Expired' : 'Quote', 'mut') : i.doc_type === 'credit_note' ? pill('Credit', 'mut')
      : due <= 0.005 ? pill('Paid', 'ok') : n(i.amount_paid) > 0 ? pill('Part paid', 'due') : overdueDays(i) ? pill('Overdue', 'bad') : pill('Unpaid', 'due');
    var cno = i.doc_type !== 'proforma' ? custNo(bt.name) : '';
    var meta = metaTbl([[i.doc_type === 'credit_note' ? 'Credit note no.' : i.doc_type === 'proforma' ? 'Proforma no.' : 'Invoice no.', esc(i.number)], ['Issue date', esc(d10(i.issued_at))], [i.doc_type === 'proforma' ? 'Valid until' : 'Due date', esc(i.due_date || '')],
      ['Order', esc(i.order_name || '')], [i.doc_type === 'credit_note' ? 'For invoice' : 'Reference', rel ? esc(rel.number) : '']]);
    var billTo = '<div class="col"><div class="k">Bill to</div><b>' + esc(bt.name || '') + '</b>' + (cno ? '<div>Customer no. <span style="font-weight:700;color:#123c56">' + esc(cno) + '</span></div>' : '') + (bt.vat_no ? '<div>VAT / MOF no. ' + esc(bt.vat_no) + '</div>' : '') + (bt.address ? '<div>' + esc(bt.address) + '</div>' : '') + (bt.phone ? '<div>' + esc(bt.phone) + '</div>' : '') + (bt.email ? '<div>' + esc(bt.email) + '</div>' : '') + '</div>';
    var tr = function (l, v, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + l + '</td><td>' + v + '</td></tr>'; };
    var c = S().company || {};
    var note = i.doc_type === 'proforma' ? 'This proforma is a quote, not a tax invoice.' : i.doc_type === 'credit_note' ? 'This credit note reduces the amount of the invoice it refers to, VAT included.' : open && due > 0.005 ? 'Please pay ' + ccy + ' ' + cur(due) + (i.due_date ? ' by ' + esc(i.due_date) : '') + ', quoting ' + esc(i.number) + '.' : '';
    return sheet(brandHead(title, esc(i.number) + (i.src === 'order' ? '  ·  Online order' : ''), st) +
      '<div class="cols">' + coBlock() + billTo + meta + '</div>' +
      (i.reason ? '<div class="why"><b>Reason:</b> ' + esc(i.reason) + '</div>' : '') +
      '<table class="ln"><colgroup><col style="width:36px"><col><col style="width:60px"><col style="width:98px"><col style="width:62px"><col style="width:104px"></colgroup><thead><tr><th style="text-align:center">#</th><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Unit price</th><th style="text-align:right">VAT</th><th style="text-align:right">Amount</th></tr></thead><tbody>' +
      (i.lines || []).map(function (l, k) { return '<tr><td class="c">' + (k + 1) + '</td><td class="d">' + esc(l.desc) + '</td><td class="r">' + l.qty + '</td><td class="r">' + cur(l.unit) + '</td><td class="r">' + (l.vat == null ? i.vat_rate : l.vat) + '%</td><td class="r">' + cur(l.amount) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<div class="bot"><div class="note">' + (c.footer ? '<div class="thx">' + esc(c.footer) + '</div>' : '') + note + '</div>' +
      '<table class="tot">' + tr('Subtotal (excl. VAT)', cur(i.subtotal)) + vl.map(function (v) { return tr('VAT ' + n(v.rate) + '%' + (vl.length > 1 ? ' on ' + cur(v.net) : ''), cur(v.vat)); }).join('') + tr('', '', 'sp') +
        tr('Total ' + ccy, cur(i.total), 'g') + (isInv && n(i.amount_paid) ? tr('Paid', '− ' + cur(i.amount_paid)) : '') + (n(i.credited) ? tr('Credited', '− ' + cur(i.credited)) : '') +
        (open ? tr('', '', 'sp') + tr('Balance due', ccy + ' ' + cur(due), 'due') : '') + '</table></div>' +
      docFoot(), inDlg);
  }
  var DOC_CSS = 'body{font-family:Helvetica,Arial,sans-serif;color:#17455e;margin:24px;font-size:13px;background:#eef2f4}.inv{box-shadow:0 4px 24px rgba(18,60,86,.10)}@page{size:A4;margin:12mm}@media print{body{background:#fff}.inv{box-shadow:none!important}}.np{text-align:center}.np button{background:#17455e;color:#fff;border:0;border-radius:20px;padding:9px 20px;font-weight:700;cursor:pointer}th,td{padding:6px 8px;border-bottom:1px solid #e7e1d2;vertical-align:top}th{font-size:11px;text-transform:uppercase;color:#64808e}.n{text-align:right;font-variant-numeric:tabular-nums}.muted{color:#64808e}.inv-tot .g td{border-top:2px solid #17455e;font-size:15px}@media print{body{margin:14mm}.np{display:none}}';
  function openDoc(title, inner) {
    var w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to print'); return; }
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&family=Quicksand:wght@500;600;700&display=swap" rel="stylesheet"><style>' + DOC_CSS + '</style></head><body><p class="np"><button onclick="print()">Print / Save as PDF</button></p>' + inner + '</body></html>'); w.document.close();
  }
  window.finPrint = function (id) { var d = docById(id); if (!d) return; log('printed', d.number, 'click'); openDoc((DT[d.doc_type] || '') + ' ' + d.number, docHtml(d)); };
  function payUrl(t) { return location.href.replace(/dashboard\.html.*$/, 'pay.html').replace(/#.*$/, '') + '?i=' + t; }
  function waPhone(p) { p = String(p || '').replace(/[^0-9]/g, ''); if (p.indexOf('00') === 0) p = p.slice(2); else if (p && p.indexOf('961') !== 0) { p = p.replace(/^0/, ''); if (p.length <= 8) p = '961' + p; } return p; }
  window.finPayLink = function (id) {
    var d = docById(id); if (!d) return; log('pay link opened', d.number, 'click');
    call('tt-finance', 'pay_link', { id: id }).then(function (r) {
      if (!r.ok) { toast(r.error || 'No link'); return; }
      var u = payUrl(r.token), bt = d.bill_to || {}, msg = 'Hello' + (bt.name ? ' ' + bt.name : '') + ', here is your ' + ((S().company || {}).legal_name || 'Tiny Tummy') + ' invoice ' + d.number + ' (' + m$(bal(d)) + ' to pay). You can pay it by card here: ' + u;
      var ready = F.st && F.st.montypay && F.st.montypay.ready, P = S().payments || {};
      dlg(ic('receipt') + ' Pay link · ' + esc(d.number) + ' · ' + m$(bal(d)) + ' due', (!P.card_enabled || !ready ? note('Card payment is <b>not switched on yet</b>' + (!ready ? ' (MontyPay keys not set on the server)' : '') + ': the customer sees the invoice and the balance. Settings → Card payments.', 'warn') : '') +
        '<div class="fin-f"><label>Link<input id="fin-payurl" readonly value="' + esc(u) + '" onclick="this.select()"></label></div><p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn p" onclick="navigator.clipboard&&navigator.clipboard.writeText(document.getElementById(\'fin-payurl\').value);finLog(\'pay link copied\',\'' + q(d.number) + '\')">' + ic('save') + ' Copy</button>' +
        (bt.phone ? '<a class="btn o" target="_blank" rel="noopener" href="https://wa.me/' + waPhone(bt.phone) + '?text=' + encodeURIComponent(msg) + '" onclick="finLog(\'pay link WhatsApp\',\'' + q(d.number) + '\')">Send on WhatsApp</a>' : '') +
        (bt.email ? '<a class="btn o" href="mailto:' + esc(bt.email) + '?subject=' + encodeURIComponent('Invoice ' + d.number) + '&body=' + encodeURIComponent(msg) + '" onclick="finLog(\'pay link mailto\',\'' + q(d.number) + '\')">Email from my mailbox</a>' : '') + '<button class="btn o" onclick="finClose()">Close</button></p>');
    });
  };
  window.finLog = function (a, d) { log(a, d, 'click'); };

  /* ═════ PAYMENTS (receipts, refunds) ═════ */
  function paymentsTab() {
    var rows = (F.b && F.b.receipts) || [];
    var list = ttList({ id: 'fin-receipts', page: 'finance', rows: rows, search: function (r) { return [r.number, r.party, r.ref, r.method, (r.allocations || []).map(function (a) { return a.number; }).join(' ')].join(' '); }, ph: 'Search receipt, customer, reference, invoice…',
      filters: [{ k: 'kind', l: 'Kind', opts: [['receipt', 'Receipts'], ['refund', 'Refunds']], test: function (r, v) { return r.kind === v; } },
        { k: 'method', l: 'Method', opts: (S().methods || []).map(function (m) { return [m.code, m.label]; }), test: function (r, v) { return r.method === v; } },
        { k: 'status', l: 'Status', opts: [['posted', 'Posted'], ['void', 'Void']], test: function (r, v) { return r.status === v; } },
        { k: 'month', l: 'Month', opts: lastMonths(12).reverse().map(function (k) { return [k, mLabel(k)]; }), test: function (r, v) { return mk(r.date) === v; } },
        { k: 'src', l: 'Source', opts: [['manual', 'Entered by staff'], ['montypay', 'MontyPay (automatic)']], test: function (r, v) { return (r.source || 'manual') === v; } }],
      cols: [{ k: 'num', l: 'Number', html: function (r) { return '<b>' + esc(r.number || '') + '</b>'; }, text: function (r) { return r.number; } },
        { k: 'date', l: 'Date', html: function (r) { return esc(r.date); } },
        { k: 'party', l: 'From / to', wrap: true, html: function (r) { return esc(r.party || ''); } },
        { k: 'method', l: 'Method', html: function (r) { return esc(method(r.method).label) + (r.ref ? ' <span class="muted">' + esc(r.ref) + '</span>' : ''); } },
        { k: 'alloc', l: 'Applied to', wrap: true, html: function (r) { return (r.allocations || []).map(function (a) { return '<a href="#" onclick="event.stopPropagation();finView(' + a.invoice_id + ');return false">' + esc(a.number || '#' + a.invoice_id) + '</a> ' + m$(a.amount); }).join(', ') || '<span class="muted">Unapplied</span>'; } },
        { k: 'fee', l: 'Fee', num: true, html: function (r) { return n(r.fee) ? m$(r.fee) : ''; }, sort: function (r) { return n(r.fee); } },
        { k: 'amt', l: 'Amount', num: true, html: function (r) { return '<b' + (r.kind === 'refund' ? ' class="fin-bad"' : '') + '>' + m$(r.kind === 'refund' ? -n(r.amount) : r.amount) + '</b>'; }, sort: function (r) { return n(r.amount); } },
        { k: 'st', l: 'Status', html: function (r) { return r.status === 'void' ? chip('Void', 'mut') : r.kind === 'refund' ? chip('Refund', 'warn') : chip(r.source === 'montypay' ? 'Card · auto' : 'Posted', 'ok'); } },
        { k: 'a', l: '', csv: false, sortable: false, html: function (r) { return r.status === 'posted' ? '<div class="fin-acts"><button onclick="event.stopPropagation();finVoidReceipt(' + r.id + ')">Cancel</button></div>' : ''; } }],
      foot: function (r) { var p = r.filter(function (x) { return x.status === 'posted'; }), t = p.reduce(function (s, x) { return s + (x.kind === 'refund' ? -1 : 1) * n(x.amount); }, 0); return '<tr><th colspan="5">' + p.length + ' posted</th><th class="num">' + m$(p.reduce(function (s, x) { return s + n(x.fee); }, 0)) + '</th><th class="num">' + m$(t) + '</th><th colspan="2"></th></tr>'; },
      empty: 'No payment recorded yet.' });
    return '<div class="fin-bar"><button class="btn p s" onclick="finReceipt()">' + ic('plus') + ' Receive a payment</button><button class="btn o s" onclick="finReceipt(null,\'refund\')">' + ic('undo') + ' Refund a customer</button></div>' +
      note('A payment can pay several invoices, or part of one (the invoice shows “Partially paid” and its balance). Card payments made on the pay link are recorded automatically. Fees (card machine, MontyPay) go to bank charges 6270.') + list;
  }
  window.finReceipt = function (invId, kind) {
    kind = kind || 'receipt'; var d = invId ? docById(invId) : null, who = d ? party(d) : '';
    log((kind === 'refund' ? 'refund' : 'receipt') + ' opened', d ? d.number : '', 'click');
    var meth = (S().methods || []).filter(function (m) { return m.enabled !== false; });
    var parties = {}; openInv().forEach(function (x) { parties[party(x)] = 1; });
    dlg(ic(kind === 'refund' ? 'undo' : 'cash') + (kind === 'refund' ? ' Refund a customer' : ' Receive a payment'),
      '<div class="fin-f"><div class="fin-r3"><label>Customer<input id="fr-party" list="fr-parties" value="' + esc(who) + '" onchange="finAllocList()"><datalist id="fr-parties">' + Object.keys(parties).map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist></label>' +
      '<label>Date<input id="fr-date" type="date" value="' + todayS() + '"></label><label>Method<select id="fr-method" onchange="finFee()">' + meth.map(function (m) { return '<option value="' + esc(m.code) + '" data-fee="' + n(m.fee_pct) + '">' + esc(m.label) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="fin-r3"><label>Amount<input id="fr-amt" type="number" step="0.01" value="' + (d ? bal(d) : '') + '" oninput="finFee();finAutoAlloc()"></label><label>Fee kept by the bank / provider<input id="fr-fee" type="number" step="0.01" value="0"></label><label>Reference <small>(cheque no., transfer ref.)</small><input id="fr-ref"></label></div>' +
      '<h3 style="margin:8px 0 0">' + (kind === 'refund' ? 'Refund against' : 'Apply to invoices') + '</h3><div id="fr-alloc"></div>' +
      '<label>Note<input id="fr-note"></label></div><p style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" onclick="finReceiptGo(\'' + kind + '\',this)">' + ic('check') + ' Record ' + (kind === 'refund' ? 'refund' : 'payment') + '</button></p>');
    F.recKind = kind; F.recInv = invId || null; finAllocList(); finFee();
  };
  window.finAllocList = function () {
    var p = val('fr-party').trim().toLowerCase(), kind = F.recKind;
    var xs = (kind === 'refund' ? invoices().filter(function (d) { return n(d.amount_paid) > 0; }) : openInv()).filter(function (d) { return !p || party(d).toLowerCase() === p || d.id === F.recInv; });
    var el = document.getElementById('fr-alloc'); if (!el) return;
    el.innerHTML = xs.length ? '<table class="fin-lines"><thead><tr><th>Invoice</th><th>Date</th><th>Due</th><th class="n">' + (kind === 'refund' ? 'Paid' : 'Balance') + '</th><th class="n">Apply</th></tr></thead><tbody>' + xs.slice(0, 40).map(function (d) {
      return '<tr><td><b>' + esc(d.number) + '</b> <span class="muted">' + esc(party(d)) + '</span></td><td>' + d10(d.issued_at) + '</td><td>' + esc(d.due_date || '') + (overdueDays(d) ? ' <span class="fin-bad">' + overdueDays(d) + ' d</span>' : '') + '</td><td class="n">' + m$(kind === 'refund' ? d.amount_paid : bal(d)) + '</td><td class="n"><input class="fin-in u" type="number" step="0.01" data-inv="' + d.id + '" data-max="' + (kind === 'refund' ? n(d.amount_paid) : bal(d)) + '" value="' + (d.id === F.recInv ? (kind === 'refund' ? n(d.amount_paid) : bal(d)) : '') + '"></td></tr>';
    }).join('') + '</tbody></table><p class="muted" style="font-size:.8rem">Oldest first. Typing the amount fills the invoices from the oldest; you can change each line.</p>' : '<p class="muted">No ' + (kind === 'refund' ? 'paid' : 'open') + ' invoice for this customer: the payment is recorded unapplied (on account).</p>';
  };
  window.finAutoAlloc = function () {
    if (F.recInv) return; var left = n(val('fr-amt'));
    document.querySelectorAll('#fr-alloc [data-inv]').forEach(function (i) { var t = Math.min(left, n(i.dataset.max)); i.value = t > 0 ? r2(t) : ''; left = r2(left - Math.max(0, t)); });
  };
  window.finFee = function () { var s = document.getElementById('fr-method'); if (!s) return; var pct = n(s.selectedOptions[0] && s.selectedOptions[0].dataset.fee); if (pct) document.getElementById('fr-fee').value = r2(n(val('fr-amt')) * pct / 100); };
  window.finReceiptGo = function (kind, btn) {
    var al = Array.prototype.map.call(document.querySelectorAll('#fr-alloc [data-inv]'), function (i) { return { invoice_id: Number(i.dataset.inv), amount: n(i.value) }; }).filter(function (a) { return a.amount > 0; });
    var amt = n(val('fr-amt')), sum = r2(al.reduce(function (s, a) { return s + a.amount; }, 0));
    if (!(amt > 0)) { alertErr('Enter the amount.'); return; }
    if (sum > amt + 0.005) { alertErr('The invoices add up to ' + m$(sum) + ', more than the ' + m$(amt) + ' received.'); return; }
    busy(btn, true);
    act('receipt', { kind: kind, party: val('fr-party').trim(), date: val('fr-date'), method: val('fr-method'), amount: amt, fee: n(val('fr-fee')), ref: val('fr-ref').trim(), note: val('fr-note').trim(), allocations: al }, function (d) {
      closeDlg(); toast((kind === 'refund' ? 'Refund ' : 'Payment ') + (d.receipt.number || '') + ' recorded');
    }, kind).then(function () { busy(btn, false); });
  };
  window.finVoidReceipt = function (id) {
    var r = ((F.b && F.b.receipts) || []).filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var why = prompt('Cancel ' + (r.number || 'this payment') + ' (' + m$(r.amount) + ')? The invoices it paid become open again and the journal entry is reversed.\n\nReason:'); if (!why) return;
    act('void_receipt', { id: id, reason: why }, function () { toast('Payment cancelled'); }, 'payment cancelled');
  };

  /* ═════ COLLECTIONS & EMAIL CENTER ═════ */
  var BUCKETS = { current: [0, 0, 'Not due yet'], '1-30': [1, 30, '1–30 days'], '31-60': [31, 60, '31–60 days'], '61-90': [61, 90, '61–90 days'], '90+': [91, 1e9, 'Over 90 days'] };
  function lastMail(d) { return ((F.b && F.b.emails) || []).filter(function (e) { return e.invoice_id === d.id && e.status === 'sent'; })[0]; }
  function suggestTpl(d) {
    var od = overdueDays(d), rd = ((S().email || {}).reminder_days || [3, 10, 30]).map(n);
    if (od >= rd[2]) return 'reminder3'; if (od >= rd[1]) return 'reminder2'; if (od >= rd[0]) return 'reminder1'; return od > 0 ? 'reminder1' : 'invoice';
  }
  function collectionsTab() {
    var open = openInv(), tot = open.reduce(function (s, d) { return s + bal(d); }, 0), ready = F.b && F.b.email_ready;
    var bk = Object.keys(BUCKETS).map(function (k) { var b = BUCKETS[k], xs = open.filter(function (d) { var o = overdueDays(d); return k === 'current' ? o === 0 : o >= b[0] && o <= b[1]; }); return kp(m$(xs.reduce(function (s, d) { return s + bal(d); }, 0)), b[2], k === 'current' ? '' : k === '1-30' ? 'warn' : 'bad', xs.length + ' invoice(s)', "finSet('bucket','" + (F.bucket === k ? '' : k) + "')"); }).join('');
    var rows = open.filter(function (d) { if (!F.bucket) return true; var b = BUCKETS[F.bucket], o = overdueDays(d); return F.bucket === 'current' ? o === 0 : o >= b[0] && o <= b[1]; });
    var TPL = (F.b && F.b.templates) || {};
    var list = ttList({ id: 'fin-coll', page: 'finance', rows: rows.sort(function (a, b) { return overdueDays(b) - overdueDays(a); }), search: function (d) { return [d.number, party(d), (d.bill_to || {}).email, (d.bill_to || {}).phone].join(' '); }, ph: 'Search customer, invoice, email…',
      filters: [{ k: 'mail', l: 'Email', opts: [['yes', 'Has an email'], ['no', 'No email']], test: function (d, v) { return !!(d.bill_to || {}).email === (v === 'yes'); } },
        { k: 'lvl', l: 'Next step', opts: Object.keys(TPL).filter(function (k) { return /^reminder|^invoice$/.test(k); }).map(function (k) { return [k, TPL[k].label]; }), test: function (d, v) { return suggestTpl(d) === v; } }],
      cols: [{ k: 'sel', l: '', csv: false, sortable: false, html: function (d) { return '<input type="checkbox" onclick="event.stopPropagation();finPick(' + d.id + ',this.checked)"' + (F.sel[d.id] ? ' checked' : '') + ' aria-label="Select">'; } },
        { k: 'num', l: 'Invoice', html: function (d) { return '<b>' + esc(d.number) + '</b>'; }, text: function (d) { return d.number; } },
        { k: 'cust', l: 'Customer', wrap: true, html: function (d) { var b = d.bill_to || {}; return esc(party(d)) + '<div class="muted" style="font-size:.76rem">' + esc([b.email, b.phone].filter(Boolean).join(' · ') || 'no contact') + '</div>'; }, text: party },
        { k: 'due', l: 'Due', html: function (d) { return esc(dueOf(d)); } },
        { k: 'od', l: 'Days late', num: true, html: function (d) { var o = overdueDays(d); return o ? '<b class="' + (o > 30 ? 'fin-bad' : 'fin-wa') + '">' + o + '</b>' : '<span class="muted">—</span>'; }, sort: overdueDays },
        { k: 'bal', l: 'Balance', num: true, html: function (d) { return '<b>' + m$(bal(d)) + '</b>' + (n(d.amount_paid) ? '<div class="muted" style="font-size:.74rem">of ' + m$(d.total) + '</div>' : ''); }, sort: bal },
        { k: 'last', l: 'Last email', html: function (d) { var e = lastMail(d); return e ? esc(((TPL[e.template] || {}).label || e.template)) + '<div class="muted" style="font-size:.74rem">' + d10(e.created_at) + '</div>' : '<span class="muted">none</span>'; } },
        { k: 'next', l: 'Next step', html: function (d) { return chip((TPL[suggestTpl(d)] || {}).label || suggestTpl(d), suggestTpl(d) === 'reminder3' ? 'bad' : suggestTpl(d) === 'invoice' ? 'blue' : 'warn'); } },
        { k: 'a', l: '', csv: false, sortable: false, html: function (d) { var b = d.bill_to || {}; return '<div class="fin-acts">' + (b.email ? '<button onclick="event.stopPropagation();finSendOne(' + d.id + ')">Email</button>' : '') + (b.phone ? '<button onclick="event.stopPropagation();finWa(' + d.id + ')">WhatsApp</button>' : '') + '<button onclick="event.stopPropagation();finReceipt(' + d.id + ')">Payment</button><button onclick="event.stopPropagation();finCust(\'' + q(party(d)) + '\')">Customer</button></div>'; } }],
      foot: function (r) { return '<tr><th colspan="5">' + r.length + ' open invoice(s)</th><th class="num">' + m$(r.reduce(function (s, d) { return s + bal(d); }, 0)) + '</th><th colspan="3"></th></tr>'; },
      onRow: function (d) { return 'finView(' + d.id + ')'; }, empty: 'Nothing to collect. Well done.' });
    var picked = Object.keys(F.sel).filter(function (k) { return F.sel[k]; }).length;
    var sub = F.sub === 'templates' || F.sub === 'sent' ? F.sub : 'collect';
    var head = '<div class="fin-sub">' + [['collect', 'Collect'], ['templates', 'Email templates'], ['sent', 'Sent log']].map(function (t) { return '<button class="' + (sub === t[0] ? 'on' : '') + '" onclick="finSub(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('') + '</div>';
    var cfg = !ready ? note('Sending from the dashboard needs the email service: the <code>BREVO_API_KEY</code> secret on the server and a sender address in <a href="#" onclick="finTab(\'settings\');return false">Settings → Email</a>. Until then use WhatsApp or “Email from my mailbox”.', 'warn') : '';
    if (sub === 'templates') return head + cfg + templatesView();
    if (sub === 'sent') return head + cfg + sentView();
    return head + cfg + '<div class="fin-kpis">' + kp(m$(tot), 'To collect', tot ? 'bad' : 'ok', open.length + ' invoice(s)', "finSet('bucket','')") + bk + '</div>' +
      '<div class="fin-bar"><button class="btn p s" onclick="finBulk()"' + (picked && ready ? '' : ' disabled') + '>' + ic('mail') + ' Send the next step to ' + picked + ' selected</button><button class="btn o s" onclick="finPickAll(true)">Select all with email</button><button class="btn o s" onclick="finPickAll(false)">Clear</button>' + (F.bucket ? '<span class="fin-chip blue">' + esc(BUCKETS[F.bucket][2]) + ' <a href="#" onclick="finSet(\'bucket\',\'\');return false">×</a></span>' : '') + '</div>' + list;
  }
  window.finPick = function (id, on) { F.sel[id] = on; log('collection select', '#' + id + (on ? ' on' : ' off'), 'click'); var b = document.querySelector('.fin-bar .btn.p'); var c = Object.keys(F.sel).filter(function (k) { return F.sel[k]; }).length; if (b) { b.innerHTML = ic('mail') + ' Send the next step to ' + c + ' selected'; b.disabled = !c || !(F.b && F.b.email_ready); } };
  window.finPickAll = function (on) { F.sel = {}; if (on) openInv().forEach(function (d) { if ((d.bill_to || {}).email) F.sel[d.id] = true; }); log('collection select all', on ? 'on' : 'off', 'click'); rerender(); };
  function baseUrl() { return location.href.replace(/dashboard\.html.*$/, 'pay.html').replace(/#.*$/, ''); }
  function sendItems(items, label) {
    return act('send_emails', { items: items, base_url: baseUrl() }, function (d) {
      var ok = (d.results || []).filter(function (r) { return r.status === 'sent'; }).length, bad = (d.results || []).length - ok;
      toast(ok + ' email(s) sent' + (bad ? ', ' + bad + ' failed (see Sent log)' : '')); F.sel = {};
    }, label || 'emails sent');
  }
  window.finBulk = function () {
    var ids = Object.keys(F.sel).filter(function (k) { return F.sel[k]; }).map(Number), items = ids.map(function (id) { var d = docById(id); return d && (d.bill_to || {}).email ? { invoice_id: id, template: suggestTpl(d), to: d.bill_to.email, party: party(d) } : null; }).filter(Boolean);
    if (!items.length) { toast('No selected invoice has an email address'); return; }
    if (!confirm('Send ' + items.length + ' email(s) now? Each customer gets the step shown in “Next step”, with the pay link.')) return;
    sendItems(items, 'bulk reminders');
  };
  window.finSendOne = function (id, tpl) {
    var d = docById(id); if (!d) return; tpl = tpl || suggestTpl(d); var TPL = (F.b && F.b.templates) || {};
    log('email opened', d.number, 'click');
    dlg(ic('mail') + ' Email ' + esc(d.number) + ' to ' + esc(party(d)), '<div class="fin-f"><div class="fin-r2"><label>To<input id="fe-to" type="email" value="' + esc((d.bill_to || {}).email || '') + '"></label><label>Template<select id="fe-tpl" onchange="finPreview(' + id + ')">' + Object.keys(TPL).filter(function (k) { return k !== 'statement'; }).map(function (k) { return '<option value="' + k + '"' + (k === tpl ? ' selected' : '') + '>' + esc(TPL[k].label) + '</option>'; }).join('') + '</select></label></div>' +
      '<iframe class="fin-pv" id="fe-pv" title="Preview"></iframe></div><p style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" onclick="finSendGo(' + id + ',this)"' + (F.b && F.b.email_ready ? '' : ' disabled title="Email service not set up"') + '>' + ic('mail') + ' Send</button></p>');
    finPreview(id);
  };
  window.finEmailDoc = function (id) { var d = docById(id); if (!d) return; finSendOne(id, d.doc_type === 'credit_note' ? 'credit_note' : d.doc_type === 'proforma' ? 'proforma' : (d.pay_status === 'paid' ? 'receipt' : overdueDays(d) ? suggestTpl(d) : 'invoice')); };
  window.finPreview = function (id, tpl, over) {
    var t = tpl || val('fe-tpl'); call('tt-finance', 'email_preview', { template: t, invoice_id: id || undefined, template_override: over || undefined }).then(function (r) {
      var f = document.getElementById(over ? 'ft-pv' : 'fe-pv'); if (f && r.ok) f.srcdoc = '<div style="font:13px Helvetica;color:#64808e;padding:8px 12px;border-bottom:1px solid #eee"><b>Subject:</b> ' + esc(r.subject) + '</div>' + r.html;
    });
  };
  window.finSendGo = function (id, btn) { var to = val('fe-to').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { alertErr('Enter a valid email address.'); return; } busy(btn, true); var d = docById(id); sendItems([{ invoice_id: id, template: val('fe-tpl'), to: to, party: party(d) }], 'email ' + val('fe-tpl')).then(function (r) { busy(btn, false); if (r && r.ok) closeDlg(); }); };
  window.finWa = function (id) {
    var d = docById(id); if (!d) return;
    call('tt-finance', 'pay_link', { id: id }).then(function (r) {
      var msg = 'Hello ' + (party(d) || '') + ', a reminder that invoice ' + d.number + ' has ' + m$(bal(d)) + ' left to pay' + (overdueDays(d) ? ' (due on ' + dueOf(d) + ')' : '') + '.' + (r.ok ? ' You can pay by card here: ' + payUrl(r.token) : '') + ' Thank you!';
      log('WhatsApp reminder', d.number, 'click'); window.open('https://wa.me/' + waPhone((d.bill_to || {}).phone) + '?text=' + encodeURIComponent(msg), '_blank');
    });
  };
  window.finStatement = function (who) {
    var mine = openInv().filter(function (d) { return party(d) === who; }), email = (mine.map(function (d) { return (d.bill_to || {}).email; }).filter(Boolean)[0]) || '';
    log('statement opened', who, 'click');
    var tot = mine.reduce(function (s, d) { return s + bal(d); }, 0);
    dlg(ic('book') + ' Statement · ' + esc(who), table([{ l: 'Invoice' }, { l: 'Date' }, { l: 'Due' }, { l: 'Days late', n: 1 }, { l: 'Total', n: 1 }, { l: 'Balance', n: 1 }], mine.map(function (d) { return [esc(d.number), d10(d.issued_at), esc(dueOf(d)), String(overdueDays(d) || ''), m$(d.total), '<b>' + m$(bal(d)) + '</b>']; }), ['Total', '', '', '', '', m$(tot)]) +
      '<div class="fin-f" style="margin-top:10px"><label>Send to<input id="fs-to" type="email" value="' + esc(email) + '"></label></div><p style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn o" onclick="finClose()">Close</button><button class="btn o" onclick="finPrintStatement(\'' + q(who) + '\')">Print</button><button class="btn p" onclick="finStatementGo(\'' + q(who) + '\',this)"' + (F.b && F.b.email_ready ? '' : ' disabled') + '>' + ic('mail') + ' Email statement</button></p>');
  };
  window.finPrintStatement = function (who) {
    var mine = openInv().filter(function (d) { return party(d) === who; }), c = S().company || {};
    log('statement printed', who, 'click');
    openDoc('Statement ' + who, sheet(brandHead('Statement', 'Open invoices', '<div class="no" style="font-weight:500">Printed ' + todayS() + '</div>') + '<div class="cols">' + coBlock() + '<div class="col"><div class="k">Statement for</div><b>' + esc(who) + '</b>' + (custNo(who) ? '<div>Customer no. <span style="font-weight:700;color:#123c56">' + esc(custNo(who)) + '</span></div>' : '') + '</div></div>' + '<table class="st"><tr><th>Invoice</th><th>Date</th><th>Due</th><th class="n">Total</th><th class="n">Balance</th></tr>' + mine.map(function (d) { return '<tr><td>' + esc(d.number) + '</td><td>' + d10(d.issued_at) + '</td><td>' + esc(dueOf(d)) + '</td><td class="n">' + n(d.total).toFixed(2) + '</td><td class="n">' + bal(d).toFixed(2) + '</td></tr>'; }).join('') + '<tr class="g"><td colspan="4"><b>Total open</b></td><td class="n"><b>' + mine.reduce(function (s, d) { return s + bal(d); }, 0).toFixed(2) + '</b></td></tr></table>' + docFoot()));
  };
  window.finStatementGo = function (who, btn) { var to = val('fs-to').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { alertErr('Enter a valid email address.'); return; } busy(btn, true); sendItems([{ template: 'statement', party: who, to: to }], 'statement').then(function (r) { busy(btn, false); if (r && r.ok) closeDlg(); }); };
  function templatesView() {
    var TPL = (F.b && F.b.templates) || {}, cur = (S().email || {}).templates || {}, k = TPL[F.tpl] ? F.tpl : 'reminder1', t = Object.assign({}, TPL[k], cur[k] || {});
    setTimeout(function () { finPreview(null, k, { subject: t.subject, body: t.body }); }, 0);
    return '<div class="fin-2e">' + panel(ic('pencil') + ' Template', '<div class="fin-f"><label>Template<select onchange="finSet(\'tpl\',this.value)">' + Object.keys(TPL).map(function (x) { return '<option value="' + x + '"' + (x === k ? ' selected' : '') + '>' + esc(TPL[x].label) + (cur[x] ? ' (customised)' : '') + '</option>'; }).join('') + '</select></label>' +
      '<label>Subject<input id="ft-sub" value="' + esc(t.subject) + '" oninput="finTplPv()"></label><label>Message<textarea id="ft-body" rows="10" oninput="finTplPv()">' + esc(t.body) + '</textarea></label>' +
      '<p class="muted" style="font-size:.8rem">Fields: {customer} {number} {date} {total} {balance} {due_date} {days_overdue} {company} {company_phone} {related} {pay_link}. The invoice lines, totals and the “Pay now” button are added under the message automatically.</p>' +
      '<p style="display:flex;gap:8px"><button class="btn p s" onclick="finTplSave(\'' + k + '\')">' + ic('save') + ' Save</button>' + (cur[k] ? '<button class="btn o s" onclick="finTplReset(\'' + k + '\')">' + ic('undo') + ' Back to the standard text</button>' : '') + '</p></div>') +
      panel(ic('eye') + ' Preview', '<iframe class="fin-pv" id="ft-pv" title="Preview"></iframe>', 'With sample data.') + '</div>' +
      panel(ic('alarm') + ' Reminder schedule', '<p>Reminder 1 from <b>' + ((S().email || {}).reminder_days || [3, 10, 30]).join('</b> days late, reminder 2 from <b>') + '</b> days late, final notice from there on. Change the days in Settings → Email.</p>');
  }
  var tplT; window.finTplPv = function () { clearTimeout(tplT); tplT = setTimeout(function () { finPreview(null, F.tpl, { subject: val('ft-sub'), body: val('ft-body') }); }, 300); };
  window.finTplSave = function (k) { var e = Object.assign({}, S().email || {}); e.templates = Object.assign({}, e.templates || {}); e.templates[k] = { subject: val('ft-sub'), body: val('ft-body') }; saveSetting('email', e, 'template saved: ' + k); };
  window.finTplReset = function (k) { var e = Object.assign({}, S().email || {}); e.templates = Object.assign({}, e.templates || {}); delete e.templates[k]; saveSetting('email', e, 'template reset: ' + k); };
  function sentView() {
    var TPL = (F.b && F.b.templates) || {};
    return ttList({ id: 'fin-mails', page: 'finance', rows: (F.b && F.b.emails) || [], search: function (e) { return [e.to_email, e.party, e.subject, e.error].join(' '); }, ph: 'Search recipient, subject…',
      filters: [{ k: 'tpl', l: 'Template', opts: Object.keys(TPL).map(function (k) { return [k, TPL[k].label]; }), test: function (e, v) { return e.template === v; } }, { k: 'st', l: 'Status', opts: [['sent', 'Sent'], ['failed', 'Failed']], test: function (e, v) { return e.status === v; } }],
      cols: [{ k: 'd', l: 'Date', html: function (e) { return esc(String(e.created_at || '').slice(0, 16).replace('T', ' ')); }, sort: function (e) { return e.created_at; } },
        { k: 't', l: 'Template', html: function (e) { return esc((TPL[e.template] || {}).label || e.template); } }, { k: 'to', l: 'To', wrap: true, html: function (e) { return esc(e.party || '') + ' <span class="muted">' + esc(e.to_email) + '</span>'; } },
        { k: 's', l: 'Subject', wrap: true, html: function (e) { return esc(e.subject); } }, { k: 'inv', l: 'Invoice', html: function (e) { var d = e.invoice_id && docById(e.invoice_id); return d ? '<a href="#" onclick="finView(' + d.id + ');return false">' + esc(d.number) + '</a>' : ''; } },
        { k: 'st', l: 'Status', html: function (e) { return e.status === 'sent' ? chip('Sent', 'ok') : chip('Failed', 'bad') + ' <span class="muted" style="font-size:.75rem">' + esc(e.error || '') + '</span>'; } }, { k: 'by', l: 'By', html: function (e) { return esc(e.sent_by || ''); } }],
      empty: 'No email sent yet.' });
  }

  /* ═════ ACCOUNTING ═════ */
  var SUBS = [['journal', 'Journal'], ['ledger', 'General ledger'], ['trial', 'Trial balance'], ['pl', 'Profit & loss'], ['bs', 'Balance sheet'], ['vatr', 'VAT return'], ['coa', 'Chart of accounts'], ['close', 'Month close']];
  function accountingTab() {
    var sub = SUBS.some(function (s) { return s[0] === F.sub; }) ? F.sub : 'journal';
    var head = '<div class="fin-sub">' + SUBS.map(function (s) { return '<button class="' + (sub === s[0] ? 'on' : '') + '" onclick="finSub(\'' + s[0] + '\')">' + s[1] + '</button>'; }).join('') + '</div>';
    var lock = (S().fiscal || {}).lock_before;
    var lockNote = lock ? note('Books are locked before <b>' + esc(lock) + '</b>: nothing can be posted earlier. Settings → Fiscal year.') : '';
    return head + lockNote + ({ journal: journalView, ledger: ledgerView, trial: trialView, pl: plView, bs: bsView, vatr: vatView, coa: coaView, close: closeView }[sub])();
  }
  function journalView() {
    var J = (F.b && F.b.journal) || [], L = (F.b && F.b.lines) || [], by = {};
    L.forEach(function (l) { (by[l.journal_id] = by[l.journal_id] || []).push(l); });
    var rows = J.filter(function (j) { return !F.jMonth || mk(j.date) === F.jMonth; });
    var SRC = [['invoice', 'Invoices'], ['credit_note', 'Credit notes'], ['receipt', 'Receipts'], ['refund', 'Refunds'], ['payroll', 'Payroll'], ['close', 'Month close'], ['manual', 'Manual'], ['reversal', 'Reversals']];
    return '<div class="fin-bar"><button class="btn p s" onclick="finEntry()">' + ic('plus') + ' New journal entry</button>' + (F.jMonth ? '<span class="fin-chip blue">' + mLabel(F.jMonth) + ' <a href="#" onclick="finSet(\'jMonth\',\'\');return false">×</a></span>' : '') + '</div>' +
      ttList({ id: 'fin-journal', page: 'finance', rows: rows, search: function (j) { return [j.number, j.memo, (by[j.id] || []).map(function (l) { return l.account + ' ' + accName(l.account) + ' ' + (l.party || '') + ' ' + (l.memo || ''); }).join(' ')].join(' '); }, ph: 'Search entry, memo, account, party…',
        filters: [{ k: 'src', l: 'Source', opts: SRC, test: function (j, v) { return j.source === v; } }, { k: 'st', l: 'Status', opts: [['posted', 'Posted'], ['reversed', 'Reversed']], test: function (j, v) { return j.status === v; } },
          { k: 'acc', l: 'Account', opts: ((F.b && F.b.accounts) || []).map(function (a) { return [a.code, a.code + ' ' + a.name]; }), test: function (j, v) { return (by[j.id] || []).some(function (l) { return l.account === v; }); } }],
        cols: [{ k: 'n', l: 'Entry', html: function (j) { return '<b>' + esc(j.number || '#' + j.id) + '</b>'; }, text: function (j) { return j.number; } }, { k: 'd', l: 'Date', html: function (j) { return esc(j.date); } },
          { k: 'm', l: 'Description', wrap: true, html: function (j) { return esc(j.memo) + ' ' + chip(j.source, 'mut') + (j.status === 'reversed' ? ' ' + chip('Reversed', 'bad') : ''); } },
          { k: 'l', l: 'Lines', wrap: true, csv: true, html: function (j) { return (by[j.id] || []).slice().sort(function (a, b) { return n(b.debit) - n(a.debit); }).map(function (l) { return '<div style="font-size:.8rem;' + (n(l.credit) ? 'padding-left:18px' : '') + '"><a href="#" onclick="event.stopPropagation();finDrillAcc(\'' + l.account + '\');return false">' + esc(l.account) + '</a> ' + esc(accName(l.account)) + ' <span class="fin-mono">' + (n(l.debit) ? 'Dr ' + n(l.debit).toFixed(2) : 'Cr ' + n(l.credit).toFixed(2)) + '</span>' + (l.party ? ' <span class="muted">' + esc(l.party) + '</span>' : '') + '</div>'; }).join(''); }, text: function (j) { return (by[j.id] || []).map(function (l) { return l.account + (n(l.debit) ? ' Dr ' + l.debit : ' Cr ' + l.credit); }).join('; '); } },
          { k: 'amt', l: 'Amount', num: true, html: function (j) { return m$((by[j.id] || []).reduce(function (s, l) { return s + n(l.debit); }, 0)); }, sort: function (j) { return (by[j.id] || []).reduce(function (s, l) { return s + n(l.debit); }, 0); } },
          { k: 'by', l: 'By', html: function (j) { return esc(j.created_by || ''); } },
          { k: 'a', l: '', csv: false, sortable: false, html: function (j) { return j.status === 'posted' && j.source !== 'reversal' ? '<div class="fin-acts"><button onclick="event.stopPropagation();finReverse(' + j.id + ')">Reverse</button></div>' : ''; } }],
        empty: 'No entry yet.' });
  }
  function accOpts(sel, filter) { return ((F.b && F.b.accounts) || []).filter(function (a) { return a.active !== false && (!filter || filter(a)); }).map(function (a) { return '<option value="' + a.code + '"' + (a.code === sel ? ' selected' : '') + '>' + a.code + ' · ' + esc(a.name) + '</option>'; }).join(''); }
  function entryRow(l) { return '<tr><td><select class="fin-in" data-f="account" onchange="finEntryTot()"><option value="">Account…</option>' + accOpts(l.account) + '</select></td><td><input class="fin-in" data-f="memo" value="' + esc(l.memo || '') + '"></td><td><input class="fin-in" data-f="party" value="' + esc(l.party || '') + '"></td><td><input class="fin-in u" data-f="debit" type="number" step="0.01" value="' + (l.debit || '') + '" oninput="finEntryTot()"></td><td><input class="fin-in u" data-f="credit" type="number" step="0.01" value="' + (l.credit || '') + '" oninput="finEntryTot()"></td><td><button class="btn o s" type="button" onclick="this.closest(\'tr\').remove();finEntryTot()">' + ic('x') + '</button></td></tr>'; }
  window.finEntry = function () {
    log('journal entry opened', '', 'click');
    dlg(ic('book') + ' New journal entry · ' + esc(((F.b && F.b.next) || {}).journal || ''), '<div class="fin-f"><div class="fin-r2"><label>Date<input id="fj-date" type="date" value="' + todayS() + '"></label><label>Description<input id="fj-memo" placeholder="e.g. Owner capital, bank charges, depreciation"></label></div>' +
      '<table class="fin-lines" id="fj-lines"><thead><tr><th>Account</th><th>Line memo</th><th>Party</th><th>Debit</th><th>Credit</th><th></th></tr></thead><tbody>' + entryRow({}) + entryRow({}) + '</tbody></table><div><button class="btn o s" type="button" onclick="document.querySelector(\'#fj-lines tbody\').insertAdjacentHTML(\'beforeend\',finEntryRow())">' + ic('plus') + ' Add line</button></div><p id="fj-tot" class="fin-mono"></p></div>' +
      '<p style="display:flex;gap:8px;justify-content:flex-end"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" id="fj-go" onclick="finEntryGo(this)" disabled>' + ic('check') + ' Post entry</button></p>', true);
  };
  window.finEntryRow = function () { return entryRow({}); };
  function entryLines() { return Array.prototype.map.call(document.querySelectorAll('#fj-lines tbody tr'), function (tr) { var g = function (f) { return tr.querySelector('[data-f="' + f + '"]').value; }; return { account: g('account'), memo: g('memo'), party: g('party'), debit: n(g('debit')), credit: n(g('credit')) }; }).filter(function (l) { return l.account && (l.debit || l.credit); }); }
  window.finEntryTot = function () { var L = entryLines(), d = r2(L.reduce(function (s, l) { return s + l.debit; }, 0)), c = r2(L.reduce(function (s, l) { return s + l.credit; }, 0)), ok = d > 0 && d === c && L.length >= 2; document.getElementById('fj-tot').innerHTML = 'Debit ' + m$(d) + ' · Credit ' + m$(c) + ' · ' + (ok ? '<b class="fin-ok">Balanced</b>' : '<b class="fin-bad">Difference ' + m$(d - c) + '</b>'); document.getElementById('fj-go').disabled = !ok; };
  window.finEntryGo = function (btn) { busy(btn, true); act('journal_post', { date: val('fj-date'), memo: val('fj-memo'), lines: entryLines() }, function () { closeDlg(); toast('Entry posted'); }, 'journal entry').then(function () { busy(btn, false); }); };
  window.finReverse = function (id) { var why = prompt('Reverse this entry? A mirror entry is posted today; the original stays visible.\n\nReason:'); if (!why) return; act('journal_reverse', { id: id, reason: why }, function () { toast('Entry reversed'); }, 'journal reversed'); };
  function ledgerView() {
    var acc = F.ledger || '5120', L = jLines().filter(function (l) { return l.account === acc; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id; });
    var run = 0; L.forEach(function (l) { run = r2(run + n(l.debit) - n(l.credit)); l.run = run; });
    return '<div class="fin-bar"><label style="display:flex;gap:6px;align-items:center;font-weight:700">Account <select class="fin-in" style="width:auto" onchange="finSet(\'ledger\',this.value)">' + accOpts(acc) + '</select></label><span class="sp"></span>' + kp(m$(run), 'Balance', run < 0 ? 'warn' : '', accType(acc)) + '</div>' +
      ttList({ id: 'fin-ledger', page: 'finance', rows: L.slice().reverse(), search: function (l) { return [l.number, l.jmemo, l.memo, l.party].join(' '); }, ph: 'Search memo, party…',
        filters: [{ k: 'month', l: 'Month', opts: lastMonths(12).reverse().map(function (k) { return [k, mLabel(k)]; }), test: function (l, v) { return mk(l.date) === v; } }],
        cols: [{ k: 'd', l: 'Date', html: function (l) { return esc(l.date); } }, { k: 'n', l: 'Entry', html: function (l) { return esc(l.number || ''); } }, { k: 'm', l: 'Description', wrap: true, html: function (l) { return esc(l.memo || l.jmemo) + (l.party ? ' <span class="muted">' + esc(l.party) + '</span>' : ''); } },
          { k: 'dr', l: 'Debit', num: true, html: function (l) { return n(l.debit) ? n(l.debit).toFixed(2) : ''; }, sort: function (l) { return n(l.debit); } }, { k: 'cr', l: 'Credit', num: true, html: function (l) { return n(l.credit) ? n(l.credit).toFixed(2) : ''; }, sort: function (l) { return n(l.credit); } },
          { k: 'b', l: 'Balance', num: true, html: function (l) { return '<b>' + l.run.toFixed(2) + '</b>'; }, sort: function (l) { return l.run; } }],
        empty: 'No movement on this account.' });
  }
  function periodPick() {
    var fy = fyRange(), opts = [['fy', 'Fiscal year ' + fy.label], ['ytd', 'Last 12 months']].concat(lastMonths(12).reverse().map(function (k) { return [k, mLabel(k)]; }));
    return '<select class="fin-in" style="width:auto" onchange="finSet(\'pl\',this.value)">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (F.pl === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function plRange() { var fy = fyRange(); if (F.pl === 'fy') return [fy.from, fy.to, 'Fiscal year ' + fy.label]; if (F.pl === 'ytd') return [lastMonths(12)[0] + '-01', todayS(), 'Last 12 months']; return [F.pl + '-01', monthEnd(F.pl), mLabel(F.pl)]; }
  function trialView() {
    var B = balances(), accs = Object.keys(B).sort(), td = 0, tc = 0;
    var rows = accs.filter(function (c) { return Math.abs(B[c]) > 0.004; }).map(function (c) { var v = B[c]; if (v > 0) td += v; else tc -= v; return ['<a href="#" onclick="finDrillAcc(\'' + c + '\');return false">' + c + '</a>', esc(accName(c)), esc(accType(c)), v > 0 ? v.toFixed(2) : '', v < 0 ? (-v).toFixed(2) : '']; });
    var ok = Math.abs(td - tc) < 0.01;
    return panel(ic('scale') + ' Trial balance · all dates to today', (ok ? note('Debits equal credits: the books balance.') : note('Debits and credits differ by ' + m$(td - tc) + '.', 'bad')) + table([{ l: 'Account' }, { l: 'Name' }, { l: 'Type' }, { l: 'Debit', n: 1 }, { l: 'Credit', n: 1 }], rows, ['', 'Total', '', m$(td), m$(tc)]), '', '<button class="btn o s" onclick="finCsvTable(this)">' + ic('save') + ' CSV</button>');
  }
  window.finCsvTable = function (btn) {
    var t = btn.closest('.panel').querySelector('table'); if (!t) return;
    var rows = Array.prototype.map.call(t.querySelectorAll('tr'), function (tr) { return Array.prototype.map.call(tr.children, function (c) { return c.textContent.trim(); }); });
    if (typeof download === 'function') download('tinytummy-finance-' + todayS() + '.csv', rows); log('export CSV', (btn.closest('.panel').querySelector('h3') || {}).textContent || '', 'click');
  };
  function plView() {
    var R = plRange(), B = balances(R[0], R[1]), inc = [], exp = [];
    Object.keys(B).sort().forEach(function (c) { if (Math.abs(B[c]) < 0.005) return; if (accType(c) === 'income') inc.push([c, -B[c]]); if (accType(c) === 'expense') exp.push([c, B[c]]); });
    var ti = inc.reduce(function (s, x) { return s + x[1]; }, 0), te = exp.reduce(function (s, x) { return s + x[1]; }, 0);
    var cogs = exp.filter(function (x) { return x[0] === '6010'; }).reduce(function (s, x) { return s + x[1]; }, 0);
    var row = function (x) { return { cls: 'ind', c: ['<a href="#" onclick="finDrillAcc(\'' + x[0] + '\');return false">' + x[0] + '</a> ' + esc(accName(x[0])), m$(x[1]), pc(x[1], ti) + '%'] }; };
    var rows = [{ cls: 'h', c: ['Income', '', ''] }].concat(inc.map(row), [{ cls: 'tot', c: ['Total income', m$(ti), '100%'] }, { cls: 'h', c: ['Expenses', '', ''] }], exp.map(row), [{ cls: 'tot', c: ['Total expenses', m$(te), pc(te, ti) + '%'] }, { cls: 'tot', c: ['Gross profit (income − cost of food)', m$(ti - cogs), pc(ti - cogs, ti) + '%'] }, { cls: 'tot', c: ['<b>Net profit</b>', '<b class="' + (ti - te >= 0 ? 'fin-ok' : 'fin-bad') + '">' + m$(ti - te) + '</b>', pc(ti - te, ti) + '%'] }]);
    return panel(ic('bars') + ' Profit & loss · ' + esc(R[2]), table([{ l: 'Account' }, { l: 'Amount', n: 1 }, { l: '% of income', n: 1 }], rows), 'From posted journal entries (' + esc(R[0]) + ' to ' + esc(R[1]) + '). Online-store sales and costs appear once the month is closed.', periodPick() + ' <button class="btn o s" onclick="finCsvTable(this)">' + ic('save') + ' CSV</button>');
  }
  function bsView() {
    var B = balances(null, todayS()), g = { asset: [], liability: [], equity: [] }, pl = 0;
    Object.keys(B).sort().forEach(function (c) { var t = accType(c), v = B[c]; if (Math.abs(v) < 0.005) return; if (t === 'income' || t === 'expense') pl -= v; else g[t].push([c, t === 'asset' ? v : -v]); });
    var s = function (a) { return a.reduce(function (x, y) { return x + y[1]; }, 0); }, ta = s(g.asset), tl = s(g.liability), te = s(g.equity) + pl;
    var row = function (x) { return { cls: 'ind', c: ['<a href="#" onclick="finDrillAcc(\'' + x[0] + '\');return false">' + x[0] + '</a> ' + esc(accName(x[0])), m$(x[1])] }; };
    var rows = [{ cls: 'h', c: ['Assets', ''] }].concat(g.asset.map(row), [{ cls: 'tot', c: ['Total assets', m$(ta)] }, { cls: 'h', c: ['Liabilities', ''] }], g.liability.map(row), [{ cls: 'tot', c: ['Total liabilities', m$(tl)] }, { cls: 'h', c: ['Equity', ''] }], g.equity.map(row), [{ cls: 'ind', c: ['Profit to date (not yet closed to reserves)', m$(pl)] }, { cls: 'tot', c: ['Total equity', m$(te)] }, { cls: 'tot', c: ['<b>Liabilities + equity</b>', '<b>' + m$(tl + te) + '</b>'] }]);
    return panel(ic('building') + ' Balance sheet · ' + todayS(), (Math.abs(ta - tl - te) < 0.01 ? '' : note('Assets and liabilities + equity differ by ' + m$(ta - tl - te) + '.', 'bad')) + table([{ l: 'Account' }, { l: 'Amount', n: 1 }], rows), '', '<button class="btn o s" onclick="finCsvTable(this)">' + ic('save') + ' CSV</button>');
  }
  function vatView() {
    var R = plRange(), L = jLines(R[0], R[1]), out = 0, inn = 0, byRate = {};
    L.forEach(function (l) { if (l.account === '4427') out += n(l.credit) - n(l.debit); if (l.account === '4426') inn += n(l.debit) - n(l.credit); });
    docs().forEach(function (d) { var dd = d10(d.issued_at); if (d.doc_type === 'proforma' || d.status === 'void' || dd < R[0] || dd > R[1]) return; var sg = d.doc_type === 'credit_note' ? -1 : 1; (d.vat_lines && d.vat_lines.length ? d.vat_lines : [{ rate: d.vat_rate, net: d.subtotal, vat: d.vat }]).forEach(function (v) { var k = n(v.rate); byRate[k] = byRate[k] || { net: 0, vat: 0 }; byRate[k].net += sg * n(v.net); byRate[k].vat += sg * n(v.vat); }); });
    var cn = docs().filter(function (d) { var dd = d10(d.issued_at); return d.doc_type === 'credit_note' && dd >= R[0] && dd <= R[1]; });
    return panel(ic('receipt') + ' VAT return · ' + esc(R[2]), '<div class="fin-kpis">' + kp(m$(out), 'VAT collected (4427)') + kp(m$(inn), 'VAT paid on purchases (4426)') + kp(m$(out - inn), out - inn >= 0 ? 'VAT to pay' : 'VAT credit', out - inn > 0 ? 'bad' : 'ok') + kp(cn.length + ' · ' + m$(cn.reduce(function (s, d) { return s + n(d.vat); }, 0)), 'Credit notes (VAT reversed)') + '</div>' +
      '<h3>Invoices and credit notes by VAT rate</h3>' + table([{ l: 'Rate' }, { l: 'Net', n: 1 }, { l: 'VAT', n: 1 }], Object.keys(byRate).sort().map(function (k) { return [k + '%', m$(byRate[k].net), m$(byRate[k].vat)]; })) +
      '<p class="muted" style="font-size:.82rem">The journal figures include the online-store sales once the month is closed. Credit notes always reverse their VAT, so a cancelled invoice is netted out in the period of the credit note.</p>', '', periodPick() + ' <button class="btn o s" onclick="finCsvTable(this)">' + ic('save') + ' CSV</button>');
  }
  function coaView() {
    var B = balances(), A = (F.b && F.b.accounts) || [];
    return '<div class="fin-bar"><button class="btn p s" onclick="finAcc()">' + ic('plus') + ' New account</button></div>' + ttList({ id: 'fin-coa', page: 'finance', rows: A, search: function (a) { return a.code + ' ' + a.name; }, ph: 'Search account…',
      filters: [{ k: 't', l: 'Type', opts: [['asset', 'Assets'], ['liability', 'Liabilities'], ['equity', 'Equity'], ['income', 'Income'], ['expense', 'Expenses']], test: function (a, v) { return a.type === v; } }],
      cols: [{ k: 'c', l: 'Number', html: function (a) { return '<b>' + esc(a.code) + '</b>'; }, text: function (a) { return a.code; } }, { k: 'n', l: 'Name', html: function (a) { return esc(a.name) + (a.system ? ' ' + chip('system', 'mut') : '') + (a.active === false ? ' ' + chip('inactive', 'bad') : ''); }, text: function (a) { return a.name; } },
        { k: 't', l: 'Type', html: function (a) { return esc(a.type); } }, { k: 'b', l: 'Balance', num: true, html: function (a) { return m$(B[a.code] || 0); }, sort: function (a) { return B[a.code] || 0; } },
        { k: 'a', l: '', csv: false, sortable: false, html: function (a) { return '<div class="fin-acts"><button onclick="event.stopPropagation();finAcc(\'' + a.code + '\')">Edit</button></div>'; } }],
      onRow: function (a) { return "finDrillAcc('" + a.code + "')"; } });
  }
  window.finAcc = function (c) {
    var a = ((F.b && F.b.accounts) || []).filter(function (x) { return x.code === c; })[0] || { type: 'expense', active: true };
    dlg(ic('book') + (c ? ' Account ' + esc(c) : ' New account'), '<div class="fin-f"><div class="fin-r3"><label>Number<input id="fa-code" value="' + esc(a.code || '') + '"' + (c ? ' readonly' : '') + ' placeholder="e.g. 6280"></label><label>Name<input id="fa-name" value="' + esc(a.name || '') + '"></label><label>Type<select id="fa-type"' + (a.system ? ' disabled' : '') + '>' + ['asset', 'liability', 'equity', 'income', 'expense'].map(function (t) { return '<option' + (a.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label></div>' +
      '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="fa-act"' + (a.active !== false ? ' checked' : '') + '> Active</label><p class="muted" style="font-size:.8rem">Lebanese plan: 1 equity, 2 fixed assets, 3 stock, 4 third parties, 5 cash & bank, 6 expenses, 7 income.</p></div>' +
      '<p style="display:flex;gap:8px;justify-content:flex-end"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" onclick="finAccGo()">' + ic('save') + ' Save</button></p>');
  };
  window.finAccGo = function () { act('account_save', { code: val('fa-code').trim(), name: val('fa-name').trim(), type: val('fa-type'), active: val('fa-act') }, function () { closeDlg(); toast('Account saved'); }, 'account saved'); };

  /* month close: amounts computed from the store, the suppliers module, Analytics costs and monthly figures */
  function closeData(k) {
    var orders = ((F.sh && F.sh.orders) || []).filter(function (o) { return mk(o.created_at) === k && !o.cancelled_at && ['VOIDED', 'REFUNDED'].indexOf(String(o.financial_status || '').toUpperCase()) < 0; });
    var T = S().tax || {}, rate = n(T.vat_rate) / 100, gross = orders.reduce(function (s, o) { return s + n(o.total_price || o.total); }, 0);
    var vat = T.prices_include_vat !== false ? gross - gross / (1 + rate) : gross * rate, net = gross - vat;
    var C = S().costs || {}, food = net * n(C.default_food_cost_pct || 35) / 100;
    var sup = (typeof store === 'function' ? store('sup_invoices').all() : []).filter(function (v) { return mk(v.date) === k; });
    var supT = sup.reduce(function (s, v) { return s + (v.lines || []).reduce(function (t, l) { return t + (l.amount != null ? n(l.amount) : n(l.qty) * n(l.cost)); }, 0); }, 0);
    var mon = ((F.st && F.st.monthly) || []).filter(function (m) { return m.month === k; });
    var mkt = mon.filter(function (m) { return m.kind === 'marketing'; }).reduce(function (s, m) { return s + n(m.amount); }, 0);
    var opx = mon.filter(function (m) { return m.kind === 'opex' && !/salar/i.test(m.label || ''); }).reduce(function (s, m) { return s + n(m.amount); }, 0);
    return [
      { kind: 'shopify_sales', l: 'Online-store sales', a: r2(gross), v: r2(vat), d: orders.length + ' paid order(s) · VAT ' + m$(vat) + ' · Dr 5123 / Cr 7010 + 4427' },
      { kind: 'shopify_fees', l: 'Online-store payment fees', a: r2(gross * n(C.payment_fee_pct) / 100), v: 0, d: n(C.payment_fee_pct) + '% of sales (Analytics → Settings) · Dr 6270 / Cr 5123' },
      { kind: 'cost_of_sales', l: 'Cost of food sold', a: r2(food), v: 0, d: 'Food cost ' + n(C.default_food_cost_pct || 35) + '% of net sales, or your count · Dr 6010 / Cr 3100' },
      { kind: 'purchases', l: 'Supplier invoices', a: r2(supT * (1 + rate)), v: r2(supT * rate), d: sup.length + ' invoice(s) in Suppliers · VAT ' + m$(supT * rate) + ' recoverable · Dr 3100 + 4426 / Cr 4010' },
      { kind: 'marketing', l: 'Marketing', a: r2(mkt), v: 0, d: 'Monthly figures in Analytics · Dr 6230 / Cr bank', acc: true },
      { kind: 'opex', l: 'Operating costs (rent, utilities…)', a: r2(opx), v: 0, d: 'Monthly figures without salaries (Payroll posts those) · Dr 6100 / Cr bank', acc: true }
    ];
  }
  function closeView() {
    var k = F.closeMonth || prevMonth(), J = (F.b && F.b.journal) || [], rows = closeData(k), lock = (S().fiscal || {}).lock_before;
    var posted = function (kind) { return J.filter(function (j) { return j.source_key === 'close:' + k + ':' + kind && j.status === 'posted'; })[0]; };
    var pay = ((F.b && F.b.payroll) || []).filter(function (p) { return p.month === k && p.status === 'posted'; });
    var all = rows.every(function (r) { return posted(r.kind) || !(r.a > 0); }), nextM = (function () { var d = new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)), 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-01'; })();
    return '<div class="fin-bar"><label style="display:flex;gap:6px;align-items:center;font-weight:700">Month <select class="fin-in" style="width:auto" onchange="finSet(\'closeMonth\',this.value)">' + lastMonths(12).reverse().map(function (m) { return '<option value="' + m + '"' + (m === k ? ' selected' : '') + '>' + mLabel(m) + '</option>'; }).join('') + '</select></label></div>' +
      panel(ic('checksq') + ' Close ' + mLabel(k), '<ol class="fin-steps"><li>Check and post each line below (amounts are proposed from the store, Suppliers and Analytics; you can change them). Each line posts once.</li><li>Post the salaries in <a href="#" onclick="finTab(\'payroll\');return false">Payroll</a> (' + pay.length + ' line(s) posted for this month).</li><li>Check the trial balance and the VAT return, then lock the month so nothing can be posted before ' + nextM + '.</li></ol>' +
        table([{ l: 'Step' }, { l: 'How it is computed' }, { l: 'Amount', n: 1 }, { l: 'VAT', n: 1 }, { l: '' }], rows.map(function (r) {
          var p = posted(r.kind);
          return ['<b>' + esc(r.l) + '</b>', '<span class="muted" style="font-size:.8rem">' + esc(r.d) + '</span>', p ? m$(r.a) : '<input class="fin-in u" id="fc-a-' + r.kind + '" type="number" step="0.01" value="' + r.a + '">', p ? m$(r.v) : (r.v || r.kind === 'shopify_sales' || r.kind === 'purchases' ? '<input class="fin-in u" id="fc-v-' + r.kind + '" type="number" step="0.01" value="' + r.v + '">' : ''),
            p ? chip('Posted ' + (p.number || ''), 'ok') : '<button class="btn p s" onclick="finClosePost(\'' + k + '\',\'' + r.kind + '\',this)">Post</button>'];
        })) +
        '<p style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">' + (lock && lock >= nextM ? chip('Locked before ' + lock, 'ok') : '<button class="btn ' + (all ? 'p' : 'o') + '" onclick="finLock(\'' + nextM + '\')">' + ic('lock') + ' Lock ' + mLabel(k) + '</button>') + '</p>');
  }
  window.finClosePost = function (k, kind, btn) {
    var a = n(val('fc-a-' + kind)), v = n(val('fc-v-' + kind)); if (!(a > 0)) { toast('Nothing to post'); return; }
    if (!confirm('Post ' + m$(a) + ' for ' + mLabel(k) + '?')) return; busy(btn, true);
    act('close_post', { month: k, kind: kind, amount: a, vat: v }, function () { toast('Posted'); }, 'month close ' + kind).then(function () { busy(btn, false); });
  };
  window.finLock = function (d) { if (!confirm('Lock the books before ' + d + '? No entry can be posted earlier afterwards (a super admin can move the date in Settings).')) return; var f = Object.assign({}, S().fiscal || {}, { lock_before: d }); saveSetting('fiscal', f, 'books locked before ' + d); };

  /* ═════ PAYROLL ═════ */
  function nssfOf(P, gross) {
    var base = n(P.nssf_ceiling) > 0 ? Math.min(gross, n(P.nssf_ceiling)) : gross;
    var f = function (mode, pct, flat) { return mode === 'flat' ? r2(flat) : r2(base * n(pct) / 100); };
    return { ee: f(P.nssf_employee_mode, P.nssf_employee_pct, P.nssf_employee_flat), er: f(P.nssf_employer_mode, P.nssf_employer_pct, P.nssf_employer_flat) };
  }
  function nssfLabel(P) {
    var one = function (mode, pct, flat) { return mode === 'flat' ? m$(flat) + ' flat' : n(pct) + '%'; };
    return 'NSSF ' + one(P.nssf_employee_mode, P.nssf_employee_pct, P.nssf_employee_flat) + ' employee · ' + one(P.nssf_employer_mode, P.nssf_employer_pct, P.nssf_employer_flat) + ' employer' + (n(P.nssf_ceiling) > 0 ? ' · % on salary up to ' + m$(P.nssf_ceiling) : '');
  }
  function payrollTab() {
    var k = F.payMonth || prevMonth(), P = S().payroll || {}, staff = (typeof store === 'function' ? store('staff').all() : []).filter(function (u) { return u.active !== false; });
    var hist = (F.b && F.b.payroll) || [], last = {}; hist.slice().reverse().forEach(function (p) { if (p.status === 'posted') last[p.employee] = p; });
    var done = {}; hist.forEach(function (p) { if (p.month === k && p.status === 'posted') done[p.employee] = p; });
    var rows = staff.map(function (u) { var l = last[u.name] || {}, d = done[u.name]; return '<tr data-emp="' + esc(u.name) + '" data-role="' + esc(u.role || '') + '"' + (d ? ' class="muted"' : '') + '><td><b>' + esc(u.name) + '</b><div class="muted" style="font-size:.75rem">' + esc(u.role || '') + '</div></td>' +
      (d ? '<td class="n">' + m$(d.gross) + '</td><td class="n">' + m$(d.allowances) + '</td><td class="n">' + n(d.hours) + '</td><td class="n">' + m$(d.other_deductions) + '</td><td class="n">' + m$(d.nssf_employee) + '</td><td class="n">' + m$(d.nssf_employer) + '</td><td class="n"><b>' + m$(d.net) + '</b></td><td>' + chip('Paid', 'ok') + '</td>'
        : '<td><input class="fin-in u" data-f="gross" type="number" step="0.01" value="' + (l.gross || '') + '" oninput="finPayCalc()"></td><td><input class="fin-in u" data-f="allowances" type="number" step="0.01" value="' + (l.allowances || '') + '" oninput="finPayCalc()"></td><td><input class="fin-in q" data-f="hours" type="number" step="0.5" value="' + (l.hours || '') + '"></td><td><input class="fin-in u" data-f="other_deductions" type="number" step="0.01" value="" oninput="finPayCalc()"></td><td><input class="fin-in u" data-f="nssf_employee" type="number" step="0.01" placeholder="auto" title="Leave empty for the rule in Settings, or type this person’s amount" oninput="finPayCalc()"></td><td><input class="fin-in u" data-f="nssf_employer" type="number" step="0.01" placeholder="auto" title="Leave empty for the rule in Settings, or type this person’s amount" oninput="finPayCalc()"></td><td class="n" data-net></td><td><input type="checkbox" data-f="on"' + (l.gross ? ' checked' : '') + ' onchange="finPayCalc()" aria-label="Include"></td>') + '</tr>'; }).join('');
    setTimeout(function () { if (window.finPayCalc) finPayCalc(); }, 0);
    var list = ttList({ id: 'fin-payroll', page: 'finance', rows: hist, search: function (p) { return p.employee + ' ' + p.role + ' ' + p.month; }, ph: 'Search employee, month…',
      filters: [{ k: 'm', l: 'Month', opts: lastMonths(12).reverse().map(function (x) { return [x, mLabel(x)]; }), test: function (p, v) { return p.month === v; } }, { k: 'st', l: 'Status', opts: [['posted', 'Posted'], ['reversed', 'Reversed']], test: function (p, v) { return p.status === v; } }],
      cols: [{ k: 'm', l: 'Month', html: function (p) { return esc(p.month); } }, { k: 'e', l: 'Employee', html: function (p) { return esc(p.employee); } }, { k: 'g', l: 'Gross', num: true, html: function (p) { return m$(p.gross); }, sort: function (p) { return n(p.gross); } }, { k: 'al', l: 'Allowances', num: true, html: function (p) { return m$(p.allowances); } },
        { k: 'ee', l: 'NSSF employee', num: true, html: function (p) { return m$(p.nssf_employee); } }, { k: 'er', l: 'NSSF employer', num: true, html: function (p) { return m$(p.nssf_employer); } }, { k: 'n', l: 'Net paid', num: true, html: function (p) { return '<b>' + m$(p.net) + '</b>'; }, sort: function (p) { return n(p.net); } },
        { k: 'c', l: 'Total cost', num: true, html: function (p) { return m$(n(p.gross) + n(p.allowances) + n(p.nssf_employer)); }, sort: function (p) { return n(p.gross) + n(p.allowances) + n(p.nssf_employer); } },
        { k: 's', l: 'Status', html: function (p) { return p.status === 'posted' ? chip('Posted', 'ok') : chip('Reversed', 'mut'); } }, { k: 'a', l: '', csv: false, sortable: false, html: function (p) { return p.status === 'posted' ? '<div class="fin-acts"><button onclick="event.stopPropagation();finPayRev(' + p.id + ')">Reverse</button></div>' : ''; } }],
      foot: function (r) { var p = r.filter(function (x) { return x.status === 'posted'; }); return '<tr><th colspan="2">' + p.length + ' posted</th><th class="num">' + m$(p.reduce(function (s, x) { return s + n(x.gross); }, 0)) + '</th><th></th><th></th><th class="num">' + m$(p.reduce(function (s, x) { return s + n(x.nssf_employer); }, 0)) + '</th><th class="num">' + m$(p.reduce(function (s, x) { return s + n(x.net); }, 0)) + '</th><th class="num">' + m$(p.reduce(function (s, x) { return s + n(x.gross) + n(x.allowances) + n(x.nssf_employer); }, 0)) + '</th><th colspan="2"></th></tr>'; },
      empty: 'No salary posted yet.' });
    return '<div class="fin-bar"><label style="display:flex;gap:6px;align-items:center;font-weight:700">Month <select class="fin-in" style="width:auto" onchange="finSet(\'payMonth\',this.value)">' + lastMonths(12).reverse().map(function (m) { return '<option value="' + m + '"' + (m === k ? ' selected' : '') + '>' + mLabel(m) + '</option>'; }).join('') + '</select></label><span class="sp"></span><span class="muted" style="font-size:.82rem">' + esc(nssfLabel(P)) + ' · paid from ' + esc(accName(P.default_paid_from || '5120')) + ' (Settings → Payroll)</span></div>' +
      panel(ic('users') + ' Salaries · ' + mLabel(k), '<div class="tbl-scroll"><table class="fin-lines" id="fp-rows"><thead><tr><th>Employee</th><th>Gross salary</th><th>Allowances</th><th>Hours</th><th>Other deductions</th><th class="n">NSSF employee</th><th class="n">NSSF employer</th><th class="n">Net to pay</th><th>Include</th></tr></thead><tbody>' + (rows || '<tr><td colspan="9" class="muted">No staff in Team & Access.</td></tr>') + '</tbody></table></div>' +
        '<p id="fp-tot" class="fin-mono" style="margin-top:8px"></p><p style="display:flex;gap:8px;justify-content:flex-end"><button class="btn p" onclick="finPayPost(\'' + k + '\',this)">' + ic('check') + ' Post salaries for ' + mLabel(k) + '</button></p>',
        'Staff from Team & Access; amounts start from each person’s last salary. NSSF follows Settings → Payroll (% or flat); type an amount in an NSSF cell to use it for that person this month. Posting writes Dr 6410 salaries + 6450 employer NSSF / Cr 4310 NSSF payable + the paying account. Labour cost feeds Performance.') + list;
  }
  window.finPayCalc = function () {
    var P = S().payroll || {}, tg = 0, tn = 0, tc = 0;
    document.querySelectorAll('#fp-rows tbody tr[data-emp]').forEach(function (tr) {
      var g = function (f) { var e = tr.querySelector('[data-f="' + f + '"]'); return e ? (e.type === 'checkbox' ? e.checked : n(e.value)) : null; }; if (g('gross') === null) return;
      var gr = g('gross'), al = g('allowances'), auto = nssfOf(P, gr), ie = tr.querySelector('[data-f="nssf_employee"]'), ir = tr.querySelector('[data-f="nssf_employer"]');
      ie.placeholder = auto.ee.toFixed(2); ir.placeholder = auto.er.toFixed(2);
      var ee = ie.value !== '' ? r2(ie.value) : auto.ee, er = ir.value !== '' ? r2(ir.value) : auto.er, net = r2(gr + al - ee - g('other_deductions'));
      tr.querySelector('[data-net]').innerHTML = '<b>' + net.toFixed(2) + '</b>';
      if (g('on') && gr + al > 0) { tg += gr + al; tn += net; tc += gr + al + er; }
    });
    var t = document.getElementById('fp-tot'); if (t) t.innerHTML = 'Selected: gross ' + m$(tg) + ' · net to pay <b>' + m$(tn) + '</b> · total employer cost <b>' + m$(tc) + '</b>';
  };
  window.finPayPost = function (k, btn) {
    var rows = Array.prototype.map.call(document.querySelectorAll('#fp-rows tbody tr[data-emp]'), function (tr) { var g = function (f) { var e = tr.querySelector('[data-f="' + f + '"]'); return e ? (e.type === 'checkbox' ? e.checked : e.value) : null; }; if (g('gross') === null || !g('on')) return null; return { employee: tr.dataset.emp, role: tr.dataset.role, gross: n(g('gross')), allowances: n(g('allowances')), hours: n(g('hours')), other_deductions: n(g('other_deductions')), nssf_employee: g('nssf_employee') === '' ? undefined : n(g('nssf_employee')), nssf_employer: g('nssf_employer') === '' ? undefined : n(g('nssf_employer')) }; }).filter(function (r) { return r && r.gross + r.allowances > 0; });
    if (!rows.length) { toast('Tick at least one person with a salary'); return; }
    if (!confirm('Post ' + rows.length + ' salary line(s) for ' + mLabel(k) + '?')) return; busy(btn, true);
    act('payroll_post', { month: k, rows: rows }, function (d) { toast((d.rows || []).length + ' salary line(s) posted'); }, 'payroll posted').then(function () { busy(btn, false); });
  };
  window.finPayRev = function (id) { if (!confirm('Reverse this salary line? Its journal entry is reversed and you can post it again.')) return; act('payroll_reverse', { id: id }, function () { toast('Salary line reversed'); }, 'payroll reversed'); };

  /* ═════ PERFORMANCE ═════ */
  function performanceTab() {
    var months = lastMonths(6), M = months.map(monthPL), last3 = M.slice(-3);
    var sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
    var inc = sum(last3, function (x) { return x.inc; }), lab = sum(last3, function (x) { return x.labour; }), food = sum(last3, function (x) { return x.food; }), exp = sum(last3, function (x) { return x.exp; });
    var pay = ((F.b && F.b.payroll) || []).filter(function (p) { return p.status === 'posted' && months.slice(-3).indexOf(p.month) >= 0; });
    var heads = {}; pay.forEach(function (p) { heads[p.employee] = 1; }); var hc = Object.keys(heads).length || ((typeof store === 'function' ? store('staff').all() : []).length) || 1;
    var hours = sum(pay, function (p) { return n(p.hours); });
    var inv = allInv().filter(function (d) { return d.status !== 'void' && d10(d.issued_at) >= months[3] + '-01'; }), invT = sum(inv, function (d) { return n(d.total); });
    var paidT = sum(inv, function (d) { return n(d.amount_paid); }), credT = sum(docs().filter(function (d) { return d.doc_type === 'credit_note' && d10(d.issued_at) >= months[3] + '-01'; }), function (d) { return n(d.total); });
    var ar = sum(allOpen(), bal), dso = invT ? Math.round(ar / (invT / 90)) : 0;
    var orders = typeof store === 'function' ? store('orders').all() : [], o90 = orders.filter(function (o) { return (o.created || '') >= months[3] + '-01'; });
    var deliv = o90.filter(function (o) { return o.status === 'delivered'; }).length, kitchen = (typeof store === 'function' ? store('staff').all() : []).filter(function (u) { return u.role === 'kitchen'; }).length || 1;
    var shopN = ((F.sh && F.sh.orders) || []).filter(function (o) { return d10(o.created_at) >= months[3] + '-01' && !o.cancelled_at; }).length;
    var labP = pc(lab, inc), foodP = pc(food, inc), prime = pc(lab + food, inc);
    var g = '<div class="fin-gauge">' + gauge(labP, 60, labP + '%', 'Labour cost % of revenue', labP <= 30) + gauge(foodP, 60, foodP + '%', 'Food cost % of revenue', foodP <= 35) + gauge(prime, 100, prime + '%', 'Prime cost (labour + food)', prime <= 65) +
      gauge(pc(paidT, invT), 100, pc(paidT, invT) + '%', 'Collection rate (90 d)', pc(paidT, invT) >= 80) + gauge(Math.min(dso, 90), 90, dso + ' d', 'DSO — days to get paid', dso <= 30) + gauge(pc(credT, invT), 20, pc(credT, invT) + '%', 'Credit-note rate', pc(credT, invT) <= 3) + '</div>';
    var k = '<div class="fin-kpis">' + kp(m$(inc / hc), 'Revenue per employee', '', '3 months · ' + hc + ' people') + kp(hours ? m$(lab / hours) : '—', 'Labour cost per hour', '', hours ? hours + ' h paid' : 'Enter hours in Payroll') + kp(hours ? m$(inc / hours) : '—', 'Revenue per labour hour') +
      kp(String(shopN + o90.length), 'Orders · 90 days', '', shopN + ' online · ' + o90.length + ' in Orders') + kp(String(Math.round((shopN + o90.length) / 3 / kitchen)), 'Orders per kitchen person / month', '', kitchen + ' kitchen staff') + kp(pc(deliv, o90.length) + '%', 'Orders delivered', pc(deliv, o90.length) >= 90 ? 'ok' : 'warn', deliv + ' of ' + o90.length) + kp(m$(inc - exp), 'Net profit · 3 months', inc - exp >= 0 ? 'ok' : 'bad') + '</div>';
    var ch = combo('perf', M.map(function (x) { return { k: x.k, label: mLabel(x.k), short: mShort(x.k), v: { lab: pc(x.labour, x.inc), food: pc(x.food, x.inc), prime: pc(x.labour + x.food, x.inc) } }; }),
      [{ k: 'lab', l: 'Labour %', c: '#3a5ba8' }, { k: 'food', l: 'Food cost %', c: '#f0b64b' }, { k: 'prime', l: 'Prime cost %', c: '#a33b3b', type: 'line' }], { h: 220, title: 'Cost ratios by month', click: function (p) { return "finDrillMonth('" + p.k + "')"; } }).replace(/\$/g, '');
    var costMix = hbars([{ l: 'Food (6010)', v: food, c: '#f0b64b' }, { l: 'Salaries + NSSF', v: lab, c: '#3a5ba8' }, { l: 'Marketing (6230)', v: sum(last3, function (x) { return balances(x.k + '-01', monthEnd(x.k))['6230'] || 0; }), c: '#7a4aa8' }, { l: 'Operating (6100)', v: sum(last3, function (x) { return balances(x.k + '-01', monthEnd(x.k))['6100'] || 0; }), c: '#64808e' }, { l: 'Bank & card fees (6270)', v: sum(last3, function (x) { return balances(x.k + '-01', monthEnd(x.k))['6270'] || 0; }), c: '#b5531f' }]);
    return note('From the journal over the last 3 closed months: revenue, cost of food (month close), salaries (Payroll), and kitchen output from Orders. Targets used for the colours: labour ≤ 30%, food ≤ 35%, prime ≤ 65%, DSO ≤ 30 days.') + g + k +
      '<div class="fin-2">' + panel(ic('bars') + ' Cost ratios · 6 months', ch, 'Percent of revenue. Click a month for its entries.') + panel(ic('scale') + ' Where the money goes · 3 months', costMix) + '</div>';
  }

  /* ═════ SETTINGS ═════ */
  function saveSetting(key, value, label) { return act('save_settings', { key: key, value: value }, function () { toast('Saved'); }, label || 'settings saved: ' + key); }
  function fld(id, label, v, type, hint, extra) { return '<label>' + label + (hint ? ' <small>' + hint + '</small>' : '') + '<input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (extra || '') + '></label>'; }
  function cb(id, label, on) { return '<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '> ' + label + '</label>'; }
  function nssfRow(k, label, hint, mode, pct, flat) {
    var flatOn = mode === 'flat';
    return '<div class="fin-r3" style="align-items:end"><label>' + label + ' <small>' + hint + '</small><select id="py-' + k + '-m" onchange="finNssfMode(\'' + k + '\')"><option value="pct"' + (flatOn ? '' : ' selected') + '>Percentage of salary</option><option value="flat"' + (flatOn ? ' selected' : '') + '>Flat amount per person</option></select></label>' +
      '<label id="py-' + k + '-pl"' + (flatOn ? ' style="display:none"' : '') + '>Rate (%)<input id="py-' + k + '" type="number" step="0.01" min="0" value="' + n(pct) + '"></label><label id="py-' + k + '-fl"' + (flatOn ? '' : ' style="display:none"') + '>Amount per month ($)<input id="py-' + k + '-f" type="number" step="0.01" min="0" value="' + n(flat) + '"></label></div>';
  }
  window.finNssfMode = function (k) { var f = val('py-' + k + '-m') === 'flat'; document.getElementById('py-' + k + '-pl').style.display = f ? 'none' : ''; document.getElementById('py-' + k + '-fl').style.display = f ? '' : 'none'; };
  function settingsTab() {
    var s = S(), c = s.company || {}, fs = s.fiscal || {}, R = s.rules || {}, T = s.tax || {}, E = s.email || {}, P = s.payroll || {}, Pay = s.payments || {}, NB = s.numbering || {}, nx = (F.b && F.b.next) || {};
    var fy = fyRange(), ready = F.st && F.st.montypay && F.st.montypay.ready;
    var num = Object.keys(NB).map(function (k) { var x = NB[k]; return '<tr><td><b>' + esc({ invoice: 'Invoice', credit_note: 'Credit note', proforma: 'Proforma', receipt: 'Receipt', journal: 'Journal entry', customer: 'Customer' }[k] || k) + '</b></td><td><input class="fin-in" style="width:80px" id="nb-p-' + k + '" value="' + esc(x.prefix) + '" oninput="finNumPv(\'' + k + '\')"></td><td><input class="fin-in" id="nb-t-' + k + '" value="' + esc(x.pattern) + '" oninput="finNumPv(\'' + k + '\')"></td><td><input class="fin-in q" type="number" min="1" max="9" id="nb-d-' + k + '" value="' + x.pad + '" oninput="finNumPv(\'' + k + '\')"></td><td><select class="fin-in" id="nb-r-' + k + '" onchange="finNumPv(\'' + k + '\')"><option value="fiscal"' + (x.reset === 'fiscal' ? ' selected' : '') + '>Each fiscal year</option><option value="never"' + (x.reset === 'never' ? ' selected' : '') + '>Never</option></select></td><td><b id="nb-pv-' + k + '">' + esc(nx[k] || '') + '</b></td><td><button class="btn o s" onclick="finSetNext(\'' + k + '\')">Set next…</button></td></tr>'; }).join('');
    var meth = (s.methods || []).map(function (m, i) { return '<tr><td><code>' + esc(m.code) + '</code></td><td><input class="fin-in" id="me-l-' + i + '" value="' + esc(m.label) + '"></td><td><select class="fin-in" id="me-a-' + i + '">' + accOpts(m.account, function (a) { return /^5/.test(a.code); }) + '</select></td><td><input class="fin-in q" type="number" step="0.01" id="me-f-' + i + '" value="' + n(m.fee_pct) + '"></td><td><input type="checkbox" id="me-e-' + i + '"' + (m.enabled !== false ? ' checked' : '') + '></td></tr>'; }).join('');
    var rates = (T.rates || []).map(function (r, i) { return '<tr><td><input class="fin-in q" id="vr-c-' + i + '" value="' + esc(r.code) + '"></td><td><input class="fin-in" id="vr-l-' + i + '" value="' + esc(r.label) + '"></td><td><input class="fin-in q" type="number" step="0.01" id="vr-r-' + i + '" value="' + n(r.rate) + '"></td></tr>'; }).join('') + '<tr><td><input class="fin-in q" id="vr-c-new" placeholder="code"></td><td><input class="fin-in" id="vr-l-new" placeholder="New rate label"></td><td><input class="fin-in q" type="number" step="0.01" id="vr-r-new"></td></tr>';
    var MS = MN.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (n(fs.start_month || 1) === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('');
    var btn = function (fn) { return '<p><button class="btn p s" onclick="' + fn + '">' + ic('save') + ' Save</button></p>'; };
    return '<div class="fin-2e">' +
      panel(ic('history') + ' Fiscal year', '<div class="fin-f"><div class="fin-r2"><label>Starts on month<select id="fy-m">' + MS + '</select></label>' + fld('fy-d', 'Day', fs.start_day || 1, 'number', '', ' min="1" max="28"') + '</div>' +
        fld('fy-lock', 'Books locked before', fs.lock_before || '', 'date', 'nothing can be posted before this date') + '<p class="muted" style="font-size:.82rem">Current fiscal year: <b>' + esc(fy.label) + '</b> (' + esc(fy.from) + ' → ' + esc(fy.to) + '). Lebanese companies usually use the calendar year (1 January). A year starting another month is labelled like 2026-27. Changing the start month applies to new numbers and reports; issued documents keep their numbers.</p>' + btn('finSaveFiscal()') + '</div>') +
      panel(ic('building') + ' Company (printed on every document)', '<div class="fin-f">' + fld('co-n', 'Legal name', c.legal_name) + '<div class="fin-r2">' + fld('co-v', 'VAT / MOF no.', c.vat_no) + fld('co-p', 'Phone', c.phone) + '</div>' + fld('co-a', 'Address', c.address) + fld('co-e', 'Email', c.email) + fld('co-f', 'Footer', c.footer) + btn('finSaveCompany()') + '</div>') + '</div>' +
      panel(ic('clipboard') + ' Document numbering', '<div class="tbl-scroll"><table class="fin-lines"><thead><tr><th>Document</th><th>Prefix</th><th>Pattern</th><th>Digits</th><th>Restart at 1</th><th>Next number</th><th></th></tr></thead><tbody>' + num + '</tbody></table></div>' +
        '<p class="muted" style="font-size:.82rem">Pattern fields: <code>{PREFIX}</code> <code>{FY}</code> (fiscal year, e.g. 2026 or 2026-27) <code>{YYYY}</code> <code>{YY}</code> <code>{SEQ}</code>. Examples: <code>{PREFIX}-{FY}-{SEQ}</code> → TT-2026-00001 · <code>{PREFIX}/{YY}/{SEQ}</code> → INV/26/0001 · <code>{PREFIX}{SEQ}</code> → TT00001. Numbers are never reused or skipped back. “Set next” jumps forward only (e.g. to continue from your old invoice book).</p>' + btn('finSaveNumbering()')) +
      '<div class="fin-2e">' +
      panel(ic('shield') + ' Rules', '<div class="fin-f">' + cb('ru-zero', 'Block invoices with amount 0', R.block_zero !== false) + cb('ru-void', 'Allow voiding an issued invoice (not recommended: use a credit note so the VAT stays traceable)', !!R.allow_void) +
        '<div class="fin-r2">' + fld('ru-due', 'Payment terms (days to due date)', R.due_days, 'number') + fld('ru-pf', 'Proforma valid for (days)', R.proforma_valid_days, 'number') + '</div>' + btn('finSaveRules()') + '</div>') +
      panel(ic('receipt') + ' VAT', '<div class="fin-f"><div class="fin-r2">' + fld('vt-rate', 'Standard VAT rate (%)', T.vat_rate, 'number') + '<label>Period<select id="vt-per"><option value="monthly"' + (T.vat_period !== 'quarterly' ? ' selected' : '') + '>Monthly</option><option value="quarterly"' + (T.vat_period === 'quarterly' ? ' selected' : '') + '>Quarterly</option></select></label></div>' + cb('vt-incl', 'Prices include VAT', T.prices_include_vat !== false) +
        '<table class="fin-lines"><thead><tr><th>Code</th><th>Rate name</th><th>%</th></tr></thead><tbody>' + rates + '</tbody></table><p class="muted" style="font-size:.8rem">Each invoice line chooses its rate; the invoice shows VAT per rate. Changing a rate never changes issued documents.</p>' + btn('finSaveVat()') + '</div>') + '</div>' +
      panel(ic('wallet') + ' Payment methods', '<div class="tbl-scroll"><table class="fin-lines"><thead><tr><th>Code</th><th>Name</th><th>Money goes to account</th><th>Fee %</th><th>On</th></tr></thead><tbody>' + meth + '</tbody></table></div><p class="muted" style="font-size:.82rem">The fee % proposes the fee kept by the provider when a payment is recorded (posted to 6270).</p>' + btn('finSaveMethods()')) +
      '<div class="fin-2e">' +
      panel(ic('mail') + ' Email', '<div class="fin-f">' + (F.b && F.b.email_ready ? note('Email service connected.') : note('Sending needs the <code>BREVO_API_KEY</code> secret on the server and a verified sender address.', 'warn')) + '<div class="fin-r2">' + fld('em-n', 'Sender name', E.sender_name) + fld('em-e', 'Sender email', E.sender_email, 'email', 'verified in Brevo') + '</div>' + fld('em-r', 'Reply-to', E.reply_to, 'email') +
        fld('em-d', 'Reminder days after due date (1st, 2nd, final)', (E.reminder_days || [3, 10, 30]).join(', '), 'text', 'e.g. 3, 10, 30') + '<p class="muted" style="font-size:.8rem">Texts of the emails: Collections → Email templates.</p>' + btn('finSaveEmail()') + '</div>') +
      panel(ic('users') + ' Payroll', '<div class="fin-f">' + nssfRow('ee', 'NSSF employee share', 'taken from the salary', P.nssf_employee_mode, P.nssf_employee_pct, P.nssf_employee_flat) + nssfRow('er', 'NSSF employer share', 'paid by the company on top', P.nssf_employer_mode, P.nssf_employer_pct, P.nssf_employer_flat) +
        fld('py-cap', 'Salary ceiling for the % (monthly)', n(P.nssf_ceiling) || '', 'number', 'empty = no ceiling; the % is taken on the salary up to this amount', ' step="0.01" min="0"') + '<label>Salaries paid from<select id="py-from">' + accOpts(P.default_paid_from || '5120', function (a) { return /^5/.test(a.code); }) + '</select></label>' +
        '<p class="muted" style="font-size:.8rem">Check the NSSF rates and ceilings with your accountant (they change by decree). Each share is a % of the salary or a flat amount; one person’s amount can also be typed in Payroll for a month.</p>' + btn('finSavePayroll()') + '</div>') + '</div>' +
      panel(ic('cash') + ' Card payments (MontyPay pay link)', '<div class="fin-f">' + (ready ? note('MontyPay keys are set on the server. Notification URL: <code>' + esc(F.st.montypay.notify_url || '') + '</code>') : note('MontyPay keys are not set on the server yet (secrets MONTYPAY_CHECKOUT_URL, MONTYPAY_MERCHANT_KEY, MONTYPAY_PASSWORD).', 'warn')) +
        cb('cp-on', 'Customers can pay invoices by card on the pay link', !!Pay.card_enabled) + '<label>Signature digest<select id="cp-dg"><option value="md5"' + (Pay.digest !== 'sha256' ? ' selected' : '') + '>MD5 (MontyPay default)</option><option value="sha256"' + (Pay.digest === 'sha256' ? ' selected' : '') + '>SHA-256</option></select></label>' + fld('cp-wn', 'Other ways to pay (shown on the pay page)', Pay.whish_note, 'text', 'e.g. Whish to 70 xxx xxx') + btn('finSavePay()') + '</div>');
  }
  window.finNumPv = function (k) {
    var p = val('nb-p-' + k), t = val('nb-t-' + k) || '{PREFIX}-{FY}-{SEQ}', d = n(val('nb-d-' + k)) || 5, fy = fyRange(), y = String(fy.from).slice(0, 4);
    var cur = ((F.b && F.b.next) || {})[k] || '', m = cur.match(/(\d+)\D*$/), seq = m ? Number(m[1]) : 1;
    var pv = t.replace('{PREFIX}', p).replace('{FY}', fy.label).replace('{YYYY}', y).replace('{YY}', y.slice(2)).replace('{SEQ}', String(seq).padStart(d, '0'));
    var e = document.getElementById('nb-pv-' + k); if (e) e.textContent = pv;
  };
  window.finSetNext = function (k) {
    var v = prompt('Next ' + k.replace('_', ' ') + ' number (sequence only, e.g. 120 to continue after an old invoice book). Numbers only move forward.'); if (!v) return;
    act('set_next', { doc: k, next: Number(v) }, function (d) { toast('Next number: ' + d.next); }, 'numbering set next ' + k);
  };
  window.finSaveFiscal = function () { saveSetting('fiscal', Object.assign({}, S().fiscal, { start_month: n(val('fy-m')), start_day: Math.max(1, Math.min(28, n(val('fy-d')) || 1)), lock_before: val('fy-lock') })); };
  window.finSaveCompany = function () { saveSetting('company', Object.assign({}, S().company, { legal_name: val('co-n'), vat_no: val('co-v'), phone: val('co-p'), address: val('co-a'), email: val('co-e'), footer: val('co-f') })); };
  window.finSaveNumbering = function () {
    var o = {}; Object.keys(S().numbering || {}).forEach(function (k) {
      var t = val('nb-t-' + k).trim(); if (t.indexOf('{SEQ}') < 0) t += '{SEQ}';
      o[k] = { prefix: val('nb-p-' + k).trim().slice(0, 12), pattern: t.slice(0, 40), pad: Math.max(1, Math.min(9, n(val('nb-d-' + k)) || 5)), reset: val('nb-r-' + k) };
    });
    if (!confirm('Save numbering? New documents use it from now on; issued numbers do not change.')) return; saveSetting('numbering', o);
  };
  window.finSaveRules = function () { saveSetting('rules', Object.assign({}, S().rules, { block_zero: val('ru-zero'), allow_void: val('ru-void'), due_days: n(val('ru-due')), proforma_valid_days: n(val('ru-pf')) })); };
  window.finSaveVat = function () {
    var rates = []; ((S().tax || {}).rates || []).forEach(function (r, i) { var l = val('vr-l-' + i).trim(); if (l) rates.push({ code: val('vr-c-' + i).trim() || r.code, label: l, rate: n(val('vr-r-' + i)) }); });
    if (val('vr-l-new').trim()) rates.push({ code: val('vr-c-new').trim() || 'X', label: val('vr-l-new').trim(), rate: n(val('vr-r-new')) });
    var std = n(val('vt-rate')); if (!rates.some(function (r) { return r.rate === std; })) rates.unshift({ code: 'S', label: 'Standard', rate: std });
    saveSetting('tax', Object.assign({}, S().tax, { vat_rate: std, prices_include_vat: val('vt-incl'), vat_period: val('vt-per'), rates: rates }));
  };
  window.finSaveMethods = function () { saveSetting('methods', (S().methods || []).map(function (m, i) { return { code: m.code, label: val('me-l-' + i) || m.label, account: val('me-a-' + i) || m.account, fee_pct: n(val('me-f-' + i)), enabled: val('me-e-' + i) }; })); };
  window.finSaveEmail = function () { var d = String(val('em-d')).split(/[^0-9]+/).map(Number).filter(function (x) { return x > 0; }).slice(0, 3); while (d.length < 3) d.push((d[d.length - 1] || 0) + 10); saveSetting('email', Object.assign({}, S().email, { sender_name: val('em-n'), sender_email: val('em-e'), reply_to: val('em-r'), reminder_days: d })); };
  window.finSavePayroll = function () { saveSetting('payroll', Object.assign({}, S().payroll, { nssf_employee_mode: val('py-ee-m'), nssf_employee_pct: n(val('py-ee')), nssf_employee_flat: n(val('py-ee-f')), nssf_employer_mode: val('py-er-m'), nssf_employer_pct: n(val('py-er')), nssf_employer_flat: n(val('py-er-f')), nssf_ceiling: n(val('py-cap')), default_paid_from: val('py-from') })); };
  window.finSavePay = function () { saveSetting('payments', Object.assign({}, S().payments, { card_enabled: val('cp-on'), digest: val('cp-dg'), whish_note: val('cp-wn') })); };

  /* ═════ CUSTOMERS (one page per customer: transactions, payments, unused credits, statement of account) ═════ */
  function ckey(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
  function allocated(r) { return r2((r.allocations || []).reduce(function (s, a) { return s + n(a.amount); }, 0)); }
  function unusedOf(r) { return r.status === 'posted' && r.kind === 'receipt' ? Math.max(0, r2(n(r.amount) - allocated(r))) : 0; }
  function customers() {
    var m = {};
    var get = function (name) { var k = ckey(name); if (!k) return null; if (!m[k]) m[k] = { key: k, name: String(name).trim().replace(/\s+/g, ' '), email: '', phone: '', vat: '', address: '', docs: [], recs: [], last: '', first: '9999' }; return m[k]; };
    allDocs().forEach(function (d) {
      if (d.status === 'void') return; var c = get(party(d)); if (!c) return; var b = d.bill_to || {};
      c.docs.push(d); c.email = c.email || b.email || ''; c.phone = c.phone || b.phone || ''; c.vat = c.vat || b.vat_no || ''; c.address = c.address || b.address || '';
      if (d10(d.issued_at) > c.last) c.last = d10(d.issued_at); if (d10(d.issued_at) < c.first) c.first = d10(d.issued_at);
    });
    ((F.b && F.b.receipts) || []).forEach(function (r) { if (r.status !== 'posted') return; var c = get(r.party); if (!c) return; c.recs.push(r); if (r.date > c.last) c.last = r.date; if (r.date < c.first) c.first = r.date; });
    return Object.keys(m).map(function (k) {
      var c = m[k], inv = c.docs.filter(function (d) { return d.doc_type === 'invoice'; }), open = inv.filter(function (d) { return d.status === 'issued' && bal(d) > 0.004; });
      c.invoiced = r2(inv.reduce(function (s, d) { return s + n(d.total); }, 0));
      c.credited = r2(c.docs.filter(function (d) { return d.doc_type === 'credit_note'; }).reduce(function (s, d) { return s + n(d.total); }, 0));
      c.orders = inv.filter(function (d) { return d.src === 'order'; }).length; c.storePaid = inv.filter(function (d) { return d.src === 'order' && d.pay_status === 'paid'; });
      c.received = r2(c.recs.reduce(function (s, r) { return s + (r.kind === 'refund' ? -1 : 1) * n(r.amount); }, 0) + c.storePaid.reduce(function (s, d) { return s + n(d.amount_paid); }, 0));
      c.outstanding = r2(open.reduce(function (s, d) { return s + bal(d); }, 0));
      c.overdue = r2(open.filter(function (d) { return overdueDays(d) > 0; }).reduce(function (s, d) { return s + bal(d); }, 0));
      var refOnAcct = c.recs.filter(function (r) { return r.kind === 'refund'; }).reduce(function (s, r) { return s + Math.max(0, n(r.amount) - allocated(r)); }, 0);
      c.unused = Math.max(0, r2(c.recs.reduce(function (s, r) { return s + unusedOf(r); }, 0) - refOnAcct));
      c.no = custNo(c.name); c.openCount = open.length; c.proformas = c.docs.filter(function (d) { return d.doc_type === 'proforma' && d.status === 'open'; }).length;
      return c;
    });
  }
  // Customer numbers (CU-000001…): kept on the server, given once, never changed. New customers are numbered oldest first.
  function custNo(name) { var k = ckey(name), r = ((F.b && F.b.customers) || []).filter(function (x) { return x.key === k; })[0]; return r ? r.number : ''; }
  function custNumbers() {
    if (!F.b || F.cnBusy || !F.b.customers) return;
    var have = {}; F.b.customers.forEach(function (x) { have[x.key] = 1; });
    var miss = customers().filter(function (c) { return !have[c.key]; }).sort(function (a, b) { return a.first < b.first ? -1 : a.first > b.first ? 1 : a.key < b.key ? -1 : 1; });
    if (!miss.length) return; F.cnBusy = true;
    call('tt-finance', 'customer_numbers', { customers: miss.map(function (c) { return { name: c.name }; }) }).then(function (d) {
      F.cnBusy = false; if (d.ok && F.b) { F.b.customers = d.customers || F.b.customers; if (d.added) log('customer numbers given', d.added + ' new', 'action'); rerender(); }
    }, function () { F.cnBusy = false; });
  }
  function custBy(key) { return customers().filter(function (c) { return c.key === ckey(key); })[0]; }
  // Every movement of the account, oldest first: invoices raise what the customer owes; credit notes and payments lower it; refunds raise it again.
  function custMoves(c) {
    var ev = [];
    c.docs.forEach(function (d) {
      if (d.doc_type === 'invoice' && d.src === 'order') {
        ev.push({ date: d10(d.issued_at), o: 1, kind: 'Invoice', ref: d.number, view: viewJs(d), detail: 'Online-store order' + (d.pay_status === 'paid' ? '' : ' · due ' + d.due_date), amt: n(d.total) });
        if (d.pay_status === 'paid' || d.pay_status === 'refunded') ev.push({ date: d10(d.paid_at || d.issued_at), o: 3, kind: 'Payment received', ref: d.number, view: viewJs(d), detail: 'Paid through the online store', amt: -n(d.amount_paid) });
      } else if (d.doc_type === 'invoice') ev.push({ date: d10(d.issued_at), o: 1, kind: 'Invoice', ref: d.number, id: d.id, detail: (d.order_name ? 'Order ' + d.order_name + ' · ' : '') + (d.due_date ? 'due ' + d.due_date : ''), amt: n(d.total) });
      else if (d.doc_type === 'credit_note') ev.push({ date: d10(d.issued_at), o: 2, kind: 'Credit note', ref: d.number, id: d.id, detail: ((docById(d.related_id) || {}).number ? 'for ' + docById(d.related_id).number + ' · ' : '') + (d.reason || ''), amt: -n(d.total) });
    });
    c.recs.forEach(function (r) {
      var applied = (r.allocations || []).map(function (a) { return a.number || ('#' + a.invoice_id); }).join(', ');
      ev.push({ date: r.date, o: 3, kind: r.kind === 'refund' ? 'Refund' : 'Payment received', ref: r.number, rid: r.id, detail: method(r.method).label + (r.ref ? ' · ' + r.ref : '') + (applied ? ' · ' + applied : ' · on account'), amt: r.kind === 'refund' ? n(r.amount) : -n(r.amount) });
    });
    return ev.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.o - b.o; });
  }
  function stmt(c, from, to) {
    var all = custMoves(c), open = r2(all.filter(function (e) { return e.date < from; }).reduce(function (s, e) { return s + e.amt; }, 0)), run = open;
    var rows = all.filter(function (e) { return e.date >= from && e.date <= to; }).map(function (e) { run = r2(run + e.amt); return Object.assign({ bal: run }, e); });
    var sum = function (f) { return r2(rows.filter(f).reduce(function (s, e) { return s + e.amt; }, 0)); };
    return { open: open, rows: rows, close: run, invoiced: sum(function (e) { return e.kind === 'Invoice'; }), credits: -sum(function (e) { return e.kind === 'Credit note'; }), paid: -sum(function (e) { return e.kind === 'Payment received'; }), refunds: sum(function (e) { return e.kind === 'Refund'; }) };
  }
  function custRange() { var fy = fyRange(); return { from: F.cFrom || fy.from, to: F.cTo || todayS() }; }

  function customersTab() {
    if (F.cust) { var c = custBy(F.cust); if (c) return customerPage(c); F.cust = ''; }
    var C = customers(), tot = function (k) { return r2(C.reduce(function (s, c) { return s + c[k]; }, 0)); };
    var list = ttList({ id: 'fin-cust', page: 'finance', rows: C.sort(function (a, b) { return b.outstanding - a.outstanding || (a.last < b.last ? 1 : -1); }), search: function (c) { return [c.no, c.name, c.email, c.phone, c.vat].join(' '); }, ph: 'Search customer no., name, email, phone, VAT no.…',
      filters: [{ k: 'st', l: 'Account', opts: [['open', 'Has a balance'], ['overdue', 'Overdue'], ['unused', 'Has unused credit'], ['clear', 'Nothing due']], test: function (c, v) { return v === 'open' ? c.outstanding > 0 : v === 'overdue' ? c.overdue > 0 : v === 'unused' ? c.unused > 0 : c.outstanding <= 0; } },
        { k: 'mail', l: 'Email', opts: [['yes', 'Has an email'], ['no', 'No email']], test: function (c, v) { return !!c.email === (v === 'yes'); } }],
      cols: [{ k: 'no', l: 'Customer no.', html: function (c) { return c.no ? '<b>' + esc(c.no) + '</b>' : '<span class="muted">…</span>'; }, text: function (c) { return c.no; }, sort: function (c) { return c.no || 'ZZZ'; } },
        { k: 'name', l: 'Customer', wrap: true, html: function (c) { return '<b>' + esc(c.name) + '</b><div class="muted" style="font-size:.76rem">' + esc([c.email, c.phone].filter(Boolean).join(' · ') || 'no contact') + '</div>'; }, text: function (c) { return c.name; } },
        { k: 'inv', l: 'Invoiced', num: true, html: function (c) { return m$(c.invoiced); }, sort: function (c) { return c.invoiced; } },
        { k: 'cr', l: 'Credit notes', num: true, html: function (c) { return c.credited ? m$(c.credited) : ''; }, sort: function (c) { return c.credited; } },
        { k: 'rec', l: 'Received', num: true, html: function (c) { return m$(c.received); }, sort: function (c) { return c.received; } },
        { k: 'un', l: 'Unused credits', num: true, html: function (c) { return c.unused ? '<b class="fin-ok">' + m$(c.unused) + '</b>' : ''; }, sort: function (c) { return c.unused; } },
        { k: 'od', l: 'Overdue', num: true, html: function (c) { return c.overdue ? '<b class="fin-bad">' + m$(c.overdue) + '</b>' : ''; }, sort: function (c) { return c.overdue; } },
        { k: 'out', l: 'Receivables', num: true, html: function (c) { return c.outstanding ? '<b>' + m$(c.outstanding) + '</b><div class="muted" style="font-size:.74rem">' + c.openCount + ' open</div>' : '<span class="fin-ok">0.00</span>'; }, sort: function (c) { return c.outstanding; } },
        { k: 'last', l: 'Last activity', html: function (c) { return esc(c.last); } }],
      foot: function (r) { var s = function (k) { return m$(r.reduce(function (t, c) { return t + c[k]; }, 0)); }; return '<tr><th colspan="2">' + r.length + ' customer(s)</th><th class="num">' + s('invoiced') + '</th><th class="num">' + s('credited') + '</th><th class="num">' + s('received') + '</th><th class="num">' + s('unused') + '</th><th class="num">' + s('overdue') + '</th><th class="num">' + s('outstanding') + '</th><th></th></tr>'; },
      onRow: function (c) { return "finCust('" + q(c.name) + "')"; }, empty: 'No customer yet: customers appear with their first order, invoice or payment.' });
    return '<div class="fin-kpis">' + kp(String(C.length), 'Customers') + kp(m$(tot('outstanding')), 'Receivables', tot('outstanding') ? 'bad' : 'ok', C.filter(function (c) { return c.outstanding > 0; }).length + ' with a balance') + kp(m$(tot('overdue')), 'Overdue', tot('overdue') ? 'bad' : 'ok') + kp(m$(tot('unused')), 'Unused credits', tot('unused') ? 'ok' : '', 'paid in advance / on account') + '</div>' +
      note('One line per customer (grouped by name). Online-store orders count as invoices: paid orders are settled, pending ones are still to collect. Open a customer for their transactions, payments, unused credits and statement of account.') + list;
  }
  function customerPage(c) {
    var sub = ['tx', 'pay', 'stmt'].indexOf(F.cSub) >= 0 ? F.cSub : 'tx', R = custRange();
    var head = '<div class="fin-bar"><button class="btn o s" onclick="finCust(\'\')">' + ic('back') + ' All customers</button><span class="sp"></span>' +
      '<button class="btn p s" onclick="finCustNew(\'invoice\')">' + ic('plus') + ' New invoice</button><button class="btn o s" onclick="finCustNew(\'proforma\')">' + ic('clipboard') + ' New proforma</button><button class="btn o s" onclick="finCustPay()">' + ic('cash') + ' Receive a payment</button><button class="btn o s" onclick="finCustPrint()">Print statement</button>' +
      '<button class="btn o s" onclick="finStatementMail()"' + (F.b && F.b.email_ready ? '' : ' disabled title="Email service not set up"') + '>' + ic('mail') + ' Email statement</button></div>' +
      '<div class="panel" style="margin-bottom:14px"><h2 style="margin:0">' + esc(c.name) + (c.no ? ' <span class="fin-chip blue" style="font-size:.8rem;vertical-align:middle">' + esc(c.no) + '</span>' : '') + '</h2><p class="muted" style="margin:4px 0 0">' + esc([c.email, c.phone, c.vat ? 'VAT / MOF ' + c.vat : '', c.address].filter(Boolean).join(' · ') || 'No contact details on the invoices yet') + '</p></div>' +
      '<div class="fin-kpis">' + kp(m$(c.outstanding), 'Outstanding receivables', c.outstanding ? 'bad' : 'ok', c.openCount + ' open invoice(s)', "finCustSub('tx')") + kp(m$(c.unused), 'Unused credits', c.unused ? 'ok' : '', c.unused ? 'can be applied to invoices' : '', "finCustSub('pay')") +
      kp(m$(c.overdue), 'Overdue', c.overdue ? 'bad' : 'ok') + kp(m$(c.invoiced), 'Invoiced', '', c.docs.filter(function (d) { return d.doc_type === 'invoice'; }).length + ' invoice(s)' + (c.orders ? ' · ' + c.orders + ' store order(s)' : '')) + kp(m$(c.received), 'Received', 'ok', (c.recs.length + c.storePaid.length) + ' payment(s)') + '</div>' +
      (c.unused > 0 && c.outstanding > 0 ? note('This customer has <b>' + m$(c.unused) + '</b> of unused credit and <b>' + m$(c.outstanding) + '</b> still open. Use <b>Apply</b> on a payment below to settle the invoices with it.', 'warn') : '') +
      '<div class="fin-sub">' + [['tx', 'Transactions'], ['pay', 'Customer payments'], ['stmt', 'Statement of account']].map(function (t) { return '<button class="' + (sub === t[0] ? 'on' : '') + '" onclick="finCustSub(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('') + '</div>';
    if (sub === 'pay') return head + custPayments(c);
    if (sub === 'stmt') return head + custStatement(c, R);
    return head + ttList({ id: 'fin-cust-tx', page: 'finance', rows: c.docs, search: function (d) { return [d.number, d.order_name, d.reason].join(' '); }, ph: 'Search number, order…',
      filters: [{ k: 'type', l: 'Type', opts: [['invoice', 'Invoices'], ['credit_note', 'Credit notes'], ['proforma', 'Proformas']], test: function (d, v) { return d.doc_type === v; } },
        { k: 'st', l: 'Status', opts: [['open', 'Open'], ['overdue', 'Overdue'], ['paid', 'Paid'], ['cancelled', 'Cancelled']], test: function (d, v) { return v === 'open' ? d.doc_type === 'invoice' && d.status === 'issued' && bal(d) > 0 : v === 'overdue' ? d.doc_type === 'invoice' && d.status === 'issued' && bal(d) > 0 && overdueDays(d) > 0 : v === 'cancelled' ? d.status === 'cancelled' : d.pay_status === 'paid'; } }],
      cols: [{ k: 'date', l: 'Date', html: function (d) { return esc(d10(d.issued_at)); }, sort: function (d) { return d.issued_at; } },
        { k: 'num', l: 'Number', html: function (d) { return '<b>' + esc(d.number) + '</b>'; }, text: function (d) { return d.number; } },
        { k: 'type', l: 'Type', html: function (d) { return d.src === 'order' ? 'Invoice ' + chip('Order', 'blue') : esc(DT[d.doc_type] || d.doc_type); }, text: function (d) { return d.src === 'order' ? 'Invoice (order)' : DT[d.doc_type] || d.doc_type; } },
        { k: 'ord', l: 'Order', html: function (d) { return esc(d.order_name || ''); } },
        { k: 'due', l: 'Due', html: function (d) { return d.doc_type === 'invoice' ? esc(d.due_date || '') : ''; } },
        { k: 'amt', l: 'Amount', num: true, html: function (d) { return m$(d.doc_type === 'credit_note' ? -n(d.total) : d.total, d.currency); }, sort: function (d) { return n(d.total); } },
        { k: 'bal', l: 'Balance due', num: true, html: function (d) { return d.doc_type === 'invoice' && d.status === 'issued' ? (bal(d) > 0 ? '<b class="fin-bad">' + m$(bal(d), d.currency) + '</b>' : '<span class="fin-ok">0.00</span>') : ''; }, sort: function (d) { return d.doc_type === 'invoice' && d.status === 'issued' ? bal(d) : 0; } },
        { k: 'st', l: 'Status', html: statusChip, text: function (d) { return d.status + ' ' + (d.pay_status || ''); } }],
      foot: function (r) { return '<tr><th colspan="6">' + r.length + ' document(s)</th><th class="num">' + m$(r.filter(function (d) { return d.doc_type === 'invoice' && d.status === 'issued'; }).reduce(function (s, d) { return s + bal(d); }, 0)) + '</th><th></th></tr>'; },
      onRow: viewJs, empty: 'No document for this customer.' });
  }
  function custPayments(c) {
    return ttList({ id: 'fin-cust-pay', page: 'finance', rows: c.recs, search: function (r) { return [r.number, r.ref, r.method].join(' '); }, ph: 'Search payment number, reference…',
      filters: [{ k: 'kind', l: 'Kind', opts: [['receipt', 'Payments'], ['refund', 'Refunds']], test: function (r, v) { return r.kind === v; } }, { k: 'un', l: 'Unused', opts: [['yes', 'Has an unused amount']], test: function (r) { return unusedOf(r) > 0; } }],
      cols: [{ k: 'date', l: 'Date', html: function (r) { return esc(r.date); } },
        { k: 'num', l: 'Payment #', html: function (r) { return '<b>' + esc(r.number || '') + '</b>'; }, text: function (r) { return r.number; } },
        { k: 'ref', l: 'Reference', html: function (r) { return esc(r.ref || ''); } },
        { k: 'mode', l: 'Mode', html: function (r) { return esc(method(r.method).label); } },
        { k: 'alloc', l: 'Applied to', wrap: true, html: function (r) { return (r.allocations || []).map(function (a) { return '<a href="#" onclick="event.stopPropagation();finView(' + a.invoice_id + ');return false">' + esc(a.number || '#' + a.invoice_id) + '</a> ' + m$(a.amount); }).join(', ') || '<span class="muted">On account</span>'; } },
        { k: 'amt', l: 'Amount', num: true, html: function (r) { return '<b' + (r.kind === 'refund' ? ' class="fin-bad"' : '') + '>' + m$(r.kind === 'refund' ? -n(r.amount) : r.amount) + '</b>'; }, sort: function (r) { return n(r.amount); } },
        { k: 'un', l: 'Unused amount', num: true, html: function (r) { var u = unusedOf(r); return u ? '<b class="fin-ok">' + m$(u) + '</b>' : '<span class="muted">0.00</span>'; }, sort: unusedOf },
        { k: 'st', l: 'Status', html: function (r) { return r.kind === 'refund' ? chip('Refund', 'warn') : unusedOf(r) ? chip('Unused credit', 'blue') : chip('Paid', 'ok'); } },
        { k: 'a', l: '', csv: false, sortable: false, html: function (r) { return '<div class="fin-acts">' + (unusedOf(r) && c.outstanding > 0 ? '<button onclick="event.stopPropagation();finApply(' + r.id + ')">Apply</button>' : '') + '<button onclick="event.stopPropagation();finVoidReceipt(' + r.id + ')">Cancel</button></div>'; } }],
      foot: function (r) { return '<tr><th colspan="5">' + r.length + ' payment(s)</th><th class="num">' + m$(r.reduce(function (s, x) { return s + (x.kind === 'refund' ? -1 : 1) * n(x.amount); }, 0)) + '</th><th class="num">' + m$(r.reduce(function (s, x) { return s + unusedOf(x); }, 0)) + '</th><th colspan="2"></th></tr>'; },
      empty: 'No payment from this customer yet.' });
  }
  function custStatement(c, R) {
    var s = stmt(c, R.from, R.to);
    var rows = s.rows.map(function (e) { return '<tr><td>' + esc(e.date) + '</td><td>' + esc(e.kind) + '</td><td>' + (e.view || e.id ? '<a href="#" onclick="' + (e.view || 'finView(' + e.id + ')') + ';return false">' + esc(e.ref) + '</a>' : esc(e.ref || '')) + '</td><td class="muted">' + esc(e.detail) + '</td><td class="n">' + (e.amt > 0 ? m$(e.amt) : '') + '</td><td class="n">' + (e.amt < 0 ? m$(-e.amt) : '') + '</td><td class="n"><b>' + m$(s.open !== null ? e.bal : 0) + '</b></td></tr>'; }).join('');
    return '<div class="fin-bar"><label style="display:flex;gap:6px;align-items:center;font-weight:700">From <input class="fin-in" type="date" style="width:auto" value="' + R.from + '" onchange="finSet(\'cFrom\',this.value)"></label><label style="display:flex;gap:6px;align-items:center;font-weight:700">To <input class="fin-in" type="date" style="width:auto" value="' + R.to + '" onchange="finSet(\'cTo\',this.value)"></label>' +
      '<button class="btn o s" onclick="finCustRange(\'fy\')">This fiscal year</button><button class="btn o s" onclick="finCustRange(\'all\')">All time</button></div>' +
      '<div class="fin-kpis">' + kp(m$(s.open), 'Opening balance', '', R.from) + kp(m$(s.invoiced), 'Invoiced') + kp(m$(s.credits), 'Credit notes') + kp(m$(s.paid - s.refunds), 'Paid (net of refunds)', 'ok') + kp(m$(s.close), s.close < 0 ? 'Credit balance' : 'Balance due', s.close > 0 ? 'bad' : 'ok', R.to) + '</div>' +
      panel(ic('book') + ' Statement of account · ' + esc(R.from) + ' → ' + esc(R.to), '<div class="tbl-scroll"><table class="fin-t"><thead><tr><th>Date</th><th>Transaction</th><th>Number</th><th>Details</th><th class="n">Debit (owed)</th><th class="n">Credit (paid)</th><th class="n">Balance</th></tr></thead><tbody>' +
        '<tr class="h"><td>' + esc(R.from) + '</td><td colspan="5">Opening balance</td><td class="n">' + m$(s.open) + '</td></tr>' + (rows || '<tr><td colspan="7" class="muted">No transaction in this period.</td></tr>') +
        '<tr class="tot"><td colspan="4">Balance on ' + esc(R.to) + (s.close < 0 ? ' (credit in the customer’s favour)' : '') + '</td><td class="n">' + m$(s.invoiced + s.refunds) + '</td><td class="n">' + m$(s.credits + s.paid) + '</td><td class="n">' + m$(s.close) + '</td></tr></tbody></table></div>',
        'Invoices add to what the customer owes; credit notes and payments reduce it; refunds add back. A negative balance is money the customer has paid in advance.');
  }
  window.finCust = function (name) { F.cust = name || ''; F.tab = 'customers'; lsSet(K_TAB, 'customers'); log(name ? 'customer opened' : 'customers list', name || '', name ? 'click' : 'page'); rerender(); };
  window.finCustSub = function (s) { F.cSub = s; log('customer view', s, 'page'); rerender(); };
  window.finCustRange = function (k) { var fy = fyRange(); F.cFrom = k === 'all' ? '2000-01-01' : fy.from; F.cTo = todayS(); log('statement period', k, 'click'); rerender(); };
  window.finCustNew = function (type) { var c = custBy(F.cust); if (!c) return; finNew(type, { bill_to: { name: c.name, vat_no: c.vat, phone: c.phone, email: c.email, address: c.address } }); };
  window.finCustPay = function () { var c = custBy(F.cust); if (!c) return; finReceipt(); var p = document.getElementById('fr-party'); if (p) { p.value = c.name; finAllocList(); } };
  window.finApply = function (rid) {
    var r = ((F.b && F.b.receipts) || []).filter(function (x) { return x.id === rid; })[0]; if (!r) return; var u = unusedOf(r);
    var xs = openInv().filter(function (d) { return ckey(party(d)) === ckey(r.party); }).sort(function (a, b) { return a.issued_at < b.issued_at ? -1 : 1; }), left = u;
    log('apply credit opened', r.number, 'click');
    dlg(ic('cash') + ' Apply ' + esc(r.number) + ' · ' + m$(u) + ' unused', (xs.length ? '<table class="fin-lines" id="fa-rows"><thead><tr><th>Invoice</th><th>Date</th><th>Due</th><th class="n">Balance</th><th class="n">Apply</th></tr></thead><tbody>' + xs.map(function (d) { var t = Math.min(left, bal(d)); left = r2(left - t); return '<tr><td><b>' + esc(d.number) + '</b></td><td>' + d10(d.issued_at) + '</td><td>' + esc(d.due_date || '') + '</td><td class="n">' + m$(bal(d)) + '</td><td class="n"><input class="fin-in u" type="number" step="0.01" data-inv="' + d.id + '" value="' + (t > 0 ? r2(t) : '') + '"></td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">No open invoice for ' + esc(r.party) + '.</p>') +
      '<p class="muted" style="font-size:.8rem">The money was already received (and booked) with this payment: applying it only settles the invoices, no new journal entry.</p><p style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn o" onclick="finClose()">Cancel</button><button class="btn p" onclick="finApplyGo(' + rid + ',' + u + ',this)"' + (xs.length ? '' : ' disabled') + '>' + ic('check') + ' Apply</button></p>');
  };
  window.finApplyGo = function (rid, u, btn) {
    var al = Array.prototype.map.call(document.querySelectorAll('#fa-rows [data-inv]'), function (i) { return { invoice_id: Number(i.dataset.inv), amount: n(i.value) }; }).filter(function (a) { return a.amount > 0; });
    var sum = r2(al.reduce(function (s, a) { return s + a.amount; }, 0));
    if (!al.length) { alertErr('Enter an amount on at least one invoice.'); return; } if (sum > u + 0.005) { alertErr('Only ' + m$(u) + ' is unused on this payment.'); return; }
    busy(btn, true); act('receipt_apply', { id: rid, allocations: al }, function () { closeDlg(); toast(m$(sum) + ' applied'); }, 'credit applied').then(function () { busy(btn, false); });
  };
  window.finCustPrint = function () {
    var c = custBy(F.cust); if (!c) return; var R = custRange(), s = stmt(c, R.from, R.to), co = S().company || {}, f = function (v) { return n(v).toFixed(2); };
    log('statement printed', c.name, 'click');
    var toCol = '<div class="col"><div class="k">Statement for</div><b>' + esc(c.name) + '</b>' + (c.no ? '<div>Customer no. <span style="font-weight:700;color:#123c56">' + esc(c.no) + '</span></div>' : '') + (c.vat ? '<div>VAT / MOF no. ' + esc(c.vat) + '</div>' : '') + (c.address ? '<div>' + esc(c.address) + '</div>' : '') + (c.phone ? '<div>' + esc(c.phone) + '</div>' : '') + (c.email ? '<div>' + esc(c.email) + '</div>' : '') + '</div>';
    var sumCol = '<div class="col"><div class="k">Summary</div><table class="meta"><tr><td>Opening balance</td><td>' + f(s.open) + '</td></tr><tr><td>Invoiced</td><td>' + f(s.invoiced) + '</td></tr><tr><td>Credit notes</td><td>' + f(-s.credits) + '</td></tr><tr><td>Payments received</td><td>' + f(-s.paid) + '</td></tr>' + (s.refunds ? '<tr><td>Refunds</td><td>' + f(s.refunds) + '</td></tr>' : '') + '<tr><td style="font-weight:700;color:#123c56">' + (s.close < 0 ? 'Credit balance' : 'Balance due') + '</td><td>' + f(s.close) + '</td></tr></table></div>';
    openDoc('Statement ' + c.name, sheet(brandHead('Statement of Account', esc(R.from) + '  to  ' + esc(R.to), '<div class="no" style="font-weight:500">Printed ' + todayS() + '</div>') + '<div class="cols">' + coBlock() + toCol + sumCol + '</div>' +
      '<table class="st"><tr><th>Date</th><th>Transaction</th><th>Details</th><th class="n">Amount</th><th class="n">Payments</th><th class="n">Balance</th></tr><tr><td>' + esc(R.from) + '</td><td colspan="4"><b>Opening balance</b></td><td class="n">' + f(s.open) + '</td></tr>' +
      s.rows.map(function (e) { return '<tr><td>' + esc(e.date) + '</td><td>' + esc(e.kind) + ' ' + esc(e.ref || '') + '</td><td style="color:#64808e">' + esc(e.detail) + '</td><td class="n">' + (e.amt > 0 ? f(e.amt) : '') + '</td><td class="n">' + (e.amt < 0 ? f(-e.amt) : '') + '</td><td class="n">' + f(e.bal) + '</td></tr>'; }).join('') +
      '<tr class="g"><td colspan="5">' + (s.close < 0 ? 'Credit balance' : 'Balance due') + ' on ' + esc(R.to) + '</td><td class="n">' + f(s.close) + '</td></tr></table>' + docFoot()));
  };
  window.finStatementMail = function () { var c = custBy(F.cust); if (c) finStatement(c.name); };

  /* ═════ page ═════ */
  var TABS = [['overview', 'bars', 'Overview'], ['invoices', 'receipt', 'Invoices'], ['payments', 'cash', 'Payments'], ['customers', 'users', 'Customers'], ['collections', 'mail', 'Collections & email'], ['accounting', 'book', 'Accounting'], ['payroll', 'users', 'Payroll'], ['performance', 'target', 'Performance'], ['settings', 'settings', 'Settings']];
  RENDER.finance = function () {
    var dark = F.theme === 'dark', fy = F.b ? fyRange() : null;
    var head = '<div class="pagehead"><div><h1>💼 Finance</h1><div class="sub">Invoices, credit notes and proformas, payments and collections, the journal and statements, payroll and performance — one set of books.</div></div>';
    var wrap = function (x) { return '<div class="fin' + (dark ? ' dark' : '') + '">' + x + '</div>'; };
    if (!code()) return wrap(head + '</div><div class="panel" style="max-width:520px"><h3>' + ic('lock') + ' Access code</h3><p class="muted">Finance needs the staff access code (the same as Analytics and the Shopify Store page).</p>' + (F.err ? '<p style="color:#b23a48"><b>' + esc(F.err) + '</b></p>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="fin-code" placeholder="TT-XXXX-XXXX-XXXX-XXXX" autocomplete="off" style="flex:1;min-width:220px" onkeydown="if(event.key===\'Enter\')finCode()"><button class="btn p" onclick="finCode()">' + ic('check') + ' Open</button></div></div>');
    head += '<div class="fin-head-r">' + (fy ? '<span class="fin-fy" title="' + esc(fy.from + ' → ' + fy.to) + '">FY ' + esc(fy.label) + '</span>' : '') + '<button class="btn o s" onclick="finReload()">' + ic('refresh') + ' Reload</button><button class="fin-theme" onclick="finTheme(event)" title="Light / dark" aria-label="Switch light or dark">' + (dark ? SUN : MOON) + '</button></div></div>';
    if (!F.b) { if (!F.loading && !F.err) setTimeout(load, 0); return wrap(head + '<div class="panel">' + (F.err ? '<b>' + esc(F.err) + '</b> <button class="btn o s" onclick="finReload()">Try again</button>' : '<p class="muted">Loading the books…</p>') + '</div>'); }
    var od = openInv().filter(function (d) { return overdueDays(d) > 0; }).length;
    var tabs = '<div class="u-tabs fin-tabs">' + TABS.map(function (t) { return '<button class="' + (F.tab === t[0] ? 'on' : '') + '" onclick="finTab(\'' + t[0] + '\')">' + ic(t[1]) + ' ' + t[2] + (t[0] === 'collections' && od ? ' <span class="an-badge" style="background:var(--bad)">' + od + '</span>' : '') + '</button>'; }).join('') + '</div>';
    var body = { overview: overview, invoices: docsTab, payments: paymentsTab, customers: customersTab, collections: collectionsTab, accounting: accountingTab, payroll: payrollTab, performance: performanceTab, settings: settingsTab }[F.tab] || overview;
    var html; try { html = body(); } catch (e) { html = note('This view could not be drawn: ' + esc(e.message), 'bad'); if (window.console) console.error(e); }
    return wrap(head + tabs + html);
  };
  /* for Ask me (js/ask-ops.js) and the overview */
  window.ttFinance = { load: load, hasCode: function () { return !!code(); }, ready: function () { return !!F.b; },
    customers: function () { return F.b ? customers().map(function (c) { return { no: c.no, name: c.name, outstanding: c.outstanding, overdue: c.overdue, unused: c.unused, open: c.openCount }; }) : []; },
    summary: function () {
      if (!F.b) return null; var B = balances(), open = openInv(), od = open.filter(function (d) { return overdueDays(d) > 0; }), fy = fyRange(), BF = balances(fy.from, fy.to);
      return { fy: fy.label, bank: r2(B['5120'] || 0), cash: r2(B['5300'] || 0), wallets: r2(B['5140'] || 0), cards: r2((B['5121'] || 0) + (B['5122'] || 0) + (B['5123'] || 0)), receivable: r2(open.reduce(function (s, d) { return s + bal(d); }, 0)), open: open.length,
        overdue: od.length, overdueTotal: r2(od.reduce(function (s, d) { return s + bal(d); }, 0)), vatDue: r2(-((B['4427'] || 0) + (B['4426'] || 0))), revenue: r2(-sumType(BF, 'income')), expenses: r2(sumType(BF, 'expense')),
        next: F.b.next || {}, creditNotes: docs().filter(function (d) { return d.doc_type === 'credit_note'; }).length, proformas: docs().filter(function (d) { return d.doc_type === 'proforma' && d.status === 'open'; }).length,
        payrollLast: ((F.b.payroll || []).filter(function (p) { return p.status === 'posted'; })[0] || {}).month || '', journal: (F.b.journal || []).length };
    } };
})();
