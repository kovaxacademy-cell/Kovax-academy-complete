// Nouvèl ak pwomosyon: sèlman moun ki di wi resevwa yo, epi chak email gen yon lyen pou soti.
import { db } from './_db.js';
import { linkSig, same } from './_auth.js';
import { hit, ip, isEmail, cleanName, sameSite, jsonBody } from './_guard.js';
import { getConfig, sendResendEmail, esc } from './_resend.js';
import { page, p, btn, rich, site } from './_tpl.js';
const enc = encodeURIComponent, low = (v) => String(v || '').trim().toLowerCase(), cut = (v, n) => String(v ?? '').slice(0, n), B = (s) => Buffer.from(s).toString('base64url');
// Lyen pou soti pa ekspire; lyen pou konfime bon pou 7 jou
const outKey = (email) => `${B(email)}.${linkSig('nouvel-soti:' + email)}`, inKey = (email, exp) => `${B(email)}.${exp}.${linkSig(`nouvel-wi:${email}:${exp}`)}`;
const readOut = (t) => { const [a, s] = String(t || '').split('.'), e = Buffer.from(a || '', 'base64url').toString(); return e && s && same(s, linkSig('nouvel-soti:' + e)) ? e : ''; };
const readIn = (t) => { const [a, x, s] = String(t || '').split('.'), e = Buffer.from(a || '', 'base64url').toString(); return e && s && +x > Date.now() && same(s, linkSig(`nouvel-wi:${e}:${x}`)) ? e : ''; };
const outUrl = (email) => site('/api/site?a=nouvel&x=' + outKey(email));

export async function newsOn(email, name = '', source = '') { email = low(email); if (!isEmail(email)) return; await db('subscribers?on_conflict=email', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { email, ...(name ? { name: cut(name, 120) } : {}), source: cut(source, 30), active: true, left_at: null } }); }
export const newsOff = (email) => db(`subscribers?email=eq.${enc(low(email))}`, { method: 'PATCH', body: { active: false, left_at: new Date().toISOString() } });
export const newsHas = async (email) => (await db(`subscribers?email=eq.${enc(low(email))}&active=eq.true&select=id`)).length > 0;

