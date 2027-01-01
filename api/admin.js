import { db, dbReady, keyInfo, uploadImage, signedUpload, mediaList, mediaDelete } from './_db.js';
import { live, media, r2On, r2Url, MEDIA_URL } from './_live.js';
import { fileLink, settle } from './_market.js';
import { sendCourseInfo } from './_mail.js';
import { admin as stu } from './_students.js';
import crypto from 'node:crypto';
import { hit, ip } from './_guard.js';
import { makeToken, verifyToken, tokenAt } from './_auth.js';
import { login, setPassword, dropMarket, pwInfo, fresh, savePaypal, paypalInfo, HIDDEN } from './_secrets.js';
import { newsAdmin } from './_nouvel.js';
import { temoAdmin } from './_temo.js';
import { pushActions } from './_push.js';
import { admin as waAdmin } from './_wa.js';
import { ppTest, ppReset, ppOn, payReady } from './_paypal.js';

const PAGES = ['index', 'paiement', 'enskripsyon', 'formulaire', 'merci', 'merci-peman', 'market', '404', 'kont', 'konfyans', 'nouvel', 'temwayaj', 'regleman', 'kou', 'en', 'aprann-angle', 'aprann-enfomatik', 'lekol-an-kreyol', 'pale-angle', 'app', 'fr', 'es', 'pt', 'lekol-ayisyen-usa', 'videyo', 'kiyes-nou-ye'];
const day = (d) => new Date(d).toISOString().slice(0, 10);
const enc = encodeURIComponent;

