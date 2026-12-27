// API admin Market la. Aksepte admin prensipal la, oswa yon kont Market apa (MARKET_ADMIN_EMAIL + MARKET_ADMIN_PASSWORD).
import crypto from 'node:crypto';
import { db, dbReady, uploadImage, signedPrivateUpload } from './_db.js';
import { checkLogin, makeToken, verifyToken } from './_auth.js';
import { live, r2On, r2Url, LIVE_URL } from './_live.js';
import { allProducts, downloadsFor } from './_market.js';
const same = (a, b) => { const h = (x) => crypto.createHash('sha256').update(String(x)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const cut = (v, n = 200) => String(v ?? '').trim().slice(0, n);
const TYPES = ['book', 'video', 'prompt', 'premium', 'bundle'];
const safeUrl = (u, img) => { u = cut(u, 1000); if (!u) return null; if (!/^https:\/\/[^\s"'<>]+$/.test(u) && !/^\/?[\w./-]+$/.test(u)) throw new Error(img ? 'Lyen imaj la pa bon.' : 'Lyen aksè a dwe kòmanse ak https://'); return u; };
const actions = {
  async overview() {
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const [products, orders, l] = await Promise.all([allProducts(), db(`market_orders?select=*&created_at=gte.${since}&order=created_at.desc`, { all: true }), live('/live').catch(() => null)]);
    const paid = orders.filter(o => o.status === 'paid'), sold = {};
    paid.forEach(o => (o.items || []).forEach(i => { const s = sold[i.id] ||= { title: i.title, qty: 0, money: 0 }; s.qty += i.qty; s.money += i.qty * i.price; }));
    return { products, recent: orders.slice(0, 6), revenue: paid.reduce((s, o) => s + +o.amount, 0), paid: paid.length, unverified: orders.filter(o => o.status === 'unverified').length,
      sold: Object.values(sold).sort((a, b) => b.money - a.money), live: l ? l.people.filter(x => /^\/market/.test(x.path)).length : null, paypal: !!process.env.PAYPAL_CLIENT_SECRET, r2: !!l?.r2 };
  },
  products: allProducts,
  async saveProduct({ product: p, isNew }) {
    const title = cut(p.title, 120), price = Math.round(parseFloat(p.price) * 100) / 100;
    if (!title) throw new Error('Mete non pwodwi a.'); if (!(price > 0 && price < 100000)) throw new Error('Mete yon pri ki pi gwo pase 0.'); if (!TYPES.includes(p.type)) throw new Error('Kalite a pa bon.');
    let id = cut(p.id, 60); const all = await allProducts();
    if (isNew) { if (p.type === 'bundle' || p.type === 'premium') throw new Error('Kalite sa a gen yon sèl pwodwi.'); id = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'pwodwi'; const base = id; for (let n = 2; all.some(x => x.id === id); n++) id = `${base}-${n}`; }
    const old = all.find(x => x.id === id); if (!isNew && !old) throw new Error('Pwodwi a pa jwenn.');
    if (old && (old.type === 'bundle' || old.type === 'premium') !== (p.type === 'bundle' || p.type === 'premium')) throw new Error('Kalite pwodwi sa a pa ka chanje.');
    const file = cut(p.file_path, 200) || null; if (file && !/^(r2:prv\/|sb:)[\w.-]+$/.test(file)) throw new Error('Fichye a pa valid.');
    const oldPrice = parseFloat(p.old_price);
    const row = { id, type: old && ['bundle', 'premium'].includes(old.type) ? old.type : p.type, title, cat: cut(p.cat, 60), price, old_price: oldPrice > 0 ? oldPrice : null, img: safeUrl(p.img, 1), description: cut(p.description, 600), meta: (Array.isArray(p.meta) ? p.meta : []).map(x => cut(x, 30)).filter(Boolean).slice(0, 6), badge: cut(p.badge, 30), file_path: file, access_url: safeUrl(p.access_url), active: p.active !== false, sort: parseInt(p.sort, 10) || 100, updated_at: new Date().toISOString() };
    await db('market_products?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates', body: row }); return row;
  },
  toggleProduct: async ({ id, active }) => db(`market_products?id=eq.${encodeURIComponent(cut(id, 60))}`, { method: 'PATCH', body: { active: !!active, updated_at: new Date().toISOString() } }),
  async deleteProduct({ id }) { if (['bundle', 'premium', 'info', 'english'].includes(id)) throw new Error('Pwodwi sa a itilize nan paj Market la. Kache l pito.'); return db(`market_products?id=eq.${encodeURIComponent(cut(id, 60))}`, { method: 'DELETE' }); },
  orders: async ({ status }) => db(`market_orders?select=*&order=created_at.desc&limit=500${['paid', 'unverified', 'refunded', 'failed'].includes(status) ? `&status=eq.${status}` : ''}`),
  async orderStatus({ id, status }) { if (!['paid', 'unverified', 'refunded', 'failed'].includes(status)) throw new Error('Estati pa bon.'); return db(`market_orders?id=eq.${+id}`, { method: 'PATCH', body: { status } }); },
  async orderLinks({ id }) { const o = (await db(`market_orders?id=eq.${+id}&select=*`))[0]; if (!o) throw new Error('Kòmand la pa jwenn.'); if (o.status !== 'paid') throw new Error('Konfime pèman an anvan.'); return downloadsFor(o.items, 168); },
  async signFile({ filename }) {
    const ext = (String(filename).split('.').pop() || '').toLowerCase(); if (!/^(pdf|zip|epub|txt|docx|xlsx|pptx|mp4|mov|webm|mp3|png|jpg|jpeg)$/.test(ext)) throw new Error('Fòma sa a pa aksepte.');
    const stem = String(filename).slice(0, -ext.length - 1).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').slice(0, 50) || 'fichye', name = `${Date.now()}-${stem}.${ext}`;
    if (await r2On()) return { uploadUrl: await r2Url('PUT', 'prv/' + name, 3600e3), path: 'r2:prv/' + name, raw: true };
    return { uploadUrl: await signedPrivateUpload(name), path: 'sb:' + name, raw: false };
  },
  async uploadImage({ filename, data, type }) {
    const buf = Buffer.from(String(data).split(',').pop(), 'base64'); if (buf.length > 3.2 * 1048576) throw new Error('Imaj twò gwo (maks 3 MB).');
    const ext = (String(filename).split('.').pop() || '').toLowerCase(); if (!/^(png|jpe?g|webp|gif)$/.test(ext)) throw new Error('Mete yon imaj PNG, JPG, WEBP oswa GIF.');
    const name = `${Date.now()}.${ext}`;
    if (await r2On()) { const r = await fetch(await r2Url('PUT', 'pub/' + name, 600e3), { method: 'PUT', headers: { 'Content-Type': type || 'image/png' }, body: buf }); if (!r.ok) throw new Error('Upload echwe.'); return { url: `${LIVE_URL}/m/pub/${name}` }; }
    return { url: await uploadImage(name, buf, type || 'image/png') };
  }
};
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST sèlman' });
  let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch {}
  try {
    if (b.action === 'login') {
      const { MARKET_ADMIN_EMAIL: e, MARKET_ADMIN_PASSWORD: p } = process.env;
      if (process.env.ADMIN_PASSWORD && ((e && p && same(String(b.email || '').toLowerCase().trim(), e.toLowerCase()) && same(b.password || '', p)) || checkLogin(b.email, b.password))) return res.status(200).json({ data: { token: makeToken(undefined, 'm') } });
      await new Promise(r => setTimeout(r, 900)); return res.status(401).json({ error: 'Email oswa modpas pa bon.' });
    }
    const h = req.headers.authorization; if (!verifyToken(h) && !verifyToken(h, 'm')) return res.status(401).json({ error: 'Sesyon fini. Konekte ankò.' });
    if (!dbReady()) return res.status(500).json({ error: 'Supabase pa konfigire.' });
    if (!Object.hasOwn(actions, b.action)) return res.status(400).json({ error: 'Aksyon enkoni.' });
    return res.status(200).json({ data: await actions[b.action](b) });
  } catch (e) { return res.status(500).json({ error: e.message }); }
}
