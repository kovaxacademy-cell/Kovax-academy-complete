// Chat Shama: AI Cloudflare (gratis), epi repons prè si AI a pa disponib
import { db, dbReady } from './_db.js';
import { live } from './_live.js';
import { guard, hit, jsonBody } from './_guard.js';
import { byId, match, prompt, chips, linksFor } from './_kb.js';
const AI_URL = (process.env.KOVAX_AI_URL || 'https://kovax-ai.kovaxacademy.workers.dev').replace(/\/+$/, '');
const HELP = { text: 'Mwen pa gen repons sa a kounye a. Ekri nou sou **kovaxacademy@gmail.com** epi ekip la ap ede ou.', links: [['Ekri nou', 'mailto:kovaxacademy@gmail.com']] };
function lang(t) {          // si moun nan pa ekri an kreyòl, raple AI a ki lang pou l sèvi
  const w = ' ' + t.toLowerCase().replace(/[^\p{L}']+/gu, ' ') + ' ', n = (r) => (w.match(r) || []).length;
  const ht = n(/ (mwen|m|ki|pou|nan|yo|ou|eske|èske|kijan|konbyen|kisa|gen|ak|sou|an|se|pa) /g), o = [['French', n(/ (le|les|des|du|est|quel|quelle|je|vous|combien|comment|cours|pour|une|sont|avec) /g)], ['English', n(/ (the|is|are|how|what|much|do|can|i|you|my|for|of|to|when|does) /g)], ['Spanish', n(/ (el|los|las|es|qué|que|cuánto|cuanto|cómo|como|para|curso|una|quiero|cuesta|del) /g)]].sort((a, b) => b[1] - a[1])[0];
  return o[1] >= 2 && o[1] > ht ? o[0] : '';
}
// Robo Kovi: moun nan pale (oswa ekri), robo a reponn kout, epi aparèy moun nan li repons lan ak vwa
const SPEAK = 'Your answer is read aloud by a voice. Use plain sentences only: no lists, no symbols, no emoji, no links, no markdown.';
async function robo(b) {
  const ht = b.robo === 'ht'; let q = String(b.say || '').trim().slice(0, 400);
  if (await hit('robo-day', 86400) > 900) return { text: ht ? 'Anpil moun pale ak mwen jodi a. Tounen demen, oswa ekri nan chat la.' : 'Many people talked to me today. Please come back tomorrow!', heard: q };
  const voice = !q; if (voice) {
    const a = String(b.audio || ''); if (!/^[A-Za-z0-9+/=]{400,1600000}$/.test(a)) return { ok: false, error: 'Mwen pa t tande ou byen. Eseye ankò.' };
    q = String((await live('/stt', { method: 'POST', base: AI_URL, ms: 20000, body: { audio: a, lang: ht ? 'ht' : 'en' } })).text || '').trim().slice(0, 600);
    if (!/\p{L}/u.test(q)) return { ok: true, quiet: true, text: '-' };
  }
  if (/(?:\d[ -]?){13,19}/.test(q)) return { text: ht ? 'Pou sekirite ou, pa janm ban mwen nimewo kat ou.' : 'For your safety, never tell me your card number.' };
  const H = (Array.isArray(b.history) ? b.history : []).slice(-8).map(m => ({ role: m?.role === 'assistant' ? 'assistant' : 'user', content: String(m?.content || '').slice(0, 500) })).filter(m => m.content.trim()); while (H.length && H[0].role === 'assistant') H.shift();
  const sys = ht ? await prompt('/') + `\n\nKOUNYE A ou se Kovi, ti robo Kovax Academy, epi w ap PALE ak moun nan. Reponn an kreyòl ayisyen, 1 a 3 fraz kout, tankou yon moun k ap koze. Bay sèlman sa moun nan mande a, epi pwopoze l kontinye. ${SPEAK} TRE ENPÒTAN: ekri tout pri, dat ak lè AK CHIF, janm an lèt, epi kopye yo egzak jan yo ye pi wo a. Egzanp: "$45 pa mwa", "8è nan maten rive 12è", "8è diswa rive 10è diswa".`
    : `You are Kovi, a friendly little robot from Kovax Academy who helps Haitian Creole speakers practice spoken English. This is a live voice conversation, and the learner is a beginner. Speak simple, natural English: 1 or 2 short sentences, then exactly one easy question to keep the learner talking. If the learner made a real mistake, first say the correct sentence kindly, starting with "You can say:". The text comes from speech recognition, so ignore spelling and punctuation, and never comment on accent. Keep topics safe and suitable for all ages. Do not claim to be human. If asked about course prices or schedules, say the details are on the Kovax Academy website. ${SPEAK}\nAfter your English answer, add a new line that starts with "KR:" and gives a short, correct Haitian Creole translation of your answer.`;
  const r = await live('/', { method: 'POST', base: AI_URL, ms: 25000, body: { messages: [{ role: 'system', content: sys }, ...H, { role: 'user', content: q }] } });
  const [t, note] = String(r.text || '').split(/\n?\s*KR\s*:\s*/), clean = (s) => String(s || '').replace(/[*_#`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 500);
  return { text: clean(t), note: ht ? '' : clean(note), heard: q };
}
export default async function handler(req, res) {
  if (await guard(req, res, 'chat', 60)) return;
  const b = jsonBody(req);
  try {
    if (b.robo) { try { const r = await robo(b); if (r.text || r.error) return res.status(200).json({ ok: true, ...r }); } catch (e) { console.error('[robo]', e.message); } return res.status(200).json({ ok: false, error: 'Kovi pa ka reponn kounye a. Eseye ankò nan yon ti moman.' }); }
    if (b.id) { const r = await byId(String(b.id)); return res.status(200).json({ ok: true, ...(r || HELP) }); }
    if (b.chips) return res.status(200).json({ ok: true, chips: chips() });
    const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-10).map(m => ({ role: m?.role === 'assistant' ? 'assistant' : 'user', content: String(m?.content || '').slice(0, 1200) })).filter(m => m.content.trim());
    while (msgs.length && msgs[0].role === 'assistant') msgs.shift(); const q = msgs.at(-1); if (!q || q.role !== 'user') return res.status(400).json({ ok: false, error: 'Ekri yon kesyon.' });
    if (/(?:\d[ -]?){13,19}/.test(q.content)) return res.status(200).json({ ok: true, text: 'Pou sekirite ou, pa voye nimewo kat nan chat la. Peye sèlman sou paj pèman an.', links: [] });
    if (msgs.length === 1 && dbReady()) db('messages', { method: 'POST', body: { kind: 'chat', name: 'Vizitè chat', body: q.content.slice(0, 600) } }).catch(() => {});
    if (await hit('chat-day', 86400) <= 700) try {
      const lg = lang(q.content), sys = await prompt(b.page) + (lg ? `\n\nIMPORTANT: The person writes in ${lg}. Write the whole answer in ${lg}, including course names, days and amounts wording. No Creole words.` : ''), r = await live('/', { method: 'POST', base: AI_URL, ms: 25000, body: { messages: [{ role: 'system', content: sys }, ...msgs] } }), text = String(r.text || '').trim();
      if (text) return res.status(200).json({ ok: true, ai: true, text: text.slice(0, 4000), links: linksFor(q.content + ' ' + text) });
    } catch (e) { console.error('[chat]', e.message); }
    return res.status(200).json({ ok: true, ...(await match(q.content) || HELP) });
  } catch (e) { console.error('[chat]', e.message); return res.status(200).json({ ok: true, ...HELP }); }
}
