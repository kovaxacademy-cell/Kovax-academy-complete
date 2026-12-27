// Endpoint piblik: ?a=settings | track | error | payment | page
import { db, dbReady } from './_db.js';
import { live, liveCheck } from './_live.js';
import { publicProducts, placeOrder, zelleSubmit, paypalOrder, payReady, ppCreate, ppCapture } from './_market.js';
import { sendCourseInfo } from './_mail.js';
const cut = (v, n = 300) => String(v ?? '').slice(0, n);
const body = (req) => { try { return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch { return {}; } };
const device = (ua = '') => /ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop';

export default async function handler(req, res) {
  const a = req.query.a;
  try {
    if (a === 'livecheck') { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json({ ok: await liveCheck(req.query.h) }); }
    if (a === 'market') {
      const products = await publicProducts();
      res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');
      return res.status(200).json({ products });
    }
    if (a === 'settings') {
      res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');
      if (!dbReady()) return res.status(200).json({ settings: {}, content: {} });
      const [s, c, ready] = await Promise.all([db('settings?select=key,value'), db('content?select=key,value'), payReady()]);
      return res.status(200).json({ payReady: ready, settings: Object.fromEntries(s.filter(x => !x.key.startsWith('_')).map(x => [x.key, x.value])), content: Object.fromEntries(c.map(x => [x.key, x.value])) });
    }
    if (a === 'page') {
      const rows = await db(`pages?slug=eq.${encodeURIComponent(cut(req.query.slug, 60))}&published=eq.true&select=title,html`);
      if (!rows?.length) return res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8').send('<h1>404</h1><a href="/">Retounen</a>');
      let h = rows[0].html;
      if (!/analytics\.js/.test(h)) h = h.replace(/<\/body>/i, '<script defer src="/analytics.js"></script></body>') + (/<\/body>/i.test(h) ? '' : '<script defer src="/analytics.js"></script>');
      res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 's-maxage=20');
      return res.status(200).send(h);
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false });
    if (!dbReady()) return res.status(200).json({ ok: false, reason: 'db' });
    const b = body(req), ua = cut(req.headers['user-agent'], 250);
    if (a === 'track') {
      const v = { path: cut(b.path, 200), vid: cut(b.vid, 40), sid: cut(b.sid, 40), ref: cut(b.ref, 200), country: cut(req.headers['x-vercel-ip-country'], 4), device: device(ua), ua };
      try { await live('/visits', { method: 'POST', body: { ...v, ts: Date.now() }, ms: 3000 }); }      // Cloudflare D1
      catch { await db('visits', { method: 'POST', body: { path: v.path, visitor_id: v.vid, session_id: v.sid, referrer: v.ref, country: v.country, device: v.device, ua } }); }   // sekou: Supabase
    } else if (a === 'zelle') {
      return res.status(200).json(await zelleSubmit(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'ppcreate') { return res.status(200).json(await ppCreate(b));
    } else if (a === 'ppcapture') { return res.status(200).json(await ppCapture(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'order') {
      return res.status(200).json(await placeOrder(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'error') {
      await db('errors', { method: 'POST', body: { kind: cut(b.kind, 30) || 'js', message: cut(b.message, 500), page: cut(b.page, 200), stack: cut(b.stack, 1500), ua } });
    } else if (a === 'payment') {
      const amount = parseFloat(b.amount); const ref = cut(b.ref, 80) || null;
      const method = cut(b.method, 40) || 'paypal';
      let status = (/zelle/i.test(method) || b.status === 'pending') ? 'pending' : (b.status === 'failed' ? 'failed' : 'paid'), verified = false, paidAmount = isNaN(amount) ? null : amount;
      if (status === 'paid' && process.env.PAYPAL_CLIENT_SECRET && /^[A-Z0-9]{10,30}$/.test(ref || '')) {      // PayPal verifye sou sèvè a
        try { const o = await paypalOrder(ref), got = (o.purchase_units || []).flatMap(u => u.payments?.captures || []).filter(c => c.status === 'COMPLETED').reduce((s, c) => s + +c.amount.value, 0); verified = o.status === 'COMPLETED' && got > 0; if (verified) paidAmount = got; else status = 'pending'; } catch { status = 'pending'; }
      }
      const before = ref ? await db(`payments?ref=eq.${encodeURIComponent(ref)}&select=id`) : [];
      await db('payments?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { method, status, amount: paidAmount, ref, email: cut(b.email, 120), name: cut(b.name, 120), course: cut(b.course, 60), country: cut(b.country, 60) || cut(req.headers['x-vercel-ip-country'], 4) } });
      if (verified && !before.length) { const r = (await db(`payments?ref=eq.${encodeURIComponent(ref)}&select=*`))[0]; const m = await sendCourseInfo(r).catch(() => ({})); if (m.emailed) await db(`payments?id=eq.${r.id}`, { method: 'PATCH', body: { info_sent_at: new Date().toISOString() } }); }
    } else return res.status(400).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(200).json({ ok: false, error: e.message }); }   // pa janm kase sit la
}