const shell = (res, t, d, f = '') => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); return res.status(200).send(`<!doctype html><html lang="ht"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(t)}</title><style>@font-face{font-family:Outfit;src:url(/f-outfit.woff2) format('woff2');font-weight:100 900}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#06091a;color:#fff;font:17px/1.6 Outfit,system-ui,sans-serif;padding:20px;box-sizing:border-box}main{max-width:480px}h1{font-size:30px;line-height:1.2;margin:0 0 12px}p{color:#c6d0ec;margin:0 0 10px}button,a{display:inline-flex;align-items:center;min-height:50px;box-sizing:border-box;padding:0 22px;border-radius:12px;font:600 16px Outfit,system-ui,sans-serif;margin:12px 10px 0 0;text-decoration:none;cursor:pointer}button{background:#29abe2;color:#06091a;border:0}a{color:#fff;border:1px solid rgba(255,255,255,.3)}</style><main><h1>${esc(t)}</h1><p>${esc(d)}</p>${f}</main></html>`); };
const HOME = '<a href="/">Ale sou sit la</a>';
export async function nouvel(req, res) {
  if (req.query.x) {      // soti. Gmail ak Yahoo voye yon POST dirèk lè moun nan peze "Se désabonner"
    const e = readOut(req.query.x); if (!e) return shell(res, 'Lyen sa a pa bon', 'Ekri nou sou kovaxacademy@gmail.com epi n ap retire ou.', HOME);
    if (req.method === 'POST') { await newsOff(e); return shell(res, 'Ou soti sou lis la', `Nou p ap voye pwomosyon bay ${e} ankò. Email sou kou ou ak pèman ou ap kontinye.`, HOME); }
    return shell(res, 'Soti sou lis pwomosyon an?', `Nou p ap voye nouvèl ak pwomosyon bay ${e} ankò.`, '<form method="post"><button>Wi, retire m</button><a href="/">Non, kite m sou li</a></form>');
  }
  if (req.query.w) {      // konfime
    const e = readIn(req.query.w); if (!e) return shell(res, 'Lyen an ekspire', 'Mete email ou ankò pou resevwa yon nouvo lyen.', '<a href="/nouvel">Rekòmanse</a>');
    if (req.method === 'POST') { await newsOn(e, '', 'paj'); return shell(res, 'Ou sou lis la', 'N ap ekri ou lè gen yon nouvo kou oswa yon pwomosyon.', HOME); }
    return shell(res, 'Konfime email ou', `Voye nouvèl ak pwomosyon Kovax Academy bay ${e}.`, '<form method="post"><button>Wi, konfime</button></form>');
  }
  res.setHeader('Cache-Control', 'no-store'); if (req.method !== 'POST') return res.status(405).json({ ok: false }); if (!sameSite(req)) return res.status(403).json({ ok: false });
  const b = jsonBody(req), email = low(b.email); if (b.site) return res.status(200).json({ ok: true }); if (!isEmail(email)) return res.status(200).json({ ok: false, error: 'Verifye email ou.' });
  if (await hit(`nouip|${ip(req)}`, 3600) > 10 || await hit(`noum|${email}`, 86400) > 3) return res.status(200).json({ ok: false, error: 'Ou deja mande sa. Gade email ou, epi gade nan Spam tou.' });
  const c = getConfig(); if (c.error) return res.status(200).json({ ok: false, error: 'Sa pa mache kounye a. Eseye pita.' });
  const u = site('/api/site?a=nouvel&w=' + inKey(email, Date.now() + 7 * 864e5));
  await sendResendEmail({ apiKey: c.apiKey, from: c.from, replyTo: c.replyTo, to: email, subject: 'Konfime email ou pou resevwa nouvèl Kovax Academy', text: `Peze lyen sa a pou konfime: ${u}\n\nSi se pa ou, inyore mesaj sa a.`, html: page('Konfime email ou', p('Peze bouton an pou resevwa nouvo kou ak pwomosyon Kovax Academy.') + btn('Konfime email mwen', u) + p('Si se pa ou ki mande sa, inyore mesaj sa a.'), { why: 'Ou resevwa mesaj sa a paske yon moun mete email sa a sou paj Nouvèl Kovax Academy.' }) });
  return res.status(200).json({ ok: true });
}

