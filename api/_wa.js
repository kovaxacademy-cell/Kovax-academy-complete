// Alèt sou WhatsApp mèt lekòl la sèlman (WhatsApp Cloud API). Kle a chifre; elèv yo pa janm resevwa anyen isit la.
import { db, dbReady } from './_db.js';
import { seal, open } from './_secrets.js';
const G = process.env.WA_API || 'https://graph.facebook.com/v23.0', OLD = 'kovax_alet';
// Meta pa livre modèl "marketing" sou nimewo USA. Se yon modèl "utility" ki apwouve sèlman nou itilize; sinon, mesaj senp lan.
const EX = ['Paiement enregistré', 'Marie Joseph', '+1 809 555 0100', 'marie@example.com', 'Reçu 1042, 45.00 USD'];
const SITE = 'https://www.kovaxacademy.com', PIC = SITE + '/wa-alet.jpg', LINK = SITE + '/admin#stu';
const MODELS = [
  { name: 'kovax_dossier_fr', language: 'fr', pic: true, btn: 'Ouvrir mon compte', foot: 'Notification automatique de votre compte', text: 'Mise à jour du dossier dans votre compte administrateur.\n\n*{{1}}*\nNom : {{2}}\nTéléphone : {{3}}\nEmail : {{4}}\nDétails : {{5}}\n\nLe dossier complet est dans votre compte.' },
  { name: 'kovax_record_en', language: 'en_US', btn: 'Open my account', foot: 'Automatic notification about your account', text: 'Your administrator account has a new record update.\n\nEvent: {{1}}\nName: {{2}}\nPhone: {{3}}\nEmail: {{4}}\nDetails: {{5}}\n\nThe full record is in your account.' }];
