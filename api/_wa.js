// Alèt sou WhatsApp mèt lekòl la sèlman (WhatsApp Cloud API). Kle a chifre; elèv yo pa janm resevwa anyen isit la.
import { db, dbReady } from './_db.js';
import { seal, open } from './_secrets.js';
const G = process.env.WA_API || 'https://graph.facebook.com/v23.0', OLD = 'kovax_alet';
// Meta pa livre modèl "marketing" sou nimewo USA. Se yon modèl "utility" ki apwouve sèlman nou itilize; sinon, mesaj senp lan.
const EX = ['Paiement enregistré', 'Marie Joseph', '+1 809 555 0100', 'marie@example.com', 'Reçu 1042, 45.00 USD'];
const MODELS = [
  { name: 'kovax_avis_dossier', language: 'fr', text: 'Mise à jour du dossier dans votre compte administrateur.\n\nÉvénement : {{1}}\nNom : {{2}}\nTéléphone : {{3}}\nEmail : {{4}}\nDétails : {{5}}\n\nCeci est une notification automatique de votre compte.' },
  { name: 'kovax_account_update', language: 'en_US', text: 'Your administrator account has a new record update.\n\nEvent: {{1}}\nName: {{2}}\nPhone: {{3}}\nEmail: {{4}}\nDetails: {{5}}\n\nThis is an automatic notification about your account.' }];
let M = null, mAt = 0;
// Ki modèl ki bon kounye a. make = kreye sa ki manke yo.
async function models(token, waba, make, max = 6e5) {
  if (M?.use && !make && Date.now() - mAt < max) return M;
  const get = () => call(token, `/${waba}/message_templates?fields=name,status,category,language&limit=100`); let r = await get(); if (!r.ok) return { code: r.code, err: r.err, use: null, st: '' };
  let L = r.j.data || [], err = '';
  if (make) { let n = 0; for (const m of MODELS) if (!L.some(x => x.name === m.name)) { const b = await call(token, `/${waba}/message_templates`, { name: m.name, language: m.language, category: 'UTILITY', components: [{ type: 'BODY', text: m.text, example: { body_text: [EX] } }] }); if (b.ok) n++; else err = b.err; } if (n) { r = await get(); L = r.j.data || L; } }
  const mine = L.filter(x => MODELS.some(m => m.name === x.name) || x.name === OLD), ut = mine.filter(x => x.category === 'UTILITY'), use = ut.find(x => x.status === 'APPROVED') || null;
  M = { use, st: use ? 'APPROVED' : ut.some(x => x.status === 'PENDING') ? 'PENDING' : mine.some(x => x.status === 'APPROVED') ? 'MARKETING' : mine.length ? 'REJECTED' : 'MISSING', err }; mAt = Date.now(); return M;
}
let C = null, at = 0;
async function cfg(max = 60e3) { if (C && Date.now() - at < max) return C; const r = Object.fromEntries((await db('settings?key=in.(_wa,_wa_api,_wa_ids)&select=key,value')).map(x => [x.key, x.value])); C = { num: r._wa?.num || '', api: r._wa_api || null, ids: r._wa_ids || null }; at = Date.now(); return C; }
const put = async (value) => { C = null; if (value) await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_wa_api', value, updated_at: new Date().toISOString() } }); else await db('settings?key=eq._wa_api', { method: 'DELETE' }); };
async function call(token, path, body) {
  const r = await fetch(G + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(6000) });
  const j = await r.json().catch(() => ({})); return { ok: r.ok, j, err: j.error?.error_user_msg || j.error?.message || '', code: j.error?.code };
}
const one = (v) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 240) || '-';
async function push(c, L) {
  const token = open(c.api.s), P = L.map(one), base = { messaging_product: 'whatsapp', recipient_type: 'individual', to: c.num }, path = `/${c.api.phone}/messages`;
  const m = await models(token, c.api.waba).catch(() => ({})); let r = {};
  if (m.use) { r = await call(token, path, { ...base, type: 'template', template: { name: m.use.name, language: { code: m.use.language }, components: [{ type: 'body', parameters: P.map(text => ({ type: 'text', text })) }] } }); if (r.ok) return { ok: true, how: 'modèl' }; }
  // Modèl la poko apwouve: mesaj senp lan pase si ou te ekri nimewo a nan 24 dènye èdtan yo
  const t = await call(token, path, { ...base, type: 'text', text: { preview_url: false, body: `*${P[0]}*\n${P[1]}\n${P[2]}\n${P[3]}\n${P[4]}` } }); return t.ok ? { ok: true, how: 'tèks' } : { ok: false, err: t.err || r.err, code: t.code };
}
// L = [kalite, non, telefòn, email, detay]. Yon pwoblèm WhatsApp pa janm bloke yon enskripsyon oswa yon pèman.
export async function waAlert(...L) { try { if (!dbReady()) return false; const c = await cfg(); if (!c.api?.s || !c.num) return false; const r = await push(c, L); if (!r.ok) console.error('[wa]', r.code, r.err); return r.ok; } catch (e) { console.error('[wa]', e.message); return false; } }
export const admin = {
  async waInfo() { const c = await cfg(0), a = c.api; if (!a?.s) return { on: false, num: c.num, ids: c.ids }; let tpl = ''; try { const m = await models(open(a.s), a.waba, true); tpl = m.code === 190 ? 'TOKEN' : m.st; } catch {} return { on: true, num: c.num, ids: c.ids, from: a.from, at: a.at, tpl }; },
  async waConnect({ token, phone, waba }) {
    const t = String(token || '').trim(), p = String(phone || '').replace(/\D/g, ''), w = String(waba || '').replace(/\D/g, ''); if (!/^[\w|-]{40,600}$/.test(t)) throw new Error('Kle a pa konplè. Kopye l nèt.'); if (p.length < 8 || w.length < 8) throw new Error('Mete de nimewo ID yo: Phone number ID ak WhatsApp Business Account ID.');
    const a = await call(t, `/${p}?fields=display_phone_number,verified_name`); if (!a.ok) throw new Error('Meta pa aksepte kle a oswa Phone number ID a. ' + a.err.slice(0, 160));
    const m = await models(t, w, true); if (m.code || m.st === 'MISSING') throw new Error('Meta pa kite nou kreye modèl mesaj la. ' + (m.err || '').slice(0, 160));
    await put({ s: seal(t), phone: p, waba: w, from: a.j.display_phone_number || '', at: new Date().toISOString() }); return { ok: true };
  },
  async waTest() { const c = await cfg(0); if (!c.api?.s) throw new Error('Konekte WhatsApp anvan.'); if (!c.num) throw new Error('Mete nimewo WhatsApp ou anvan.'); const r = await push(c, ['Tès', 'Kovax Academy', '-', '-', 'Koneksyon an mache']); if (!r.ok) throw new Error(r.code === 131030 ? 'Nimewo ou poko sou lis moun ki ka resevwa mesaj nan Meta. Ajoute l nan "To".' : 'Mesaj la pa pati. ' + (r.err || '').slice(0, 180)); return { ok: true, to: c.num }; },
  async waOff() { await put(null); return { ok: true }; }
};
