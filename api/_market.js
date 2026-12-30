import crypto from 'node:crypto';
import { db, signedPrivateLink, signedPrivateUpload } from './_db.js';
import { r2Url, r2On } from './_live.js';
import { sendOrderLinks, sendCourseInfo, notifyAdmin } from './_mail.js';
import { p as para, facts } from './_tpl.js';
import { waAlert } from './_wa.js';
import { pp, ppOn, payReady } from './_paypal.js';
import { pushAll } from './_push.js';
import { studentPaid, planText, terms, renewInfo, isPlan } from './_students.js';
export { payReady };
// Frè sèvis Market la: li kouvri frè PayPal la, pou ou resevwa tout pri ou mete a. Li swiv pri a poukont li.
export async function marketFee() { const v = (await db('settings?key=eq.market_fee&select=value'))[0]?.value || {}; return { on: v.on !== false, pct: Math.min(15, Math.max(0, num(v.pct, 3.49))), fix: Math.min(5, Math.max(0, num(v.fix, .49))) }; }
export const feeOn = (sub, f) => f.on && sub > 0 ? Math.ceil(((sub + f.fix) / (1 - f.pct / 100) - sub) * 100 - 1e-6) / 100 : 0;
const cut = (v, n = 200) => String(v ?? '').slice(0, n);
export const allProducts = () => db('market_products?select=*&order=sort.asc,created_at.asc');
// Piblik: san chemen fichye ni lyen aksè
export const marketPage = async () => (await db('settings?key=eq.market_page&select=value'))[0]?.value || {};
export async function publicProducts() {
  const all = await allProducts(), own = (p) => !!((p.files || []).length || p.file_path || p.access_url);   // èske kliyan an ap jwenn yon bagay touswit
  const ready = (p) => p.type === 'bundle' ? ['info', 'english'].every(i => all.some(x => x.id === i && own(x))) : p.type === 'premium' ? own(p) || all.some(x => x.active && own(x)) : own(p);
  return all.filter(p => p.active).map(p => ({ id: p.id, type: p.type, title: p.title, cat: p.cat, price: +p.price, oldPrice: p.old_price == null ? null : +p.old_price, img: p.img, desc: p.description, meta: p.meta || [], badge: p.badge, ready: ready(p) }));
}
export async function fileLink(path, hours = 48) {       // "r2:prv/…" (Cloudflare) oswa "sb:…" (Supabase prive)
  if (!path) return null;
  return path.startsWith('r2:') ? r2Url('GET', path.slice(3), hours * 3600e3) : signedPrivateLink(path.replace(/^sb:/, ''), hours * 3600);
}
export async function downloadsFor(items, hours) {
  const all = await allProducts(), by = Object.fromEntries(all.map(p => [p.id, p])), out = [];
  const ids = [...new Set(items.flatMap(i => i.id === 'bundle' ? ['info', 'english'] : i.id === 'premium' ? ['premium', ...all.filter(p => p.active && !['premium', 'bundle'].includes(p.type)).map(p => p.id)] : [i.id]))];
  for (const id of ids) { const p = by[id]; if (!p) continue; let n = 0;
    const fs = (p.files || []).length ? p.files : p.file_path ? [{ path: p.file_path }] : [];
    for (const f of fs) { try { const url = await fileLink(f.path, hours); if (url) { n++; out.push({ id, title: fs.length > 1 ? `${p.title}: ${f.name || n}` : p.title, url, kind: /\.(mp4|webm|mov|m4v)$/i.test(f.path) ? 'video' : 'file' }); } } catch {} }
    if (p.access_url) { n++; out.push({ id, title: p.title, url: p.access_url, kind: 'access' }); }
    if (!n && p.type !== 'premium') out.push({ id, title: p.title, url: null, kind: 'file' }); }
  return out;
}
const num = (v, d) => { const n = parseFloat(v); return isNaN(n) ? d : n; };
// Montan minimòm nou aksepte pou yon pèman kou ki soti nan bouton PayPal la
export async function enough(course, email, got) {
  const c = await coursePrice(course); if (!c) return true; const T = await terms(); let need = c.total;
  if (c.id === 'anglais') need = T.price; else if (T.inf && c.id.startsWith('informatique')) { const s = (await db(`students?email=eq.${encodeURIComponent(String(email || '').trim().toLowerCase())}&course=eq.informatique&select=months_paid,data`))[0]; if (s?.data?.plan === 'mwa' && s.months_paid) need = +s.data.price || T.inf.price; }
  return got + .011 >= need;
}
async function coursePrice(id) {              // menm frè pou tout metòd; pa gen tax
  const S = Object.fromEntries((await db('settings?select=key,value')).filter(x => !x.key.startsWith('_')).map(x => [x.key, x.value])), low = String(id || '').toLowerCase();
  const c = (S.courses || []).find(x => x.active !== false && (x.id === low || String(x.name || '').toLowerCase().trim() === low.trim()));
  if (c) return { id: c.id, name: c.name, total: num(c.price, 0) + num(c.fee, 0) };
  if (low.includes('ang')) { const T = await terms(); return { id: 'anglais', name: 'Anglè', total: T.price + T.fee }; }
  if (/^(inf|enf)/.test(low) && isPlan(low)) { const T = await terms(); return T.inf ? { id: 'informatique pa mwa', name: 'Enfòmatik, pa mwa', total: T.inf.price + T.inf.fee, plan: 1 } : null; }
  if (/^(inf|enf)/.test(low)) return { id: 'informatique', name: 'Enfòmatik', total: num(S.price_informatique, 200) + num(S.fee_informatique, 8) };
  return null;
}
export async function ppCreate(b) {          // sèvè a kalkile pri a, pa navigatè a
  let total, desc, tag, auto = false;
  if (b.kind === 'market') {
    const by = Object.fromEntries((await allProducts()).filter(p => p.active).map(p => [p.id, p])), items = (Array.isArray(b.items) ? b.items : []).slice(0, 30);
    if (!items.length || items.some(i => !by[i?.id])) return { ok: false, error: 'Yon pwodwi pa disponib ankò. Rechaje paj la.' };
    total = items.reduce((s, i) => s + +by[i.id].price * Math.min(99, Math.max(1, parseInt(i.qty, 10) || 1)), 0); total += feeOn(total, await marketFee()); desc = 'Kovax Market'; tag = 'm';
  } else if (b.renew) { const r = await renewInfo(b.renew); if (!r.ok) return r; total = r.total_due; desc = `Kovax Academy: ${r.courseName}, mwa ${r.month}`; tag = 'r:' + r.id; auto = !!b.auto;
  } else { const c = await coursePrice(b.course); if (!c) return { ok: false, error: 'Kou a pa jwenn.' }; total = c.total; desc = 'Kovax Academy: ' + c.name; tag = 'c:' + c.id; auto = !!b.auto && (c.id === 'anglais' || !!c.plan); }
  total = Math.round(total * 100) / 100; if (!(total > 0)) return { ok: false, error: 'Pri a pa bon.' };
  if (Math.abs(total - parseFloat(b.amount)) > 0.011) return { ok: false, error: 'Pri a chanje. Rechaje paj la anvan ou peye.' };
  const base = { intent: 'CAPTURE', purchase_units: [{ description: desc.slice(0, 120), custom_id: tag.slice(0, 120), amount: { currency_code: 'USD', value: total.toFixed(2) } }] };
  const go = (body) => pp('/v2/checkout/orders', { method: 'POST', rid: crypto.randomUUID(), body });
  let r = null;      // pèman otomatik: PayPal kenbe kat la, sit la pa janm wè l
  if (auto) { r = await go({ ...base, payment_source: { card: { attributes: { vault: { store_in_vault: 'ON_SUCCESS' } }, stored_credential: { payment_initiator: 'CUSTOMER', payment_type: 'RECURRING', usage: 'FIRST' } } } }); if (!r.ok) console.error('PayPal vault', r.status, r.j.name, r.j.details?.[0]?.issue, r.j.debug_id); }
  if (!r?.ok) r = await go({ ...base, application_context: { shipping_preference: 'NO_SHIPPING', brand_name: 'Kovax Academy' } });
  if (!r.ok || !r.j.id) { console.error('PayPal create', r.status, r.j.name, r.j.debug_id); return { ok: false, error: 'PayPal pa reponn. Eseye ankò.' }; } return { ok: true, id: r.j.id };
}
// Yon pèman kou ki konfime: konte mwa a, epi voye enfòmasyon kou a
export async function settle(row, x = {}) {
  if (!x.quiet) await pushAll({ title: `Pèman resevwa: $${(+row.amount || 0).toFixed(2)}`, body: [row.name || row.email, row.course].filter(Boolean).join(', '), url: '/admin#pay', tag: row.ref || 'peman' }).catch(() => {}).then(() => waAlert('Pèman resevwa', row.name, row.phone, row.email, `$${(+row.amount || 0).toFixed(2)}, ${row.course || ''}`));
  const s = await studentPaid(row, { ...x, ...(/^I-/.test(row.ref || '') ? { sub: row.ref } : {}) }), m = await sendCourseInfo(row, planText(s)).catch(e => { console.error('[settle]', e.message); return {}; });
  if (m.emailed) await db(`payments?id=eq.${row.id}`, { method: 'PATCH', body: { info_sent_at: new Date().toISOString() } }); return m;
}
export async function ppCapture(b, country) {
  const id = cut(b.id, 40); if (!/^[A-Z0-9]{10,30}$/.test(id)) return { ok: false, error: 'Kòmand la pa bon.' };
  const r = await pp(`/v2/checkout/orders/${id}/capture`, { method: 'POST', rid: 'cap-' + id, body: {} }); let o = r.j;
  if (!r.ok) { const issue = o.details?.[0]?.issue; if (issue === 'ORDER_ALREADY_CAPTURED') o = await paypalOrder(id); else { console.error('PayPal capture', r.status, issue, o.debug_id); return { ok: false, declined: true, error: 'Kat la pa pase. Verifye enfòmasyon yo oswa eseye yon lòt kat.' }; } }
  const u = o.purchase_units?.[0] || {}, cap = (u.payments?.captures || []).find(c => c.status === 'COMPLETED'), wait = (u.payments?.captures || []).find(c => c.status === 'PENDING');
  if (!cap && !wait) return { ok: false, declined: true, error: 'Bank ou a refize kat la. Mande l pèmèt acha entènasyonal an dola, oswa eseye yon lòt kat.' };
  const tag = String(u.custom_id || cap?.custom_id || wait?.custom_id || ''); let email = cut(b.email, 120).trim(), name = cut(b.name, 120).trim(), course = tag.slice(2);
  if (tag === 'm') return { ...await placeOrder({ ref: id, items: b.items, email, name, amount: (cap || wait).amount?.value }, country), kind: 'market' };
  if (tag.startsWith('r:')) { const s = (await db(`students?id=eq.${+tag.slice(2)}&select=*`))[0]; if (s) { email = s.email; name = s.name; course = s.course; } }
  const c = o.payment_source?.card, v = c?.attributes?.vault, card = v && (v.id || v.customer?.id) ? { id: v.id || '', customer: v.customer?.id || '', last: c.last_digits || '' } : null;
  const before = await db(`payments?ref=eq.${id}&select=id`);
  if (!before.length) {
    await db('payments?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { ref: id, method: 'kat', status: cap ? 'paid' : 'pending', amount: +(cap || wait).amount?.value, email, name, phone: cut(b.phone, 40), course: course || cut(b.course, 60), country: cut(b.country, 60) || country } });
    if (cap) await settle((await db(`payments?ref=eq.${id}&select=*`))[0], card ? { card } : {});
  }
  return { ok: true, ref: id, kind: 'course', pending: !cap, auto: !!card };
}
export async function paypalOrder(id) {
  if (!await ppOn()) return null; const r = await pp('/v2/checkout/orders/' + id); if (!r.ok) throw new Error('PayPal pa jwenn kòmand la.'); return r.j;
}
export async function placeOrder(b, country) {
  const ref = cut(b.ref, 40); if (!/^[A-Z0-9]{10,30}$/.test(ref)) return { ok: false, error: 'Referans pa valid.' };
  let row = (await db(`market_orders?ref=eq.${ref}&select=*`))[0];
  if (!row) {
    const by = Object.fromEntries((await allProducts()).map(p => [p.id, p]));
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 30).map(i => ({ p: by[cut(i?.id, 60)], qty: Math.min(99, Math.max(1, parseInt(i?.qty, 10) || 1)) })).filter(x => x.p).map(({ p, qty }) => ({ id: p.id, title: p.title, price: +p.price, qty }));
    if (!items.length) return { ok: false, error: 'Chanyo vid.' };
    const sub = items.reduce((s, i) => s + i.price * i.qty, 0), total = Math.round((sub + feeOn(sub, await marketFee())) * 100) / 100;
    let status = 'unverified', amount = Math.min(99999, Math.max(0, parseFloat(b.amount) || total)), email = cut(b.email, 120), name = cut(b.name, 120), note = null;
    try {
      const o = await paypalOrder(ref);
      if (o) {
        const caps = (o.purchase_units || []).flatMap(u => u.payments?.captures || []).filter(c => c.status === 'COMPLETED' && c.amount?.currency_code === 'USD');
        amount = caps.reduce((s, c) => s + +c.amount.value, 0); email = email || o.payer?.email_address || ''; name = name || [o.payer?.name?.given_name, o.payer?.name?.surname].filter(Boolean).join(' ');
        if (o.status === 'COMPLETED' && amount + 0.005 >= total) status = 'paid'; else note = `PayPal: ${o.status}, resevwa $${amount.toFixed(2)} sou $${total.toFixed(2)}`;
      }
    } catch (e) { note = cut(e.message, 200); }
    await db('market_orders?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { ref, email, name, country, items, amount, status, note } });
    row = (await db(`market_orders?ref=eq.${ref}&select=*`))[0];
  }
  if (row.status !== 'paid') return { ok: true, verified: false, ref };
  if (!row.info_sent_at) { const m = await sendOrderLinks(row, await downloadsFor(row.items, 168)).catch(() => ({})); if (m.emailed) await db(`market_orders?id=eq.${row.id}`, { method: 'PATCH', body: { info_sent_at: new Date().toISOString() } }); }
  return { ok: true, verified: true, ref, downloads: await downloadsFor(row.items, 48) };
}

// ---- Zelle: kliyan an voye prèv la, admin lan verifye l nan bank li, epi li konfime ----
export async function saveProof(dataUrl, kind = 'zelle') {
  const m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || '')); if (!m) return null;
  const buf = Buffer.from(m[2], 'base64'); if (buf.length > 2.5e6) throw new Error('Foto a twò gwo.');
  if (!(buf[0] === 0xff && buf[1] === 0xd8) && !(buf[0] === 0x89 && buf[1] === 0x50)) return null;
  const name = `${Date.now()}-${kind}-${crypto.randomBytes(5).toString('hex')}.${m[1] === 'png' ? 'png' : 'jpg'}`, h = { 'Content-Type': 'image/' + m[1] };
  if (await r2On()) { const r = await fetch(await r2Url('PUT', 'prv/' + name, 600e3), { method: 'PUT', headers: h, body: buf }); if (r.ok) return 'r2:prv/' + name; }
  const r = await fetch(await signedPrivateUpload(name), { method: 'PUT', headers: h, body: buf }); if (!r.ok) throw new Error('Foto a pa pase.'); return 'sb:' + name;
}
export async function zelleSubmit(b, country) {
  const name = cut(b.name, 120).trim(), email = cut(b.email, 120).trim(), phone = cut(b.phone, 40).trim(), conf = cut(b.conf, 60).trim();
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Mete non ou ak yon email ki bon.' };
  if (!conf && !b.image) return { ok: false, error: 'Mete nimewo konfimasyon Zelle la oswa yon foto resi a.' };
  const hour = new Date(Date.now() - 36e5).toISOString(), market = b.kind === 'market';
  const recent = (await db(`payments?select=id&method=eq.zelle&created_at=gte.${hour}`)).length + (await db(`market_orders?select=id&method=eq.zelle&created_at=gte.${hour}`)).length;
  if (recent > 60) return { ok: false, error: 'Gen twòp demann kounye a. Eseye ankò pita.' };
  const ref = 'Z' + crypto.randomBytes(6).toString('hex').toUpperCase(), note = conf ? 'Konfimasyon Zelle: ' + conf : null; let title, amount;
  if (market) {
    const by = Object.fromEntries((await allProducts()).filter(p => p.active).map(p => [p.id, p]));
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 30).filter(i => by[i?.id]).map(i => ({ id: i.id, title: by[i.id].title, price: +by[i.id].price, qty: Math.min(99, Math.max(1, parseInt(i.qty, 10) || 1)) }));
    if (!items.length) return { ok: false, error: 'Chanyo a vid.' };
    const sub = items.reduce((s, i) => s + i.price * i.qty, 0); amount = Math.round((sub + feeOn(sub, await marketFee())) * 100) / 100; title = items.map(i => i.title).join(', ');
    await db('market_orders', { method: 'POST', body: { ref, method: 'zelle', email, name, phone, country, items, amount, status: 'unverified', note, proof: await saveProof(b.image) } });
  } else {
    const rn = b.renew ? await renewInfo(b.renew) : null, c = rn?.ok ? { name: rn.courseName, total: rn.total_due } : await coursePrice(b.course); if (!c) return { ok: false, error: 'Kou a pa jwenn.' };
    amount = c.total; title = c.name;
    await db('payments', { method: 'POST', body: { ref, method: 'zelle', status: 'pending', amount, email: rn?.ok ? rn.email : email, name: rn?.ok ? rn.name || name : name, phone: phone || rn?.phone || '', course: title, country: cut(b.country, 60) || country, note, proof: await saveProof(b.image) } });
  }
  await pushAll({ title: `Nouvo prèv pèman: $${amount.toFixed(2)}`, body: `${name}, ${title}. Peze pou gade foto a.`, url: market ? '/admin/market#ord' : '/admin#pay', tag: ref }).catch(() => {});
  await waAlert('Prèv Zelle pou verifye', name, phone, email, `$${amount.toFixed(2)}, ${title}`);
  await notifyAdmin(`Nouvo Zelle pou verifye: ${name}`, `${name} (${email}, ${phone || 'san telefòn'}) di li voye $${amount.toFixed(2)} pou ${title}. ${note || ''} Verifye l nan bank ou, epi konfime l nan admin lan.`, { html: para('Yon moun voye yon prèv Zelle. Verifye lajan an rive nan bank ou, epi konfime l nan admin lan.') + facts({ Montan: `$${amount.toFixed(2)}`, Pou: title, Non: name, Email: email, Telefòn: phone, 'Konfimasyon Zelle': conf, 'Foto prèv': b.image ? 'Wi, li nan admin lan' : 'Non' }), to: market ? '/admin/market#ord' : '/admin#pay', label: 'Verifye pèman an' }).catch(() => {});
  return { ok: true, ref };
}
