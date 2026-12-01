/* Tiny Tummy — Shopify Store page (dashboard).
   Shows the online store's orders, customers and products, synced from Shopify every 30 minutes
   by the Supabase Edge Function `tt-shopify` (supabase/functions/tt-shopify, schema6_shopify.sql).
   · The data is personal (names, phones, addresses), so the server only returns it with the staff
     access code. The code is entered once per browser on this page; the data itself stays in
     memory (never saved in the browser).
   · Three List views (ttList): Orders, Customers, Products — search, filters, sort, totals, CSV,
     saved views.
   · window.ttShopify is used by "Ask me" (js/ask-ops.js) for Shopify questions.
   Loaded before js/dash-ui.js. */
(function () {
  'use strict';
  if (typeof RENDER === 'undefined') return;

  var FN = 'https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/tt-shopify';
  var ADMIN = 'https://admin.shopify.com/store/fcc747-07';
  var K_CODE = 'tt_shopify_code', K_TAB = 'tt_shopify_tab';
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }

  var S = { data: null, loading: false, syncing: false, err: '', tab: lsGet(K_TAB) || 'orders' };

  function code() { return lsGet(K_CODE); }
  function log(action, detail) { if (typeof logAct === 'function') logAct('Shopify Store', action, detail || ''); }
  function toast(m) { if (typeof uToast === 'function') uToast(m); }
  function rerender() { if (typeof current !== 'undefined' && current === 'shopify') render(); }

  function call(action, method) {
    return fetch(FN + '?action=' + action, { method: method || 'GET', headers: { 'x-tt-code': code(), 'Content-Type': 'application/json' }, body: method === 'POST' ? '{}' : undefined })
      .then(function (r) { return r.json().then(function (d) { d.status = r.status; return d; }, function () { return { ok: false, status: r.status, error: 'HTTP ' + r.status }; }); });
  }
  function load(quiet) {
    if (!code() || S.loading) return Promise.resolve(S.data);
    S.loading = true; S.err = ''; if (!quiet) rerender();
    return call('data').then(function (d) {
      S.loading = false;
      if (d.status === 401) { lsSet(K_CODE, ''); S.data = null; S.err = 'That access code is not valid. Enter it again.'; }
      else if (!d.ok) S.err = d.error || 'Could not load the Shopify data.';
      else S.data = d;
      rerender(); return S.data;
    }, function () { S.loading = false; S.err = 'No connection to the server. Check the internet and try again.'; rerender(); return null; });
  }

  window.shopSetCode = function () {
    var el = document.getElementById('shop-code'); var v = el ? el.value.trim().toUpperCase() : '';
    if (!v) return;
    lsSet(K_CODE, v); S.err = ''; log('access code entered'); load();
  };
  window.shopForget = function () {
    if (!confirm('Forget the Shopify access code on this browser? The page will ask for it again.')) return;
    lsSet(K_CODE, ''); S.data = null; log('access code forgotten'); render();
  };
  window.shopReload = function () { log('reload data'); load(); };
  window.shopSync = function () {
    if (S.syncing) return; S.syncing = true; rerender(); log('sync now');
    call('sync', 'POST').then(function (d) {
      S.syncing = false;
      if (d.ok) { toast('Synced: ' + d.counts.orders + ' orders, ' + d.counts.customers + ' customers, ' + d.counts.products + ' products'); load(); }
      else { S.err = 'Sync failed: ' + (d.error || ''); rerender(); }
    }, function () { S.syncing = false; S.err = 'No connection to the server.'; rerender(); });
  };
  window.shopTab = function (t) { S.tab = t; lsSet(K_TAB, t); render(); };

  /* ── helpers ── */
  function gidNum(id) { return String(id || '').split('/').pop(); }
  function d10(iso) { return iso ? String(iso).slice(0, 10) : ''; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function day(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dt(iso) { if (!iso) return ''; var d = new Date(iso); return isNaN(d) ? '' : day(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function isToday(iso) { return !!iso && day(new Date(iso)) === day(new Date()); }
  function ago(iso) {
    if (!iso) return 'never'; var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago';
  }
  function cur(n) { return money(n); }
  function words(s) { s = String(s || '').toLowerCase().replace(/_/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); }
  function chip(txt, c) { return '<span class="ostat" style="--sc:' + c + '">' + esc(txt) + '</span>'; }
  var PAY_C = { PAID: '#2e8770', PENDING: '#c98a1b', AUTHORIZED: '#2f6fb0', PARTIALLY_PAID: '#c98a1b', REFUNDED: '#8a979e', PARTIALLY_REFUNDED: '#8a979e', VOIDED: '#b23a48', EXPIRED: '#b23a48' };
  var FUL_C = { FULFILLED: '#2e8770', UNFULFILLED: '#b23a48', PARTIALLY_FULFILLED: '#c98a1b', IN_PROGRESS: '#2f6fb0', ON_HOLD: '#7a4aa8', SCHEDULED: '#2f6fb0', RESTOCKED: '#8a979e' };
  function opts(rows, f, label) { var o = {}; rows.forEach(function (r) { var v = f(r); if (v) o[v] = 1; }); return Object.keys(o).sort().map(function (v) { return [v, label ? label(v) : v]; }); }
  function since(days) { return Date.now() - days * 86400000; }
  function orderOpen(o) { return !o.cancelled_at && o.fulfillment_status !== 'FULFILLED' && o.fulfillment_status !== 'RESTOCKED'; }
  function link(path, txt) { return '<a href="' + ADMIN + path + '" target="_blank" rel="noopener" onclick="event.stopPropagation()">' + txt + '</a>'; }
  function itemsText(o) { return (o.line_items || []).map(function (l) { return l.qty + '× ' + l.title; }).join(', '); }

  /* ── lists ── */
  function ordersList(rows) {
    return ttList({ id: 'shopify-orders', page: 'shopify', rows: rows, ph: 'Search order #, customer, phone, item, city…',
      search: function (o) { return [o.name, o.customer_name, o.email, o.phone, o.ship_city, o.ship_address, itemsText(o), (o.tags || []).join(' '), o.note].join(' '); },
      filters: [
        { k: 'when', l: 'Period', all: 'Any date', opts: [['today', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days']],
          test: function (o, v) { return v === 'today' ? isToday(o.created_at) : new Date(o.created_at).getTime() >= since(Number(v)); } },
        { k: 'ful', l: 'Fulfilment', opts: [['open', 'To fulfil (not fulfilled)']].concat(opts(rows, function (o) { return o.fulfillment_status; }, words)),
          test: function (o, v) { return v === 'open' ? orderOpen(o) : o.fulfillment_status === v; } },
        { k: 'pay', l: 'Payment', opts: opts(rows, function (o) { return o.financial_status; }, words), test: function (o, v) { return o.financial_status === v; } },
        { k: 'city', l: 'City', opts: opts(rows, function (o) { return o.ship_city; }), test: function (o, v) { return o.ship_city === v; } },
        { k: 'canc', l: 'Cancelled', all: 'With cancelled', opts: [['no', 'Hide cancelled'], ['yes', 'Only cancelled']], test: function (o, v) { return v === 'yes' ? !!o.cancelled_at : !o.cancelled_at; } }],
      rowClass: function (o) { return o.cancelled_at ? 'muted' : ''; },
      cols: [
        { k: 'name', l: 'Order', html: function (o) { return '<b>' + link('/orders/' + gidNum(o.id), esc(o.name)) + '</b><div class="il-sub muted">' + esc(dt(o.created_at)) + '</div>'; }, text: function (o) { return o.name; }, sort: function (o) { return o.created_at || ''; } },
        { k: 'cust', l: 'Customer', html: function (o) { return esc(o.customer_name || '—') + '<div class="il-sub muted">' + esc(o.phone || o.email || '') + '</div>'; }, text: function (o) { return o.customer_name || ''; } },
        { k: 'items', l: 'Items', wrap: true, html: function (o) { return esc(itemsText(o)) + (o.note ? '<div class="il-sub muted">' + ic('pen') + ' ' + esc(o.note) + '</div>' : ''); }, text: itemsText },
        { k: 'city', l: 'Delivery', wrap: true, html: function (o) { return esc(o.ship_city || '') + '<div class="il-sub muted">' + esc(o.ship_address || '') + '</div>'; }, text: function (o) { return [o.ship_city, o.ship_address].filter(Boolean).join(' — '); } },
        { k: 'pay', l: 'Payment', html: function (o) { return chip(words(o.financial_status), PAY_C[o.financial_status] || '#8a979e'); }, text: function (o) { return words(o.financial_status); } },
        { k: 'ful', l: 'Fulfilment', html: function (o) { return o.cancelled_at ? chip('Cancelled', '#b23a48') : chip(words(o.fulfillment_status), FUL_C[o.fulfillment_status] || '#8a979e'); }, text: function (o) { return o.cancelled_at ? 'Cancelled' : words(o.fulfillment_status); } },
        { k: 'total', l: 'Total', num: true, html: function (o) { return '<b>' + cur(o.total) + '</b><div class="il-sub muted">' + (o.items_count || 0) + ' item' + (o.items_count === 1 ? '' : 's') + '</div>'; }, text: function (o) { return Number(o.total || 0).toFixed(2); }, sort: function (o) { return Number(o.total || 0); } }],
      foot: function (r) { var t = 0, n = 0; r.forEach(function (o) { if (!o.cancelled_at) { t += Number(o.total || 0); n += o.items_count || 0; } });
        return '<tr><td><b>' + r.length + ' orders</b></td><td colspan="5" class="muted">cancelled orders not counted in the total</td><td class="num"><b>' + cur(t) + '</b><div class="il-sub muted">' + n + ' items</div></td></tr>'; } });
  }
  function customersList(rows) {
    return ttList({ id: 'shopify-customers', page: 'shopify', rows: rows, ph: 'Search name, phone, email, city…',
      search: function (c) { return [c.name, c.phone, c.email, c.city, c.address, (c.tags || []).join(' ')].join(' '); },
      filters: [
        { k: 'ord', l: 'Orders', all: 'Any number of orders', opts: [['0', 'No order yet'], ['1', 'One order'], ['2', 'Returning (2+)'], ['5', 'Loyal (5+)']],
          test: function (c, v) { var n = c.orders_count || 0; return v === '0' ? n === 0 : v === '1' ? n === 1 : n >= Number(v); } },
        { k: 'city', l: 'City', opts: opts(rows, function (c) { return c.city; }), test: function (c, v) { return c.city === v; } },
        { k: 'contact', l: 'Contact', all: 'Any contact', opts: [['phone', 'Has a phone'], ['email', 'Has an email'], ['none', 'No phone, no email']],
          test: function (c, v) { return v === 'phone' ? !!c.phone : v === 'email' ? !!c.email : !c.phone && !c.email; } },
        { k: 'new', l: 'Joined', all: 'Any time', opts: [['30', 'Last 30 days'], ['90', 'Last 90 days']], test: function (c, v) { return new Date(c.shopify_created_at).getTime() >= since(Number(v)); } }],
      cols: [
        { k: 'name', l: 'Customer', html: function (c) { return '<b>' + link('/customers/' + gidNum(c.id), esc(c.name || '—')) + '</b>' + ((c.tags || []).length ? '<div class="il-sub muted">' + esc(c.tags.join(', ')) + '</div>' : ''); }, text: function (c) { return c.name || ''; } },
        { k: 'phone', l: 'Phone', html: function (c) { return c.phone ? '<a href="tel:' + esc(c.phone) + '" onclick="event.stopPropagation()">' + esc(c.phone) + '</a>' : '<span class="muted">—</span>'; }, text: function (c) { return c.phone || ''; } },
        { k: 'email', l: 'Email', html: function (c) { return esc(c.email || '—'); }, text: function (c) { return c.email || ''; } },
        { k: 'city', l: 'City', wrap: true, html: function (c) { return esc(c.city || '') + '<div class="il-sub muted">' + esc(c.address || '') + '</div>'; }, text: function (c) { return [c.city, c.address].filter(Boolean).join(' — '); } },
        { k: 'since', l: 'Customer since', html: function (c) { return esc(d10(c.shopify_created_at)); }, text: function (c) { return d10(c.shopify_created_at); } },
        { k: 'ord', l: 'Orders', num: true, html: function (c) { return '<b>' + (c.orders_count || 0) + '</b>'; }, text: function (c) { return c.orders_count || 0; }, sort: function (c) { return c.orders_count || 0; } },
        { k: 'spent', l: 'Spent', num: true, html: function (c) { return cur(c.amount_spent); }, text: function (c) { return Number(c.amount_spent || 0).toFixed(2); }, sort: function (c) { return Number(c.amount_spent || 0); } }],
      foot: function (r) { var s = 0, o = 0; r.forEach(function (c) { s += Number(c.amount_spent || 0); o += c.orders_count || 0; });
        return '<tr><td><b>' + r.length + ' customers</b></td><td colspan="4"></td><td class="num"><b>' + o + '</b></td><td class="num"><b>' + cur(s) + '</b></td></tr>'; } });
  }
  function productsList(rows) {
    return ttList({ id: 'shopify-products', page: 'shopify', rows: rows, ph: 'Search product, type, SKU…',
      search: function (p) { return [p.title, p.handle, p.product_type, p.vendor, (p.variants || []).map(function (v) { return v.sku + ' ' + v.title; }).join(' ')].join(' '); },
      filters: [
        { k: 'st', l: 'Status', opts: opts(rows, function (p) { return p.status; }, words), test: function (p, v) { return p.status === v; } },
        { k: 'type', l: 'Type', opts: opts(rows, function (p) { return p.product_type; }), test: function (p, v) { return p.product_type === v; } },
        { k: 'stock', l: 'Stock', all: 'Any stock', opts: [['out', 'Out of stock (0 or less)'], ['low', 'Low (1–5)'], ['ok', 'In stock (6+)']],
          test: function (p, v) { var n = p.total_inventory || 0; return v === 'out' ? n <= 0 : v === 'low' ? n > 0 && n <= 5 : n > 5; } }],
      cols: [
        { k: 'title', l: 'Product', html: function (p) { return (p.image_url ? '<img src="' + esc(p.image_url) + '&width=80" alt="" loading="lazy" style="width:34px;height:34px;object-fit:cover;border-radius:6px;vertical-align:middle;margin-right:8px">' : '') +
            '<b>' + link('/products/' + gidNum(p.id), esc(p.title)) + '</b>'; }, text: function (p) { return p.title; } },
        { k: 'type', l: 'Type', html: function (p) { return esc(p.product_type || '—'); }, text: function (p) { return p.product_type || ''; } },
        { k: 'var', l: 'Variants', wrap: true, html: function (p) { var v = p.variants || []; return v.length > 1 ? esc(v.map(function (x) { return x.title + ' (' + (x.qty == null ? '—' : x.qty) + ')'; }).join(', ')) : '<span class="muted">' + esc((v[0] && v[0].sku) || '') + '</span>'; },
          text: function (p) { return (p.variants || []).map(function (x) { return x.title + ' ' + (x.sku || ''); }).join('; '); } },
        { k: 'st', l: 'Status', html: function (p) { return chip(words(p.status), p.status === 'ACTIVE' ? '#2e8770' : p.status === 'DRAFT' ? '#c98a1b' : '#8a979e'); }, text: function (p) { return words(p.status); } },
        { k: 'price', l: 'Price', num: true, html: function (p) { return cur(p.price_min) + (p.price_max && p.price_max !== p.price_min ? '–' + cur(p.price_max) : ''); }, text: function (p) { return Number(p.price_min || 0).toFixed(2); }, sort: function (p) { return Number(p.price_min || 0); } },
        { k: 'inv', l: 'In stock', num: true, html: function (p) { var n = p.total_inventory || 0; return n <= 0 ? chip(String(n), '#b23a48') : n <= 5 ? chip(String(n), '#c98a1b') : '<b>' + n + '</b>'; }, text: function (p) { return p.total_inventory || 0; }, sort: function (p) { return p.total_inventory || 0; } }],
      foot: function (r) { var n = 0; r.forEach(function (p) { n += Math.max(0, p.total_inventory || 0); }); return '<tr><td><b>' + r.length + ' products</b></td><td colspan="4"></td><td class="num"><b>' + n + '</b></td></tr>'; } });
  }

  /* ── page ── */
  RENDER.shopify = function () {
    var head = '<div class="pagehead"><div><h1>🛍️ Shopify Store</h1><div class="sub">Orders, customers and products of the online store (tinytummylb.com), synced from Shopify every 30 minutes.</div></div>';
    if (!code()) {
      return head + '</div><div class="panel" style="max-width:520px"><h3>' + ic('lock') + ' Access code</h3>' +
        '<p class="muted">This page shows customers\' names, phones and addresses, so it needs the Shopify access code. Ask a super admin for it. You enter it once on this browser.</p>' +
        (S.err ? '<p style="color:#b23a48"><b>' + esc(S.err) + '</b></p>' : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="shop-code" placeholder="TT-XXXX-XXXX-XXXX-XXXX" autocomplete="off" style="flex:1;min-width:220px" onkeydown="if(event.key===\'Enter\')shopSetCode()">' +
        '<button class="btn p" onclick="shopSetCode()">' + ic('check') + ' Open</button></div></div>';
    }
    var d = S.data;
    head += '<div class="il-acts">' + (d ? '<span class="muted" title="' + esc(d.last_sync ? dt(d.last_sync.finished_at) : '') + '">Synced ' + esc(ago(d.last_sync && d.last_sync.finished_at)) + '</span>' : '') +
      '<button class="btn o s" onclick="shopReload()"' + (S.loading ? ' disabled' : '') + '>' + ic('refresh') + ' Reload</button>' +
      '<button class="btn p s" onclick="shopSync()"' + (S.syncing ? ' disabled' : '') + '>' + ic('zap') + (S.syncing ? ' Syncing…' : ' Sync now') + '</button>' +
      '<button class="u-ib" title="Forget the access code on this browser" onclick="shopForget()">' + ic('logout') + '</button></div></div>';
    var err = S.err ? '<div class="panel" style="border-left:4px solid #b23a48"><b>' + esc(S.err) + '</b></div>' : '';
    if (!d) {
      if (!S.loading && !S.err) setTimeout(function () { load(); }, 0);
      return head + err + '<div class="panel"><p class="muted">' + (S.loading || !S.err ? 'Loading the Shopify data…' : '') + '</p></div>';
    }
    if (d.last_sync && d.last_sync.ok === false) err += '<div class="panel" style="border-left:4px solid #c98a1b"><b>Last sync failed</b> (' + esc(ago(d.last_sync.started_at)) + '): <span class="muted">' + esc(d.last_sync.error || '') + '</span></div>';

    var O = d.orders || [], C = d.customers || [], P = d.products || [];
    var live = O.filter(function (o) { return !o.cancelled_at; });
    var o7 = live.filter(function (o) { return new Date(o.created_at).getTime() >= since(7); });
    var r30 = 0; live.forEach(function (o) { if (new Date(o.created_at).getTime() >= since(30)) r30 += Number(o.total || 0); });
    var todo = O.filter(orderOpen).length;
    var out = P.filter(function (p) { return p.status === 'ACTIVE' && (p.total_inventory || 0) <= 0; }).length;
    var kpis = '<div class="kpis">' +
      '<div class="kpi click" onclick="shopTab(\'orders\')"><div class="v">' + o7.length + '</div><div class="l">Orders · last 7 days</div></div>' +
      '<div class="kpi good click" onclick="shopTab(\'orders\')"><div class="v">' + cur(r30) + '</div><div class="l">Revenue · last 30 days</div></div>' +
      '<div class="kpi click ' + (todo ? 'warn' : 'good') + '" onclick="TLS[\'shopify-orders\']&&(TLS[\'shopify-orders\'].f.ful=\'open\');shopTab(\'orders\')"><div class="v">' + todo + '</div><div class="l">Orders to fulfil</div></div>' +
      '<div class="kpi click" onclick="shopTab(\'customers\')"><div class="v">' + C.length + '</div><div class="l">Customers</div></div>' +
      '<div class="kpi click ' + (out ? 'bad' : 'good') + '" onclick="TLS[\'shopify-products\']&&(TLS[\'shopify-products\'].f.stock=\'out\');shopTab(\'products\')"><div class="v">' + out + '</div><div class="l">Active products out of stock</div></div>' +
      '</div>';
    var tabs = '<div class="u-tabs">' + [['orders', 'cart', 'Orders', O.length], ['customers', 'users', 'Customers', C.length], ['products', 'box', 'Products', P.length]].map(function (t) {
      return '<button class="' + (S.tab === t[0] ? 'on' : '') + '" onclick="shopTab(\'' + t[0] + '\')">' + ic(t[1]) + ' ' + t[2] + ' <span class="muted">' + t[3] + '</span></button>';
    }).join('') + '</div>';
    var body = S.tab === 'customers' ? customersList(C) : S.tab === 'products' ? productsList(P) : ordersList(O);
    var note = S.tab === 'orders' ? '<p class="muted">Shopify gives this connection the orders of the last 60 days; older orders already synced stay here.</p>' : '';
    return head + err + kpis + tabs + body + note;
  };

  /* For "Ask me": the data when loaded, and a way to load it. */
  window.ttShopify = {
    isToday: isToday, orderOpen: orderOpen, itemsText: itemsText, dt: dt,
    hasCode: function () { return !!code(); },
    data: function () { return S.data; },
    load: function () { return load(true); },
    adminUrl: function (kind, id) { return ADMIN + '/' + kind + '/' + gidNum(id); }
  };
})();
