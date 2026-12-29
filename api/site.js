// Endpoint piblik: ?a=settings | track | error | payment | page
import { db, dbReady } from './_db.js';
import { live, liveCheck } from './_live.js';
import { ppOn } from './_paypal.js';
import { enough, marketFee, marketPage, publicProducts, placeOrder, zelleSubmit, paypalOrder, payReady, ppCreate, ppCapture, settle } from './_market.js';
import { certView, daily, renewInfo, stopAuto, subRecord, setSchedule, subCreate, nice } from './_students.js';
import { rates } from './_fx.js';
import { kont } from './_kont.js';
import { nouvel } from './_nouvel.js';
import { temoSend, temoPublic } from './_temo.js';
import { visitAlert } from './_push.js';
import { readId } from './_auth.js';
import { esc } from './_resend.js';
import { hit, hitFast, ip, sameSite } from './_guard.js';
const LIM = { track: 400, error: 40, payment: 30, zelle: 15, order: 40, ppcreate: 40, ppcapture: 40, sched: 30, sub: 20, subcreate: 20, temo: 6, kont: 150 };
const cut = (v, n = 300) => String(v ?? '').slice(0, n);
const body = (req) => { try { return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch { return {}; } };
const device = (ua = '') => /ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop';

export default async function handler(req, res) {
  const a = req.query.a;
  try {
    if (a === 'livecheck') { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json({ ok: await liveCheck(req.query.h) }); }
    if (a === 'market') {
      const [products, fee, page] = await Promise.all([publicProducts(), marketFee(), marketPage().catch(() => ({}))]);
      res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');
      return res.status(200).json({ products, fee, page });
    }
    if (a === 'settings') {
      res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');
      if (!dbReady()) return res.status(200).json({ settings: {}, content: {} });
      const [s, c, ready] = await Promise.all([db('settings?select=key,value'), db('content?select=key,value'), payReady()]);
      return res.status(200).json({ payReady: ready, settings: Object.fromEntries(s.filter(x => !x.key.startsWith('_')).map(x => [x.key, x.value])), content: Object.fromEntries(c.map(x => [x.key, x.value])) });
    }
    if (a === 'fx') { res.setHeader('Cache-Control', 'private, max-age=21600'); const f = await rates(); return res.status(200).json({ country: cut(req.headers['x-vercel-ip-country'], 2), at: f.at, r: f.r }); }
    if (a === 'temo' && req.method === 'GET') { res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=300'); return res.status(200).json({ list: dbReady() ? await temoPublic() : [] }); }
    if (a === 'cron') { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json(await daily()); }      // sèvè a rele l chak jou
    if (a === 'cert') { res.setHeader('Cache-Control', 'no-store'); if (await hit(`cert|${ip(req)}`, 3600) > 60) return res.status(429).json({ ok: false, error: 'Twòp demann. Tann yon ti moman.' }); return res.status(200).json(await certView(req.query.n, req.query.k)); }
    if (a === 'renew') { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json(await renewInfo(req.query.t)); }
    if (a === 'stop') return stopPage(req, res);
    if (a === 'nouvel') return await nouvel(req, res);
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
    if (!Object.hasOwn(LIM, a)) return res.status(400).json({ ok: false });
    if (!sameSite(req)) return res.status(403).json({ ok: false, error: 'Demann sa a pa soti sou sit la.' });
    if (a === 'track' || a === 'error' ? hitFast(a + ip(req), 3600) > LIM[a] : await hit(`${a}|${ip(req)}`, 3600) > LIM[a]) return res.status(429).json({ ok: false, error: 'Twòp demann. Tann yon ti moman epi eseye ankò.' });
    const b = body(req), ua = cut(req.headers['user-agent'], 250);
    if (a === 'track') {
      const v = { path: cut(b.path, 200), vid: cut(b.vid, 40), sid: cut(b.sid, 40), ref: cut(b.ref, 200), country: cut(req.headers['x-vercel-ip-country'], 4), device: device(ua), ua };
      const alert = visitAlert(v).catch(() => {});
      try { await live('/visits', { method: 'POST', body: { ...v, ts: Date.now() }, ms: 3000 }); }      // Cloudflare D1
      catch { await db('visits', { method: 'POST', body: { path: v.path, visitor_id: v.vid, session_id: v.sid, referrer: v.ref, country: v.country, device: v.device, ua } }); }   // sekou: Supabase
      await alert;
    } else if (a === 'zelle') {
      return res.status(200).json(await zelleSubmit(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'temo') { return res.status(200).json(await temoSend(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'kont') { res.setHeader('Cache-Control', 'no-store'); return res.status(200).json(await kont(req, res, b));
    } else if (a === 'sched') { return res.status(200).json(await setSchedule(b));
    } else if (a === 'subcreate') { return res.status(200).json(await subCreate(b));
    } else if (a === 'sub') { return res.status(200).json(await saveSub(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'ppcreate') { return res.status(200).json(await ppCreate(b));
    } else if (a === 'ppcapture') { return res.status(200).json(await ppCapture(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'order') {
      return res.status(200).json(await placeOrder(b, cut(req.headers['x-vercel-ip-country'], 4)));
    } else if (a === 'error') {
      await db('errors', { method: 'POST', body: { kind: cut(b.kind, 30) || 'js', message: cut(b.message, 500), page: cut(b.page, 200), stack: cut(b.stack, 1500), ua } });
    } else if (a === 'payment') {
      if (/^I-/.test(b.ref || '')) return res.status(200).json(await saveSub(b, cut(req.headers['x-vercel-ip-country'], 4)));
      const amount = parseFloat(b.amount); const ref = cut(b.ref, 80) || null;
      const method = cut(b.method, 40) || 'paypal';
      let status = (/zelle/i.test(method) || b.status === 'pending') ? 'pending' : (b.status === 'failed' ? 'failed' : 'paid'), verified = false, short = '', paidAmount = isNaN(amount) ? null : amount;
      if (status === 'paid' && /^[A-Z0-9]{10,30}$/.test(ref || '') && await ppOn()) {      // PayPal verifye sou sèvè a
        try { const o = await paypalOrder(ref), got = (o.purchase_units || []).flatMap(u => u.payments?.captures || []).filter(c => c.status === 'COMPLETED').reduce((s, c) => s + +c.amount.value, 0); verified = o.status === 'COMPLETED' && got > 0; if (verified) paidAmount = got; else status = 'pending'; if (verified && !await enough(b.course, b.email, got)) { verified = false; status = 'pending'; short = 'Montan an pi piti pase pri kou a. Verifye l anvan ou konfime.'; } } catch { status = 'pending'; }
      } else if (status === 'paid') status = 'pending';      // san kle sekrè a, admin lan verifye l nan PayPal
      const before = ref ? await db(`payments?ref=eq.${encodeURIComponent(ref)}&select=id`) : [];
      await db('payments?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { method, status, amount: paidAmount, ref, email: cut(b.email, 120), name: cut(b.name, 120), course: cut(b.course, 60), country: cut(b.country, 60) || cut(req.headers['x-vercel-ip-country'], 4), ...(short ? { note: short } : {}) } });
      if (verified && !before.length) { const r = (await db(`payments?ref=eq.${encodeURIComponent(ref)}&select=*`))[0]; await settle(r); }
    } else return res.status(400).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch (e) { console.error('[site]', a, e.message); return res.status(200).json({ ok: false, error: /[a-z]:\/\/|PGRST|relation|column|permission|violates|fetch|JSON|undefined|supabase|token/i.test(e.message) ? 'Gen yon ti pwoblèm. Eseye ankò.' : e.message }); }   // pa janm kase sit la
}

async function saveSub(b, country) {
  const r = await subRecord(b, country); if (r.fresh && r.status === 'paid') await settle((await db(`payments?ref=eq.${r.ref}&select=*`))[0]); return r;
}
async function stopPage(req, res) {
  const id = readId(req.query.t), s = id && (await db(`students?id=eq.${id}&select=*`))[0]; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); let t, p, f = '';
  if (!s) { t = 'Lyen sa a pa bon'; p = 'Ekri nou sou kovaxacademy@gmail.com epi n ap ede ou.'; }
  else if (['kite', 'fini'].includes(s.status)) { t = 'Pa gen pèman aktif'; p = 'Pa gen okenn pèman otomatik ki aktif pou kou sa a.'; }
  else if (req.method === 'POST') { const how = await stopAuto(s, 'etidyan'); t = how === 'ok' ? 'Pèman otomatik yo kanpe' : 'Youn dènye etap'; p = how === 'ok' ? 'Nou p ap pran kòb sou kat ou ankò. Ou ka retounen nenpòt lè.' : 'Nou resevwa demann ou. Pou kanpe l touswit, louvri PayPal, ale nan Settings, Payments, Automatic payments, epi anile Kovax Academy.'; }
  else { t = 'Kanpe pèman otomatik yo?'; p = `Ou peye ${s.months_paid} sou ${s.months_total} mwa.${s.next_due ? ` Pwochen pèman an se ${nice(s.next_due)}.` : ''} Si ou kanpe, nou p ap pran kòb ankò, epi plas ou nan kou a ap fini.`; f = '<form method="post"><button>Wi, kanpe yo</button><a href="/">Non, kontinye</a></form>'; }
  return res.status(200).send(`<!doctype html><html lang="ht"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(t)}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#06091a;color:#fff;font:17px/1.6 Outfit,system-ui,sans-serif;padding:20px;box-sizing:border-box}main{max-width:480px}h1{font-size:28px;line-height:1.2;margin:0 0 12px}button,a{display:inline-block;min-height:48px;box-sizing:border-box;padding:11px 20px;border-radius:12px;font:600 16px Outfit,system-ui,sans-serif;margin:10px 10px 0 0;text-decoration:none;cursor:pointer}button{background:#fff;color:#06091a;border:0}a{color:#fff;border:1px solid rgba(255,255,255,.3)}</style><main><h1>${esc(t)}</h1><p>${esc(p)}</p>${f}</main></html>`);
}
