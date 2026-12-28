// Chat Shama: AI Cloudflare (gratis), epi repons prè si AI a pa disponib
import { db, dbReady } from './_db.js';
import { live } from './_live.js';
import { guard, hit, jsonBody } from './_guard.js';
import { byId, match, prompt, chips, linksFor } from './_kb.js';
const AI_URL = (process.env.KOVAX_AI_URL || 'https://kovax-ai.kovaxacademy.workers.dev').replace(/\/+$/, '');
const HELP = { text: 'Mwen pa gen repons sa a kounye a. Ekri nou sou **kovaxacademy@gmail.com** epi ekip la ap ede ou.', links: [['Ekri nou', 'mailto:kovaxacademy@gmail.com']] };
export default async function handler(req, res) {
  if (await guard(req, res, 'chat', 60)) return;
  const b = jsonBody(req);
  try {
    if (b.id) { const r = await byId(String(b.id)); return res.status(200).json({ ok: true, ...(r || HELP) }); }
    if (b.chips) return res.status(200).json({ ok: true, chips: chips() });
    const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-10).map(m => ({ role: m?.role === 'assistant' ? 'assistant' : 'user', content: String(m?.content || '').slice(0, 1200) })).filter(m => m.content.trim());
    while (msgs.length && msgs[0].role === 'assistant') msgs.shift(); const q = msgs.at(-1); if (!q || q.role !== 'user') return res.status(400).json({ ok: false, error: 'Ekri yon kesyon.' });
    if (/(?:\d[ -]?){13,19}/.test(q.content)) return res.status(200).json({ ok: true, text: 'Pou sekirite ou, pa voye nimewo kat nan chat la. Peye sèlman sou paj pèman an.', links: [] });
    if (msgs.length === 1 && dbReady()) db('messages', { method: 'POST', body: { kind: 'chat', name: 'Vizitè chat', body: q.content.slice(0, 600) } }).catch(() => {});
    if (await hit('chat-day', 86400) <= 700) try {
      const r = await live('/', { method: 'POST', base: AI_URL, ms: 25000, body: { messages: [{ role: 'system', content: await prompt(b.page) }, ...msgs] } }), text = String(r.text || '').trim();
      if (text) return res.status(200).json({ ok: true, ai: true, text: text.slice(0, 4000), links: linksFor(q.content + ' ' + text) });
    } catch (e) { console.error('[chat]', e.message); }
    return res.status(200).json({ ok: true, ...(await match(q.content) || HELP) });
  } catch (e) { console.error('[chat]', e.message); return res.status(200).json({ ok: true, ...HELP }); }
}
