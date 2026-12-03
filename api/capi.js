// Relais Conversions API (Meta) : reçoit les événements du site après consentement
// et les envoie à Meta côté serveur. Le jeton vit uniquement dans la variable
// d'environnement Vercel META_CAPI_TOKEN (jamais dans le code ni dans ce dossier).
const PIXEL_ID = '1752722625448113';
const API_VERSION = 'v23.0';
const ALLOWED = new Set(['PageView', 'Schedule', 'Lead', 'ViewContent', 'Contact']);
const ALLOWED_HOSTS = ['hellomedia-agency.com', 'www.hellomedia-agency.com'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).end(); return; }
  const token = process.env.META_CAPI_TOKEN;
  if (!token) { res.status(204).end(); return; }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || !ALLOWED.has(b.event_name) || typeof b.event_id !== 'string') { res.status(400).end(); return; }
  let host = '';
  try { host = new URL(b.event_source_url).hostname; } catch (e) { /* invalide */ }
  if (!ALLOWED_HOSTS.includes(host)) { res.status(204).end(); return; }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const user_data = { client_ip_address: ip || undefined, client_user_agent: req.headers['user-agent'] };
  if (typeof b.fbp === 'string' && b.fbp.length < 200) user_data.fbp = b.fbp;
  if (typeof b.fbc === 'string' && b.fbc.length < 500) user_data.fbc = b.fbc;
  const custom_data = {};
  if (b.custom_data && typeof b.custom_data === 'object') {
    for (const k of ['content_name', 'cta_position']) if (typeof b.custom_data[k] === 'string') custom_data[k] = b.custom_data[k].slice(0, 100);
  }
  const payload = { data: [{
    event_name: b.event_name,
    event_time: Math.floor(Date.now() / 1000),
    event_id: b.event_id.slice(0, 64),
    event_source_url: b.event_source_url,
    action_source: 'website',
    user_data,
    custom_data
  }] };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE;
  try {
    const r = await fetch(`https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch (e) {
    res.status(502).json({ ok: false });
  }
};