// Voye yon imaj bay Meta (pou foto pwofil la ak egzanp modèl la)
async function handle(token, app, path, type) {
  if (!app) return ''; const f = await fetch(SITE + path); if (!f.ok) return ''; const b = Buffer.from(await f.arrayBuffer());
  const s = await call(token, `/${app}/uploads?file_name=kovax&file_length=${b.length}&file_type=${encodeURIComponent(type)}`, {}); if (!s.j.id) return '';
  const u = await fetch(`${G}/${s.j.id}`, { method: 'POST', headers: { Authorization: 'OAuth ' + token, file_offset: '0' }, body: b }).then(x => x.json()).catch(() => ({})); return u.h || '';
}
async function profile(token, phone, app) {
  const h = await handle(token, app, '/app-maskable.png', 'image/png').catch(() => '');
  const r = await call(token, `/${phone}/whatsapp_business_profile`, { messaging_product: 'whatsapp', about: 'Kovax Academy', description: 'Lekòl pa w, kèlkeswa kote ou ye! Anglè, Enfòmatik ak plis ankò.', email: 'kovaxacademy@gmail.com', websites: [SITE], vertical: 'EDU', ...(h ? { profile_picture_handle: h } : {}) });
  return { ok: r.ok, pic: r.ok && !!h, err: r.err };
}
let M = null, mAt = 0;
// Ki modèl ki bon kounye a. make = kreye sa ki manke yo.
// Yon vrè nimewo bezwen yon kat sou kont Meta a pou voye modèl; nimewo tès la (+1 555) pa bezwen
const isTest = (from) => /^1555/.test(String(from || '').replace(/\D/g, ''));
async function paid(token, waba, from) { if (isTest(from)) return true; const r = await call(token, `/${waba}?fields=primary_funding_id`).catch(() => ({})); return !!(r.ok && r.j.primary_funding_id && r.j.primary_funding_id !== '0'); }
async function models(token, waba, make, app) {
  if (M?.use && M.waba === waba && !make && Date.now() - mAt < 6e5) return M;
  const get = () => call(token, `/${waba}/message_templates?fields=name,status,category,language&limit=100`); let r = await get(); if (!r.ok) return { code: r.code, err: r.err, use: null, st: '' };
  let L = r.j.data || [], err = '';
  if (make) { let n = 0; for (const m of MODELS) if (!L.some(x => x.name === m.name)) { const h = m.pic ? await handle(token, app, '/wa-alet.jpg', 'image/jpeg').catch(() => '') : ''; if (m.pic && !h) continue; const b = await call(token, `/${waba}/message_templates`, { name: m.name, language: m.language, category: 'UTILITY', components: [...(h ? [{ type: 'HEADER', format: 'IMAGE', example: { header_handle: [h] } }] : []), { type: 'BODY', text: m.text, example: { body_text: [EX] } }, { type: 'FOOTER', text: m.foot }, { type: 'BUTTONS', buttons: [{ type: 'URL', text: m.btn, url: LINK }] }] }); if (b.ok) n++; else err = b.err; } if (n) { r = await get(); L = r.j.data || L; } }
  const mine = L.filter(x => MODELS.some(m => m.name === x.name) || x.name === OLD), ut = mine.filter(x => x.category === 'UTILITY'), use = MODELS.map(m => ut.find(x => x.name === m.name && x.status === 'APPROVED')).find(Boolean) || null;
  M = { waba, use, st: use ? 'APPROVED' : ut.some(x => x.status === 'PENDING') ? 'PENDING' : mine.some(x => x.status === 'APPROVED') ? 'MARKETING' : mine.length ? 'REJECTED' : 'MISSING', err }; mAt = Date.now(); return M;
}
let C = null, at = 0;
async function cfg(max = 60e3) { if (C && Date.now() - at < max) return C; const r = Object.fromEntries((await db('settings?key=in.(_wa,_wa_api,_wa_ids,_wa_last)&select=key,value')).map(x => [x.key, x.value])); C = { num: r._wa?.num || '', api: r._wa_api || null, ids: r._wa_ids || null, last: r._wa_last || null }; at = Date.now(); return C; }
const put = async (value) => { C = null; if (value) await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_wa_api', value, updated_at: new Date().toISOString() } }); else await db('settings?key=eq._wa_api', { method: 'DELETE' }); };
async function call(token, path, body) {
  const r = await fetch(G + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(6000) });
  const j = await r.json().catch(() => ({})); return { ok: r.ok, j, err: j.error?.error_user_msg || j.error?.message || '', code: j.error?.code };
}
const one = (v) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 240) || '-';
async function push(c, L) {
  const token = open(c.api.s), P = L.map(one), base = { messaging_product: 'whatsapp', recipient_type: 'individual', to: c.num }, path = `/${c.api.phone}/messages`;
  const m = await models(token, c.api.waba).catch(() => ({})); let r = {};
  if (m.use && await paid(token, c.api.waba, c.api.from)) { r = await call(token, path, { ...base, type: 'template', template: { name: m.use.name, language: { code: m.use.language }, components: [...(MODELS.find(x => x.name === m.use.name)?.pic ? [{ type: 'header', parameters: [{ type: 'image', image: { link: PIC } }] }] : []), { type: 'body', parameters: P.map(text => ({ type: 'text', text })) }] } }); if (r.ok) return { ok: true, how: 'modèl ' + m.use.name, st: r.j.messages?.[0]?.message_status }; }
  // Modèl la poko pare: bèl mesaj ak foto ak bouton. Li pase si ou te ekri nimewo a nan 24 dènye èdtan yo
  const body = `${/peman|pèman|zelle|peye/i.test(P[0]) ? '\u{1F4B3}' : /enskri/i.test(P[0]) ? '\u{1F393}' : '\u{1F514}'} *${P[0]}*\n\n\u{1F464} *${P[1]}*` + [['\u{1F4DE}', P[2]], ['\u{2709}\u{FE0F}', P[3]], ['\u{1F4DD}', P[4]]].filter(x => x[1] !== '-').map(x => `\n${x[0]} ${x[1]}`).join('');
  const v = await call(token, path, { ...base, type: 'interactive', interactive: { type: 'cta_url', header: { type: 'image', image: { link: PIC } }, body: { text: body }, footer: { text: 'Kovax Academy' }, action: { name: 'cta_url', parameters: { display_text: 'Louvri admin lan', url: LINK } } } }); if (v.ok) return { ok: true, how: 'bèl', tpl: m.st || m.err, terr: r.err };
  const t = await call(token, path, { ...base, type: 'text', text: { preview_url: false, body } }); return t.ok ? { ok: true, how: 'tèks', terr: r.err || v.err } : { ok: false, err: t.err || r.err, code: t.code, tpl: m.st || m.err };
}
// L = [kalite, non, telefòn, email, detay]. Yon pwoblèm WhatsApp pa janm bloke yon enskripsyon oswa yon pèman.
// Dènye repons Meta a, pou admin lan ka montre si yon alèt pa pase (okenn sekrè)
const note = (type, r) => db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_wa_last', value: { at: new Date().toISOString(), type: one(type), ok: !!r.ok, how: r.how || '', st: r.st || '', code: r.code || 0, err: String(r.err || '').slice(0, 300), tpl: r.tpl || '', terr: String(r.terr || '').slice(0, 300) }, updated_at: new Date().toISOString() } }).catch(() => {});
export async function waAlert(...L) { try { if (!dbReady()) return false; const c = await cfg(); if (!c.api?.s || !c.num) return false; const r = await push(c, L).catch(e => ({ ok: false, err: e.message })); await note(L[0], r); if (!r.ok) console.error('[wa]', r.code, r.err); return r.ok; } catch (e) { console.error('[wa]', e.message); return false; } }
export const admin = {
  async waInfo() { const c = await cfg(0), a = c.api; if (!a?.s) return { on: false, num: c.num, ids: c.ids }; let tpl = '', pay = true; try { const k = open(a.s), m = await models(k, a.waba, true, c.ids?.app); tpl = m.code === 190 ? 'TOKEN' : m.st; pay = await paid(k, a.waba, a.from); } catch {} return { on: true, last: c.last, pay, test: isTest(a.from), phone: a.phone, waba: a.waba, num: c.num, ids: c.ids, from: a.from, at: a.at, tpl }; },
  async waConnect({ token, phone, waba }) {
    const t = String(token || '').trim(), p = String(phone || '').replace(/\D/g, ''), w = String(waba || '').replace(/\D/g, ''); if (!/^[\w|-]{40,600}$/.test(t)) throw new Error('Kle a pa konplè. Kopye l nèt.'); if (p.length < 8 || w.length < 8) throw new Error('Mete de nimewo ID yo: Phone number ID ak WhatsApp Business Account ID.');
    const a = await call(t, `/${p}?fields=display_phone_number,verified_name`); if (!a.ok) throw new Error('Meta pa aksepte kle a oswa Phone number ID a. ' + a.err.slice(0, 160));
    const ap = (await cfg(0)).ids?.app, m = await models(t, w, true, ap); if (m.code || m.st === 'MISSING') throw new Error('Meta pa kite nou kreye modèl mesaj la. ' + (m.err || '').slice(0, 160));
    await put({ s: seal(t), phone: p, waba: w, from: a.j.display_phone_number || '', at: new Date().toISOString() }); await profile(t, p, ap).catch(() => {}); return { ok: true };
  },
  // Chanje nimewo ki voye alèt yo, ak menm kle a. Si Meta refize, ansyen nimewo a rete.
  async waUse({ phone }) {
    const c = await cfg(0), n = [c.ids, ...(c.ids?.alt || [])].find(x => x && x.phone === String(phone)); if (!n) throw new Error('Nimewo sa a pa nan lis la.'); if (!c.api?.s) throw new Error('Konekte WhatsApp anvan.');
    const k = open(c.api.s), a = await call(k, `/${n.phone}?fields=display_phone_number,verified_name,platform_type,status`); if (!a.ok) throw new Error('Kle a pa gen dwa sou nimewo sa a. Fè yon nouvo kle epi kole l. ' + a.err.slice(0, 140));
    if (a.j.platform_type && a.j.platform_type !== 'CLOUD_API') throw new Error('Nimewo a poko sou Cloud API: ' + a.j.platform_type);
    const m = await models(k, n.waba, true, c.ids.app).catch(() => ({})); if (m.code) throw new Error('Kle a pa gen dwa sou kont WhatsApp sa a. ' + (m.err || '').slice(0, 140));
    await put({ ...c.api, phone: n.phone, waba: n.waba, from: a.j.display_phone_number || '', at: new Date().toISOString() }); await profile(k, n.phone, c.ids.app).catch(() => {}); return { ok: true, from: a.j.display_phone_number, name: a.j.verified_name, status: a.j.status, platform: a.j.platform_type, tpl: m.st, err: m.err };
  },
  // Mande Meta poukisa yon nimewo ka oswa pa ka voye mesaj (okenn sekrè pa retounen)
  async waHealth() { const c = await cfg(0); if (!c.api?.s) throw new Error('Konekte WhatsApp anvan.'); const k = open(c.api.s), p = await call(k, `/${c.api.phone}?fields=display_phone_number,verified_name,name_status,status,platform_type,code_verification_status,quality_rating,account_mode,is_on_biz_app,health_status`), w = await call(k, `/${c.api.waba}?fields=account_review_status,health_status`); return { phone: p.ok ? p.j : p.err, account: w.ok ? w.j : w.err }; },
  async waPro() { const c = await cfg(0); if (!c.api?.s) throw new Error('Konekte WhatsApp anvan.'); const r = await profile(open(c.api.s), c.api.phone, c.ids?.app); if (!r.ok) throw new Error('Meta pa kite nou chanje pwofil la. ' + (r.err || '').slice(0, 160)); return r; },
  async waTest() { const c = await cfg(0); if (!c.api?.s) throw new Error('Konekte WhatsApp anvan.'); if (!c.num) throw new Error('Mete nimewo WhatsApp ou anvan.'); const r = await push(c, ['Tès', 'Kovax Academy', '-', '-', 'Koneksyon an mache']); await note('Tès', r); if (!r.ok) throw new Error(r.code === 131030 ? 'Nimewo ou poko sou lis moun ki ka resevwa mesaj nan Meta. Ajoute l nan "To".' : 'Mesaj la pa pati. ' + (r.err || '').slice(0, 180)); return { ok: true, to: c.num }; },
  async waOff() { await put(null); return { ok: true }; }
};
