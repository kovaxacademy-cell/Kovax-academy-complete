// Koneksyon ak Cloudflare Worker "kovax-live". Kle sekrè a kreye pou kont li epi li rete nan settings._live (pa janm piblik).
import crypto from 'node:crypto';
import { db, dbReady } from './_db.js';
export const LIVE_URL = (process.env.KOVAX_LIVE_URL || 'https://kovax-live.kovaxacademy.workers.dev').replace(/\/+$/, '');
export const MEDIA_URL = (process.env.KOVAX_MEDIA_URL || 'https://kovax-media.fortunestudio14.workers.dev').replace(/\/+$/, '');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
let KEY = null, R2 = { at: 0, on: false };
export async function liveKey() {
  if (KEY) return KEY;
  const read = async () => (await db('settings?key=eq._live&select=value'))[0]?.value?.key;
  let k = await read();
  if (!k) { await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { key: '_live', value: { key: crypto.randomBytes(32).toString('hex') } } }); k = await read(); }
  return (KEY = k);
}
export async function liveCheck(h) {
  if (!dbReady() || !/^[a-f0-9]{64}$/.test(String(h))) return false;
  return crypto.timingSafeEqual(Buffer.from(sha(await liveKey())), Buffer.from(String(h)));
}
export const media = (path, o) => live(path, { ...o, base: MEDIA_URL });
export async function live(path, { method = 'GET', body, ms = 4000, base = LIVE_URL } = {}) {
  const r = await fetch(base + path, { method, headers: { Authorization: 'Bearer ' + await liveKey(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(ms) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error('Cloudflare: ' + (j.error || r.status)); return j;
}
export async function r2On() {
  if (Date.now() - R2.at < 60e3) return R2.on;
  try { R2 = { at: Date.now(), on: (await media('/usage')).cap > 0 }; } catch { R2 = { at: Date.now(), on: false }; }
  return R2.on;
}
export async function r2Url(method, key, ttl) {
  const e = Date.now() + ttl, s = crypto.createHmac('sha256', sha(await liveKey())).update(`${method}:${key}:${e}`).digest('hex');
  return `${MEDIA_URL}/m/${key}?e=${e}&s=${s}`;
}
