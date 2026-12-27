import { db, signedPrivateLink } from './_db.js';
import { r2Url } from './_live.js';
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
  for (const id of ids) { const p = by[id]; if (!p) continue; let url = null; try { url = await fileLink(p.file_path, hours); } catch {} url = url || p.access_url || null; out.push({ id, title: p.title, url, kind: p.file_path ? 'file' : 'access' }); }
  return out;
}
async function paypalOrder(id) {
  const secret = process.env.PAYPAL_CLIENT_SECRET; if (!secret) return null;
  const base = process.env.PAYPAL_ENV === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
  const t = await fetch(base + '/v1/oauth2/token', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${PAYPAL_CLIENT_ID}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' });
  if (!t.ok) throw new Error('PayPal pa aksepte kle a.');
  const r = await fetch(`${base}/v2/checkout/orders/${id}`, { headers: { Authorization: 'Bearer ' + (await t.json()).access_token } });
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
        amount = caps.reduce((s, c) => s + +c.amount.value, 0); email = o.payer?.email_address || email; name = [o.payer?.name?.given_name, o.payer?.name?.surname].filter(Boolean).join(' ') || name;
        if (o.status === 'COMPLETED' && amount + 0.005 >= total) status = 'paid'; else note = `PayPal: ${o.status}, resevwa $${amount.toFixed(2)} sou $${total.toFixed(2)}`;
      }
    } catch (e) { note = cut(e.message, 200); }
    await db('market_orders?on_conflict=ref', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { ref, email, name, country, items, amount, status, note } });
    row = (await db(`market_orders?ref=eq.${ref}&select=*`))[0];
  }
  if (row.status !== 'paid') return { ok: true, verified: false, ref };
  return { ok: true, verified: true, ref, downloads: await downloadsFor(row.items, 48) };
}
