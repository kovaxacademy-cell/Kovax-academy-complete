// Alèt sou telefòn ak òdinatè admin lan (Web Push). Mesaj yo chifre (RFC 8291) epi siyen (VAPID); pa gen sèvis peye.
import crypto from 'node:crypto';
import { db, dbReady } from './_db.js';
import { seal, open } from './_secrets.js';
import { hit } from './_guard.js';
const b64 = (b) => Buffer.from(b).toString('base64url'), un = (s) => Buffer.from(String(s || ''), 'base64url');
// Se sèlman vrè sèvis alèt navigatè yo nou aksepte
const HOST = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
const okUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && !x.port && HOST.test(x.hostname); } catch { return false; } };
const get = async (k) => (await db(`settings?key=eq.${k}&select=value`))[0]?.value;
const put = (key, value) => db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key, value, updated_at: new Date().toISOString() } });
let KEYS = null, SUBS = { at: 0, v: [] };
async function keys() {
  if (KEYS) return KEYS; let v = await get('_vapid');
  if (!v) { const k = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' }); await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { key: '_vapid', value: { s: seal(JSON.stringify(k)) } } }); v = await get('_vapid'); }
  const jwk = JSON.parse(open(v.s)); return (KEYS = { priv: crypto.createPrivateKey({ key: jwk, format: 'jwk' }), pub: b64(Buffer.concat([Buffer.from([4]), un(jwk.x), un(jwk.y)])) });
}
async function subs(ms = 30e3) { if (Date.now() - SUBS.at < ms) return SUBS.v; SUBS = { at: Date.now(), v: (await get('_push'))?.list || [] }; return SUBS.v; }
async function save(list) { SUBS = { at: Date.now(), v: list }; await put('_push', { list }); }
export function encrypt(sub, text) {
  const ua = un(sub.p256dh), auth = un(sub.auth), e = crypto.createECDH('prime256v1'), me = e.generateKeys(), salt = crypto.randomBytes(16);
  const kdf = (ikm, s, info, n) => Buffer.from(crypto.hkdfSync('sha256', ikm, s, info, n));
  const ikm = kdf(e.computeSecret(ua), auth, Buffer.concat([Buffer.from('WebPush: info\0'), ua, me]), 32);
  const c = crypto.createCipheriv('aes-128-gcm', kdf(ikm, salt, 'Content-Encoding: aes128gcm\0', 16), kdf(ikm, salt, 'Content-Encoding: nonce\0', 12));
  const head = Buffer.alloc(21); salt.copy(head); head.writeUInt32BE(4096, 16); head[20] = 65;
  return Buffer.concat([head, me, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
async function one(sub, msg) {
  const k = await keys(), h = b64('{"typ":"JWT","alg":"ES256"}') + '.' + b64(JSON.stringify({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'mailto:kovaxacademy@gmail.com' }));
  const jwt = h + '.' + b64(crypto.sign('sha256', Buffer.from(h), { key: k.priv, dsaEncoding: 'ieee-p1363' }));
  const r = await fetch(sub.endpoint, { method: 'POST', redirect: 'error', headers: { Authorization: `vapid t=${jwt}, k=${k.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '1800', Urgency: 'high' }, body: encrypt(sub, JSON.stringify(msg)), signal: AbortSignal.timeout(5000) });
  return r.status;
}
export async function pushAll(msg, only) {
  const list = (await subs(only ? 0 : 30e3)).filter(s => !only || s.endpoint === only); if (!list.length) return { sent: 0, codes: [] };
  const codes = await Promise.all(list.map(s => one(s, msg).catch(() => 0))), dead = list.filter((_s, i) => codes[i] === 404 || codes[i] === 410).map(s => s.endpoint);
  if (dead.length) await save((await subs(0)).filter(s => !dead.includes(s.endpoint)));
  return { sent: codes.filter(c => c >= 200 && c < 300).length, codes };
}
const CN = { HT: 'Ayiti', DO: 'Repiblik Dominikèn', US: 'Etazini', CA: 'Kanada', FR: 'Frans', BR: 'Brezil', CL: 'Chili', MX: 'Meksik', ES: 'Espay', GP: 'Gwadloup', MQ: 'Matinik', GF: 'Giyàn', BS: 'Bahamas', TC: 'Turks ak Caicos', PR: 'Pòtoriko', CU: 'Kiba', JM: 'Jamayik' };
const PG = { '/': 'Akèy', '/market': 'Market', '/enskripsyon': 'Enskripsyon', '/formulaire': 'Fòm enskripsyon', '/paiement': 'Pèman', '/kou': 'Kou yo', '/regleman': 'Règleman', '/app': 'App la', '/setifika': 'Sètifika', '/temwayaj': 'Temwayaj', '/konfyans': 'Konfyans', '/en': 'Paj anglè' };
const land = (c) => { if (CN[c]) return CN[c]; try { return /^[A-Z]{2}$/.test(c) ? new Intl.DisplayNames(['fr'], { type: 'region' }).of(c) : ''; } catch { return ''; } };
const src = (r) => !r || /kovaxacademy|vercel/.test(r) ? '' : /google/.test(r) ? 'Google' : /facebook|fb\./.test(r) ? 'Facebook' : /instagram/.test(r) ? 'Instagram' : /tiktok/.test(r) ? 'TikTok' : /whatsapp|wa\.me/.test(r) ? 'WhatsApp' : /youtu/.test(r) ? 'YouTube' : r.replace(/^www\./, '').slice(0, 40);
export const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|externalhit|inspectiontool|monitor|python|curl|wget/i;
// Yon sèl alèt pou chak vizit, pa plis pase 40 nan yon èdtan
export async function visitAlert(v) {
  if (!dbReady() || !v.sid || v.sid === 'na' || BOT.test(v.ua) || !(await subs()).length) return;
  if (await hit(`pv|${v.sid}`, 43200) !== 1 || await hit('pvall|x', 3600) > 40) return;
  const dev = { mobile: 'telefòn', tablet: 'tablèt', desktop: 'òdinatè' }[v.device], from = src(v.ref);
  await pushAll({ title: 'Yon moun antre sou sit la', body: [land(v.country), dev, 'paj ' + (PG[v.path] || v.path), from && 'soti sou ' + from].filter(Boolean).join(' · '), url: '/admin', tag: 'v' + v.sid });
}
export const pushActions = {
  async pushInfo() { return { key: (await keys()).pub, devices: (await subs(0)).map(s => ({ id: crypto.createHash('sha256').update(s.endpoint).digest('hex').slice(0, 16), name: s.name, at: s.at })) }; },
  async pushOn({ sub, name }) {
    const k = sub?.keys || {}; if (!okUrl(sub?.endpoint) || un(k.p256dh).length !== 65 || un(k.auth).length !== 16) throw new Error('Navigatè sa a pa bay yon bon adrès alèt.');
    const L = (await subs(0)).filter(s => s.endpoint !== sub.endpoint).concat({ endpoint: sub.endpoint, p256dh: k.p256dh, auth: k.auth, name: String(name || 'Aparèy').slice(0, 40), at: new Date().toISOString() }).slice(-10); await save(L);
    return pushActions.pushTest({ endpoint: sub.endpoint });
  },
  async pushOff({ endpoint }) { await save((await subs(0)).filter(s => s.endpoint !== endpoint)); return { ok: true }; },
  async pushTest({ endpoint }) { const r = await pushAll({ title: 'Alèt yo mache', body: 'W ap resevwa yon mesaj konsa chak fwa yon moun antre sou sit la.', url: '/admin', tag: 'test' }, endpoint); if (!r.sent) throw new Error('Alèt la pa pati (' + (r.codes[0] ?? 'pa gen aparèy') + '). Eseye ankò.'); return r; }
};
