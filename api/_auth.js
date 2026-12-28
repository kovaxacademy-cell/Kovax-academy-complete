import crypto from 'node:crypto';
// Kle siyati yo soti nan kle sèvè a (long, sekrè). Yo pa janm modpas la li menm, pou pèsonn pa ka devine l apati yon lyen.
const mix = (...x) => crypto.createHash('sha256').update(x.join('|')).digest('hex');
const secret = () => process.env.ADMIN_PASSWORD ? mix('kovax-admin', process.env.ADMIN_SECRET || '', process.env.ADMIN_PASSWORD, process.env.SUPABASE_SERVICE_ROLE_KEY || '') : '';
const linkKey = () => mix('kovax-lyen', process.env.ADMIN_SECRET || '', process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.ADMIN_PASSWORD || crypto.randomUUID());
export const linkSig = (p) => crypto.createHmac('sha256', linkKey()).update(p).digest('base64url');
const b64 = (s) => Buffer.from(s).toString('base64url');
const sig = (p) => crypto.createHmac('sha256', secret()).update(p).digest('base64url');
export const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

export function checkLogin(email, password) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const adminEmail = (process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com').toLowerCase();
  return same(String(email || '').toLowerCase().trim(), adminEmail) && same(password || '', pw);
}
export function makeToken(ttl = 12 * 3600e3, t) { const p = b64(JSON.stringify({ exp: Date.now() + ttl, t, n: crypto.randomBytes(8).toString('hex') })); return `${p}.${sig(p)}`; }
export function verifyToken(h = '', typ) {
  const t = String(h).replace(/^Bearer\s+/i, ''); const [p, s] = t.split('.');
  if (!p || !s || !secret() || !same(s, sig(p))) return false;
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return o.exp > Date.now() && o.t === typ; } catch { return false; }
}

// Lyen pèsonèl pou yon etidyan (peye pwochen mwa, kanpe)
export const signId = (id) => `${+id}.${linkSig('stu:' + +id).slice(0, 32)}`;
export const readId = (t) => { const [id, s] = String(t || '').split('.'); return /^\d+$/.test(id) && s && same(s, linkSig('stu:' + +id).slice(0, 32)) ? +id : 0; };
