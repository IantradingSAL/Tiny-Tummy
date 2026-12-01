/* Shared page behavior: nav toggle, product card rendering, image fallback.
   Products come from the live online store (Shopify, tinytummylb.com) through the public,
   read-only catalog of the Supabase function tt-shopify (active products only: name, price,
   photo, availability — no customer data). Each card has "Buy online": one-option products go
   straight to Shopify checkout (cart link), others open the product page to choose the option.
   Orders placed there reach the operations dashboard automatically. If the catalog cannot be
   reached, the static list (js/products-data.js) is shown with WhatsApp ordering, as before. */

var TT_SHOP = 'https://www.tinytummylb.com';
var TT_CATALOG = 'https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/tt-shopify?action=catalog';

function ttNavToggle() {
  var links = document.querySelector('nav.links');
  if (links) links.classList.toggle('open');
}

/* Inline SVG placeholder shown until the real photo exists in images/. */
function ttPlaceholder(name, bare) {
  var label = (name || 'Tiny Tummy').trim();
  if (label.length > 22) label = label.slice(0, 21) + '…';
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3df"/><stop offset="1" stop-color="#eef3f2"/></linearGradient></defs>' +
    '<rect width="400" height="400" fill="url(#g)"/>' +
    '<circle cx="200" cy="165" r="74" fill="#ffffff" stroke="#e7e1d2" stroke-width="2"/>' +
    '<g transform="translate(152 117) scale(4)" fill="none" stroke="#17455e" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M2 11h20a10 10 0 0 1-20 0z"/><path d="M7 21h10"/><path d="M9 7c0-1 1-1 1-2s-1-1-1-2"/><path d="M14 7c0-1 1-1 1-2s-1-1-1-2"/></g>' +
    '<path d="M193 188c-4-5-12-1-9 5l9 8 9-8c3-6-5-10-9-5z" fill="#d95d76" opacity=".85"/>' +
    (bare ? '' : '<text x="200" y="292" font-family="Verdana,sans-serif" font-size="25" font-weight="bold" fill="#17455e" text-anchor="middle">' + label.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>' +
    '<text x="200" y="328" font-family="Verdana,sans-serif" font-size="17" fill="#8fa3ad" text-anchor="middle">photo coming soon</text>') +
    '</svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

function ttWaLink(productName) {
  var msg = 'Hello Tiny Tummy! I would like to order: ' + productName;
  return 'https://wa.me/' + (TT_CONTACT.whatsapp || TT_CONTACT.phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);
}

function ttPrice(p) {
  return (p.price === null || p.price === undefined || p.price === '')
    ? ''
    : '<span class="price">' + (p.priceTo && Number(p.priceTo) > Number(p.price) ? 'From ' : '') + '$' + Number(p.price).toFixed(2) + '</span>';
}

function ttEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function ttCatOf(title, type) {
  var t = (String(title) + ' ' + String(type || '')).toLowerCase();
  if (/cake|cupcake|birthday/.test(t)) return 'cakes';
  if (/baby food|puree|purée|legume|sauce|jam|butter|broth/.test(t)) return 'purees';
  return 'meals';
}

/* Live catalog from the online store; null when it cannot be reached. */
async function ttLoadCatalog() {
  try {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl && setTimeout(function () { ctl.abort(); }, 7000);
    var r = await fetch(TT_CATALOG, ctl ? { signal: ctl.signal } : {});
    if (timer) clearTimeout(timer);
    var d = await r.json();
    if (!d || !d.ok || !d.products || !d.products.length) return null;
    var known = {};
    (window.TT_PRODUCTS || []).forEach(function (p) { known[p.handle] = p; });
    var store = d.store || TT_SHOP;
    return d.products.map(function (s) {
      var k = known[s.handle] || {}, age = (String(s.title).match(/\((\d+)\s*m\+?\)/i) || [])[1];
      var one = (s.variants || []).length === 1 && s.variants[0].id;
      return {
        handle: s.handle, name: String(s.title).replace(/\s*\(\d+\s*m\+?\)\s*$/i, ''), category: k.category || ttCatOf(s.title, s.type),
        age: k.age || (age ? age + 'M+' : ''), price: s.price, priceTo: s.price_max, desc: k.desc || '',
        image: s.image ? s.image + (s.image.indexOf('?') >= 0 ? '&' : '?') + 'width=600' : 'images/' + s.handle + '.jpg',
        available: !!s.available,
        buy: one ? store + '/cart/' + s.variants[0].id + ':1' : store + '/products/' + s.handle,
        choose: !one
      };
    });
  } catch (e) { return null; }
}

var TT_CAT_LABEL = { purees: 'Purée', meals: 'Finger food', cakes: 'Cakes & treats' };
var TT_WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';

function ttProductCard(p) {
  var card = document.createElement('article');
  card.className = 'card pcard' + (p.available === false ? ' is-out' : '');
  card.dataset.category = p.category;
  var link = p.buy ? (p.choose ? p.buy : TT_SHOP + '/products/' + p.handle) : '';
  card.innerHTML =
    '<div class="photo">' + (link ? '<a href="' + ttEsc(link) + '" tabindex="-1" aria-hidden="true">' : '') + '<img loading="lazy" alt="' + ttEsc(p.name) + '">' + (link ? '</a>' : '') +
      (p.age ? '<span class="p-age">' + ttEsc(p.age) + '</span>' : '') +
      (p.available === false ? '<span class="p-out">Sold out for now</span>' : '') + '</div>' +
    '<div class="body">' +
      '<span class="p-cat">' + (TT_CAT_LABEL[p.category] || '') + '</span>' +
      '<h3>' + ttEsc(p.name) + '</h3>' +
      (p.desc ? '<p class="desc">' + p.desc + '</p>' : '') +
      '<div class="p-foot">' + ttPrice(p) + '</div>' +
      '<div class="p-btns">' +
        (p.buy ? (p.available !== false
          ? '<a class="btn btn-buy" href="' + ttEsc(p.buy) + '" rel="noopener">' + (p.choose ? 'Choose size' : 'Add to order') + '</a>'
          : '<span class="btn btn-buy is-off" aria-disabled="true">Sold out</span>')
          : '<a class="btn btn-buy" target="_blank" rel="noopener" href="' + ttWaLink(p.name) + '">Order on WhatsApp</a>') +
        (p.buy ? '<a class="btn-wa-ic" target="_blank" rel="noopener" title="Ask us on WhatsApp" aria-label="Ask about ' + ttEsc(p.name) + ' on WhatsApp" href="' + ttWaLink(p.name) + '">' + TT_WA_SVG + '</a>' : '') +
      '</div>' +
    '</div>';
  var img = card.querySelector('img');
  img.onerror = function () { img.onerror = null; img.src = ttPlaceholder(p.name); };
  img.src = p.image;
  return card;
}

function ttSkeletons(grid, n) {
  grid.innerHTML = '';
  for (var i = 0; i < n; i++) {
    var d = document.createElement('div'); d.className = 'card pcard sk';
    d.innerHTML = '<div class="photo"></div><div class="body"><span></span><span></span><span></span></div>';
    grid.appendChild(d);
  }
}

/* Render products into #product-grid. On the menu page: category pills (with counts),
   search (#menu-search) and sort (#menu-sort) when present. */
async function ttRenderProducts(opts) {
  opts = opts || {};
  var grid = document.getElementById('product-grid');
  if (!grid) return;
  ttSkeletons(grid, opts.limit || 8);
  var products = (await ttLoadCatalog()) || (await ttLoadProducts());
  if (opts.limit) products = products.filter(function (p) { return p.available !== false && p.image && p.image.indexOf('images/') !== 0; }).slice(0, opts.limit);

  var state = { cat: 'all', q: '', sort: 'pop' };
  var search = document.getElementById('menu-search'), sort = document.getElementById('menu-sort'), count = document.getElementById('menu-count');
  function draw() {
    var q = state.q.trim().toLowerCase();
    var list = products.filter(function (p) {
      return (state.cat === 'all' || p.category === state.cat) && (!q || (p.name + ' ' + (p.desc || '')).toLowerCase().indexOf(q) >= 0);
    });
    if (state.sort === 'low') list = list.slice().sort(function (a, b) { return (a.price || 0) - (b.price || 0); });
    else if (state.sort === 'high') list = list.slice().sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
    else if (state.sort === 'name') list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    else list = list.slice().sort(function (a, b) { return (a.available === false) - (b.available === false); });
    grid.innerHTML = '';
    list.forEach(function (p) { grid.appendChild(ttProductCard(p)); });
    if (!list.length) grid.innerHTML = '<p class="menu-empty">Nothing matches that yet. Try another word, or <a href="' + ttWaLink(state.q || 'something special') + '" target="_blank" rel="noopener">ask us on WhatsApp</a>.</p>';
    if (count) count.textContent = list.length + (list.length === 1 ? ' dish' : ' dishes');
  }
  draw();

  var pills = document.querySelectorAll('.filters button');
  pills.forEach(function (b) {
    var n = b.dataset.cat === 'all' ? products.length : products.filter(function (p) { return p.category === b.dataset.cat; }).length;
    if (!b.querySelector('.n')) b.insertAdjacentHTML('beforeend', ' <span class="n">' + n + '</span>');
    b.addEventListener('click', function () {
      pills.forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); state.cat = b.dataset.cat; draw();
    });
  });
  if (search) search.addEventListener('input', function () { state.q = search.value; draw(); });
  if (sort) sort.addEventListener('change', function () { state.sort = sort.value; draw(); });
}

/* Give every standalone photo box a graceful fallback too. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    img.onerror = function () { img.onerror = null; img.src = ttPlaceholder(img.dataset.fallback, !!img.closest('.cat-tile')); };
    if (img.complete && img.naturalWidth === 0) img.onerror();
  });
});
