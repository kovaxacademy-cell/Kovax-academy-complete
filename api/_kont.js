// Kont etidyan an: li egziste depi gen yon enskripsyon oswa yon acha sou email la. Pa gen modpas: yon kòd nan email la louvri l.
import crypto from 'node:crypto';
import { db } from './_db.js';
import { linkSig, same } from './_auth.js';
import { hit, ip, isEmail } from './_guard.js';
import { getConfig, sendResendEmail } from './_resend.js';
import { page, p, btn, code as codeBox } from './_tpl.js';
import { certOwn, courseName, isAuto, monthly, payLink, stopLink } from './_students.js';
import { newsHas, newsOn, newsOff } from './_nouvel.js';
import { downloadsFor, fileLink, saveProof } from './_market.js';
import { media } from './_live.js';
const DAYS = 30, enc = encodeURIComponent, low = (v) => String(v || '').trim().toLowerCase();
const sign = (kind, email, exp, x = '') => linkSig(`kont-${kind}:${email}:${exp}:${x}`);
const like = (email) => enc(email.replace(/([\\%_*])/g, '\\$1'));
// Kèk pèman ak kòmand sove email la jan moun nan te ekri l (majiskil): nou konpare san majiskil
const mine = async (table, email, cols) => (await db(`${table}?email=ilike.${like(email)}&select=email,${cols}&order=created_at.desc&limit=200`)).filter(x => low(x.email) === email);
const students = (email) => db(`students?email=eq.${enc(email)}&select=*&order=created_at.desc`);
// Yon enskripsyon ki poko peye pa bay yon kont: pwofil la kreye lè pèman an konfime
const open = (s) => s.months_paid > 0 || ['aktif', 'anreta', 'fini'].includes(s.status);
const orders = async (email) => (await mine('market_orders', email, 'ref,items,amount,status,created_at')).filter(o => o.status === 'paid');

