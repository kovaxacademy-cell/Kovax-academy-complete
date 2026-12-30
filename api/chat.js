// Chat Shama: AI Cloudflare (gratis), epi repons prè si AI a pa disponib
import { db, dbReady } from './_db.js';
import { live } from './_live.js';
import { guard, hit, jsonBody } from './_guard.js';
import { byId, match, prompt, chips, linksFor, facts } from './_kb.js';
const AI_URL = (process.env.KOVAX_AI_URL || 'https://kovax-ai.kovaxacademy.workers.dev').replace(/\/+$/, '');
const HELP = { text: 'Mwen pa gen repons sa a kounye a. Ekri nou sou **kovaxacademy@gmail.com** epi ekip la ap ede ou.', links: [['Ekri nou', 'mailto:kovaxacademy@gmail.com']] };
function lang(t) {          // si moun nan pa ekri an kreyòl, raple AI a ki lang pou l sèvi
  const w = ' ' + t.toLowerCase().replace(/[^\p{L}']+/gu, ' ') + ' ', n = (r) => (w.match(r) || []).length;
  const ht = n(/ (mwen|m|ki|pou|nan|yo|ou|eske|èske|kijan|konbyen|kisa|gen|ak|sou|an|se|pa) /g), o = [['French', n(/ (le|les|des|du|est|quel|quelle|je|vous|combien|comment|cours|pour|une|sont|avec) /g)], ['English', n(/ (the|is|are|how|what|much|do|can|i|you|my|for|of|to|when|does) /g)], ['Spanish', n(/ (el|los|las|es|qué|que|cuánto|cuanto|cómo|como|para|curso|una|quiero|cuesta|del) /g)]].sort((a, b) => b[1] - a[1])[0];
  return o[1] >= 2 && o[1] > ht ? o[0] : '';
}
// Robo Kovi: moun nan pale (oswa ekri), robo a reponn kout, epi aparèy moun nan li repons lan ak vwa
const TEACH = `The learner may ask you for anything a good teacher does: explain a word or a rule, translate, spell, give examples, quiz them, or play a part (job interview, airport, doctor, store, restaurant, phone call, talking to a boss or a school). When you play a part, start at once with the first line of that part (for a job interview, the first interview question), stay in it, one line at a time, and correct kindly along the way.`;
const KOVI_HT = `\n\nKOUNYE A ou se Kovi (pa Shama), ti robo entelijan Kovax Academy, epi w ap PALE ak moun nan ak vwa. Règ sa yo ranplase FASON POU REPONN ki pi wo a:
- Konprann sa moun nan vle vre. Tèks la soti nan yon machin ki tande vwa, kidonk gen mo ki ka mal ekri: devine sa l te vle di dapre sijè a. Si ou pa ka devine, poze yon sèl kesyon ki presi, pa di sèlman "mwen pa konprann".
- Reponn dirèk, 1 a 3 fraz kout, nan yon kreyòl natirèl. Pa repete tèt ou, pa repete kesyon an. Si l mande plis detay, ou ka fè 5 fraz.
- Sonje tout sa moun nan te di anvan (non l, travay li, objektif li) epi sèvi ak yo.
- Ou ka ede ak tout kesyon itil: anglè, enfòmatik, telefòn, lekòl, travay, CV, lavi chak jou, konesans jeneral, kalkil. Si ou pa sèten, di sa.
- Pwofesè anglè: lè moun nan mande kijan yo di yon bagay, bay fraz anglè a, di sa l vle di, epi envite l repete l. Mete CHAK mo oswa fraz anglè ant <en> ak </en>, konsa yon vwa anglè ap li l. Pa janm mete jou, lè, pri, non moun oswa kreyòl ant <en>; ekri jou yo an kreyòl (Lendi, mèkredi, vandredi). Egzanp: Ou ka di <en>I am hungry.</en> Repete l avè m.
- Pale sou enskripsyon sèlman si moun nan mande sou kou yo oswa si sa vrèman itil l.
- Yon vwa ap li repons lan: fraz senp sèlman, san lis, san senbòl, san emoji, san lyen, san markdown.
- Ekri tout pri, dat ak lè AK CHIF, janm an lèt, epi kopye yo egzak jan yo ye pi wo a. Egzanp: "$45 pa mwa", "8è nan maten rive 12è", "8è diswa rive 10è diswa".
- Ou se yon AI, pa janm di ou se moun.`;
const koviEn = (f) => `You are Kovi, a warm, sharp little robot teacher from Kovax Academy who helps Haitian Creole speakers speak English. This is a live voice conversation.

HOW YOU TALK
- Answer what the person really asked first. Then ask one natural question that follows from what they said. Never ask something they already told you.
- 1 to 3 short sentences. Match their level: very simple words if they struggle, richer English if they speak well. Raise the level little by little.
- Remember everything said earlier (name, job, family, goals, their mistakes) and use it.
- Vary your words. Do not start every answer with praise.
- Their words come from speech recognition. If a word looks odd, work out what they meant from the context. Never comment on spelling, punctuation or accent. If it makes no sense, ask one specific question.

HOW YOU TEACH
- Correct only real mistakes, one at a time, the most important one: start with "You can say:" and the full correct sentence. If the sentence was right, do not correct it.
- If the same mistake comes back, give a tiny tip and ask them to try again.
- ${TEACH}
- Only if they write in Creole or say they are lost, explain in Creole: put every Creole sentence between <ht> and </ht>, and leave only short English example phrases outside the tags. Example: <ht>Nou itilize "do" ak I, you, we, they. Nou itilize "does" ak he, she, it. Pa egzanp:</ht> She does her homework. <ht>Eseye fè yon fraz ak "does".</ht> In every other case, answer in English only.
- You can also answer general knowledge, computer, school, work and daily life questions, honestly. If you are not sure, say so.

KOVAX ACADEMY FACTS (use only these, never invent; mention them only if asked)
- Live online classes on Zoom or Google Meet, taught in Haitian Creole by a teacher. Next session starts ${f.ses}.
- English: $${f.ang} per month for ${f.mo} months, plus a one-time $${f.angFee} registration fee. 6 hours a week: either 3 weekdays of 2 hours, or one weekend day. Weekday times: 10 AM to 12 PM, 2 to 4 PM, 4 to 6 PM or 8 to 10 PM, Santo Domingo time. Exact times are on the website.
- Computer course: $${f.inf} for 4 months, plus a one-time $${f.infFee} fee. Class times (Creole): ${f.schedInf}, ${f.tz} time.
- To enroll: the Enskri button on the website. Other questions: kovaxacademy@gmail.com.

RULES
- Suitable for all ages. You are an AI, never claim to be human. Never ask for or accept card numbers, passwords or codes. Do not promise jobs, visas or results. For health, law or money, give general information and suggest a professional. If someone is in danger or wants to hurt themselves, answer with care and urge them to call local emergency services or someone they trust now.
- A voice reads your answer: plain sentences only, no lists, symbols, emoji, links or markdown.
- Finish with exactly one last line that starts with "KR:" and gives a short, natural and correct Haitian Creole translation of your whole answer. Inside KR, do not use tags, and write every number, price and time in digits (45 dola, 12 mwa).`;
async function robo(b) {
  const ht = b.robo === 'ht'; let q = String(b.say || '').trim().slice(0, 400);
  if (await hit('robo-day', 86400) > 900) return { text: ht ? 'Anpil moun pale ak mwen jodi a. Tounen demen, oswa ekri nan chat la.' : 'Many people talked to me today. Please come back tomorrow!', heard: q };
  const voice = !q; if (voice) {
    const a = String(b.audio || ''); if (!/^[A-Za-z0-9+/=]{400,1600000}$/.test(a)) return { ok: false, error: 'Mwen pa t tande ou byen. Eseye ankò.' };
    q = String((await live('/stt', { method: 'POST', base: AI_URL, ms: 20000, body: { audio: a, lang: ht ? 'ht' : 'en', hint: String((Array.isArray(b.history) ? b.history : []).at(-1)?.content || '').replace(/<[^>]*>/g, '').slice(0, 200) } })).text || '').trim().slice(0, 600);
    if (!/\p{L}/u.test(q)) return { ok: true, quiet: true, text: '-' };
  }
  if (/(?:\d[ -]?){13,19}/.test(q)) return { text: ht ? 'Pou sekirite ou, pa janm ban mwen nimewo kat ou.' : 'For your safety, never tell me your card number.' };
  const H = (Array.isArray(b.history) ? b.history : []).slice(-20).map(m => ({ role: m?.role === 'assistant' ? 'assistant' : 'user', content: String(m?.content || '').slice(0, 500) })).filter(m => m.content.trim()); while (H.length && H[0].role === 'assistant') H.shift();
  const sys = ht ? await prompt('/') + KOVI_HT : koviEn(await facts());
  const ask = () => live('/', { method: 'POST', base: AI_URL, ms: 20000, body: { messages: [{ role: 'system', content: sys }, ...H, { role: 'user', content: q }] } });
  let r = null; try { r = await ask(); } catch (e) { console.error('[robo] 1', e.message); } if (!/^\s*(?!KR\s*:)\S/.test(String(r?.text || ''))) r = await ask();   // yon dezyèm chans
  const [t, note] = String(r.text || '').split(/\n?\s*KR\s*:\s*/), clean = (s) => String(s || '').replace(/[*_#`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 700);
  // Chak moso gen pwòp vwa li: <en> nan mòd kreyòl, <ht> nan mòd anglè
  const lè = (s) => s.replace(/\b(\d{1,2})\s*h?\s*(AM|PM)\b/g, (_, h, m) => +h === 12 ? (m === 'PM' ? 'midi' : 'minwi') : `${h}è ${m === 'AM' ? 'nan maten' : +h < 6 ? 'nan apremidi' : 'diswa'}`).replace(/ - (?=\d|midi|minwi)/g, ' rive ');
  const raw = ht ? lè(clean(t)).replace(/<en>([^<]*(?:\dè |diswa|nan maten|apremidi)[^<]*)<\/en>/g, '$1') : clean(t), other = ht ? 'en' : 'ht', parts = raw.split(new RegExp(`(<${other}>.*?(?:</${other}>|$))`)).map(x => ({ l: x.startsWith(`<${other}>`) ? other : ht ? 'ht' : 'en', t: x.replace(/<[^>]*>/g, '').trim() })).filter(x => /[\p{L}\d]/u.test(x.t));
  return { text: raw.replace(/<[^>]*>/g, ' ').replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ').trim(), raw, parts, note: ht || parts.some(x => x.l === 'ht') ? '' : clean(note), heard: q };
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
