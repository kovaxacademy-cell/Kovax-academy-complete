// Etidyan yo: enskripsyon, mwa ki peye, pèman otomatik, raple, ak sispansyon.
import crypto from 'node:crypto';
import { db } from './_db.js';
import { signId, readId, linkSig, same } from './_auth.js';
import { pp, ppOn } from './_paypal.js';
import { sendStudent, sendCert, notifyAdmin } from './_mail.js';
import { pushAll } from './_push.js';
import { waAlert } from './_wa.js';
import { media, r2Url } from './_live.js';
import { certDef, cleanTx, freeze, fullTx } from './_certxt.js';
const certTxt = async () => (await db('settings?key=eq._cert_txt&select=value'))[0]?.value || {};
export const SITE = (process.env.SITE_URL || 'https://www.kovaxacademy.com').replace(/\/+$/, '');
const cut = (v, n) => String(v ?? '').slice(0, n), num = (v, d) => { const n = parseFloat(v); return isNaN(n) ? d : n; }, enc = encodeURIComponent;
const slug = (c) => String(c || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const courseId = (c) => { const w = slug(c).split('-'), base = w.slice(1).every(x => /^(jeneral|general|pa|mwa|sou|\d+)$/.test(x)); if (base && /^(ang|angle|anglais|english)$/.test(w[0])) return 'anglais'; if (base && /^(inf|enf|informatique|enfomatik)$/.test(w[0])) return 'informatique'; return w.join('-').replace(/ang/g, 'an-g').slice(0, 60); };
export const courseName = (c) => ({ anglais: 'Anglè', informatique: 'Enfòmatik' })[courseId(c)] || c;
export const today = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
export function addMonths(d, n) { const [y, m, a] = d.split('-').map(Number), last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m - 1 + n, Math.min(a, last))).toISOString().slice(0, 10); }
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const MO = ['janvye', 'fevriye', 'mas', 'avril', 'me', 'jen', 'jiyè', 'out', 'septanm', 'oktòb', 'novanm', 'desanm'];
export const nice = (d) => { const [y, m, a] = d.split('-').map(Number); return `${a} ${MO[m - 1]} ${y}`; };
// Enfòmatik ka peye an plizyè fwa. n = kantite pèman (0 oswa 1 = pa disponib). Chak pèman awondi anlè a de santim.
export const instOf = (price, fee, n) => { n = Math.round(n); return n >= 2 && n <= 12 ? { n, price: Math.ceil(price / n * 100 - 1e-6) / 100, fee } : null; };
export const isPlan = (course) => /pa mwa/i.test(String(course || ''));
export const monthly = (s) => !!s && (s.course === 'anglais' || s.data?.plan === 'mwa');
export async function terms() {
  const S = Object.fromEntries((await db('settings?key=in.(price_anglais,fee_anglais,months_anglais,session_date,price_informatique,fee_informatique,inst_informatique)&select=key,value')).map(x => [x.key, x.value]));
  const session = /^\d{4}-\d\d-\d\d$/.test(S.session_date || '') ? S.session_date : '2027-01-21';
  return { price: num(S.price_anglais, 45), fee: num(S.fee_anglais, 5), months: Math.max(1, Math.round(num(S.months_anglais, 12))), session, inf: instOf(num(S.price_informatique, 200), num(S.fee_informatique, 8), num(S.inst_informatique, 0)) };
}
const one = async (id) => (await db(`students?id=eq.${+id}&select=*`))[0];
const patch = (id, body) => db(`students?id=eq.${+id}`, { method: 'PATCH', body });
const find = async (email, course) => (await db(`students?email=eq.${enc(email)}&course=eq.${enc(course)}&select=*`))[0];

