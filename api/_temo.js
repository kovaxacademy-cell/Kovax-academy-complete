// Temwayaj etidyan yo: moun nan voye l, admin lan li l, epi se sèlman sa ki apwouve ki parèt sou sit la
import { db } from './_db.js';
import { cleanName, cleanText, isEmail } from './_guard.js';
import { notifyAdmin } from './_mail.js';
import { pushAll } from './_push.js';
const K = 'temwayaj', COURSE = ['anglais', 'informatique', 'market'];
export async function temoSend(b, country) {
  if (b.site) return { ok: true };      // pèlen pou robo
  const name = cleanName(b.name, 60), email = String(b.email || '').trim().toLowerCase().slice(0, 120), text = cleanText(b.text, 600).replace(/\s+/g, ' '), city = cleanText(b.city, 60).replace(/\s+/g, ' '), stars = Math.round(+b.stars), course = COURSE.includes(b.course) ? b.course : '';
  const no = (field) => ({ ok: false, field });
  if (name.length < 2) return no('name'); if (!isEmail(email)) return no('email'); if (!course) return no('course'); if (!(stars >= 1 && stars <= 5)) return no('stars'); if (text.length < 20) return no('text'); if (b.agree !== true) return no('agree');
  const st = course === 'market' ? [] : await db(`students?email=eq.${encodeURIComponent(email)}&course=eq.${course}&status=in.(aktif,fini,anreta)&select=id`).catch(() => []);
  const ord = course === 'market' ? await db(`market_orders?email=eq.${encodeURIComponent(email)}&status=eq.paid&select=id&limit=1`).catch(() => []) : [];
  const data = { stars, course, city, country, lang: b.lang === 'en' ? 'en' : 'ht', verified: !!(st.length || ord.length), ok: false };
  const old = (await db(`messages?kind=eq.${K}&email=eq.${encodeURIComponent(email)}&select=id,data`)).find(x => x.data && x.data.course === course && !x.data.ok);
  if (old) await db(`messages?id=eq.${old.id}`, { method: 'PATCH', body: { name, body: text, data, read: false } });
  else await db('messages', { method: 'POST', body: { kind: K, name, email, subject: 'Temwayaj', body: text, data } });
  await Promise.all([notifyAdmin('Nouvo temwayaj: ' + name, `${name} (${email}) bay ${stars}/5: ${text} — Louvri admin lan, tab Temwayaj, pou apwouve l.`).catch(() => {}), pushAll({ title: 'Nouvo temwayaj', body: `${name}: ${stars}/5`, url: '/admin#temo', tag: 'temo' }).catch(() => {})]);
  return { ok: true };
}
export async function temoPublic() {      // email la pa janm soti
  const r = await db(`messages?kind=eq.${K}&select=id,name,body,data,created_at&order=created_at.desc&limit=300`);
  return r.filter(x => x.data && x.data.ok).slice(0, 60).map(x => ({ name: x.name, text: x.body, stars: x.data.stars, course: x.data.course, city: x.data.city, country: x.data.country, verified: !!x.data.verified, at: String(x.created_at).slice(0, 10) }));
}
export const temoAdmin = {
  temoList: async () => db(`messages?kind=eq.${K}&select=id,name,email,body,data,created_at&order=created_at.desc&limit=300`),
  async temoSet({ id, on }) {
    const r = (await db(`messages?id=eq.${+id}&kind=eq.${K}&select=data`))[0]; if (!r) throw new Error('Temwayaj la pa jwenn.');
    await db(`messages?id=eq.${+id}`, { method: 'PATCH', body: { data: { ...r.data, ok: !!on }, read: true } }); return { ok: true };
  },
};
