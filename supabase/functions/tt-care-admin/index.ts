// Tiny Tummy — doctor approval for the dashboard (staff only).
//   GET  ?action=doctors          every doctor with status, details and how many children they follow
//   POST ?action=set_status       { user_id, status: approved|rejected|suspended|pending, note }
// Both need the staff access code in the header x-tt-code (same code as the Shopify Store page).
import { createClient } from 'jsr:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, x-tt-code, authorization, apikey',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
async function sha256(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const code = (req.headers.get('x-tt-code') || '').trim();
  const { data: cfg } = await sb.from('tt_shopify_config').select('value').eq('key', 'access_code_hash').maybeSingle();
  if (!code || !cfg || (await sha256(code)) !== cfg.value) return json({ ok: false, error: 'access code required' }, 401);

  const action = new URL(req.url).searchParams.get('action') || 'doctors';
  if (action === 'doctors') {
    const { data, error } = await sb.from('tt_doctors').select('*').order('created_at', { ascending: false });
    if (error) return json({ ok: false, error: error.message }, 500);
    const { data: shares } = await sb.from('tt_kid_doctors').select('doctor_id').eq('status', 'active');
    const count: Record<string, number> = {};
    (shares || []).forEach((s: any) => { count[s.doctor_id] = (count[s.doctor_id] || 0) + 1; });
    return json({ ok: true, doctors: (data || []).map((d: any) => ({ ...d, patients: count[d.user_id] || 0 })) });
  }
  if (action === 'set_status' && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    if (!b.user_id || !['approved', 'rejected', 'suspended', 'pending'].includes(b.status)) return json({ ok: false, error: 'bad request' }, 400);
    const { data, error } = await sb.from('tt_doctors')
      .update({ status: b.status, review_note: String(b.note || '').slice(0, 500), reviewed_at: new Date().toISOString() })
      .eq('user_id', b.user_id).select('user_id, full_name, status').maybeSingle();
    if (error) return json({ ok: false, error: error.message }, 500);
    return json({ ok: true, doctor: data });
  }
  return json({ ok: false, error: 'unknown action' }, 400);
});