// ---- Admin ----
const addr = async () => (await db('settings?key=eq._news_addr&select=value'))[0]?.value || '';
const okUrl = (u) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };
function clean(b) {
  const d = { subject: cut(b.subject, 150).replace(/\s+/g, ' ').trim(), body: cut(b.body, 6000).trim(), label: cut(b.label, 40).trim(), url: cut(b.url, 500).trim(), image: cut(b.image, 500).trim() };
  if (!d.subject || !d.body) throw new Error('Mete yon sijè ak yon mesaj.'); if (d.url && !okUrl(d.url)) throw new Error('Lyen bouton an dwe kòmanse ak https://'); if (d.image && !okUrl(d.image)) throw new Error('Lyen imaj la dwe kòmanse ak https://'); return d;
}
function render(d, s, A) {
  const f = (x) => x.replace(/\{non\}/gi, cleanName(s.name).split(' ')[0] || 'zanmi'), u = outUrl(s.email), title = f(d.subject);
  return { subject: title, text: `${f(d.body)}${d.url ? `\n\n${d.label || 'Wè plis'}: ${d.url}` : ''}\n\nKovax Academy\n${A}\n\nPou pa resevwa pwomosyon ankò: ${u}`,
    html: page(title, (d.image ? `<img src="${esc(d.image)}" width="520" alt="" style="display:block;width:100%;max-width:520px;height:auto;border:0;border-radius:12px;margin:0 0 20px">` : '') + rich(f(d.body)) + (d.url ? btn(d.label || 'Wè plis', d.url) : ''), { pre: f(d.body).replace(/\s+/g, ' ').slice(0, 110), why: 'Ou resevwa mesaj sa a paske ou te di wi pou nouvèl ak pwomosyon.', foot: `${esc(A)}<br><a href="${esc(u)}" style="color:#55607a;text-decoration:underline">Soti sou lis sa a</a>` }) };
}
export const newsAdmin = {
  async newsAll() { const [L, N, a] = await Promise.all([db('subscribers?select=id,email,name,source,active,created_at&order=created_at.desc', { all: true }), db('news?select=*&order=created_at.desc&limit=30'), addr()]); return { list: L.filter(x => x.active), left: L.filter(x => !x.active).length, news: N, addr: a }; },
  async newsAddr({ value }) { const v = cut(value, 200).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim(); if (v.length < 10) throw new Error('Mete adrès la konplè: ri, vil, peyi.'); await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_news_addr', value: v, updated_at: new Date().toISOString() } }); return { ok: true, value: v }; },
  async newsPreview(b) { return { html: render(clean(b), { email: 'egzanp@kovaxacademy.com', name: 'Marie' }, await addr() || 'Adrès lekòl la').html }; },
  async newsTest(b) { const c = getConfig(); if (c.error) throw new Error(c.error); const m = render(clean(b), { email: c.adminEmail, name: 'Kovax' }, await addr() || 'Adrès lekòl la'); await sendResendEmail({ apiKey: c.apiKey, from: c.from, replyTo: c.replyTo, to: c.adminEmail, ...m, subject: 'Tès: ' + m.subject }); return { to: c.adminEmail }; },
  async newsStart(b) { const d = clean(b); if (!await addr()) throw new Error('Mete adrès lekòl la anvan. Lalwa mande l nan chak email pwomosyon.'); const total = (await db('subscribers?active=eq.true&select=id', { all: true })).length; if (!total) throw new Error('Poko gen moun sou lis la.'); const mark = new Date().toISOString(); await db('news', { method: 'POST', body: { subject: d.subject, data: { ...d, mark }, total, last_id: 0, sent: 0, done: false } }); return (await db(`news?subject=eq.${enc(d.subject)}&select=id,data&order=id.desc&limit=5`)).find(x => x.data.mark === mark); },
  // Yon pakèt 50 moun chak apèl. Si Resend rive nan limit jounen an, nou kanpe la epi admin lan ka kontinye pita.
  async newsStep({ id }) {
    const n = (await db(`news?id=eq.${+id}&select=*`))[0]; if (!n) throw new Error('Mesaj la pa jwenn.'); if (n.done) return n;
    const c = getConfig(); if (c.error) throw new Error(c.error); const A = await addr(), L = await db(`subscribers?active=eq.true&id=gt.${+n.last_id}&select=id,email,name&order=id.asc&limit=50`);
    if (L.length) {
      const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `nouvel-${n.id}-${n.last_id}` }, body: JSON.stringify(L.map(s => ({ from: c.from, reply_to: c.replyTo, to: [s.email], ...render(n.data, s, A), headers: { 'List-Unsubscribe': `<${outUrl(s.email)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }))) });
      if (!r.ok) { const j = await r.json().catch(() => ({})); console.error('[nouvel]', r.status, j.name); throw new Error(r.status === 429 ? 'Resend rive nan limit li. Peze “Kontinye voye” pita oswa demen.' : 'Resend pa voye pakèt sa a. Eseye ankò.'); }
    }
    const up = { last_id: L.length ? L[L.length - 1].id : n.last_id, sent: n.sent + L.length, done: L.length < 50 }; await db(`news?id=eq.${n.id}`, { method: 'PATCH', body: up }); return { ...n, ...up };
  },
  async newsDrop({ id }) { const s = (await db(`subscribers?id=eq.${+id}&select=email`))[0]; if (s) await newsOff(s.email); return { ok: true }; }
};
