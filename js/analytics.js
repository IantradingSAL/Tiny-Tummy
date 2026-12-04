/* Tiny Tummy — Analytics page (dashboard): sales, LTV & CAC, costing & P&L, VAT, invoices, full report.
   Data: Shopify (Edge Function tt-shopify ?action=data: orders, customers, products) and the finance
   store (Edge Function tt-finance: settings, monthly figures, invoices, invoice requests). Both need the
   staff access code (same as the Shopify Store page). Recipe costs come from Recipes · BOM through the
   Shopify product ↔ recipe links. Lists via ttList. Loaded before js/dash-ui.js. */
(function () {
  'use strict';
  if (typeof RENDER === 'undefined') return;
  var BASE = 'https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/';
  var K_CODE = 'tt_shopify_code', K_TAB = 'tt_an_tab', K_PER = 'tt_an_period';
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  var A = { sh: null, fin: null, loading: false, err: '', tab: lsGet(K_TAB) || 'overview', period: lsGet(K_PER) || '30', draft: {} };
  (function css() {
    var s = document.createElement('style');
    s.textContent = '.an-tabs{flex-wrap:wrap;margin-bottom:16px}.an-badge{background:var(--warn);color:#fff;border-radius:99px;padding:0 7px;font-size:.72rem;font-weight:700}' +
      '.an-per{min-width:150px}.an-p{margin-bottom:16px}.an-p h3{margin-bottom:6px}.an-sub{margin:-2px 0 8px;font-size:.84rem}.an-h{margin:18px 0 8px;color:var(--ink)}' +
      '.kpi .l .an-ks{display:block;font-size:.74rem;color:var(--soft);margin-top:3px;text-transform:none;letter-spacing:0;font-weight:500}.an-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.an-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px;margin-bottom:12px}' +
      '@media(max-width:900px){.an-2{grid-template-columns:1fr}}.an-2>.panel{min-width:0}.an-rc h3{display:flex;gap:6px;align-items:center}' +
      '.an-chart{width:100%;height:auto;display:block}.an-chart .an-g{stroke:var(--line);stroke-width:1}.an-chart .an-yl{font-size:10px;fill:var(--soft);text-anchor:end}.an-chart .an-xl{font-size:10px;fill:var(--soft);text-anchor:middle}' +
      '.an-chart .an-bar{fill:#2b7a8c}.an-chart .an-bar.mut{fill:#b9cdd6}.an-chart .an-hit{fill:transparent}.an-chart g:hover .an-bar{fill:#17455e}' +
      '.an-tip{position:fixed;z-index:9999;pointer-events:none;background:#17455e;color:#fff;font-size:.8rem;padding:6px 10px;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.2);display:none;max-width:260px}' +
      '.an-t td,.an-t th{white-space:nowrap}.an-2 .an-t td:first-child{white-space:normal;min-width:120px}.an-2 .an-t td,.an-2 .an-t th{padding-left:6px;padding-right:6px}.an-kpis{grid-template-columns:repeat(auto-fit,minmax(155px,1fr))}.an-share{display:inline-block;width:60px;height:6px;background:#eef2f4;border-radius:4px;margin-right:6px;vertical-align:middle;overflow:hidden}.an-share.w{width:110px}.an-share i{display:block;height:100%;background:#2b7a8c;border-radius:4px}' +
      '.an-paybox{display:flex;gap:8px;align-items:center;margin:10px 0}.an-paybox input{flex:1;font:inherit;padding:8px 10px;border:1px solid var(--line);border-radius:10px;min-width:0}.an-form select{font:inherit;font-weight:400;padding:8px 10px;border:1px solid var(--line);border-radius:10px}' +
      '.an-ok{color:var(--ok)}.an-wa{color:var(--warn)}.an-bad{color:var(--bad)}' +
      '.an-note{display:flex;gap:10px;align-items:flex-start;background:#eef6f8;border:1px solid #cfe3ea;border-radius:12px;padding:12px 14px;margin-bottom:16px;font-size:.9rem}.an-note.warn{background:#fdf5e6;border-color:#f0d9a8}.an-note svg{flex:none;margin-top:2px}' +
      '.an-in{width:90px;text-align:right;padding:5px 8px;border:1px solid var(--line);border-radius:8px;font:inherit}.an-in.w{width:100%;min-width:220px;text-align:left}.an-grid td{padding:4px 6px}' +
      '.an-form{display:grid;gap:10px}.an-form label{display:grid;gap:4px;font-size:.82rem;font-weight:700;color:var(--ink)}.an-form input{font:inherit;font-weight:400;padding:8px 10px;border:1px solid var(--line);border-radius:10px}.an-form small{font-weight:400}.an-cb{font-weight:400;display:flex;gap:6px;align-items:center}' +
      '.an-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:600px){.an-row{grid-template-columns:1fr}}' +
      '.an-dlg *,.an-form *{box-sizing:border-box}.an-form label>input,.an-form label>textarea{width:100%!important;max-width:100%;min-width:0}.an-form label{min-width:0}.an-dlg-in .an-t{width:100%}.an-dlg-in .an-t .an-in{width:80px}.an-dlg-in .an-t .an-in.w{width:100%;min-width:160px}.an-dlg{position:fixed;inset:0;background:rgba(12,32,46,.45);z-index:500;display:grid;place-items:center;padding:14px}.an-dlg-in{background:#fff;border-radius:18px;padding:20px;width:min(820px,100%);max-height:90vh;overflow:auto}.an-dlg-in h2{display:flex;gap:8px;align-items:center;margin-bottom:12px;color:var(--ink)}';
    document.head.appendChild(s);
  })();
  var CHANNELS = ['Meta (Facebook, Instagram)', 'Google', 'Influencers', 'Promotions & free samples', 'Other marketing'];
  var OPEX = ['Rent', 'Salaries', 'Utilities', 'Equipment & maintenance', 'Other costs'];
  function log(a, d) { if (typeof logAct === 'function') logAct('Analytics', a, d || ''); }
  function toast(m) { if (typeof uToast === 'function') uToast(m); }
  function rerender() { if (typeof current !== 'undefined' && current === 'analytics') render(); }
  function code() { return lsGet(K_CODE); }
  function call(fn, action, body) {
    return fetch(BASE + fn + '?action=' + action, { method: body ? 'POST' : 'GET', headers: { 'x-tt-code': code(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (d) { d.status = r.status; return d; }, function () { return { ok: false, status: r.status, error: 'HTTP ' + r.status }; }); });
  }
  function load() {
    if (!code() || A.loading) return; A.loading = true; A.err = ''; rerender();
    Promise.all([call('tt-shopify', 'data'), call('tt-finance', 'state')]).then(function (r) {
      A.loading = false;
      if (r[0].status === 401 || r[1].status === 401) { lsSet(K_CODE, ''); A.err = 'That access code is not valid.'; }
      else if (!r[0].ok) A.err = r[0].error || 'Could not load the Shopify data.';
      else if (!r[1].ok) A.err = r[1].error || 'Could not load the finance data.';
      else { A.sh = r[0]; A.fin = r[1]; }
      rerender();
    }, function () { A.loading = false; A.err = 'No connection to the server.'; rerender(); });
  }

  /* ── settings & money helpers ── */
  function S() {
    var s = (A.fin && A.fin.settings) || {};
    return { company: s.company || {}, tax: Object.assign({ vat_rate: 11, prices_include_vat: true, invoice_prefix: 'TT' }, s.tax || {}),
      costs: Object.assign({ default_food_cost_pct: 35, packaging_per_order: 1.5, delivery_per_order: 3, payment_fee_pct: 0 }, s.costs || {}),
      pay: Object.assign({ card_enabled: false, digest: 'md5', whish_note: '' }, s.payments || {}) };
  }
  function rate() { return (Number(S().tax.vat_rate) || 0) / 100; }
  function netOf(g) { return S().tax.prices_include_vat !== false ? g / (1 + rate()) : g; }
  function vatOf(g) { return S().tax.prices_include_vat !== false ? g - g / (1 + rate()) : g * rate(); }
  function m$(n) { var v = Number(n || 0); return (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function k$(n) { var v = Number(n || 0), a = Math.abs(v); return (v < 0 ? '−' : '') + '$' + (a >= 10000 ? (a / 1000).toFixed(1) + 'k' : a.toLocaleString('en-US', { maximumFractionDigits: 0 })); }
  function neg(v) { return Math.abs(v) < 0.005 ? m$(0) : '−' + m$(v); }
  function pct(n, d) { return d ? Math.round(n / d * 1000) / 10 : 0; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function mk(d) { var x = new Date(d); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2); }
  function dk(d) { var x = new Date(d); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function mLabel(k) { return MN[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(0, 4); }
  function lastMonths(n) { var out = [], d = new Date(); d.setDate(1); for (var i = n - 1; i >= 0; i--) { var x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(mk(x)); } return out; }

  /* ── data shaping ── */
  function validOrders() {
    return ((A.sh && A.sh.orders) || []).filter(function (o) { return !o.cancelled_at && ['VOIDED', 'REFUNDED'].indexOf(String(o.financial_status || '').toUpperCase()) < 0; });
  }
  function periodRange() {
    var now = new Date(), p = A.period, from, to = now;
    if (p === '7' || p === '30' || p === '90') from = new Date(now.getTime() - Number(p) * 864e5);
    else if (p === 'month') from = new Date(now.getFullYear(), now.getMonth(), 1);
    else if (p === 'lastmonth') { from = new Date(now.getFullYear(), now.getMonth() - 1, 1); to = new Date(now.getFullYear(), now.getMonth(), 1); }
    else from = new Date(0);
    return { from: from, to: to };
  }
  function inPeriod(list) { var r = periodRange(); return list.filter(function (o) { var t = new Date(o.created_at); return t >= r.from && t < r.to; }); }
  var PERIODS = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['month', 'This month'], ['lastmonth', 'Last month'], ['all', 'All synced orders']];

  /* unit cost of a Shopify product: its linked recipe (ingredients + kitchen time), else the default food-cost % */
  function costModel() {
    var has = typeof store === 'function', recipes = has ? store('products').all() : [], bom = has ? store('bom').all() : [], ings = has ? store('ingredients').all() : [];
    var links = has ? store('shopify_links').all() : [], cache = {};
    var pct0 = (Number(S().costs.default_food_cost_pct) || 0) / 100;
    return function (handle, price) {
      var key = handle + '|' + price; if (cache[key]) return cache[key];
      var l = links.filter(function (x) { return x.handle === handle; })[0], pid = l && l.product;
      var rec = pid ? byId(recipes, pid) : recipes.filter(function (x) { return x.handle === handle; })[0];
      var c = 0;
      if (rec && typeof productCost === 'function') { c = productCost(rec.id, bom, ings); if (typeof timeCostPerPortion === 'function') c += timeCostPerPortion(rec) || 0; }
      var out = c > 0 ? { cost: c, src: 'recipe', recipe: rec.name } : { cost: netOf(Number(price) || 0) * pct0, src: 'estimate', recipe: rec ? rec.name : '' };
      cache[key] = out; return out;
    };
  }
  /* money of a set of orders: gross, VAT, net, food cost, packaging, delivery, fees, contribution */
  function pnl(orders, cm) {
    cm = cm || costModel(); var c = S().costs, g = 0, food = 0, est = 0;
    orders.forEach(function (o) {
      g += Number(o.total) || 0;
      (o.line_items || []).forEach(function (l) { var u = cm(l.handle, l.price); food += u.cost * (l.qty || 0); if (u.src === 'estimate') est += u.cost * (l.qty || 0); });
    });
    var n = netOf(g), pack = orders.length * (Number(c.packaging_per_order) || 0), del = orders.length * (Number(c.delivery_per_order) || 0), fee = g * (Number(c.payment_fee_pct) || 0) / 100;
    var contrib = n - food - pack - del - fee;
    return { orders: orders.length, gross: g, vat: g - n, net: n, food: food, foodEst: est, pack: pack, del: del, fee: fee, contrib: contrib, gm: pct(n - food, n), cm: pct(contrib, n) };
  }
  function monthly(kind) {
    var o = {}; ((A.fin && A.fin.monthly) || []).forEach(function (r) { if (r.kind === kind) o[r.month] = (o[r.month] || 0) + Number(r.amount || 0); }); return o;
  }
  function buyers() { return ((A.sh && A.sh.customers) || []).filter(function (c) { return (c.orders_count || 0) > 0; }); }

  /* ── charts: single-series bars, inline SVG, hover tooltip ── */
  var TIP;
  function tipInit() {
    if (TIP) return; TIP = document.createElement('div'); TIP.className = 'an-tip'; document.body.appendChild(TIP);
    document.addEventListener('mousemove', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
      if (!t) { TIP.style.display = 'none'; return; }
      TIP.innerHTML = t.getAttribute('data-tip'); TIP.style.display = 'block';
      var x = Math.min(e.clientX + 14, window.innerWidth - TIP.offsetWidth - 8); TIP.style.left = x + 'px'; TIP.style.top = (e.clientY - TIP.offsetHeight - 12) + 'px';
    });
  }
  function bars(points, o) {
    o = o || {}; tipInit();
    var W = o.w || 640, H = o.h || 180, padL = 46, padB = 22, padT = 8, n = points.length || 1;
    var max = Math.max.apply(null, points.map(function (p) { return p.v; }).concat([0])) || 1;
    var step = Math.pow(10, Math.floor(Math.log10(max))), nice = Math.ceil(max / step) * step; if (nice / step > 6) step *= 2; nice = Math.ceil(max / step) * step;
    var bw = (W - padL) / n, gap = Math.max(2, Math.min(8, bw * .25)), ih = H - padB - padT, fmt = o.fmt || k$;
    var grid = '', ticks = 4;
    for (var i = 0; i <= ticks; i++) { var v = nice * i / ticks, y = padT + ih - ih * v / nice; grid += '<line x1="' + padL + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" class="an-g"/><text x="' + (padL - 6) + '" y="' + (y + 4) + '" class="an-yl">' + fmt(v) + '</text>'; }
    var every = Math.ceil(n / (o.labels || 12)), body = '';
    points.forEach(function (p, i) {
      var h = ih * p.v / nice, x = padL + i * bw + gap / 2, w = Math.max(1, bw - gap), y = padT + ih - h, r = Math.min(4, w / 2, h);
      var path = h > 0 ? 'M' + x + ',' + (padT + ih) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (padT + ih) + 'Z' : '';
      body += '<g data-tip="' + esc(p.tip || (p.label + ': ' + fmt(p.v))) + '"><rect x="' + (padL + i * bw) + '" y="' + padT + '" width="' + bw + '" height="' + ih + '" class="an-hit"/>' + (path ? '<path d="' + path + '" class="an-bar' + (p.muted ? ' mut' : '') + '"/>' : '') + '</g>';
      if (i % every === 0) body += '<text x="' + (padL + i * bw + bw / 2) + '" y="' + (H - 6) + '" class="an-xl">' + esc(p.short || p.label) + '</text>';
    });
    return '<svg class="an-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title || 'chart') + '">' + grid + body + '</svg>';
  }
  function panel(title, inner, sub) { return '<div class="panel an-p"><h3>' + title + '</h3>' + (sub ? '<p class="muted an-sub">' + sub + '</p>' : '') + inner + '</div>'; }
  function kpi(v, l, cls, sub) { return '<div class="kpi ' + (cls || '') + '"><div class="v">' + v + '</div><div class="l">' + esc(l) + (sub ? '<span class="an-ks">' + sub + '</span>' : '') + '</div></div>'; }
  function tbl(head, rows, foot) {
    return '<div class="tbl-scroll"><table class="t an-t"><thead><tr>' + head.map(function (h) { return '<th' + (h.n ? ' class="num"' : '') + '>' + h.l + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (head[i] && head[i].n ? ' class="num"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>' + (foot ? '<tfoot><tr>' + foot.map(function (c, i) { return '<th' + (head[i] && head[i].n ? ' class="num"' : '') + '>' + c + '</th>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>';
  }

  /* ── actions ── */
  window.anCode = function () { var v = ((document.getElementById('an-code') || {}).value || '').trim().toUpperCase(); if (!v) return; lsSet(K_CODE, v); log('access code entered'); load(); };
  window.anReload = function () { log('reload'); load(); };
  window.anTab = function (t) { A.tab = t; lsSet(K_TAB, t); log('tab', t); render(); };
  window.anPeriod = function (p) { A.period = p; lsSet(K_PER, p); log('period', p); render(); };
  window.anDraft = function (kind, month, label, val) { A.draft[kind + '|' + month + '|' + label] = val; };
  window.anSaveMonthly = function (kind) {
    var rows = [], have = {};
    ((A.fin && A.fin.monthly) || []).forEach(function (r) { have[r.kind + '|' + r.month + '|' + r.label] = 1; });
    Object.keys(A.draft).forEach(function (k) {
      var p = k.split('|'); if (p[0] !== kind) return;
      var v = String(A.draft[k]).trim();
      if (v === '') { if (have[k]) rows.push({ kind: p[0], month: p[1], label: p[2], delete: true }); }
      else rows.push({ kind: p[0], month: p[1], label: p[2], amount: Number(v.replace(/[^0-9.\-]/g, '')) || 0 });
    });
    if (!rows.length) { toast('Nothing changed'); return; }
    call('tt-finance', 'save_monthly', { rows: rows }).then(function (d) {
      if (!d.ok) { toast('Not saved: ' + (d.error || 'error')); return; }
      A.fin.monthly = d.monthly; Object.keys(A.draft).forEach(function (k) { if (k.indexOf(kind + '|') === 0) delete A.draft[k]; });
      log('monthly figures saved', kind + ' · ' + rows.length + ' cells'); toast('Saved'); rerender();
    });
  };
  window.anSaveSettings = function (key) {
    var f = document.getElementById('an-set-' + key); if (!f) return;
    var v = {}; Array.prototype.forEach.call(f.querySelectorAll('[name]'), function (el) {
      v[el.name] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value.trim();
    });
    call('tt-finance', 'save_settings', { key: key, value: v }).then(function (d) {
      if (!d.ok) { toast('Not saved: ' + (d.error || 'error')); return; }
      A.fin.settings = d.settings; log('settings saved', key); toast('Settings saved'); rerender();
    });
  };

  /* ── Overview ── */
  function overview() {
    var all = validOrders(), O = inPeriod(all), cm = costModel(), P = pnl(O, cm), byCust = {};
    ((A.sh && A.sh.customers) || []).forEach(function (c) { byCust[c.id] = c; });
    var r = periodRange(), newO = 0, custs = {};
    O.forEach(function (o) { var c = byCust[o.customer_id]; if (o.customer_id) custs[o.customer_id] = 1; if (c && new Date(c.shopify_created_at) >= new Date(new Date(o.created_at).getTime() - 864e5)) newO++; });
    var aov = O.length ? P.gross / O.length : 0;
    var k = '<div class="kpis an-kpis">' + kpi(k$(P.gross), 'Sales (incl. VAT)', 'good', m$(P.net) + ' before VAT') + kpi(O.length, 'Orders', '', Object.keys(custs).length + ' customers') +
      kpi(m$(aov), 'Average order', '', 'incl. VAT') + kpi(pct(newO, O.length) + '%', 'Orders from new customers', '', newO + ' new · ' + (O.length - newO) + ' returning') +
      kpi(P.gm + '%', 'Gross margin', P.gm >= 55 ? 'good' : P.gm >= 40 ? 'warn' : 'bad', 'after food cost') + kpi(k$(P.contrib), 'Contribution', P.contrib >= 0 ? 'good' : 'bad', P.cm + '% after packaging, delivery, fees') + '</div>';
    // daily sales
    var days = {}, d0 = O.length ? new Date(Math.max(r.from.getTime(), new Date(O.reduce(function (m, o) { return o.created_at < m ? o.created_at : m; }, O[0].created_at)).getTime())) : new Date(), pts = [];
    O.forEach(function (o) { var x = dk(o.created_at); days[x] = (days[x] || { v: 0, n: 0 }); days[x].v += Number(o.total) || 0; days[x].n++; });
    for (var t = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()); t < r.to && pts.length < 400; t.setDate(t.getDate() + 1)) {
      var key = dk(t), v = days[key] || { v: 0, n: 0 };
      pts.push({ label: key, short: t.getDate() + ' ' + MN[t.getMonth()], v: v.v, tip: '<b>' + t.toDateString().slice(0, 10) + '</b><br>' + m$(v.v) + ' · ' + v.n + ' orders' });
    }
    // products
    var prod = {};
    O.forEach(function (o) { (o.line_items || []).forEach(function (l) { var key = l.handle || l.title; var p = prod[key] || (prod[key] = { title: l.title, qty: 0, rev: 0 }); p.qty += l.qty || 0; p.rev += (l.qty || 0) * (Number(l.price) || 0); }); });
    var plist = Object.keys(prod).map(function (k) { return prod[k]; }).sort(function (a, b) { return b.rev - a.rev; }), prev = plist.reduce(function (s, p) { return s + p.rev; }, 0);
    // cities, weekdays, hours
    var city = {}; O.forEach(function (o) { var c = (o.ship_city || 'Not given').trim(); c = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase(); city[c] = city[c] || { n: 0, v: 0 }; city[c].n++; city[c].v += Number(o.total) || 0; });
    var clist = Object.keys(city).map(function (c) { return { c: c, n: city[c].n, v: city[c].v }; }).sort(function (a, b) { return b.v - a.v; });
    var wd = [0, 0, 0, 0, 0, 0, 0], wn = [0, 0, 0, 0, 0, 0, 0], hr = []; for (var h = 0; h < 24; h++) hr.push(0);
    O.forEach(function (o) { var x = new Date(o.created_at), i = (x.getDay() + 6) % 7; wd[i] += Number(o.total) || 0; wn[i]++; hr[x.getHours()]++; });
    var WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var top = tbl([{ l: 'Product' }, { l: 'Units', n: 1 }, { l: 'Sales', n: 1 }, { l: 'Share', n: 1 }], plist.slice(0, 12).map(function (p) {
      return [esc(p.title), p.qty, m$(p.rev), '<span class="an-share"><i style="width:' + pct(p.rev, prev) + '%"></i></span>' + pct(p.rev, prev) + '%'];
    }));
    var cities = tbl([{ l: 'City / area' }, { l: 'Orders', n: 1 }, { l: 'Sales', n: 1 }, { l: 'Share', n: 1 }], clist.slice(0, 12).map(function (c) { return [esc(c.c), c.n, m$(c.v), pct(c.v, P.gross) + '%']; }));
    var first = all.length ? all.reduce(function (m, o) { return o.created_at < m ? o.created_at : m; }, all[0].created_at) : '';
    return k + panel('Sales per day', bars(pts, { title: 'Sales per day', labels: 10 }), 'Hover a bar for the day\'s sales and orders.') +
      '<div class="an-2">' + panel('Best sellers', top) + panel('Where orders go', cities) + '</div>' +
      '<div class="an-2">' + panel('Sales by weekday', bars(WD.map(function (w, i) { return { label: w, v: wd[i], tip: '<b>' + w + '</b><br>' + m$(wd[i]) + ' · ' + wn[i] + ' orders' }; }), { h: 190, w: 420, title: 'Sales by weekday' })) +
      panel('Orders by hour of the day', bars(hr.map(function (n, i) { return { label: i + 'h', v: n, tip: '<b>' + i + ':00–' + (i + 1) + ':00</b><br>' + n + ' orders' }; }), { h: 190, w: 420, fmt: function (v) { return Math.round(v); }, title: 'Orders by hour', labels: 8 })) + '</div>' +
      '<p class="muted">Shopify lets this connection read orders from the last 60 days; orders are kept from ' + (first ? dk(first) : '—') + ' on and the history grows every day. Cancelled, voided and refunded orders are left out. Customer lifetime figures (LTV tab) cover every customer since the store opened.</p>';
  }

  /* ── LTV & CAC ── */
  function ltvModel() {
    var B = buyers(), cm = costModel(), P = pnl(validOrders(), cm), c = S().costs;
    var foodPct = P.net ? P.food / P.net : (Number(c.default_food_cost_pct) || 0) / 100;
    var perOrder = (Number(c.packaging_per_order) || 0) + (Number(c.delivery_per_order) || 0), fee = (Number(c.payment_fee_pct) || 0) / 100;
    function gp(rev, orders) { return netOf(rev) * (1 - foodPct) - orders * perOrder - rev * fee; }
    var rev = B.reduce(function (s, b) { return s + Number(b.amount_spent || 0); }, 0), ords = B.reduce(function (s, b) { return s + (b.orders_count || 0); }, 0);
    var now = Date.now(), yr = B.filter(function (b) { var a = (now - new Date(b.shopify_created_at)) / 864e5; return a >= 365 && a < 730; });
    var yrRev = yr.reduce(function (s, b) { return s + Number(b.amount_spent || 0); }, 0), yrOrd = yr.reduce(function (s, b) { return s + (b.orders_count || 0); }, 0);
    var sorted = B.map(function (b) { return Number(b.amount_spent || 0); }).sort(function (a, b) { return a - b; });
    var n = B.length || 1, ny = yr.length || 1;
    return { B: B, n: B.length, rev: rev, orders: ords, avgRev: rev / n, avgGp: gp(rev, ords) / n, median: sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0,
      perCust: ords / n, aov: ords ? rev / ords : 0, repeat: pct(B.filter(function (b) { return b.orders_count > 1; }).length, B.length),
      yrN: yr.length, yrRev: yrRev / ny, yrGp: gp(yrRev, yrOrd) / ny, foodPct: foodPct, gp: gp };
  }
  function cacRows(L) {
    var M = lastMonths(12), spend = monthly('marketing'), newC = {};
    L.B.forEach(function (b) { var k = mk(b.shopify_created_at); newC[k] = (newC[k] || 0) + 1; });
    return M.map(function (m) { var s = spend[m] || 0, n = newC[m] || 0; return { m: m, n: n, s: s, cac: n && s ? s / n : null, ratio: n && s ? L.yrGp / (s / n) : null }; });
  }
  function grid(kind, labels, months, note) {
    var cur = {}; ((A.fin && A.fin.monthly) || []).forEach(function (r) { if (r.kind === kind) cur[r.month + '|' + r.label] = r.amount; });
    var head = '<tr><th>Month</th>' + labels.map(function (l) { return '<th class="num">' + esc(l || 'Amount') + '</th>'; }).join('') + '<th class="num">Total</th></tr>';
    var body = months.slice().reverse().map(function (m) {
      var tot = 0;
      return '<tr><td><b>' + mLabel(m) + '</b></td>' + labels.map(function (l) {
        var v = cur[m + '|' + l]; if (v != null) tot += Number(v);
        return '<td class="num"><input class="an-in" inputmode="decimal" value="' + (v != null ? Number(v) : '') + '" placeholder="0" aria-label="' + esc(mLabel(m) + ' ' + (l || kind)) + '" onchange="anDraft(\'' + kind + '\',\'' + m + '\',\'' + esc(l).replace(/'/g, "\\'") + '\',this.value)"></td>';
      }).join('') + '<td class="num"><b>' + (tot ? m$(tot) : '—') + '</b></td></tr>';
    }).join('');
    return '<div class="tbl-scroll"><table class="t an-t an-grid"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' +
      '<p style="margin-top:10px"><button class="btn p s" onclick="anSaveMonthly(\'' + kind + '\')">' + ic('save') + ' Save</button> <span class="muted">' + (note || '') + '</span></p>';
  }
  function ltv() {
    var L = ltvModel(), rows = cacRows(L), withSpend = rows.filter(function (r) { return r.s > 0; });
    var sS = withSpend.reduce(function (s, r) { return s + r.s; }, 0), sN = withSpend.reduce(function (s, r) { return s + r.n; }, 0), cac = sN ? sS / sN : null;
    var ratio = cac ? L.yrGp / cac : null, payback = cac && L.yrGp > 0 ? cac / (L.yrGp / 12) : null;
    var k = '<div class="kpis an-kpis">' + kpi(m$(L.yrRev), 'First-year value per customer', 'good', 'sales incl. VAT · ' + m$(L.yrGp) + ' gross profit') +
      kpi(m$(L.avgRev), 'Lifetime value so far', '', m$(L.avgGp) + ' gross profit · median ' + m$(L.median)) +
      kpi(cac != null ? m$(cac) : '—', 'Cost to win a customer (CAC)', cac == null ? 'warn' : '', cac != null ? 'last ' + withSpend.length + ' months with spend' : 'enter marketing spend below') +
      kpi(ratio != null ? ratio.toFixed(1) + ' : 1' : '—', 'LTV : CAC', ratio == null ? '' : ratio >= 3 ? 'good' : ratio >= 1 ? 'warn' : 'bad', 'healthy ≥ 3 : 1 (first-year gross profit)') +
      kpi(payback != null ? payback.toFixed(1) + ' mo' : '—', 'Payback', payback == null ? '' : payback <= 6 ? 'good' : 'warn', 'months of gross profit to repay CAC') +
      kpi(L.repeat + '%', 'Customers who reorder', L.repeat >= 40 ? 'good' : 'warn', L.perCust.toFixed(2) + ' orders each · AOV ' + m$(L.aov)) + '</div>';
    var maxCac = L.yrGp / 3;
    var guide = '<div class="an-note">' + ic('target') + '<div><b>How much can you spend to win a customer?</b> A new customer brings about <b>' + m$(L.yrGp) + '</b> of gross profit in their first year ' +
      '(after food cost ' + Math.round(L.foodPct * 100) + '% of sales before VAT, packaging, delivery and fees). To keep LTV : CAC at 3 : 1, keep CAC under <b>' + m$(maxCac) + '</b>; above <b>' + m$(L.yrGp) + '</b> each new customer loses money in year one.</div></div>';
    // cohorts
    var Q = {}; L.B.forEach(function (b) { var d = new Date(b.shopify_created_at), q = d.getFullYear() + ' Q' + (Math.floor(d.getMonth() / 3) + 1); var x = Q[q] || (Q[q] = { n: 0, rev: 0, o: 0, rep: 0 }); x.n++; x.rev += Number(b.amount_spent || 0); x.o += b.orders_count || 0; if (b.orders_count > 1) x.rep++; });
    var qk = Object.keys(Q).sort(), qmax = Math.max.apply(null, qk.map(function (q) { return Q[q].rev / Q[q].n; }).concat([1]));
    var coh = tbl([{ l: 'First order in' }, { l: 'Customers', n: 1 }, { l: 'Sales each', n: 1 }, { l: 'Gross profit each', n: 1 }, { l: 'Orders each', n: 1 }, { l: 'Reordered', n: 1 }, { l: '' }], qk.map(function (q) {
      var x = Q[q], a = x.rev / x.n;
      return [q, x.n, m$(a), m$(L.gp(x.rev, x.o) / x.n), (x.o / x.n).toFixed(1), pct(x.rep, x.n) + '%', '<span class="an-share w"><i style="width:' + Math.round(a / qmax * 100) + '%"></i></span>'];
    }));
    // segments
    var seg = [['1 order', 1, 1], ['2–3 orders', 2, 3], ['4–9 orders', 4, 9], ['10+ orders', 10, 1e9]].map(function (s) {
      var g = L.B.filter(function (b) { return b.orders_count >= s[1] && b.orders_count <= s[2]; }), rv = g.reduce(function (t, b) { return t + Number(b.amount_spent || 0); }, 0);
      return [s[0], g.length + ' <span class="muted">(' + pct(g.length, L.n) + '%)</span>', m$(rv), pct(rv, L.rev) + '%', m$(g.length ? rv / g.length : 0)];
    });
    var segT = tbl([{ l: 'Segment' }, { l: 'Customers', n: 1 }, { l: 'Sales', n: 1 }, { l: 'Share of sales', n: 1 }, { l: 'Per customer', n: 1 }], seg);
    var cacT = tbl([{ l: 'Month' }, { l: 'New customers', n: 1 }, { l: 'Marketing spend', n: 1 }, { l: 'CAC', n: 1 }, { l: 'LTV : CAC', n: 1 }], rows.slice().reverse().map(function (r) {
      return [mLabel(r.m), r.n, r.s ? m$(r.s) : '<span class="muted">—</span>', r.cac != null ? m$(r.cac) : '<span class="muted">—</span>',
        r.ratio != null ? '<b class="' + (r.ratio >= 3 ? 'an-ok' : r.ratio >= 1 ? 'an-wa' : 'an-bad') + '">' + r.ratio.toFixed(1) + ' : 1</b>' : '<span class="muted">—</span>'];
    }), ['Total', rows.reduce(function (s, r) { return s + r.n; }, 0), m$(rows.reduce(function (s, r) { return s + r.s; }, 0)), cac != null ? m$(cac) : '—', ratio != null ? ratio.toFixed(1) + ' : 1' : '—']);
    return k + guide +
      panel('New paying customers per month', bars(rows.map(function (r) { return { label: mLabel(r.m), short: r.m.slice(5) + '/' + r.m.slice(2, 4), v: r.n, tip: '<b>' + mLabel(r.m) + '</b><br>' + r.n + ' new customers' + (r.cac != null ? '<br>CAC ' + m$(r.cac) : '') }; }), { h: 170, fmt: function (v) { return Math.round(v); }, title: 'New customers per month' })) +
      panel('CAC by month', cacT, 'CAC = marketing spend ÷ new paying customers that month.') + panel('Who brings the sales', segT, 'Lifetime, every customer since the store opened.') +
      panel('Customer groups by first order (cohorts)', coh, 'Older groups have had more time to reorder. "First-year value" uses customers who joined 12 to 24 months ago (' + L.yrN + ' customers).') +
      panel('Marketing spend per month', grid('marketing', CHANNELS, lastMonths(12), 'Type what was spent each month (ads, influencers, promotions, free samples). Used for CAC on every computer.'));
  }

  /* ── Costing & P&L ── */
  function costing() {
    var cm = costModel(), O = inPeriod(validOrders()), prods = ((A.sh && A.sh.products) || []).filter(function (p) { return p.status === 'ACTIVE'; });
    var sold = {}; O.forEach(function (o) { (o.line_items || []).forEach(function (l) { var s = sold[l.handle] || (sold[l.handle] = { q: 0, r: 0 }); s.q += l.qty || 0; s.r += (l.qty || 0) * (Number(l.price) || 0); }); });
    var rows = prods.map(function (p) {
      var price = Number(p.price_min) || 0, u = cm(p.handle, price), net = netOf(price), s = sold[p.handle] || { q: 0, r: 0 };
      return { title: p.title, handle: p.handle, price: price, net: net, cost: u.cost, src: u.src, recipe: u.recipe, margin: net - u.cost, mpct: pct(net - u.cost, net), q: s.q, rev: netOf(s.r), gp: netOf(s.r) - u.cost * s.q };
    });
    var est = rows.filter(function (r) { return r.src === 'estimate'; }).length;
    var list = ttList({ id: 'an-costing', page: 'analytics', rows: rows.sort(function (a, b) { return b.gp - a.gp; }), ph: 'Search product or recipe…', noViews: true,
      search: function (r) { return r.title + ' ' + r.recipe; },
      filters: [{ k: 'src', l: 'Cost source', opts: [['recipe', 'From recipe'], ['estimate', 'Estimated (no recipe cost yet)']], test: function (r, v) { return r.src === v; } },
                { k: 'm', l: 'Margin', opts: [['low', 'Below 50%'], ['mid', '50–65%'], ['high', 'Above 65%']], test: function (r, v) { return v === 'low' ? r.mpct < 50 : v === 'mid' ? r.mpct >= 50 && r.mpct <= 65 : r.mpct > 65; } },
                { k: 's', l: 'Sales', opts: [['yes', 'Sold in the period'], ['no', 'Not sold']], test: function (r, v) { return v === 'yes' ? r.q > 0 : r.q === 0; } }],
      cols: [
        { k: 'p', l: 'Product', wrap: true, html: function (r) { return '<b>' + esc(r.title) + '</b><div class="il-sub muted">' + (r.recipe ? 'Recipe: ' + esc(r.recipe) : 'No recipe linked') + '</div>'; }, text: function (r) { return r.title; } },
        { k: 'price', l: 'Price', num: true, html: function (r) { return m$(r.price); }, sort: function (r) { return r.price; } },
        { k: 'net', l: 'Before VAT', num: true, html: function (r) { return m$(r.net); }, sort: function (r) { return r.net; } },
        { k: 'cost', l: 'Unit cost', num: true, html: function (r) { return m$(r.cost) + '<div class="il-sub ' + (r.src === 'recipe' ? 'muted' : 'an-wa') + '">' + (r.src === 'recipe' ? 'recipe' : 'estimated') + '</div>'; }, text: function (r) { return r2(r.cost) + (r.src === 'recipe' ? '' : ' (estimated)'); }, sort: function (r) { return r.cost; } },
        { k: 'mg', l: 'Margin', num: true, html: function (r) { return m$(r.margin) + '<div class="il-sub"><b class="' + (r.mpct >= 65 ? 'an-ok' : r.mpct >= 50 ? 'an-wa' : 'an-bad') + '">' + r.mpct + '%</b></div>'; }, text: function (r) { return r2(r.margin) + ' (' + r.mpct + '%)'; }, sort: function (r) { return r.mpct; } },
        { k: 'q', l: 'Units sold', num: true, html: function (r) { return r.q || '<span class="muted">0</span>'; }, sort: function (r) { return r.q; } },
        { k: 'rev', l: 'Sales before VAT', num: true, html: function (r) { return m$(r.rev); }, sort: function (r) { return r.rev; } },
        { k: 'gp', l: 'Gross profit', num: true, html: function (r) { return '<b>' + m$(r.gp) + '</b>'; }, sort: function (r) { return r.gp; } }],
      foot: function (rs) {
        var q = 0, rv = 0, gp = 0; rs.forEach(function (r) { q += r.q; rv += r.rev; gp += r.gp; });
        return '<tr><th colspan="5">Total</th><th class="num">' + q + '</th><th class="num">' + m$(rv) + '</th><th class="num">' + m$(gp) + ' (' + pct(gp, rv) + '%)</th></tr>';
      } });
    // monthly P&L
    var byM = {}; validOrders().forEach(function (o) { (byM[mk(o.created_at)] = byM[mk(o.created_at)] || []).push(o); });
    var mkt = monthly('marketing'), opx = monthly('opex'), months = Object.keys(byM).sort();
    var lines = [['Orders', function (p) { return p.orders; }], ['Sales incl. VAT', function (p) { return m$(p.gross); }], ['VAT collected', function (p) { return neg(p.vat); }],
      ['<b>Net sales</b>', function (p) { return '<b>' + m$(p.net) + '</b>'; }], ['Food cost (recipes)', function (p) { return neg(p.food); }], ['Packaging', function (p) { return neg(p.pack); }],
      ['Delivery', function (p) { return neg(p.del); }], ['Payment fees', function (p) { return neg(p.fee); }], ['<b>Contribution</b>', function (p) { return '<b>' + m$(p.contrib) + '</b> <span class="muted">' + p.cm + '%</span>'; }],
      ['Marketing', function (p) { return p.mk ? '−' + m$(p.mk) : '<span class="muted">—</span>'; }], ['Operating costs', function (p) { return p.op ? '−' + m$(p.op) : '<span class="muted">—</span>'; }],
      ['<b>Net profit</b>', function (p) { var v = p.contrib - p.mk - p.op; return '<b class="' + (v >= 0 ? 'an-ok' : 'an-bad') + '">' + m$(v) + '</b>'; }]];
    var cols = months.map(function (m) { var p = pnl(byM[m], cm); p.mk = mkt[m] || 0; p.op = opx[m] || 0; return p; });
    var pl = '<div class="tbl-scroll"><table class="t an-t"><thead><tr><th></th>' + months.map(function (m) { return '<th class="num">' + mLabel(m) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      lines.map(function (l) { return '<tr><td>' + l[0] + '</td>' + cols.map(function (p) { return '<td class="num">' + l[1](p) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    var c = S().costs;
    return '<div class="an-note">' + ic('info') + '<div>Unit cost = the linked recipe\'s ingredients and kitchen time (Recipes · BOM). ' + (est ? '<b>' + est + ' products have no recipe cost yet</b> and use the default food cost of ' + c.default_food_cost_pct + '% of the price before VAT; add their ingredients in Recipes · BOM for exact margins. ' : '') +
      'Per order: packaging ' + m$(c.packaging_per_order) + ', delivery ' + m$(c.delivery_per_order) + ', payment fees ' + c.payment_fee_pct + '% (change them in Settings).</div></div>' +
      '<h3 class="an-h">Margin per product</h3>' + list +
      panel('Profit & loss by month', pl, 'The first month starts with the first synced order, so it may be partial. Marketing and operating costs come from the grids below.') +
      panel('Operating costs per month', grid('opex', OPEX, lastMonths(12), 'Fixed costs not tied to an order. Used in the P&L above.'));
  }

  /* ── VAT ── */
  function vat() {
    var t = S().tax, byM = {}, inV = monthly('input_vat'), inv = (A.fin && A.fin.invoices) || [];
    validOrders().forEach(function (o) { var k = mk(o.created_at); var x = byM[k] || (byM[k] = { n: 0, g: 0 }); x.n++; x.g += Number(o.total) || 0; });
    var ivM = {}; inv.forEach(function (i) { if (i.status !== 'issued') return; var k = mk(i.issued_at); var x = ivM[k] || (ivM[k] = { n: 0, v: 0 }); x.n++; x.v += Number(i.vat) || 0; });
    var months = Object.keys(byM).concat(Object.keys(inV)).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().reverse();
    var rows = months.map(function (m) { var x = byM[m] || { n: 0, g: 0 }, out = vatOf(x.g), iv = inV[m] || 0; return { m: m, n: x.n, g: x.g, net: x.g - out, out: out, inp: iv, pay: out - iv, inv: (ivM[m] || {}).n || 0, invV: (ivM[m] || {}).v || 0 }; });
    var thisM = rows.filter(function (r) { return r.m === mk(new Date()); })[0] || { out: 0, inp: 0, pay: 0 };
    var k = '<div class="kpis an-kpis">' + kpi(t.vat_rate + '%', 'VAT rate', '', t.prices_include_vat !== false ? 'prices include VAT' : 'VAT added on top') + kpi(m$(thisM.out), 'VAT collected this month', '', 'on sales') +
      kpi(m$(thisM.inp), 'VAT paid on purchases', '', 'this month, typed below') + kpi(m$(thisM.pay), 'VAT to pay this month', thisM.pay > 0 ? 'warn' : 'good', 'collected − paid') + '</div>';
    var list = ttList({ id: 'an-vat', page: 'analytics', rows: rows, noViews: true,
      cols: [{ k: 'm', l: 'Month', html: function (r) { return '<b>' + mLabel(r.m) + '</b>'; }, text: function (r) { return r.m; }, sort: function (r) { return r.m; } },
        { k: 'n', l: 'Orders', num: true, html: function (r) { return r.n; }, sort: function (r) { return r.n; } },
        { k: 'g', l: 'Sales incl. VAT', num: true, html: function (r) { return m$(r.g); }, text: function (r) { return r2(r.g); }, sort: function (r) { return r.g; } },
        { k: 'net', l: 'Sales before VAT', num: true, html: function (r) { return m$(r.net); }, text: function (r) { return r2(r.net); }, sort: function (r) { return r.net; } },
        { k: 'out', l: 'VAT collected', num: true, html: function (r) { return m$(r.out); }, text: function (r) { return r2(r.out); }, sort: function (r) { return r.out; } },
        { k: 'inp', l: 'VAT paid (purchases)', num: true, html: function (r) { return m$(r.inp); }, text: function (r) { return r2(r.inp); }, sort: function (r) { return r.inp; } },
        { k: 'pay', l: 'Net VAT', num: true, html: function (r) { return '<b>' + m$(r.pay) + '</b>'; }, text: function (r) { return r2(r.pay); }, sort: function (r) { return r.pay; } },
        { k: 'inv', l: 'Tax invoices', num: true, html: function (r) { return r.inv ? r.inv + ' <span class="muted">(' + m$(r.invV) + ' VAT)</span>' : '<span class="muted">0</span>'; }, text: function (r) { return r.inv; }, sort: function (r) { return r.inv; } }],
      foot: function (rs) { var s = function (f) { return rs.reduce(function (t, r) { return t + r[f]; }, 0); }; return '<tr><th>Total</th><th class="num">' + s('n') + '</th><th class="num">' + m$(s('g')) + '</th><th class="num">' + m$(s('net')) + '</th><th class="num">' + m$(s('out')) + '</th><th class="num">' + m$(s('inp')) + '</th><th class="num">' + m$(s('pay')) + '</th><th class="num">' + s('inv') + '</th></tr>'; } });
    return k + list + panel('VAT paid on purchases (input VAT)', grid('input_vat', [''], lastMonths(12), 'From supplier invoices with VAT. Deducted from the VAT collected.')) +
      '<p class="muted">VAT collected is worked out from each order total at ' + t.vat_rate + '% (' + (t.prices_include_vat !== false ? 'prices include VAT: total × ' + t.vat_rate + ' ÷ ' + (100 + Number(t.vat_rate)) : 'VAT added on top') + '). This is a working summary for your accountant, not a filed return.</p>';
  }

  /* ── Invoices ── */
  var DLG = null;
  function closeDlg() { var d = document.getElementById('an-dlg'); if (d) d.remove(); DLG = null; }
  window.anDlgClose = closeDlg;
  function orderByName(name) { name = String(name || '').trim().replace(/^#?/, '#').toLowerCase(); return ((A.sh && A.sh.orders) || []).filter(function (o) { return String(o.name).toLowerCase() === name; })[0]; }
  window.anInvoiceNew = function (orderName, reqId) {
    var o = orderByName(orderName), rq = reqId ? ((A.fin && A.fin.requests) || []).filter(function (r) { return r.id === reqId; })[0] : null;
    DLG = { order: o, req: rq };
    var bt = rq ? { name: rq.company, vat_no: rq.vat_no, address: rq.address, email: rq.email, phone: rq.phone } :
      o ? { name: o.customer_name || o.ship_name || '', vat_no: '', address: [o.ship_address, o.ship_city].filter(Boolean).join(', '), email: o.email || '', phone: o.phone || '' } : { name: '', vat_no: '', address: '', email: '', phone: '' };
    var lines = o ? (o.line_items || []).map(function (l) { return { desc: l.title + (l.variant && l.variant !== 'Default Title' ? ' — ' + l.variant : ''), qty: l.qty, unit: l.price }; }) : [{ desc: '', qty: 1, unit: 0 }];
    if (o) { var sum = lines.reduce(function (s, l) { return s + l.qty * l.unit; }, 0), diff = r2((Number(o.total) || 0) - sum); if (Math.abs(diff) >= 0.01) lines.push({ desc: diff > 0 ? 'Delivery' : 'Discount', qty: 1, unit: diff }); }
    var orders = ((A.sh && A.sh.orders) || []).slice(0, 400).map(function (x) { return '<option value="' + esc(x.name) + '">' + esc((x.customer_name || '') + ' · ' + m$(x.total)) + '</option>'; }).join('');
    var f = function (n, l, v, ph) { return '<label>' + l + '<input name="' + n + '" value="' + esc(v || '') + '" placeholder="' + esc(ph || '') + '"></label>'; };
    var html = '<div class="an-dlg" id="an-dlg" onclick="if(event.target===this)anDlgClose()"><div class="an-dlg-in"><h2>' + ic('receipt') + ' New tax invoice</h2>' +
      '<div class="an-form"><label>Shopify order<input id="an-ord" list="an-ords" value="' + esc(o ? o.name : orderName || '') + '" placeholder="#1234" onchange="anInvoiceNew(this.value,' + (reqId || 0) + ')"></label><datalist id="an-ords">' + orders + '</datalist>' +
      (rq ? '<p class="muted">Details sent by the customer on ' + dk(rq.created_at) + (rq.note ? ' — note: ' + esc(rq.note) : '') + '</p>' : '') + (orderName && !o ? '<p class="an-bad">Order ' + esc(orderName) + ' is not in the synced orders (older than 60 days?). Type the lines by hand.</p>' : '') +
      '<div class="an-row" id="an-bt">' + f('name', 'Bill to (company or name)', bt.name) + f('vat_no', 'VAT / MOF number', bt.vat_no) + f('address', 'Address', bt.address) + f('email', 'Email', bt.email) + f('phone', 'Phone', bt.phone) + '</div>' +
      '<table class="t an-t" id="an-lines"><thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th></th></tr></thead><tbody>' + lines.map(lineRow).join('') + '</tbody></table>' +
      '<p><button class="btn o s" onclick="anLineAdd()">' + ic('plus') + ' Add a line</button></p>' +
      '<p class="muted">Unit prices ' + (S().tax.prices_include_vat !== false ? 'include' : 'exclude') + ' VAT (' + S().tax.vat_rate + '%). The invoice number is given when you issue it and is never reused.</p>' +
      '<div class="il-acts" style="justify-content:flex-end"><button class="btn o" onclick="anDlgClose()">Cancel</button><button class="btn p" onclick="anInvoiceIssue()">' + ic('check') + ' Issue invoice</button></div></div></div></div>';
    closeDlg(); DLG = { order: o, req: rq }; document.body.insertAdjacentHTML('beforeend', html);
  };
  function lineRow(l) { return '<tr><td><input class="an-in w" value="' + esc(l.desc) + '"></td><td class="num"><input class="an-in" inputmode="decimal" value="' + (l.qty || 1) + '"></td><td class="num"><input class="an-in" inputmode="decimal" value="' + r2(l.unit || 0) + '"></td><td><button class="u-ib del" title="Remove" onclick="this.closest(\'tr\').remove()">' + ic('trash') + '</button></td></tr>'; }
  window.anLineAdd = function () { document.querySelector('#an-lines tbody').insertAdjacentHTML('beforeend', lineRow({ desc: '', qty: 1, unit: 0 })); };
  window.anInvoiceIssue = function () {
    var bt = {}; Array.prototype.forEach.call(document.querySelectorAll('#an-bt [name]'), function (el) { bt[el.name] = el.value.trim(); });
    var lines = Array.prototype.map.call(document.querySelectorAll('#an-lines tbody tr'), function (tr) { var i = tr.querySelectorAll('input'); return { desc: i[0].value.trim(), qty: Number(i[1].value) || 0, unit: Number(i[2].value) || 0 }; }).filter(function (l) { return l.desc && l.qty; });
    if (!bt.name) { toast('Add the bill-to name'); return; }
    if (!lines.length) { toast('Add at least one line'); return; }
    var o = DLG && DLG.order, rq = DLG && DLG.req, who = typeof currentUser === 'function' ? (currentUser() || {}).name : '';
    call('tt-finance', 'issue_invoice', { order_id: o ? o.id : '', order_name: o ? o.name : (document.getElementById('an-ord') || {}).value || '', bill_to: bt, lines: lines, currency: o ? o.currency : 'USD', issued_by: who || '', request_id: rq ? rq.id : null }).then(function (d) {
      if (!d.ok) { toast('Not issued: ' + (d.error || 'error')); return; }
      A.fin.invoices.unshift(d.invoice); if (rq) { rq.status = 'done'; rq.invoice_id = d.invoice.id; }
      log('invoice issued', d.invoice.number + ' · ' + (d.invoice.order_name || '') + ' · ' + m$(d.invoice.total)); closeDlg(); toast('Invoice ' + d.invoice.number + ' issued'); rerender(); anInvoicePrint(d.invoice.id);
    });
  };
  window.anInvoiceVoid = function (id) {
    var i = ((A.fin && A.fin.invoices) || []).filter(function (x) { return x.id === id; })[0]; if (!i) return;
    var why = prompt('Void invoice ' + i.number + '? It keeps its number and shows as VOID.\n\nReason:', ''); if (why === null) return;
    call('tt-finance', 'void_invoice', { id: id, reason: why }).then(function (d) { if (!d.ok) { toast('Not saved'); return; } i.status = 'void'; i.void_reason = why; log('invoice voided', i.number + ' — ' + why); rerender(); });
  };
  window.anReqStatus = function (id, st) {
    var r = ((A.fin && A.fin.requests) || []).filter(function (x) { return x.id === id; })[0]; if (!r) return;
    call('tt-finance', 'request_status', { id: id, status: st }).then(function (d) { if (!d.ok) { toast('Not saved'); return; } r.status = st; log('invoice request ' + st, r.order_ref + ' · ' + r.company); rerender(); });
  };
  function invoiceHtml(i) {
    var c = S().company, bt = i.bill_to || {}, cur = function (n) { return m$(n); };
    return '<div class="inv"><div class="inv-h"><div><div class="inv-logo">Tiny Tummy</div><div><b>' + esc(c.legal_name || 'Tiny Tummy') + '</b></div><div>' + esc(c.address || '') + '</div><div>' + esc([c.phone, c.email].filter(Boolean).join(' · ')) + '</div>' + (c.vat_no ? '<div>VAT / MOF no. <b>' + esc(c.vat_no) + '</b></div>' : '') + '</div>' +
      '<div class="inv-t"><h1>TAX INVOICE' + (i.status === 'void' ? ' <span class="void">VOID</span>' : '') + '</h1><div>No. <b>' + esc(i.number) + '</b></div><div>Date ' + dk(i.issued_at) + '</div>' + (i.order_name ? '<div>Order ' + esc(i.order_name) + '</div>' : '') + '</div></div>' +
      '<div class="inv-b"><div class="muted">Bill to</div><b>' + esc(bt.name) + '</b>' + (bt.vat_no ? '<div>VAT / MOF no. ' + esc(bt.vat_no) + '</div>' : '') + '<div>' + esc(bt.address || '') + '</div><div>' + esc([bt.phone, bt.email].filter(Boolean).join(' · ')) + '</div></div>' +
      '<table><thead><tr><th>Description</th><th class="n">Qty</th><th class="n">Unit price</th><th class="n">Amount</th></tr></thead><tbody>' +
      (i.lines || []).map(function (l) { return '<tr><td>' + esc(l.desc) + '</td><td class="n">' + l.qty + '</td><td class="n">' + cur(l.unit) + '</td><td class="n">' + cur(l.amount) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<table class="inv-tot"><tr><td>Subtotal before VAT</td><td class="n">' + cur(i.subtotal) + '</td></tr><tr><td>VAT ' + Number(i.vat_rate) + '%</td><td class="n">' + cur(i.vat) + '</td></tr><tr class="g"><td>Total (' + esc(i.currency) + ')</td><td class="n">' + cur(i.total) + '</td></tr></table>' +
      (i.status === 'void' ? '<p class="void-r">Voided: ' + esc(i.void_reason || '') + '</p>' : '') + '<p class="inv-f">' + esc(c.footer || '') + '</p></div>';
  }
  var DOC_CSS = 'body{font-family:Helvetica,Arial,sans-serif;color:#17455e;margin:32px;font-size:13px}h1{font-size:22px;margin:0 0 6px}h2{font-size:17px;margin:26px 0 8px;border-bottom:2px solid #f0b64b;padding-bottom:4px}' +
    'table{width:100%;border-collapse:collapse;margin:10px 0}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e7e1d2;vertical-align:top}th{font-size:11px;text-transform:uppercase;color:#64808e}.n{text-align:right;font-variant-numeric:tabular-nums}' +
    '.inv-h{display:flex;justify-content:space-between;gap:20px}.inv-logo{font-size:24px;font-weight:800;color:#90b94e}.inv-t{text-align:right}.inv-b{margin:22px 0;padding:12px;background:#f8f4ea;border-radius:8px}.muted{color:#64808e}' +
    '.inv-tot{width:320px;margin-left:auto}.inv-tot .g td{font-weight:800;font-size:15px;border-top:2px solid #17455e}.inv-f{margin-top:30px;color:#64808e}.void{color:#b23a48;border:2px solid #b23a48;padding:0 8px;border-radius:6px}.void-r{color:#b23a48}' +
    '.kp{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.kp div{border:1px solid #e7e1d2;border-radius:8px;padding:8px}.kp b{display:block;font-size:17px}.kp span{font-size:10px;text-transform:uppercase;color:#64808e}' +
    '@media print{body{margin:14mm}.np{display:none}h2{break-after:avoid}table{break-inside:auto}tr{break-inside:avoid}}';
  function openDoc(title, inner) {
    var w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to print'); return; }
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' + DOC_CSS + '</style></head><body><p class="np"><button onclick="print()">Print / Save as PDF</button></p>' + inner + '</body></html>');
    w.document.close();
  }
  window.anInvoicePrint = function (id) {
    var i = ((A.fin && A.fin.invoices) || []).filter(function (x) { return x.id === id; })[0]; if (!i) return;
    log('invoice printed', i.number); openDoc('Invoice ' + i.number, invoiceHtml(i));
  };
  window.anCopyForm = function () {
    var u = location.href.replace(/dashboard\.html.*$/, 'invoice.html');
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('Link copied: ' + u); }); else prompt('Invoice request form:', u);
    log('invoice form link copied');
  };
  /* ── Invoice payments: pay link (MontyPay card), paid / unpaid ── */
  var PAY_METHODS = [['cash', 'Cash'], ['bank transfer', 'Bank transfer'], ['whish', 'Whish'], ['omt', 'OMT'], ['card (pos)', 'Card (machine)'], ['card (montypay)', 'Card (MontyPay link)'], ['cheque', 'Cheque'], ['other', 'Other']];
  function invById(id) { return ((A.fin && A.fin.invoices) || []).filter(function (x) { return x.id === id; })[0]; }
  function payTries(id) { return ((A.fin && A.fin.payments) || []).filter(function (p) { return p.invoice_id === id; }); }
  function payPill(i) {
    if (i.status === 'void') return '<span class="muted">—</span>';
    var open = payTries(i.id).filter(function (p) { return p.status === 'pending'; }).length;
    return i.pay_status === 'paid' ? '<span class="ostat" style="--sc:#2e8770">paid</span><div class="il-sub muted">' + esc(i.pay_method || '') + (i.paid_at ? ' · ' + dk(i.paid_at) : '') + '</div>' :
      i.pay_status === 'refunded' ? '<span class="ostat" style="--sc:#8a979e">refunded</span>' :
      '<span class="ostat" style="--sc:#c98a1b">unpaid</span>' + (open ? '<div class="il-sub an-wa">card payment started</div>' : '');
  }
  function payUrl(t) { return location.href.replace(/dashboard\.html.*$/, 'pay.html') + '?i=' + t; }
  window.anPayLink = function (id) {
    var i = invById(id); if (!i) return;
    var go = function (t) {
      i.pay_token = t; var u = payUrl(t), bt = i.bill_to || {}, P = S().pay, ready = A.fin.montypay && A.fin.montypay.ready;
      var phone = String(bt.phone || '').replace(/[^0-9]/g, '');
      if (phone.indexOf('00') === 0) phone = phone.slice(2); else if (phone && phone.indexOf('961') !== 0) { phone = phone.replace(/^0/, ''); if (phone.length <= 8) phone = '961' + phone; }
      var msg = 'Hello' + (bt.name ? ' ' + bt.name : '') + ', here is your Tiny Tummy invoice ' + i.number + ' (' + m$(i.total) + '). You can pay it by card here: ' + u;
      var tries = payTries(id).map(function (p) { return '<tr><td>' + dk(p.created_at) + '</td><td>' + esc(p.order_number) + '</td><td>' + esc(p.status) + '</td><td>' + esc(p.card || '') + '</td><td class="il-sub">' + esc(p.reason || '') + '</td></tr>'; }).join('');
      closeDlg();
      document.body.insertAdjacentHTML('beforeend', '<div class="an-dlg" id="an-dlg" onclick="if(event.target===this)anDlgClose()"><div class="an-dlg-in"><h2>' + ic('receipt') + ' Pay link — ' + esc(i.number) + ' · ' + m$(i.total) + '</h2>' +
        (!P.card_enabled || !ready ? '<div class="an-note warn">' + ic('alert') + '<div>Card payment is <b>not switched on yet</b>' + (!ready ? ' (the MontyPay keys are not set on the server)' : '') + '. The link already works: the customer sees the invoice and that card payment opens soon. <a href="#" onclick="anDlgClose();anTab(\'settings\');return false">Settings</a></div></div>' : '') +
        '<p class="muted">Send this link to the customer. It never expires: they see the invoice and pay by card on MontyPay\'s secure page. The invoice turns <b>paid</b> here by itself.</p>' +
        '<div class="an-paybox"><input id="an-payurl" readonly value="' + esc(u) + '" onclick="this.select()"><button class="btn p s" onclick="anPayCopy()">Copy</button></div>' +
        '<div class="il-acts"><a class="btn g s" target="_blank" rel="noopener" href="https://wa.me/' + phone + '?text=' + encodeURIComponent(msg) + '" onclick="anPayLog(\'pay link sent on WhatsApp\',\'' + esc(i.number) + '\')">Send on WhatsApp</a><a class="btn o s" target="_blank" rel="noopener" href="' + esc(u) + '">' + ic('eye') + ' Open as the customer</a>' +
        (payTries(id).length ? '<button class="btn o s" onclick="anPayCheck(' + id + ')">' + ic('refresh') + ' Check with MontyPay</button>' : '') + '</div>' +
        (tries ? '<h3 style="margin-top:16px">Card attempts</h3><div class="tbl-scroll"><table class="t an-t"><thead><tr><th>Date</th><th>Reference</th><th>State</th><th>Card</th><th>Note</th></tr></thead><tbody>' + tries + '</tbody></table></div>' : '') +
        '<div class="il-acts" style="justify-content:flex-end;margin-top:14px"><button class="btn o" onclick="anDlgClose()">Close</button></div></div></div>');
    };
    if (i.pay_token) { log('pay link opened', i.number); go(i.pay_token); return; }
    call('tt-finance', 'pay_link', { id: id }).then(function (d) { if (!d.ok) { toast('Not ready: ' + (d.error || 'error')); return; } log('pay link created', i.number); go(d.token); });
  };
  window.anPayLog = function (a, d) { log(a, d); };
  window.anPayCopy = function () {
    var el = document.getElementById('an-payurl'); if (!el) return; log('pay link copied', el.value);
    if (navigator.clipboard) navigator.clipboard.writeText(el.value).then(function () { toast('Link copied'); }); else { el.select(); document.execCommand('copy'); toast('Link copied'); }
  };
  window.anPayCheck = function (id) {
    toast('Asking MontyPay…');
    call('tt-finance', 'pay_check', { id: id }).then(function (d) {
      if (!d.ok) { toast('Could not check: ' + (d.error || 'error')); return; }
      var inv = A.fin.invoices, k = inv.map(function (x) { return x.id; }).indexOf(id); if (k >= 0 && d.invoice) inv[k] = d.invoice;
      A.fin.payments = (A.fin.payments || []).filter(function (p) { return p.invoice_id !== id; }).concat(d.payments || []);
      log('payment checked', (d.invoice || {}).number + ' · ' + (d.invoice || {}).pay_status); toast(d.invoice && d.invoice.pay_status === 'paid' ? 'Paid ✓' : 'Not paid yet'); rerender(); if (document.getElementById('an-dlg')) anPayLink(id);
    });
  };
  window.anPaidDlg = function (id) {
    var i = invById(id); if (!i) return;
    closeDlg();
    document.body.insertAdjacentHTML('beforeend', '<div class="an-dlg" id="an-dlg" onclick="if(event.target===this)anDlgClose()"><div class="an-dlg-in" style="width:min(520px,100%)"><h2>' + ic('check') + ' Mark ' + esc(i.number) + ' as paid</h2><div class="an-form" id="an-paid">' +
      '<label>How was it paid?<select name="method">' + PAY_METHODS.map(function (m) { return '<option value="' + m[0] + '">' + m[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="an-row"><label>Amount received ($)<input name="amount" inputmode="decimal" value="' + r2(i.total) + '"></label><label>Date<input name="date" type="date" value="' + dk(new Date()) + '"></label></div>' +
      '<label>Reference (transfer no., Whish ref…)<input name="ref" maxlength="120"></label>' +
      '<p class="muted">Card payments made through the pay link are marked paid by themselves; use this for money received another way.</p>' +
      '<div class="il-acts" style="justify-content:flex-end"><button class="btn o" onclick="anDlgClose()">Cancel</button><button class="btn p" onclick="anPaidSave(' + id + ')">' + ic('check') + ' Mark paid</button></div></div></div></div>');
  };
  window.anPaidSave = function (id) {
    var v = {}; Array.prototype.forEach.call(document.querySelectorAll('#an-paid [name]'), function (el) { v[el.name] = el.value.trim(); });
    call('tt-finance', 'mark_paid', { id: id, method: v.method, amount: v.amount, date: v.date, ref: v.ref }).then(function (d) {
      if (!d.ok) { toast('Not saved: ' + (d.error || 'error')); return; }
      var inv = A.fin.invoices, k = inv.map(function (x) { return x.id; }).indexOf(id); if (k >= 0) inv[k] = d.invoice;
      log('invoice marked paid', d.invoice.number + ' · ' + v.method + ' · ' + m$(d.invoice.paid_amount)); closeDlg(); toast(d.invoice.number + ' marked paid'); rerender();
    });
  };
  window.anUnpaid = function (id) {
    var i = invById(id); if (!i || !confirm('Mark ' + i.number + ' as NOT paid?')) return;
    call('tt-finance', 'mark_unpaid', { id: id }).then(function (d) {
      if (!d.ok) { toast('Not saved'); return; }
      var inv = A.fin.invoices, k = inv.map(function (x) { return x.id; }).indexOf(id); if (k >= 0) inv[k] = d.invoice;
      log('invoice marked unpaid', i.number); rerender();
    });
  };
  function unpaid() { return ((A.fin && A.fin.invoices) || []).filter(function (i) { return i.status === 'issued' && (i.pay_status || 'unpaid') === 'unpaid'; }); }

  function invoices() {
    var inv = (A.fin && A.fin.invoices) || [], rq = (A.fin && A.fin.requests) || [], open = rq.filter(function (r) { return r.status === 'new'; });
    var thisM = inv.filter(function (i) { return i.status === 'issued' && mk(i.issued_at) === mk(new Date()); });
    var toFin = '<div class="an-note">' + ic('info') + '<div>Invoices, credit notes, proformas, payments and reminders are now managed in <b>Finance</b> (numbering, credit notes, corrections, partial payments, email center). <a href="#" onclick="nav(\'finance\');if(window.finTab)finTab(\'invoices\');return false">Open Finance → Invoices</a></div></div>';
    var k = toFin + '<div class="kpis an-kpis">' + kpi(open.length, 'Requests waiting', open.length ? 'warn' : 'good', 'invoice details sent by customers') + kpi(inv.filter(function (i) { return i.status === 'issued'; }).length, 'Invoices issued', '', inv.filter(function (i) { return i.status === 'void'; }).length + ' void') +
      kpi(m$(thisM.reduce(function (s, i) { return s + Number(i.total); }, 0)), 'Invoiced this month', '', m$(thisM.reduce(function (s, i) { return s + Number(i.vat); }, 0)) + ' VAT') +
      kpi(m$(unpaid().reduce(function (s, i) { return s + Number(i.total); }, 0)), 'Unpaid', unpaid().length ? 'warn' : 'good', unpaid().length + ' invoice' + (unpaid().length === 1 ? '' : 's') + ' to collect') + '</div>';
    var acts = '<div class="il-acts" style="margin-bottom:14px"><button class="btn p" onclick="anInvoiceNew(\'\')">' + ic('plus') + ' New tax invoice</button><button class="btn o" onclick="anCopyForm()">' + ic('mail') + ' Copy the customer form link</button><a class="btn o" href="invoice.html" target="_blank" rel="noopener">' + ic('eye') + ' Open the form</a></div>';
    var reqL = ttList({ id: 'an-requests', page: 'analytics', rows: rq, ph: 'Search order, company, VAT no…', noViews: true,
      search: function (r) { return [r.order_ref, r.company, r.vat_no, r.contact_name, r.email, r.phone].join(' '); },
      filters: [{ k: 'st', l: 'Status', opts: [['new', 'Waiting'], ['done', 'Invoice issued'], ['rejected', 'Rejected']], test: function (r, v) { return r.status === v; } }],
      empty: 'No invoice requests yet. Share the form link with customers who need a tax invoice.',
      cols: [{ k: 'd', l: 'Received', html: function (r) { return dk(r.created_at); }, text: function (r) { return dk(r.created_at); } },
        { k: 'o', l: 'Order', html: function (r) { return '<b>' + esc(r.order_ref) + '</b>'; }, text: function (r) { return r.order_ref; } },
        { k: 'c', l: 'Company', wrap: true, html: function (r) { return '<b>' + esc(r.company) + '</b><div class="il-sub muted">' + esc(r.address) + '</div>'; }, text: function (r) { return r.company; } },
        { k: 'v', l: 'VAT / MOF no.', html: function (r) { return esc(r.vat_no || '—'); }, text: function (r) { return r.vat_no; } },
        { k: 'ct', l: 'Contact', html: function (r) { return esc(r.contact_name || '') + '<div class="il-sub muted">' + esc([r.email, r.phone].filter(Boolean).join(' · ')) + '</div>'; }, text: function (r) { return [r.contact_name, r.email, r.phone].filter(Boolean).join(' · '); } },
        { k: 'st', l: 'Status', html: function (r) { return '<span class="ostat" style="--sc:' + (r.status === 'new' ? '#c98a1b' : r.status === 'done' ? '#2e8770' : '#8a979e') + '">' + (r.status === 'new' ? 'waiting' : r.status === 'done' ? 'issued' : 'rejected') + '</span>'; }, text: function (r) { return r.status; } },
        { k: 'a', l: '', csv: false, sortable: false, html: function (r) {
          return r.status === 'new' ? '<div class="il-acts"><button class="btn g s" onclick="anInvoiceNew(\'' + esc(r.order_ref).replace(/'/g, '') + '\',' + r.id + ')">' + ic('receipt') + ' Issue</button><button class="btn o s" onclick="anReqStatus(' + r.id + ',\'rejected\')">Reject</button></div>' :
            r.invoice_id ? '<button class="btn o s" onclick="anInvoicePrint(' + r.invoice_id + ')">' + ic('eye') + ' Invoice</button>' : '<button class="btn o s" onclick="anReqStatus(' + r.id + ',\'new\')">Reopen</button>'; } }] });
    var invL = ttList({ id: 'an-invoices', page: 'analytics', rows: inv, ph: 'Search number, order, customer…', noViews: true,
      search: function (i) { return [i.number, i.order_name, (i.bill_to || {}).name, (i.bill_to || {}).vat_no].join(' '); },
      filters: [{ k: 'st', l: 'Status', opts: [['issued', 'Issued'], ['void', 'Void']], test: function (i, v) { return i.status === v; } },
                { k: 'pay', l: 'Payment', opts: [['unpaid', 'Unpaid'], ['paid', 'Paid'], ['refunded', 'Refunded']], test: function (i, v) { return i.status === 'issued' && (i.pay_status || 'unpaid') === v; } },
                { k: 'm', l: 'Month', opts: inv.map(function (i) { return mk(i.issued_at); }).filter(function (v, x, a) { return a.indexOf(v) === x; }).map(function (m) { return [m, mLabel(m)]; }), test: function (i, v) { return mk(i.issued_at) === v; } }],
      empty: 'No invoices yet.',
      cols: [{ k: 'n', l: 'Number', html: function (i) { return '<b>' + esc(i.number) + '</b>'; }, text: function (i) { return i.number; } },
        { k: 'd', l: 'Date', html: function (i) { return dk(i.issued_at); }, text: function (i) { return dk(i.issued_at); } },
        { k: 'o', l: 'Order', html: function (i) { return esc(i.order_name || '—'); }, text: function (i) { return i.order_name || ''; } },
        { k: 'b', l: 'Bill to', wrap: true, html: function (i) { var b = i.bill_to || {}; return esc(b.name) + (b.vat_no ? '<div class="il-sub muted">VAT ' + esc(b.vat_no) + '</div>' : ''); }, text: function (i) { return (i.bill_to || {}).name; } },
        { k: 's', l: 'Before VAT', num: true, html: function (i) { return m$(i.subtotal); }, text: function (i) { return i.subtotal; }, sort: function (i) { return Number(i.subtotal); } },
        { k: 'v', l: 'VAT', num: true, html: function (i) { return m$(i.vat); }, text: function (i) { return i.vat; }, sort: function (i) { return Number(i.vat); } },
        { k: 't', l: 'Total', num: true, html: function (i) { return '<b>' + m$(i.total) + '</b>'; }, text: function (i) { return i.total; }, sort: function (i) { return Number(i.total); } },
        { k: 'st', l: 'Status', html: function (i) { return i.status === 'void' ? '<span class="ostat" style="--sc:#b23a48">void</span>' : '<span class="ostat" style="--sc:#2e8770">issued</span>'; }, text: function (i) { return i.status; } },
        { k: 'pay', l: 'Payment', html: payPill, text: function (i) { return i.status === 'void' ? '' : (i.pay_status || 'unpaid') + (i.pay_method ? ' · ' + i.pay_method : '') + (i.paid_at ? ' · ' + dk(i.paid_at) : ''); }, sort: function (i) { return i.status === 'void' ? 3 : i.pay_status === 'paid' ? 1 : i.pay_status === 'refunded' ? 2 : 0; } },
        { k: 'by', l: 'By', html: function (i) { return esc(i.issued_by || ''); }, text: function (i) { return i.issued_by || ''; } },
        { k: 'a', l: '', csv: false, sortable: false, html: function (i) {
          var live = i.status === 'issued', up = live && (i.pay_status || 'unpaid') === 'unpaid';
          return '<div class="il-acts"><button class="btn o s" onclick="anInvoicePrint(' + i.id + ')">' + ic('eye') + ' Print</button>' +
            (up ? '<button class="btn g s" onclick="anPayLink(' + i.id + ')">Pay link</button><button class="btn o s" onclick="anPaidDlg(' + i.id + ')">' + ic('check') + ' Paid</button>' : '') +
            (live && i.pay_status === 'paid' ? '<button class="btn o s" onclick="anUnpaid(' + i.id + ')">Not paid</button>' : '') +
            (live ? '<button class="btn o s" onclick="anInvoiceVoid(' + i.id + ')">Void</button>' : '') + '</div>'; } }],
      foot: function (rs) { var ok = rs.filter(function (i) { return i.status === 'issued'; }), s = function (f) { return m$(ok.reduce(function (t, i) { return t + Number(i[f]); }, 0)); }, un = ok.filter(function (i) { return (i.pay_status || 'unpaid') === 'unpaid'; }); return '<tr><th colspan="4">Total issued (' + ok.length + ')</th><th class="num">' + s('subtotal') + '</th><th class="num">' + s('vat') + '</th><th class="num">' + s('total') + '</th><th>' + m$(un.reduce(function (t, i) { return t + Number(i.total); }, 0)) + ' unpaid</th><th colspan="2"></th></tr>'; } });
    var c = S().company, miss = !c.vat_no || !c.address;
    return k + (miss ? '<div class="an-note warn">' + ic('alert') + '<div>Your company VAT / MOF number or address is empty, so invoices print without them. <a href="#" onclick="anTab(\'settings\');return false">Add them in Settings</a>.</div></div>' : '') + acts +
      '<h3 class="an-h">Invoice details sent by customers</h3>' + reqL + '<h3 class="an-h">Invoices issued</h3>' + invL;
  }

  /* ── Full report (print / PDF) & CSV exports ── */
  function reportData() {
    var cm = costModel(), all = validOrders(), O = inPeriod(all), P = pnl(O, cm), L = ltvModel(), rows = cacRows(L);
    var ws = rows.filter(function (r) { return r.s > 0; }), sS = ws.reduce(function (s, r) { return s + r.s; }, 0), sN = ws.reduce(function (s, r) { return s + r.n; }, 0);
    return { cm: cm, O: O, P: P, L: L, rows: rows, cac: sN ? sS / sN : null };
  }
  window.anReport = function () {
    var R = reportData(), P = R.P, L = R.L, per = (PERIODS.filter(function (p) { return p[0] === A.period; })[0] || [0, ''])[1];
    var byM = {}; validOrders().forEach(function (o) { (byM[mk(o.created_at)] = byM[mk(o.created_at)] || []).push(o); });
    var mkt = monthly('marketing'), opx = monthly('opex'), inV = monthly('input_vat');
    var pl = Object.keys(byM).sort().map(function (m) { var p = pnl(byM[m], R.cm), mk2 = mkt[m] || 0, op = opx[m] || 0; return '<tr><td>' + mLabel(m) + '</td><td class="n">' + p.orders + '</td><td class="n">' + m$(p.gross) + '</td><td class="n">' + m$(p.net) + '</td><td class="n">' + m$(p.food) + '</td><td class="n">' + m$(p.contrib) + '</td><td class="n">' + m$(mk2) + '</td><td class="n">' + m$(op) + '</td><td class="n"><b>' + m$(p.contrib - mk2 - op) + '</b></td></tr>'; }).join('');
    var vt = Object.keys(byM).sort().map(function (m) { var g = byM[m].reduce(function (s, o) { return s + Number(o.total || 0); }, 0), out = vatOf(g), iv = inV[m] || 0; return '<tr><td>' + mLabel(m) + '</td><td class="n">' + m$(g) + '</td><td class="n">' + m$(out) + '</td><td class="n">' + m$(iv) + '</td><td class="n"><b>' + m$(out - iv) + '</b></td></tr>'; }).join('');
    var prod = {}; R.O.forEach(function (o) { (o.line_items || []).forEach(function (l) { var p = prod[l.handle] || (prod[l.handle] = { t: l.title, q: 0, r: 0, c: 0, src: '' }); var u = R.cm(l.handle, l.price); p.q += l.qty || 0; p.r += netOf((l.qty || 0) * (Number(l.price) || 0)); p.c += u.cost * (l.qty || 0); p.src = u.src; }); });
    var pr = Object.keys(prod).map(function (k) { return prod[k]; }).sort(function (a, b) { return b.r - a.r; }).slice(0, 25).map(function (p) { return '<tr><td>' + esc(p.t) + (p.src === 'estimate' ? ' *' : '') + '</td><td class="n">' + p.q + '</td><td class="n">' + m$(p.r) + '</td><td class="n">' + m$(p.c) + '</td><td class="n">' + m$(p.r - p.c) + '</td><td class="n">' + pct(p.r - p.c, p.r) + '%</td></tr>'; }).join('');
    var cac = R.rows.slice().reverse().map(function (r) { return '<tr><td>' + mLabel(r.m) + '</td><td class="n">' + r.n + '</td><td class="n">' + (r.s ? m$(r.s) : '—') + '</td><td class="n">' + (r.cac != null ? m$(r.cac) : '—') + '</td><td class="n">' + (r.ratio != null ? r.ratio.toFixed(1) + ' : 1' : '—') + '</td></tr>'; }).join('');
    var inv = ((A.fin && A.fin.invoices) || []).filter(function (i) { return i.status === 'issued'; });
    var c = S().company, now = new Date();
    var html = '<h1>Tiny Tummy — Business report</h1><p class="muted">' + esc(c.legal_name || 'Tiny Tummy') + (c.vat_no ? ' · VAT ' + esc(c.vat_no) : '') + ' · generated ' + now.toLocaleString() + ' · period: ' + esc(per) + '</p>' +
      '<h2>1. Summary (' + esc(per) + ')</h2><div class="kp"><div><span>Sales incl. VAT</span><b>' + m$(P.gross) + '</b></div><div><span>Net sales</span><b>' + m$(P.net) + '</b></div><div><span>Orders</span><b>' + P.orders + '</b></div><div><span>Average order</span><b>' + m$(P.orders ? P.gross / P.orders : 0) + '</b></div>' +
      '<div><span>Gross margin</span><b>' + P.gm + '%</b></div><div><span>Contribution</span><b>' + m$(P.contrib) + '</b></div><div><span>VAT collected</span><b>' + m$(P.vat) + '</b></div><div><span>Food cost</span><b>' + m$(P.food) + '</b></div></div>' +
      '<h2>2. Customers, LTV and CAC</h2><div class="kp"><div><span>Paying customers</span><b>' + L.n + '</b></div><div><span>First-year value</span><b>' + m$(L.yrRev) + '</b></div><div><span>First-year gross profit</span><b>' + m$(L.yrGp) + '</b></div><div><span>Lifetime value so far</span><b>' + m$(L.avgRev) + '</b></div>' +
      '<div><span>Reorder rate</span><b>' + L.repeat + '%</b></div><div><span>Orders per customer</span><b>' + L.perCust.toFixed(2) + '</b></div><div><span>CAC</span><b>' + (R.cac != null ? m$(R.cac) : '—') + '</b></div><div><span>LTV : CAC</span><b>' + (R.cac ? (L.yrGp / R.cac).toFixed(1) + ' : 1' : '—') + '</b></div></div>' +
      '<table><thead><tr><th>Month</th><th class="n">New customers</th><th class="n">Marketing</th><th class="n">CAC</th><th class="n">LTV : CAC</th></tr></thead><tbody>' + cac + '</tbody></table>' +
      '<h2>3. Profit & loss by month</h2><table><thead><tr><th>Month</th><th class="n">Orders</th><th class="n">Sales incl. VAT</th><th class="n">Net sales</th><th class="n">Food cost</th><th class="n">Contribution</th><th class="n">Marketing</th><th class="n">Operating</th><th class="n">Net profit</th></tr></thead><tbody>' + pl + '</tbody></table>' +
      '<h2>4. Products (' + esc(per) + ')</h2><table><thead><tr><th>Product</th><th class="n">Units</th><th class="n">Net sales</th><th class="n">Cost</th><th class="n">Gross profit</th><th class="n">Margin</th></tr></thead><tbody>' + pr + '</tbody></table><p class="muted">* cost estimated with the default food-cost % (no recipe cost yet).</p>' +
      '<h2>5. VAT by month</h2><table><thead><tr><th>Month</th><th class="n">Sales incl. VAT</th><th class="n">VAT collected</th><th class="n">VAT paid</th><th class="n">Net VAT</th></tr></thead><tbody>' + vt + '</tbody></table>' +
      '<h2>6. Tax invoices issued</h2><p>' + inv.length + ' invoices · ' + m$(inv.reduce(function (s, i) { return s + Number(i.subtotal); }, 0)) + ' before VAT · ' + m$(inv.reduce(function (s, i) { return s + Number(i.vat); }, 0)) + ' VAT · ' + m$(inv.reduce(function (s, i) { return s + Number(i.total); }, 0)) + ' total</p>' +
      '<p class="muted">Sources: Shopify orders (last 60 days kept and growing), Shopify customers (lifetime), Recipes · BOM costs, figures typed in the Analytics page. Working figures for management and the accountant; not audited accounts.</p>';
    log('full report opened', per); openDoc('Tiny Tummy report ' + dk(now), html);
  };
  window.anCsv = function (what) {
    var dl = function (name, lines) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",;\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click(); };
    var R = reportData(), d = dk(new Date());
    if (what === 'orders') dl('tinytummy-orders-' + d + '.csv', [['Order', 'Date', 'Customer', 'City', 'Status', 'Total incl VAT', 'Net', 'VAT', 'Food cost']].concat(R.O.map(function (o) { var p = pnl([o], R.cm); return [o.name, dk(o.created_at), o.customer_name, o.ship_city, o.financial_status, r2(p.gross), r2(p.net), r2(p.vat), r2(p.food)]; })));
    if (what === 'monthly') { var byM = {}; validOrders().forEach(function (o) { (byM[mk(o.created_at)] = byM[mk(o.created_at)] || []).push(o); }); var mkt = monthly('marketing'), opx = monthly('opex'), inV = monthly('input_vat');
      dl('tinytummy-monthly-' + d + '.csv', [['Month', 'Orders', 'Sales incl VAT', 'VAT collected', 'Net sales', 'Food cost', 'Packaging', 'Delivery', 'Fees', 'Contribution', 'Marketing', 'Operating costs', 'Net profit', 'VAT paid on purchases', 'Net VAT']].concat(Object.keys(byM).sort().map(function (m) { var p = pnl(byM[m], R.cm), a = mkt[m] || 0, b = opx[m] || 0, iv = inV[m] || 0; return [m, p.orders, r2(p.gross), r2(p.vat), r2(p.net), r2(p.food), r2(p.pack), r2(p.del), r2(p.fee), r2(p.contrib), a, b, r2(p.contrib - a - b), iv, r2(p.vat - iv)]; }))); }
    if (what === 'cohorts') dl('tinytummy-customers-ltv-' + d + '.csv', [['Month', 'New customers', 'Marketing spend', 'CAC', 'LTV:CAC']].concat(R.rows.map(function (r) { return [r.m, r.n, r.s, r.cac != null ? r2(r.cac) : '', r.ratio != null ? r2(r.ratio) : '']; })));
    log('export CSV', what);
  };
  function report() {
    var R = reportData(), P = R.P, L = R.L;
    var card = function (t, d, btn) { return '<div class="panel an-rc"><h3>' + t + '</h3><p class="muted">' + d + '</p>' + btn + '</div>'; };
    return '<div class="an-note">' + ic('info') + '<div>The full report puts everything on one printable page: summary, customers / LTV / CAC, monthly P&L, product margins, VAT and invoices, for the period chosen above. Use <b>Print → Save as PDF</b> to send it.</div></div>' +
      '<div class="kpis an-kpis">' + kpi(m$(P.gross), 'Sales in the period', 'good') + kpi(P.gm + '%', 'Gross margin') + kpi(m$(L.yrGp), 'First-year gross profit / customer') + kpi(R.cac != null ? m$(R.cac) : '—', 'CAC') + '</div>' +
      '<div class="an-3">' + card(ic('book') + ' Full business report', 'All sections, ready to print or save as PDF.', '<button class="btn p" onclick="anReport()">' + ic('eye') + ' Open the report</button>') +
      card(ic('bars') + ' Monthly figures (CSV)', 'Sales, VAT, costs, contribution, marketing, net profit and net VAT for every month.', '<button class="btn o" onclick="anCsv(\'monthly\')">' + ic('save') + ' Download</button>') +
      card(ic('cart') + ' Orders with VAT and cost (CSV)', 'Every order in the period: total, net, VAT and food cost.', '<button class="btn o" onclick="anCsv(\'orders\')">' + ic('save') + ' Download</button>') +
      card(ic('users') + ' New customers and CAC (CSV)', 'Per month: new customers, marketing spend, CAC and LTV : CAC.', '<button class="btn o" onclick="anCsv(\'cohorts\')">' + ic('save') + ' Download</button>') + '</div>' +
      '<p class="muted">Product margins, VAT months and invoices also have their own CSV button on their tabs.</p>';
  }

  /* ── Settings ── */
  function paySettings() {
    var P = S().pay, M = (A.fin && A.fin.montypay) || {};
    return '<div class="panel an-p"><h3>' + ic('lock') + ' Card payments — MontyPay pay links</h3>' +
      '<p class="muted an-sub">Each invoice gets a <b>Pay link</b> (Invoices tab). The customer pays by card on MontyPay\'s secure page; the money goes to the merchant account linked to the bank, and the invoice turns paid here by itself.</p>' +
      '<div class="an-note' + (M.ready ? '' : ' warn') + '">' + ic(M.ready ? 'check' : 'alert') + '<div>' + (M.ready ? 'MontyPay keys are set on the server.' : 'MontyPay keys are <b>not set</b> on the server yet (Supabase → Edge Functions → Secrets: <code>MONTYPAY_CHECKOUT_URL</code>, <code>MONTYPAY_MERCHANT_KEY</code>, <code>MONTYPAY_PASSWORD</code>).') +
      '<br>Notification URL to give MontyPay: <code style="word-break:break-all">' + esc(M.notify_url || '') + '</code></div></div>' +
      '<div class="an-form" id="an-set-payments"><label>Card payment<span class="an-cb"><input type="checkbox" name="card_enabled"' + (P.card_enabled ? ' checked' : '') + '> Show the "Pay by card" button on pay links</span></label>' +
      '<label>Signature<select name="digest"><option value="md5"' + (P.digest !== 'sha256' ? ' selected' : '') + '>MD5 (MontyPay default)</option><option value="sha256"' + (P.digest === 'sha256' ? ' selected' : '') + '>SHA256 (only if MontyPay switched it on)</option></select></label>' +
      '<label>Other ways to pay, shown on the pay page<input name="whish_note" maxlength="300" value="' + esc(P.whish_note || '') + '"><small class="muted">For example: Whish to 70 341 002, or cash on delivery.</small></label>' +
      '<p><button class="btn p s" onclick="anSaveSettings(\'payments\')">' + ic('save') + ' Save</button></p></div></div>';
  }
  function settings() {
    var s = S(), c = s.company, t = s.tax, k = s.costs;
    var f = function (n, l, v, type, hint) { return '<label>' + l + (type === 'checkbox' ? '<span class="an-cb"><input type="checkbox" name="' + n + '"' + (v ? ' checked' : '') + '> ' + (hint || '') + '</span>' : '<input name="' + n + '" type="' + (type || 'text') + '"' + (type === 'number' ? ' step="any"' : '') + ' value="' + esc(v == null ? '' : v) + '">' + (hint ? '<small class="muted">' + hint + '</small>' : '')) + '</label>'; };
    return '<div class="an-2"><div class="panel an-p"><h3>' + ic('briefcase') + ' Company details on invoices</h3><div class="an-form" id="an-set-company">' +
      f('legal_name', 'Legal name', c.legal_name) + f('vat_no', 'VAT / MOF registration number', c.vat_no) + f('address', 'Address', c.address) + f('phone', 'Phone', c.phone) + f('email', 'Email', c.email) + f('footer', 'Line at the bottom of invoices', c.footer) +
      '<p><button class="btn p s" onclick="anSaveSettings(\'company\')">' + ic('save') + ' Save</button></p></div></div>' +
      '<div><div class="panel an-p"><h3>' + ic('receipt') + ' VAT</h3><div class="an-form" id="an-set-tax">' + f('vat_rate', 'VAT rate (%)', t.vat_rate, 'number', 'Lebanon: 11%') + f('prices_include_vat', 'Prices', t.prices_include_vat !== false, 'checkbox', 'Shop prices already include VAT') +
      f('invoice_prefix', 'Invoice number prefix', t.invoice_prefix, 'text', 'Numbers look like ' + esc(t.invoice_prefix || 'TT') + '-' + new Date().getFullYear() + '-00001') + '<p><button class="btn p s" onclick="anSaveSettings(\'tax\')">' + ic('save') + ' Save</button></p></div></div>' +
      '<div class="panel an-p"><h3>' + ic('scale') + ' Cost assumptions</h3><div class="an-form" id="an-set-costs">' + f('default_food_cost_pct', 'Default food cost (% of price before VAT)', k.default_food_cost_pct, 'number', 'Used for products whose recipe has no ingredient cost yet') +
      f('packaging_per_order', 'Packaging per order ($)', k.packaging_per_order, 'number') + f('delivery_per_order', 'Delivery cost per order ($)', k.delivery_per_order, 'number') + f('payment_fee_pct', 'Payment fees (% of sales)', k.payment_fee_pct, 'number', 'Card / online payment commission') +
      '<p><button class="btn p s" onclick="anSaveSettings(\'costs\')">' + ic('save') + ' Save</button></p></div></div></div></div>' + paySettings() +
      '<p class="muted">Saved on the server: every computer sees the same settings. Changing the VAT rate does not change invoices already issued.</p>';
  }

  /* ── page ── */
  var TABS = [['overview', 'bars', 'Overview'], ['ltv', 'users', 'LTV & CAC'], ['costing', 'scale', 'Costing & P&L'], ['vat', 'receipt', 'VAT'], ['invoices', 'clipboard', 'Invoices'], ['report', 'book', 'Full report'], ['settings', 'settings', 'Settings']];
  RENDER.analytics = function () {
    var head = '<div class="pagehead"><div><h1>📈 Analytics</h1><div class="sub">Sales, customer value (LTV) and acquisition cost (CAC), product costing and P&L, VAT and tax invoices, from the Shopify store and your recipes.</div></div>';
    if (!code()) return head + '</div><div class="panel" style="max-width:520px"><h3>' + ic('lock') + ' Access code</h3><p class="muted">Analytics shows sales and customer data, so it needs the staff access code (the same as the Shopify Store page).</p>' +
      (A.err ? '<p style="color:#b23a48"><b>' + esc(A.err) + '</b></p>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="an-code" placeholder="TT-XXXX-XXXX-XXXX-XXXX" autocomplete="off" style="flex:1;min-width:220px" onkeydown="if(event.key===\'Enter\')anCode()"><button class="btn p" onclick="anCode()">' + ic('check') + ' Open</button></div></div>';
    var per = '<select aria-label="Period" class="an-per" onchange="anPeriod(this.value)">' + PERIODS.map(function (p) { return '<option value="' + p[0] + '"' + (A.period === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select>';
    head += '<div class="il-acts">' + per + '<button class="btn o s" onclick="anReload()">' + ic('refresh') + ' Reload</button><button class="btn p s" onclick="anReport()"' + (A.sh ? '' : ' disabled') + '>' + ic('book') + ' Full report</button></div></div>';
    if (!A.sh || !A.fin) { if (!A.loading && !A.err) setTimeout(load, 0); return head + '<div class="panel">' + (A.err ? '<b>' + esc(A.err) + '</b> <button class="btn o s" onclick="anReload()">Try again</button>' : '<p class="muted">Loading the store and finance data…</p>') + '</div>'; }
    var waiting = ((A.fin.requests) || []).filter(function (r) { return r.status === 'new'; }).length;
    var tabs = '<div class="u-tabs an-tabs">' + TABS.map(function (t) { return '<button class="' + (A.tab === t[0] ? 'on' : '') + '" onclick="anTab(\'' + t[0] + '\')">' + ic(t[1]) + ' ' + t[2] + (t[0] === 'invoices' && waiting ? ' <span class="an-badge">' + waiting + '</span>' : '') + '</button>'; }).join('') + '</div>';
    var body = A.tab === 'ltv' ? ltv() : A.tab === 'costing' ? costing() : A.tab === 'vat' ? vat() : A.tab === 'invoices' ? invoices() : A.tab === 'report' ? report() : A.tab === 'settings' ? settings() : overview();
    return head + tabs + body;
  };
  window.ttAnalytics = { load: load, hasCode: function () { return !!code(); }, ready: function () { return !!(A.sh && A.fin); },
    summary: function () { if (!A.sh || !A.fin) return null; var R = reportData(); return { P: R.P, L: R.L, cac: R.cac, period: A.period, requests: (A.fin.requests || []).filter(function (r) { return r.status === 'new'; }).length,
      unpaid: unpaid().length, unpaidTotal: unpaid().reduce(function (t, i) { return t + Number(i.total); }, 0) }; } };
})();