// ---- Sètifika: chak youn gen yon nimewo inik ki pa ka devine. Paj /setifika verifye l. ----
const CERT = {
  anglais: { ht: 'Anglè Jeneral', fr: 'Anglais général', en: 'General English', es: 'Inglés general', pt: 'Inglês geral' },
  informatique: { ht: 'Enfòmatik', fr: 'Informatique', en: 'Computer Fundamentals', es: 'Informática', pt: 'Informática' }
};
// Lang sètifika a swiv peyi etidyan an. Fòm nan sove peyi a ak drapo li (🇭🇹 Ayiti), kidonk nou li kòd peyi a nan drapo a.
const LANG = { fr: 'HT FR BE CH LU MC SN CI ML BF NE TG BJ CM GA CG CD GN MG GP MQ GF', es: 'ES DO MX CO VE PE CL AR EC BO PY UY CR PA GT HN SV NI CU PR GQ', pt: 'BR PT AO MZ CV GW ST' };
const NAMES = { HT: /a[yi]+ti|haiti/, US: /etazini|etats.unis|usa|united states/, DO: /domin[iy][kc]/, BR: /br[ea][sz]il/, FR: /frans|france/, ES: /espay|espan|spain/, MX: /me[kx]s?i[kc]/, CL: /chili|chile/ };
export function certLang(country) {
  const t = String(country || ''), f = [...t].map(c => c.codePointAt(0)).filter(c => c >= 0x1f1e6 && c <= 0x1f1ff).slice(0, 2), low = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const iso = f.length === 2 ? String.fromCharCode(...f.map(c => c - 0x1f1e6 + 65)) : /^[a-z]{2}$/.test(low) ? low.toUpperCase() : Object.keys(NAMES).find(k => NAMES[k].test(low)) || '';
  return Object.keys(LANG).find(l => iso && LANG[l].split(' ').includes(iso)) || 'en';
}
const certNo = () => `KVX-${today().slice(2, 4)}-` + [...crypto.randomBytes(8)].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b & 31]).join('');
// 2 lyen: lyen piblik la (kòd QR a) sèlman verifye; lyen etidyan an gen yon kle sekrè ki louvri orijinal la ak siyati a
const certUrl = (no) => `${SITE}/setifika?n=${no}`, certKey = (no) => linkSig('cert:' + no).slice(0, 24), certOwn = (no) => `${certUrl(no)}&k=${certKey(no)}`;
export { certOwn };
const oneCert = async (q) => (await db(`certificates?${q}&select=*`))[0];
// Chèche ak non: fòk se tout non an, jan l ekri sou sètifika a (aksan, majiskil ak lòd mo yo pa konte)
const flat = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
async function byName(n) {
  const q = flat(cut(n, 120)); if (q.split(' ').length < 2 || /^kvx/i.test(String(n).trim())) return { ok: false };
  const L = (await db('certificates?pending=eq.false&select=no,name,course,date,revoked&order=date.desc&limit=5000')).filter(c => !c.revoked && flat(c.name) === q);
  return L.length === 1 ? certView(L[0].no) : L.length ? { ok: false, list: L.slice(0, 10).map(c => ({ no: c.no, name: c.name, course: c.course, date: c.date })) } : { ok: false };
}
export async function certView(n, k) {
  const no = String(n || '').trim().toUpperCase(); if (!/^KVX-\d{1,9}-[A-Z2-9]{8}$/.test(no)) return byName(n);
  const c = await oneCert(`no=eq.${no}`); if (!c || c.pending) return { ok: false }; if (c.revoked) return { ok: true, off: true, no };
  const full = !!k && same(String(k), certKey(no));
  return { ok: true, full, no, name: c.name, course: c.course, lang: c.lang, date: c.date, signer: c.signer, texts: fullTx(c, await certTxt()), sign: full ? c.sign : '', url: certUrl(no) };
}
// ---- Sètifika ki pare poukont yo: lè dat kou a fini epi tout pèman yo fèt, nou prepare l. Li pa valab toutotan admin lan pa siyen l. ----
const LAST = { informatique: 4 };
async function courseEnd(s) {
  const start = s.data?.start || s.session; if (!start) return '';
  let n = s.course === 'anglais' ? s.months_total : LAST[s.course]; if (!n) { const c = ((await db('settings?key=eq.courses&select=value'))[0]?.value || []).find(x => x.id === s.course); n = /mwa|month|mois/i.test(c?.dur || '') ? parseInt(c.dur, 10) : 0; }
  return n > 0 ? addMonths(start, n) : '';
}
export async function prepCerts(only) {
  const rows = only ? [await one(only)].filter(Boolean) : await db('students?status=in.(aktif,fini)&months_paid=gt.0&select=*', { all: true }); if (!rows.length) return [];
  const have = new Set((await db(`certificates?student_id=in.(${rows.map(r => r.id).join(',')})&select=student_id,revoked`)).filter(c => !c.revoked).map(c => +c.student_id)), t = today(), out = []; let signer = null;
  for (const s of rows) {
    if (have.has(+s.id) || (!only && s.data?.cert_skip) || String(s.name || '').trim().length < 3) continue;
    const end = await courseEnd(s); if (!only && (!end || end > t || (monthly(s) && s.months_paid < s.months_total))) continue;
    signer ??= (await db('settings?key=eq._cert_signer&select=value'))[0]?.value || '';
    const cid = CERT[s.course] ? s.course : 'lot', lang = certLang(s.country), course = CERT[cid]?.[lang] || ((await db('settings?key=eq.courses&select=value'))[0]?.value || []).find(x => x.id === s.course)?.name || courseName(s.course);
    await db('certificates', { method: 'POST', body: { no: certNo(), student_id: s.id, name: cut(s.name, 80).trim(), phone: s.phone || null, country: s.country || null, course_id: cid, course, lang, date: end && end <= t ? end : t, signer, sign: '', texts: {}, revoked: false, pending: true } }); out.push(s);
  }
  return out;
}
const okSign = (v) => !v || (/^data:image\/png;base64,iVBOR[A-Za-z0-9+/=]+$/.test(v) && v.length <= 220e3);
export async function registered(d) {        // fòm enskripsyon an
  const email = cut(d.email || d.to_email, 120).trim().toLowerCase(), course = courseId(d.kou_id || d.kou || d.cours); if (!/^[^\s@]+@[^\s@]+$/.test(email) || !course) return;
  const v = { name: cut(d.name || `${d.prenon || ''} ${d.nom || ''}`, 120).trim(), phone: cut(d.telephone, 40), country: cut(d.peyi || d.pays, 60), session: (await terms()).session, ...(course === 'informatique' ? { schedule: await infSched() } : {}) };
  const row = await find(email, course);
  if (!row) await db('students?on_conflict=email,course', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { email, course, ...v, months_total: course === 'anglais' ? (await terms()).months : 1, status: 'enskri' } });
  else if (row.status === 'enskri') await patch(row.id, v);
}
export async function setSchedule(b) {        // orè a chwazi apre enskripsyon an; apre premye pèman an, se admin lan ki chanje l
  const email = cut(b.email, 120).trim().toLowerCase(), v = cut(b.schedule, 120).trim(), s = email && await find(email, courseId(b.course)); if (!s || !v) return { ok: false, error: 'Enskripsyon an pa jwenn. Ranpli fòm nan ankò.' };
  if (s.status === 'enskri' || !s.schedule) await patch(s.id, { schedule: v }); return { ok: true };
}
// Enfòmatik gen yon sèl orè: sit la anrejistre l pou etidyan an san li pa bezwen chwazi
export const INF_SCHED = 'Samdi ak dimanch: 3 PM - 6 PM';
export const oneLine = (v) => String(v || INF_SCHED).split('\n').map(l => l.trim().replace(/\s*:\s*/, ', ').replace(/\s*\|\s*/g, ', ')).filter(Boolean).join('; ');
const infSched = async () => cut(oneLine((await db('settings?key=eq.sched_informatique&select=value'))[0]?.value), 120);
// Yon pèman konfime: konte l yon sèl fwa (pa referans)
export async function studentPaid(p, x = {}) {
  const email = cut(p.email, 120).trim().toLowerCase(), course = courseId(p.course), ref = String(p.ref || 'P' + p.id); if (!email || !course) return null;
  const T = await terms(); let row = await find(email, course);
  if (!row) { await db('students?on_conflict=email,course', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { email, course, name: cut(p.name, 120), phone: cut(p.phone, 40), country: cut(p.country, 60), session: T.session, months_total: course === 'anglais' ? T.months : 1, status: 'enskri', ...(course === 'informatique' ? { schedule: await infSched() } : {}) } }); row = await find(email, course); }
  const data = { ...(row.data || {}) }; data.refs = data.refs || []; if (data.refs.includes(ref)) return row; data.refs = data.refs.concat(ref).slice(-40);
  if (isPlan(p.course) && T.inf && !row.months_paid) { data.plan = 'mwa'; data.price = T.inf.price; row.months_total = T.inf.n; }
  const ang = course === 'anglais', mon = ang || data.plan === 'mwa', paid = row.months_paid + 1, total = mon ? row.months_total : 1, t = today();
  if (!data.start) { data.start = T.session > t ? T.session : t; if (ang) data.price = T.price; } else if (row.status === 'kite') data.start = addMonths(t, -(paid - 1));
  delete data.tries; delete data.retry; if (x.card) data.card = x.card;
  delete data.told; const all = mon && paid >= total, done = ang && all;      // peye tout vèsman yo pa vle di kou Enfòmatik la fini
  const up = { months_paid: paid, status: done ? 'fini' : 'aktif', method: x.method || p.method || row.method, last_paid_at: new Date().toISOString(), next_due: mon && !all ? addMonths(data.start, paid) : null, data, ...(row.months_total !== 1 ? { months_total: row.months_total } : {}) };
  if (x.sub) up.sub_id = x.sub; if (!row.phone && p.phone) up.phone = cut(p.phone, 40);
  await patch(row.id, up); return { ...row, ...up };
}
export const isAuto = (s) => !!(s && (s.sub_id || s.data?.card));
export const stopLink = (s) => `${SITE}/api/site?a=stop&t=${signId(s.id)}`;
export const payLink = (s) => `${SITE}/paiement?kou=${enc(s.course)}&r=${signId(s.id)}`;
export function planText(s) {                // fraz ki ale nan email yo
  if (!monthly(s)) return '';
  if (!s.next_due) return `Ou peye tout ${s.months_total} mwa yo. Mèsi!`;
  const a = '$' + (+s.data?.price || 45).toFixed(2);
  return `Ou peye ${s.months_paid} sou ${s.months_total} mwa. Pwochen pèman: ${a}, ${nice(s.next_due)}. ` + (isAuto(s) ? `L ap fèt otomatikman. Pou kanpe pèman otomatik yo: ${stopLink(s)}` : `Peye l isit la: ${payLink(s)}`);
}
export async function renewInfo(t) {
  const id = readId(t), s = id && await one(id); if (!s || s.status === 'fini' || !monthly(s) || (s.months_paid && !s.next_due && s.status !== 'kite')) return { ok: false, error: 'Lyen sa a pa bon ankò.' };
  const T = await terms(), price = +s.data?.price || T.price;
  return { ok: true, id: s.id, course: s.course, courseName: courseName(s.course), name: s.name, email: s.email, phone: s.phone, price, total_due: s.months_paid ? price : price + T.fee, month: s.months_paid + 1, total: s.months_total, due: s.next_due, auto: isAuto(s), first: !s.months_paid };
}
export async function stopAuto(s, by) {
  let how = 'manual';
  if (s.sub_id && await ppOn()) { const r = await pp(`/v1/billing/subscriptions/${enc(s.sub_id)}/cancel`, { method: 'POST', body: { reason: 'Etidyan an kanpe kou a' } }); if (!r.ok && r.status !== 404 && r.j?.details?.[0]?.issue !== 'SUBSCRIPTION_STATUS_INVALID') throw new Error('PayPal pa ka anile abònman an kounye a. Eseye ankò.'); how = 'ok'; }
  else if (!s.sub_id) how = 'ok';
  const data = { ...(s.data || {}) }; delete data.card; delete data.retry; delete data.tries;
  await patch(s.id, { status: 'kite', next_due: null, sub_id: how === 'ok' ? null : s.sub_id, data });
  if (by === 'etidyan') await notifyAdmin(`${s.name || s.email} kanpe kou a`, `${s.name} (${s.email}) kanpe pèman ${courseName(s.course)} li yo apre ${s.months_paid} mwa.${how === 'manual' ? ` Ale nan PayPal epi anile abònman ${s.sub_id}.` : ''}`).catch(() => {});
  return how;
}
// ---- Abònman PayPal ----
async function planId(T) {                    // yon plan PayPal pou chak pri; kreye yon sèl fwa
  const key = [T.price, T.fee, T.months].join('|'), sv = (await db('settings?key=eq._pp_plan&select=value'))[0]?.value; if (sv?.key === key) return sv.id;
  const usd = (v) => ({ value: v.toFixed(2), currency_code: 'USD' }); let product = sv?.product;
  if (!product) { const r = await pp('/v1/catalogs/products', { method: 'POST', rid: 'kx-product-angle', body: { name: 'Kovax Academy: Anglè', type: 'SERVICE' } }); if (!r.ok) throw new Error('PayPal product ' + r.status); product = r.j.id; }
  const r = await pp('/v1/billing/plans', { method: 'POST', rid: 'kx-plan-' + key, body: { product_id: product, name: `Anglè ${T.months} mwa`, status: 'ACTIVE', billing_cycles: [{ frequency: { interval_unit: 'MONTH', interval_count: 1 }, tenure_type: 'REGULAR', sequence: 1, total_cycles: T.months - 1, pricing_scheme: { fixed_price: usd(T.price) } }], payment_preferences: { auto_bill_outstanding: true, setup_fee: usd(T.price + T.fee), setup_fee_failure_action: 'CANCEL', payment_failure_threshold: 2 } } });
  if (!r.ok) throw new Error('PayPal plan ' + r.status + ' ' + (r.j.details?.[0]?.issue || ''));
  await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_pp_plan', value: { key, id: r.j.id, product, all: (sv?.all || []).concat(r.j.id).slice(-30) } } }); return r.j.id;
}
export async function subCreate(b) {          // premye mwa + frè jodi a, answit rès mwa yo
  const T = await terms(), t = today(); if (Math.abs(T.price + T.fee - parseFloat(b.amount)) > .011) return { ok: false, error: 'Pri a chanje. Rechaje paj la anvan ou peye.' };
  try {
    const email = cut(b.email, 120).trim(), g = cut(b.first, 60).trim(), l = cut(b.last, 60).trim();
    const r = await pp('/v1/billing/subscriptions', { method: 'POST', body: { plan_id: await planId(T), start_time: addMonths(T.session > t ? T.session : t, 1) + 'T14:00:00Z', custom_id: 'c:anglais', ...(email || (g && l) ? { subscriber: { ...(email ? { email_address: email } : {}), ...(g && l ? { name: { given_name: g, surname: l } } : {}) } } : {}), application_context: { brand_name: 'Kovax Academy', shipping_preference: 'NO_SHIPPING', user_action: 'SUBSCRIBE_NOW', return_url: SITE + '/paiement?kou=anglais', cancel_url: SITE + '/paiement?kou=anglais' } } });
    if (r.ok && r.j.id) return { ok: true, id: r.j.id }; throw new Error(r.status + ' ' + (r.j.details?.[0]?.issue || r.j.name || ''));
  } catch (e) { console.error('[subCreate]', e.message); return { ok: false, error: 'PayPal pa reponn. Eseye ankò.' }; }
}
export async function subRecord(b, country) {
  const id = cut(b.id || b.ref, 40).trim(); if (!/^I-[A-Z0-9]{6,20}$/.test(id)) return { ok: false, error: 'Abònman an pa bon.' };
  if ((await db(`payments?ref=eq.${id}&select=id`)).length) return { ok: true, ref: id };
  const T = await terms(); let status = 'pending', amount = T.price + T.fee, email = cut(b.email, 120).trim(), name = cut(b.name, 120), note = `Abònman PayPal ${id}. Verifye l nan PayPal, epi konfime l.`;
  if (await ppOn()) try {
    const r = await pp('/v1/billing/subscriptions/' + id), s = r.j, mine = (await db('settings?key=eq._pp_plan&select=value'))[0]?.value?.all || [];
    if (r.ok && s.status === 'ACTIVE' && mine.includes(s.plan_id)) { status = 'paid'; note = 'Abònman PayPal'; }      // se plan sa yo sèlman sèvè a kreye, ak bon pri a
    else note = `PayPal: ${s.status || r.status}. Verifye l nan PayPal.`;
    email = email || s.subscriber?.email_address || '';
  } catch {}
  await db('payments?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { ref: id, method: 'paypal-abònman', status, amount, email, name, phone: cut(b.phone, 40), course: 'anglais', country: cut(b.country, 60) || country, note } });
  return { ok: true, ref: id, fresh: true, status };
}
// ---- Chak jou: raple, pèman kat, verifye abònman ----
async function chargeCard(s) {
  const n = s.months_paid + 1, tries = s.data.tries || 0, amt = (+s.data.price || 45).toFixed(2); let vid = s.data.card.id;
  if (!vid && s.data.card.customer) { const r = await pp('/v3/vault/payment-tokens?customer_id=' + enc(s.data.card.customer)); vid = (r.j.payment_tokens || [])[0]?.id; if (vid) s.data.card.id = vid; }
  if (!vid) return { declined: true };
  const rid = `kx-${s.id}-${n}-${tries}`;   // menm nimewo = PayPal pa janm chaje de fwa
  let r = await pp('/v2/checkout/orders', { method: 'POST', rid, body: { intent: 'CAPTURE', purchase_units: [{ description: `Kovax Academy: ${courseName(s.course)}, mwa ${n}`, custom_id: 'r:' + s.id, amount: { currency_code: 'USD', value: amt } }], payment_source: { card: { vault_id: vid, stored_credential: { payment_initiator: 'MERCHANT', payment_type: 'RECURRING', usage: 'SUBSEQUENT' } } } } });
  if (r.ok && r.j.status !== 'COMPLETED' && r.j.id) r = await pp(`/v2/checkout/orders/${r.j.id}/capture`, { method: 'POST', rid: rid + 'c', body: {} });
  const cap = (r.j.purchase_units?.[0]?.payments?.captures || [])[0];
  if (r.ok && cap?.status === 'COMPLETED') return { paid: true, ref: r.j.id, amount: +cap.amount.value };
  if (cap?.status === 'PENDING' || r.status >= 500 || r.status === 429 || r.status === 401) return { wait: true };
  return { declined: true };
}
async function mail(s, key, subject, text) {
  if (s.last_notice === key) return; const m = await sendStudent(s, subject, text).catch(() => ({}));
  if (m.emailed) await patch(s.id, { last_notice: key, last_email_at: new Date().toISOString() });
}
export async function daily() {
  const k = (await db('settings?key=eq._cron&select=value'))[0]?.value; if (k && Date.now() - k.at < 1800e3) return { ok: true, skipped: true };
  await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_cron', value: { at: Date.now() } } });
  const t = today(), end = Date.now() + 45e3, out = { checked: 0, paid: 0, late: 0, left: 0, errors: 0 }, unpaid = [];
  const rows = await db('students?status=in.(aktif,anreta)&next_due=not.is.null&select=*&order=next_due.asc', { all: true });
  for (let s of rows) {
    if (Date.now() > end) break; if (!s.next_due) continue; out.checked++;
    try {
      if (s.sub_id) {
        if (!await ppOn()) continue;
        const r = await pp('/v1/billing/subscriptions/' + enc(s.sub_id)); if (!r.ok) continue;
        const done = 1 + +((r.j.billing_info?.cycle_executions || []).find(c => c.tenure_type === 'REGULAR')?.cycles_completed || 0);
        for (let n = s.months_paid + 1; n <= Math.min(done, s.months_total); n++) { s = await record(s, `${s.sub_id}-${n}`, +s.data.price || 45, 'paypal-abònman'); out.paid++; }
        if (r.j.status === 'CANCELLED' && s.months_paid < s.months_total) { await patch(s.id, { status: 'kite', next_due: null, sub_id: null }); out.left++; await notifyAdmin(`${s.name || s.email} anile abònman li`, `${s.name} (${s.email}) anile abònman PayPal la apre ${s.months_paid} mwa.`).catch(() => {}); }
        else if (r.j.status === 'SUSPENDED' && s.status !== 'anreta') { await patch(s.id, { status: 'anreta' }); out.late++; await mail(s, s.next_due + ':late', 'Pèman ou pa pase', `PayPal pa t ka pran pèman ${nice(s.next_due)} a. Verifye kat ou nan kont PayPal ou.`); }
        continue;
      }
      const a = '$' + (+s.data?.price || 45).toFixed(2);
      if (s.data?.card && await ppOn()) {
        if (t < s.next_due) { if (t >= addDays(s.next_due, -3)) await mail(s, s.next_due + ':pre', `Pwochen pèman ou: ${nice(s.next_due)}`, `Nou pral pran ${a} sou kat ou${s.data.card.last ? ' ki fini ak ' + s.data.card.last : ''} jou ki ${nice(s.next_due)}, pou mwa ${s.months_paid + 1} kou ${courseName(s.course)} a.\n\nSi ou pa vle kontinye, kanpe l isit la: ${stopLink(s)}`); continue; }
        if (s.data.retry && t < s.data.retry) continue;
        const c = await chargeCard(s);
        if (c.paid) { s = await record(s, c.ref, c.amount, 'kat-otomatik'); out.paid++; await mail(s, s.months_paid + ':ok', 'Pèman ou pase', `Nou resevwa ${a}. ${planText(s)}`); }
        else if (c.declined) { const tries = (s.data.tries || 0) + 1, data = { ...s.data, tries, retry: addDays(t, 3) }; if (tries >= 3) delete data.card; s = { ...s, data }; await patch(s.id, { status: 'anreta', data }); out.late++;
          await mail(s, `${s.next_due}:no${tries}`, 'Kat ou a pa pase', `Nou pa t ka pran ${a} pou mwa ${s.months_paid + 1} kou ${courseName(s.course)} a.${tries < 3 ? ' N ap eseye ankò nan 3 jou.' : ''} Ou ka peye ak yon lòt kat isit la: ${payLink(s)}`); await notifyAdmin(`Kat la pa pase: ${s.name || s.email}`, `${s.name} (${s.email}): kat la refize ${a} (esè ${tries} sou 3).`).catch(() => {}); }
        continue;
      }
      if (t >= addDays(s.next_due, 1)) {
        if (s.status !== 'anreta') { await patch(s.id, { status: 'anreta' }); out.late++; }
        if (s.data?.told !== s.next_due) { s.data = { ...(s.data || {}), told: s.next_due }; await patch(s.id, { data: s.data }); unpaid.push(s); }
        // Raple jiskaske li peye: 1, 4, 8 ak 15 jou apre dat la, epi nou sispann anbete l
        const d = Math.round((Date.parse(t) - Date.parse(s.next_due)) / 864e5), step = [1, 4, 8, 15].filter(x => d >= x).pop();
        await mail(s, s.next_due + ':late' + (step > 1 ? step : ''), step > 1 ? 'Raple: pèman ou poko rive' : 'Pèman ou an reta', `Pèman ${a} pou mwa ${s.months_paid + 1} kou ${courseName(s.course)} a te dwe fèt ${nice(s.next_due)}. Peye l isit la: ${payLink(s)}\n\nSi ou deja peye, reponn email sa a.`); }
      else if (t === s.next_due) await mail(s, s.next_due + ':jodi', 'Jodi a se jou pèman ou', `Pèman ${a} pou mwa ${s.months_paid + 1} kou ${courseName(s.course)} a dwe fèt jodi a. Peye l isit la pou ou pa pèdi okenn klas: ${payLink(s)}\n\nSi ou deja peye, ou pa bezwen fè anyen.`);
      else if (t >= addDays(s.next_due, -3)) await mail(s, s.next_due + ':pre', `Pwochen pèman ou: ${nice(s.next_due)}`, `Pèman ${a} pou mwa ${s.months_paid + 1} kou ${courseName(s.course)} a dwe fèt ${nice(s.next_due)}. Peye l isit la: ${payLink(s)}`);
    } catch (e) { out.errors++; console.error('[daily]', s.id, e.message); }
  }
  // Moun ki ranpli fòm nan men ki poko peye: yon raple apre 1 jou ak apre 4 jou, epi mèt lekòl la konnen
  try {
    const W = await db(`students?status=eq.enskri&months_paid=eq.0&created_at=gte.${new Date(Date.now() - 12 * 864e5).toISOString()}&created_at=lte.${new Date(Date.now() - 20 * 36e5).toISOString()}&select=*&order=created_at.asc&limit=60`), P = W.length ? new Set((await db('payments?status=eq.pending&select=email', { all: true })).map(x => String(x.email || '').toLowerCase())) : new Set();
    for (const s of W) {
      if (Date.now() > end) break; if (P.has(String(s.email).toLowerCase())) continue; const d = (Date.now() - Date.parse(s.created_at)) / 864e5, key = d >= 4 ? 'fini4' : 'fini1'; if (s.last_notice === key) continue;
      const first = !s.last_notice; await mail(s, key, 'Fini enskripsyon ou', `Enfòmasyon ou yo sove, men pèman kou ${courseName(s.course)} a poko fèt. Plas ou ap konfime depi ou peye: ${SITE}/paiement?kou=${enc(s.course)}\n\nSi ou gen yon kesyon oswa yon pwoblèm pou peye, reponn email sa a.`); out.wait = (out.wait || 0) + 1;
      if (first) { await waAlert('Enskri men li poko peye', s.name, s.phone, s.email, courseName(s.course)); await pushAll({ title: 'Enskri men li poko peye', body: `${s.name || s.email}, ${courseName(s.course)}`, url: '/admin#stu', tag: 'fini-' + s.id }).catch(() => {}); }
    }
  } catch (e) { out.errors++; console.error('[fini]', e.message); }
  // Admin lan konnen touswit ki etidyan ki pa peye mwa a
  if (unpaid.length) {
    const L = unpaid.map(s => `${s.name || s.email} (${courseName(s.course)}): $${(+s.data?.price || 45).toFixed(2)}, mwa ${s.months_paid + 1}, te dwe peye ${nice(s.next_due)}${s.phone ? ', ' + s.phone : ''}`), one = unpaid.length === 1;
    await notifyAdmin(one ? `${unpaid[0].name || unpaid[0].email} poko peye mwa a` : `${unpaid.length} etidyan poko peye mwa a`, L.join('\n') + '\n\nNou voye yon email ak lyen pèman an ba yo.').catch(() => {});
    await pushAll({ title: one ? 'Yon etidyan poko peye' : `${unpaid.length} etidyan poko peye`, body: unpaid.slice(0, 3).map(s => s.name || s.email).join(', '), url: '/admin#stu', tag: 'poko-peye' }).catch(() => {});
    for (const s of unpaid.slice(0, 12)) await waAlert('Poko peye mwa a', s.name, s.phone, s.email, `${courseName(s.course)}, $${(+s.data?.price || 45).toFixed(2)}, mwa ${s.months_paid + 1}, te dwe peye ${nice(s.next_due)}`);
  }
  // Kou ki fini: prepare sètifika yo, epi di admin lan vin siyen
  try { const C = await prepCerts(); out.certs = C.length; if (C.length) { const w = C.length === 1 ? `Sètifika ${C[0].name} pare` : `${C.length} sètifika pare`; await notifyAdmin(`${w} pou siyen`, C.map(s => `${s.name}, ${courseName(s.course)}`).join('\n') + '\n\nLouvri admin lan, Sètifika, epi peze “Siyen epi voye”. Etidyan an ap resevwa l sou email li.').catch(() => {}); await pushAll({ title: w, body: 'Siyen l pou etidyan an resevwa l.', url: '/admin#cert', tag: 'setifika' }).catch(() => {}); } } catch (e) { out.errors++; console.error('[certs]', e.message); }
  return { ok: true, ...out };
}
async function record(s, ref, amount, method) {
  await db('payments?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { ref, method, status: 'paid', amount, email: s.email, name: s.name, phone: s.phone, course: s.course, country: s.country, note: `Mwa ${s.months_paid + 1}` } });
  await pushAll({ title: `Pèman resevwa: $${(+amount).toFixed(2)}`, body: `${s.name || s.email}, ${courseName(s.course)}, mwa ${s.months_paid + 1}`, url: '/admin#pay', tag: ref }).catch(() => {});
  await waAlert('Pèman resevwa', s.name, s.phone, s.email, `$${(+amount).toFixed(2)}, ${courseName(s.course)}, mwa ${s.months_paid + 1}`);
  return await studentPaid({ ref, email: s.email, course: s.course }, { method });
}
// ---- Admin ----
async function mailCert(c) {
  const s = c.student_id && await one(c.student_id); if (!s?.email) return { emailed: false, reason: 'Pa gen email pou etidyan sa a. Voye lyen an sou WhatsApp.' };
  const m = await sendCert(s.email, c, certOwn(c.no), certUrl(c.no)); if (m.emailed) await db(`certificates?id=eq.${c.id}`, { method: 'PATCH', body: { mailed_at: new Date().toISOString() } }); return m;
}
export const admin = {
  students: async () => Promise.all((await db('students?select=*&order=created_at.desc', { all: true })).map(async ({ data, ...s }) => ({ ...s, photo: /^r2:/.test(data?.photo || '') ? await r2Url('GET', data.photo.slice(3), 6 * 36e5).catch(() => '') : '', auto: s.sub_id ? 'PayPal' : data?.card ? 'Kat' : '', last4: data?.card?.last || '', price: data?.price || null, plan: monthly({ ...s, data }), payLink: monthly({ ...s, data }) && s.months_paid && (s.next_due || s.status === 'kite') && s.status !== 'fini' ? payLink(s) : '', lang: certLang(s.country) }))),
  async certs() { const [L, S] = await Promise.all([db('certificates?select=*&order=created_at.desc', { all: true }), db('students?select=id,email', { all: true })]), E = Object.fromEntries(S.map(s => [s.id, s.email])); return L.map(({ sign, ...c }) => ({ ...c, signed: !!sign, email: E[c.student_id] || '', url: certOwn(c.no) })); },
  async certSign({ ids, sign, signer }) {   // siyen, rann li valab, epi voye l bay etidyan an
    const S = Object.fromEntries((await db('settings?key=in.(_cert_sign,_cert_signer)&select=key,value')).map(x => [x.key, x.value])), who = cut(signer || S._cert_signer, 80).replace(/[<>]/g, '').trim(), out = [];
    if (sign && !okSign(sign)) throw new Error('Siyati a pa bon. Eseye ankò.'); if (who.length < 3) throw new Error('Mete non moun ki siyen sètifika yo.');
    if (signer) await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_cert_signer', value: who, updated_at: new Date().toISOString() } });
    for (const id of (ids || []).slice(0, 10)) {
      const c = await oneCert(`id=eq.${+id}`); if (!c || !c.pending) continue; const g = c.sign || sign || S._cert_sign; if (!g) throw new Error('Siyen yon fwa anvan, epi eseye ankò.');
      await db(`certificates?id=eq.${c.id}`, { method: 'PATCH', body: { sign: g, signer: c.signer || who, pending: false, texts: { ...(c.texts || {}), z: freeze(c, await certTxt()) }, updated_at: new Date().toISOString() } });
      const m = await mailCert({ ...c, signer: c.signer || who }); out.push({ id: c.id, name: c.name, ok: !!m.emailed, reason: m.reason || '' }); if (ids.length > 1) await new Promise(y => setTimeout(y, 550));
    }
    return out;
  },
  async certMail({ id }) { const c = await oneCert(`id=eq.${+id}`); if (!c || c.pending || c.revoked) throw new Error('Siyen sètifika a anvan ou voye l.'); const m = await mailCert(c); if (!m.emailed) throw new Error(m.reason || 'Email la pa pati.'); return { to: m.to }; },
  async certSkip({ id }) { const c = await oneCert(`id=eq.${+id}`); if (!c?.pending) throw new Error('Sètifika sa a siyen deja.'); const s = c.student_id && await one(c.student_id); if (s) await patch(s.id, { data: { ...(s.data || {}), cert_skip: today() } }); await db(`certificates?id=eq.${c.id}`, { method: 'DELETE' }); return { ok: true }; },
  async todo() {   // sa ki bezwen admin lan jodi a
    const q = (p) => db(p).catch(() => []), n = (p) => q(p).then(r => r.length);
    const [certs, pays, orders, late, temo, prods, st, S] = await Promise.all([n('certificates?pending=eq.true&select=id'), n('payments?status=eq.pending&select=id'), n('market_orders?status=eq.unverified&select=id'), n('students?status=eq.anreta&select=id'), q('messages?kind=eq.temwayaj&select=data&limit=300'), q('market_products?active=eq.true&select=id,type,title,files,file_path,access_url'), q('students?status=in.(aktif,enskri)&select=course,schedule,status'), q('settings?key=in.(_class_links,_cert_sign,session_date)&select=key,value')]);
    const K = Object.fromEntries(S.map(x => [x.key, x.value])), L = K._class_links || {}, act = st.filter(s => s.status === 'aktif');
    return { certs, pays, orders, late, temo: temo.filter(x => !x.data?.ok).length, noFile: prods.filter(p => !['bundle', 'premium'].includes(p.type) && !(p.files || []).length && !p.file_path && !p.access_url).map(p => p.title), noLink: [...new Set(act.filter(s => !L[s.course] && !L[`${s.course}|${s.schedule}`]).map(s => courseName(s.course)))], noLinks: !Object.keys(L).length, noSign: !K._cert_sign };
  },
  async certGet({ id }) { const c = await oneCert(`id=eq.${+id}`); if (!c) throw new Error('Sètifika a pa jwenn.'); return { ...c, url: certOwn(c.no) }; },
  async certSave(b) {
    const t = (v, n) => cut(v, n).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim(), old = b.id ? await oneCert(`id=eq.${+b.id}`) : null; if (b.id && !old) throw new Error('Sètifika a pa jwenn.');
    const st = b.student_id ? await one(b.student_id) : null, name = t(b.name, 80), signer = t(b.signer, 80), cid = CERT[b.course_id] ? b.course_id : 'lot', lang = ['ht', 'fr', 'en', 'es', 'pt'].includes(b.lang) ? b.lang : certLang(b.country || st?.country);
    if (name.length < 3) throw new Error('Mete non konplè etidyan an.'); if (signer.length < 3) throw new Error('Mete non moun ki siyen sètifika a.');
    if (!/^\d{4}-\d\d-\d\d$/.test(b.date || '') || isNaN(Date.parse(b.date)) || b.date > today()) throw new Error('Mete dat etidyan an te fini kou a. Li pa ka yon dat ki poko rive.');
    const course = t(b.course, 70) || CERT[cid]?.[lang]; if (!course) throw new Error('Mete non kou a.'); if (!okSign(b.sign)) throw new Error('Siyati a pa bon. Eseye ankò.');
    const texts = Object.fromEntries(['t', 'a', 'b', 'd', 'g'].map(k => [k, t(b.texts?.[k], 90)]).filter(([, v]) => v)); Object.assign(texts, cleanTx(b.texts)); if (!old?.pending) texts.z = freeze({ course_id: cid, lang, texts: old?.texts }, await certTxt());
    const row = { student_id: st?.id || null, name, phone: t(b.phone, 40) || null, country: t(b.country, 60) || null, course_id: cid, course, lang, date: b.date, signer, sign: b.sign || '', texts, updated_at: new Date().toISOString() };
    let no = old?.no; if (old) await db(`certificates?id=eq.${old.id}`, { method: 'PATCH', body: row }); else { no = certNo(); await db('certificates', { method: 'POST', body: { ...row, no, pending: false } }); }
    await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_cert_signer', value: signer, updated_at: new Date().toISOString() } });
    const c = await oneCert(`no=eq.${no}`); return { ...c, url: certOwn(no) };
  },
  async certTpl() { return { def: certDef, saved: await certTxt() }; },
  async certTplSave({ course, lang, texts }) {   // modèl la, pa kou ak pa lang
    if (!certDef[course]?.[lang]) throw new Error('Chwazi yon kou ak yon lang.'); const S = await certTxt(), v = cleanTx(texts); S[course] = { ...(S[course] || {}) }; if (Object.keys(v).length) S[course][lang] = v; else delete S[course][lang];
    await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_cert_txt', value: S, updated_at: new Date().toISOString() } }); return { def: certDef, saved: S };
  },
  // Efase yon moun nèt: enskripsyon, pèman ak foto prèv, sètifika, kòmand, mesaj ak nouvèl. go=false montre konbyen sèlman.
  async personPurge({ email, go, same: also }) {
    const em = String(email || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+$/.test(em)) throw new Error('Moun sa a pa gen email. Efase chak bagay apa.');
    const lk = enc(em.replace(/[\\%_*]/g, x => x === '*' ? '_' : '\\' + x)), mine = async (t, c) => (await db(`${t}?email=ilike.${lk}&select=email,${c}&limit=1000`)).filter(x => String(x.email || '').trim().toLowerCase() === em);
    const [S, P, O, G, N] = await Promise.all([mine('students', '*'), mine('payments', 'id,name,proof'), mine('market_orders', 'id,name,proof'), mine('messages', 'id'), mine('subscribers', 'id')]);
    const stop = S.find(isAuto); if (stop) throw new Error(`${stop.name || em} gen pèman otomatik. Mete l sou “Kite kou a” anvan, pou pèman yo kanpe, epi efase l.`);
    // Sètifika: pa nimewo etidyan an, epi, si admin lan dakò, sa ki pa gen etidyan ankò men ki gen menm non egzat
    const nm = new Set([...S, ...P].map(x => flat(x.name)).filter(Boolean)), ids = new Set(S.map(s => +s.id)), all = await db('certificates?select=id,student_id,name', { all: true }), live = new Set((await db('students?select=id', { all: true })).map(x => +x.id));
    const own = all.filter(c => ids.has(+c.student_id)), twin = all.filter(c => (!c.student_id || !live.has(+c.student_id)) && nm.has(flat(c.name))), C = also === true ? [...own, ...twin] : own, n = { students: S.length, payments: P.length, certs: own.length, twin: twin.length, orders: O.length, messages: G.length, news: N.length };
    if (go !== true) return { n, name: S[0]?.name || P[0]?.name || O[0]?.name || em };
    for (const [t, L] of [['certificates', C], ['payments', P], ['market_orders', O], ['messages', G], ['subscribers', N], ['students', S]]) for (let i = 0; i < L.length; i += 100) await db(`${t}?id=in.(${L.slice(i, i + 100).map(x => x.id).join(',')})`, { method: 'DELETE' });
    await Promise.all([...P, ...O, ...S.map(s => ({ proof: s.data?.photo }))].filter(x => String(x.proof || '').startsWith('r2:')).slice(0, 40).map(x => media('/files?key=' + enc(x.proof.slice(3)), { method: 'DELETE' }).catch(() => {})));
    return { n, done: true };
  },
  async certOff({ id, off = true }) { await db(`certificates?id=eq.${+id}`, { method: 'PATCH', body: { revoked: !!off } }); return { ok: true }; },
  async certDelete({ id }) { const c = await oneCert(`id=eq.${+id}`); if (c && !c.revoked) throw new Error('Anile sètifika a anvan ou efase l.'); await db(`certificates?id=eq.${+id}`, { method: 'DELETE' }); return { ok: true }; },
  async signSave({ image }) {   // siyati nòmal la: li parèt poukont li sou nouvo sètifika yo
    const v = String(image || ''); if (!okSign(v)) throw new Error('Siyati a pa bon. Eseye ankò.');
    if (v) await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_cert_sign', value: v, updated_at: new Date().toISOString() } }); else await db('settings?key=eq._cert_sign', { method: 'DELETE' });
    return { ok: true };
  },
  async classLinksSave({ links }) {   // lyen klas an dirèk: pa kou, oswa pa orè ("kou|orè")
    const out = {}; for (const [k, v] of Object.entries(links || {}).slice(0, 200)) { const u = String(v || '').trim(); if (!u) continue; let ok = false; try { ok = new URL(u).protocol === 'https:'; } catch {} if (!ok || u.length > 600) throw new Error('Lyen sa a pa bon: ' + u.slice(0, 60) + '. Li dwe kòmanse ak https://'); out[cut(k, 200)] = u; }
    await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_class_links', value: out, updated_at: new Date().toISOString() } }); return out;
  },
  async waSave({ num, group }) {   // nimewo WhatsApp lekòl la ak gwoup la: se etidyan ki peye sèlman ki wè yo
    let n = String(num || '').replace(/\D/g, ''); if (n.length === 10) n = '1' + n; if (n && (n.length < 8 || n.length > 15)) throw new Error('Nimewo a pa bon. Mete l ak kòd peyi a, egzanp 1 954 000 0000.');
    const g = String(group || '').trim(); if (g && !/^https:\/\/chat\.whatsapp\.com\/[\w?=&-]{10,120}$/.test(g)) throw new Error('Lyen gwoup la dwe kòmanse ak https://chat.whatsapp.com/');
    const value = { num: n, group: g }; await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_wa', value, updated_at: new Date().toISOString() } }); return value;
  },
  async studentSave({ id, status, schedule, note, name, phone }) {
    const s = await one(id); if (!s) throw new Error('Etidyan an pa jwenn.'); const up = {};
    if (status && status !== s.status) { if (!['enskri', 'aktif', 'anreta', 'kite', 'fini'].includes(status)) throw new Error('Estati pa bon.'); if (status === 'kite') { const how = await stopAuto(s); return { how, sub: s.sub_id }; } up.status = status; if (status === 'aktif' && monthly(s) && !s.next_due && s.months_paid && s.months_paid < s.months_total) up.next_due = addMonths(today(), 1); }
    for (const [k, v, n] of [['schedule', schedule, 120], ['note', note, 1000], ['name', name, 120], ['phone', phone, 40]]) if (v !== undefined) up[k] = cut(v, n) || null;
    if (Object.keys(up).length) await patch(id, up); return { how: 'ok', cert: status === 'fini' && s.status !== 'fini' ? (await prepCerts(id)).length > 0 : false };
  },
  async studentDelete({ ids }) {   // pèman ak sètifika yo rete nan dosye yo
    const L = (Array.isArray(ids) ? ids : []).map(Number).filter(Number.isInteger).slice(0, 200); if (!L.length) throw new Error('Chwazi yon etidyan.');
    const R = await db(`students?id=in.(${L.join(',')})&select=*`), stop = R.find(isAuto); if (stop) throw new Error(`${stop.name || stop.email} gen pèman otomatik. Mete l sou “Kite kou a” anvan, pou pèman yo kanpe, epi efase l.`);
    if (R.length) await db(`students?id=in.(${R.map(x => x.id).join(',')})`, { method: 'DELETE' }); return { n: R.length };
  },
  async studentMail({ ids, subject, body }) {   // admin lan voye 5 pa 5
    if (!String(subject || '').trim() || !String(body || '').trim()) throw new Error('Mete yon sijè ak yon mesaj.');
    const out = []; for (const id of (ids || []).slice(0, 5)) { const s = await one(id); if (!s) continue; const f = (x) => String(x).replace(/\{non\}/gi, (s.name || '').split(' ')[0] || 'zanmi').slice(0, 6000);
      const m = await sendStudent(s, f(subject).slice(0, 180), f(body), true); if (m.emailed) await patch(s.id, { last_email_at: new Date().toISOString() }); out.push({ id: s.id, ok: m.emailed, reason: m.reason }); await new Promise(y => setTimeout(y, 550)); }
    return out;
  }
};