// Vizit yo rete nan Cloudflare D1. Si gen kèk ki te tonbe nan Supabase, yo kopye otomatikman (anyen pa efase).
async function visitStats(days, since) {
  try {
    let w = await live(`/stats?days=${days}`);
    const old = await db(`visits?select=*&id=gt.${+w.maxSrc || 0}&order=id.asc&limit=1000`);
    if (old.length) { await live('/visits', { method: 'POST', ms: 8000, body: old.map(x => ({ src: x.id, ts: Date.parse(x.created_at), path: x.path, vid: x.visitor_id, sid: x.session_id, ref: x.referrer, country: x.country, device: x.device, ua: x.ua })) }); w = await live(`/stats?days=${days}`); }
    return { ...w, source: 'cloudflare' };
  } catch (e) {
    const v = await db(`visits?select=created_at,path,visitor_id,country,device,referrer&created_at=gte.${since}&order=created_at.desc`, { all: true });
    const top = (k, n = 8) => Object.entries(v.reduce((m, x) => ((m[x[k] || '—'] = (m[x[k] || '—'] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, n);
    const d = {}; v.forEach(x => { const o = d[day(x.created_at)] ||= { views: 0, set: new Set() }; o.views++; o.set.add(x.visitor_id); });
    return { source: 'supabase', views: v.length, visitors: new Set(v.map(x => x.visitor_id)).size, perDay: Object.entries(d).map(([k, o]) => ({ d: k, views: o.views, visitors: o.set.size })), topPages: top('path'), topCountries: top('country', 30), devices: top('device', 4), referrers: top('referrer') };
  }
}

const recent = (req) => Date.now() - tokenAt(req.headers.authorization) < 10 * 60e3;
const actions = {
  ...stu, ...temoAdmin, ...newsAdmin, ...pushActions, ...waAdmin,
  secInfo: async (_b, req) => ({ paypal: { ...await paypalInfo(), ok: await payReady() }, pw: await pwInfo(), recent: recent(req) }),
  async paypalSave({ secret }) {
    const s = String(secret || '').trim(); if (!/^[A-Za-z0-9_-]{40,200}$/.test(s)) throw new Error('Kle a pa gen bon fòma. Kopye tout Secret la nan PayPal.');
    if (process.env.PAYPAL_CLIENT_SECRET) throw new Error('Gen yon kle nan paramèt sèvè a deja. Chanje l oswa retire l nan paramèt sèvè a.');
    const c = await ppTest(s); if (c === 401) throw new Error('PayPal refize kle a. Asire w ou nan Live, epi Secret la soti nan aplikasyon ki gen Client ID ki kòmanse ak AYHMI8sH.'); if (c !== 200) throw new Error('PayPal pa reponn kounye a. Eseye ankò.');
    await savePaypal(s); ppReset(); return { ok: true };
  },
  async paypalRemove() { await savePaypal(''); ppReset(); return { ok: true }; },
  async passwordSave({ kind, current, password, email }, req) {
    if (await hit(`pwset|${ip(req)}`, 900) > 12) throw new Error('Twòp esè. Tann 15 minit epi eseye ankò.');
    if (!recent(req) && !await login('admin', process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com', current)) throw new Error('Modpas aktyèl la pa bon. Ou ka soti epi konekte ankò ak Face ID tou.');
    await setPassword(kind === 'market' ? 'market' : 'admin', password, email); return kind === 'market' ? { ok: true } : { ok: true, token: makeToken() };
  },
  async marketRemove() { await dropMarket(); return { ok: true }; },
  async stats({ days = 30 }) {
    days = Math.min(365, Math.max(1, +days || 30));
    const since = new Date(Date.now() - days * 864e5).toISOString();
    const [w, p, mk, er] = await Promise.all([visitStats(days, since),
      db(`payments?select=created_at,amount,status,method&created_at=gte.${since}`, { all: true }),
      db(`market_orders?select=created_at,amount,status&created_at=gte.${since}`, { all: true }).catch(() => []),
      db(`errors?select=id&resolved=eq.false&created_at=gte.${new Date(Date.now() - 864e5).toISOString()}`)]);
    const by = Object.fromEntries(w.perDay.map(x => [x.d, x])), money = {}, today = day(Date.now());
    p.concat(mk).filter(x => x.status === 'paid').forEach(x => { const d = day(x.created_at); money[d] = (money[d] || 0) + (+x.amount || 0); });
    const sum = (l) => l.filter(x => x.status === 'paid').reduce((s, x) => s + (+x.amount || 0), 0), n = (l, s) => l.filter(x => x.status === s).length;
    const series = []; for (let i = days - 1; i >= 0; i--) { const d = day(Date.now() - i * 864e5); series.push({ d, views: by[d]?.views || 0, visitors: by[d]?.visitors || 0, money: money[d] || 0 }); }
    return { views: w.views, visitors: w.visitors, todayViews: by[today]?.views || 0, todayVisitors: by[today]?.visitors || 0,
      revenue: sum(p) + sum(mk), marketRevenue: sum(mk), marketPending: n(mk, 'unverified'), paid: n(p, 'paid') + n(mk, 'paid'), pending: n(p, 'pending'), failed: n(p, 'failed'),
      series, topPages: w.topPages, topCountries: w.topCountries, devices: w.devices, referrers: w.referrers, source: w.source, errors24h: er.length };
  },
  live: async () => live('/live'),
  async usage() {
    const [s, c, m] = await Promise.all([db('rpc/kovax_usage', { method: 'POST', body: {} }).catch(() => null), live('/usage').catch(() => null), media('/usage').catch(() => null)]);
    return { supabase: s, cloudflare: c, media: m };
  },
  payments: async ({ status }) => db(`payments?select=*&order=created_at.desc&limit=300${status ? `&status=eq.${enc(status)}` : ''}`),
  async paymentStatus({ id, status }) {
    const r = (await db(`payments?id=eq.${+id}&select=*`))[0]; if (r && status === 'paid' && r.status !== 'paid') return actions.confirmPayment({ id });
    return db(`payments?id=eq.${+id}`, { method: 'PATCH', body: { status } });
  },
  async confirmPayment({ id, resend }) {       // Zelle verifye: make l peye epi voye enfòmasyon kou a
    const r = (await db(`payments?id=eq.${+id}&select=*`))[0]; if (!r) throw new Error('Pèman an pa jwenn.');
    if (!resend) await db(`payments?id=eq.${+id}`, { method: 'PATCH', body: { status: 'paid' } });
    else if (r.status !== 'paid') throw new Error('Konfime pèman an anvan.');
    if (!resend) return settle({ ...r, status: 'paid' }, { quiet: true });
    const m = await sendCourseInfo(r); if (m.emailed) await db(`payments?id=eq.${+id}`, { method: 'PATCH', body: { info_sent_at: new Date().toISOString() } });
    return m;
  },
  async proofLink({ id }) { const r = (await db(`payments?id=eq.${+id}&select=proof`))[0]; if (!r?.proof) throw new Error('Pa gen prèv.'); return { url: await fileLink(r.proof, 1) }; },
  async saveCourseInfo({ info }) {
    const clean = Object.fromEntries(Object.entries(info || {}).slice(0, 60).map(([k, v]) => [String(k).slice(0, 60), String(v || '').slice(0, 4000)]));
    await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_course_info', value: clean, updated_at: new Date().toISOString() } }); return clean;
  },
  async addPayment(b) { const ref = b.ref || 'M' + crypto.randomBytes(6).toString('hex').toUpperCase(), paid = (b.status || 'paid') === 'paid'; await db('payments', { method: 'POST', body: { method: b.method || 'zelle', status: b.status || 'paid', amount: +b.amount, email: b.email, name: b.name, course: b.course, country: b.country || null, note: b.note || null, ref } }); if (paid && b.email && !/^TEST-/.test(ref)) await settle((await db(`payments?ref=eq.${enc(ref)}&select=*`))[0]); return { ok: true }; },
  async testVisits() {      // vizit fo pou eseye drapo yo sou dashboard (make ua='kovax-test')
    const C = ['HT', 'US', 'DO', 'CA', 'FR', 'BR', 'MX', 'GB', 'CL', 'BS'], rows = [];
    for (let i = 0; i < 24; i++) rows.push({ path: i % 3 ? '/' : '/market', vid: 'test' + (i % 9), sid: 't' + i, ref: i % 2 ? 'google.com' : '', country: C[i % C.length], device: i % 2 ? 'mobile' : 'desktop', ua: 'kovax-test' });
    await live('/visits', { method: 'POST', body: rows }); return { added: rows.length };
  },
  clearTests: async () => { await live('/clear-tests', { method: 'POST', body: {} }).catch(() => {}); await db('visits?ua=eq.kovax-test', { method: 'DELETE' }); await db('payments?ref=like.TEST-*', { method: 'DELETE' }); return { ok: true }; },
  errors: async ({ resolved = false }) => db(`errors?select=*&resolved=eq.${!!resolved}&order=created_at.desc&limit=200`),
  resolveErrors: async ({ id }) => db(id ? `errors?id=eq.${+id}` : 'errors?resolved=eq.false', { method: 'PATCH', body: { resolved: true } }),
  async getAll() {
    const [s, c, pg] = await Promise.all([db('settings?select=key,value'), db('content?select=key,value'), db('pages?select=slug,title,published,updated_at&order=updated_at.desc')]);
    return { settings: Object.fromEntries(s.filter(x => !HIDDEN.includes(x.key)).map(x => [x.key, x.value])), content: Object.fromEntries(c.map(x => [x.key, x.value])), pages: pg, staticPages: PAGES };
  },
  async saveSettings({ settings }) {
    const rows = Object.entries(settings).filter(([k]) => !k.startsWith('_')).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
    return db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: rows });
  },
  async saveContent({ items }) {            // items: {key: value}; value '' => retire modifikasyon an (retounen orijinal)
    const up = Object.entries(items).filter(([, v]) => v !== '' && v != null).map(([key, value]) => ({ key, value: String(value), updated_at: new Date().toISOString() }));
    const del = Object.entries(items).filter(([, v]) => v === '' || v == null).map(([k]) => k);
    if (up.length) await db('content?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: up });
    if (del.length) await db(`content?key=in.(${del.map(k => `"${k.replace(/"/g, '')}"`).join(',')})`, { method: 'DELETE' });
    return { saved: up.length, reset: del.length };
  },
  async uploadImage({ filename, data, type }) {
    const buf = Buffer.from(String(data).split(',').pop(), 'base64');
    if (buf.length > 3.5 * 1024 * 1024) throw new Error('Imaj twò gwo (max 3.5MB).');
    const ext = (filename.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
    const name = `${Date.now()}.${ext}`;
    if (await r2On()) { const r = await fetch(await r2Url('PUT', 'pub/' + name, 600e3), { method: 'PUT', headers: { 'Content-Type': type || 'image/png' }, body: buf }); if (!r.ok) throw new Error('Upload echwe (' + r.status + ').'); return { url: `${MEDIA_URL}/m/pub/${name}` }; }
    return { url: await uploadImage(name, buf, type || 'image/png') };
  },
  async signUpload({ filename, type }) {
    const ext = (String(filename).split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!/^(mp4|webm|mov|m4v|mp3|wav|ogg|m4a|png|jpe?g|webp|gif|svg|pdf)$/.test(ext)) throw new Error('Fòma pa aksepte (imaj, mp4, webm, mov, mp3, wav, ogg, pdf).');
    const name = `${Date.now()}.${ext}`;
    if (await r2On()) return { uploadUrl: await r2Url('PUT', 'pub/' + name, 3600e3), publicUrl: `${MEDIA_URL}/m/pub/${name}`, raw: true };
    return signedUpload(name);
  },
  async clonePage({ from, slug, title }, req) {         // kopye yon paj sit la kòm nouvo paj ak pwòp tèks pa li
    if (!PAGES.includes(from)) throw new Error('Paj orijinal la pa valid.');
    slug = String(slug).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '');
    const r = await fetch(`https://${req.headers.host}/${from === 'index' ? '' : from}`); if (!r.ok) throw new Error('Pa ka li paj la (HTTP ' + r.status + ').');
    const html = (await r.text()).replace(/data-(k|ki)="([^"]+)"/g, (_m, a, k) => `data-${a}="${slug}:${k}"`);
    return actions.savePage({ slug, title: title || slug, html, published: true });
  },
  messages: async () => db('messages?select=*&order=created_at.desc&limit=200'),
  msgRead: async ({ id }) => db(id ? `messages?id=eq.${+id}` : 'messages?read=eq.false', { method: 'PATCH', body: { read: true } }),
  msgDelete: async ({ id }) => db(`messages?id=eq.${+id}`, { method: 'DELETE' }),
  async pulse({ since }) {
    const s = since || new Date(Date.now() - 864e5).toISOString();
    const m = await db('messages?select=id,kind,name,body,created_at&read=eq.false&order=created_at.desc&limit=50').catch(() => []);
    const pays = await db(`payments?select=id,amount,name,status,course,method,proof,created_at&created_at=gt.${enc(s)}&order=created_at.desc&limit=5`).catch(() => []);
    const mk = await db(`market_orders?select=id,amount,name,status,items,method,proof,created_at&created_at=gt.${enc(s)}&order=created_at.desc&limit=5`).catch(() => []);
    pays.push(...mk.map(({ items, ...x }) => ({ ...x, course: (items || []).map(i => i.title).join(', '), market: true }))); for (const x of pays) x.proof = !!x.proof; pays.sort((a, b) => a.created_at < b.created_at ? 1 : -1);
    return { unread: m.length, latest: m.slice(0, 3), pays, now: new Date().toISOString() };
  },
  async listMedia() {
    const r2 = (await r2On()) ? (await media('/files')).map(k => ({ name: k, url: `${MEDIA_URL}/m/${k}` })) : [];
    return r2.concat(await mediaList());
  },
  deleteMedia: async ({ name }) => String(name).startsWith('pub/') ? media('/files?key=' + enc(name), { method: 'DELETE' }) : mediaDelete(name),
  getPage: async ({ slug }) => (await db(`pages?slug=eq.${enc(slug)}&select=*`))[0] || null,
  async savePage({ slug, title, html, published = true }) {
    slug = String(slug).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '');
    if (!slug || PAGES.includes(slug) || slug === 'admin') throw new Error('Slug envalid oswa rezève.');
    await db('pages?on_conflict=slug', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { slug, title, html, published, updated_at: new Date().toISOString() } });
    return { slug, url: `/p/${slug}` };
  },
  deletePage: async ({ slug }) => db(`pages?slug=eq.${enc(slug)}`, { method: 'DELETE' }),
  async health(_b, req) {
    const origin = `https://${req.headers.host}`; const checks = [];
    const env = (n, label, need = true) => checks.push({ name: label, ok: !!process.env[n], level: need ? 'erè' : 'avètisman', detail: process.env[n] ? 'mete' : `${n} manke nan paramèt sèvè a` });
    env('SUPABASE_URL', 'Supabase URL'); env('SUPABASE_SERVICE_ROLE_KEY', 'Supabase service key'); env('ADMIN_PASSWORD', 'Modpas admin');
    env('RESEND_API_KEY', 'Resend (email)', false);
    { const own = !!process.env.RESEND_API_KEY && !/resend\.dev/i.test(process.env.RESEND_FROM || ''); checks.push({ name: 'Email bay kliyan yo', ok: own, level: 'avètisman', detail: own ? 'info@kovaxacademy.com' : 'Yo pa ka pati: verifye kle Resend la nan paramèt sèvè a' }); }
    try { await live('/', { method: 'POST', ms: 12000, base: process.env.KOVAX_AI_URL || 'https://kovax-ai.kovaxacademy.workers.dev', body: { messages: [{ role: 'system', content: 'Reponn ak yon sèl mo: ok' }, { role: 'user', content: 'ok' }] } }); checks.push({ name: 'Chat AI (Shama)', ok: true, detail: 'aktif' }); } catch { checks.push({ name: 'Chat AI (Shama)', ok: false, level: 'avètisman', detail: 'AI a pa reponn kounye a: chat la sèvi ak repons prè yo' }); }
    { const ki = keyInfo(); checks.push({ name: 'Kle Supabase (ekri done)', ok: ki.ok, level: 'erè', detail: ki.detail }); }
    for (const t of ['settings', 'content', 'pages', 'visits', 'payments', 'errors', 'messages', 'market_products', 'market_orders', 'students', 'subscribers', 'news']) { try { await db(`${t}?select=*&limit=1`); checks.push({ name: `Tab ${t}`, ok: true, detail: 'egziste' }); } catch (e) { checks.push({ name: `Tab ${t}`, ok: false, level: 'erè', detail: /PGRST205|42P01/.test(e.message) ? 'MANKE → egzekite supabase-fix.sql' : e.message.slice(0, 120) }); } }
    try { await db('settings?select=key&limit=1'); checks.push({ name: 'Baz done Supabase', ok: true, detail: 'konekte' }); } catch (e) { checks.push({ name: 'Baz done Supabase', ok: false, level: 'erè', detail: e.message.slice(0, 160) }); }
    try { await live('/live'); const r2 = await r2On(); checks.push({ name: 'Cloudflare (an dirèk + vizit)', ok: true, detail: 'konekte' }, { name: 'Cloudflare R2 (fichye)', ok: r2, level: 'avètisman', detail: r2 ? 'aktif' : 'pa reponn: fichye yo ale nan Supabase' }); } catch (e) { checks.push({ name: 'Cloudflare (an dirèk + vizit)', ok: false, level: 'avètisman', detail: e.message.slice(0, 120) }); }
    { const p = await paypalInfo(), ok = p.on && await payReady(); checks.push({ name: 'Verifikasyon PayPal', ok, level: 'avètisman', fix: 'paypal', detail: ok ? 'aktif' : p.on ? 'PayPal pa aksepte kle a' : 'Mete kle sekrè PayPal la' }); }
    await Promise.all(PAGES.map(async (p) => {
      try { const r = await fetch(`${origin}/${p === 'index' ? '' : p}`, { redirect: 'follow' }); checks.push({ name: `Paj /${p === 'index' ? '' : p}`, ok: r.ok, level: 'erè', detail: `HTTP ${r.status}` }); }
      catch (e) { checks.push({ name: `Paj /${p}`, ok: false, level: 'erè', detail: e.message }); }
    }));
    for (const f of ['analytics.js', 'api/site?a=settings']) { try { const r = await fetch(`${origin}/${f}`); checks.push({ name: `/${f}`, ok: r.ok, level: 'erè', detail: `HTTP ${r.status}` }); } catch (e) { checks.push({ name: `/${f}`, ok: false, level: 'erè', detail: e.message }); } }
    return { checks, at: new Date().toISOString() };
  }
};


// ---- Face ID / Touch ID (WebAuthn / passkey) ----
const hostOf = (req) => String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
const getKeys = async () => (await db('settings?key=eq._passkeys&select=value'))[0]?.value || [];
const putKeys = (list) => db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_passkeys', value: list, updated_at: new Date().toISOString() } });
function clientCheck(req, b64, type) {
  const raw = Buffer.from(b64, 'base64url'), c = JSON.parse(raw.toString());
  if (c.type !== type) throw new Error('Rekèt Face ID pa valid.');
  if (c.origin !== `https://${hostOf(req)}`) throw new Error('Domèn pa matche (Face ID mare ak domèn kote ou anrejistre l la).');
  if (!verifyToken(Buffer.from(c.challenge, 'base64url').toString(), 'c')) throw new Error('Defi ekspire. Eseye ankò.');
  return raw;
}
const pk = {
  async passkeyOptions() { return { challenge: makeToken(120e3, 'c'), ids: (await getKeys()).map(k => k.id) }; },
  async passkeyRegister(b, req) {
    clientCheck(req, b.clientDataJSON, 'webauthn.create');
    crypto.createPublicKey({ key: Buffer.from(b.pub, 'base64'), format: 'der', type: 'spki' });   // verifye kle a valid
    const list = (await getKeys()).filter(k => k.id !== b.id).concat({ id: b.id, pub: b.pub, at: new Date().toISOString() });
    await putKeys(list); return { count: list.length };
  },
  async passkeyReset() { await putKeys([]); return { count: 0 }; },
  async passkeyLogin(b, req) {
    const k = (await getKeys()).find(x => x.id === b.id); if (!k) throw new Error('Face ID sa a pa anrejistre.');
    const cd = clientCheck(req, b.clientDataJSON, 'webauthn.get'), ad = Buffer.from(b.authenticatorData, 'base64url');
    const rp = crypto.createHash('sha256').update(hostOf(req).split(':')[0]).digest();
    if (!ad.subarray(0, 32).equals(rp) || !(ad[32] & 1)) throw new Error('Verifikasyon echwe.');
    const data = Buffer.concat([ad, crypto.createHash('sha256').update(cd).digest()]);
    const key = crypto.createPublicKey({ key: Buffer.from(k.pub, 'base64'), format: 'der', type: 'spki' });
    if (!crypto.verify('sha256', data, key, Buffer.from(b.signature, 'base64url'))) throw new Error('Siyati Face ID pa bon.');
    return { token: makeToken() };
  }
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST sèlman' });
  let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch {}
  try {
    if (b.action === 'login') {
      if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD pa mete nan paramèt sèvè a.' });
      if (await hit(`login|${ip(req)}`, 900, 0) >= 8) return res.status(429).json({ error: 'Twòp esè. Tann 15 minit epi eseye ankò.' });
      if (!await login('admin', b.email, b.password)) { await hit(`login|${ip(req)}`, 900); await new Promise(r => setTimeout(r, 900)); return res.status(401).json({ error: 'Email oswa modpas pa bon.' }); }
      return res.status(200).json({ token: makeToken() });
    }
    if (b.action === 'passkeyOptions' || b.action === 'passkeyLogin') {
      if (!dbReady()) return res.status(500).json({ error: 'Supabase pa konfigire.' });
      if (await hit(`face|${ip(req)}`, 900) > 40) return res.status(429).json({ error: 'Twòp esè. Tann 15 minit epi eseye ankò.' });
      try { return res.status(200).json({ data: await pk[b.action](b, req) }); } catch (e) { return res.status(400).json({ error: e.message }); }
    }
    if (!verifyToken(req.headers.authorization)) return res.status(401).json({ error: 'Sesyon fini. Konekte ankò.' });
    if (!await fresh('admin', tokenAt(req.headers.authorization))) return res.status(401).json({ error: 'Modpas la chanje. Konekte ankò.' });
    if (!dbReady() && b.action !== 'health') return res.status(500).json({ error: 'Supabase pa konfigire (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).' });
    const fn = (Object.hasOwn(actions, b.action) && actions[b.action]) || (b.action === 'passkeyRegister' || b.action === 'passkeyReset' ? (x, r) => pk[b.action](x, r) : null); if (!fn) return res.status(400).json({ error: 'Aksyon enkoni.' });
    return res.status(200).json({ data: await fn(b, req) });
  } catch (e) { return res.status(500).json({ error: e.message }); }
}
