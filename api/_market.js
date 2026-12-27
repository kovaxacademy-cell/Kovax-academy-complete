import crypto from 'node:crypto';
import { db, signedPrivateLink, signedPrivateUpload } from './_db.js';
import { r2Url, r2On } from './_live.js';
import { sendOrderLinks, notifyAdmin } from './_mail.js';
export const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || 'AYHMI8sH7vnVlOa8WDRSyH85V31GK_z7x8_NjjW7Dt2umkAgu2MSSGgLap1KEVcdil3-roUfIqVhctrZ';
const cut = (v, n = 200) => String(v ?? '').slice(0, n);
export const allProducts = () => db('market_products?select=*&order=sort.asc,created_at.asc');
// Piblik: san chemen fichye ni lyen aksè
export async function publicProducts() {
  return (await allProducts()).filter(p => p.active).map(p => ({ id: p.id, type: p.type, title: p.title, cat: p.cat, price: +p.price, oldPrice: p.old_price == null ? null : +p.old_price, img: p.img, desc: p.description, meta: p.meta || [], badge: p.badge }));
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
const ppBase = () => process.env.PAYPAL_API_BASE || (process.env.PAYPAL_ENV === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com');
let TOK = { v: '', exp: 0 }, READY = { at: 0, ok: false };
async function ppToken() {
  if (TOK.exp > Date.now()) return TOK.v;
  const t = await fetch(ppBase() + '/v1/oauth2/token', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${PAYPAL_CLIENT_ID}:${String(process.env.PAYPAL_CLIENT_SECRET).trim()}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' });
  if (!t.ok) throw new Error('PayPal pa aksepte kle a.');
  const j = await t.json(); TOK = { v: j.access_token, exp: Date.now() + Math.max(60, (j.expires_in || 600) - 120) * 1000 }; return TOK.v;
}
// Chan kat yo sou paj la bezwen kle sekrè PayPal la. San li, sit la montre bouton kat PayPal la.
export async function payReady() {
  if (!process.env.PAYPAL_CLIENT_SECRET) return false;
  if (Date.now() - READY.at < 600e3 && READY.at) return READY.ok;
  try { await ppToken(); READY = { at: Date.now(), ok: true }; } catch { READY = { at: Date.now() - 540e3, ok: false }; } return READY.ok;
}
const num = (v, d) => { const n = parseFloat(v); return isNaN(n) ? d : n; };
async function coursePrice(id, usa) {
  const S = Object.fromEntries((await db('settings?select=key,value')).filter(x => !x.key.startsWith('_')).map(x => [x.key, x.value])), low = String(id || '').toLowerCase();
  const c = (S.courses || []).find(x => x.active !== false && x.id === low);
  if (c) return { id: c.id, name: c.name, total: num(c.price, 0) + num(c.fee, 0) + (usa ? num(c.tax, 0) : 0) };
  if (low.includes('ang')) return { id: 'anglais', name: 'Anglè', total: num(S.price_anglais, 50) + num(S.fee_anglais, 5) + (usa ? num(S.tax_anglais_usa, 2.99) : 0) };
  if (/^(inf|enf)/.test(low)) return { id: 'informatique', name: 'Enfòmatik', total: num(S.price_informatique, 200) + num(S.fee_informatique, 5) + (usa ? num(S.tax_informatique_usa, 2.99) : 0) };
  return null;
}
export async function ppCreate(b) {          // sèvè a kalkile pri a, pa navigatè a
  let total, desc, tag;
  if (b.kind === 'market') {
    const by = Object.fromEntries((await allProducts()).filter(p => p.active).map(p => [p.id, p])), items = (Array.isArray(b.items) ? b.items : []).slice(0, 30);
    if (!items.length || items.some(i => !by[i?.id])) return { ok: false, error: 'Yon pwodwi pa disponib ankò. Rechaje paj la.' };
    total = items.reduce((s, i) => s + +by[i.id].price * Math.min(99, Math.max(1, parseInt(i.qty, 10) || 1)), 0) + (b.tax ? 2.99 : 0); desc = 'Kovax Market'; tag = 'm';
  } else { const c = await coursePrice(b.course, !!b.usa); if (!c) return { ok: false, error: 'Kou a pa jwenn.' }; total = c.total; desc = 'Kovax Academy: ' + c.name; tag = 'c:' + c.id; }
  total = Math.round(total * 100) / 100; if (!(total > 0)) return { ok: false, error: 'Pri a pa bon.' };
  if (Math.abs(total - parseFloat(b.amount)) > 0.011) return { ok: false, error: 'Pri a chanje. Rechaje paj la anvan ou peye.' };
  const r = await fetch(ppBase() + '/v2/checkout/orders', { method: 'POST', headers: { Authorization: 'Bearer ' + await ppToken(), 'Content-Type': 'application/json', 'PayPal-Request-Id': crypto.randomUUID() }, body: JSON.stringify({ intent: 'CAPTURE', purchase_units: [{ description: desc.slice(0, 120), custom_id: tag.slice(0, 120), amount: { currency_code: 'USD', value: total.toFixed(2) } }], application_context: { shipping_preference: 'NO_SHIPPING', brand_name: 'Kovax Academy' } }) });
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.id) { console.error('PayPal create', r.status, j.name, j.debug_id); return { ok: false, error: 'PayPal pa reponn. Eseye ankò.' }; } return { ok: true, id: j.id };
}
export async function ppCapture(b, country) {
  const id = cut(b.id, 40); if (!/^[A-Z0-9]{10,30}$/.test(id)) return { ok: false, error: 'Kòmand la pa bon.' };
  const r = await fetch(`${ppBase()}/v2/checkout/orders/${id}/capture`, { method: 'POST', headers: { Authorization: 'Bearer ' + await ppToken(), 'Content-Type': 'application/json', 'PayPal-Request-Id': 'cap-' + id, Prefer: 'return=representation' }, body: '{}' });
  let o = await r.json().catch(() => ({}));
  if (!r.ok) { const issue = o.details?.[0]?.issue; if (issue === 'ORDER_ALREADY_CAPTURED') o = await paypalOrder(id); else { console.error('PayPal capture', r.status, issue, o.debug_id); return { ok: false, declined: true, error: 'Kat la pa pase. Verifye enfòmasyon yo oswa eseye yon lòt kat.' }; } }
  const u = o.purchase_units?.[0] || {}, cap = (u.payments?.captures || []).find(c => c.status === 'COMPLETED'), wait = (u.payments?.captures || []).find(c => c.status === 'PENDING');
  if (!cap && !wait) return { ok: false, declined: true, error: 'Bank ou a refize kat la. Eseye yon lòt kat.' };
  const tag = String(u.custom_id || cap?.custom_id || wait?.custom_id || ''), email = cut(b.email, 120).trim(), name = cut(b.name, 120).trim();
  if (tag === 'm') return { ...await placeOrder({ ref: id, items: b.items, email, name, amount: (cap || wait).amount?.value }, country), kind: 'market' };
  const before = await db(`payments?ref=eq.${id}&select=id`);
  if (!before.length) {
    await db('payments?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { ref: id, method: 'kat', status: cap ? 'paid' : 'pending', amount: +(cap || wait).amount?.value, email, name, phone: cut(b.phone, 40), course: tag.slice(2) || cut(b.course, 60), country: cut(b.country, 60) || country } });
    if (cap) { const row = (await db(`payments?ref=eq.${id}&select=*`))[0], m = await sendCourseInfo(row).catch(() => ({})); if (m.emailed) await db(`payments?id=eq.${row.id}`, { method: 'PATCH', body: { info_sent_at: new Date().toISOString() } }); }
  }
  return { ok: true, ref: id, kind: 'course', pending: !cap };
}
export async function paypalOrder(id) {
  if (!process.env.PAYPAL_CLIENT_SECRET) return null;
  const r = await fetch(`${ppBase()}/v2/checkout/orders/${id}`, { headers: { Authorization: 'Bearer ' + await ppToken() } });
  if (!r.ok) throw new Error('PayPal pa jwenn kòmand la.'); return r.json();
}
export async function placeOrder(b, country) {
  const ref = cut(b.ref, 40); if (!/^[A-Z0-9]{10,30}$/.test(ref)) return { ok: false, error: 'Referans pa valid.' };
  let row = (await db(`market_orders?ref=eq.${ref}&select=*`))[0];
  if (!row) {
    const by = Object.fromEntries((await allProducts()).map(p => [p.id, p]));
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 30).map(i => ({ p: by[cut(i?.id, 60)], qty: Math.min(99, Math.max(1, parseInt(i?.qty, 10) || 1)) })).filter(x => x.p).map(({ p, qty }) => ({ id: p.id, title: p.title, price: +p.price, qty }));
    if (!items.length) return { ok: false, error: 'Chanyo vid.' };
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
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
async function saveProof(dataUrl) {
  const m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || '')); if (!m) return null;
  const buf = Buffer.from(m[2], 'base64'); if (buf.length > 2.5e6) throw new Error('Foto a twò gwo.');
  if (!(buf[0] === 0xff && buf[1] === 0xd8) && !(buf[0] === 0x89 && buf[1] === 0x50)) return null;
  const name = `${Date.now()}-zelle-${crypto.randomBytes(5).toString('hex')}.${m[1] === 'png' ? 'png' : 'jpg'}`, h = { 'Content-Type': 'image/' + m[1] };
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
    const total = items.reduce((s, i) => s + i.price * i.qty, 0); amount = Math.min(total + 10, Math.max(total, parseFloat(b.amount) || 0)); title = items.map(i => i.title).join(', ');
    await db('market_orders', { method: 'POST', body: { ref, method: 'zelle', email, name, phone, country, items, amount, status: 'unverified', note, proof: await saveProof(b.image) } });
  } else {
    amount = Math.min(99999, Math.max(0, parseFloat(b.amount) || 0)); title = cut(b.course, 60) || 'Kou';
    await db('payments', { method: 'POST', body: { ref, method: 'zelle', status: 'pending', amount, email, name, phone, course: title, country: cut(b.country, 60) || country, note, proof: await saveProof(b.image) } });
  }
  await notifyAdmin(`Nouvo Zelle pou verifye: ${name}`, `${name} (${email}, ${phone || 'san telefòn'}) di li voye $${amount.toFixed(2)} pou ${title}. ${note || ''} Verifye l nan bank ou, epi konfime l nan admin lan.`).catch(() => {});
  return { ok: true, ref };
}
