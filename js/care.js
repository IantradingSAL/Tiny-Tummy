/* Tiny Tummy — Family & Doctor apps.
   family.html (data-mode="family"): parents create an account, add their children, find a doctor
   (by name, by area, or "near me" by distance), contact them (WhatsApp chat, WhatsApp call, phone
   call), share a child with them and revoke it; they see the doctor's notes, growth, vaccines and
   allergy changes.
   doctor.html (data-mode="doctor"): doctors create an account and a profile (specialty, clinic,
   area, clinic location, licence number); they appear in the directory once Tiny Tummy approves
   them (dashboard → Doctors). They see the children shared with them, contact the parent, add
   notes, growth and vaccines and update allergies.
   Data: Supabase (supabase/schema7_care.sql). Every access rule is enforced there by row-level
   security; this file only displays. Accounts: email + password (Supabase Auth). */
(function () {
  'use strict';
  var SB_URL = 'https://onjbwhkmmtqnymhjnplw.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uamJ3aGttbXRxbnltaGpucGx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4MDY4MjUsImV4cCI6MjA5MDM4MjgyNX0.lhlsRdOqVHZuOXCJa0lCNuZkYJHhf1AZ_zOwqHHAeG4';
  var MODE = document.body.getAttribute('data-mode') === 'doctor' ? 'doctor' : 'family';
  var APP = document.getElementById('care-app');
  if (!APP) return;
  if (!window.supabase || !window.supabase.createClient) { APP.innerHTML = '<div class="care-card"><h2>Something did not load</h2><p class="care-muted">Please check your internet connection and refresh the page.</p></div>'; return; }
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'tt-care-auth' } });
  window.ttCare = { sb: sb };

  /* Areas of Lebanon with their approximate centre (used for "near me" when a clinic has no pin). */
  var AREAS = [
    ['Achrafieh', 33.887, 35.521], ['Badaro', 33.874, 35.510], ['Gemmayzeh', 33.895, 35.516], ['Mar Mikhael', 33.897, 35.524],
    ['Hamra', 33.896, 35.482], ['Ras Beirut', 33.900, 35.478], ['Verdun', 33.882, 35.483], ['Sin el Fil', 33.871, 35.532],
    ['Furn el Chebbak', 33.864, 35.530], ['Dekwaneh', 33.877, 35.548], ['Jdeideh', 33.888, 35.560], ['Mansourieh', 33.860, 35.570],
    ['Hazmieh', 33.856, 35.538], ['Baabda', 33.834, 35.544], ['Hadath', 33.840, 35.527], ['Choueifat', 33.808, 35.505],
    ['Khaldeh', 33.780, 35.483], ['Damour', 33.730, 35.453], ['Aley', 33.808, 35.600], ['Beit Mery', 33.857, 35.598],
    ['Broummana', 33.883, 35.621], ['Bikfaya', 33.918, 35.680], ['Zalka', 33.906, 35.574], ['Jal el Dib', 33.912, 35.581],
    ['Antelias', 33.914, 35.587], ['Naccache', 33.927, 35.596], ['Rabieh', 33.932, 35.605], ['Dbayeh', 33.937, 35.590],
    ['Zouk Mosbeh', 33.955, 35.612], ['Kaslik', 33.973, 35.616], ['Jounieh', 33.981, 35.617], ['Ghazir', 34.009, 35.664],
    ['Jbeil', 34.123, 35.651], ['Batroun', 34.255, 35.658], ['Tripoli', 34.437, 35.849], ['Zahle', 33.847, 35.902],
    ['Chtaura', 33.820, 35.852], ['Baalbek', 34.006, 36.211], ['Saida', 33.563, 35.371], ['Nabatieh', 33.378, 35.484],
    ['Tyre', 33.271, 35.196]
  ];
  var SPECIALTIES = ['Pediatrician', 'Family doctor', 'Pediatric nutritionist / dietitian', 'Pediatric gastroenterologist', 'Pediatric allergist', 'Other'];

  /* ── small helpers ── */
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function attr(s) { return esc(s).replace(/"/g, '&quot;'); }
  function toast(m) { document.querySelectorAll('.care-toast').forEach(function (x) { x.remove(); }); var t = document.createElement('div'); t.className = 'care-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800); }
  function dlg(html) { closeDlg(); var d = document.createElement('div'); d.className = 'care-dlg'; d.id = 'care-dlg'; d.innerHTML = '<div role="dialog" aria-modal="true">' + html + '</div>'; d.addEventListener('click', function (e) { if (e.target === d) closeDlg(); }); document.body.appendChild(d); var f = d.querySelector('input,select,textarea'); if (f) f.focus(); }
  function closeDlg() { var d = document.getElementById('care-dlg'); if (d) d.remove(); }
  window.ttCareClose = closeDlg;
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function fmtDate(d) { if (!d) return ''; var x = new Date(d); return isNaN(x) ? String(d) : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function ageText(dob) {
    if (!dob) return ''; var b = new Date(dob), n = new Date(); var m = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth(); if (n.getDate() < b.getDate()) m--;
    if (m < 0) return ''; if (m < 1) return 'newborn'; if (m < 24) return m + ' month' + (m === 1 ? '' : 's'); var y = Math.floor(m / 12), r = m % 12; return y + ' yr' + (r ? ' ' + r + ' mo' : '');
  }
  function initials(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') || '?'; }
  function digits(p) { var d = String(p || '').replace(/[^\d]/g, ''); if (d.indexOf('00') === 0) d = d.slice(2); if (d.length === 8 || (d.length === 7 && /^[13-9]/.test(d))) d = '961' + d.replace(/^0/, ''); return d; }
  function tagList(s) { return String(s || '').split(/[,;\n]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }); }
  function areaOpts(sel, any) { return (any ? '<option value="">' + any + '</option>' : '<option value="">Choose your area</option>') + AREAS.map(function (a) { return '<option' + (a[0] === sel ? ' selected' : '') + '>' + esc(a[0]) + '</option>'; }).join(''); }
  function areaXY(name) { var a = AREAS.filter(function (x) { return x[0] === name; })[0]; return a ? { lat: a[1], lng: a[2] } : null; }
  function km(a, b) { if (!a || !b) return null; var R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lng - a.lng) * r; var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  function drXY(d) { return d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : areaXY(d.area); }
  var I_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
  var I_PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>';
  /* Contact buttons: WhatsApp message, WhatsApp call (opens the chat; tap the call icon there) and a phone call. */
  function contactBtns(phone, whatsapp, msg) {
    var w = digits(whatsapp || phone), p = String(phone || whatsapp || '').replace(/[^\d+]/g, '');
    if (!w && !p) return '<span class="care-muted">No phone given</span>';
    return '<div class="care-acts">' +
      (w ? '<a class="care-btn wa s" target="_blank" rel="noopener" href="https://wa.me/' + w + (msg ? '?text=' + encodeURIComponent(msg) : '') + '">' + I_WA + ' WhatsApp</a>' +
           '<a class="care-btn wa2 s" target="_blank" rel="noopener" title="Opens WhatsApp with this number: tap the phone icon to call" href="https://wa.me/' + w + '">' + I_WA + ' WhatsApp call</a>' : '') +
      (p ? '<a class="care-btn o s" href="tel:' + attr(p) + '">' + I_PHONE + ' Call</a>' : '') + '</div>';
  }
  function busy(btn, on) { if (btn) { btn.disabled = on; if (on) { btn.dataset.t = btn.innerHTML; btn.textContent = 'Please wait…'; } else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; } }
  function errText(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || String(e || '');
    if (/invalid login/i.test(m)) return 'Wrong email or password.';
    if (/already registered/i.test(m)) return 'An account already exists with this email. Sign in instead.';
    if (/email not confirmed/i.test(m)) return 'Please confirm your email first (check your inbox, and the spam folder).';
    if (/password/i.test(m) && /6/.test(m)) return 'The password needs at least 6 characters.';
    return m;
  }

  /* ── state ── */
  var S = { user: null, me: null, kids: [], view: 'home', kid: null, origin: null, originLabel: '' };

  /* ── sign in / create account ── */
  function authView(tab, msg) {
    tab = tab || 'in';
    var dr = MODE === 'doctor';
    var h = '<div class="care-auth"><div class="care-card">' +
      '<span class="care-kicker' + (dr ? ' dr' : '') + '">' + (dr ? 'For doctors' : 'Family portal') + '</span>' +
      '<h2>' + (tab === 'up' ? (dr ? 'Join the Tiny Tummy doctor directory' : 'Create your family account') : tab === 'reset' ? 'Reset your password' : 'Welcome back') + '</h2>' +
      '<p class="care-muted" style="margin-bottom:14px">' + (tab === 'up' ? (dr ? 'Parents find you by name or near them, share their child\'s food and growth record with you, and read your notes. We check every doctor before they appear.' : 'Keep your children\'s details in one place and share them with your doctor in one tap.') : tab === 'reset' ? 'We\'ll email you a link to choose a new password.' : 'Sign in with your email and password.') + '</p>' +
      (tab !== 'reset' ? '<div class="care-tabs"><button class="' + (tab === 'in' ? 'on' : '') + '" onclick="ttCareAuth(\'in\')">Sign in</button><button class="' + (tab === 'up' ? 'on' : '') + '" onclick="ttCareAuth(\'up\')">Create account</button></div>' : '') +
      (msg ? '<p class="' + (msg.ok ? 'care-ok' : 'care-err') + '" style="margin-bottom:10px">' + esc(msg.t) + '</p>' : '') +
      (tab !== 'reset' ? '<button type="button" class="care-btn care-google" onclick="ttCareGoogle()"><svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.2 5.6c4.2-3.9 7.1-9.6 7.1-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.7 2.3-8.7 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg> ' + (tab === 'up' ? 'Sign up with Google' : 'Continue with Google') + '</button>' +
        '<div class="care-or"><span>or with your email</span></div>' : '') +
      '<form class="care-form" onsubmit="return ttCareSubmit(event,\'' + tab + '\')">' +
      (tab === 'up' ? '<label>Full name<input id="a-name" required autocomplete="name" placeholder="' + (dr ? 'Dr …' : 'Your name') + '"></label>' +
        (dr ? '' : '<div class="row"><label>Mobile (WhatsApp)<input id="a-phone" type="tel" autocomplete="tel" placeholder="+961 …"></label><label>Area<select id="a-area">' + areaOpts('') + '</select></label></div>') : '') +
      '<label>Email<input id="a-email" type="email" required autocomplete="email"></label>' +
      (tab !== 'reset' ? '<label>Password<input id="a-pass" type="password" required minlength="6" autocomplete="' + (tab === 'up' ? 'new-password' : 'current-password') + '">' + (tab === 'up' ? '<span class="hint">At least 6 characters.</span>' : '') + '</label>' : '') +
      '<button class="care-btn' + (dr ? ' t' : ' g') + '" type="submit">' + (tab === 'up' ? 'Create my account' : tab === 'reset' ? 'Send the link' : 'Sign in') + '</button>' +
      '</form>' +
      (tab === 'up' ? '<p class="care-muted" style="font-size:.8rem;margin-top:10px">By creating an account you agree to our <a href="terms.html">terms</a> and <a href="privacy.html">privacy policy</a>.</p>' : '') +
      (tab === 'in' ? '<p style="margin-top:12px"><button class="care-back" onclick="ttCareAuth(\'reset\')">Forgot your password?</button></p>' : tab === 'reset' ? '<p style="margin-top:12px"><button class="care-back" onclick="ttCareAuth(\'in\')">← Back to sign in</button></p>' : '') +
      '</div><p class="care-muted" style="text-align:center;margin-top:14px">' + (dr ? 'A parent? <a href="family.html">Go to the family portal</a>' : 'A doctor? <a href="doctor.html">Join the doctor directory</a>') + '</p></div>';
    APP.innerHTML = h;
  }
  window.ttCareAuth = function (t) { authView(t); };
  /* Google: same button to sign in or create the account. Back on this page, boot() finds the
     session; a new family gets its profile from the Google name, a new doctor fills the profile form. */
  window.ttCareGoogle = function () {
    try { localStorage.setItem('tt-care-google', '1'); } catch (e) {}
    sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('?')[0].split('#')[0], queryParams: { prompt: 'select_account' } } })
      .then(function (r) { if (r.error) authView('in', { t: googleErr(r.error.message) }); });
  };
  function googleErr(m) {
    m = String(m || '');
    if (/provider is not enabled|unsupported provider|validation_failed/i.test(m)) return 'Google sign-in is not switched on yet. Please use your email and password for now.';
    return 'Google sign-in did not work: ' + m;
  }
  /* an error sent back by Google / Supabase in the address (e.g. the user cancelled) */
  function urlAuthError() {
    var q = new URLSearchParams((location.hash || '').replace(/^#/, '') + '&' + (location.search || '').replace(/^\?/, ''));
    var d = q.get('error_description') || q.get('error');
    if (!d) return '';
    history.replaceState(null, '', location.pathname);
    return /access_denied|cancel/i.test(d) ? 'Google sign-in was cancelled.' : googleErr(d.replace(/\+/g, ' '));
  }
  window.ttCareSubmit = function (e, tab) {
    e.preventDefault(); var btn = e.target.querySelector('button[type=submit]'); busy(btn, true);
    var email = val('a-email'), pass = (document.getElementById('a-pass') || {}).value || '';
    var done = function () { busy(btn, false); };
    if (tab === 'reset') {
      sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('?')[0].split('#')[0] }).then(function (r) {
        done(); if (r.error) authView('reset', { t: errText(r.error) }); else authView('in', { ok: 1, t: 'If an account exists for ' + email + ', a reset link is on its way. Check your inbox.' });
      });
      return false;
    }
    if (tab === 'in') {
      sb.auth.signInWithPassword({ email: email, password: pass }).then(function (r) { done(); if (r.error) authView('in', { t: errText(r.error) }); else boot(); });
      return false;
    }
    var meta = { tt_role: MODE, full_name: val('a-name'), phone: val('a-phone'), area: val('a-area') };
    sb.auth.signUp({ email: email, password: pass, options: { data: meta, emailRedirectTo: location.href.split('?')[0].split('#')[0] } }).then(function (r) {
      done();
      if (r.error) return authView('up', { t: errText(r.error) });
      if (r.data && r.data.session) return boot();
      authView('in', { ok: 1, t: 'Almost there: we sent a confirmation link to ' + email + '. Open it, then sign in here.' });
    });
    return false;
  };
  window.ttCareSignOut = function () { sb.auth.signOut().then(function () { S = { user: null, me: null, kids: [], view: 'home' }; authView('in'); }); };

  function newPasswordView() {
    APP.innerHTML = '<div class="care-auth"><div class="care-card"><h2>Choose a new password</h2><form class="care-form" onsubmit="return ttCareNewPass(event)">' +
      '<label>New password<input id="np" type="password" minlength="6" required autocomplete="new-password"></label><button class="care-btn g" type="submit">Save</button></form></div></div>';
  }
  window.ttCareNewPass = function (e) {
    e.preventDefault(); sb.auth.updateUser({ password: document.getElementById('np').value }).then(function (r) {
      if (r.error) return toast(errText(r.error)); toast('Password changed'); boot();
    }); return false;
  };
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') newPasswordView(); });

  /* ── boot ── */
  async function boot() {
    APP.innerHTML = '<div class="care-card"><p class="care-muted">Loading…</p></div>';
    var s = await sb.auth.getSession(); var sess = s.data && s.data.session;
    if (!sess) { var ge = urlAuthError(); return authView('in', ge ? { t: ge } : null); }
    S.user = sess.user;
    var who = document.getElementById('care-who');
    if (who) who.innerHTML = esc(S.user.email) + ' · <button class="care-back" style="margin:0" onclick="ttCareSignOut()">Sign out</button>';
    if (MODE === 'doctor') return bootDoctor();
    return bootFamily();
  }

  /* ════════ FAMILY ════════ */
  async function bootFamily() {
    var meta = S.user.user_metadata || {};
    var p = await sb.from('tt_parents').select('*').eq('user_id', S.user.id).maybeSingle();
    if (!p.data) {
      var d = await sb.from('tt_doctors').select('user_id').eq('user_id', S.user.id).maybeSingle();
      if (d.data) { APP.innerHTML = '<div class="care-card care-pending"><div class="big">🩺</div><h2>This is a doctor account</h2><p class="care-muted">Open the doctor space to see your patients.</p><p style="margin-top:14px"><a class="care-btn t" href="doctor.html">Go to the doctor space</a></p></div>'; return; }
      var ins = await sb.from('tt_parents').insert({ user_id: S.user.id, full_name: meta.full_name || meta.name || '', phone: meta.phone || '', area: meta.area || '' }).select().single();
      if (ins.error) { APP.innerHTML = '<div class="care-card"><p class="care-err">' + esc(ins.error.message) + '</p></div>'; return; }
      p = ins;
    }
    S.me = await fillProfile(p.data, meta);
    await loadKids(); route();
  }
  /* Fill empty details automatically: the name from Google, the mobile and area from the person's own
     customer record in the Shopify store (matched by their confirmed email, server function
     tt_my_store_contact). Only empty fields are filled; nothing the parent typed is overwritten. */
  function areaFrom(city, address) {
    var t = (String(city || '') + ' ' + String(address || '')).toLowerCase();
    if (!t.trim()) return '';
    var hit = AREAS.filter(function (a) { return t.indexOf(a[0].toLowerCase()) >= 0; })[0];
    return hit ? hit[0] : '';
  }
  async function fillProfile(me, meta) {
    if (!me || (me.full_name && me.phone && me.area)) return me;
    var up = {};
    var gName = meta.full_name || meta.name || '';
    if (!me.full_name && gName) up.full_name = gName;
    if (!me.phone || !me.area || !(me.full_name || up.full_name)) {
      try {
        var c = await sb.rpc('tt_my_store_contact');
        var row = c.data && c.data[0];
        if (row) {
          if (!me.full_name && !up.full_name && row.full_name) up.full_name = row.full_name;
          if (!me.phone && row.phone) up.phone = row.phone;
          var ar = areaFrom(row.city, row.address);
          if (!me.area && ar) up.area = ar;
        }
      } catch (e) {}
    }
    if (!Object.keys(up).length) return me;
    var r = await sb.from('tt_parents').update(up).eq('user_id', S.user.id).select().single();
    return r.error ? Object.assign({}, me, up) : r.data;
  }
  async function loadKids() {
    var k = await sb.from('tt_kids').select('*').eq('parent_id', S.user.id).order('created_at');
    S.kids = k.data || [];
    var ids = S.kids.map(function (x) { return x.id; });
    S.shares = [];
    if (ids.length) { var sh = await sb.from('tt_kid_doctors').select('*').in('kid_id', ids); S.shares = sh.data || []; }
    var dIds = S.shares.map(function (x) { return x.doctor_id; });
    S.myDoctors = [];
    if (dIds.length) { var dd = await sb.from('tt_doctors').select('*').in('user_id', dIds); S.myDoctors = dd.data || []; }
  }
  function route() {
    if (S.view === 'kid' && S.kid) return kidView(S.kid);
    if (S.view === 'find') return directory(S.shareFor || null);
    return familyHome();
  }
  window.ttGo = function (v, id) { S.view = v; if (v === 'kid') S.kid = id; if (v === 'find') S.shareFor = id || null; window.scrollTo(0, 0); route(); };

  function familyHome() {
    var first = String(S.me.full_name || '').split(' ')[0];
    var h = '<div class="care-head"><div><span class="care-kicker">Family portal</span><h1>' + (first ? 'Hi ' + esc(first) : 'Your family') + '</h1></div>' +
      '<div class="care-acts"><button class="care-btn t" onclick="ttGo(\'find\')">Find a doctor</button><button class="care-btn o" onclick="ttMyDetails()">My details</button></div></div>';
    h += '<div class="care-grid">' + S.kids.map(function (k) {
      var drs = S.shares.filter(function (s) { return s.kid_id === k.id && s.status === 'active'; }).length;
      return '<div class="care-card kid-card" onclick="ttGo(\'kid\',\'' + k.id + '\')"><div class="kid-av">' + esc(initials(k.first_name)) + '</div><div><b>' + esc(k.first_name + ' ' + (k.last_name || '')) + '</b>' +
        '<span class="care-muted">' + esc(ageText(k.dob) || 'Add a birth date') + '</span><div class="chips">' +
        (k.allergies || []).map(function (a) { return '<span class="chip-a">' + esc(a) + '</span>'; }).join('') +
        (drs ? '<span class="chip-s">' + drs + ' doctor' + (drs > 1 ? 's' : '') + '</span>' : '') + '</div></div></div>';
    }).join('') + '<button class="add-tile" onclick="ttKidForm()">+ Add a child</button></div>';
    if (!S.me.phone) h = h.replace('<div class="care-grid">', '<div class="care-card care-nudge"><b>Add your mobile number</b><span class="care-muted">So your doctor and Tiny Tummy can reach you on WhatsApp.</span><button class="care-btn g s" onclick="ttMyDetails()">Add it</button></div><div class="care-grid">');
    if (!S.kids.length) h += '<p class="care-muted" style="margin-top:14px">Start by adding your child: name, birth date and any allergies. You can then share their record with your doctor.</p>';
    APP.innerHTML = h;
  }

  window.ttMyDetails = function () {
    var m = S.me;
    dlg('<h2>My details</h2><form class="care-form" onsubmit="return ttSaveMe(event)">' +
      '<label>Full name<input id="m-name" value="' + attr(m.full_name) + '" required></label>' +
      '<div class="row"><label>Mobile (WhatsApp)<input id="m-phone" value="' + attr(m.phone) + '" type="tel"></label><label>Area<select id="m-area">' + areaOpts(m.area) + '</select></label></div>' +
      '<p class="care-muted">Your doctor sees your name and mobile so they can reach you about your child.</p>' +
      '<div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttChangePass()">Change password</button><button class="care-btn o" type="button" onclick="ttCareClose()">Close</button></div></form>');
  };
  window.ttSaveMe = function (e) {
    e.preventDefault();
    sb.from('tt_parents').update({ full_name: val('m-name'), phone: val('m-phone'), area: val('m-area') }).eq('user_id', S.user.id).select().single().then(function (r) {
      if (r.error) return toast(r.error.message); S.me = r.data; closeDlg(); toast('Saved'); route();
    }); return false;
  };
  window.ttChangePass = function () { newPasswordDialog(); };
  function newPasswordDialog() {
    dlg('<h2>Change password</h2><form class="care-form" onsubmit="return ttCareNewPass2(event)"><label>New password<input id="np2" type="password" minlength="6" required autocomplete="new-password"></label><div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  }
  window.ttCareNewPass2 = function (e) { e.preventDefault(); sb.auth.updateUser({ password: document.getElementById('np2').value }).then(function (r) { if (r.error) return toast(errText(r.error)); closeDlg(); toast('Password changed'); }); return false; };

  window.ttKidForm = function (id) {
    var k = S.kids.filter(function (x) { return x.id === id; })[0] || { first_name: '', last_name: '', dob: '', sex: '', allergies: [], conditions: '', notes: '' };
    dlg('<h2>' + (id ? 'Edit ' + esc(k.first_name) : 'Add a child') + '</h2><form class="care-form" onsubmit="return ttSaveKid(event,\'' + (id || '') + '\')">' +
      '<div class="row"><label>First name<input id="k-first" required value="' + attr(k.first_name) + '"></label><label>Last name<input id="k-last" value="' + attr(k.last_name) + '"></label></div>' +
      '<div class="row"><label>Birth date<input id="k-dob" type="date" max="' + today() + '" value="' + attr(k.dob || '') + '"></label><label>Sex<select id="k-sex"><option value=""></option><option' + (k.sex === 'Girl' ? ' selected' : '') + '>Girl</option><option' + (k.sex === 'Boy' ? ' selected' : '') + '>Boy</option></select></label></div>' +
      '<label>Allergies or intolerances<input id="k-all" value="' + attr((k.allergies || []).join(', ')) + '" placeholder="e.g. egg, peanut, cow\'s milk"><span class="hint">Separate them with commas. Our kitchen keeps them out of every meal.</span></label>' +
      '<label>Health conditions<input id="k-cond" value="' + attr(k.conditions) + '" placeholder="Anything your doctor or our dietitian should know"></label>' +
      '<label>Notes<textarea id="k-notes" placeholder="Foods they love, textures they refuse…">' + esc(k.notes) + '</textarea></label>' +
      '<div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttCareClose()">Cancel</button>' +
      (id ? '<button class="care-btn r" type="button" style="margin-left:auto" onclick="ttDeleteKid(\'' + id + '\')">Delete</button>' : '') + '</div></form>');
  };
  window.ttSaveKid = function (e, id) {
    e.preventDefault(); var btn = e.target.querySelector('button[type=submit]'); busy(btn, true);
    var row = { first_name: val('k-first'), last_name: val('k-last'), dob: val('k-dob') || null, sex: val('k-sex'), allergies: tagList(val('k-all')), conditions: val('k-cond'), notes: val('k-notes') };
    var q = id ? sb.from('tt_kids').update(row).eq('id', id) : sb.from('tt_kids').insert(Object.assign({ parent_id: S.user.id }, row));
    q.select().single().then(async function (r) {
      busy(btn, false); if (r.error) return toast(r.error.message);
      closeDlg(); toast(id ? 'Saved' : r.data.first_name + ' added'); await loadKids();
      if (!id) { S.view = 'kid'; S.kid = r.data.id; } route();
    }); return false;
  };
  window.ttDeleteKid = function (id) {
    var k = S.kids.filter(function (x) { return x.id === id; })[0];
    if (!confirm('Delete ' + (k ? k.first_name : 'this child') + '\'s record, with all notes, growth and vaccines? This cannot be undone.')) return;
    sb.from('tt_kids').delete().eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); await loadKids(); S.view = 'home'; route(); toast('Deleted'); });
  };

  /* ── a child's record (parent or doctor) ── */
  async function loadRecord(id) {
    var r = await Promise.all([
      sb.from('tt_kid_notes').select('*').eq('kid_id', id).order('created_at', { ascending: false }),
      sb.from('tt_kid_growth').select('*').eq('kid_id', id).order('measured_on', { ascending: false }),
      sb.from('tt_kid_vaccines').select('*').eq('kid_id', id).order('due_on', { ascending: true, nullsFirst: false }),
      sb.from('tt_kid_allergy_log').select('*').eq('kid_id', id).order('created_at', { ascending: false })]);
    return { notes: r[0].data || [], growth: r[1].data || [], vaccines: r[2].data || [], allergyLog: r[3].data || [] };
  }
  function nameOf(uid) {
    if (S.user && uid === S.user.id) return 'You';
    var d = (S.myDoctors || []).concat(S.directory || []).filter(function (x) { return x.user_id === uid; })[0];
    if (d) return d.full_name;
    if (S.parentsById && S.parentsById[uid]) return S.parentsById[uid].full_name || 'Parent';
    return MODE === 'doctor' ? 'Parent' : 'Doctor';
  }
  function recordHtml(k, R, role) {
    var h = '<div class="care-2">';
    h += '<div class="care-card"><h3>Allergies &amp; intolerances</h3><div class="chips">' + ((k.allergies || []).length ? k.allergies.map(function (a) { return '<span class="chip-a">' + esc(a) + '</span>'; }).join('') : '<span class="care-muted">None recorded</span>') + '</div>' +
      '<p style="margin-top:10px"><button class="care-btn o s" onclick="ttEditAllergies()">Update allergies</button></p>' +
      (R.allergyLog.length ? '<ul class="tl" style="margin-top:12px">' + R.allergyLog.slice(0, 5).map(function (l) {
        return '<li' + (l.author_role === 'doctor' ? ' class="dr"' : '') + '>' + esc((l.after || []).join(', ') || 'none') + '<small>' + esc(fmtDate(l.created_at)) + ' · ' + esc(nameOf(l.author_id)) + ' (' + esc(l.author_role || '') + ')</small></li>';
      }).join('') + '</ul>' : '') +
      ((k.conditions || k.notes) ? '<p class="care-muted" style="margin-top:10px">' + (k.conditions ? '<b>Health:</b> ' + esc(k.conditions) + '<br>' : '') + (k.notes ? '<b>Notes:</b> ' + esc(k.notes) : '') + '</p>' : '') + '</div>';
    h += '<div class="care-card"><div class="care-head" style="margin:0 0 8px"><h3 style="margin:0">Doctor\'s notes</h3>' + (role === 'doctor' ? '<button class="care-btn t s" onclick="ttAddNote()">+ Add a note</button>' : '') + '</div>' +
      (R.notes.length ? '<ul class="tl">' + R.notes.map(function (n) {
        return '<li class="dr">' + esc(n.body).replace(/\n/g, '<br>') + '<small>' + esc(fmtDate(n.created_at)) + ' · ' + esc(nameOf(n.author_id)) + (n.author_id === S.user.id ? ' · <button class="care-back" style="margin:0;font-size:.78rem" onclick="ttDelNote(\'' + n.id + '\')">delete</button>' : '') + '</small></li>';
      }).join('') + '</ul>' : '<p class="care-empty">' + (role === 'doctor' ? 'No note yet. The family sees your notes on their child\'s profile.' : 'No note yet. Share this record with your doctor so they can add notes here.') + '</p>') + '</div>';
    h += '</div><div class="care-2" style="margin-top:16px">';
    h += '<div class="care-card"><div class="care-head" style="margin:0 0 8px"><h3 style="margin:0">Growth</h3><button class="care-btn o s" onclick="ttAddGrowth()">+ Add</button></div>' +
      (R.growth.length ? '<table class="care-table"><thead><tr><th>Date</th><th>Weight</th><th>Height</th><th>Head</th><th>By</th></tr></thead><tbody>' + R.growth.map(function (g) {
        return '<tr><td>' + esc(fmtDate(g.measured_on)) + '</td><td>' + (g.weight_kg != null ? esc(g.weight_kg) + ' kg' : '—') + '</td><td>' + (g.height_cm != null ? esc(g.height_cm) + ' cm' : '—') + '</td><td>' + (g.head_cm != null ? esc(g.head_cm) + ' cm' : '—') + '</td><td>' + esc(g.author_role === 'doctor' ? nameOf(g.author_id) : 'Parent') + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p class="care-empty">No measurement yet.</p>') + '</div>';
    h += '<div class="care-card"><div class="care-head" style="margin:0 0 8px"><h3 style="margin:0">Vaccines &amp; visits</h3><button class="care-btn o s" onclick="ttAddVaccine()">+ Add</button></div>' +
      (R.vaccines.length ? '<table class="care-table"><thead><tr><th>Vaccine / visit</th><th>Due</th><th>Given</th><th></th></tr></thead><tbody>' + R.vaccines.map(function (v) {
        return '<tr><td>' + esc(v.name) + (v.note ? '<br><span class="care-muted">' + esc(v.note) + '</span>' : '') + '</td><td>' + esc(fmtDate(v.due_on)) + '</td><td>' + (v.given_on ? '<span class="chip-n">' + esc(fmtDate(v.given_on)) + '</span>' : '—') + '</td><td>' +
          (v.given_on ? '' : '<button class="care-btn o s" onclick="ttVacGiven(\'' + v.id + '\')">Mark given</button>') + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p class="care-empty">Nothing planned yet.</p>') + '</div>';
    h += '</div>';
    return h;
  }

  async function kidView(id) {
    var k = S.kids.filter(function (x) { return x.id === id; })[0]; if (!k) { S.view = 'home'; return route(); }
    APP.innerHTML = '<div class="care-card"><p class="care-muted">Loading ' + esc(k.first_name) + '\'s record…</p></div>';
    var R = await loadRecord(id); S.rec = R; S.kidRow = k;
    var shares = S.shares.filter(function (s) { return s.kid_id === id && s.status === 'active'; });
    var h = '<button class="care-back" onclick="ttGo(\'home\')">← My family</button>' +
      '<div class="care-head"><div class="kid-card" style="cursor:default"><div class="kid-av">' + esc(initials(k.first_name)) + '</div><div><h1>' + esc(k.first_name + ' ' + (k.last_name || '')) + '</h1><span class="care-muted">' + esc([ageText(k.dob), k.dob ? 'born ' + fmtDate(k.dob) : '', k.sex].filter(Boolean).join(' · ')) + '</span></div></div>' +
      '<div class="care-acts"><button class="care-btn o" onclick="ttKidForm(\'' + id + '\')">Edit details</button><button class="care-btn t" onclick="ttGo(\'find\',\'' + id + '\')">Share with a doctor</button></div></div>';
    h += '<div class="care-card" style="margin-bottom:16px"><h3>' + esc(k.first_name) + '\'s doctors</h3>' + (shares.length ? '<div class="care-grid">' + shares.map(function (s) {
      var d = S.myDoctors.filter(function (x) { return x.user_id === s.doctor_id; })[0] || { full_name: 'Doctor' };
      return '<div class="dr-card"><div class="dr-top"><div class="dr-av">' + esc(initials(d.full_name.replace(/^dr\.?\s*/i, ''))) + '</div><div><b>' + esc(d.full_name) + '</b><span class="care-muted">' + esc([d.specialty, d.clinic_name, d.area].filter(Boolean).join(' · ')) + '</span></div></div>' +
        contactBtns(d.phone, d.whatsapp, 'Hello ' + d.full_name + ', this is ' + (S.me.full_name || 'a parent') + ', ' + k.first_name + '\'s parent (Tiny Tummy).') +
        '<p class="care-muted" style="font-size:.8rem">Shared since ' + esc(fmtDate(s.created_at)) + ' · <button class="care-back" style="margin:0;font-size:.8rem;color:#b23a48" onclick="ttRevoke(\'' + id + '\',\'' + s.doctor_id + '\')">stop sharing</button></p></div>';
    }).join('') + '</div>' : '<p class="care-empty">Not shared with a doctor yet. <button class="care-back" style="margin:0" onclick="ttGo(\'find\',\'' + id + '\')">Find your doctor →</button></p>') + '</div>';
    h += recordHtml(k, R, 'parent');
    APP.innerHTML = h;
  }
  window.ttRevoke = function (kid, dr) {
    if (!confirm('Stop sharing with this doctor? They will no longer see this child\'s record.')) return;
    sb.from('tt_kid_doctors').update({ status: 'revoked', revoked_at: new Date().toISOString() }).eq('kid_id', kid).eq('doctor_id', dr).then(async function (r) {
      if (r.error) return toast(r.error.message); await loadKids(); route(); toast('Sharing stopped');
    });
  };

  /* ── doctor directory (parents) ── */
  async function directory(kidId) {
    APP.innerHTML = '<div class="care-card"><p class="care-muted">Loading doctors…</p></div>';
    var r = await sb.from('tt_doctors').select('*').eq('status', 'approved').order('full_name');
    S.directory = r.data || [];
    if (!S.origin && S.me && S.me.area && areaXY(S.me.area)) { S.origin = areaXY(S.me.area); S.originLabel = S.me.area; }
    drawDirectory(kidId);
  }
  function drawDirectory(kidId) {
    var kid = S.kids.filter(function (x) { return x.id === kidId; })[0];
    var q = (S.dq || '').toLowerCase(), area = S.darea || '';
    var list = S.directory.filter(function (d) {
      return (!q || (d.full_name + ' ' + d.specialty + ' ' + d.clinic_name + ' ' + d.area + ' ' + d.languages).toLowerCase().indexOf(q) >= 0) && (!area || d.area === area);
    }).map(function (d) { return { d: d, km: km(S.origin, drXY(d)) }; });
    list.sort(function (a, b) { if (a.km == null && b.km == null) return a.d.full_name.localeCompare(b.d.full_name); if (a.km == null) return 1; if (b.km == null) return -1; return a.km - b.km; });
    var h = '<button class="care-back" onclick="' + (kid ? 'ttGo(\'kid\',\'' + kid.id + '\')' : 'ttGo(\'home\')') + '">← ' + (kid ? esc(kid.first_name) : 'My family') + '</button>' +
      '<div class="care-head"><div><span class="care-kicker dr">Doctors</span><h1>' + (kid ? 'Share ' + esc(kid.first_name) + '\'s record with a doctor' : 'Find a doctor') + '</h1>' +
      '<p class="care-muted">Every doctor here was checked by Tiny Tummy. ' + (S.originLabel ? 'Sorted by distance from <b>' + esc(S.originLabel) + '</b>.' : 'Tap “Near me” to sort by distance.') + '</p></div></div>' +
      '<div class="dr-bar care-card"><label class="care-form" style="display:grid"><span style="font-size:.85rem;font-weight:600;color:var(--brand)">Search</span><input id="dq" class="care-in" placeholder="Doctor, clinic or specialty" value="' + attr(S.dq || '') + '" oninput="ttDirQ(this.value)" style="font:inherit;padding:10px 12px;border:1px solid #dfe3e6;border-radius:12px"></label>' +
      '<label class="care-form" style="display:grid"><span style="font-size:.85rem;font-weight:600;color:var(--brand)">Area</span><select onchange="ttDirArea(this.value)" style="font:inherit;padding:10px 12px;border:1px solid #dfe3e6;border-radius:12px">' + areaOpts(area, 'All areas') + '</select></label>' +
      '<button class="care-btn g" onclick="ttNearMe()">📍 Near me</button></div>';
    h += list.length ? '<div class="care-grid">' + list.map(function (x) {
      var d = x.d, shared = kid && S.shares.some(function (s) { return s.kid_id === kid.id && s.doctor_id === d.user_id && s.status === 'active'; });
      return '<div class="care-card dr-card"><div class="dr-top"><div class="dr-av">' + esc(initials(d.full_name.replace(/^dr\.?\s*/i, ''))) + '</div><div><b>' + esc(d.full_name) + '</b><span class="care-muted">' + esc(d.specialty) + '</span></div>' +
        (x.km != null ? '<span class="dr-dist">' + (x.km < 1 ? '< 1' : Math.round(x.km)) + ' km</span>' : '') + '</div>' +
        '<p class="care-muted">' + esc([d.clinic_name, d.clinic_address, d.area].filter(Boolean).join(', ')) + '</p>' +
        (d.languages ? '<p class="care-muted" style="font-size:.85rem">Speaks: ' + esc(d.languages) + '</p>' : '') +
        (d.bio ? '<p style="font-size:.9rem">' + esc(d.bio) + '</p>' : '') +
        contactBtns(d.phone, d.whatsapp, 'Hello ' + d.full_name + ', I found you on Tiny Tummy and would like to book a visit for my child.') +
        '<div class="care-acts">' + (kid ? (shared ? '<span class="chip-n">✓ ' + esc(kid.first_name) + ' is shared with this doctor</span>' : '<button class="care-btn t" onclick="ttShare(\'' + kid.id + '\',\'' + d.user_id + '\')">Share ' + esc(kid.first_name) + '\'s record</button>')
          : (S.kids.length ? '<button class="care-btn t s" onclick="ttShareChoose(\'' + d.user_id + '\')">Share a child\'s record</button>' : '')) + '</div></div>';
    }).join('') + '</div>' : '<div class="care-card"><p class="care-empty">No doctor matches yet' + (area ? ' in ' + esc(area) : '') + '. Try another area or name. New doctors are joining: ask yours to sign up on the doctor page.</p></div>';
    APP.innerHTML = h;
    var inp = document.getElementById('dq'); if (inp && S.dqFocus) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  window.ttDirQ = function (v) { S.dq = v; S.dqFocus = true; drawDirectory(S.shareFor); };
  window.ttDirArea = function (v) { S.darea = v; S.dqFocus = false; if (v && areaXY(v)) { S.origin = areaXY(v); S.originLabel = v; } drawDirectory(S.shareFor); };
  window.ttNearMe = function () {
    if (!navigator.geolocation) return toast('Location is not available on this device');
    toast('Finding your location…');
    navigator.geolocation.getCurrentPosition(function (p) { S.origin = { lat: p.coords.latitude, lng: p.coords.longitude }; S.originLabel = 'your location'; S.darea = ''; drawDirectory(S.shareFor); },
      function () { toast('Location not allowed. Choose your area instead.'); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  };
  window.ttShareChoose = function (dr) {
    dlg('<h2>Share whose record?</h2><div class="care-acts">' + S.kids.map(function (k) { return '<button class="care-btn t" onclick="ttShare(\'' + k.id + '\',\'' + dr + '\')">' + esc(k.first_name) + '</button>'; }).join('') + '</div><p class="care-muted" style="margin-top:12px">The doctor will see the child\'s details, allergies, growth and vaccines, and can add notes. You can stop sharing at any time.</p><p style="margin-top:12px"><button class="care-btn o" onclick="ttCareClose()">Cancel</button></p>');
  };
  window.ttShare = function (kid, dr) {
    var k = S.kids.filter(function (x) { return x.id === kid; })[0], d = S.directory.filter(function (x) { return x.user_id === dr; })[0];
    if (!confirm('Share ' + (k ? k.first_name : 'this child') + '\'s record with ' + (d ? d.full_name : 'this doctor') + '?\n\nThey will see the details, allergies, growth and vaccines, and can add notes and update allergies. You can stop sharing at any time.')) return;
    sb.from('tt_kid_doctors').upsert({ kid_id: kid, doctor_id: dr, status: 'active', revoked_at: null }).then(async function (r) {
      closeDlg(); if (r.error) return toast(r.error.message); await loadKids(); toast('Shared with ' + (d ? d.full_name : 'the doctor')); S.view = 'kid'; S.kid = kid; route();
    });
  };

  /* ── actions on a record (both roles; the database checks who may do what) ── */
  window.ttEditAllergies = function () {
    var k = S.kidRow;
    dlg('<h2>Allergies &amp; intolerances</h2><form class="care-form" onsubmit="return ttSaveAllergies(event)"><label>Allergies<input id="al" value="' + attr((k.allergies || []).join(', ')) + '" placeholder="egg, peanut, cow\'s milk…"><span class="hint">Separate them with commas. The change is recorded with your name and the date, and the Tiny Tummy kitchen applies it to every future meal.</span></label>' +
      '<div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttSaveAllergies = function (e) {
    e.preventDefault(); var list = tagList(val('al')), k = S.kidRow;
    var q = MODE === 'doctor' ? sb.rpc('tt_doctor_set_allergies', { p_kid: k.id, p_allergies: list }) : sb.from('tt_kids').update({ allergies: list }).eq('id', k.id);
    q.then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Allergies updated'); await refreshKid(); });
    return false;
  };
  window.ttAddNote = function () {
    dlg('<h2>Note for ' + esc(S.kidRow.first_name) + '\'s family</h2><form class="care-form" onsubmit="return ttSaveNote(event)"><label>Note<textarea id="nt" required maxlength="5000" placeholder="Advice, next steps, foods to introduce or avoid…"></textarea></label><div class="care-acts"><button class="care-btn t" type="submit">Add the note</button><button class="care-btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttSaveNote = function (e) { e.preventDefault(); sb.from('tt_kid_notes').insert({ kid_id: S.kidRow.id, body: val('nt') }).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Note added: the family sees it now'); await refreshKid(); }); return false; };
  window.ttDelNote = function (id) { if (!confirm('Delete this note?')) return; sb.from('tt_kid_notes').delete().eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); await refreshKid(); }); };
  window.ttAddGrowth = function () {
    dlg('<h2>New measurement</h2><form class="care-form" onsubmit="return ttSaveGrowth(event)"><label>Date<input id="g-d" type="date" max="' + today() + '" value="' + today() + '" required></label>' +
      '<div class="row"><label>Weight (kg)<input id="g-w" type="number" step="0.01" min="0.5" max="60"></label><label>Height (cm)<input id="g-h" type="number" step="0.1" min="30" max="160"></label></div>' +
      '<label>Head circumference (cm)<input id="g-c" type="number" step="0.1" min="25" max="60"></label><div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttSaveGrowth = function (e) {
    e.preventDefault(); var n = function (id) { var v = val(id); return v === '' ? null : Number(v); };
    var row = { kid_id: S.kidRow.id, measured_on: val('g-d'), weight_kg: n('g-w'), height_cm: n('g-h'), head_cm: n('g-c') };
    if (row.weight_kg == null && row.height_cm == null && row.head_cm == null) { toast('Enter at least one measurement'); return false; }
    sb.from('tt_kid_growth').insert(row).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Saved'); await refreshKid(); }); return false;
  };
  window.ttAddVaccine = function () {
    dlg('<h2>Vaccine or visit</h2><form class="care-form" onsubmit="return ttSaveVaccine(event)"><label>Name<input id="v-n" required placeholder="e.g. MMR, 9-month check-up"></label>' +
      '<div class="row"><label>Due on<input id="v-d" type="date"></label><label>Given on<input id="v-g" type="date" max="' + today() + '"></label></div>' +
      '<label>Note<input id="v-note"></label><div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttSaveVaccine = function (e) {
    e.preventDefault();
    sb.from('tt_kid_vaccines').insert({ kid_id: S.kidRow.id, name: val('v-n'), due_on: val('v-d') || null, given_on: val('v-g') || null, note: val('v-note') }).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Saved'); await refreshKid(); }); return false;
  };
  window.ttVacGiven = function (id) { sb.from('tt_kid_vaccines').update({ given_on: today() }).eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); toast('Marked as given today'); await refreshKid(); }); };
  async function refreshKid() {
    if (MODE === 'doctor') { await loadPatients(); return patientView(S.kidRow.id); }
    await loadKids(); return kidView(S.kidRow.id);
  }

  /* ════════ DOCTOR ════════ */
  async function bootDoctor() {
    var d = await sb.from('tt_doctors').select('*').eq('user_id', S.user.id).maybeSingle();
    S.me = d.data;
    if (!S.me) {
      var p = await sb.from('tt_parents').select('user_id').eq('user_id', S.user.id).maybeSingle();
      if (p.data) { APP.innerHTML = '<div class="care-card care-pending"><div class="big">👨‍👩‍👧</div><h2>This is a family account</h2><p class="care-muted">Doctors need their own account. Sign out and create one with your professional email.</p><p class="care-acts" style="margin-top:14px;justify-content:center"><a class="care-btn g" href="family.html">Go to the family portal</a><button class="care-btn o" onclick="ttCareSignOut()">Sign out</button></p></div>'; return; }
      return doctorProfileForm(true);
    }
    if (S.me.status === 'pending') return doctorPending();
    if (S.me.status !== 'approved') {
      APP.innerHTML = '<div class="care-card care-pending"><div class="big">⏸</div><h2>Your profile is ' + esc(S.me.status) + '</h2><p class="care-muted">' + esc(S.me.review_note || 'Please contact Tiny Tummy on WhatsApp +961 70 341 002 for details.') + '</p><p style="margin-top:14px"><button class="care-btn o" onclick="ttDrProfile()">Edit my profile</button></p></div>';
      return;
    }
    await loadPatients(); S.view = S.view === 'patient' ? 'patient' : 'patients'; drRoute();
  }
  function drRoute() { if (S.view === 'patient' && S.kidRow) return patientView(S.kidRow.id); return patientsView(); }
  window.ttDrGo = function (v, id) { S.view = v; window.scrollTo(0, 0); if (v === 'patient') return patientView(id); drRoute(); };

  function doctorProfileForm(first) {
    var d = S.me || { full_name: (S.user.user_metadata || {}).full_name || (S.user.user_metadata || {}).name || '', specialty: 'Pediatrician', phone: '', whatsapp: '', email: S.user.email, clinic_name: '', clinic_address: '', area: '', lat: null, lng: null, license_no: '', languages: 'Arabic, English, French', bio: '' };
    S.pin = d.lat != null ? { lat: d.lat, lng: d.lng } : null;
    var h = (first ? '' : '<button class="care-back" onclick="ttDrBack()">← Back</button>') +
      '<div class="care-card"><span class="care-kicker dr">Doctor profile</span><h2>' + (first ? 'Tell parents about your practice' : 'Edit my profile') + '</h2>' +
      '<p class="care-muted" style="margin-bottom:14px">' + (first ? 'This is what parents see in the directory. Tiny Tummy checks your licence before your profile goes live.' : 'Changes show in the directory straight away.') + '</p>' +
      '<form class="care-form" onsubmit="return ttSaveDr(event,' + (first ? 'true' : 'false') + ')">' +
      '<div class="row"><label>Full name<input id="d-name" required value="' + attr(d.full_name) + '" placeholder="Dr …"></label><label>Specialty<select id="d-spec">' + SPECIALTIES.map(function (s) { return '<option' + (s === d.specialty ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="row"><label>Clinic phone<input id="d-phone" type="tel" value="' + attr(d.phone) + '" placeholder="+961 …" required></label><label>WhatsApp number<input id="d-wa" type="tel" value="' + attr(d.whatsapp) + '" placeholder="Same as phone if empty"></label></div>' +
      '<div class="row"><label>Clinic or hospital<input id="d-clinic" value="' + attr(d.clinic_name) + '"></label><label>Area<select id="d-area" required>' + areaOpts(d.area) + '</select></label></div>' +
      '<label>Clinic address<input id="d-addr" value="' + attr(d.clinic_address) + '" placeholder="Street, building, floor"></label>' +
      '<label>Clinic location <span class="hint" id="pin-txt">' + (S.pin ? 'Pinned ✓ (' + S.pin.lat.toFixed(4) + ', ' + S.pin.lng.toFixed(4) + ')' : 'Optional: while at your clinic, tap the button so parents nearby find you first.') + '</span><button type="button" class="care-btn o s" style="justify-self:start" onclick="ttPin()">📍 Use my current location</button></label>' +
      '<div class="row"><label>Licence number (Order of Physicians)<input id="d-lic" value="' + attr(d.license_no) + '" required></label><label>Languages<input id="d-lang" value="' + attr(d.languages) + '"></label></div>' +
      '<label>About you<textarea id="d-bio" maxlength="800" placeholder="Your experience, hospital affiliations, approach to feeding…">' + esc(d.bio) + '</textarea></label>' +
      '<div class="care-acts"><button class="care-btn t" type="submit">' + (first ? 'Send for approval' : 'Save') + '</button></div></form></div>';
    APP.innerHTML = h;
  }
  window.ttDrProfile = function () { doctorProfileForm(false); };
  window.ttDrBack = function () { bootDoctor(); };
  window.ttPin = function () {
    if (!navigator.geolocation) return toast('Location is not available on this device');
    navigator.geolocation.getCurrentPosition(function (p) { S.pin = { lat: p.coords.latitude, lng: p.coords.longitude }; var t = document.getElementById('pin-txt'); if (t) t.textContent = 'Pinned ✓ (' + S.pin.lat.toFixed(4) + ', ' + S.pin.lng.toFixed(4) + ')'; }, function () { toast('Location not allowed'); }, { enableHighAccuracy: true, timeout: 12000 });
  };
  window.ttSaveDr = function (e, first) {
    e.preventDefault(); var btn = e.target.querySelector('button[type=submit]'); busy(btn, true);
    var row = { user_id: S.user.id, full_name: val('d-name'), specialty: val('d-spec'), phone: val('d-phone'), whatsapp: val('d-wa'), email: S.user.email, clinic_name: val('d-clinic'), clinic_address: val('d-addr'),
      area: val('d-area'), lat: S.pin ? S.pin.lat : null, lng: S.pin ? S.pin.lng : null, license_no: val('d-lic'), languages: val('d-lang'), bio: val('d-bio') };
    var q = S.me ? sb.from('tt_doctors').update(row).eq('user_id', S.user.id) : sb.from('tt_doctors').insert(row);
    q.select().single().then(function (r) { busy(btn, false); if (r.error) return toast(r.error.message); S.me = r.data; toast(first ? 'Sent for approval' : 'Saved'); bootDoctor(); });
    return false;
  };
  function doctorPending() {
    var d = S.me;
    APP.innerHTML = '<div class="care-card care-pending"><div class="big">⏳</div><h2>Thank you, ' + esc(d.full_name) + '</h2>' +
      '<p class="care-muted">Tiny Tummy is checking your details. Your profile appears in the directory as soon as it is approved, usually within one working day.</p>' +
      '<p class="care-muted" style="margin-top:8px">Questions? WhatsApp us on <a href="https://wa.me/96170341002" target="_blank" rel="noopener">+961 70 341 002</a>.</p>' +
      '<p style="margin-top:16px"><button class="care-btn o" onclick="ttDrProfile()">Edit my profile</button></p></div>';
  }

  async function loadPatients() {
    var sh = await sb.from('tt_kid_doctors').select('*').eq('doctor_id', S.user.id).eq('status', 'active');
    S.dshares = sh.data || [];
    var ids = S.dshares.map(function (s) { return s.kid_id; });
    S.patients = [];
    S.parentsById = {};
    if (ids.length) {
      var k = await sb.from('tt_kids').select('*').in('id', ids);
      S.patients = k.data || [];
      var pids = S.patients.map(function (x) { return x.parent_id; });
      var p = await sb.from('tt_parents').select('*').in('user_id', pids);
      (p.data || []).forEach(function (x) { S.parentsById[x.user_id] = x; });
    }
    var dd = await sb.from('tt_doctors').select('user_id, full_name').eq('status', 'approved');
    S.directory = dd.data || [];
  }
  function patientsView() {
    var q = (S.pq || '').toLowerCase();
    var list = S.patients.filter(function (k) { var p = S.parentsById[k.parent_id] || {}; return !q || (k.first_name + ' ' + k.last_name + ' ' + (p.full_name || '')).toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return (a.first_name + a.last_name).localeCompare(b.first_name + b.last_name); });
    var h = '<div class="care-head"><div><span class="care-kicker dr">Doctor space</span><h1>' + esc(S.me.full_name) + '</h1><span class="care-muted">' + esc([S.me.specialty, S.me.clinic_name, S.me.area].filter(Boolean).join(' · ')) + '</span></div>' +
      '<div class="care-acts"><button class="care-btn o" onclick="ttDrProfile()">Edit my profile</button><button class="care-btn o" onclick="ttDrPass()">Change password</button></div></div>';
    h += '<div class="care-card" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b style="color:var(--brand)">My patients · ' + S.patients.length + '</b>' +
      '<input id="pq" placeholder="Search a child or a parent" value="' + attr(S.pq || '') + '" oninput="ttPq(this.value)" style="flex:1;min-width:200px;font:inherit;padding:10px 12px;border:1px solid #dfe3e6;border-radius:12px"></div>';
    h += list.length ? '<div class="care-grid">' + list.map(function (k) {
      var p = S.parentsById[k.parent_id] || {};
      return '<div class="care-card"><div class="kid-card" onclick="ttDrGo(\'patient\',\'' + k.id + '\')"><div class="kid-av">' + esc(initials(k.first_name)) + '</div><div><b>' + esc(k.first_name + ' ' + (k.last_name || '')) + '</b><span class="care-muted">' + esc([ageText(k.dob), p.full_name ? 'Parent: ' + p.full_name : ''].filter(Boolean).join(' · ')) + '</span>' +
        '<div class="chips">' + (k.allergies || []).map(function (a) { return '<span class="chip-a">' + esc(a) + '</span>'; }).join('') + '</div></div></div>' +
        '<div style="margin-top:10px">' + contactBtns(p.phone, p.phone, 'Hello ' + (p.full_name || '') + ', this is ' + S.me.full_name + ' about ' + k.first_name + '.') + '</div></div>';
    }).join('') + '</div>' : '<div class="care-card"><p class="care-empty">' + (S.patients.length ? 'No patient matches.' : 'No patient yet. When a family shares their child\'s record with you, the child appears here.') + '</p></div>';
    APP.innerHTML = h;
    var inp = document.getElementById('pq'); if (inp && S.pqFocus) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  window.ttPq = function (v) { S.pq = v; S.pqFocus = true; patientsView(); };
  window.ttDrPass = function () { newPasswordDialog(); };
  async function patientView(id) {
    var k = S.patients.filter(function (x) { return x.id === id; })[0];
    if (!k) { S.view = 'patients'; return patientsView(); }
    S.view = 'patient'; S.kidRow = k;
    APP.innerHTML = '<div class="care-card"><p class="care-muted">Loading ' + esc(k.first_name) + '\'s record…</p></div>';
    var R = await loadRecord(id), p = S.parentsById[k.parent_id] || {};
    var h = '<button class="care-back" onclick="ttDrGo(\'patients\')">← My patients</button>' +
      '<div class="care-head"><div class="kid-card" style="cursor:default"><div class="kid-av">' + esc(initials(k.first_name)) + '</div><div><h1>' + esc(k.first_name + ' ' + (k.last_name || '')) + '</h1><span class="care-muted">' + esc([ageText(k.dob), k.dob ? 'born ' + fmtDate(k.dob) : '', k.sex].filter(Boolean).join(' · ')) + '</span></div></div></div>' +
      '<div class="care-card" style="margin-bottom:16px"><h3>Parent</h3><p>' + esc(p.full_name || '—') + (p.area ? ' <span class="care-muted">· ' + esc(p.area) + '</span>' : '') + '</p><div style="margin-top:8px">' + contactBtns(p.phone, p.phone, 'Hello ' + (p.full_name || '') + ', this is ' + S.me.full_name + ' about ' + k.first_name + '.') + '</div></div>';
    h += recordHtml(k, R, 'doctor');
    APP.innerHTML = h;
  }

  boot();
})();
