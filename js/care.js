/* Tiny Tummy — Family portal (family.html) and doctor space (doctor.html).
   Look: the Family Portal demo (portal.html) — child switcher, hero, tabs, KPI cards.
   Family: children's profiles, WHO growth charts, allergies / intolerances / conditions / medications,
   vaccines, visits and the doctor's notes, development milestones, doctors (find, contact, share).
   Doctor: dashboard (today, upcoming visits, overdue vaccines), patient list (search, filters, sort),
   clinical chart per child: summary, WHO growth charts with percentiles and z-scores, allergy and
   condition pick-lists (plus the doctor's own items), visits (schedule, record with vitals and SOAP
   notes, calendar file), vaccines (suggested schedule), milestones, notes, birth details, printable
   summary. Data: Supabase (schema7_care.sql + schema9_care_clinical.sql); every access rule is
   enforced there by row-level security. WHO reference data: js/who-lms.js. */
(function () {
  'use strict';
  var SB_URL = 'https://onjbwhkmmtqnymhjnplw.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9uamJ3aGttbXRxbnltaGpucGx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4MDY4MjUsImV4cCI6MjA5MDM4MjgyNX0.lhlsRdOqVHZuOXCJa0lCNuZkYJHhf1AZ_zOwqHHAeG4';
  var MODE = document.body.getAttribute('data-mode') === 'doctor' ? 'doctor' : 'family';
  var DR = MODE === 'doctor';
  var APP = document.getElementById('care-app');
  if (!APP) return;
  if (!window.supabase || !window.supabase.createClient) { APP.innerHTML = '<div class="care-card"><h2>Something did not load</h2><p class="care-muted">Please check your internet connection and refresh the page.</p></div>'; return; }
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'tt-care-auth' } });
  window.ttCare = { sb: sb };
  var TT_WA = '96170341002';

  /* ── icons (line style, like the rest of the site) ── */
  var IC = {
    child: '<circle cx="12" cy="6" r="3"/><path d="M8 21v-5l-2-3 3-3h6l3 3-2 3v5"/>',
    steth: '<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="12" r="2"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    calplus: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v5M9.5 16.5h5"/>',
    scale: '<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',
    ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
    head: '<circle cx="12" cy="10" r="7"/><path d="M5 10h14"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>',
    syringe: '<path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3a2.4 2.4 0 0 1-3.4 0l-.6-.6a2.4 2.4 0 0 1 0-3.4L15 5"/><path d="m9 11 4 4M5 19l-3 3"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    wa: '<path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.5z"/><path d="M9 9.5c.5 2 2 3.6 4 4.4l1.2-1.2 2 .8v1.6c-3.8.4-7.7-3.4-7.3-7.3h1.6l.8 2z"/>',
    print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    pill: '<path d="m10.5 20.5 10-10a5 5 0 0 0-7-7l-10 10a5 5 0 0 0 7 7zM8.5 8.5l7 7"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    sprout: '<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
    bowl: '<path d="M2 12h20a10 10 0 0 1-20 0zM7 12a5 5 0 0 1 10 0"/>'
  };
  function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || IC.info) + '</svg>'; }

  /* ── helpers ── */
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function attr(s) { return esc(s).replace(/"/g, '&quot;'); }
  function js(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }
  function toast(m) { document.querySelectorAll('.care-toast').forEach(function (x) { x.remove(); }); var t = document.createElement('div'); t.className = 'care-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800); }
  function dlg(html, wide) { closeDlg(); var d = document.createElement('div'); d.className = 'care-dlg'; d.id = 'care-dlg'; d.innerHTML = '<div role="dialog" aria-modal="true"' + (wide ? ' style="width:min(900px,100%)"' : '') + '>' + html + '</div>'; d.addEventListener('click', function (e) { if (e.target === d) closeDlg(); }); document.body.appendChild(d); var f = d.querySelector('input:not([type=checkbox]),select,textarea'); if (f) f.focus(); }
  function closeDlg() { var d = document.getElementById('care-dlg'); if (d) d.remove(); }
  window.ttCareClose = closeDlg;
  function val(id) { var e = document.getElementById(id); return e ? String(e.value).trim() : ''; }
  function num(id) { var v = val(id); return v === '' ? null : Number(v); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dOnly(x) { var d = new Date(x); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysBetween(a, b) { return Math.round((dOnly(b) - dOnly(a)) / 864e5); }
  function addDays(d, n) { var x = dOnly(d); x.setDate(x.getDate() + n); return x; }
  function addMonths(d, n) { var x = dOnly(d); var day = x.getDate(); x.setMonth(x.getMonth() + n); if (x.getDate() < day) x.setDate(0); return x; }
  function iso(d) { d = new Date(d); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmtDate(d) { if (!d) return ''; var x = new Date(String(d).length === 10 ? d + 'T00:00:00' : d); return isNaN(x) ? String(d) : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function fmtDT(d) { if (!d) return ''; var x = new Date(d); return x.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + x.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
  function fmtTime(d) { return new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
  function ageParts(dob, at) {
    var b = dOnly(dob), n = dOnly(at || new Date()), m = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth();
    if (n.getDate() < b.getDate()) m--;
    var anchor = addMonths(b, m), d = daysBetween(anchor, n);
    return { months: m, days: d, total: daysBetween(b, n) };
  }
  function ageText(dob, at) {
    if (!dob) return ''; var a = ageParts(dob, at); if (a.total < 0) return '';
    if (a.total < 31) return a.total + ' day' + (a.total === 1 ? '' : 's') + ' old';
    if (a.months < 24) return a.months + ' month' + (a.months === 1 ? '' : 's') + (a.days ? ' ' + a.days + ' day' + (a.days === 1 ? '' : 's') : '');
    var y = Math.floor(a.months / 12), r = a.months % 12; return y + ' year' + (y > 1 ? 's' : '') + (r ? ' ' + r + ' month' + (r > 1 ? 's' : '') : '');
  }
  function ageShort(dob) { if (!dob) return '—'; var a = ageParts(dob); if (a.total < 31) return a.total + ' d'; if (a.months < 24) return a.months + ' mo'; var y = Math.floor(a.months / 12), r = a.months % 12; return y + ' y' + (r ? ' ' + r + ' m' : ''); }
  function correctedDays(k, atDays) { var g = Number(k.gestation_weeks); return g && g < 37 && atDays < 730 ? atDays - (40 - g) * 7 : atDays; }
  function initials(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') || '?'; }
  function sexClass(k) { return k && k.sex === 'Girl' ? 'girl' : k && k.sex === 'Boy' ? 'boy' : ''; }
  function kidName(k) { return (k.first_name + ' ' + (k.last_name || '')).trim(); }
  function digits(p) { var d = String(p || '').replace(/[^\d]/g, ''); if (d.indexOf('00') === 0) d = d.slice(2); if (d.length === 8 || (d.length === 7 && /^[13-9]/.test(d))) d = '961' + d.replace(/^0/, ''); return d; }
  function busy(btn, on) { if (btn) { btn.disabled = on; if (on) { btn.dataset.t = btn.innerHTML; btn.textContent = 'Please wait…'; } else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; } }
  function errText(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || String(e || '');
    if (/invalid login/i.test(m)) return 'Wrong email or password.';
    if (/already registered/i.test(m)) return 'An account already exists with this email. Sign in instead.';
    if (/email not confirmed/i.test(m)) return 'Please confirm your email first (check your inbox, and the spam folder).';
    if (/password/i.test(m) && /6/.test(m)) return 'The password needs at least 6 characters.';
    return m;
  }
  function contactBtns(phone, whatsapp, msg) {
    var w = digits(whatsapp || phone), p = String(phone || whatsapp || '').replace(/[^\d+]/g, '');
    if (!w && !p) return '<span class="muted">No phone given</span>';
    return '<div class="care-acts">' +
      (w ? '<a class="btn w s" target="_blank" rel="noopener" href="https://wa.me/' + w + (msg ? '?text=' + encodeURIComponent(msg) : '') + '">' + ic('wa') + ' WhatsApp</a>' +
           '<a class="btn o s" target="_blank" rel="noopener" title="Opens WhatsApp with this number: tap the phone icon there to call" href="https://wa.me/' + w + '">' + ic('wa') + ' WhatsApp call</a>' : '') +
      (p ? '<a class="btn o s" href="tel:' + attr(p) + '">' + ic('phone') + ' Call</a>' : '') + '</div>';
  }

  /* ── Areas of Lebanon (approximate centre, for "near me") ── */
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
    ['Chtaura', 33.820, 35.852], ['Baalbek', 34.006, 36.211], ['Saida', 33.563, 35.371], ['Nabatieh', 33.378, 35.484], ['Tyre', 33.271, 35.196]
  ];
  var SPECIALTIES = ['Pediatrician', 'Family doctor', 'Pediatric nutritionist / dietitian', 'Pediatric gastroenterologist', 'Pediatric allergist', 'Other'];
  function areaOpts(sel, any) { return (any ? '<option value="">' + any + '</option>' : '<option value="">Choose your area</option>') + AREAS.map(function (a) { return '<option' + (a[0] === sel ? ' selected' : '') + '>' + esc(a[0]) + '</option>'; }).join(''); }
  function areaXY(name) { var a = AREAS.filter(function (x) { return x[0] === name; })[0]; return a ? { lat: a[1], lng: a[2] } : null; }
  function km(a, b) { if (!a || !b) return null; var R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lng - a.lng) * r; var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  function drXY(d) { return d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : areaXY(d.area); }

  /* ── pick-lists (a doctor can add their own items: tt_doctors.lists) ── */
  var LISTS = {
    allergy: ["Cow's milk protein", 'Egg', 'Peanut', 'Tree nuts', 'Almond', 'Cashew', 'Walnut', 'Pistachio', 'Hazelnut', 'Sesame (tahini)', 'Wheat', 'Soy', 'Fish', 'Shellfish', 'Lentils', 'Chickpeas', 'Peas', 'Kiwi', 'Strawberry', 'Banana', 'Citrus', 'Tomato', 'Corn', 'Oats', 'Mustard', 'Celery', 'Latex', 'Penicillin', 'Amoxicillin', 'Cephalosporins', 'Ibuprofen', 'House dust mite', 'Pollen', 'Cat / dog dander'],
    intolerance: ['Lactose', 'Fructose', 'Gluten (non-coeliac)', 'Histamine', 'Sorbitol', 'Spicy food'],
    condition: ['Atopic dermatitis (eczema)', 'Gastro-oesophageal reflux (GERD)', 'Infant colic', 'Constipation', 'Iron-deficiency anaemia', 'Vitamin D deficiency', "Cow's milk protein allergy (CMPA)", 'FPIES', 'Eosinophilic oesophagitis', 'Coeliac disease', 'G6PD deficiency', 'Thalassaemia trait', 'Asthma / recurrent wheeze', 'Allergic rhinitis', 'Failure to thrive / faltering growth', 'Obesity / overweight', 'Prematurity', 'Neonatal jaundice', 'Congenital heart disease', 'Hypothyroidism', 'Type 1 diabetes', 'Epilepsy / febrile seizures', 'Developmental delay', 'Autism spectrum', 'Recurrent otitis media', 'Urinary tract infection (recurrent)'],
    medication: ['Vitamin D drops', 'Iron supplement', 'Multivitamin', 'Probiotic', 'Omeprazole', 'Esomeprazole', 'Simethicone', 'Lactulose', 'Polyethylene glycol (PEG)', 'Cetirizine', 'Desloratadine', 'Salbutamol inhaler', 'Budesonide inhaler', 'Hydrocortisone cream', 'Emollient', 'Epinephrine auto-injector', 'Paracetamol (as needed)', 'Ibuprofen (as needed)', 'Levothyroxine', 'Hypoallergenic formula (eHF)', 'Amino-acid formula'],
    reaction: ['Hives / urticaria', 'Swelling (lips, face)', 'Vomiting', 'Diarrhoea', 'Blood in stool', 'Eczema flare', 'Rash around the mouth', 'Wheezing / cough', 'Runny nose', 'Abdominal pain', 'Bloating', 'Irritability', 'Anaphylaxis'],
    visit: ['Well-baby check-up', 'Vaccination', 'Follow-up', 'Sick visit', 'Nutrition consultation', 'Allergy review', 'Growth review', 'Teleconsultation', 'Newborn visit'],
    diagnosis: ['Healthy, normal growth and development', 'Upper respiratory tract infection', 'Acute otitis media', 'Gastroenteritis', 'Bronchiolitis', 'Viral fever', 'Teething', 'Diaper dermatitis', 'Oral thrush', 'Conjunctivitis', 'Constipation', 'Reflux', 'Eczema flare', 'Food allergy reaction', 'Iron-deficiency anaemia', 'Faltering growth']
  };
  var KIND_LABEL = { allergy: 'Allergy', intolerance: 'Intolerance', condition: 'Condition', medication: 'Medication' };
  var PLURAL = { allergy: 'Allergies', intolerance: 'Intolerances', condition: 'Conditions', medication: 'Medications' };
  var KIND_ICON = { allergy: 'alert', intolerance: 'bowl', condition: 'heart', medication: 'pill' };
  function listOf(key) {
    var mine = (DR && S.me && S.me.lists && S.me.lists[key]) || [];
    return { base: LISTS[key] || [], mine: mine.filter(function (x) { return (LISTS[key] || []).indexOf(x) < 0; }) };
  }
  /* a drop-down from a pick-list, with "Other…" to type a new item (doctors can keep it in their list) */
  function combo(id, key, value, placeholder) {
    var L = listOf(key), all = L.base.concat(L.mine), known = !value || all.indexOf(value) >= 0;
    return '<div class="combo-wrap"><select id="' + id + '" onchange="ttComboChange(\'' + id + '\')">' +
      '<option value="">' + esc(placeholder || 'Choose…') + '</option>' +
      (L.mine.length ? '<optgroup label="My list">' + L.mine.map(function (x) { return '<option' + (x === value ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</optgroup>' : '') +
      '<optgroup label="' + (L.mine.length ? 'Standard list' : 'List') + '">' + L.base.map(function (x) { return '<option' + (x === value ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</optgroup>' +
      '<option value="__new"' + (!known ? ' selected' : '') + '>+ Other (type it)…</option></select>' +
      '<div id="' + id + '-other" style="margin-top:6px;display:' + (known ? 'none' : 'grid') + ';gap:6px"><input id="' + id + '-new" value="' + attr(known ? '' : value) + '" placeholder="Type the new item">' +
      (DR ? '<label style="display:flex;gap:6px;align-items:center;font-weight:600;font-size:.78rem"><input type="checkbox" id="' + id + '-keep" checked style="width:auto"> Add it to my list for next time</label>' : '') + '</div></div>';
  }
  window.ttComboChange = function (id) { var s = document.getElementById(id), o = document.getElementById(id + '-other'); if (o) o.style.display = s.value === '__new' ? 'grid' : 'none'; if (s.value === '__new') { var n = document.getElementById(id + '-new'); if (n) n.focus(); } };
  function comboVal(id) { var s = val(id); return s === '__new' ? val(id + '-new') : s; }
  async function keepNew(id, key) {
    if (!DR || val(id) !== '__new') return;
    var box = document.getElementById(id + '-keep'), v = val(id + '-new');
    if (!box || !box.checked || !v) return;
    var lists = Object.assign({}, S.me.lists || {}); lists[key] = (lists[key] || []).filter(function (x) { return x !== v; }).concat([v]);
    var r = await sb.from('tt_doctors').update({ lists: lists }).eq('user_id', S.user.id).select('lists').single();
    if (!r.error) S.me.lists = r.data.lists;
  }

  /* ── WHO growth standards (LMS) ── */
  var IND = { wfa: { t: 'Weight-for-age', u: 'kg', f: 'weight_kg', d: 1 }, lhfa: { t: 'Length / height-for-age', u: 'cm', f: 'height_cm', d: 1 }, hcfa: { t: 'Head circumference-for-age', u: 'cm', f: 'head_cm', d: 1 }, bfa: { t: 'BMI-for-age', u: 'kg/m²', f: 'bmi', d: 1 } };
  var PCTS = [[-1.881, 'P3'], [-1.036, 'P15'], [0, 'P50'], [1.036, 'P85'], [1.881, 'P97']];
  function lms(ind, sex, days) {
    var t = window.WHO_LMS && window.WHO_LMS[ind + '_' + (sex === 'Girl' ? 'f' : 'm')]; if (!t || days < 0 || days > 1856) return null;
    var D = t.days, i = 0; while (i < D.length - 2 && D[i + 1] < days) i++;
    var a = D[i], b = D[i + 1], f = b === a ? 0 : Math.min(1, Math.max(0, (days - a) / (b - a))), p = t.lms[i], q = t.lms[i + 1];
    return [p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1]), p[2] + f * (q[2] - p[2])];
  }
  function zOf(ind, sex, days, x) { var m = lms(ind, sex, days); if (!m || !(x > 0)) return null; var L = m[0], M = m[1], S2 = m[2]; return Math.abs(L) < 1e-6 ? Math.log(x / M) / S2 : (Math.pow(x / M, L) - 1) / (L * S2); }
  function valAt(ind, sex, days, z) { var m = lms(ind, sex, days); if (!m) return null; var L = m[0], M = m[1], S2 = m[2]; return Math.abs(L) < 1e-6 ? M * Math.exp(S2 * z) : M * Math.pow(1 + L * S2 * z, 1 / L); }
  function cdf(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  function pctText(z) { if (z == null || !isFinite(z)) return '—'; var p = cdf(z) * 100; return p < 0.1 ? '<0.1' : p > 99.9 ? '>99.9' : (p < 10 || p > 90 ? p.toFixed(1) : Math.round(p)); }
  function zCls(z) { if (z == null) return ''; var a = Math.abs(z); return a > 3 ? 'bad' : a > 2 ? 'warn' : 'ok'; }
  function zTag(z) { if (z == null || !isFinite(z)) return '<span class="muted">—</span>'; return '<span class="zb ' + zCls(z) + '">P' + pctText(z) + '</span> <span class="muted">(z ' + (z >= 0 ? '+' : '') + z.toFixed(2) + ')</span>'; }
  function growthRows(k, growth) {
    return growth.map(function (g) {
      var days = k.dob ? daysBetween(k.dob, g.measured_on) : null, cd = days == null ? null : correctedDays(k, days);
      var bmi = g.weight_kg && g.height_cm ? g.weight_kg / Math.pow(g.height_cm / 100, 2) : null;
      var r = { g: g, days: days, cdays: cd, bmi: bmi, z: {} };
      if (cd != null && k.sex) {
        r.z.wfa = g.weight_kg ? zOf('wfa', k.sex, cd, Number(g.weight_kg)) : null;
        r.z.lhfa = g.height_cm ? zOf('lhfa', k.sex, cd, Number(g.height_cm)) : null;
        r.z.hcfa = g.head_cm ? zOf('hcfa', k.sex, cd, Number(g.head_cm)) : null;
        r.z.bfa = bmi ? zOf('bfa', k.sex, cd, bmi) : null;
      }
      return r;
    });
  }
  function lastOf(rows, field) { for (var i = 0; i < rows.length; i++) { var v = field === 'bmi' ? rows[i].bmi : rows[i].g[field]; if (v != null && v !== '') return rows[i]; } return null; }

  /* growth chart: WHO percentile curves (P3, P15, P50, P85, P97) and the child's measurements */
  function growthChart(k, rows, ind) {
    var I = IND[ind];
    if (!k.dob || !k.sex) return '<div class="empty">' + ic('chart') + 'Add the birth date and sex in the profile to see the WHO growth charts.</div>';
    var ageNow = daysBetween(k.dob, new Date()), pts = rows.filter(function (r) { return r.cdays != null && r.cdays >= 0 && r.cdays <= 1856 && (ind === 'bfa' ? r.bmi : r.g[I.f]) != null; });
    var maxD = Math.max(ageNow, pts.reduce(function (m, r) { return Math.max(m, r.cdays); }, 0));
    var xMax = maxD <= 182 ? 213 : maxD <= 640 ? 731 : 1856;
    var W = 720, H = 360, pl = 44, pr = 40, pt = 14, pb = 34, iw = W - pl - pr, ih = H - pt - pb;
    var lo = Infinity, hi = -Infinity, step = Math.max(7, Math.round(xMax / 120)), curves = PCTS.map(function () { return []; });
    for (var d = 0; d <= xMax; d += step) PCTS.forEach(function (p, i) { var v = valAt(ind, k.sex, d, p[0]); curves[i].push([d, v]); lo = Math.min(lo, v); hi = Math.max(hi, v); });
    pts.forEach(function (r) { var v = ind === 'bfa' ? r.bmi : Number(r.g[I.f]); lo = Math.min(lo, v); hi = Math.max(hi, v); });
    var pad = (hi - lo) * 0.06; lo = Math.max(0, lo - pad); hi = hi + pad;
    var X = function (d) { return pl + d / xMax * iw; }, Y = function (v) { return pt + ih - (v - lo) / (hi - lo) * ih; };
    var g = '', yStep = niceStep((hi - lo) / 6);
    for (var y = Math.ceil(lo / yStep) * yStep; y <= hi; y += yStep) g += '<line class="gl" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(y).toFixed(1) + '" y2="' + Y(y).toFixed(1) + '"/><text class="ax" x="' + (pl - 6) + '" y="' + (Y(y) + 3).toFixed(1) + '" text-anchor="end">' + (+y.toFixed(1)) + '</text>';
    var mStep = xMax <= 213 ? 1 : xMax <= 731 ? 2 : 6;
    for (var mo = 0; mo * 30.4375 <= xMax + 1; mo += mStep) { var xx = X(mo * 30.4375); g += '<line class="gl" x1="' + xx.toFixed(1) + '" x2="' + xx.toFixed(1) + '" y1="' + pt + '" y2="' + (pt + ih) + '"/><text class="ax" x="' + xx.toFixed(1) + '" y="' + (H - 16) + '" text-anchor="middle">' + (mo < 24 || mo % 12 ? mo : (mo / 12) + 'y') + '</text>'; }
    g += '<text class="ax" x="' + (pl + iw / 2) + '" y="' + (H - 2) + '" text-anchor="middle">Age (months)' + (correctedDays(k, ageNow) !== ageNow ? ' — points use the age corrected for prematurity' : '') + '</text><text class="ax" x="10" y="' + (pt + ih / 2) + '" text-anchor="middle" transform="rotate(-90 10 ' + (pt + ih / 2) + ')">' + I.u + '</text>';
    var path = function (c) { return c.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(''); };
    var band = path(curves[1]) + curves[3].slice().reverse().map(function (p) { return 'L' + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join('') + 'Z';
    g += '<path class="band" d="' + band + '"/>';
    curves.forEach(function (c, i) { g += '<path class="pc' + (i === 2 ? ' p50' : '') + (i === 0 || i === 4 ? ' edge' : '') + '" d="' + path(c) + '"/>'; var e = c[c.length - 1]; g += '<text class="pl" x="' + (X(e[0]) + 4).toFixed(1) + '" y="' + (Y(e[1]) + 3).toFixed(1) + '">' + PCTS[i][1] + '</text>'; });
    var sorted = pts.slice().sort(function (a, b) { return a.cdays - b.cdays; });
    if (sorted.length > 1) g += '<path class="kidline" d="' + sorted.map(function (r, i) { return (i ? 'L' : 'M') + X(r.cdays).toFixed(1) + ',' + Y(ind === 'bfa' ? r.bmi : Number(r.g[I.f])).toFixed(1); }).join('') + '"/>';
    sorted.forEach(function (r) {
      var v = ind === 'bfa' ? r.bmi : Number(r.g[I.f]), z = r.z[ind];
      var tip = '<b>' + fmtDate(r.g.measured_on) + '</b><br>' + ageText(k.dob, r.g.measured_on) + '<br>' + IND[ind].t.split('-')[0] + ': <b>' + (+v.toFixed(2)) + ' ' + I.u + '</b><br>Percentile ' + pctText(z) + ' · z ' + (z == null ? '—' : (z >= 0 ? '+' : '') + z.toFixed(2));
      g += '<g class="hp" data-tip="' + attr(tip) + '"><circle cx="' + X(r.cdays).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="12" fill="transparent"/><circle class="pt' + (z != null && Math.abs(z) > 2 ? ' out' : '') + '" cx="' + X(r.cdays).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4.5"/></g>';
    });
    if (ageNow <= xMax) g += '<line x1="' + X(ageNow).toFixed(1) + '" x2="' + X(ageNow).toFixed(1) + '" y1="' + pt + '" y2="' + (pt + ih) + '" stroke="var(--acc)" stroke-dasharray="2 3" stroke-width="1"/>';
    tipInit();
    return '<svg class="gchart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + attr(I.t + ' chart for ' + k.first_name) + '">' + g + '</svg>' +
      '<div class="legend"><span><i class="k"></i>' + esc(k.first_name) + '</span><span><i class="m"></i>Median (P50)</span><span><i class="b"></i>P15–P85</span><span><i></i>P3 and P97 (dashed)</span><span>WHO Child Growth Standards</span></div>' +
      (pts.length ? '' : '<p class="muted" style="margin-top:6px">No measurement yet for this chart.</p>');
  }
  function niceStep(r) { var p = Math.pow(10, Math.floor(Math.log10(r))), n = r / p; return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p; }
  var TIP;
  function tipInit() {
    if (TIP) return; TIP = document.createElement('div'); TIP.className = 'gtip'; document.body.appendChild(TIP);
    document.addEventListener('mousemove', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
      if (!t) { TIP.style.display = 'none'; return; }
      TIP.innerHTML = t.getAttribute('data-tip'); TIP.style.display = 'block';
      TIP.style.left = Math.min(e.clientX + 14, window.innerWidth - TIP.offsetWidth - 8) + 'px'; TIP.style.top = Math.max(8, e.clientY - TIP.offsetHeight - 12) + 'px';
    });
  }

  /* ── feeding stages, milestones, suggested vaccines ── */
  var STAGES = [
    { m: 0, t: 'milk only', x: 'Breast milk or formula is all your baby needs before 6 months.' },
    { m: 6, t: 'first tastes', x: 'Smooth single-vegetable purées, one new food every 3 days to spot any reaction.' },
    { m: 7, t: 'thicker textures', x: 'Mashed textures and mixed vegetables, first soft finger foods to practise grabbing.' },
    { m: 9, t: 'soft lumps and finger food', x: 'Soft lumps and small soft pieces: great for chewing and the pincer grip.' },
    { m: 12, t: 'the family table', x: 'Small portions of family meals, three meals a day plus healthy snacks.' },
    { m: 18, t: 'self-feeding', x: 'Spoon and fork practice, varied colours and textures, eating together.' },
    { m: 24, t: 'big-kid meals', x: 'Bigger bites, lunchbox-friendly meals and energy snacks for busy days.' }
  ];
  function stageOf(dob) { var m = ageParts(dob).months, cur = STAGES[0], next = null; STAGES.forEach(function (s) { if (s.m <= m) cur = s; else if (!next) next = s; }); return { cur: cur, next: next }; }
  var MILESTONES = [
    [2, 'smile', 'Smiles at people', 'social'], [2, 'head_up', 'Holds head up on tummy', 'motor'], [2, 'coos', 'Makes cooing sounds', 'language'],
    [4, 'head_steady', 'Holds head steady without support', 'motor'], [4, 'hands_mouth', 'Brings hands to mouth', 'motor'], [4, 'laughs', 'Laughs out loud', 'social'],
    [6, 'rolls', 'Rolls from tummy to back', 'motor'], [6, 'reaches', 'Reaches for a toy', 'motor'], [6, 'babbles', 'Makes sounds back and forth', 'language'],
    [9, 'sits', 'Sits without support', 'motor'], [9, 'mamama', 'Babbles "mamama", "bababa"', 'language'], [9, 'object', 'Looks for hidden objects', 'cognitive'],
    [12, 'pulls_stand', 'Pulls up to stand', 'motor'], [12, 'cruises', 'Walks holding on to furniture', 'motor'], [12, 'waves', 'Waves bye-bye', 'social'], [12, 'pincer', 'Picks up food with thumb and finger', 'motor'], [12, 'mama', 'Says "mama" / "dada" meaningfully', 'language'],
    [15, 'steps', 'Takes a few steps alone', 'motor'], [15, 'words', 'Says one or two words besides mama / dada', 'language'], [15, 'points', 'Points to ask for something', 'social'],
    [18, 'walks', 'Walks without holding on', 'motor'], [18, 'spoon', 'Tries to use a spoon', 'motor'], [18, 'three_words', 'Says three or more words', 'language'],
    [24, 'kicks', 'Kicks a ball', 'motor'], [24, 'two_words', 'Says two words together ("more milk")', 'language'], [24, 'body_parts', 'Points to two body parts', 'cognitive'],
    [30, 'jumps', 'Jumps off the ground with both feet', 'motor'], [30, 'fifty_words', 'Says about 50 words', 'language'],
    [36, 'conversation', 'Talks in a short conversation', 'language'], [36, 'dresses', 'Puts on some clothes alone', 'motor'],
    [48, 'hops', 'Catches a large ball most of the time', 'motor'], [48, 'tells_story', 'Tells what happens in a story', 'language'],
    [60, 'counts', 'Counts to 10', 'cognitive'], [60, 'hops_one', 'Hops on one foot', 'motor']
  ];
  /* A suggested schedule the doctor adapts to their protocol (nothing is added without their choice). */
  var VAX = [
    [0, 'Hepatitis B (birth dose)'],
    [2, 'Hexavalent (DTaP-IPV-Hib-HepB) 1'], [2, 'Pneumococcal conjugate (PCV) 1'], [2, 'Rotavirus 1'],
    [4, 'Hexavalent (DTaP-IPV-Hib-HepB) 2'], [4, 'Pneumococcal conjugate (PCV) 2'], [4, 'Rotavirus 2'],
    [6, 'Hexavalent (DTaP-IPV-Hib-HepB) 3'], [6, 'Rotavirus 3 (if 3-dose vaccine)'], [6, 'Influenza (seasonal)'],
    [9, 'Measles (if local schedule)'], [12, 'MMR 1'], [12, 'Varicella 1'], [12, 'Pneumococcal conjugate (PCV) booster'], [12, 'Hepatitis A 1'],
    [15, 'Meningococcal'], [18, 'DTaP-IPV-Hib booster'], [18, 'MMR 2'], [18, 'Hepatitis A 2'], [48, 'DTaP-IPV booster'], [48, 'Varicella 2']
  ];

  /* ── state ── */
  var S = { user: null, me: null, kids: [], kid: null, tab: 'overview', view: 'home', origin: null, originLabel: '', gInd: 'wfa' };

  /* ════════ sign in / create account ════════ */
  function authView(tab, msg) {
    tab = tab || 'in';
    var h = '<div class="care-auth"><div class="care-card">' +
      '<span class="care-kicker' + (DR ? ' dr' : '') + '">' + (DR ? 'For doctors' : 'Family portal') + '</span>' +
      '<h2>' + (tab === 'up' ? (DR ? 'Join the Tiny Tummy doctor directory' : 'Create your family account') : tab === 'reset' ? 'Reset your password' : 'Welcome back') + '</h2>' +
      '<p class="care-muted" style="margin-bottom:14px">' + (tab === 'up' ? (DR ? 'Your patients\' growth charts, allergies, visits and vaccines in one professional record. Parents find you by name or near them. We check every doctor before they appear.' : 'Keep your children\'s details, growth, allergies and visits in one place and share them with your doctor in one tap.') : tab === 'reset' ? 'We\'ll email you a link to choose a new password.' : 'Sign in to continue.') + '</p>' +
      (tab !== 'reset' ? '<div class="care-tabs"><button class="' + (tab === 'in' ? 'on' : '') + '" onclick="ttCareAuth(\'in\')">Sign in</button><button class="' + (tab === 'up' ? 'on' : '') + '" onclick="ttCareAuth(\'up\')">Create account</button></div>' : '') +
      (msg ? '<p class="' + (msg.ok ? 'care-ok' : 'care-err') + '" style="margin-bottom:10px">' + esc(msg.t) + '</p>' : '') +
      (tab !== 'reset' ? '<button type="button" class="care-btn care-google" onclick="ttCareGoogle()"><svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.2 5.6c4.2-3.9 7.1-9.6 7.1-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.7 2.3-8.7 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg> ' + (tab === 'up' ? 'Sign up with Google' : 'Continue with Google') + '</button>' +
        '<div class="care-or"><span>or with your email</span></div>' : '') +
      '<form class="care-form" onsubmit="return ttCareSubmit(event,\'' + tab + '\')">' +
      (tab === 'up' ? '<label>Full name<input id="a-name" required autocomplete="name" placeholder="' + (DR ? 'Dr …' : 'Your name') + '"></label>' +
        (DR ? '' : '<div class="row"><label>Mobile (WhatsApp)<input id="a-phone" type="tel" autocomplete="tel" placeholder="+961 …"></label><label>Area<select id="a-area">' + areaOpts('') + '</select></label></div>') : '') +
      '<label>Email<input id="a-email" type="email" required autocomplete="email"></label>' +
      (tab !== 'reset' ? '<label>Password<input id="a-pass" type="password" required minlength="6" autocomplete="' + (tab === 'up' ? 'new-password' : 'current-password') + '">' + (tab === 'up' ? '<span class="hint">At least 6 characters.</span>' : '') + '</label>' : '') +
      '<button class="care-btn' + (DR ? ' t' : ' g') + '" type="submit">' + (tab === 'up' ? 'Create my account' : tab === 'reset' ? 'Send the link' : 'Sign in') + '</button></form>' +
      (tab === 'up' ? '<p class="care-muted" style="font-size:.8rem;margin-top:10px">By creating an account you agree to our <a href="terms.html">terms</a> and <a href="privacy.html">privacy policy</a>.</p>' : '') +
      (tab === 'in' ? '<p style="margin-top:12px"><button class="care-back" onclick="ttCareAuth(\'reset\')">Forgot your password?</button></p>' : tab === 'reset' ? '<p style="margin-top:12px"><button class="care-back" onclick="ttCareAuth(\'in\')">← Back to sign in</button></p>' : '') +
      '</div><p class="care-muted" style="text-align:center;margin-top:14px">' + (DR ? 'A parent? <a href="family.html">Go to the family portal</a>' : 'A doctor? <a href="doctor.html">Join the doctor directory</a>') + '</p></div>';
    APP.innerHTML = h; setWho();
  }
  window.ttCareAuth = function (t) { authView(t); };
  window.ttCareGoogle = function () {
    sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('?')[0].split('#')[0], queryParams: { prompt: 'select_account' } } })
      .then(function (r) { if (r.error) authView('in', { t: googleErr(r.error.message) }); });
  };
  function googleErr(m) { m = String(m || ''); if (/provider is not enabled|unsupported provider|validation_failed/i.test(m)) return 'Google sign-in is not switched on yet. Please use your email and password for now.'; return 'Google sign-in did not work: ' + m; }
  function urlAuthError() {
    var q = new URLSearchParams((location.hash || '').replace(/^#/, '') + '&' + (location.search || '').replace(/^\?/, ''));
    var d = q.get('error_description') || q.get('error'); if (!d) return '';
    history.replaceState(null, '', location.pathname);
    return /access_denied|cancel/i.test(d) ? 'Google sign-in was cancelled.' : googleErr(d.replace(/\+/g, ' '));
  }
  window.ttCareSubmit = function (e, tab) {
    e.preventDefault(); var btn = e.target.querySelector('button[type=submit]'); busy(btn, true);
    var email = val('a-email'), pass = (document.getElementById('a-pass') || {}).value || '', done = function () { busy(btn, false); };
    if (tab === 'reset') { sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('?')[0].split('#')[0] }).then(function (r) { done(); if (r.error) authView('reset', { t: errText(r.error) }); else authView('in', { ok: 1, t: 'If an account exists for ' + email + ', a reset link is on its way. Check your inbox.' }); }); return false; }
    if (tab === 'in') { sb.auth.signInWithPassword({ email: email, password: pass }).then(function (r) { done(); if (r.error) authView('in', { t: errText(r.error) }); else boot(); }); return false; }
    var meta = { tt_role: MODE, full_name: val('a-name'), phone: val('a-phone'), area: val('a-area') };
    sb.auth.signUp({ email: email, password: pass, options: { data: meta, emailRedirectTo: location.href.split('?')[0].split('#')[0] } }).then(function (r) {
      done(); if (r.error) return authView('up', { t: errText(r.error) }); if (r.data && r.data.session) return boot();
      authView('in', { ok: 1, t: 'Almost there: we sent a confirmation link to ' + email + '. Open it, then sign in here.' });
    });
    return false;
  };
  window.ttCareSignOut = function () { sb.auth.signOut().then(function () { S = { user: null, me: null, kids: [], tab: 'overview', view: 'home', gInd: 'wfa' }; document.body.classList.remove('th-girl', 'th-boy'); authView('in'); }); };
  function newPasswordView() { APP.innerHTML = '<div class="care-auth"><div class="care-card"><h2>Choose a new password</h2><form class="care-form" onsubmit="return ttCareNewPass(event)"><label>New password<input id="np" type="password" minlength="6" required autocomplete="new-password"></label><button class="care-btn g" type="submit">Save</button></form></div></div>'; }
  window.ttCareNewPass = function (e) { e.preventDefault(); sb.auth.updateUser({ password: document.getElementById('np').value }).then(function (r) { if (r.error) return toast(errText(r.error)); toast('Password changed'); boot(); }); return false; };
  window.ttChangePass = function () { dlg('<h2>Change password</h2><form class="care-form" onsubmit="return ttCareNewPass2(event)"><label>New password<input id="np2" type="password" minlength="6" required autocomplete="new-password"></label><div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>'); };
  window.ttCareNewPass2 = function (e) { e.preventDefault(); sb.auth.updateUser({ password: document.getElementById('np2').value }).then(function (r) { if (r.error) return toast(errText(r.error)); closeDlg(); toast('Password changed'); }); return false; };
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') newPasswordView(); });

  function setWho() {
    var w = document.getElementById('care-who'); if (!w) return;
    if (!S.user) { w.innerHTML = ''; return; }
    var name = (S.me && S.me.full_name) || S.user.email;
    w.innerHTML = '<span class="nm">' + esc(name) + '</span>' + (S.me ? '<button onclick="' + (DR ? 'ttDrProfile()' : 'ttMyDetails()') + '" title="' + (DR ? 'Profile' : 'My details') + '">' + ic('user') + '<span class="lbl"> ' + (DR ? 'Profile' : 'My details') + '</span></button>' : '') + '<button onclick="ttCareSignOut()" title="Sign out">' + ic('logout') + '<span class="lbl"> Sign out</span></button>';
  }

  /* ════════ boot ════════ */
  async function boot() {
    APP.innerHTML = '<div class="care-card"><p class="care-muted">Loading…</p></div>';
    var s = await sb.auth.getSession(), sess = s.data && s.data.session;
    if (!sess) { var ge = urlAuthError(); return authView('in', ge ? { t: ge } : null); }
    S.user = sess.user; setWho();
    return DR ? bootDoctor() : bootFamily();
  }

  /* ════════ record of one child (parent and doctor) ════════ */
  async function loadRecord(id) {
    var q = function (t, o, asc) { return sb.from(t).select('*').eq('kid_id', id).order(o, { ascending: !!asc }); };
    var r = await Promise.all([q('tt_kid_notes', 'created_at'), q('tt_kid_growth', 'measured_on'), q('tt_kid_vaccines', 'due_on', true), q('tt_kid_conditions', 'created_at'),
      q('tt_kid_visits', 'scheduled_at'), q('tt_kid_milestones', 'achieved_on'), q('tt_kid_allergy_log', 'created_at')]);
    var R = { notes: r[0].data || [], growth: r[1].data || [], vaccines: r[2].data || [], conditions: r[3].data || [], visits: r[4].data || [], milestones: r[5].data || [], allergyLog: r[6].data || [] };
    var ph = await sb.from('tt_kid_photos').select('*').eq('kid_id', id).order('taken_on', { ascending: false }); R.photos = ph.data || [];
    if (DR) { var vr = await sb.from('tt_kid_voice').select('*').eq('kid_id', id).order('created_at', { ascending: false }); R.voices = vr.data || []; } else R.voices = [];
    R.growth.sort(function (a, b) { return a.measured_on < b.measured_on ? 1 : a.measured_on > b.measured_on ? -1 : (a.created_at < b.created_at ? 1 : -1); });
    return R;
  }
  function nameOf(uid, role) {
    if (S.user && uid === S.user.id) return 'You';
    var d = (S.myDoctors || []).concat(S.directory || []).filter(function (x) { return x.user_id === uid; })[0];
    if (d) return d.full_name;
    if (S.parentsById && S.parentsById[uid]) return S.parentsById[uid].full_name || 'Parent';
    return role === 'doctor' ? 'Doctor' : role === 'parent' ? 'Parent' : (DR ? 'Parent' : 'Doctor');
  }
  function vacStatus(v) { if (v.given_on) return 'given'; if (!v.due_on) return 'plan'; var d = daysBetween(today(), v.due_on); return d < 0 ? 'over' : d <= 14 ? 'soon' : 'plan'; }
  function nextVisit(R) { var now = Date.now(); return R.visits.filter(function (v) { return v.status === 'scheduled' && new Date(v.scheduled_at).getTime() >= now - 3600e3; }).sort(function (a, b) { return a.scheduled_at < b.scheduled_at ? -1 : 1; })[0]; }
  function lastVisit(R) { return R.visits.filter(function (v) { return v.status === 'done'; }).sort(function (a, b) { return a.scheduled_at < b.scheduled_at ? 1 : -1; })[0]; }
  function activeConds(R, kinds) { return R.conditions.filter(function (c) { return c.status === 'active' && (!kinds || kinds.indexOf(c.kind) >= 0); }); }

  function heroHtml(k, R, acts) {
    var cls = sexClass(k), bd = k.dob ? (function () { var nb = new Date(k.dob + 'T00:00:00'), n = new Date(); nb.setFullYear(n.getFullYear()); if (dOnly(nb) < dOnly(n)) nb.setFullYear(n.getFullYear() + 1); return daysBetween(n, nb); })() : null;
    var al = activeConds(R, ['allergy', 'intolerance']), corr = k.dob && correctedDays(k, daysBetween(k.dob, new Date())) !== daysBetween(k.dob, new Date());
    return '<div class="hero">' + (DR ? avatar(k, '') : '<button type="button" class="av-edit" title="Change ' + attr(k.first_name) + '\'s photo" onclick="ttPickPhoto(1)">' + avatar(k, '') + '<span class="av-cam">' + ic('camera') + '</span></button>') + '<div style="min-width:0"><h1>' + esc(kidName(k)) + '</h1>' +
      '<div class="age">' + (k.dob ? esc(ageText(k.dob)) : 'Add a birth date') + (corr ? ' <span class="chip plum">corrected ' + esc(ageText(addDays(k.dob, (40 - k.gestation_weeks) * 7))) + '</span>' : '') + '</div>' +
      '<div class="meta">' + (k.dob ? '<span>' + ic('cal') + ' Born ' + esc(fmtDate(k.dob)) + '</span>' : '') + (bd != null ? '<span>' + ic('star') + ' Birthday in ' + bd + ' day' + (bd === 1 ? '' : 's') + '</span>' : '') +
      (k.sex ? '<span>' + ic('child') + ' ' + esc(k.sex) + '</span>' : '') + (k.blood_type ? '<span>' + ic('heart') + ' ' + esc(k.blood_type) + '</span>' : '') +
      (k.gestation_weeks ? '<span>' + ic('clock') + ' ' + esc(k.gestation_weeks) + ' weeks at birth</span>' : '') + (k.birth_weight_kg ? '<span>' + ic('scale') + ' ' + esc(k.birth_weight_kg) + ' kg at birth</span>' : '') + '</div>' +
      (al.length ? '<div class="chips">' + al.map(function (c) { return '<span class="chip ' + (c.severity === 'severe' ? 'sev' : 'bad') + '">' + ic('alert') + ' ' + esc(c.name) + (c.severity ? ' · ' + esc(c.severity) : '') + '</span>'; }).join('') + '</div>' : '') +
      '</div><div class="acts">' + acts + '</div></div>';
  }
  function kpiHtml(k, R) {
    var rows = growthRows(k, R.growth), w = lastOf(rows, 'weight_kg'), h = lastOf(rows, 'height_cm'), nv = nextVisit(R);
    var due = R.vaccines.filter(function (v) { var s = vacStatus(v); return s === 'over' || s === 'soon'; }), over = R.vaccines.filter(function (v) { return vacStatus(v) === 'over'; });
    var kp = function (icon, v, l, sub, c, tab) { return '<div class="kpi click" style="--sc:' + c + '" onclick="ttTab(\'' + tab + '\')"><span class="oi">' + ic(icon) + '</span><div><b>' + v + '</b><small>' + l + '</small>' + (sub ? '<em>' + sub + '</em>' : '') + '</div></div>'; };
    return '<div class="kpis">' +
      kp('scale', w ? esc(w.g.weight_kg) + ' kg' : '—', 'Latest weight', w ? 'P' + pctText(w.z.wfa) + ' · ' + fmtDate(w.g.measured_on) : 'Add a measurement', 'var(--acc)', 'growth') +
      kp('ruler', h ? esc(h.g.height_cm) + ' cm' : '—', 'Latest height', h ? 'P' + pctText(h.z.lhfa) + ' · ' + fmtDate(h.g.measured_on) : '', '#2f6fb0', 'growth') +
      kp('cal', nv ? esc(new Date(nv.scheduled_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) : '—', 'Next visit', nv ? esc(fmtTime(nv.scheduled_at) + ' · ' + nv.kind) : 'None scheduled', '#7a4aa8', 'visits') +
      kp('syringe', due.length, 'Vaccines due', over.length ? over.length + ' overdue' : 'next 14 days', over.length ? '#b23a48' : '#c98a1b', DR ? 'vaccines' : 'health') +
      kp('alert', activeConds(R, ['allergy', 'intolerance']).length, 'Allergies', activeConds(R, ['condition', 'medication']).length + ' conditions / meds', '#b23a48', DR ? 'conditions' : 'health') + '</div>';
  }
  function bannersHtml(k, R) {
    var h = '', nv = nextVisit(R), sev = activeConds(R, ['allergy']).filter(function (c) { return c.severity === 'severe'; });
    if (DR && sev.length) h += '<div class="banner alert"><span class="bi">' + ic('alert') + '</span><div><b>Severe allergy: ' + esc(sev.map(function (c) { return c.name; }).join(', ')) + '</b><p>' + esc(sev.map(function (c) { return c.reaction; }).filter(Boolean).join(' · ') || 'Check before prescribing or advising foods.') + '</p></div></div>';
    if (nv) {
      var dname = DR ? 'you' : nameOf(nv.doctor_id, 'doctor');
      h += '<div class="banner drv"><span class="bi">' + ic('cal') + '</span><div><b>Next visit: ' + esc(fmtDT(nv.scheduled_at)) + '</b><p>' + esc(nv.kind + (nv.reason ? ' — ' + nv.reason : '') + ' · with ' + dname) + '</p></div><button class="btn o s" onclick="ttIcs(\'' + nv.id + '\')">' + ic('calplus') + ' Add to calendar</button></div>';
    }
    R.vaccines.forEach(function (v) { var s = vacStatus(v); if (s === 'over' || s === 'soon') { var d = daysBetween(today(), v.due_on); h += '<div class="banner rem"><span class="bi">' + ic('syringe') + '</span><div><b>' + (s === 'over' ? 'Overdue: ' : 'Coming up: ') + esc(v.name) + '</b><p>' + (d < 0 ? (-d) + ' days overdue' : d === 0 ? 'Today' : 'In ' + d + ' days') + ' · due ' + esc(fmtDate(v.due_on)) + '</p></div></div>'; } });
    return h;
  }

  /* ── tabs (shared by both roles) ── */
  function tabsHtml(list) { return '<div class="tabs" role="tablist">' + list.map(function (t) { return '<button class="' + (S.tab === t[0] ? 'on' : '') + '" onclick="ttTab(\'' + t[0] + '\')">' + ic(t[1]) + ' ' + t[2] + (t[3] != null ? ' <span class="n">' + t[3] + '</span>' : '') + '</button>'; }).join('') + '</div>'; }
  window.ttTab = function (t) { S.tab = t; renderRecord(); };
  window.ttGInd = function (i) { S.gInd = i; renderRecord(); };

  function tabOverview(k, R) {
    var st = k.dob ? stageOf(k.dob) : null, rows = growthRows(k, R.growth);
    var notes = R.notes.slice(0, 3), lv = lastVisit(R);
    return kpiHtml(k, R) + '<div class="g2"><div>' +
      (st ? '<div class="panel"><div class="ph"><h3>' + ic('sprout') + ' ' + esc(k.first_name) + '\'s stage: ' + esc(st.cur.t) + '</h3></div><div class="stage"><p>' + esc(st.cur.x) + '</p>' + (st.next ? '<div class="next">' + ic('flag') + ' Next: ' + esc(st.next.t) + ' at ' + st.next.m + ' months — in ' + Math.max(0, daysBetween(new Date(), addMonths(k.dob, st.next.m))) + ' days</div>' : '') + '</div></div>' : '') +
      '<div class="panel"><div class="ph"><h3>' + ic('chart') + ' Weight-for-age</h3><button class="btn o s" onclick="ttTab(\'growth\')">All charts</button></div>' + growthChart(k, rows, 'wfa') + '</div></div><div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('steth') + ' Latest from the doctor</h3><button class="btn o s" onclick="ttTab(\'' + (DR ? 'notes' : 'visits') + '\')">All notes</button></div>' +
      (lv ? '<div class="note"><div class="nh"><span>Visit · ' + esc(lv.kind) + '</span><span>' + esc(fmtDate(lv.scheduled_at)) + '</span></div><p>' + esc([lv.diagnosis && 'Diagnosis: ' + lv.diagnosis, lv.plan && 'Plan: ' + lv.plan].filter(Boolean).join('\n') || lv.reason || '') + '</p></div>' : '') +
      (notes.length ? notes.map(noteHtml).join('') : (lv ? '' : '<div class="empty">' + ic('steth') + (DR ? 'No note yet.' : 'No notes yet. Share ' + esc(k.first_name) + '\'s record with your doctor to receive notes here.') + '</div>')) + '</div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('shield') + ' Allergies & conditions</h3><button class="btn o s" onclick="ttTab(\'' + (DR ? 'conditions' : 'health') + '\')">Open</button></div>' + condList(activeConds(R), true) + '</div></div></div>';
  }
  function noteHtml(n) {
    return '<div class="note"><div class="nh"><span>' + esc(nameOf(n.author_id, n.author_role)) + '</span><span>' + esc(fmtDate(n.created_at)) + (n.author_id === S.user.id ? ' · <button class="care-back" style="margin:0;font-size:.74rem" onclick="ttDelNote(\'' + n.id + '\')">delete</button>' : '') + '</span></div><p>' + esc(n.body) + '</p></div>';
  }
  function tabGrowth(k, R) {
    var rows = growthRows(k, R.growth), ind = S.gInd;
    var seg = '<div class="seg">' + Object.keys(IND).map(function (i) { return '<button class="' + (i === ind ? 'on' : '') + '" onclick="ttGInd(\'' + i + '\')">' + IND[i].t.split('-for')[0].replace('Length / height', 'Height').replace('Head circumference', 'Head') + '</button>'; }).join('') + '</div>';
    var tbl = rows.length ? '<div class="tscroll"><table class="t gt"><thead><tr><th>Date</th><th>Age</th><th class="num">Weight</th><th>Weight %ile</th><th class="num">Height</th><th>Height %ile</th><th class="num">Head</th><th>Head %ile</th><th class="num">BMI</th><th>BMI %ile</th><th>By</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
      var g = r.g;
      return '<tr><td>' + esc(fmtDate(g.measured_on)) + '</td><td>' + esc(k.dob ? ageShortAt(k.dob, g.measured_on) : '') + '</td><td class="num">' + (g.weight_kg != null ? esc(g.weight_kg) + ' kg' : '—') + '</td><td>' + (g.weight_kg != null ? zTag(r.z.wfa) : '') + '</td>' +
        '<td class="num">' + (g.height_cm != null ? esc(g.height_cm) + ' cm' : '—') + '</td><td>' + (g.height_cm != null ? zTag(r.z.lhfa) : '') + '</td><td class="num">' + (g.head_cm != null ? esc(g.head_cm) + ' cm' : '—') + '</td><td>' + (g.head_cm != null ? zTag(r.z.hcfa) : '') + '</td>' +
        '<td class="num">' + (r.bmi ? r.bmi.toFixed(1) : '—') + '</td><td>' + (r.bmi ? zTag(r.z.bfa) : '') + '</td><td class="muted">' + esc(g.author_role === 'doctor' ? nameOf(g.author_id, 'doctor') : 'Parent') + '</td>' +
        '<td>' + (g.author_id === S.user.id || !DR ? '<button class="ib" title="Delete" onclick="ttDelGrowth(\'' + g.id + '\')">' + ic('trash') + '</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="empty">' + ic('scale') + 'No measurement yet.</div>';
    var vel = velocityHtml(k, rows);
    return '<div class="g3"><div class="panel"><div class="ph"><h3>' + ic('chart') + ' ' + esc(IND[ind].t) + '</h3>' + seg + '</div>' + growthChart(k, rows, ind) + '</div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('flag') + ' Growth summary</h3><button class="btn p s" onclick="ttAddGrowth()">' + ic('plus') + ' Measure</button></div>' + vel + '</div></div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('list') + ' Measurements</h3><button class="btn p s" onclick="ttAddGrowth()">' + ic('plus') + ' New measurement</button></div>' + tbl + '</div>';
  }
  function ageShortAt(dob, at) { var a = ageParts(dob, at); if (a.total < 31) return a.total + ' d'; if (a.months < 24) return a.months + ' mo ' + a.days + ' d'; var y = Math.floor(a.months / 12); return y + ' y ' + (a.months % 12) + ' m'; }
  function velocityHtml(k, rows) {
    var w = rows.filter(function (r) { return r.g.weight_kg != null && r.days != null; }), out = '';
    var line = function (l, v) { return '<dt>' + l + '</dt><dd>' + v + '</dd>'; };
    if (w.length >= 2) {
      var a = w[0], b = w[1], dd = a.days - b.days;
      if (dd > 0) out += line('Weight gain', ((a.g.weight_kg - b.g.weight_kg) * 1000 / dd).toFixed(0) + ' g/day <span class="muted">over ' + dd + ' days</span>');
      if (a.z.wfa != null && b.z.wfa != null) { var dz = a.z.wfa - b.z.wfa; out += line('Weight z change', '<span class="zb ' + (Math.abs(dz) >= 0.67 ? 'warn' : 'ok') + '">' + (dz >= 0 ? '+' : '') + dz.toFixed(2) + '</span>' + (Math.abs(dz) >= 0.67 ? ' <span class="muted">crossed a centile band</span>' : '')); }
    }
    var h = rows.filter(function (r) { return r.g.height_cm != null && r.days != null; });
    if (h.length >= 2 && h[0].days - h[1].days > 0) out += line('Height gain', ((h[0].g.height_cm - h[1].g.height_cm) / ((h[0].days - h[1].days) / 30.4375)).toFixed(1) + ' cm/month');
    var lw = lastOf(rows, 'weight_kg'), lh = lastOf(rows, 'height_cm'), lc = lastOf(rows, 'head_cm'), lb = lastOf(rows, 'bmi');
    if (lw) out += line('Weight-for-age', zTag(lw.z.wfa)); if (lh) out += line('Height-for-age', zTag(lh.z.lhfa)); if (lc) out += line('Head-for-age', zTag(lc.z.hcfa)); if (lb) out += line('BMI-for-age', zTag(lb.z.bfa));
    if (k.birth_weight_kg && lw && lw.days != null) out += line('Since birth', '+' + (lw.g.weight_kg - k.birth_weight_kg).toFixed(2) + ' kg (×' + (lw.g.weight_kg / k.birth_weight_kg).toFixed(1) + ')');
    if (k.gestation_weeks && k.gestation_weeks < 37) out += line('Prematurity', 'Born at ' + k.gestation_weeks + ' weeks: percentiles use the corrected age until 24 months');
    return out ? '<dl class="kv">' + out + '</dl><p class="muted" style="margin-top:10px">Bands: P3–P97 normal range; z beyond ±2 is flagged, beyond ±3 in red. WHO Child Growth Standards, 0–5 years.</p>' : '<div class="empty">' + ic('chart') + 'Two measurements or more show the growth velocity here.</div>';
  }
  function condList(list, compact) {
    if (!list.length) return '<div class="empty">' + ic('shield') + 'Nothing recorded.</div>';
    var order = { allergy: 0, intolerance: 1, condition: 2, medication: 3 };
    return list.slice().sort(function (a, b) { return (a.status === b.status ? 0 : a.status === 'active' ? -1 : 1) || order[a.kind] - order[b.kind] || a.name.localeCompare(b.name); }).map(function (c) {
      return '<div class="cond ' + c.kind + (c.status === 'resolved' ? ' resolved' : '') + '"><span class="ci">' + ic(KIND_ICON[c.kind]) + '</span><div><b>' + esc(c.name) + '</b> ' +
        (c.severity ? '<span class="chip ' + (c.severity === 'severe' ? 'sev' : c.severity === 'moderate' ? 'warn' : 'grey') + '">' + esc(c.severity) + '</span> ' : '') + '<span class="chip grey">' + KIND_LABEL[c.kind] + '</span>' + (c.status === 'resolved' ? ' <span class="chip ok">resolved</span>' : '') +
        '<small>' + esc([c.reaction, c.detail, c.since ? 'since ' + fmtDate(c.since) : '', 'added by ' + nameOf(c.author_id, c.author_role) + ' · ' + fmtDate(c.created_at)].filter(Boolean).join(' · ')) + '</small></div>' +
        (compact ? '' : '<div class="ca"><button class="ib" title="Edit" onclick="ttCond(\'' + c.kind + '\',\'' + c.id + '\')">' + ic('edit') + '</button>' +
          (c.status === 'active' ? '<button class="ib" title="Mark resolved" onclick="ttCondStatus(\'' + c.id + '\',\'resolved\')">' + ic('check') + '</button>' : '<button class="ib" title="Make active again" onclick="ttCondStatus(\'' + c.id + '\',\'active\')">' + ic('plus') + '</button>') +
          (c.author_id === S.user.id || !DR ? '<button class="ib" title="Delete" onclick="ttCondDel(\'' + c.id + '\')">' + ic('trash') + '</button>' : '') + '</div>') + '</div>';
    }).join('');
  }
  function tabConditions(k, R) {
    var blk = function (kind, title, icon) {
      var l = R.conditions.filter(function (c) { return c.kind === kind; });
      return '<div class="panel"><div class="ph"><h3>' + ic(icon) + ' ' + title + ' <span class="chip grey">' + l.filter(function (c) { return c.status === 'active'; }).length + '</span></h3><button class="btn p s" onclick="ttCond(\'' + kind + '\')">' + ic('plus') + ' Add</button></div>' + condList(l) + '</div>';
    };
    var log = R.allergyLog.slice(0, 8);
    return '<div class="g2">' + blk('allergy', 'Allergies', 'alert') + blk('intolerance', 'Intolerances', 'bowl') + '</div><div class="g2">' + blk('condition', 'Conditions', 'heart') + blk('medication', 'Medications', 'pill') + '</div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('clock') + ' Allergy list history</h3><span class="muted">The Tiny Tummy kitchen applies the active allergies and intolerances to every meal.</span></div>' +
      (log.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Date</th><th>Allergy list</th><th>By</th></tr></thead><tbody>' + log.map(function (l) { return '<tr><td>' + esc(fmtDate(l.created_at)) + '</td><td>' + esc((l.after || []).join(', ') || 'none') + '</td><td>' + esc(nameOf(l.author_id, l.author_role)) + ' <span class="muted">(' + esc(l.author_role || '') + ')</span></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">No change yet.</div>') + '</div>';
  }
  function tabVaccines(k, R) {
    var list = R.vaccines.slice().sort(function (a, b) { var o = { over: 0, soon: 1, plan: 2, given: 3 }; return o[vacStatus(a)] - o[vacStatus(b)] || String(a.due_on || a.given_on).localeCompare(String(b.due_on || b.given_on)); });
    var given = R.vaccines.filter(function (v) { return v.given_on; }).length;
    return '<div class="panel"><div class="ph"><h3>' + ic('syringe') + ' Vaccines <span class="chip ok">' + given + ' given</span> <span class="chip grey">' + (R.vaccines.length - given) + ' planned</span></h3><div class="care-acts">' +
      (DR && k.dob ? '<button class="btn o s" onclick="ttVaxPlan()">' + ic('list') + ' Suggested schedule</button>' : '') + '<button class="btn p s" onclick="ttAddVaccine()">' + ic('plus') + ' Add</button></div></div>' +
      (list.length ? list.map(function (v) {
        var s = vacStatus(v), d = v.due_on ? daysBetween(today(), v.due_on) : null;
        return '<div class="vac ' + s + '"><span class="vi">' + ic(s === 'given' ? 'check' : s === 'over' ? 'alert' : 'syringe') + '</span><div><b>' + esc(v.name) + '</b><small>' +
          (s === 'given' ? 'Given ' + esc(fmtDate(v.given_on)) : (v.due_on ? 'Due ' + esc(fmtDate(v.due_on)) + (d < 0 ? ' · ' + (-d) + ' days overdue' : d <= 14 ? ' · in ' + d + ' days' : '') : 'No date')) +
          (v.note ? ' · ' + esc(v.note) : '') + ' · ' + esc(nameOf(v.author_id, v.author_role)) + '</small></div>' +
          (s !== 'given' ? '<button class="btn g s" onclick="ttVacGiven(\'' + v.id + '\')">' + ic('check') + ' Given</button>' : '') +
          (v.author_id === S.user.id || !DR ? '<button class="ib" title="Delete" onclick="ttVacDel(\'' + v.id + '\')">' + ic('trash') + '</button>' : '') + '</div>';
      }).join('') : '<div class="empty">' + ic('syringe') + (DR ? 'No vaccine recorded. Use the suggested schedule to plan them from the birth date.' : 'No vaccine recorded yet. Your doctor can plan them here.') + '</div>') + '</div>';
  }
  function visitHtml(v, k) {
    var vt = v.vitals || {}, vit = [vt.weight_kg && vt.weight_kg + ' kg', vt.height_cm && vt.height_cm + ' cm', vt.head_cm && 'head ' + vt.head_cm + ' cm', vt.temp_c && vt.temp_c + ' °C', vt.hr && 'HR ' + vt.hr, vt.rr && 'RR ' + vt.rr, vt.spo2 && 'SpO₂ ' + vt.spo2 + '%'].filter(Boolean).join(' · ');
    var mine = DR && v.doctor_id === S.user.id, d = new Date(v.scheduled_at);
    var st = { scheduled: '<span class="chip info">scheduled</span>', done: '<span class="chip ok">done</span>', cancelled: '<span class="chip grey">cancelled</span>', missed: '<span class="chip bad">missed</span>' }[v.status];
    var rows = [['Reason', v.reason], ['Complaint', v.complaint], ['Vitals', vit], ['Examination', v.findings], ['Diagnosis', v.diagnosis], ['Plan / advice', v.plan]].filter(function (r) { return r[1]; });
    return '<div class="visit ' + v.status + '"><div class="vh"><div style="display:flex;gap:12px;align-items:center"><div class="when"><small>' + d.toLocaleDateString('en-GB', { month: 'short' }) + '</small><b>' + d.getDate() + '</b><small>' + fmtTime(v.scheduled_at) + '</small></div><div><b>' + esc(v.kind) + '</b> ' + st +
      '<div class="muted">' + esc(fmtDT(v.scheduled_at)) + ' · ' + esc(v.duration_min) + ' min · ' + esc(DR ? (k ? kidName(k) : '') : 'with ' + nameOf(v.doctor_id, 'doctor')) + '</div></div></div>' +
      '<div class="care-acts">' + (v.status === 'scheduled' ? '<button class="btn o s" onclick="ttIcs(\'' + v.id + '\')">' + ic('calplus') + ' Calendar</button>' : '') +
      (mine ? (v.status === 'scheduled' ? '<button class="btn g s" onclick="ttVisit(\'' + v.id + '\',1)">' + ic('steth') + ' Record visit</button>' : '<button class="btn o s" onclick="ttVisit(\'' + v.id + '\',1)">' + ic('edit') + ' Edit</button>') +
        (v.status === 'scheduled' ? '<button class="btn o s" onclick="ttVisit(\'' + v.id + '\')">Reschedule</button><button class="ib" title="Cancel" onclick="ttVisitStatus(\'' + v.id + '\',\'cancelled\')">' + ic('x') + '</button>' : '') : '') + '</div></div>' +
      (rows.length ? '<dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' : '') +
      (DR ? ((S.rec && S.rec.voices) || []).filter(function (n) { return n.visit_id === v.id; }).map(function (n) { return '<div class="vn"><button type="button" class="btn o s" onclick="ttVoicePlay(\'' + js(n.path) + '\',this)">' + ic('mic') + ' Play ' + n.duration_s + ' s</button><div><small>' + esc(n.transcript || 'No transcript') + '</small></div></div>'; }).join('') : '') + '</div>';
  }
  function tabVisits(k, R) {
    var up = R.visits.filter(function (v) { return v.status === 'scheduled'; }).sort(function (a, b) { return a.scheduled_at < b.scheduled_at ? -1 : 1; }), past = R.visits.filter(function (v) { return v.status !== 'scheduled'; });
    var drs = DR ? [] : (S.shares || []).filter(function (s) { return s.kid_id === k.id && s.status === 'active'; });
    var req = !DR && drs.length ? '<div class="care-acts">' + drs.map(function (s) { var d = (S.myDoctors || []).filter(function (x) { return x.user_id === s.doctor_id; })[0]; return d ? '<a class="btn w s" target="_blank" rel="noopener" href="https://wa.me/' + digits(d.whatsapp || d.phone) + '?text=' + encodeURIComponent('Hello ' + d.full_name + ', I would like to book a visit for ' + k.first_name + ' (Tiny Tummy).') + '">' + ic('wa') + ' Ask ' + esc(d.full_name) + ' for a visit</a>' : ''; }).join('') + '</div>' : '';
    return '<div class="panel"><div class="ph"><h3>' + ic('cal') + ' Upcoming visits</h3>' + (DR ? '<div class="care-acts"><button class="btn o s" onclick="ttVisit(null,1)">' + ic('steth') + ' Record a visit now</button><button class="btn p s" onclick="ttVisit()">' + ic('calplus') + ' Schedule a visit</button></div>' : req) + '</div>' +
      (up.length ? up.map(function (v) { return visitHtml(v, k); }).join('') : '<div class="empty">' + ic('cal') + (DR ? 'No visit scheduled.' : 'No visit scheduled. Your doctor schedules visits here.') + '</div>') + '</div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('steth') + ' Visit history</h3></div>' + (past.length ? past.map(function (v) { return visitHtml(v, k); }).join('') : '<div class="empty">No past visit yet.</div>') + '</div>' +
      (DR ? '' : '<div class="panel"><div class="ph"><h3>' + ic('note') + ' Doctor\'s notes</h3></div>' + (R.notes.length ? R.notes.map(noteHtml).join('') : '<div class="empty">' + ic('note') + 'No notes yet.</div>') + '</div>');
  }
  function tabNotes(k, R) {
    return '<div class="panel"><div class="ph"><h3>' + ic('note') + ' Notes for the family</h3><button class="btn p s" onclick="ttAddNote()">' + ic('plus') + ' Add a note</button></div><p class="muted" style="margin:-4px 0 10px">The family reads these notes on ' + esc(k.first_name) + '\'s profile.</p>' +
      (R.notes.length ? R.notes.map(noteHtml).join('') : '<div class="empty">' + ic('note') + 'No note yet.</div>') + '</div>';
  }
  function tabMilestones(k, R) {
    if (!k.dob) return '<div class="panel"><div class="empty">' + ic('flag') + 'Add the birth date to follow the milestones.</div></div>';
    var got = {}; R.milestones.forEach(function (m) { got[m.key] = m; });
    var mAge = ageParts(k.dob).months, groups = {}, done = 0, lateN = 0;
    MILESTONES.forEach(function (m) { (groups[m[0]] = groups[m[0]] || []).push(m); if (got[m[1]]) done++; else if (mAge >= m[0] + 2) lateN++; });
    var h = '<div class="panel"><div class="ph"><h3>' + ic('flag') + ' Development milestones <span class="chip ok">' + done + ' / ' + MILESTONES.length + '</span>' + (lateN ? ' <span class="chip warn">' + lateN + ' to check</span>' : '') + '</h3><span class="muted">Most children reach these by the age shown. Tick with the date it happened.</span></div>';
    Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).forEach(function (age) {
      if (age > mAge + 6 && age > 6) return;
      h += '<div class="msgroup">' + (age < 24 ? age + ' months' : (age / 12) + ' years') + '</div>' + groups[age].map(function (m) {
        var g = got[m[1]], late = !g && mAge >= age + 2;
        return '<div class="ms' + (late ? ' late' : '') + '"><input type="checkbox" ' + (g ? 'checked ' : '') + 'onchange="ttMs(\'' + m[1] + '\',this.checked)" aria-label="' + attr(m[2]) + '"><div><b>' + esc(m[2]) + '</b><small>' + esc(m[3]) + (g ? ' · reached ' + esc(fmtDate(g.achieved_on)) + ' · ' + esc(nameOf(g.author_id, g.author_role)) : late ? ' · not ticked yet — worth checking' + (DR ? '' : ' with your doctor') : '') + '</small></div></div>';
      }).join('');
    });
    return h + '<p class="muted" style="margin-top:12px">Based on the CDC "Learn the Signs. Act Early." checklists (2022). Every child develops at their own pace; a missing milestone is a reason to talk with the doctor, not a diagnosis.</p></div>';
  }
  function tabProfile(k, R) {
    var p = DR ? (S.parentsById[k.parent_id] || {}) : S.me;
    return '<div class="g2"><div class="panel"><div class="ph"><h3>' + ic('child') + ' ' + esc(k.first_name) + '\'s details</h3>' + (DR ? '<button class="btn o s" onclick="ttBirth()">' + ic('edit') + ' Birth details</button>' : '<button class="btn o s" onclick="ttKidForm(\'' + k.id + '\')">' + ic('edit') + ' Edit</button>') + '</div>' +
      '<dl class="kv"><dt>Name</dt><dd>' + esc(kidName(k)) + '</dd><dt>Birth date</dt><dd>' + esc(k.dob ? fmtDate(k.dob) + ' (' + ageText(k.dob) + ')' : '—') + '</dd><dt>Sex</dt><dd>' + esc(k.sex || '—') + '</dd>' +
      '<dt>Gestation</dt><dd>' + (k.gestation_weeks ? esc(k.gestation_weeks) + ' weeks' + (k.gestation_weeks < 37 ? ' <span class="chip plum">preterm</span>' : '') : '—') + '</dd><dt>Birth weight</dt><dd>' + (k.birth_weight_kg ? esc(k.birth_weight_kg) + ' kg' : '—') + '</dd><dt>Birth length</dt><dd>' + (k.birth_length_cm ? esc(k.birth_length_cm) + ' cm' : '—') + '</dd>' +
      '<dt>Blood type</dt><dd>' + esc(k.blood_type || '—') + '</dd>' + (k.conditions ? '<dt>Parent\'s health notes</dt><dd>' + esc(k.conditions) + '</dd>' : '') + (k.notes ? '<dt>Notes</dt><dd>' + esc(k.notes) + '</dd>' : '') + '</dl></div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('user') + ' Parent</h3></div><dl class="kv"><dt>Name</dt><dd>' + esc(p.full_name || '—') + '</dd><dt>Mobile</dt><dd>' + esc(p.phone || '—') + '</dd><dt>Area</dt><dd>' + esc(p.area || '—') + '</dd></dl>' +
      (DR ? '<div style="margin-top:12px">' + contactBtns(p.phone, p.phone, 'Hello ' + (p.full_name || '') + ', this is ' + S.me.full_name + ' about ' + k.first_name + '.') + '</div>' : '<p style="margin-top:12px"><button class="btn o s" onclick="ttMyDetails()">' + ic('edit') + ' Edit my details</button></p>') + '</div></div>';
  }
  function tabDoctors(k) {
    var shares = S.shares.filter(function (s) { return s.kid_id === k.id && s.status === 'active'; });
    return '<div class="panel"><div class="ph"><h3>' + ic('steth') + ' ' + esc(k.first_name) + '\'s doctors</h3><button class="btn p s" onclick="ttGo(\'find\',\'' + k.id + '\')">' + ic('search') + ' Find a doctor</button></div>' +
      (shares.length ? '<div class="care-grid">' + shares.map(function (s) {
        var d = S.myDoctors.filter(function (x) { return x.user_id === s.doctor_id; })[0] || { full_name: 'Doctor' };
        return '<div class="care-card dr-card"><div class="dr-top"><div class="dr-av">' + esc(initials(d.full_name.replace(/^dr\.?\s*/i, ''))) + '</div><div><b>' + esc(d.full_name) + '</b><span class="care-muted">' + esc([d.specialty, d.clinic_name, d.area].filter(Boolean).join(' · ')) + '</span></div></div>' +
          contactBtns(d.phone, d.whatsapp, 'Hello ' + d.full_name + ', this is ' + (S.me.full_name || 'a parent') + ', ' + k.first_name + '\'s parent (Tiny Tummy).') +
          '<p class="care-muted" style="font-size:.8rem">Shared since ' + esc(fmtDate(s.created_at)) + ' · <button class="care-back" style="margin:0;font-size:.8rem;color:#b23a48" onclick="ttRevoke(\'' + k.id + '\',\'' + s.doctor_id + '\')">stop sharing</button></p></div>';
      }).join('') + '</div>' : '<div class="empty">' + ic('steth') + 'Not shared with a doctor yet. Find your doctor and share ' + esc(k.first_name) + '\'s record in one tap.</div>') + '</div>';
  }

  /* ── photos: private album per child (bucket care-photos, path <kid_id>/<file>) and a profile picture.
     Seen by the parent and the child's doctors; images are resized in the browser before upload. ── */
  var URLS = {};
  function avatar(k, extra) {
    var cls = 'av ' + sexClass(k) + (extra ? ' ' + extra : '');
    return k && k.photo_path ? '<span class="' + cls + '"><img data-p="' + attr(k.photo_path) + '" alt=""></span>' : '<span class="' + cls + '">' + esc(initials(k ? k.first_name : '?')) + '</span>';
  }
  async function hydrate() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll('img[data-p]:not([src])')); if (!imgs.length) return;
    var need = imgs.map(function (i) { return i.getAttribute('data-p'); }).filter(function (p, i, a) { return !URLS[p] && a.indexOf(p) === i; });
    if (need.length) { var r = await sb.storage.from('care-photos').createSignedUrls(need, 3600); (r.data || []).forEach(function (x) { if (x.signedUrl) URLS[x.path] = x.signedUrl; }); }
    imgs.forEach(function (i) { var u = URLS[i.getAttribute('data-p')]; if (u) i.src = u; else i.parentNode && i.parentNode.classList.add('noimg'); });
  }
  function tabPhotos(k, R) {
    var canSet = !DR;
    return '<div class="panel"><div class="ph"><h3>' + ic('camera') + ' ' + esc(k.first_name) + '\'s photos</h3><button class="btn p s" onclick="ttPickPhoto()">' + ic('plus') + ' Add photos</button></div>' +
      '<p class="muted" style="margin:-4px 0 12px">Private: only you' + (DR ? ', the family' : '') + ' and ' + (DR ? 'the child\'s other doctors' : esc(k.first_name) + '\'s doctors') + ' can see them. Useful to show a rash or a reaction to the doctor.</p>' +
      '<div class="album"><button type="button" class="upload" onclick="ttPickPhoto()">' + ic('camera') + '<span>Add photos</span><small>from the camera or the gallery</small></button>' +
      R.photos.map(function (p) {
        var prof = k.photo_path === p.path, mine = p.author_id === S.user.id || !DR;
        return '<figure class="ph-card"><img data-p="' + attr(p.path) + '" alt="' + attr(p.caption || 'Photo of ' + k.first_name) + '" loading="lazy" onclick="ttPhotoView(\'' + p.id + '\')">' +
          (prof ? '<span class="ph-prof">' + ic('star') + ' Profile</span>' : '') +
          '<figcaption><b>' + esc(p.caption || fmtDate(p.taken_on)) + '</b><small>' + esc((p.caption ? fmtDate(p.taken_on) + ' · ' : '') + (k.dob ? ageText(k.dob, p.taken_on) + ' · ' : '') + nameOf(p.author_id, p.author_role)) + '</small>' +
          '<span class="ph-acts">' + (canSet && !prof ? '<button class="ib" title="Use as profile picture" onclick="ttSetProfile(\'' + js(p.path) + '\')">' + ic('star') + '</button>' : '') +
          '<button class="ib" title="Edit caption" onclick="ttPhotoEdit(\'' + p.id + '\')">' + ic('edit') + '</button>' + (mine ? '<button class="ib" title="Delete" onclick="ttPhotoDel(\'' + p.id + '\')">' + ic('trash') + '</button>' : '') + '</span></figcaption></figure>';
      }).join('') + '</div>' + (R.photos.length ? '' : '<p class="muted" style="margin-top:10px">No photo yet.</p>') + '</div>';
  }
  /* resize to at most 1600 px (JPEG) so phone photos upload fast; keep the original if the browser cannot read it */
  function shrink(file) {
    return new Promise(function (res) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return res(file);
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var m = 1600, w = img.naturalWidth, h = img.naturalHeight, f = Math.min(1, m / Math.max(w, h));
        if (f === 1 && file.size < 1.5e6) { URL.revokeObjectURL(url); return res(file); }
        var c = document.createElement('canvas'); c.width = Math.round(w * f); c.height = Math.round(h * f);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (b) { res(b || file); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }
  window.ttPickPhoto = function (asProfile) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = !asProfile;
    inp.onchange = function () { if (inp.files && inp.files.length) uploadPhotos(Array.prototype.slice.call(inp.files), !!asProfile); };
    inp.click();
  };
  async function uploadPhotos(files, asProfile) {
    var k = S.kidRow, ok = 0, last = null; toast('Uploading ' + files.length + ' photo' + (files.length > 1 ? 's' : '') + '…');
    for (var i = 0; i < files.length; i++) {
      var f = files[i]; if (f.size > 20e6) { toast(f.name + ' is too large'); continue; }
      var b = await shrink(f), ext = b.type === 'image/png' ? 'png' : b.type === 'image/webp' ? 'webp' : /hei[cf]/.test(b.type) ? 'heic' : 'jpg';
      var path = k.id + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      var up = await sb.storage.from('care-photos').upload(path, b, { contentType: b.type || 'image/jpeg' });
      if (up.error) { toast('Upload failed: ' + up.error.message); continue; }
      var taken = f.lastModified ? iso(new Date(f.lastModified)) : today(); if (taken > today()) taken = today();
      var r = await sb.from('tt_kid_photos').insert({ kid_id: k.id, path: path, taken_on: taken }); if (!r.error) { ok++; last = path; }
    }
    if (asProfile && last && !DR) await sb.from('tt_kids').update({ photo_path: last }).eq('id', k.id);
    toast(ok ? ok + ' photo' + (ok > 1 ? 's' : '') + ' added' : 'No photo added'); if (!asProfile) S.tab = 'photos'; await refreshKid();
  }
  window.ttSetProfile = function (path) { sb.from('tt_kids').update({ photo_path: path }).eq('id', S.kidRow.id).then(async function (r) { if (r.error) return toast(r.error.message); toast('Profile picture updated'); await refreshKid(); }); };
  window.ttPhotoDel = function (id) {
    var p = S.rec.photos.filter(function (x) { return x.id === id; })[0]; if (!p || !confirm('Delete this photo?')) return;
    sb.from('tt_kid_photos').delete().eq('id', id).then(async function (r) {
      if (r.error) return toast(r.error.message); await sb.storage.from('care-photos').remove([p.path]);
      if (S.kidRow.photo_path === p.path && !DR) await sb.from('tt_kids').update({ photo_path: '' }).eq('id', S.kidRow.id);
      toast('Deleted'); await refreshKid();
    });
  };
  window.ttPhotoEdit = function (id) {
    var p = S.rec.photos.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    dlg('<h2>' + ic('camera') + ' Photo details</h2><form class="frm" onsubmit="return ttPhotoSave(event,\'' + id + '\')"><label>Caption<input id="pc-cap" maxlength="200" value="' + attr(p.caption) + '" placeholder="e.g. First steps, rash on the arm"></label><label>Date<input id="pc-d" type="date" max="' + today() + '" value="' + attr(p.taken_on) + '"></label>' +
      '<div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Save</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttPhotoSave = function (e, id) { e.preventDefault(); sb.from('tt_kid_photos').update({ caption: val('pc-cap'), taken_on: val('pc-d') || today() }).eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); await refreshKid(); }); return false; };
  window.ttPhotoView = function (id) {
    var p = S.rec.photos.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    dlg('<figure class="ph-big"><img data-p="' + attr(p.path) + '" alt=""><figcaption><b>' + esc(p.caption || '') + '</b> <span class="muted">' + esc(fmtDate(p.taken_on)) + '</span></figcaption></figure><div class="care-acts" style="margin-top:10px"><button class="btn o" onclick="ttCareClose()">Close</button></div>', true);
    hydrate();
  };

  /* render the record of the current child, for either role */
  function renderRecord() {
    var k = S.kidRow, R = S.rec; if (!k || !R) return;
    document.body.classList.remove('th-girl', 'th-boy'); if (sexClass(k)) document.body.classList.add('th-' + sexClass(k));
    var nCond = activeConds(R).length, nVax = R.vaccines.filter(function (v) { var s = vacStatus(v); return s === 'over' || s === 'soon'; }).length, nUp = R.visits.filter(function (v) { return v.status === 'scheduled'; }).length;
    var h = '', body;
    if (DR) {
      var p = S.parentsById[k.parent_id] || {};
      h += '<button class="care-back" onclick="ttDrGo(\'home\')">← Dashboard</button>' +
        heroHtml(k, R, '<button class="btn p" onclick="ttVisit()">' + ic('calplus') + ' Schedule visit</button><button class="btn g" onclick="ttVisit(null,1)">' + ic('steth') + ' Record visit</button><button class="btn o" onclick="ttPrint()">' + ic('print') + ' Print summary</button>') +
        '<div class="panel" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 16px"><span class="av">' + esc(initials(p.full_name)) + '</span><div style="flex:1;min-width:160px"><b>' + esc(p.full_name || 'Parent') + '</b><div class="muted">' + esc([p.phone, p.area].filter(Boolean).join(' · ') || 'No phone given') + '</div></div>' + contactBtns(p.phone, p.phone, 'Hello ' + (p.full_name || '') + ', this is ' + S.me.full_name + ' about ' + k.first_name + '.') + '</div>' +
        bannersHtml(k, R) +
        tabsHtml([['overview', 'home', 'Summary'], ['growth', 'chart', 'Growth', R.growth.length], ['conditions', 'shield', 'Allergies & conditions', nCond], ['visits', 'cal', 'Visits', nUp || null], ['vaccines', 'syringe', 'Vaccines', nVax || null], ['milestones', 'flag', 'Milestones'], ['notes', 'note', 'Notes', R.notes.length], ['photos', 'camera', 'Photos', R.photos.length || null], ['profile', 'user', 'Profile']]);
    } else {
      h += kidsBar() + (S.me.phone ? '' : '<div class="banner nudge"><span class="bi">' + ic('phone') + '</span><div><b>Add your mobile number</b><p>So your doctor and Tiny Tummy can reach you on WhatsApp.</p></div><button class="btn g s" onclick="ttMyDetails()">Add it</button></div>') +
        heroHtml(k, R, '<button class="btn p" onclick="ttGo(\'find\',\'' + k.id + '\')">' + ic('steth') + ' Share with doctor</button><a class="btn w" target="_blank" rel="noopener" href="https://wa.me/' + TT_WA + '?text=' + encodeURIComponent('Hello Tiny Tummy! I would like to order meals for ' + k.first_name + (k.dob ? ' (' + ageText(k.dob) + ')' : '') + '.' + (k.allergies && k.allergies.length ? ' Allergies: ' + k.allergies.join(', ') + '.' : '')) + '">' + ic('wa') + ' Order on WhatsApp</a>') +
        bannersHtml(k, R) +
        tabsHtml([['overview', 'home', 'Overview'], ['growth', 'chart', 'Growth', R.growth.length], ['health', 'shield', 'Health', nCond + R.vaccines.length || null], ['visits', 'cal', 'Visits & notes', nUp || null], ['milestones', 'flag', 'Milestones'], ['photos', 'camera', 'Photos', R.photos.length || null], ['doctors', 'steth', 'Doctors'], ['profile', 'user', 'Profile']]);
    }
    var t = S.tab;
    if (t === 'growth') body = tabGrowth(k, R);
    else if (t === 'conditions') body = tabConditions(k, R);
    else if (t === 'health') body = tabConditions(k, R) + tabVaccines(k, R);
    else if (t === 'vaccines') body = tabVaccines(k, R);
    else if (t === 'visits') body = tabVisits(k, R);
    else if (t === 'notes') body = tabNotes(k, R);
    else if (t === 'milestones') body = tabMilestones(k, R);
    else if (t === 'photos') body = tabPhotos(k, R);
    else if (t === 'doctors' && !DR) body = tabDoctors(k);
    else if (t === 'profile') body = tabProfile(k, R);
    else { S.tab = 'overview'; body = tabOverview(k, R); }
    APP.innerHTML = h + body; hydrate();
  }
  async function refreshKid() {
    if (DR) { await loadPatients(); S.kidRow = S.patients.filter(function (x) { return x.id === S.kidRow.id; })[0] || S.kidRow; }
    else { await loadKids(); S.kidRow = S.kids.filter(function (x) { return x.id === S.kidRow.id; })[0] || S.kidRow; }
    S.rec = await loadRecord(S.kidRow.id); renderRecord();
  }

  /* ════════ FAMILY ════════ */
  async function bootFamily() {
    var meta = S.user.user_metadata || {};
    var p = await sb.from('tt_parents').select('*').eq('user_id', S.user.id).maybeSingle();
    if (!p.data) {
      var d = await sb.from('tt_doctors').select('user_id').eq('user_id', S.user.id).maybeSingle();
      if (d.data) { APP.innerHTML = '<div class="care-card care-pending"><div class="big">' + ic('steth') + '</div><h2>This is a doctor account</h2><p class="care-muted">Open the doctor space to see your patients.</p><p style="margin-top:14px"><a class="care-btn t" href="doctor.html">Go to the doctor space</a></p></div>'; return; }
      var ins = await sb.from('tt_parents').insert({ user_id: S.user.id, full_name: meta.full_name || meta.name || '', phone: meta.phone || '', area: meta.area || '' }).select().single();
      if (ins.error) { APP.innerHTML = '<div class="care-card"><p class="care-err">' + esc(ins.error.message) + '</p></div>'; return; }
      p = ins;
    }
    S.me = await fillProfile(p.data, meta); setWho();
    await loadKids();
    if (!S.kid && S.kids.length) S.kid = S.kids[0].id;
    route();
  }
  /* empty details filled automatically: the name from Google, the mobile and area from the parent's own
     Shopify customer record (confirmed email, server function tt_my_store_contact); nothing typed is overwritten */
  function areaFrom(city, address) { var t = (String(city || '') + ' ' + String(address || '')).toLowerCase(); if (!t.trim()) return ''; var hit = AREAS.filter(function (a) { return t.indexOf(a[0].toLowerCase()) >= 0; })[0]; return hit ? hit[0] : ''; }
  async function fillProfile(me, meta) {
    if (!me || (me.full_name && me.phone && me.area)) return me;
    var up = {}, gName = meta.full_name || meta.name || '';
    if (!me.full_name && gName) up.full_name = gName;
    if (!me.phone || !me.area || !(me.full_name || up.full_name)) {
      try { var c = await sb.rpc('tt_my_store_contact'), row = c.data && c.data[0];
        if (row) { if (!me.full_name && !up.full_name && row.full_name) up.full_name = row.full_name; if (!me.phone && row.phone) up.phone = row.phone; var ar = areaFrom(row.city, row.address); if (!me.area && ar) up.area = ar; } } catch (e) {}
    }
    if (!Object.keys(up).length) return me;
    var r = await sb.from('tt_parents').update(up).eq('user_id', S.user.id).select().single();
    return r.error ? Object.assign({}, me, up) : r.data;
  }
  async function loadKids() {
    var k = await sb.from('tt_kids').select('*').eq('parent_id', S.user.id).order('created_at');
    S.kids = k.data || [];
    var ids = S.kids.map(function (x) { return x.id; }); S.shares = []; S.myDoctors = [];
    if (ids.length) { var sh = await sb.from('tt_kid_doctors').select('*').in('kid_id', ids); S.shares = sh.data || []; }
    var dIds = S.shares.map(function (x) { return x.doctor_id; });
    if (dIds.length) { var dd = await sb.from('tt_doctors').select('*').in('user_id', dIds); S.myDoctors = dd.data || []; }
  }
  function kidsBar() {
    return '<div class="kids">' + S.kids.map(function (k) { return '<button class="kid' + (S.kidRow && k.id === S.kidRow.id ? ' on' : '') + '" onclick="ttPickKid(\'' + k.id + '\')">' + avatar(k, '') + '' + esc(k.first_name) + ' <small>' + esc(ageShort(k.dob)) + '</small></button>'; }).join('') +
      '<button class="kid add" onclick="ttKidForm()">' + ic('plus') + ' Add child</button></div>';
  }
  async function route() {
    if (S.view === 'find') return directory(S.shareFor || null);
    if (!S.kids.length) {
      document.body.classList.remove('th-girl', 'th-boy');
      var first = String(S.me.full_name || '').split(' ')[0];
      APP.innerHTML = '<div class="hero" style="grid-template-columns:1fr"><div><h1>' + (first ? 'Welcome, ' + esc(first) : 'Welcome') + '</h1><p class="muted" style="font-size:.95rem;margin-top:6px">Add your child to keep their allergies, growth charts, vaccines and visits in one place, and share them with your doctor in one tap.</p>' +
        '<div class="care-acts" style="margin-top:14px"><button class="btn p" onclick="ttKidForm()">' + ic('plus') + ' Add my child</button><button class="btn o" onclick="ttGo(\'find\')">' + ic('search') + ' Find a doctor</button></div></div></div>';
      return;
    }
    var k = S.kids.filter(function (x) { return x.id === S.kid; })[0] || S.kids[0]; S.kid = k.id;
    if (!S.kidRow || S.kidRow.id !== k.id || !S.rec) { S.kidRow = k; APP.innerHTML = kidsBar() + '<div class="panel"><p class="muted">Loading ' + esc(k.first_name) + '\'s record…</p></div>'; S.rec = await loadRecord(k.id); }
    S.kidRow = k; renderRecord();
  }
  window.ttPickKid = function (id) { S.kid = id; S.rec = null; S.view = 'kid'; window.scrollTo(0, 0); route(); };
  window.ttGo = function (v, id) { S.view = v; if (v === 'find') S.shareFor = id || null; if (v === 'kid' && id) { S.kid = id; S.rec = null; } window.scrollTo(0, 0); route(); };

  window.ttMyDetails = function () {
    var m = S.me || {};
    dlg('<h2>My details</h2><form class="care-form" onsubmit="return ttSaveMe(event)"><label>Full name<input id="m-name" value="' + attr(m.full_name) + '" required></label>' +
      '<div class="row"><label>Mobile (WhatsApp)<input id="m-phone" value="' + attr(m.phone) + '" type="tel" placeholder="+961 …"></label><label>Area<select id="m-area">' + areaOpts(m.area) + '</select></label></div>' +
      '<p class="care-muted">Your doctor sees your name and mobile so they can reach you about your child.</p>' +
      '<div class="care-acts"><button class="care-btn g" type="submit">Save</button><button class="care-btn o" type="button" onclick="ttChangePass()">Change password</button><button class="care-btn o" type="button" onclick="ttCareClose()">Close</button></div></form>');
  };
  window.ttSaveMe = function (e) { e.preventDefault(); sb.from('tt_parents').update({ full_name: val('m-name'), phone: val('m-phone'), area: val('m-area') }).eq('user_id', S.user.id).select().single().then(function (r) { if (r.error) return toast(r.error.message); S.me = r.data; setWho(); closeDlg(); toast('Saved'); route(); }); return false; };

  window.ttKidForm = function (id) {
    var k = S.kids.filter(function (x) { return x.id === id; })[0] || { first_name: '', last_name: '', dob: '', sex: '', conditions: '', notes: '' };
    var quick = id ? '' : '<label>Allergies or intolerances<div class="picks" id="k-picks">' + ["Cow's milk protein", 'Egg', 'Peanut', 'Tree nuts', 'Sesame (tahini)', 'Wheat', 'Soy', 'Fish', 'Lactose'].map(function (a) { return '<button type="button" onclick="this.classList.toggle(\'on\');this.style.borderColor=this.classList.contains(\'on\')?\'var(--bad)\':\'\';this.style.color=this.classList.contains(\'on\')?\'var(--bad)\':\'\'">' + esc(a) + '</button>'; }).join('') + '</div><span class="hint">Tap the ones that apply. You can add more details later in Health.</span></label>';
    dlg('<h2>' + (id ? 'Edit ' + esc(k.first_name) : 'Add a child') + '</h2><form class="frm" onsubmit="return ttSaveKid(event,\'' + (id || '') + '\')">' +
      '<div class="row"><label>First name<input id="k-first" required value="' + attr(k.first_name) + '"></label><label>Last name<input id="k-last" value="' + attr(k.last_name) + '"></label></div>' +
      '<div class="row"><label>Birth date<input id="k-dob" type="date" max="' + today() + '" value="' + attr(k.dob || '') + '"></label><label>Sex<select id="k-sex"><option value=""></option><option' + (k.sex === 'Girl' ? ' selected' : '') + '>Girl</option><option' + (k.sex === 'Boy' ? ' selected' : '') + '>Boy</option></select><span class="hint">Needed for the WHO growth charts.</span></label></div>' +
      '<fieldset><legend>At birth (optional)</legend><div class="row4"><label>Weeks of pregnancy<input id="k-ga" type="number" min="22" max="44" value="' + attr(k.gestation_weeks || '') + '" placeholder="40"></label><label>Weight (kg)<input id="k-bw" type="number" step="0.01" min="0.3" max="7" value="' + attr(k.birth_weight_kg || '') + '"></label><label>Length (cm)<input id="k-bl" type="number" step="0.1" min="25" max="65" value="' + attr(k.birth_length_cm || '') + '"></label><label>Blood type<select id="k-bt">' + ['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(function (b) { return '<option' + (b === (k.blood_type || '') ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select></label></div></fieldset>' +
      quick + '<label>Health notes<input id="k-cond" value="' + attr(k.conditions) + '" placeholder="Anything your doctor or our dietitian should know"></label>' +
      '<label>Notes<textarea id="k-notes" placeholder="Foods they love, textures they refuse…">' + esc(k.notes) + '</textarea></label>' +
      '<div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Save</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button>' +
      (id ? '<button class="btn r" type="button" style="margin-left:auto" onclick="ttDeleteKid(\'' + id + '\')">' + ic('trash') + ' Delete</button>' : '') + '</div></form>');
  };
  window.ttSaveKid = function (e, id) {
    e.preventDefault(); var btn = e.target.querySelector('button[type=submit]'); busy(btn, true);
    var row = { first_name: val('k-first'), last_name: val('k-last'), dob: val('k-dob') || null, sex: val('k-sex'), conditions: val('k-cond'), notes: val('k-notes'), gestation_weeks: num('k-ga'), birth_weight_kg: num('k-bw'), birth_length_cm: num('k-bl'), blood_type: val('k-bt') };
    var picks = Array.prototype.map.call(document.querySelectorAll('#k-picks button.on'), function (b) { return b.textContent; });
    var q = id ? sb.from('tt_kids').update(row).eq('id', id) : sb.from('tt_kids').insert(Object.assign({ parent_id: S.user.id }, row));
    q.select().single().then(async function (r) {
      if (r.error) { busy(btn, false); return toast(r.error.message); }
      for (var i = 0; i < picks.length; i++) await sb.from('tt_kid_conditions').insert({ kid_id: r.data.id, kind: picks[i] === 'Lactose' ? 'intolerance' : 'allergy', name: picks[i] });
      closeDlg(); toast(id ? 'Saved' : r.data.first_name + ' added'); await loadKids(); S.kid = r.data.id; S.rec = null; S.kidRow = null; S.view = 'kid'; if (!id) S.tab = 'overview'; route();
    }); return false;
  };
  window.ttDeleteKid = function (id) {
    var k = S.kids.filter(function (x) { return x.id === id; })[0];
    if (!confirm('Delete ' + (k ? k.first_name : 'this child') + '\'s record, with all notes, growth, visits and vaccines? This cannot be undone.')) return;
    sb.from('tt_kids').delete().eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); await loadKids(); S.kid = S.kids[0] ? S.kids[0].id : null; S.rec = null; S.kidRow = null; route(); toast('Deleted'); });
  };
  window.ttRevoke = function (kid, dr) {
    if (!confirm('Stop sharing with this doctor? They will no longer see this child\'s record.')) return;
    sb.from('tt_kid_doctors').update({ status: 'revoked', revoked_at: new Date().toISOString() }).eq('kid_id', kid).eq('doctor_id', dr).then(async function (r) { if (r.error) return toast(r.error.message); await loadKids(); renderRecord(); toast('Sharing stopped'); });
  };

  /* ── doctor directory (parents) ── */
  async function directory(kidId) {
    document.body.classList.remove('th-girl', 'th-boy');
    APP.innerHTML = '<div class="panel"><p class="muted">Loading doctors…</p></div>';
    var r = await sb.from('tt_doctors').select('*').eq('status', 'approved').order('full_name');
    S.directory = r.data || [];
    if (!S.origin && S.me && S.me.area && areaXY(S.me.area)) { S.origin = areaXY(S.me.area); S.originLabel = S.me.area; }
    drawDirectory(kidId);
  }
  function drawDirectory(kidId) {
    var kid = S.kids.filter(function (x) { return x.id === kidId; })[0], q = (S.dq || '').toLowerCase(), area = S.darea || '';
    var list = S.directory.filter(function (d) { return (!q || (d.full_name + ' ' + d.specialty + ' ' + d.clinic_name + ' ' + d.area + ' ' + d.languages).toLowerCase().indexOf(q) >= 0) && (!area || d.area === area); })
      .map(function (d) { return { d: d, km: km(S.origin, drXY(d)) }; });
    list.sort(function (a, b) { if (a.km == null && b.km == null) return a.d.full_name.localeCompare(b.d.full_name); if (a.km == null) return 1; if (b.km == null) return -1; return a.km - b.km; });
    var h = '<button class="care-back" onclick="ttGo(\'kid\')">← ' + (kid ? esc(kid.first_name) : 'My family') + '</button>' +
      '<div class="care-head"><div><span class="care-kicker dr">Doctors</span><h1>' + (kid ? 'Share ' + esc(kid.first_name) + '\'s record with a doctor' : 'Find a doctor') + '</h1>' +
      '<p class="care-muted">Every doctor here was checked by Tiny Tummy. ' + (S.originLabel ? 'Sorted by distance from <b>' + esc(S.originLabel) + '</b>.' : 'Tap “Near me” to sort by distance.') + '</p></div></div>' +
      '<div class="panel bar"><input id="dq" placeholder="Search a doctor, clinic or specialty" value="' + attr(S.dq || '') + '" oninput="ttDirQ(this.value)"><select onchange="ttDirArea(this.value)">' + areaOpts(area, 'All areas') + '</select><button class="btn g" onclick="ttNearMe()">' + ic('search') + ' Near me</button></div>';
    h += list.length ? '<div class="care-grid">' + list.map(function (x) {
      var d = x.d, shared = kid && S.shares.some(function (s) { return s.kid_id === kid.id && s.doctor_id === d.user_id && s.status === 'active'; });
      return '<div class="care-card dr-card"><div class="dr-top"><div class="dr-av">' + esc(initials(d.full_name.replace(/^dr\.?\s*/i, ''))) + '</div><div><b>' + esc(d.full_name) + '</b><span class="care-muted">' + esc(d.specialty) + '</span></div>' +
        (x.km != null ? '<span class="dr-dist">' + (x.km < 1 ? '< 1' : Math.round(x.km)) + ' km</span>' : '') + '</div>' +
        '<p class="care-muted">' + esc([d.clinic_name, d.clinic_address, d.area].filter(Boolean).join(', ')) + '</p>' + (d.languages ? '<p class="care-muted" style="font-size:.85rem">Speaks: ' + esc(d.languages) + '</p>' : '') + (d.bio ? '<p style="font-size:.9rem">' + esc(d.bio) + '</p>' : '') +
        contactBtns(d.phone, d.whatsapp, 'Hello ' + d.full_name + ', I found you on Tiny Tummy and would like to book a visit for my child.') +
        '<div class="care-acts">' + (kid ? (shared ? '<span class="chip ok">' + ic('check') + ' ' + esc(kid.first_name) + ' is shared with this doctor</span>' : '<button class="btn p" onclick="ttShare(\'' + kid.id + '\',\'' + d.user_id + '\')">' + ic('share') + ' Share ' + esc(kid.first_name) + '\'s record</button>')
          : (S.kids.length ? '<button class="btn p s" onclick="ttShareChoose(\'' + d.user_id + '\')">' + ic('share') + ' Share a child\'s record</button>' : '')) + '</div></div>';
    }).join('') + '</div>' : '<div class="panel"><div class="empty">No doctor matches yet' + (area ? ' in ' + esc(area) : '') + '. Try another area or name.</div></div>';
    APP.innerHTML = h;
    var inp = document.getElementById('dq'); if (inp && S.dqFocus) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  window.ttDirQ = function (v) { S.dq = v; S.dqFocus = true; drawDirectory(S.shareFor); };
  window.ttDirArea = function (v) { S.darea = v; S.dqFocus = false; if (v && areaXY(v)) { S.origin = areaXY(v); S.originLabel = v; } drawDirectory(S.shareFor); };
  window.ttNearMe = function () {
    if (!navigator.geolocation) return toast('Location is not available on this device');
    toast('Finding your location…');
    navigator.geolocation.getCurrentPosition(function (p) { S.origin = { lat: p.coords.latitude, lng: p.coords.longitude }; S.originLabel = 'your location'; S.darea = ''; drawDirectory(S.shareFor); }, function () { toast('Location not allowed. Choose your area instead.'); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  };
  window.ttShareChoose = function (dr) { dlg('<h2>Share whose record?</h2><div class="care-acts">' + S.kids.map(function (k) { return '<button class="btn p" onclick="ttShare(\'' + k.id + '\',\'' + dr + '\')">' + esc(k.first_name) + '</button>'; }).join('') + '</div><p class="care-muted" style="margin-top:12px">The doctor sees the child\'s details, allergies, growth, visits and vaccines, and can add to them. You can stop sharing at any time.</p><p style="margin-top:12px"><button class="btn o" onclick="ttCareClose()">Cancel</button></p>'); };
  window.ttShare = function (kid, dr) {
    var k = S.kids.filter(function (x) { return x.id === kid; })[0], d = S.directory.filter(function (x) { return x.user_id === dr; })[0];
    if (!confirm('Share ' + (k ? k.first_name : 'this child') + '\'s record with ' + (d ? d.full_name : 'this doctor') + '?\n\nThey will see the details, allergies, growth, visits and vaccines, and can add notes, visits and measurements. You can stop sharing at any time.')) return;
    sb.from('tt_kid_doctors').upsert({ kid_id: kid, doctor_id: dr, status: 'active', revoked_at: null }).then(async function (r) { closeDlg(); if (r.error) return toast(r.error.message); await loadKids(); toast('Shared with ' + (d ? d.full_name : 'the doctor')); S.view = 'kid'; S.kid = kid; S.tab = 'doctors'; S.rec = null; route(); });
  };

  /* ════════ actions on a record (the database checks who may do what) ════════ */
  window.ttCond = function (kind, id) {
    var c = id ? S.rec.conditions.filter(function (x) { return x.id === id; })[0] : { kind: kind, name: '', severity: '', reaction: '', detail: '', since: '' };
    var sevs = kind === 'allergy' || kind === 'intolerance' || kind === 'condition', react = kind === 'allergy' || kind === 'intolerance';
    var have = S.rec.conditions.filter(function (x) { return x.kind === kind && x.status === 'active'; }).map(function (x) { return x.name; });
    var L = listOf(kind), opts = L.mine.concat(L.base).filter(function (x) { return have.indexOf(x) < 0; });
    var nameBlk = id ? '<label>' + KIND_LABEL[kind] + combo('c-name', kind, c.name, 'Choose from the list…') + '</label>'
      : '<div class="fld"><div class="fh"><label>' + PLURAL[kind] + '</label><span class="hint">tap one or more · type another below</span></div>' + chipSel('c-names', opts, [], true) + '</div>';
    var reactBlk = react ? (id ? '<label>Reaction' + combo('c-react', 'reaction', c.reaction, 'Choose the reaction…') + '</label>'
      : '<div class="fld"><div class="fh"><label>Reaction</label><span class="hint">one or more</span></div>' + chipSel('c-reacts', listOf('reaction').mine.concat(listOf('reaction').base), [], true) + '</div>') : '';
    dlg('<h2>' + ic(KIND_ICON[kind]) + ' ' + (id ? 'Edit ' + KIND_LABEL[kind].toLowerCase() : 'Add ' + PLURAL[kind].toLowerCase()) + '</h2><form class="frm" onsubmit="return ttSaveCond(event,\'' + kind + '\',\'' + (id || '') + '\')">' + nameBlk +
      (sevs ? '<div class="row"><div class="fld"><div class="fh"><label>Severity</label></div><div class="seg" id="c-sevseg">' + [['', '—'], ['mild', 'Mild'], ['moderate', 'Moderate'], ['severe', 'Severe']].map(function (o) { return '<button type="button" class="' + ((c.severity || '') === o[0] ? 'on' : '') + '" data-v="' + o[0] + '" onclick="ttNextPick(this)">' + o[1] + '</button>'; }).join('') + '</div></div><label>Since<input id="c-since" type="date" max="' + today() + '" value="' + attr(c.since || '') + '"></label></div>' : '<label>Since<input id="c-since" type="date" max="' + today() + '" value="' + attr(c.since || '') + '"></label>') +
      reactBlk + '<div class="fld"><div class="fh"><label for="c-detail">' + (kind === 'medication' ? 'Dose and frequency' : 'Details') + '</label>' + micBtn('c-detail') + '</div><input id="c-detail" value="' + attr(c.detail) + '" placeholder="' + (kind === 'medication' ? 'e.g. 400 IU once a day' : kind === 'allergy' ? 'e.g. confirmed by skin prick test; carry epinephrine' : 'Details') + '"></div>' +
      '<p class="muted">' + (react ? 'Active allergies and intolerances go straight to the Tiny Tummy kitchen, which keeps them out of every meal. ' : '') + 'Recorded with your name and the date.' + (DR && !id ? ' New items you type are kept in your pick-list.' : '') + '</p>' +
      '<div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Save</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>', !id);
  };
  window.ttSaveCond = async function (e, kind, id) {
    e.preventDefault(); stopDictation();
    var sb2 = document.querySelector('#c-sevseg button.on'), sev = sb2 ? sb2.dataset.v : '';
    var base = { kind: kind, severity: sev, since: val('c-since') || null, detail: val('c-detail') };
    if (id) {
      var name = comboVal('c-name'); if (!name) { toast('Choose or type a name'); return false; }
      await keepNew('c-name', kind); if (document.getElementById('c-react')) await keepNew('c-react', 'reaction');
      var r = await sb.from('tt_kid_conditions').update(Object.assign({ name: name, reaction: document.getElementById('c-react') ? comboVal('c-react') : '' }, base)).eq('id', id);
      if (r.error) { toast(r.error.message); return false; }
    } else {
      var names = chipVals('c-names'); if (!names.length) { toast('Tap at least one item'); return false; }
      var reaction = document.getElementById('c-reacts') ? chipVals('c-reacts').join(', ') : '';
      var r2 = await sb.from('tt_kid_conditions').insert(names.map(function (n) { return Object.assign({ kid_id: S.kidRow.id, name: n, reaction: reaction }, base); }));
      if (r2.error) { toast(r2.error.message); return false; }
      if (DR) { var Ls = Object.assign({}, S.me.lists || {}), ch = false;
        [[kind, chipNew('c-names')], ['reaction', document.getElementById('c-reacts') ? chipNew('c-reacts') : []]].forEach(function (p) { p[1].forEach(function (x) { Ls[p[0]] = Ls[p[0]] || []; if (Ls[p[0]].indexOf(x) < 0) { Ls[p[0]].push(x); ch = true; } }); });
        if (ch) { var lr = await sb.from('tt_doctors').update({ lists: Ls }).eq('user_id', S.user.id).select('lists').single(); if (!lr.error) S.me.lists = lr.data.lists; } }
    }
    closeDlg(); toast('Saved'); await refreshKid(); return false;
  };
  window.ttCondStatus = function (id, st) { sb.from('tt_kid_conditions').update({ status: st }).eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); toast(st === 'resolved' ? 'Marked resolved' : 'Active again'); await refreshKid(); }); };
  window.ttCondDel = function (id) { if (!confirm('Delete this entry? To keep the history, mark it resolved instead.')) return; sb.from('tt_kid_conditions').delete().eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); await refreshKid(); }); };

  window.ttAddNote = function () { dlg('<h2>Note for ' + esc(S.kidRow.first_name) + '\'s family</h2><form class="frm" onsubmit="return ttSaveNote(event)"><label>Note<textarea id="nt" required maxlength="5000" style="min-height:140px" placeholder="Advice, next steps, foods to introduce or avoid…"></textarea></label><div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Add the note</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>'); };
  window.ttSaveNote = function (e) { e.preventDefault(); sb.from('tt_kid_notes').insert({ kid_id: S.kidRow.id, body: val('nt') }).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Note added: the family sees it now'); await refreshKid(); }); return false; };
  window.ttDelNote = function (id) { if (!confirm('Delete this note?')) return; sb.from('tt_kid_notes').delete().eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); await refreshKid(); }); };

  window.ttAddGrowth = function () {
    dlg('<h2>' + ic('scale') + ' New measurement</h2><form class="frm" onsubmit="return ttSaveGrowth(event)"><label>Date<input id="g-d" type="date" max="' + today() + '" value="' + today() + '" required></label>' +
      '<div class="row3"><label>Weight (kg)<input id="g-w" type="number" step="0.01" min="0.5" max="60"></label><label>Length / height (cm)<input id="g-h" type="number" step="0.1" min="30" max="160"></label><label>Head (cm)<input id="g-c" type="number" step="0.1" min="25" max="60"></label></div>' +
      '<p class="muted">Percentiles and z-scores are worked out from the WHO Child Growth Standards.</p><div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Save</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttSaveGrowth = function (e) {
    e.preventDefault(); var row = { kid_id: S.kidRow.id, measured_on: val('g-d'), weight_kg: num('g-w'), height_cm: num('g-h'), head_cm: num('g-c') };
    if (row.weight_kg == null && row.height_cm == null && row.head_cm == null) { toast('Enter at least one measurement'); return false; }
    sb.from('tt_kid_growth').insert(row).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Saved'); await refreshKid(); }); return false;
  };
  window.ttDelGrowth = function (id) { if (!confirm('Delete this measurement?')) return; sb.from('tt_kid_growth').delete().eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); await refreshKid(); }); };

  window.ttAddVaccine = function () {
    dlg('<h2>' + ic('syringe') + ' Vaccine</h2><form class="frm" onsubmit="return ttSaveVaccine(event)"><label>Vaccine<input id="v-n" required list="vax-list" placeholder="e.g. MMR 1"><datalist id="vax-list">' + VAX.map(function (v) { return '<option value="' + attr(v[1]) + '">'; }).join('') + '</datalist></label>' +
      '<div class="row"><label>Due on<input id="v-d" type="date"></label><label>Given on<input id="v-g" type="date" max="' + today() + '"></label></div><label>Note<input id="v-note" placeholder="Brand, batch, site, reaction…"></label>' +
      '<div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Save</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttSaveVaccine = function (e) { e.preventDefault(); sb.from('tt_kid_vaccines').insert({ kid_id: S.kidRow.id, name: val('v-n'), due_on: val('v-d') || null, given_on: val('v-g') || null, note: val('v-note') }).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Saved'); await refreshKid(); }); return false; };
  window.ttVacGiven = function (id) { sb.from('tt_kid_vaccines').update({ given_on: today() }).eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); toast('Marked as given today'); await refreshKid(); }); };
  window.ttVacDel = function (id) { if (!confirm('Delete this vaccine entry?')) return; sb.from('tt_kid_vaccines').delete().eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); await refreshKid(); }); };
  window.ttVaxPlan = function () {
    var k = S.kidRow, have = {}; S.rec.vaccines.forEach(function (v) { have[v.name.toLowerCase()] = 1; });
    var rows = VAX.map(function (v, i) { var due = iso(addMonths(k.dob, v[0])), dup = have[v[1].toLowerCase()]; return '<tr><td><input type="checkbox" id="vx' + i + '" ' + (dup ? 'disabled' : (new Date(due) >= addDays(new Date(), -60) ? 'checked' : '')) + ' style="width:auto"></td><td>' + esc(v[1]) + (dup ? ' <span class="chip ok">already in the record</span>' : '') + '</td><td>' + (v[0] ? v[0] + ' mo' : 'birth') + '</td><td><input type="date" id="vxd' + i + '" value="' + due + '" style="padding:5px 8px;border:1.5px solid var(--line);border-radius:9px"></td></tr>'; }).join('');
    dlg('<h2>' + ic('list') + ' Suggested vaccine schedule</h2><p class="muted" style="margin-bottom:10px">A common schedule to start from: tick what fits your protocol and the national calendar, adjust the dates, then add. Nothing is added without your choice.</p><div class="tscroll"><table class="t"><thead><tr><th></th><th>Vaccine</th><th>Age</th><th>Due</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="care-acts" style="margin-top:12px"><button class="btn p" onclick="ttVaxAdd()">' + ic('plus') + ' Add the ticked vaccines</button><button class="btn o" onclick="ttCareClose()">Cancel</button></div>', true);
  };
  window.ttVaxAdd = async function () {
    var rows = []; VAX.forEach(function (v, i) { var c = document.getElementById('vx' + i); if (c && c.checked && !c.disabled) rows.push({ kid_id: S.kidRow.id, name: v[1], due_on: val('vxd' + i) || null, note: 'Planned' }); });
    if (!rows.length) return toast('Tick at least one vaccine');
    var r = await sb.from('tt_kid_vaccines').insert(rows); if (r.error) return toast(r.error.message);
    closeDlg(); toast(rows.length + ' vaccines planned'); await refreshKid();
  };

  window.ttMs = function (key, on) {
    var q = on ? sb.from('tt_kid_milestones').insert({ kid_id: S.kidRow.id, key: key, achieved_on: today() }) : sb.from('tt_kid_milestones').delete().eq('kid_id', S.kidRow.id).eq('key', key);
    q.then(async function (r) { if (r.error) return toast(r.error.message); toast(on ? 'Milestone reached!' : 'Removed'); await refreshKid(); });
  };

  /* ════════ visits: schedule, and the consultation workspace ════════
     Multiple choice (chips) for visit type, complaints and diagnoses; one-tap phrases for the
     examination and the plan; dictation into any text box (browser speech recognition); voice
     notes recorded, kept privately (bucket care-voice) and transcribed into the chosen section;
     live WHO percentiles on the measurements; next visit in one tap. */
  var COMPLAINTS = ['Routine check-up', 'Fever', 'Cough', 'Runny / blocked nose', 'Breathing difficulty', 'Wheezing', 'Ear pain', 'Sore throat', 'Vomiting', 'Diarrhoea', 'Constipation', 'Reflux / spitting up', 'Abdominal pain', 'Colic / crying', 'Poor feeding', 'Poor weight gain', 'Rash', 'Eczema', 'Teething', 'Sleep problems', 'Food reaction', 'Vaccination'];
  var EXAM = ['General: well, alert, active, well hydrated', 'ENT: ears and throat normal', 'ENT: red ear drum', 'ENT: red throat', 'Chest: clear, no distress', 'Chest: wheeze', 'Heart: normal sounds, no murmur', 'Abdomen: soft, non-tender, no mass', 'Skin: no rash', 'Skin: dry eczematous patches', 'Fontanelle: soft, normal', 'Hips: stable, symmetric', 'Neuro: normal tone and reflexes', 'Development: appropriate for age'];
  var PLAN = ['Continue current feeding', 'Introduce iron-rich foods', 'Vitamin D 400 IU once a day', 'Plenty of fluids, small frequent feeds', 'Oral rehydration solution after each loose stool', 'Saline nose drops and gentle suction', 'Paracetamol 15 mg/kg every 6 hours if needed (max 4 doses a day)', 'Ibuprofen 10 mg/kg every 8 hours if needed (from 6 months)', 'Emollient twice a day', 'Avoid the allergen strictly; read labels', 'Call or come back if fever lasts more than 3 days, breathing is difficult or the child is drowsy', 'Next routine check-up as scheduled'];
  var SPEECH = window.SpeechRecognition || window.webkitSpeechRecognition;
  var LANGS = [['en-GB', 'English'], ['fr-FR', 'Français'], ['ar-LB', 'العربية']];
  function chipSel(id, items, selected, other) {
    selected = selected || [];
    var all = items.slice(); selected.forEach(function (s) { if (all.indexOf(s) < 0) all.push(s); });
    return '<div class="chipsel" id="' + id + '">' + all.map(function (x) { return '<button type="button" class="' + (selected.indexOf(x) >= 0 ? 'on' : '') + '" onclick="this.classList.toggle(\'on\')">' + esc(x) + '</button>'; }).join('') +
      (other ? '<span class="chipadd"><input placeholder="Other…" onkeydown="if(event.key===\'Enter\'){event.preventDefault();ttChipAdd(\'' + id + '\',this)}"><button type="button" class="ib" title="Add" onclick="ttChipAdd(\'' + id + '\',this.previousElementSibling)">' + ic('plus') + '</button></span>' : '') + '</div>';
  }
  window.ttChipAdd = function (id, inp) {
    var v = String(inp.value || '').trim(); if (!v) return;
    var box = document.getElementById(id), b = document.createElement('button'); b.type = 'button'; b.className = 'on new'; b.textContent = v; b.onclick = function () { b.classList.toggle('on'); };
    box.insertBefore(b, box.querySelector('.chipadd')); inp.value = '';
  };
  function chipVals(id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' > button.on'), function (b) { return b.textContent; }); }
  function chipNew(id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' > button.on.new'), function (b) { return b.textContent; }); }
  function phrases(target, list) { return '<div class="phr">' + list.map(function (x) { return '<button type="button" onclick="ttPhrase(\'' + target + '\',\'' + js(x) + '\')">+ ' + esc(x) + '</button>'; }).join('') + '</div>'; }
  window.ttPhrase = function (target, text) { var t = document.getElementById(target); if (!t) return; t.value = (t.value.trim() ? t.value.replace(/\s+$/, '') + '\n' : '') + text; t.focus(); };
  function micBtn(target) { return SPEECH ? '<button type="button" class="mic" title="Dictate" onclick="ttDictate(\'' + target + '\',this)">' + ic('mic') + '<span>Dictate</span></button>' : ''; }
  function area(id, label, value, ph, extra) { return '<div class="fld"><div class="fh"><label for="' + id + '">' + label + '</label>' + micBtn(id) + '</div><textarea id="' + id + '" placeholder="' + attr(ph) + '">' + esc(value || '') + '</textarea>' + (extra || '') + '</div>'; }

  /* dictation: speech → text, appended where the doctor chose */
  var REC = null;
  function speechLang() { var s = document.getElementById('cw-lang'); return s ? s.value : 'en-GB'; }
  function stopDictation() { if (REC) { try { REC.r.stop(); } catch (e) {} if (REC.btn) REC.btn.classList.remove('live'); REC = null; } }
  window.ttDictate = function (target, btn) {
    if (REC && REC.btn === btn) return stopDictation();
    stopDictation(); if (!SPEECH) return toast('Dictation needs Chrome, Edge or Safari');
    var r = new SPEECH(), t = document.getElementById(target), base = t.value.replace(/\s+$/, '');
    r.lang = speechLang(); r.continuous = true; r.interimResults = true;
    r.onresult = function (e) { var fin = '', tmp = ''; for (var i = 0; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript; else tmp += e.results[i][0].transcript; } t.value = (base ? base + (base.slice(-1) === '\n' ? '' : ' ') : '') + fin + tmp; };
    r.onerror = function (e) { if (e.error === 'not-allowed') toast('Allow the microphone to dictate'); stopDictation(); };
    r.onend = function () { if (REC && REC.r === r) stopDictation(); };
    REC = { r: r, btn: btn }; btn.classList.add('live'); r.start();
  };

  /* voice notes: audio + live transcript, inserted into the chosen section on stop */
  var VN = { list: [], rec: null };
  window.ttVoice = async function () {
    if (VN.rec) return VN.rec.stop();
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Voice recording is not available in this browser');
    var stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast('Allow the microphone to record'); }
    stopDictation();
    var chunks = [], mr = new MediaRecorder(stream), started = Date.now(), text = '', sr = SPEECH ? new SPEECH() : null, btn = document.getElementById('cw-voice');
    if (sr) { sr.lang = speechLang(); sr.continuous = true; sr.interimResults = true; sr.onresult = function (e) { var f = '', tmp = ''; for (var i = 0; i < e.results.length; i++) { if (e.results[i].isFinal) f += e.results[i][0].transcript + ' '; else tmp += e.results[i][0].transcript; } text = f; var live = document.getElementById('cw-live'); if (live) live.textContent = (f + tmp) || 'Listening…'; }; sr.onerror = function () {}; try { sr.start(); } catch (e) {} }
    mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = function () {
      stream.getTracks().forEach(function (t) { t.stop(); }); if (sr) try { sr.stop(); } catch (e) {}
      var blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }), sec = Math.round((Date.now() - started) / 1000);
      setTimeout(function () {
        var tr = text.trim(), into = val('cw-into') || 'vs-comp', t = document.getElementById(into);
        if (tr && t) t.value = (t.value.trim() ? t.value.replace(/\s+$/, '') + '\n' : '') + tr;
        VN.list.push({ blob: blob, url: URL.createObjectURL(blob), sec: sec, text: tr, mime: blob.type }); VN.rec = null;
        if (btn) btn.classList.remove('live'); drawVoices(); toast(tr ? 'Voice note added and written into the notes' : 'Voice note added');
      }, 400);
    };
    VN.rec = mr; mr.start(); if (btn) btn.classList.add('live'); drawVoices();
  };
  function drawVoices() {
    var box = document.getElementById('cw-voices'); if (!box) return;
    box.innerHTML = (VN.rec ? '<div class="vn live"><span class="dot"></span><div><b>Recording…</b><small id="cw-live">' + (SPEECH ? 'Listening…' : 'Transcription needs Chrome, Edge or Safari') + '</small></div></div>' : '') +
      VN.list.map(function (n, i) { return '<div class="vn"><audio controls src="' + n.url + '"></audio><div><b>Voice note ' + (i + 1) + ' · ' + n.sec + ' s</b><small>' + esc(n.text || 'No transcript') + '</small></div><button type="button" class="ib" title="Remove" onclick="ttVoiceDel(' + i + ')">' + ic('trash') + '</button></div>'; }).join('');
  }
  window.ttVoiceDel = function (i) { VN.list.splice(i, 1); drawVoices(); };
  window.ttVoicePlay = async function (path, btn) {
    var r = await sb.storage.from('care-voice').createSignedUrl(path, 600); if (r.error) return toast(r.error.message);
    var a = document.createElement('audio'); a.controls = true; a.autoplay = true; a.src = r.data.signedUrl; btn.replaceWith(a);
  };

  /* live percentile next to each measurement */
  window.ttVitalsZ = function () {
    var k = S.kidRow; if (!k || !k.dob || !k.sex) return;
    var d = val('vs-d') || today(), days = correctedDays(k, daysBetween(k.dob, d));
    [['vs-w', 'wfa'], ['vs-h', 'lhfa'], ['vs-c', 'hcfa']].forEach(function (p) {
      var o = document.getElementById(p[0] + '-z'), x = num(p[0]); if (!o) return;
      if (x == null) { o.innerHTML = ''; return; }
      var z = zOf(p[1], k.sex, days, x); o.innerHTML = z == null ? '' : '<span class="zb ' + zCls(z) + '">P' + pctText(z) + '</span>';
    });
    var t = num('vs-temp'), to = document.getElementById('vs-temp-z'); if (to) to.innerHTML = t == null ? '' : t >= 38 ? '<span class="zb bad">fever</span>' : t < 35.5 ? '<span class="zb warn">low</span>' : '<span class="zb ok">normal</span>';
  };

  window.ttVisit = function (id, record) {
    var v = id ? S.rec.visits.filter(function (x) { return x.id === id; })[0] : null, now = new Date(), k = S.kidRow, R = S.rec;
    var at = v && v.status !== 'scheduled' ? new Date(v.scheduled_at) : v && !record ? new Date(v.scheduled_at) : record ? now : (function () { var d = addDays(now, 7); d.setHours(10, 0, 0, 0); return d; })();
    var vt = (v && v.vitals) || {}, d8 = iso(at), t5 = ('0' + at.getHours()).slice(-2) + ':' + ('0' + at.getMinutes()).slice(-2);
    var kinds = listOf('visit'), kindSel = v ? String(v.kind || '').split(/\s*\+\s*/).filter(Boolean) : [record ? 'Well-baby check-up' : 'Follow-up'];
    var when = '<div class="row3"><label>Date<input id="vs-d" type="date" value="' + d8 + '" required onchange="ttVitalsZ()"></label><label>Time<input id="vs-t" type="time" value="' + t5 + '" step="300" required></label><label>Duration<select id="vs-len">' + [10, 15, 20, 30, 45, 60].map(function (m) { return '<option value="' + m + '"' + ((v ? v.duration_min : 20) === m ? ' selected' : '') + '>' + m + ' min</option>'; }).join('') + '</select></label></div>';
    var typeBlk = '<div class="fld"><div class="fh"><label>Type of visit</label><span class="hint">choose one or more</span></div>' + chipSel('vs-kind', kinds.mine.concat(kinds.base), kindSel, true) + '</div>' +
      '<label class="fld">Reason<input id="vs-reason" value="' + attr(v ? v.reason : '') + '" placeholder="e.g. 9-month check-up, review of reflux"></label>';
    if (!record) {
      dlg('<h2>' + ic('calplus') + ' ' + (v ? 'Reschedule' : 'Schedule a visit') + ' — ' + esc(k.first_name) + '</h2><form class="frm" onsubmit="return ttSaveVisit(event,\'' + (id || '') + '\',0)">' + when + typeBlk +
        '<div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Schedule</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button></div><p class="muted">The family sees the visit on the child\'s profile and can add it to their calendar.</p></form>');
      return;
    }
    VN.list = []; VN.rec = null;
    var rows = growthRows(k, R.growth), lw = lastOf(rows, 'weight_kg'), lh = lastOf(rows, 'height_cm'), lv = lastVisit(R);
    var al = activeConds(R, ['allergy', 'intolerance']), meds = activeConds(R, ['medication']), cond = activeConds(R, ['condition']);
    var due = R.vaccines.filter(function (x) { var s = vacStatus(x); return s === 'over' || s === 'soon'; });
    var comps = v && v.reason ? [] : [], diagList = listOf('diagnosis'), diagSel = v && v.diagnosis ? String(v.diagnosis).split(/\s*;\s*/).filter(Boolean) : [];
    var vital = function (id, label, unit, value, step, zid) { return '<label class="vital"><span>' + label + '</span><div class="vi-in"><input id="' + id + '" type="number" step="' + step + '" inputmode="decimal" value="' + attr(value == null ? '' : value) + '" oninput="ttVitalsZ()"><em>' + unit + '</em></div><span class="vz" id="' + (zid || id + '-z') + '"></span></label>'; };
    var side = '<aside class="cw-side"><div class="cw-card"><div class="cw-who">' + avatar(k, '') + '<div><b>' + esc(kidName(k)) + '</b><small>' + esc([ageText(k.dob), k.sex].filter(Boolean).join(' · ')) + '</small></div></div>' +
      (al.length ? '<div class="cw-al">' + ic('alert') + ' ' + al.map(function (c) { return esc(c.name) + (c.severity ? ' (' + esc(c.severity) + ')' : ''); }).join(', ') + '</div>' : '<div class="cw-ok">' + ic('check') + ' No known allergy</div>') +
      '<dl class="kv"><dt>Weight</dt><dd>' + (lw ? esc(lw.g.weight_kg) + ' kg · P' + pctText(lw.z.wfa) + ' <span class="muted">' + esc(fmtDate(lw.g.measured_on)) + '</span>' : '—') + '</dd><dt>Height</dt><dd>' + (lh ? esc(lh.g.height_cm) + ' cm · P' + pctText(lh.z.lhfa) : '—') + '</dd>' +
      '<dt>Medications</dt><dd>' + (meds.length ? esc(meds.map(function (c) { return c.name + (c.detail ? ' ' + c.detail : ''); }).join('; ')) : '—') + '</dd><dt>Conditions</dt><dd>' + (cond.length ? esc(cond.map(function (c) { return c.name; }).join('; ')) : '—') + '</dd>' +
      '<dt>Vaccines due</dt><dd>' + (due.length ? esc(due.map(function (x) { return x.name; }).join('; ')) : 'none') + '</dd>' + (k.gestation_weeks && k.gestation_weeks < 37 ? '<dt>Born at</dt><dd>' + esc(k.gestation_weeks) + ' weeks (corrected age used)</dd>' : '') + '</dl></div>' +
      (lv && (!v || lv.id !== v.id) ? '<div class="cw-card"><b>Last visit · ' + esc(fmtDate(lv.scheduled_at)) + '</b><p class="muted">' + esc([lv.kind, lv.diagnosis && 'Dx: ' + lv.diagnosis, lv.plan && 'Plan: ' + lv.plan].filter(Boolean).join(' — ')) + '</p></div>' : '') + '</aside>';
    var main = '<div class="cw-main">' +
      '<section class="cw-sec"><h3><span class="n">1</span> Visit</h3>' + when + typeBlk + '</section>' +
      '<section class="cw-sec"><h3><span class="n">2</span> Measurements and vital signs <span class="hint">percentiles appear as you type</span></h3><div class="vitals">' +
        vital('vs-w', 'Weight', 'kg', vt.weight_kg, '0.01') + vital('vs-h', 'Length / height', 'cm', vt.height_cm, '0.1') + vital('vs-c', 'Head', 'cm', vt.head_cm, '0.1') + vital('vs-temp', 'Temperature', '°C', vt.temp_c, '0.1') +
        vital('vs-hr', 'Heart rate', '/min', vt.hr, '1') + vital('vs-rr', 'Breathing rate', '/min', vt.rr, '1') + vital('vs-spo2', 'SpO₂', '%', vt.spo2, '1') + '</div><p class="hint">Weight, length and head go into the growth chart.</p></section>' +
      '<section class="cw-sec"><h3><span class="n">3</span> Complaint and history</h3>' + chipSel('vs-cc', COMPLAINTS, v ? v.complaint ? [] : [] : comps, true) + area('vs-comp', 'Details', v ? v.complaint : '', 'What the parent reports: since when, how often, what helps…') + '</section>' +
      '<section class="cw-sec"><h3><span class="n">4</span> Examination</h3>' + phrases('vs-find', EXAM) + area('vs-find', 'Findings', v ? v.findings : '', 'Tap a phrase above, dictate or type') + '</section>' +
      '<section class="cw-sec"><h3><span class="n">5</span> Diagnosis <span class="hint">one or more</span></h3>' + chipSel('vs-dx', diagList.mine.concat(diagList.base), diagSel, true) + '</section>' +
      '<section class="cw-sec"><h3><span class="n">6</span> Plan and advice for the family</h3>' + phrases('vs-plan', PLAN) + area('vs-plan', 'Plan', v ? v.plan : '', 'Treatment, feeding advice, warning signs, follow-up') + '<p class="hint">Phrases are templates: check doses before saving.</p></section>' +
      '<section class="cw-sec"><h3><span class="n">7</span> Voice notes</h3><div class="cw-voicebar"><button type="button" class="btn p" id="cw-voice" onclick="ttVoice()">' + ic('mic') + ' <span>Record a voice note</span></button>' +
        '<label>Write the transcript into <select id="cw-into"><option value="vs-comp">History</option><option value="vs-find">Examination</option><option value="vs-plan">Plan</option></select></label></div>' +
        '<div id="cw-voices"></div><p class="hint">' + (SPEECH ? 'The recording is kept privately in the child\'s record (only their doctors can play it) and its text is written into the section you chose.' : 'Recording works here; automatic transcription needs Chrome, Edge or Safari.') + '</p></section>' +
      '<section class="cw-sec"><h3><span class="n">8</span> Next visit</h3><div class="seg" id="vs-nextseg">' + [['', 'None'], ['7', 'In 1 week'], ['14', 'In 2 weeks'], ['30', 'In 1 month'], ['91', 'In 3 months'], ['c', 'Pick a date']].map(function (o, i) { return '<button type="button" class="' + (i === 0 ? 'on' : '') + '" data-v="' + o[0] + '" onclick="ttNextPick(this)">' + o[1] + '</button>'; }).join('') + '</div>' +
        '<input id="vs-nextd" type="date" style="display:none;margin-top:8px;max-width:220px" min="' + today() + '"></section></div>';
    var html = '<form class="cw frm" onsubmit="return ttSaveVisit(event,\'' + (id || '') + '\',1)"><header class="cw-top"><div><span class="care-kicker dr">' + (v && v.status === 'done' ? 'Edit consultation' : 'Consultation') + '</span><h2>' + esc(kidName(k)) + '</h2></div>' +
      '<div class="cw-tools">' + (SPEECH ? '<label class="hint">Speech language <select id="cw-lang">' + LANGS.map(function (l) { return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join('') + '</select></label>' : '') +
      '<button type="button" class="btn o" onclick="ttCwClose()">Cancel</button><button type="submit" class="btn g">' + ic('check') + ' Save consultation</button></div></header>' +
      '<div class="cw-body">' + main + side + '</div></form>';
    closeDlg(); var d = document.createElement('div'); d.className = 'cw-wrap'; d.id = 'care-dlg'; d.innerHTML = html; document.body.appendChild(d); document.body.style.overflow = 'hidden';
    if (v && v.complaint) { /* keep chips empty; the text holds the history */ }
    ttVitalsZ();
  };
  window.ttCwClose = function () { if ((VN.list.length || VN.rec) && !confirm('Close without saving? The voice notes will be lost.')) return; if (VN.rec) try { VN.rec.stop(); } catch (e) {} stopDictation(); VN.list = []; document.body.style.overflow = ''; closeDlg(); };
  window.ttNextPick = function (b) { Array.prototype.forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); }); var d = document.getElementById('vs-nextd'); if (d && b.parentNode.id === 'vs-nextseg') d.style.display = b.dataset.v === 'c' ? 'block' : 'none'; };
  window.ttSaveVisit = async function (e, id, record) {
    e.preventDefault(); var btn = e.target.querySelector('button[type=submit]'); busy(btn, true); stopDictation();
    var at = new Date(val('vs-d') + 'T' + (val('vs-t') || '10:00')), kinds = chipVals('vs-kind');
    var row = { scheduled_at: at.toISOString(), duration_min: Number(val('vs-len')) || 20, kind: kinds.join(' + ') || 'Check-up', reason: val('vs-reason') };
    var newKinds = chipNew('vs-kind');
    if (record) {
      var vt = {}; [['weight_kg', 'vs-w'], ['height_cm', 'vs-h'], ['head_cm', 'vs-c'], ['temp_c', 'vs-temp'], ['hr', 'vs-hr'], ['rr', 'vs-rr'], ['spo2', 'vs-spo2']].forEach(function (p) { var n = num(p[1]); if (n != null) vt[p[0]] = n; });
      var cc = chipVals('vs-cc'), comp = val('vs-comp');
      Object.assign(row, { status: 'done', complaint: (cc.length ? cc.join(', ') + (comp ? '\n' : '') : '') + comp, findings: val('vs-find'), diagnosis: chipVals('vs-dx').join('; '), plan: val('vs-plan'), vitals: vt });
      if (!row.reason && cc.length) row.reason = cc.join(', ');
    }
    if (DR) { var L = Object.assign({}, S.me.lists || {}), changed = false;
      [['visit', newKinds], ['diagnosis', record ? chipNew('vs-dx') : []]].forEach(function (p) { p[1].forEach(function (x) { L[p[0]] = L[p[0]] || []; if (L[p[0]].indexOf(x) < 0) { L[p[0]].push(x); changed = true; } }); });
      if (changed) { var lr = await sb.from('tt_doctors').update({ lists: L }).eq('user_id', S.user.id).select('lists').single(); if (!lr.error) S.me.lists = lr.data.lists; } }
    var r = id ? await sb.from('tt_kid_visits').update(row).eq('id', id).select().single() : await sb.from('tt_kid_visits').insert(Object.assign({ kid_id: S.kidRow.id }, row)).select().single();
    if (r.error) { busy(btn, false); toast(r.error.message); return false; }
    var visitId = (r.data && r.data.id) || id;
    if (record && (row.vitals.weight_kg || row.vitals.height_cm || row.vitals.head_cm)) {
      var day = iso(at), dup = S.rec.growth.filter(function (g) { return g.measured_on === day && g.author_id === S.user.id; })[0];
      var gr = { measured_on: day, weight_kg: row.vitals.weight_kg || null, height_cm: row.vitals.height_cm || null, head_cm: row.vitals.head_cm || null };
      if (dup) await sb.from('tt_kid_growth').update(gr).eq('id', dup.id); else await sb.from('tt_kid_growth').insert(Object.assign({ kid_id: S.kidRow.id }, gr));
    }
    var failed = 0;
    for (var i = 0; record && i < VN.list.length; i++) {
      var n = VN.list[i], ext = /mp4|m4a|aac/.test(n.mime) ? 'm4a' : /ogg/.test(n.mime) ? 'ogg' : 'webm', path = S.kidRow.id + '/' + Date.now() + '-' + i + '.' + ext;
      var up = await sb.storage.from('care-voice').upload(path, n.blob, { contentType: n.mime || 'audio/webm' });
      if (up.error) { failed++; continue; }
      await sb.from('tt_kid_voice').insert({ kid_id: S.kidRow.id, visit_id: visitId, path: path, duration_s: n.sec, transcript: n.text || '' });
    }
    if (record) {
      var nb = document.querySelector('#vs-nextseg button.on'), nv = nb ? nb.dataset.v : '', nd = null;
      if (nv === 'c') nd = val('vs-nextd') ? new Date(val('vs-nextd') + 'T10:00') : null; else if (nv) { nd = addDays(at, Number(nv)); nd.setHours(at.getHours(), at.getMinutes(), 0, 0); }
      if (nd) await sb.from('tt_kid_visits').insert({ kid_id: S.kidRow.id, scheduled_at: nd.toISOString(), duration_min: 20, kind: 'Follow-up', reason: 'Follow-up of ' + (row.diagnosis || row.kind) });
    }
    VN.list = []; document.body.style.overflow = ''; closeDlg();
    toast(record ? (failed ? 'Consultation saved; ' + failed + ' voice note(s) could not be uploaded' : 'Consultation saved') : 'Visit scheduled: the family sees it now'); S.tab = 'visits'; await refreshKid();
    return false;
  };
  window.ttVisitStatus = function (id, st) { if (st === 'cancelled' && !confirm('Cancel this visit? The family will see it as cancelled.')) return; sb.from('tt_kid_visits').update({ status: st }).eq('id', id).then(async function (r) { if (r.error) return toast(r.error.message); toast('Visit ' + st); await refreshKid(); }); };
  /* calendar file (.ics) for a visit */
  window.ttIcs = function (id) {
    var all = (S.rec ? S.rec.visits : []).concat(S.agenda || []), v = all.filter(function (x) { return x.id === id; })[0]; if (!v) return;
    var k = (DR ? S.patients : S.kids).filter(function (x) { return x.id === v.kid_id; })[0] || S.kidRow || { first_name: '' };
    var s = new Date(v.scheduled_at), e = new Date(s.getTime() + (v.duration_min || 20) * 60000), f = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var dr = DR ? S.me : (S.myDoctors || []).filter(function (x) { return x.user_id === v.doctor_id; })[0] || {};
    var title = (DR ? k.first_name + ' ' + (k.last_name || '') + ' — ' : k.first_name + ' — ') + v.kind + (DR ? '' : ' with ' + (dr.full_name || 'the doctor'));
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tiny Tummy//Care//EN', 'BEGIN:VEVENT', 'UID:' + v.id + '@tinytummy', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(s), 'DTEND:' + f(e),
      'SUMMARY:' + title.replace(/[,;]/g, ' '), 'LOCATION:' + [dr.clinic_name, dr.clinic_address, dr.area].filter(Boolean).join(' ').replace(/[,;]/g, ' '), 'DESCRIPTION:' + (v.reason || '').replace(/[,;\n]/g, ' '),
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + title.replace(/[,;]/g, ' '), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'visit-' + iso(s) + '.ics'; a.click();
  };

  /* ════════ DOCTOR ════════ */
  async function bootDoctor() {
    var d = await sb.from('tt_doctors').select('*').eq('user_id', S.user.id).maybeSingle();
    S.me = d.data; setWho();
    if (!S.me) {
      var p = await sb.from('tt_parents').select('user_id').eq('user_id', S.user.id).maybeSingle();
      if (p.data) { APP.innerHTML = '<div class="care-card care-pending"><div class="big">' + ic('users') + '</div><h2>This is a family account</h2><p class="care-muted">Doctors need their own account. Sign out and create one with your professional email.</p><p class="care-acts" style="margin-top:14px;justify-content:center"><a class="care-btn g" href="family.html">Go to the family portal</a><button class="care-btn o" onclick="ttCareSignOut()">Sign out</button></p></div>'; return; }
      return doctorProfileForm(true);
    }
    if (S.me.status === 'pending') return doctorPending();
    if (S.me.status !== 'approved') { APP.innerHTML = '<div class="care-card care-pending"><div class="big">' + ic('clock') + '</div><h2>Your profile is ' + esc(S.me.status) + '</h2><p class="care-muted">' + esc(S.me.review_note || 'Please contact Tiny Tummy on WhatsApp +961 70 341 002 for details.') + '</p><p style="margin-top:14px"><button class="care-btn o" onclick="ttDrProfile()">Edit my profile</button></p></div>'; return; }
    await loadPatients(); dashboard();
  }
  window.ttDrGo = function (v, id) { window.scrollTo(0, 0); if (v === 'patient') return openPatient(id); document.body.classList.remove('th-girl', 'th-boy'); S.kidRow = null; dashboard(); };

  function doctorProfileForm(first) {
    var d = S.me || { full_name: (S.user.user_metadata || {}).full_name || (S.user.user_metadata || {}).name || '', specialty: 'Pediatrician', phone: '', whatsapp: '', email: S.user.email, clinic_name: '', clinic_address: '', area: '', lat: null, lng: null, license_no: '', languages: 'Arabic, English, French', bio: '' };
    S.pin = d.lat != null ? { lat: d.lat, lng: d.lng } : null;
    APP.innerHTML = (first ? '' : '<button class="care-back" onclick="ttDrBack()">← Back</button>') +
      '<div class="care-card"><span class="care-kicker dr">Doctor profile</span><h2>' + (first ? 'Tell parents about your practice' : 'Edit my profile') + '</h2>' +
      '<p class="care-muted" style="margin-bottom:14px">' + (first ? 'This is what parents see in the directory. Tiny Tummy checks your licence before your profile goes live.' : 'Changes show in the directory straight away.') + '</p>' +
      '<form class="care-form" onsubmit="return ttSaveDr(event,' + (first ? 'true' : 'false') + ')">' +
      '<div class="row"><label>Full name<input id="d-name" required value="' + attr(d.full_name) + '" placeholder="Dr …"></label><label>Specialty<select id="d-spec">' + SPECIALTIES.map(function (s) { return '<option' + (s === d.specialty ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="row"><label>Clinic phone<input id="d-phone" type="tel" value="' + attr(d.phone) + '" placeholder="+961 …" required></label><label>WhatsApp number<input id="d-wa" type="tel" value="' + attr(d.whatsapp) + '" placeholder="Same as phone if empty"></label></div>' +
      '<div class="row"><label>Clinic or hospital<input id="d-clinic" value="' + attr(d.clinic_name) + '"></label><label>Area<select id="d-area" required>' + areaOpts(d.area) + '</select></label></div>' +
      '<label>Clinic address<input id="d-addr" value="' + attr(d.clinic_address) + '" placeholder="Street, building, floor"></label>' +
      '<label>Clinic location <span class="hint" id="pin-txt">' + (S.pin ? 'Pinned (' + S.pin.lat.toFixed(4) + ', ' + S.pin.lng.toFixed(4) + ')' : 'Optional: while at your clinic, tap the button so parents nearby find you first.') + '</span><button type="button" class="care-btn o s" style="justify-self:start" onclick="ttPin()">Use my current location</button></label>' +
      '<div class="row"><label>Licence number (Order of Physicians)<input id="d-lic" value="' + attr(d.license_no) + '" required></label><label>Languages<input id="d-lang" value="' + attr(d.languages) + '"></label></div>' +
      '<label>About you<textarea id="d-bio" maxlength="800" placeholder="Your experience, hospital affiliations, approach to feeding…">' + esc(d.bio) + '</textarea></label>' +
      '<div class="care-acts"><button class="care-btn t" type="submit">' + (first ? 'Send for approval' : 'Save') + '</button>' + (first ? '' : '<button class="care-btn o" type="button" onclick="ttChangePass()">Change password</button>') + '</div></form></div>';
  }
  window.ttDrProfile = function () { doctorProfileForm(!S.me); };
  window.ttDrBack = function () { bootDoctor(); };
  window.ttPin = function () { if (!navigator.geolocation) return toast('Location is not available on this device'); navigator.geolocation.getCurrentPosition(function (p) { S.pin = { lat: p.coords.latitude, lng: p.coords.longitude }; var t = document.getElementById('pin-txt'); if (t) t.textContent = 'Pinned (' + S.pin.lat.toFixed(4) + ', ' + S.pin.lng.toFixed(4) + ')'; }, function () { toast('Location not allowed'); }, { enableHighAccuracy: true, timeout: 12000 }); };
  window.ttSaveDr = function (e, first) {
    e.preventDefault(); var btn = e.target.querySelector('button[type=submit]'); busy(btn, true);
    var row = { user_id: S.user.id, full_name: val('d-name'), specialty: val('d-spec'), phone: val('d-phone'), whatsapp: val('d-wa'), email: S.user.email, clinic_name: val('d-clinic'), clinic_address: val('d-addr'), area: val('d-area'), lat: S.pin ? S.pin.lat : null, lng: S.pin ? S.pin.lng : null, license_no: val('d-lic'), languages: val('d-lang'), bio: val('d-bio') };
    var q = S.me ? sb.from('tt_doctors').update(row).eq('user_id', S.user.id) : sb.from('tt_doctors').insert(row);
    q.select().single().then(function (r) { busy(btn, false); if (r.error) return toast(r.error.message); S.me = r.data; toast(first ? 'Sent for approval' : 'Saved'); bootDoctor(); });
    return false;
  };
  function doctorPending() {
    APP.innerHTML = '<div class="care-card care-pending"><div class="big">' + ic('clock') + '</div><h2>Thank you, ' + esc(S.me.full_name) + '</h2><p class="care-muted">Tiny Tummy is checking your details. Your profile appears in the directory as soon as it is approved, usually within one working day.</p>' +
      '<p class="care-muted" style="margin-top:8px">Questions? WhatsApp us on <a href="https://wa.me/' + TT_WA + '" target="_blank" rel="noopener">+961 70 341 002</a>.</p><p style="margin-top:16px"><button class="care-btn o" onclick="ttDrProfile()">Edit my profile</button></p></div>';
  }

  async function loadPatients() {
    var sh = await sb.from('tt_kid_doctors').select('*').eq('doctor_id', S.user.id).eq('status', 'active');
    S.dshares = sh.data || []; var ids = S.dshares.map(function (s) { return s.kid_id; });
    S.patients = []; S.parentsById = {}; S.agenda = []; S.pvisits = {}; S.pvax = {};
    if (ids.length) {
      var r = await Promise.all([sb.from('tt_kids').select('*').in('id', ids), sb.from('tt_kid_visits').select('*').in('kid_id', ids).order('scheduled_at'), sb.from('tt_kid_vaccines').select('id,kid_id,name,due_on,given_on').in('kid_id', ids).is('given_on', null)]);
      S.patients = r[0].data || [];
      (r[1].data || []).forEach(function (v) { (S.pvisits[v.kid_id] = S.pvisits[v.kid_id] || []).push(v); if (v.doctor_id === S.user.id) S.agenda.push(v); });
      (r[2].data || []).forEach(function (v) { (S.pvax[v.kid_id] = S.pvax[v.kid_id] || []).push(v); });
      var p = await sb.from('tt_parents').select('*').in('user_id', S.patients.map(function (x) { return x.parent_id; }));
      (p.data || []).forEach(function (x) { S.parentsById[x.user_id] = x; });
    }
    var dd = await sb.from('tt_doctors').select('user_id, full_name').eq('status', 'approved'); S.directory = dd.data || [];
  }
  function pNext(k) { var now = Date.now() - 3600e3; return (S.pvisits[k.id] || []).filter(function (v) { return v.status === 'scheduled' && new Date(v.scheduled_at).getTime() >= now; })[0]; }
  function pLast(k) { var l = (S.pvisits[k.id] || []).filter(function (v) { return v.status === 'done'; }); return l[l.length - 1]; }
  function pOverdue(k) { return (S.pvax[k.id] || []).filter(function (v) { return v.due_on && daysBetween(today(), v.due_on) < 0; }); }
  function dashboard() {
    document.body.classList.remove('th-girl', 'th-boy');
    var now = new Date(), t0 = dOnly(now), t1 = addDays(t0, 1), w1 = addDays(t0, 8);
    var sched = S.agenda.filter(function (v) { return v.status === 'scheduled'; });
    var todays = sched.filter(function (v) { var d = new Date(v.scheduled_at); return d >= t0 && d < t1; }), week = sched.filter(function (v) { var d = new Date(v.scheduled_at); return d >= t1 && d < w1; });
    var missed = sched.filter(function (v) { return new Date(v.scheduled_at) < addDays(t0, 0) ; });
    var overdue = S.patients.filter(function (k) { return pOverdue(k).length; });
    var kidOf = function (id) { return S.patients.filter(function (k) { return k.id === id; })[0] || { first_name: '?' }; };
    var kp = function (icon, v, l, sub, c) { return '<div class="kpi" style="--sc:' + c + '"><span class="oi">' + ic(icon) + '</span><div><b>' + v + '</b><small>' + l + '</small>' + (sub ? '<em>' + sub + '</em>' : '') + '</div></div>'; };
    var agendaRow = function (v) {
      var k = kidOf(v.kid_id), p = S.parentsById[k.parent_id] || {}, d = new Date(v.scheduled_at);
      return '<div class="agenda"><div class="when"><small>' + d.toLocaleDateString('en-GB', { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b><small>' + fmtTime(v.scheduled_at) + '</small></div><div><b>' + esc(kidName(k)) + '</b> <span class="muted">' + esc(ageShort(k.dob)) + '</span>' +
        ((k.allergies || []).length ? ' <span class="chip bad">' + ic('alert') + ' ' + esc(k.allergies.join(', ')) + '</span>' : '') + '<small>' + esc(v.kind + (v.reason ? ' — ' + v.reason : '') + ' · ' + v.duration_min + ' min · parent ' + (p.full_name || '')) + '</small></div>' +
        '<div class="care-acts"><button class="btn g s" onclick="ttDrOpenVisit(\'' + k.id + '\',\'' + v.id + '\')">' + ic('steth') + ' Start</button><button class="btn o s" onclick="ttDrGo(\'patient\',\'' + k.id + '\')">Chart</button>' + (p.phone ? '<a class="btn w s" target="_blank" rel="noopener" href="https://wa.me/' + digits(p.phone) + '?text=' + encodeURIComponent('Hello ' + (p.full_name || '') + ', a reminder of ' + k.first_name + '\'s visit on ' + fmtDT(v.scheduled_at) + '. ' + S.me.full_name) + '">' + ic('wa') + ' Remind</a>' : '') + '</div></div>';
    };
    var h = '<div class="hero" style="grid-template-columns:auto 1fr auto"><div class="av" style="background:var(--acc-soft);color:var(--acc-d)">' + esc(initials(S.me.full_name.replace(/^dr\.?\s*/i, ''))) + '</div><div><h1>' + esc(S.me.full_name) + '</h1><div class="age">' + esc(S.me.specialty) + '</div><div class="meta">' +
      (S.me.clinic_name ? '<span>' + ic('home') + ' ' + esc(S.me.clinic_name) + '</span>' : '') + (S.me.area ? '<span>' + ic('search') + ' ' + esc(S.me.area) + '</span>' : '') + '<span>' + ic('cal') + ' ' + esc(now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</span></div></div>' +
      '<div class="acts"><button class="btn o" onclick="ttDrLists()">' + ic('list') + ' My pick-lists</button><button class="btn o" onclick="ttDrProfile()">' + ic('user') + ' My profile</button></div></div>';
    h += '<div class="kpis">' + kp('users', S.patients.length, 'Patients', 'shared with you', 'var(--acc)') + kp('cal', todays.length, 'Today', todays[0] ? 'next ' + fmtTime(todays[0].scheduled_at) : 'no visit today', '#7a4aa8') +
      kp('clock', week.length, 'Next 7 days', 'scheduled visits', '#2f6fb0') + kp('syringe', overdue.length, 'Overdue vaccines', overdue.length ? 'patients to call' : 'all up to date', overdue.length ? '#b23a48' : '#2e8770') +
      kp('alert', S.patients.filter(function (k) { return (k.allergies || []).length; }).length, 'With allergies', 'flagged in the list', '#c98a1b') + '</div>';
    h += '<div class="g2"><div class="panel"><div class="ph"><h3>' + ic('cal') + ' Today</h3><span class="muted">' + todays.length + ' visit' + (todays.length === 1 ? '' : 's') + '</span></div>' + (todays.length ? todays.map(agendaRow).join('') : '<div class="empty">' + ic('cal') + 'No visit today.</div>') +
      (missed.length ? '<p class="muted" style="margin-top:8px">' + missed.length + ' past visit(s) still marked scheduled: open them to record or mark missed.</p>' : '') + '</div>' +
      '<div class="panel"><div class="ph"><h3>' + ic('clock') + ' Coming up</h3><span class="muted">next 7 days</span></div>' + (week.length ? week.map(agendaRow).join('') : '<div class="empty">' + ic('clock') + 'Nothing scheduled this week.</div>') + '</div></div>';
    if (overdue.length) h += '<div class="panel"><div class="ph"><h3>' + ic('syringe') + ' Overdue vaccines</h3></div>' + overdue.map(function (k) { var p = S.parentsById[k.parent_id] || {}, l = pOverdue(k); return '<div class="agenda">' + avatar(k, '') + '<div><b>' + esc(kidName(k)) + '</b><small>' + esc(l.map(function (v) { return v.name + ' (due ' + fmtDate(v.due_on) + ')'; }).join(' · ')) + '</small></div><div class="care-acts"><button class="btn o s" onclick="ttDrGoTab(\'' + k.id + '\',\'vaccines\')">Open</button>' + (p.phone ? '<a class="btn w s" target="_blank" rel="noopener" href="https://wa.me/' + digits(p.phone) + '?text=' + encodeURIComponent('Hello ' + (p.full_name || '') + ', ' + k.first_name + ' is due for: ' + l.map(function (v) { return v.name; }).join(', ') + '. Please call the clinic to book. ' + S.me.full_name) + '">' + ic('wa') + ' Remind</a>' : '') + '</div></div>'; }).join('') + '</div>';
    h += patientsPanel();
    APP.innerHTML = h; hydrate();
    var inp = document.getElementById('pq'); if (inp && S.pqFocus) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  function patientsPanel() {
    var q = (S.pq || '').toLowerCase(), f = S.pf || '', sort = S.ps || 'name', dir = S.pd || 1;
    var bands = { b0: [0, 182], b1: [182, 365], b2: [365, 730], b3: [730, 1826], b4: [1826, 99999] };
    var list = S.patients.filter(function (k) {
      var p = S.parentsById[k.parent_id] || {}, age = k.dob ? daysBetween(k.dob, new Date()) : -1;
      if (q && (kidName(k) + ' ' + (p.full_name || '') + ' ' + (p.phone || '') + ' ' + (k.allergies || []).join(' ')).toLowerCase().indexOf(q) < 0) return false;
      if (bands[f]) return age >= bands[f][0] && age < bands[f][1];
      if (f === 'allergy') return (k.allergies || []).length;
      if (f === 'novisit') return !pNext(k);
      if (f === 'vax') return pOverdue(k).length;
      return true;
    });
    var key = { name: function (k) { return kidName(k).toLowerCase(); }, age: function (k) { return k.dob ? -new Date(k.dob).getTime() : 0; }, last: function (k) { var v = pLast(k); return v ? v.scheduled_at : ''; }, next: function (k) { var v = pNext(k); return v ? v.scheduled_at : 'z'; } }[sort] || function (k) { return kidName(k); };
    list.sort(function (a, b) { var x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * dir; });
    var th = function (k, l) { return '<th class="sort" onclick="ttPs(\'' + k + '\')">' + l + (sort === k ? (dir > 0 ? ' ▲' : ' ▼') : '') + '</th>'; };
    return '<div class="panel"><div class="ph"><h3>' + ic('users') + ' My patients <span class="chip grey">' + list.length + (list.length !== S.patients.length ? ' of ' + S.patients.length : '') + '</span></h3></div>' +
      '<div class="bar"><input id="pq" placeholder="Search a child, parent, phone or allergy" value="' + attr(S.pq || '') + '" oninput="ttPq(this.value)"><select onchange="ttPf(this.value)"><option value="">All patients</option>' +
      [['b0', 'Under 6 months'], ['b1', '6–12 months'], ['b2', '1–2 years'], ['b3', '2–5 years'], ['b4', '5 years and over'], ['allergy', 'With allergies'], ['vax', 'Overdue vaccines'], ['novisit', 'No visit scheduled']].map(function (o) { return '<option value="' + o[0] + '"' + (f === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
      (list.length ? '<div class="tscroll"><table class="t"><thead><tr>' + th('name', 'Patient') + th('age', 'Age') + '<th>Allergies</th>' + th('last', 'Last visit') + th('next', 'Next visit') + '<th>Parent</th><th></th></tr></thead><tbody>' + list.map(function (k) {
        var p = S.parentsById[k.parent_id] || {}, lv = pLast(k), nv = pNext(k), ov = pOverdue(k).length;
        return '<tr class="click" onclick="ttDrGo(\'patient\',\'' + k.id + '\')"><td><span style="display:flex;gap:8px;align-items:center">' + avatar(k, '') + '<b>' + esc(kidName(k)) + '</b>' + (ov ? ' <span class="chip bad" title="Overdue vaccines">' + ic('syringe') + ' ' + ov + '</span>' : '') + '</span></td>' +
          '<td>' + esc(ageShort(k.dob)) + (k.sex ? ' <span class="muted">· ' + esc(k.sex) + '</span>' : '') + '</td><td>' + ((k.allergies || []).length ? k.allergies.map(function (a) { return '<span class="chip bad">' + esc(a) + '</span>'; }).join(' ') : '<span class="muted">none</span>') + '</td>' +
          '<td>' + (lv ? esc(fmtDate(lv.scheduled_at)) : '<span class="muted">—</span>') + '</td><td>' + (nv ? '<b>' + esc(fmtDT(nv.scheduled_at)) + '</b>' : '<span class="muted">—</span>') + '</td><td>' + esc(p.full_name || '') + '<div class="muted">' + esc(p.phone || '') + '</div></td>' +
          '<td onclick="event.stopPropagation()">' + (p.phone ? '<a class="btn w s" target="_blank" rel="noopener" href="https://wa.me/' + digits(p.phone) + '">' + ic('wa') + '</a>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">' + ic('users') + (S.patients.length ? 'No patient matches these filters.' : 'No patient yet. When a family shares their child\'s record with you, the child appears here.') + '</div>') + '</div>';
  }
  window.ttPq = function (v) { S.pq = v; S.pqFocus = true; dashboard(); };
  window.ttPf = function (v) { S.pf = v; S.pqFocus = false; dashboard(); };
  window.ttPs = function (k) { if (S.ps === k) S.pd = -(S.pd || 1); else { S.ps = k; S.pd = 1; } S.pqFocus = false; dashboard(); };
  async function openPatient(id, tab) {
    var k = S.patients.filter(function (x) { return x.id === id; })[0]; if (!k) return dashboard();
    S.kidRow = k; S.tab = tab || 'overview';
    APP.innerHTML = '<div class="panel"><p class="muted">Loading ' + esc(k.first_name) + '\'s chart…</p></div>';
    S.rec = await loadRecord(id); renderRecord();
  }
  window.ttDrGoTab = function (id, tab) { window.scrollTo(0, 0); openPatient(id, tab); };
  window.ttDrOpenVisit = async function (kid, vid) { await openPatient(kid, 'visits'); window.ttVisit(vid, 1); };
  window.ttBirth = function () {
    var k = S.kidRow;
    dlg('<h2>' + ic('child') + ' Birth details — ' + esc(k.first_name) + '</h2><form class="frm" onsubmit="return ttSaveBirth(event)"><div class="row4"><label>Weeks of pregnancy<input id="b-ga" type="number" min="22" max="44" value="' + attr(k.gestation_weeks || '') + '"></label><label>Birth weight (kg)<input id="b-bw" type="number" step="0.01" value="' + attr(k.birth_weight_kg || '') + '"></label><label>Birth length (cm)<input id="b-bl" type="number" step="0.1" value="' + attr(k.birth_length_cm || '') + '"></label><label>Blood type<select id="b-bt">' + ['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(function (b) { return '<option' + (b === (k.blood_type || '') ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select></label></div>' +
      '<p class="muted">Below 37 weeks, growth percentiles use the corrected age until 24 months. The name and birth date stay with the parent.</p><div class="care-acts"><button class="btn p" type="submit">' + ic('check') + ' Save</button><button class="btn o" type="button" onclick="ttCareClose()">Cancel</button></div></form>');
  };
  window.ttSaveBirth = function (e) { e.preventDefault(); sb.rpc('tt_doctor_update_kid', { p_kid: S.kidRow.id, p_birth_weight: num('b-bw'), p_birth_length: num('b-bl'), p_gestation: num('b-ga'), p_blood: val('b-bt') }).then(async function (r) { if (r.error) return toast(r.error.message); closeDlg(); toast('Saved'); await refreshKid(); }); return false; };
  window.ttDrLists = function () {
    var L = (S.me && S.me.lists) || {}, names = { allergy: 'Allergens', intolerance: 'Intolerances', condition: 'Conditions', medication: 'Medications', reaction: 'Reactions', visit: 'Visit types', diagnosis: 'Diagnoses' };
    dlg('<h2>' + ic('list') + ' My pick-lists</h2><p class="muted" style="margin-bottom:12px">Your own items appear first in every drop-down, above the standard list. Add them here or with "Other…" in any form.</p>' +
      Object.keys(names).map(function (k) { return '<div style="margin-bottom:12px"><b>' + names[k] + '</b><div class="picks" style="margin-top:6px">' + (L[k] || []).map(function (x) { return '<button type="button" class="mine" title="Remove" onclick="ttListDel(\'' + k + '\',\'' + js(x) + '\')">' + esc(x) + ' ' + ic('x') + '</button>'; }).join('') + '<button type="button" onclick="ttListAdd(\'' + k + '\')">' + ic('plus') + ' Add</button></div></div>'; }).join('') +
      '<div class="care-acts"><button class="btn o" onclick="ttCareClose()">Close</button></div>', true);
  };
  async function saveLists(L) { var r = await sb.from('tt_doctors').update({ lists: L }).eq('user_id', S.user.id).select('lists').single(); if (r.error) { toast(r.error.message); return; } S.me.lists = r.data.lists; window.ttDrLists(); }
  window.ttListAdd = function (k) { var v = prompt('New item:'); if (!v || !v.trim()) return; var L = Object.assign({}, S.me.lists || {}); L[k] = (L[k] || []).filter(function (x) { return x !== v.trim(); }).concat([v.trim()]); saveLists(L); };
  window.ttListDel = function (k, v) { var L = Object.assign({}, S.me.lists || {}); L[k] = (L[k] || []).filter(function (x) { return x !== v; }); saveLists(L); };

  /* printable summary of the child's record */
  window.ttPrint = function () {
    var k = S.kidRow, R = S.rec, rows = growthRows(k, R.growth), p = DR ? (S.parentsById[k.parent_id] || {}) : S.me;
    var cs = function (kinds) { var l = activeConds(R, kinds); return l.length ? l.map(function (c) { return '<li><b>' + esc(c.name) + '</b>' + (c.severity ? ' (' + esc(c.severity) + ')' : '') + (c.reaction ? ' — ' + esc(c.reaction) : '') + (c.detail ? ' — ' + esc(c.detail) : '') + '</li>'; }).join('') : '<li>None recorded</li>'; };
    var html = '<h1>' + esc(kidName(k)) + '</h1><p class="m">' + esc([k.sex, k.dob ? 'born ' + fmtDate(k.dob) + ' (' + ageText(k.dob) + ')' : '', k.gestation_weeks ? k.gestation_weeks + ' weeks at birth' : '', k.birth_weight_kg ? k.birth_weight_kg + ' kg at birth' : '', k.blood_type ? 'blood ' + k.blood_type : ''].filter(Boolean).join(' · ')) + '</p>' +
      '<p class="m">Parent: ' + esc([p.full_name, p.phone, p.area].filter(Boolean).join(' · ')) + '</p>' +
      '<h2>Allergies and intolerances</h2><ul>' + cs(['allergy', 'intolerance']) + '</ul><h2>Conditions</h2><ul>' + cs(['condition']) + '</ul><h2>Medications</h2><ul>' + cs(['medication']) + '</ul>' +
      '<h2>Growth (WHO percentiles)</h2><table><tr><th>Date</th><th>Age</th><th>Weight</th><th>%ile</th><th>Height</th><th>%ile</th><th>Head</th><th>%ile</th></tr>' + rows.slice(0, 12).map(function (r) { var g = r.g; return '<tr><td>' + fmtDate(g.measured_on) + '</td><td>' + (k.dob ? ageShortAt(k.dob, g.measured_on) : '') + '</td><td>' + (g.weight_kg != null ? g.weight_kg + ' kg' : '') + '</td><td>' + (g.weight_kg != null ? pctText(r.z.wfa) : '') + '</td><td>' + (g.height_cm != null ? g.height_cm + ' cm' : '') + '</td><td>' + (g.height_cm != null ? pctText(r.z.lhfa) : '') + '</td><td>' + (g.head_cm != null ? g.head_cm + ' cm' : '') + '</td><td>' + (g.head_cm != null ? pctText(r.z.hcfa) : '') + '</td></tr>'; }).join('') + '</table>' +
      '<h2>Vaccines</h2><table><tr><th>Vaccine</th><th>Due</th><th>Given</th></tr>' + R.vaccines.map(function (v) { return '<tr><td>' + esc(v.name) + '</td><td>' + fmtDate(v.due_on) + '</td><td>' + (v.given_on ? fmtDate(v.given_on) : '—') + '</td></tr>'; }).join('') + '</table>' +
      '<h2>Visits</h2>' + R.visits.slice(0, 8).map(function (v) { return '<p><b>' + fmtDT(v.scheduled_at) + ' — ' + esc(v.kind) + '</b> (' + v.status + ')' + (v.diagnosis ? '<br>Diagnosis: ' + esc(v.diagnosis) : '') + (v.plan ? '<br>Plan: ' + esc(v.plan) : '') + '</p>'; }).join('') +
      (R.notes.length ? '<h2>Notes</h2>' + R.notes.slice(0, 6).map(function (n) { return '<p><b>' + fmtDate(n.created_at) + '</b> — ' + esc(n.body) + '</p>'; }).join('') : '') +
      '<p class="m" style="margin-top:24px">' + (DR ? esc(S.me.full_name + ' · ' + S.me.specialty + (S.me.clinic_name ? ' · ' + S.me.clinic_name : '') + (S.me.phone ? ' · ' + S.me.phone : '')) : '') + ' · printed ' + fmtDate(new Date()) + ' from Tiny Tummy</p>';
    var w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print');
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(kidName(k)) + ' — summary</title><style>body{font-family:Helvetica,Arial,sans-serif;color:#17455e;margin:28px;font-size:12.5px}h1{font-size:22px;margin:0}h2{font-size:14px;margin:18px 0 6px;border-bottom:2px solid #f0b64b;padding-bottom:3px}.m{color:#64808e;margin:4px 0}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:4px 6px;border-bottom:1px solid #e7e1d2}th{font-size:10px;text-transform:uppercase;color:#64808e}ul{margin:4px 0 4px 18px}.np{margin-bottom:12px}@media print{.np{display:none}}</style></head><body><p class="np"><button onclick="print()">Print / Save as PDF</button></p>' + html + '</body></html>');
    w.document.close();
  };

  boot();
})();