const cookie = (v, age) => `kx_kont=${v}; Path=/api; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
export function whoami(req) {
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)kx_kont=([\w-]+)\.(\d+)\.([\w-]+)/); if (!m || +m[2] < Date.now()) return '';
  const email = Buffer.from(m[1], 'base64url').toString(); return same(m[3], sign('sesyon', email, m[2])) ? email : '';
}
async function sendCode(req, b) {
  const email = low(b.email); if (!isEmail(email)) return { ok: false, error: 'Verifye email ou.' };
  if (await hit(`kontip|${ip(req)}`, 3600) > 15 || await hit(`kontm|${email}`, 3600) > 6) return { ok: false, error: 'Ou mande twòp kòd. Tann inèdtan epi eseye ankò.' };
  const c = String(crypto.randomInt(100000, 1000000)), exp = Date.now() + 15 * 60e3, cfg = getConfig(); if (cfg.error) return { ok: false, error: 'Nou pa ka voye kòd la kounye a. Ekri nou sou kovaxacademy@gmail.com.' };
  // Repons lan toujou menm jan, pou pèsonn pa ka konnen ki email ki gen yon kont
  const job = (async () => { const S = await students(email); if (!S.some(open) && !(await orders(email)).length) {
    const s = S[0], w = (await mine('payments', email, 'status,course')).some(x => x.status === 'pending'); if (!s && !w) return; const u = `https://www.kovaxacademy.com/paiement?kou=${enc(s?.course || 'anglais')}`;
    const T = w ? ['Kont ou ap louvri talè', 'Nou resevwa prèv Zelle ou a, epi n ap verifye l. Depi pèman an konfime, kont ou ap kreye epi n ap ekri ou.'] : ['Fini pèman ou pou louvri kont ou', 'Enskripsyon ou sove, men nou poko resevwa pèman an. Kont ou ap kreye depi pèman an konfime.'];
    return sendResendEmail({ apiKey: cfg.apiKey, from: cfg.from, replyTo: cfg.replyTo, to: email, subject: T[0], text: `${T[1]}${w ? '' : `\n\nFini pèman an: ${u}`}\n\nKovax Academy`, html: page(T[0], p(T[1]) + (w ? '' : btn('Fini pèman an', u))) }); }
  await sendResendEmail({ apiKey: cfg.apiKey, from: cfg.from, replyTo: cfg.replyTo, to: email, subject: `Kòd verifikasyon Kovax / Your verification code: ${c}`, text: `Your Kovax Academy verification code is: ${c}\n\nMete kòd sa a sou paj la pou louvri kont ou. Pa bay pèsonn kòd la.\n\n@kovaxacademy.com #${c}`, html: page('Antre nan kont ou', p('Mete kòd sa a sou paj la pou louvri kont ou:') + p(`Your verification code is: <b>${c}</b>`) + codeBox(c) + p('Li bon pou 15 minit. Si se pa ou ki mande l, inyore mesaj sa a. Pa bay pèsonn kòd la.'), { pre: `Your verification code is: ${c}` }) }); })();
  await Promise.all([job, new Promise(r => setTimeout(r, 1200))]);
  return { ok: true, ticket: `${exp}.${sign('kod', email, exp, c)}` };
}
async function verify(req, res, b) {
  const email = low(b.email), t = String(b.ticket || ''), exp = t.split('.')[0];
  if (await hit(`kontt|${t}`, 1200) > 6 || await hit(`kontv|${email}`, 3600) > 25) return { ok: false, error: 'Twòp esè. Mande yon nouvo kòd.' };
  if (!(+exp > Date.now())) return { ok: false, error: 'Kòd la ekspire. Mande yon nouvo kòd.' };
  if (!same(t, `${exp}.${sign('kod', email, exp, String(b.code || '').slice(0, 6))}`)) return { ok: false, error: 'Kòd la pa bon. Verifye l epi eseye ankò.' };
  const end = Date.now() + DAYS * 864e5; res.setHeader('Set-Cookie', cookie(`${Buffer.from(email).toString('base64url')}.${end}.${sign('sesyon', email, end)}`, DAYS * 86400));
  return view(email);
}
async function view(email) {
  const [S, pays, ord, SET] = await Promise.all([students(email), mine('payments', email, 'ref,created_at,method,status,amount,course,note'), orders(email), db('settings?key=in.(_class_links,_wa)&select=key,value').then(r => Object.fromEntries(r.map(x => [x.key, x.value])))]), L = SET._class_links || {}, W = SET._wa || {}, has = (...k) => S.some(s => k.includes(s.status));
  const certs = S.length ? (await db(`certificates?student_id=in.(${S.map(s => s.id).join(',')})&select=no,course,date,revoked,pending`)).filter(c => !c.revoked && !c.pending) : [];
  if (!S.some(open) && !ord.length) return S.length || pays.some(x => x.status === 'pending') ? { ok: false, login: true, wait: true } : { ok: false, login: true, gone: true };
  const books = []; for (const o of ord.slice(0, 20)) for (const d of await downloadsFor(o.items || [], 24).catch(() => [])) if (!books.some(x => x.url && x.url === d.url)) books.push({ title: d.title, url: d.url, kind: d.kind });
  return {
    ok: true, email, wa: { num: has('aktif', 'anreta', 'fini') ? W.num || '' : '', group: has('aktif') ? W.group || '' : '' }, photo: await (async () => { const f = S.find(s => s.data?.photo)?.data.photo; return f ? await fileLink(f, 12) : ''; })().catch(() => '') || '', news: await newsHas(email).catch(() => false), name: S.find(s => s.name)?.name || '', phone: S.find(s => s.phone)?.phone || '',
    courses: S.map(s => {
      const late = s.status === 'anreta', auto = isAuto(s), mon = monthly(s);
      return { id: s.id, no: `KA-${String(s.created_at || s.session || '').slice(2, 4) || '27'}-${String(s.id).padStart(4, '0')}`, session: s.session || '', course: s.course, name: courseName(s.course), status: s.status, schedule: s.schedule || '', start: s.data?.start || s.session || '', monthly: mon, paid: s.months_paid, total: s.months_total, due: s.next_due, price: +s.data?.price || 0, auto, last4: s.data?.card?.last || '',
        waiting: s.status === 'enskri' && pays.some(x => x.status === 'pending' && courseName(x.course) === courseName(s.course)),
        link: s.status === 'aktif' ? L[`${s.course}|${s.schedule}`] || L[s.course] || '' : '',
        pay: s.status === 'enskri' ? `/paiement?kou=${enc(s.course)}` : mon && s.status !== 'fini' && (late || s.status === 'kite' || (s.next_due && !auto && Date.parse(s.next_due) - Date.now() < 10 * 864e5)) ? payLink(s) : '', stop: auto && ['aktif', 'anreta'].includes(s.status) ? stopLink(s) : '' };
    }),
    payments: pays.filter(x => ['paid', 'pending'].includes(x.status)).map(x => ({ ref: x.ref, date: x.created_at, amount: +x.amount || 0, status: x.status, method: /zelle/i.test(x.method) ? 'Zelle' : /paypal/i.test(x.method) ? 'PayPal' : /kat/i.test(x.method) ? 'Kat' : x.method || '', course: courseName(x.course), note: /^Mwa \d+$/.test(x.note || '') ? x.note : '' })),
    certs: certs.map(c => ({ no: c.no, course: c.course, date: c.date, url: certOwn(c.no) })), books
  };
}
export async function kont(req, res, b) {
  if (b.do === 'kod') return sendCode(req, b);
  if (b.do === 'antre') return verify(req, res, b);
  if (b.do === 'soti') { res.setHeader('Set-Cookie', cookie('', 0)); return { ok: true }; }
  const email = whoami(req); if (!email) return { ok: false, login: true };
  if (b.do === 'nouvel') { if (b.on === true) await newsOn(email, '', 'kont'); else await newsOff(email); return { ok: true, news: b.on === true }; }
  if (b.do === 'telefon') { const v = String(b.phone || '').replace(/[^\d+()\s-]/g, '').trim().slice(0, 40); if (v.replace(/\D/g, '').length < 7) return { ok: false, error: 'Nimewo telefòn nan pa konplè.' }; await db(`students?email=eq.${enc(email)}`, { method: 'PATCH', body: { phone: v } }); return { ok: true, phone: v }; }
  if (b.do === 'foto') {                     // foto pwofil la (se sèlman etidyan an ak admin lan ki wè l)
    const S = await students(email); if (!S.length) return { ok: false, error: 'Ou bezwen yon kou aktif pou mete yon foto.' };
    if (await hit(`kontf|${email}`, 3600) > 12) return { ok: false, error: 'Ou chanje foto a twòp fwa. Tann inèdtan epi eseye ankò.' };
    let f = ''; if (b.image) { if (String(b.image).length > 7e5) return { ok: false, error: 'Foto a twò gwo.' }; f = await saveProof(b.image, 'foto'); if (!f) return { ok: false, error: 'Fichye sa a pa yon foto. Chwazi yon lòt.' }; }
    const old = new Set(S.map(s => s.data?.photo).filter(x => String(x || '').startsWith('r2:')));
    for (const s of S) { const d = { ...(s.data || {}) }; if (f) d.photo = f; else delete d.photo; await db(`students?id=eq.${s.id}`, { method: 'PATCH', body: { data: d } }); }
    await Promise.all([...old].map(x => media('/files?key=' + enc(x.slice(3)), { method: 'DELETE' }).catch(() => {})));
    return view(email);
  }
  return view(email);
}
