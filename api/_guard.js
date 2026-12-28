// Pwoteksyon: limit kantite demann, demann ki soti sou sit la sèlman, ak netwayaj tèks
import crypto from 'node:crypto';
import { db, dbReady } from './_db.js';
const MEM = new Map();
export const ip = (req) => String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
const hash = (s) => crypto.createHash('sha256').update('kx:' + s).digest('hex').slice(0, 24);      // nou pa sere adrès IP a klè
export async function hit(key, secs, add = 1) {
  const k = key.split('|').map((x, i) => i ? hash(x) : x).join(':'), t = Date.now(); let m = MEM.get(k); if (!m || m.until < t) m = { n: 0, until: t + secs * 1000 }; m.n += add; MEM.set(k, m); if (MEM.size > 5000) MEM.clear();
  if (!dbReady()) return m.n;
  try { return Math.max(m.n, +(await db('rpc/kovax_hit', { method: 'POST', body: { p_k: k, p_secs: secs, p_add: add } })) || 0); } catch { return m.n; }
}
export function hitFast(key, secs) { const t = Date.now(); let m = MEM.get('f' + key); if (!m || m.until < t) m = { n: 0, until: t + secs * 1000 }; m.n++; if (MEM.size > 5000) MEM.clear(); MEM.set('f' + key, m); return m.n; }
export function sameSite(req) {              // navigatè a toujou voye Origin sou yon POST
  try { return new URL(req.headers.origin).host === String(req.headers['x-forwarded-host'] || req.headers.host).split(',')[0].trim(); } catch { return false; }
}
// Retounen true si demann nan bloke (repons lan deja ale)
export async function guard(req, res, name, max, secs = 3600, extra) {
  res.setHeader('Cache-Control', 'no-store');
  const no = (c, error) => { res.status(c).json({ ok: false, success: false, error }); return true; };
  if (req.method !== 'POST') return no(405, 'POST sèlman');
  if (!sameSite(req)) return no(403, 'Demann sa a pa soti sou sit la.');
  if (await hit(`${name}|${ip(req)}`, secs) > max) return no(429, 'Twòp demann. Tann yon ti moman epi eseye ankò.');
  if (extra && await hit(`${name}-x|${extra[0]}`, secs) > extra[1]) return no(429, 'Twòp demann. Tann yon ti moman epi eseye ankò.');
  return false;
}
export const cleanName = (v, n = 60) => String(v ?? '').replace(/[^\p{L}\p{M}\s'’.-]/gu, '').replace(/\.(?=\S)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const cleanText = (v, n = 80) => String(v ?? '').replace(/https?:\/\/\S*|www\.\S*|[<>]/gi, '').trim().slice(0, n);
export const jsonBody = (req) => { try { return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch { return {}; } };
export const isEmail = (v) => /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[a-z]{2,24}$/i.test(String(v || ''));
