/* Tiny Tummy — "Ask me" for staff (dashboard only)
   Answers questions about the live operation and links straight to the
   right page, order, client or item:
     "my orders" / "my tasks"          → kitchen steps, deliveries and cases assigned to me
     "delivered today"                 → orders delivered today
     "to prepare" / "kitchen"          → orders waiting or in production, with quantities per item
     "ready" / "on the road" / "late"  → dispatch and delivery status
     "new orders" / "orders today"
     an order code (TT-2026-041, "041") or case code (CF-2026-002)
     a client's name ("Rana")          → their orders, cases and phone
     a product ("Heartbeet")           → open orders containing it + its recipe
     an ingredient ("carrots")         → stock and lots, opens Inventory
     "doctors" / "doctors to approve"   → the Family portal's doctor directory (Doctors page)
     "ltv", "cac", "margin", "vat", "invoice", "unpaid", "pay link"  → figures from the Analytics page
     "shopify" / "online orders" / "#1042" → the online store (Shopify Store page): orders today,
                                         to fulfil, customers, out-of-stock products, one order
   Uses the dashboard's own data and respects module permissions.
   js/help.js calls window.ttOpsAsk(question) before its page Q&A. */
(function () {
  'use strict';
  if (typeof store !== 'function') return;

  var OPEN_KITCHEN = ['confirmed', 'kitchen', 'portioning', 'qc'];
  var STAGE_TXT = { 'new': 'awaiting confirmation', confirmed: 'confirmed', kitchen: 'in the kitchen', portioning: 'portioning',
    qc: 'quality check', dispatch: 'ready to dispatch', delivering: 'on the road', delivered: 'delivered', cancelled: 'cancelled' };

  function lc(s) { return String(s || '').toLowerCase(); }
  function first(s) { return lc(String(s || '').split(/[\s—–-]+/)[0]); }
  function allowed(m) { return window.pageAllowed(m); }
  function noAccess(m) { return 'Your role doesn\'t give access to <b>' + esc(m) + '</b>. A super admin can grant it in <b>Team · Access</b>.'; }
  function deliveredAt(o) { return o.stage_times && o.stage_times.delivered; }
  function isDeliveredToday(o) {
    return o.status === 'delivered' && (deliveredAt(o) ? deliveredAt(o) >= dayStart() : o.created === today(0));
  }
  function itemsTxt(o, products) {
    return o.items.map(function (it) { var p = byId(products, it.product); return it.qty + '× ' + esc(p ? p.name : '?'); }).join(', ');
  }
  function isLate(o) {
    return (o.kitchen_due && OPEN_KITCHEN.indexOf(o.status) >= 0 && o.kitchen_due < Date.now()) ||
      (o.track && o.status === 'delivering' && (o.track.delayed || o.track.promised < Date.now()));
  }

  /* ── links (global so the help panel's HTML can call them) ── */
  window.ttGoOrder = function (id) { if (!allowed('orders')) return; OV.stage = 'all'; nav('orders'); openOrder(id); };
  window.ttGoStage = function (st) { if (!allowed('orders')) return; OV.stage = st; nav('orders'); };
  window.ttGoCase = function (id) { if (!allowed('complaints')) return; nav('complaints'); openCase(id); };
  window.ttGoClientCases = function (name) { if (!allowed('complaints')) return; caseFilter = 'all'; caseCat = 'all'; caseSearch = name; nav('complaints'); };
  window.ttGoRecipe = function (pid) {
    if (!allowed('bom')) return; BOM_OPEN[pid] = true; nav('bom');
    setTimeout(function () { var d = document.querySelector('details.bomc[open]'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  };
  window.ttGoIngredient = function (name) { if (!allowed('inventory')) return; invFilter = 'all'; invTab = 'items'; invSearch = name; nav('inventory'); };
  window.ttGoPage = function (m) { if (allowed(m)) nav(m); };

  function aOrder(o) { return '<a href="#" onclick="ttGoOrder(\'' + o.id + '\');return false">' + esc(o.code) + '</a>'; }
  function aPage(m, label) { return '<a href="#" onclick="ttGoPage(\'' + m + '\');return false">' + label + '</a>'; }
  function orderLine(o, products, extra) {
    return '<li>' + aOrder(o) + ' · <b>' + esc(o.customer) + '</b> — ' + itemsTxt(o, products) +
      ' <span style="color:#64808e">(' + (STAGE_TXT[o.status] || o.status) + (extra ? ', ' + extra : '') + ')</span></li>';
  }
  function list(title, rows, more) {
    return '<div style="margin-bottom:10px"><b>' + title + '</b>' + (rows.length ? '<ul style="margin:4px 0 0 16px;padding:0">' + rows.join('') + '</ul>' : '<br>None right now.') + (more ? '<div style="margin-top:4px">' + more.replace(/^<br>/, '') + '</div>' : '') + '</div>';
  }

  /* ── intents ── */
  function myWork() {
    var u = currentUser(), me = lc(u.name), mine = first(u.name);
    var orders = store('orders').all(), products = store('products').all(), agents = store('agents').all();
    var out = [];
    var steps = [];
    orders.forEach(function (o) {
      (o.steps || []).forEach(function (s) { if (s.assigned && !s.done && lc(s.assigned) === me) steps.push({ o: o, s: s }); });
    });
    if (steps.length || (u.stations || []).length) out.push(list('Your kitchen steps (' + steps.length + ')', steps.map(function (x) {
      return '<li>' + aOrder(x.o) + ' · ' + esc(x.s.s) + (x.s.started_at ? ' <span style="color:#64808e">(started)</span>' : '') + ' — ' + esc(x.o.customer) + '</li>';
    })));
    var myAgent = agents.filter(function (a) { return first(a.name) === mine; })[0];
    if (myAgent || u.role === 'delivery') {
      var del = orders.filter(function (o) { return myAgent && o.agent === myAgent.id && (o.status === 'dispatch' || o.status === 'delivering'); });
      out.push(list('Your deliveries (' + del.length + ')', del.map(function (o) { return orderLine(o, products, esc(o.address)); })));
    }
    var cases = store('complaints').all().filter(function (c) { return caseOpenSet(normCase(c)) && first(c.assigned) === mine; });
    if (cases.length) out.push(list('Your open cases (' + cases.length + ')', cases.map(function (c) {
      return '<li><a href="#" onclick="ttGoCase(\'' + c.id + '\');return false">' + esc(c.code) + '</a> · ' + esc(c.customer) + ' — ' + esc(c.summary) + '</li>';
    })));
    if (!steps.length && !cases.length && !(myAgent || u.role === 'delivery'))
      out.push('Nothing is assigned to <b>' + esc(u.name) + '</b> right now. ' + aPage('orders', 'See all orders') + '.');
    return out.join('');
  }
  function deliveredToday() {
    if (!allowed('orders') && !allowed('delivery')) return noAccess('orders');
    var products = store('products').all(), agents = store('agents').all();
    var rows = store('orders').all().filter(isDeliveredToday);
    return list('Delivered today (' + rows.length + ')', rows.map(function (o) {
      var a = byId(agents, o.agent);
      return orderLine(o, products, (a ? 'by ' + esc(a.name) : '') + (deliveredAt(o) ? ' at ' + new Date(deliveredAt(o)).toTimeString().slice(0, 5) : ''));
    }), '<br>' + aPage('delivery', 'Open Dispatch &amp; Delivery'));
  }
  function toPrepare() {
    if (!allowed('kitchen') && !allowed('orders')) return noAccess('kitchen');
    var orders = store('orders').all(), products = store('products').all();
    var rows = orders.filter(function (o) { return OPEN_KITCHEN.indexOf(o.status) >= 0; });
    var waiting = orders.filter(function (o) { return o.status === 'new'; });
    var qty = {};
    rows.concat(waiting).forEach(function (o) { o.items.forEach(function (it) { qty[it.product] = (qty[it.product] || 0) + it.qty; }); });
    var totals = Object.keys(qty).map(function (pid) {
      var p = byId(products, pid);
      return '<li><a href="#" onclick="ttGoRecipe(\'' + pid + '\');return false">' + esc(p ? p.name : '?') + '</a> × ' + qty[pid] + '</li>';
    });
    return list('To prepare — in production (' + rows.length + ')', rows.map(function (o) { return orderLine(o, products, isLate(o) ? '<b style="color:#b23a48">late</b>' : ''); })) +
      list('Waiting for confirmation (' + waiting.length + ')', waiting.map(function (o) { return orderLine(o, products); })) +
      (totals.length ? list('Total per item', totals) : '') +
      '<br>' + aPage('kitchen', 'Open the Kitchen');
  }
  function byStatus(st, title) {
    var products = store('products').all();
    var rows = store('orders').all().filter(function (o) { return o.status === st; });
    return list(title + ' (' + rows.length + ')', rows.map(function (o) { return orderLine(o, products, st === 'delivering' && o.track ? 'ETA ' + o.track.eta_min + ' min' : ''); }),
      '<br><a href="#" onclick="ttGoStage(\'' + st + '\');return false">Show them in Orders</a>');
  }
  function late() {
    var products = store('products').all();
    var rows = store('orders').all().filter(isLate);
    return list('Late or delayed (' + rows.length + ')', rows.map(function (o) { return orderLine(o, products); }));
  }
  function ordersToday() {
    var products = store('products').all();
    var rows = store('orders').all().filter(function (o) { return o.created === today(0); });
    return list('Orders placed today (' + rows.length + ')', rows.map(function (o) { return orderLine(o, products); }));
  }
  function client(name) {
    var n = lc(name), products = store('products').all();
    var orders = store('orders').all().filter(function (o) { return lc(o.customer) === n; });
    var cases = store('complaints').all().filter(function (c) { return lc(c.customer) === n; });
    var phone = (orders[0] || cases[0] || {}).phone;
    var out = '<b>Client: ' + esc(name) + '</b>' + (phone ? ' · <a href="tel:' + esc(phone.replace(/\s/g, '')) + '">' + esc(phone) + '</a>' : '');
    out += list('Orders (' + orders.length + ')', orders.map(function (o) { return orderLine(o, products); }));
    if (cases.length) out += list('Cases (' + cases.length + ')', cases.map(function (c) {
      return '<li><a href="#" onclick="ttGoCase(\'' + c.id + '\');return false">' + esc(c.code) + '</a> · ' + esc(c.summary) + ' <span style="color:#64808e">(' + esc(c.status) + ')</span></li>';
    }), '<br><a href="#" onclick="ttGoClientCases(\'' + esc(name).replace(/'/g, '\\\'') + '\');return false">All cases for ' + esc(name) + '</a>');
    return out;
  }
  function product(p) {
    var orders = store('orders').all(), products = store('products').all();
    var open = orders.filter(function (o) { return o.status !== 'delivered' && o.status !== 'cancelled' && o.items.some(function (it) { return it.product === p.id; }); });
    var q = 0; open.forEach(function (o) { o.items.forEach(function (it) { if (it.product === p.id) q += it.qty; }); });
    return '<b>' + esc(p.name) + '</b> · ' + esc(p.age || '') + ' · ' + money(p.price) +
      list('Open orders with it (' + open.length + ', ' + q + ' portions)', open.map(function (o) { return orderLine(o, products); })) +
      '<br><a href="#" onclick="ttGoRecipe(\'' + p.id + '\');return false">Open its recipe (BOM)</a>';
  }
  function ingredient(g) {
    if (!allowed('inventory')) return noAccess('inventory');
    var lots = store('lots').all().filter(function (l) { return l.ing === g.id && l.qty > 0; })
      .sort(function (a, b) { return a.expiry < b.expiry ? -1 : 1; });
    var total = lots.reduce(function (s, l) { return s + l.qty; }, 0);
    return '<b>' + esc(g.name) + '</b> · ' + total + ' ' + esc(g.unit) + ' in stock (min ' + g.min + ')' +
      list('Lots, next out first', lots.map(function (l, i) {
        return '<li>' + esc(l.lot) + ' · ' + l.qty + ' ' + esc(g.unit) + ' · expires ' + esc(l.expiry) + ' · ' + esc(l.loc) + (i === 0 ? ' <b>(next out)</b>' : '') + '</li>';
      })) + '<br><a href="#" onclick="ttGoIngredient(\'' + esc(g.name).replace(/'/g, '\\\'') + '\');return false">Open in Inventory</a>' +
      ' · <a href="#" onclick="ttGoPage(\'inventory\');invLedgerFor(\'' + g.id + '\');return false">Its ledger (used, received, counted)</a>';
  }

  /* ── Shopify (online store) — data from js/shopify.js ── */
  window.ttGoShopify = function (tab, filt) {
    if (!allowed('shopify')) return;
    if (filt) { TLS[filt[0]] = TLS[filt[0]] || { q: '', f: {}, sort: '', dir: 1 }; TLS[filt[0]].f[filt[1]] = filt[2]; }
    if (tab) shopTab(tab); nav('shopify');
  };
  function shopLink(label, tab, filt) {
    return '<a href="#" onclick="ttGoShopify(\'' + (tab || '') + '\'' + (filt ? ',[\'' + filt.join('\',\'') + '\']' : '') + ');return false">' + label + '</a>';
  }
  function shopOrderLine(o) {
    return '<li><a href="' + ttShopify.adminUrl('orders', o.id) + '" target="_blank" rel="noopener">' + esc(o.name) + '</a> · <b>' + esc(o.customer_name || '—') + '</b> — ' +
      esc(ttShopify.itemsText(o)) + ' <span style="color:#64808e">(' + money(o.total) + ', ' + esc(String(o.fulfillment_status || '').toLowerCase().replace(/_/g, ' ')) + ')</span></li>';
  }
  function shopify(q) {
    if (!allowed('shopify')) return noAccess('Shopify Store');
    var S = window.ttShopify;
    if (!S || !S.hasCode()) return 'The Shopify data needs the access code. ' + shopLink('Open the Shopify Store page') + ' and enter it once.';
    var d = S.data();
    if (!d) { S.load(); return 'Loading the Shopify data… ask again in a few seconds, or ' + shopLink('open the Shopify Store page') + '.'; }
    var O = d.orders || [], C = d.customers || [], P = d.products || [];
    var num = q.match(/#\s?(\d{3,6})\b/) || q.match(/(?:order|commande)\s*(\d{4,6})\b/);
    if (num) {
      var o = O.filter(function (x) { return String(x.name).replace(/\D/g, '') === num[1]; })[0];
      if (o) return '<b>Shopify order ' + esc(o.name) + '</b> · ' + esc(S.dt(o.created_at)) + '<ul style="margin:4px 0 0 16px;padding:0">' + shopOrderLine(o) + '</ul>' +
        (o.ship_address || o.ship_city ? 'Delivery: ' + esc([o.ship_address, o.ship_city].filter(Boolean).join(', ')) + '<br>' : '') +
        (o.phone ? 'Phone: <a href="tel:' + esc(o.phone) + '">' + esc(o.phone) + '</a><br>' : '') +
        (o.note ? 'Note: ' + esc(o.note) + '<br>' : '') + 'Payment: ' + esc(String(o.financial_status || '').toLowerCase()) + '.';
    }
    if (has(q, ['customer', 'client'])) {
      var top = C.slice().sort(function (a, b) { return (b.amount_spent || 0) - (a.amount_spent || 0); }).slice(0, 5);
      return list('Shopify customers: ' + C.length + ' — top 5 by spend', top.map(function (c) {
        return '<li><a href="' + S.adminUrl('customers', c.id) + '" target="_blank" rel="noopener">' + esc(c.name || '—') + '</a> · ' + (c.orders_count || 0) + ' orders · ' + money(c.amount_spent) + '</li>';
      }), shopLink('All customers', 'customers'));
    }
    if (has(q, ['product', 'stock', 'inventory', 'out of'])) {
      var out = P.filter(function (p) { return p.status === 'ACTIVE' && (p.total_inventory || 0) <= 0; });
      return list('Active Shopify products out of stock (' + out.length + ' of ' + P.length + ')', out.slice(0, 15).map(function (p) {
        return '<li><a href="' + S.adminUrl('products', p.id) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a></li>';
      }), shopLink('All products', 'products', ['shopify-products', 'stock', 'out']));
    }
    var open = O.filter(S.orderOpen), td = O.filter(function (o) { return !o.cancelled_at && S.isToday(o.created_at); });
    if (has(q, ['fulfil', 'fulfill', 'to send', 'to ship', 'pending', 'open', 'unfulfilled', 'prepar'])) {
      return list('Shopify orders to fulfil (' + open.length + ')', open.slice(0, 15).map(shopOrderLine), shopLink('Show them', 'orders', ['shopify-orders', 'ful', 'open']));
    }
    var last = d.last_sync && d.last_sync.finished_at;
    return list('Shopify orders today (' + td.length + ')', td.slice(0, 15).map(shopOrderLine)) +
      list('To fulfil: ' + open.length + ' · customers: ' + C.length + ' · products: ' + P.length, []) .replace('<br>None right now.', '') +
      '<span style="color:#64808e">Synced ' + (last ? esc(S.dt(last)) : 'never') + '.</span> ' + shopLink('Open the Shopify Store page', 'orders');
  }

  /* ── Doctors (directory for the Family portal) — data from js/doctors-admin.js ── */
  function doctors(q) {
    if (!allowed('doctors')) return noAccess('Doctors');
    var A = window.ttDoctorsAdmin;
    if (!A || !A.hasCode()) return 'The doctors list needs the staff access code. ' + aPage('doctors', 'Open the Doctors page') + ' and enter it once.';
    var L = A.list();
    if (!L) { A.load(); return 'Loading the doctors… ask again in a few seconds, or ' + aPage('doctors', 'open the Doctors page') + '.'; }
    var pend = L.filter(function (d) { return d.status === 'pending'; }), appr = L.filter(function (d) { return d.status === 'approved'; });
    return list('Doctors waiting for approval (' + pend.length + ')', pend.map(function (d) {
      return '<li><b>' + esc(d.full_name) + '</b> · ' + esc(d.specialty) + ' · ' + esc(d.area || '') + ' <span style="color:#64808e">(licence ' + esc(d.license_no || '—') + ')</span></li>';
    }), aPage('doctors', 'Approve them on the Doctors page')) + '<div>' + appr.length + ' approved doctors in the directory.</div>';
  }

  /* ── Analytics (LTV, CAC, margin, VAT, invoices) — data from js/analytics.js ── */
  function analytics(q) {
    if (!allowed('analytics')) return noAccess('Analytics');
    var A = window.ttAnalytics;
    if (!A || !A.hasCode()) return 'Analytics needs the staff access code. ' + aPage('analytics', 'Open the Analytics page') + ' and enter it once.';
    var s = A.summary();
    if (!s) { A.load(); return 'Loading the figures… ask again in a few seconds, or ' + aPage('analytics', 'open Analytics') + '.'; }
    var m = function (n) { return '$' + Number(n || 0).toFixed(2); };
    return '<div><b>Sales (' + esc(s.period === 'all' ? 'all synced orders' : s.period === 'month' ? 'this month' : s.period === 'lastmonth' ? 'last month' : 'last ' + s.period + ' days') + ')</b>: ' + m(s.P.gross) + ' incl. VAT · ' + s.P.orders + ' orders · gross margin ' + s.P.gm + '% · VAT collected ' + m(s.P.vat) + '</div>' +
      '<div><b>LTV</b>: first-year value ' + m(s.L.yrRev) + ' (' + m(s.L.yrGp) + ' gross profit) · lifetime so far ' + m(s.L.avgRev) + ' · ' + s.L.repeat + '% reorder</div>' +
      '<div><b>CAC</b>: ' + (s.cac != null ? m(s.cac) + ' · LTV : CAC ' + (s.L.yrGp / s.cac).toFixed(1) + ' : 1' : 'no marketing spend entered yet') + '</div>' +
      (s.requests ? '<div>' + s.requests + ' invoice request' + (s.requests > 1 ? 's' : '') + ' waiting.</div>' : '') +
      (s.unpaid ? '<div><b>Unpaid invoices</b>: ' + s.unpaid + ' · ' + m(s.unpaidTotal) + ' to collect (Invoices tab → <b>Pay link</b> sends a card payment link).</div>' : '') + aPage('analytics', 'Open Analytics');
  }

  /* ── Finance (receivables, cash, VAT, credit notes, journal, payroll) — data from js/finance.js ── */
  function finance(q) {
    if (!allowed('finance')) return noAccess('Finance');
    var F = window.ttFinance;
    if (!F || !F.hasCode()) return 'Finance needs the staff access code. ' + aPage('finance', 'Open the Finance page') + ' and enter it once.';
    var s = F.summary();
    if (!s) { F.load(); return 'Loading the books… ask again in a few seconds, or ' + aPage('finance', 'open Finance') + '.'; }
    var m = function (n) { return (n < 0 ? '−$' : '$') + Math.abs(Number(n || 0)).toFixed(2); };
    if (has(q, ['credit note', 'avoir', 'correct', 'cancel invoice', 'proforma', 'quote', 'numbering', 'next invoice', 'next number']))
      return '<div><b>Next numbers</b>: invoice ' + esc(s.next.invoice || '') + ' · credit note ' + esc(s.next.credit_note || '') + ' · proforma ' + esc(s.next.proforma || '') + '</div><div>' + s.creditNotes + ' credit note(s) issued, ' + s.proformas + ' open proforma(s). To cancel or correct an invoice: Finance → Invoices → <b>Credit note</b> or <b>Correct</b> (the VAT is reversed).</div>' + aPage('finance', 'Open Finance');
    if (has(q, ['customer', 'client', 'statement', 'unused', 'advance', 'on account']) || /\bcu-?\d{3,9}\b/.test(q)) {
      var C = F.customers(), cn = (q.match(/\b[a-z]{1,6}-?\d{3,9}\b/) || [])[0], hit = C.filter(function (c) { return cn && c.no && c.no.toLowerCase().replace('-', '') === cn.replace('-', ''); })[0] || C.filter(function (c) { return c.name.length > 2 && q.indexOf(c.name.toLowerCase()) >= 0; })[0];
      if (hit) { window.finCust(hit.name); nav('finance'); return 'Opening <b>' + esc(hit.name) + '</b>' + (hit.no ? ' (' + esc(hit.no) + ')' : '') + ': owes ' + m(hit.outstanding) + (hit.overdue ? ' (' + m(hit.overdue) + ' overdue)' : '') + (hit.unused ? ', unused credit ' + m(hit.unused) : '') + '. The statement of account is on the customer page.'; }
      var top = C.filter(function (c) { return c.outstanding > 0; }).sort(function (a, b) { return b.outstanding - a.outstanding; }).slice(0, 5), un = C.filter(function (c) { return c.unused > 0; });
      return '<div><b>Customers who owe the most</b>: ' + (top.map(function (c) { return '<a href="#" onclick="finCust(\'' + esc(c.name).replace(/'/g, '\\\'') + '\');nav(\'finance\');return false">' + esc(c.name) + '</a> ' + m(c.outstanding); }).join(' · ') || 'nobody, all paid') + '</div>' +
        (un.length ? '<div><b>Unused credits</b> (paid in advance): ' + un.length + ' customer(s), ' + m(un.reduce(function (s, c) { return s + c.unused; }, 0)) + '.</div>' : '') + '<div>Name a customer to open their statement, or Finance → Customers.</div>';
    }
    if (has(q, ['payroll', 'salary', 'salaries', 'nssf', 'salaire']))
      return '<div><b>Payroll</b>: last month posted ' + esc(s.payrollLast || 'none yet') + '. Finance → Payroll posts the salaries with NSSF (a % of the salary or a flat amount, set in Finance → Settings → Payroll).</div>' + aPage('finance', 'Open Finance');
    return '<div><b>Customers owe</b> ' + m(s.receivable) + ' on ' + s.open + ' invoice(s)' + (s.overdue ? ', <b>' + s.overdue + ' overdue</b> (' + m(s.overdueTotal) + ')' : '') + '.</div>' +
      '<div><b>Money</b>: bank ' + m(s.bank) + ' · cash ' + m(s.cash) + ' · Whish/OMT ' + m(s.wallets) + ' · card & online ' + m(s.cards) + '</div>' +
      '<div><b>FY ' + esc(s.fy) + '</b>: revenue ' + m(s.revenue) + ' · expenses ' + m(s.expenses) + ' · profit ' + m(s.revenue - s.expenses) + ' · VAT to pay ' + m(s.vatDue) + '</div>' +
      (s.overdue ? '<div>Finance → Collections sends the reminders by email or WhatsApp.</div>' : '') + aPage('finance', 'Open Finance');
  }

  /* ── router ── */
  function has(q, words) { return words.some(function (w) { return new RegExp('(^|[^a-z])' + w).test(q); }); }
  window.ttOpsAsk = function (raw) {
    var q = lc(raw).replace(/[’']/g, '\'');
    var orders = store('orders').all();

    var code = q.match(/tt-?\s?\d{4}-?(\d{3})/) || q.match(/(?:order|commande|#)\s*(\d{3})\b/);
    if (code) {
      var o = orders.filter(function (x) { return x.code.slice(-3) === code[1]; })[0];
      if (o) { window.ttGoOrder(o.id); return 'Opening order ' + aOrder(o) + ' · ' + esc(o.customer) + ' (' + (STAGE_TXT[o.status] || o.status) + ').'; }
    }
    var cf = q.match(/cf-?\s?\d{4}-?(\d{3})/);
    if (cf) {
      var c = store('complaints').all().filter(function (x) { return x.code.slice(-3) === cf[1]; })[0];
      if (c) { window.ttGoCase(c.id); return 'Opening case <b>' + esc(c.code) + '</b> · ' + esc(c.customer).replace(/\.$/, '') + '.'; }
    }

    if (/\bcu-?\d{3,9}\b/.test(q)) return finance(q);
    if (has(q, ['shopify', 'online', 'website', 'web order', 'web shop', 'e-shop', 'eshop']) || /#\s?\d{4,6}\b/.test(q)) return shopify(q);
    if (has(q, ['doctor', 'pediatric', 'paediatric', 'médecin', 'medecin'])) return doctors(q);
    if (has(q, ['receivable', 'overdue', 'owe', 'collect', 'reminder', 'credit note', 'avoir', 'proforma', 'quote', 'journal', 'ledger', 'balance sheet', 'trial balance', 'bank balance', 'cash', 'payroll', 'salary', 'salaries', 'nssf', 'fiscal', 'unused credit', 'statement of account', 'customer balance', 'customer statement', 'numbering', 'next invoice', 'finance', 'accounting', 'statement', 'receipt'])) return finance(q);
    if (has(q, ['ltv', 'cac', 'lifetime', 'acquisition', 'margin', 'profit', 'vat', 'tva', 'invoice', 'facture', 'unpaid', 'pay link', 'montypay', 'analytics', 'p&l', 'revenue', 'sales report'])) return analytics(q);
    if (has(q, ['cahier', 'specification', 'spec ', 'protocol'])) {
      if (!allowed('cahier')) return noAccess('cahier des charges');
      nav('cahier'); return 'Opening the <b>Cahier des charges</b> — current version in French and English, with every previous version.';
    }
    if (has(q, ['my ', 'mine', 'mes ', 'mon ', 'assigned to me', 'what should i', 'what do i', 'my$'])) return myWork();
    var words = q.split(/[^a-z0-9àâçéèêëîïôûùüÿœ]+/).filter(function (w) { return w.length >= 3; });
    var match = function (name) { var nw = lc(name).split(/[^a-z0-9àâçéèêëîïôûùüÿœ]+/).filter(function (w) { return w.length >= 3; });
      return nw.some(function (w) { return words.indexOf(w) >= 0 || words.indexOf(w.replace(/s$/, '')) >= 0 || words.indexOf(w + 's') >= 0; }); };

    var names = {};
    orders.concat(store('complaints').all()).forEach(function (x) { if (x.customer) names[x.customer] = 1; });
    var clients = Object.keys(names).filter(function (n) { return words.indexOf(first(n)) >= 0; });
    var prods = store('products').all().filter(function (p) { return match(p.name); });
    var ings = store('ingredients').all().filter(function (g) { return match(g.name); });
    var parts = clients.slice(0, 2).map(client).concat(prods.slice(0, 2).map(product), ings.slice(0, 2).map(ingredient));
    if (parts.length) return parts.join('<hr style="border:none;border-top:1px solid #e7e1d2;margin:10px 0">');

    if (has(q, ['deliver', 'livr'])) {
      if (has(q, ['road', 'way', 'route', 'out for'])) return byStatus('delivering', 'On the road');
      return deliveredToday();
    }
    if (has(q, ['prepar', 'prépar', 'kitchen', 'cuisine', 'cook', 'to make', 'production', 'produce', 'pending'])) return toPrepare();
    if (has(q, ['ready', 'dispatch', 'prêt', 'pret'])) return byStatus('dispatch', 'Ready to dispatch');
    if (has(q, ['road', 'on the way', 'en route', 'driving'])) return byStatus('delivering', 'On the road');
    if (has(q, ['late', 'delay', 'retard', 'overdue'])) return late();
    if (has(q, ['new order', 'unconfirmed', 'to confirm', 'nouvelle'])) return byStatus('new', 'Waiting for confirmation');
    if (has(q, ['today', 'aujourd'])) return ordersToday();

    return null;
  };
})();
