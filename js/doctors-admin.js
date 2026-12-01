/* Tiny Tummy — Doctors page (dashboard).
   Doctors sign up on doctor.html and stay "pending" until approved here. Staff check the licence
   number and details, then Approve, Reject or Suspend (with a note the doctor sees). Approved
   doctors appear in the parents' directory (family.html).
   Server: Supabase Edge Function tt-care-admin (supabase/functions/tt-care-admin), which needs the
   same staff access code as the Shopify Store page. Lists via ttList. Loaded before js/dash-ui.js. */
(function () {
  'use strict';
  if (typeof RENDER === 'undefined') return;
  var FN = 'https://onjbwhkmmtqnymhjnplw.supabase.co/functions/v1/tt-care-admin';
  var K_CODE = 'tt_shopify_code';
  function code() { try { return localStorage.getItem(K_CODE) || ''; } catch (e) { return ''; } }
  function setCode(v) { try { if (v) localStorage.setItem(K_CODE, v); else localStorage.removeItem(K_CODE); } catch (e) {} }
  var D = { list: null, loading: false, err: '' };
  function log(a, d) { if (typeof logAct === 'function') logAct('Doctors', a, d || ''); }
  function rerender() { if (typeof current !== 'undefined' && current === 'doctors') render(); }
  function call(action, body) {
    return fetch(FN + '?action=' + action, { method: body ? 'POST' : 'GET', headers: { 'x-tt-code': code(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (d) { d.status = r.status; return d; }); });
  }
  function load() {
    if (!code() || D.loading) return; D.loading = true; D.err = ''; rerender();
    call('doctors').then(function (d) {
      D.loading = false;
      if (d.status === 401) { setCode(''); D.err = 'That access code is not valid.'; D.list = null; }
      else if (!d.ok) D.err = d.error || 'Could not load the doctors.';
      else D.list = d.doctors || [];
      rerender();
    }, function () { D.loading = false; D.err = 'No connection to the server.'; rerender(); });
  }
  window.drAdmCode = function () { var v = (document.getElementById('dr-code') || {}).value || ''; v = v.trim().toUpperCase(); if (!v) return; setCode(v); log('access code entered'); load(); };
  window.drAdmReload = function () { log('reload'); load(); };
  window.drAdmSet = function (id, status) {
    var d = (D.list || []).filter(function (x) { return x.user_id === id; })[0]; if (!d) return;
    var verb = { approved: 'Approve', rejected: 'Reject', suspended: 'Suspend', pending: 'Move back to pending' }[status];
    var note = status === 'approved' ? '' : prompt(verb + ' ' + d.full_name + '?\n\nNote shown to the doctor (optional):', '');
    if (note === null) return;
    if (status === 'approved' && !confirm('Approve ' + d.full_name + '?\nLicence: ' + (d.license_no || '—') + '\n\nThey will appear in the parents\' directory right away.')) return;
    call('set_status', { user_id: id, status: status, note: note || '' }).then(function (r) {
      if (!r.ok) { uToast('Not saved: ' + (r.error || 'error')); return; }
      d.status = status; d.review_note = note || ''; d.reviewed_at = new Date().toISOString();
      log('doctor ' + status, d.full_name + (note ? ' — ' + note : '')); uToast(d.full_name + ': ' + status); rerender();
    });
  };
  var ST_C = { pending: '#c98a1b', approved: '#2e8770', rejected: '#b23a48', suspended: '#8a979e' };
  function chip(t, c) { return '<span class="ostat" style="--sc:' + c + '">' + esc(t) + '</span>'; }
  function d10(s) { return s ? String(s).slice(0, 10) : ''; }

  RENDER.doctors = function () {
    var head = '<div class="pagehead"><div><h1>🩺 Doctors</h1><div class="sub">Doctors who signed up on the doctor page. Check each licence, then approve: approved doctors appear in the parents\' directory.</div></div>';
    if (!code()) {
      return head + '</div><div class="panel" style="max-width:520px"><h3>' + ic('lock') + ' Access code</h3><p class="muted">This page shows doctors\' personal details, so it needs the staff access code (the same as the Shopify Store page).</p>' +
        (D.err ? '<p style="color:#b23a48"><b>' + esc(D.err) + '</b></p>' : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="dr-code" placeholder="TT-XXXX-XXXX-XXXX-XXXX" autocomplete="off" style="flex:1;min-width:220px" onkeydown="if(event.key===\'Enter\')drAdmCode()"><button class="btn p" onclick="drAdmCode()">' + ic('check') + ' Open</button></div></div>';
    }
    head += '<div class="il-acts"><button class="btn o s" onclick="drAdmReload()">' + ic('refresh') + ' Reload</button><a class="btn o s" href="doctor.html" target="_blank" rel="noopener">' + ic('eye') + ' Doctor sign-up page</a></div></div>';
    if (!D.list) { if (!D.loading && !D.err) setTimeout(load, 0); return head + (D.err ? '<div class="panel"><b>' + esc(D.err) + '</b></div>' : '<div class="panel"><p class="muted">Loading…</p></div>'); }
    var L = D.list, pend = L.filter(function (d) { return d.status === 'pending'; }).length, appr = L.filter(function (d) { return d.status === 'approved'; }).length;
    var pts = L.reduce(function (s, d) { return s + (d.patients || 0); }, 0);
    var kpis = '<div class="kpis"><div class="kpi ' + (pend ? 'warn' : 'good') + '"><div class="v">' + pend + '</div><div class="l">Waiting for approval</div></div>' +
      '<div class="kpi good"><div class="v">' + appr + '</div><div class="l">Approved doctors</div></div><div class="kpi"><div class="v">' + pts + '</div><div class="l">Children shared with doctors</div></div></div>';
    var areas = {}; L.forEach(function (d) { if (d.area) areas[d.area] = 1; });
    var list = ttList({ id: 'doctors', page: 'doctors', rows: L.slice().sort(function (a, b) { return (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) || (a.created_at < b.created_at ? 1 : -1); }),
      ph: 'Search name, clinic, licence, phone…',
      search: function (d) { return [d.full_name, d.specialty, d.clinic_name, d.clinic_address, d.area, d.license_no, d.phone, d.email].join(' '); },
      filters: [{ k: 'st', l: 'Status', opts: [['pending', 'Waiting for approval'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['suspended', 'Suspended']], test: function (d, v) { return d.status === v; } },
                { k: 'area', l: 'Area', opts: Object.keys(areas).sort().map(function (a) { return [a, a]; }), test: function (d, v) { return d.area === v; } }],
      cols: [
        { k: 'name', l: 'Doctor', html: function (d) { return '<b>' + esc(d.full_name) + '</b><div class="il-sub muted">' + esc(d.specialty) + '</div>'; }, text: function (d) { return d.full_name; } },
        { k: 'lic', l: 'Licence', html: function (d) { return esc(d.license_no || '—'); }, text: function (d) { return d.license_no || ''; } },
        { k: 'clinic', l: 'Clinic', wrap: true, html: function (d) { return esc(d.clinic_name || '') + '<div class="il-sub muted">' + esc([d.clinic_address, d.area].filter(Boolean).join(', ')) + (d.lat != null ? ' · 📍 pinned' : '') + '</div>'; }, text: function (d) { return [d.clinic_name, d.clinic_address, d.area].filter(Boolean).join(', '); } },
        { k: 'contact', l: 'Contact', html: function (d) { return esc(d.phone || '') + '<div class="il-sub muted">' + esc(d.email || '') + '</div>'; }, text: function (d) { return [d.phone, d.email].filter(Boolean).join(' · '); } },
        { k: 'since', l: 'Signed up', html: function (d) { return esc(d10(d.created_at)); }, text: function (d) { return d10(d.created_at); } },
        { k: 'pts', l: 'Patients', num: true, html: function (d) { return '<b>' + (d.patients || 0) + '</b>'; }, sort: function (d) { return d.patients || 0; } },
        { k: 'st', l: 'Status', html: function (d) { return chip(d.status, ST_C[d.status] || '#8a979e') + (d.review_note ? '<div class="il-sub muted">' + esc(d.review_note) + '</div>' : ''); }, text: function (d) { return d.status; } },
        { k: 'act', l: '', csv: false, sortable: false, html: function (d) {
            var b = function (s, label, cls) { return '<button class="btn ' + cls + ' s" onclick="drAdmSet(\'' + d.user_id + '\',\'' + s + '\')">' + label + '</button>'; };
            return '<div class="il-acts">' + (d.status !== 'approved' ? b('approved', ic('check') + ' Approve', 'g') : '') + (d.status === 'pending' ? b('rejected', 'Reject', 'o') : '') +
              (d.status === 'approved' ? b('suspended', 'Suspend', 'o') : '') + '</div>'; } }] });
    return head + kpis + list + '<p class="muted">Approving a doctor puts them in the directory parents see in the Family portal. Suspending hides them and stops their access to shared children.</p>';
  };
  window.ttDoctorsAdmin = { list: function () { return D.list; }, load: load, hasCode: function () { return !!code(); } };
})();
