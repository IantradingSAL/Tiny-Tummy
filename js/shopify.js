/* Tiny Tummy — Shopify Store page (dashboard).
   Shows the online store's orders, customers and products, synced from Shopify every 30 minutes
   by the Supabase Edge Function `tt-shopify` (supabase/functions/tt-shopify, schema6_shopify.sql).
   · The data is personal (names, phones, addresses), so the server only returns it with the staff
     access code. The code is entered once per browser on this page; the data itself stays in
     memory (never saved in the browser).
   · Three List views (ttList): Orders, Customers, Products — search, filters, sort, totals, CSV,
     saved views.
   · window.ttShopify is used by "Ask me" (js/ask-ops.js) for Shopify questions.
   · Recipe links: every active Shopify product is linked to a recipe of Recipes · BOM — the
     recipe with the same handle or name, else a recipe created from the product — automatically
     when the data loads ("Link all products to recipes" does it on demand); the link can be
     changed on the Products list or set to "not linked" (then kept). store('shopify_links').
     An online order item without a recipe gets one created on arrival, so no order is skipped.
   · Automatic transfer: every 30 s the dashboard asks the server for orders that changed (Shopify
     pushes them to the server instantly by webhook). A new, open online order of the last 3 days
     becomes a Tiny Tummy order "awaiting confirmation" in Sales → Orders, its items mapped to the
     linked recipes (stock check, requisition if short), with an alert (sound, pop-up, desktop
     notification, push log) and an Activity Log entry. store('shopify_map') remembers which
     Shopify order became which order, so nothing is imported twice; a cancellation in Shopify
     cancels an order still awaiting confirmation or confirmed, otherwise it is noted in its history.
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
      else { S.data = d; linkAll(true); }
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

  /* ── Recipe links: Shopify product ↔ Recipes · BOM ── */
  function recipes() { return typeof store === 'function' ? store('products').all() : []; }
  function linkOf(handle) {
    if (!handle) return '';
    var l = store('shopify_links').all().filter(function (x) { return x.handle === handle; })[0];
    if (l) return l.product || '';
    var p = recipes().filter(function (x) { return x.handle === handle; })[0];
    return p ? p.id : '';
  }
  function guessCat(title, type) {
    var t = (String(title) + ' ' + String(type || '')).toLowerCase();
    if (/cake|cupcake|birthday/.test(t)) return 'cakes';
    if (/baby food|puree|purée|legume|sauce|jam|butter|broth/.test(t)) return 'purees';
    return 'meals';
  }
  function ageOf(title) { var m = String(title).match(/\((\d+)\s*m\+?\)/i); return m ? m[1] + 'M+' : '6M+'; }
  window.shopSetRecipe = function (handle, pid) {
    var rows = store('shopify_links').all().filter(function (x) { return x.handle !== handle; });
    rows.push({ handle: handle, product: pid || '' }); store('shopify_links').save(rows);
    var r = recipes().filter(function (x) { return x.id === pid; })[0];
    log('recipe link', handle + ' → ' + (r ? r.name : 'not linked')); toast(r ? 'Linked to the recipe ' + r.name : 'Link removed'); render();
  };
  function normName(t) { return String(t || '').toLowerCase().replace(/\s*\(\d+\s*m\+?\)\s*$/i, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* The recipe of a Shopify product: its link, else the recipe with the same handle or name,
     else a new recipe made from the product. Records the link. Returns the recipe id. */
  function ensureRecipe(handle, title, type, price, list) {
    if (!handle) return '';
    var links = store('shopify_links').all(), row = links.filter(function (x) { return x.handle === handle; })[0];
    list = list || recipes();
    if (row && row.product && list.some(function (r) { return r.id === row.product; })) return row.product;
    var nn = normName(title);
    var r = list.filter(function (x) { return x.handle === handle; })[0] || list.filter(function (x) { return nn && normName(x.name) === nn; })[0];
    var created = false;
    if (!r) {
      r = { id: uid(), handle: handle, name: String(title || handle).replace(/\s*\(\d+\s*m\+?\)\s*$/i, ''), category: guessCat(title, type), age: ageOf(title),
        price: Number(price) || 0, portion_g: 120, batch_portions: 24, from_shopify: true };
      list.push(r); store('products').save(list); created = true;
    }
    links = links.filter(function (x) { return x.handle !== handle; }); links.push({ handle: handle, product: r.id, auto: true });
    store('shopify_links').save(links);
    if (created) log('recipe created from Shopify', r.name);
    return r.id;
  }
  /* Link every active Shopify product that has no link yet (a product set to "not linked" by
     hand is left as it is). quiet: no pop-up when nothing changed. */
  function linkAll(quiet) {
    var P = ((S.data && S.data.products) || []).filter(function (p) { return p.status === 'ACTIVE'; });
    if (!P.length || typeof store !== 'function') return 0;
    var links = store('shopify_links').all(), list = recipes(), before = list.length, n = 0;
    P.forEach(function (p) {
      var row = links.filter(function (x) { return x.handle === p.handle; })[0];
      if (row && (row.product === '' && !row.auto)) return;            // unlinked on purpose
      if (row && row.product && list.some(function (r) { return r.id === row.product; })) return;
      ensureRecipe(p.handle, p.title, p.product_type, p.price_min, list); n++;
      links = store('shopify_links').all();
    });
    var made = recipes().length - before;
    if (n) { log('link all products to recipes', n + ' linked, ' + made + ' recipes created'); }
    if (n || !quiet) toast(n ? n + ' products linked to recipes (' + made + ' new recipe' + (made === 1 ? '' : 's') + ' — add their ingredients and steps in Recipes · BOM)' : 'Every active product is already linked to a recipe');
    return n;
  }
  window.shopLinkAll = function () {
    if (!S.data) { load().then(function () { linkAll(false); render(); }); return; }
    linkAll(false); render();
  };
  window.shopMakeRecipe = function (handle) {
    var sp = ((S.data && S.data.products) || []).filter(function (x) { return x.handle === handle; })[0]; if (!sp) return;
    var list = recipes(), ex = list.filter(function (x) { return x.handle === handle; })[0];
    if (ex) { shopSetRecipe(handle, ex.id); return; }
    var p = { id: uid(), handle: handle, name: sp.title.replace(/\s*\(\d+\s*m\+?\)\s*$/i, ''), category: guessCat(sp.title, sp.product_type), age: ageOf(sp.title),
      price: Number(sp.price_min) || 0, portion_g: 120, batch_portions: 24, from_shopify: true };
    list.push(p); store('products').save(list);
    log('recipe created from Shopify', p.name);
    shopSetRecipe(handle, p.id);
    toast('Recipe “' + p.name + '” created — add its ingredients and steps in Recipes · BOM');
  };

  /* ── Automatic transfer of new online orders into Sales → Orders ── */
  var K_SINCE = 'tt_shopify_since', polling = false;
  function payTxt(s) { return String(s || '').toLowerCase().replace(/_/g, ' ') || 'payment unknown'; }
  function nextCode(orders) {
    var n = orders.length + 42, code = 'TT-2026-0' + n;
    while (orders.some(function (o) { return o.code === code; })) { n++; code = 'TT-2026-0' + n; }
    return code;
  }
  function notifyDesk(title, body) {
    try { if (window.Notification && Notification.permission === 'granted') new Notification(title, { body: body, tag: 'tt-shopify-' + title }); } catch (e) {}
  }
  window.shopAlertsOn = function () {
    if (!window.Notification) { alert('This browser does not support desktop notifications.'); return; }
    Notification.requestPermission().then(function (p) { toast(p === 'granted' ? 'Desktop alerts on for new online orders' : 'Desktop alerts were not allowed'); render(); });
  };
  function importOrders(rows) {
    if (!rows || !rows.length || typeof store !== 'function') return;
    if (window.pageAllowed && !window.pageAllowed('orders')) return;
    var map = store('shopify_map').all(), orders = store('orders').all(), products = recipes();
    var added = [], skipped = [], cancelled = [], changed = false;
    rows.slice().reverse().forEach(function (so) {   // oldest first, so codes follow arrival
      var m = map.filter(function (x) { return x.sid === so.id; })[0];
      if (m) {
        if (so.cancelled_at && !m.cancelled) {
          m.cancelled = true; changed = true;
          var o0 = m.oid && orders.filter(function (x) { return x.id === m.oid; })[0];
          if (o0) {
            var early = o0.status === 'new' || o0.status === 'confirmed';
            if (early) o0.status = 'cancelled';
            o0.history.push({ at: nowTs(), what: 'Shopify order ' + so.name + ' cancelled in Shopify' + (early ? ' — order cancelled' : ' — already in production, check with the customer') });
            cancelled.push(o0);
          }
        }
        return;
      }
      if (so.cancelled_at || so.fulfillment_status === 'FULFILLED') return;
      if (Date.now() - new Date(so.created_at).getTime() > 3 * 86400000) return;
      var items = [], miss = [];
      (so.line_items || []).forEach(function (l) {
        var pid = linkOf(l.handle), ok = pid && products.some(function (p) { return p.id === pid; });
        if (!ok && l.handle && !store('shopify_links').all().some(function (x) { return x.handle === l.handle && x.product === '' && !x.auto; })) {
          pid = ensureRecipe(l.handle, l.title, null, l.price); products = recipes(); ok = !!pid;
        }
        var label = l.qty + '× ' + l.title + (l.variant && l.variant !== 'Default Title' ? ' (' + l.variant + ')' : '');
        if (!ok) { miss.push(label); return; }
        var ex = items.filter(function (i) { return i.product === pid; })[0];
        if (ex) ex.qty += l.qty; else items.push({ product: pid, qty: l.qty });
      });
      if (!items.length) { map.push({ sid: so.id, name: so.name, oid: null, skipped: true, at: Date.now() }); skipped.push({ so: so, miss: miss }); changed = true; return; }
      var o = { id: uid(), code: nextCode(orders), customer: so.customer_name || 'Online customer', phone: so.phone || '',
        address: [so.ship_address, so.ship_city].filter(Boolean).join(', '), items: items, status: 'new', agent: null, program: null,
        steps: [], stage_times: { 'new': Date.now() }, created: day(new Date(so.created_at)), source: 'shopify',
        shopify: { id: so.id, name: so.name, total: so.total, paid: so.financial_status },
        history: [{ at: nowTs(), what: 'Order received from the online store — Shopify ' + so.name + ' (' + payTxt(so.financial_status) + ', ' + money(so.total) + ')' }] };
      if (miss.length) o.history.push({ at: nowTs(), what: '⚠ Not linked to a recipe, not in this order: ' + miss.join(', ') + ' — link them in Shopify Store → Products' });
      if (so.note) o.history.push({ at: nowTs(), what: 'Customer note: ' + so.note });
      if (typeof stockGate === 'function') stockGate(o);
      orders.unshift(o); map.push({ sid: so.id, name: so.name, oid: o.id, at: Date.now() }); added.push(o); changed = true;
      logAct('Orders', 'import from Shopify', o.code + ' ← ' + so.name + ' — ' + o.customer);
    });
    if (!changed) return;
    store('orders').save(orders); store('shopify_map').save(map);
    added.forEach(function (o) {
      if (typeof pushDemo === 'function') pushDemo('New online order 🛍', o.code + ' (Shopify ' + o.shopify.name + ') — ' + o.customer + ' — waiting for confirmation', 'Role · manager');
      notifyDesk('New online order ' + o.shopify.name, o.customer + ' — ' + money(o.shopify.total) + ' · now ' + o.code + ' in Orders');
    });
    skipped.forEach(function (x) {
      logAct('Orders', 'Shopify order not imported', x.so.name + ' — no item linked to a recipe: ' + x.miss.join(', '));
      notifyDesk('Online order ' + x.so.name + ' needs you', 'No item is linked to a recipe — link it in Shopify Store → Products, then create the order.');
    });
    cancelled.forEach(function (o) { notifyDesk('Online order cancelled', o.code + ' (Shopify ' + o.shopify.name + ')'); });
    if (added.length || skipped.length || cancelled.length) {
      if (typeof buzz === 'function') buzz();
      toast(added.length ? added.length + ' new online order' + (added.length > 1 ? 's' : '') + ' in Orders: ' + added.map(function (o) { return o.code; }).join(', ')
        : skipped.length ? 'Online order ' + skipped[0].so.name + ' has no item linked to a recipe — see Shopify Store'
        : 'Online order cancelled: ' + cancelled.map(function (o) { return o.code; }).join(', '));
    }
    if (typeof current !== 'undefined' && ['orders', 'overview', 'kitchen', 'shopify'].indexOf(current) >= 0) render();
  }
  function poll() {
    if (polling || !code() || (window.pageAllowed && !window.pageAllowed('orders'))) return;
    var since = lsGet(K_SINCE) || new Date(Date.now() - 3 * 86400000).toISOString();
    polling = true;
    fetch(FN + '?action=orders_since&since=' + encodeURIComponent(since), { headers: { 'x-tt-code': code() } })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        polling = false; if (!d || !d.ok) return;
        importOrders(d.orders || []);
        lsSet(K_SINCE, new Date(new Date(d.now).getTime() - 5000).toISOString());
      }, function () { polling = false; });
  }
  setTimeout(poll, 2500); setInterval(poll, 30000);
  window.shopPollNow = poll;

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
          test: function (p, v) { var n = p.total_inventory || 0; return v === 'out' ? n <= 0 : v === 'low' ? n > 0 && n <= 5 : n > 5; } },
        { k: 'rec', l: 'Recipe', all: 'Linked or not', opts: [['yes', 'Linked to a recipe'], ['no', 'Not linked']], test: function (p, v) { return v === 'yes' ? !!linkOf(p.handle) : !linkOf(p.handle); } }],
      cols: [
        { k: 'title', l: 'Product', html: function (p) { return (p.image_url ? '<img src="' + esc(p.image_url) + '&width=80" alt="" loading="lazy" style="width:34px;height:34px;object-fit:cover;border-radius:6px;vertical-align:middle;margin-right:8px">' : '') +
            '<b>' + link('/products/' + gidNum(p.id), esc(p.title)) + '</b>'; }, text: function (p) { return p.title; } },
        { k: 'type', l: 'Type', html: function (p) { return esc(p.product_type || '—'); }, text: function (p) { return p.product_type || ''; } },
        { k: 'var', l: 'Variants', wrap: true, html: function (p) { var v = p.variants || []; return v.length > 1 ? esc(v.map(function (x) { return x.title + ' (' + (x.qty == null ? '—' : x.qty) + ')'; }).join(', ')) : '<span class="muted">' + esc((v[0] && v[0].sku) || '') + '</span>'; },
          text: function (p) { return (p.variants || []).map(function (x) { return x.title + ' ' + (x.sku || ''); }).join('; '); } },
        { k: 'st', l: 'Status', html: function (p) { return chip(words(p.status), p.status === 'ACTIVE' ? '#2e8770' : p.status === 'DRAFT' ? '#c98a1b' : '#8a979e'); }, text: function (p) { return words(p.status); } },
        { k: 'price', l: 'Price', num: true, html: function (p) { return cur(p.price_min) + (p.price_max && p.price_max !== p.price_min ? '–' + cur(p.price_max) : ''); }, text: function (p) { return Number(p.price_min || 0).toFixed(2); }, sort: function (p) { return Number(p.price_min || 0); } },
        { k: 'inv', l: 'In stock', num: true, html: function (p) { var n = p.total_inventory || 0; return n <= 0 ? chip(String(n), '#b23a48') : n <= 5 ? chip(String(n), '#c98a1b') : '<b>' + n + '</b>'; }, text: function (p) { return p.total_inventory || 0; }, sort: function (p) { return p.total_inventory || 0; } },
        { k: 'rec', l: 'Recipe (BOM)', html: function (p) {
            var cur = linkOf(p.handle), h = esc(p.handle).replace(/'/g, '');
            return '<div class="il-acts" onclick="event.stopPropagation()"><select aria-label="Recipe for ' + esc(p.title) + '" onchange="shopSetRecipe(\'' + h + '\',this.value)"><option value="">— not linked —</option>' +
              recipes().map(function (r) { return '<option value="' + r.id + '"' + (r.id === cur ? ' selected' : '') + '>' + esc(r.name) + '</option>'; }).join('') + '</select>' +
              (cur ? '' : '<button class="btn o s" title="Create a recipe from this product and link it" onclick="shopMakeRecipe(\'' + h + '\')">' + ic('plus') + ' Recipe</button>') + '</div>'; },
          text: function (p) { var r = recipes().filter(function (x) { return x.id === linkOf(p.handle); })[0]; return r ? r.name : ''; } }],
      foot: function (r) { var n = 0, l = 0; r.forEach(function (p) { n += Math.max(0, p.total_inventory || 0); if (linkOf(p.handle)) l++; }); return '<tr><td><b>' + r.length + ' products</b></td><td colspan="4"></td><td class="num"><b>' + n + '</b></td><td><b>' + l + '</b> linked</td></tr>'; } });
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
      (window.Notification && Notification.permission !== 'granted' ? '<button class="btn o s" title="Desktop notification when an online order arrives" onclick="shopAlertsOn()">' + ic('bell') + ' Alerts</button>' : '') +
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
    var note = S.tab === 'orders' ? '<p class="muted">New online orders arrive here within seconds and are sent automatically to <b>Sales → Orders</b> (awaiting confirmation), their items mapped to the linked recipes. Shopify gives this connection the orders of the last 60 days; older orders already synced stay here.</p>'
      : S.tab === 'products' ? '<p><button class="btn p s" onclick="shopLinkAll()">' + ic('check') + ' Link all products to recipes</button></p><p class="muted">Every active product is linked to its recipe automatically (same name, or a new recipe made from the product); a product set to <i>not linked</i> by hand stays as it is. Link each product to its recipe in <b>Recipes · BOM</b> so online orders use the right ingredients, steps and stock. <b>+ Recipe</b> creates the recipe from the product.</p>' : '';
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
