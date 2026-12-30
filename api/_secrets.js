// Kle ak modpas ou mete nan admin lan. Kle yo chifre (AES-256-GCM); modpas yo se yon anprent (scrypt) ki pa ka li ankò.
import crypto from 'node:crypto';
import { db, dbReady } from './_db.js';
const K = () => crypto.createHash('sha256').update('kovax-sele|' + (process.env.SUPABASE_SERVICE_ROLE_KEY || '')).digest();
export const seal = (t) => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', K(), iv), e = Buffer.concat([c.update(t, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), e]).toString('base64'); };
export const open = (s) => { const b = Buffer.from(s, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', K(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'); };
export const HIDDEN = ['_live', '_paypal', '_admin_pw', '_market_pw', '_push', '_vapid', '_market_prev', '_fx', '_wa_api'];
const C = {};
async function read(key, ms = 30e3) { if (!dbReady()) return null; const c = C[key]; if (c && Date.now() - c.at < ms) return c.v; const v = (await db(`settings?key=eq.${key}&select=value`))[0]?.value || null; C[key] = { at: Date.now(), v }; return v; }
async function write(key, value) { delete C[key]; if (value === null) await db(`settings?key=eq.${key}`, { method: 'DELETE' }); else await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key, value, updated_at: new Date().toISOString() } }); }
// ---- PayPal: paramèt sèvè a anvan, admin apre ----
export async function paypalSecret() {
  const e = String(process.env.PAYPAL_CLIENT_SECRET || '').trim(); if (e) return e;
  try { const v = await read('_paypal'); return v?.s ? open(v.s) : ''; } catch { return ''; }
}
export async function paypalInfo() { if (process.env.PAYPAL_CLIENT_SECRET) return { on: true, from: 'vercel' }; const v = await read('_paypal', 0).catch(() => null); return v ? { on: true, from: 'admin', at: v.at } : { on: false }; }
export const savePaypal = (secret) => write('_paypal', secret ? { s: seal(secret), at: new Date().toISOString() } : null);
// ---- Modpas ----
const eq = (a, b) => { const h = (x) => crypto.createHash('sha256').update(String(x)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const scr = (pw, salt) => new Promise((ok, no) => crypto.scrypt(String(pw).normalize('NFKC'), salt, 64, (e, k) => e ? no(e) : ok(k.toString('hex'))));
const envMark = (k) => crypto.createHmac('sha256', K()).update(String(process.env[k === '_admin_pw' ? 'ADMIN_PASSWORD' : 'MARKET_ADMIN_PASSWORD'] || '')).digest('hex').slice(0, 24);
// Si ou chanje modpas la nan paramèt sèvè a apre sa, se li ki pase (se fason pou antre si ou bliye modpas la)
async function stored(k) { const v = await read(k, 5e3); return v?.h && v.env === envMark(k) ? v : null; }
export async function login(kind, email, password) {
  const k = kind === 'market' ? '_market_pw' : '_admin_pw', mail = String(email || '').toLowerCase().trim(), v = await stored(k).catch(() => { throw new Error('Baz done a pa reponn. Eseye ankò.'); });
  const want = v?.email || (kind === 'market' ? process.env.MARKET_ADMIN_EMAIL || '' : process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com');
  if (v) return eq(mail, want.toLowerCase()) & eq(await scr(password || '', v.salt), v.h) ? true : false;
  const pw = kind === 'market' ? process.env.MARKET_ADMIN_PASSWORD : process.env.ADMIN_PASSWORD; return !!(pw && want && eq(mail, want.toLowerCase()) & eq(password || '', pw));
}
export async function setPassword(kind, password, email) {
  const p = String(password || ''); if (p.length < 10) throw new Error('Modpas la dwe gen omwen 10 karaktè.'); if (p.length > 200) throw new Error('Modpas la twò long.');
  if (/^(.)\1+$/.test(p) || /^(1234567890|password|kovax(academy)?\d{0,4}$)/i.test(p)) throw new Error('Modpas sa a twò fasil. Chwazi yon lòt.');
  const k = kind === 'market' ? '_market_pw' : '_admin_pw', salt = crypto.randomBytes(16).toString('hex'), at = Date.now(); if (kind === 'market' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) throw new Error('Mete yon email ki bon.');
  await write(k, { h: await scr(p, salt), salt, at, env: envMark(k), ...(kind === 'market' ? { email: String(email).toLowerCase().trim() } : {}) }); return at;
}
export const dropMarket = () => write('_market_pw', { at: Date.now() });
export async function pwInfo() { const a = await stored('_admin_pw'), m = await stored('_market_pw'); return { admin: a ? new Date(a.at).toISOString() : null, market: m ? { email: m.email, at: new Date(m.at).toISOString() } : process.env.MARKET_ADMIN_EMAIL ? { email: process.env.MARKET_ADMIN_EMAIL } : null }; }
// Lè modpas la chanje, tout ansyen koneksyon yo fini
export async function fresh(kind, iat) { const v = await read(kind === 'market' ? '_market_pw' : '_admin_pw', 5e3).catch(() => null); return !v?.at || +iat >= v.at; }
