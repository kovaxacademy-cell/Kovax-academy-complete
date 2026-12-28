// Koneksyon ak PayPal (kle sekrè a soti nan paramèt sèvè a, oswa chifre nan admin lan)
import { paypalSecret } from './_secrets.js';
export const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || 'AYHMI8sH7vnVlOa8WDRSyH85V31GK_z7x8_NjjW7Dt2umkAgu2MSSGgLap1KEVcdil3-roUfIqVhctrZ';
const ppBase = () => process.env.PAYPAL_API_BASE || (process.env.PAYPAL_ENV === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com');
export const ppOn = async () => !!(await paypalSecret());
export function ppReset() { TOK = { v: '', exp: 0 }; READY = { at: 0, ok: false }; }
// Eseye yon kle anvan nou sove l. Li dwe soti nan menm aplikasyon ak Client ID sit la.
export async function ppTest(secret) {
  const r = await fetch(ppBase() + '/v1/oauth2/token', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${PAYPAL_CLIENT_ID}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' }); return r.status;
}
let TOK = { v: '', exp: 0 }, READY = { at: 0, ok: false };
export async function ppToken() {
  if (TOK.exp > Date.now()) return TOK.v;
  const t = await fetch(ppBase() + '/v1/oauth2/token', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${PAYPAL_CLIENT_ID}:${await paypalSecret()}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' });
  if (!t.ok) throw new Error('PayPal pa aksepte kle a.');
  const j = await t.json(); TOK = { v: j.access_token, exp: Date.now() + Math.max(60, (j.expires_in || 600) - 120) * 1000 }; return TOK.v;
}
// Chan kat yo sou paj la bezwen kle sekrè PayPal la. San li, sit la montre bouton kat PayPal la.
export async function payReady() {
  if (!await ppOn()) return false;
  if (Date.now() - READY.at < 600e3 && READY.at) return READY.ok;
  try { await ppToken(); READY = { at: Date.now(), ok: true }; } catch { READY = { at: Date.now() - 540e3, ok: false }; } return READY.ok;
}
export async function pp(path, { method = 'GET', body, rid } = {}) {
  const h = { Authorization: 'Bearer ' + await ppToken(), 'Content-Type': 'application/json', Prefer: 'return=representation' }; if (rid) h['PayPal-Request-Id'] = rid;
  const r = await fetch(ppBase() + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) };
}
