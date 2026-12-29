import crypto from 'node:crypto';
import { page, p, code as codeBox } from './_tpl.js';
import { guard, hit, cleanName, cleanText, isEmail, jsonBody } from './_guard.js';
import { linkSig, same } from './_auth.js';
const ticket = (email, code, exp) => `${exp}.${linkSig(`kod:${email}:${code}:${exp}`)}`;
const proof = (email, exp) => `${exp}.${linkSig(`ok:${email}:${exp}`)}`;
export const emailProof = (email, t) => { const [e] = String(t || '').split('.'); return +e > Date.now() && same(String(t), proof(String(email).trim().toLowerCase(), e)); };
export default async function handler(req, res) {
  const body = jsonBody(req), email = String(body.email || '').trim(), low = email.toLowerCase();
  if (body.action === 'verify') {
    if (await guard(req, res, 'kodv', 60, 900)) return; const t = String(body.ticket || ''), [e] = t.split('.');
    if (await hit(`kodt|${t}`, 1200) > 6) return res.status(200).json({ ok: false, error: 'Twòp esè. Mande yon nouvo kòd.' });
    if (!(+e > Date.now())) return res.status(200).json({ ok: false, error: 'Kòd la ekspire. Mande yon nouvo kòd.' });
    if (!same(t, ticket(low, String(body.code || '').slice(0, 6), e))) return res.status(200).json({ ok: false, error: 'Kòd la pa bon. Verifye l epi eseye ankò.' });
    return res.status(200).json({ ok: true, proof: proof(low, Date.now() + 6 * 3600e3) });
  }
  if (await guard(req, res, 'kod', 25, 3600, [low, 6])) return;
  if (!isEmail(email)) return res.status(400).json({ success: false, error: 'Email la pa bon.' });
  const name = cleanName(body.name) || 'Etidyan', course = cleanText(body.course, 40) || 'Kovax Academy', code = String(crypto.randomInt(100000, 1000000));
  const apiKey = process.env.RESEND_API_KEY, replyTo = process.env.REPLY_TO_EMAIL || process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com', from = process.env.RESEND_FROM || 'Kovax Academy <info@kovaxacademy.com>', warnings = [];
  const html = page('Kòd verifikasyon ou', p(`Bonjou ${escapeHtml(name)},`) + p('Mete kòd sa a sou paj enskripsyon an pou konfime email ou:') + p(`Your verification code is: <b>${code}</b>`) + codeBox(code) + p('Si ou pa t mande kòd sa a, inyore mesaj sa a. Pa bay pèsonn kòd la.'), { pre: `Your verification code is: ${code}`, why: 'Ou resevwa mesaj sa a paske yon moun mete email sa a nan fòm enskripsyon Kovax Academy.' });

  let emailSent = false;
  if (apiKey) {
    try {
      const r = await sendResend(apiKey, { from, reply_to: replyTo, to:[email], subject:`Kòd verifikasyon Kovax / Your verification code: ${code}`, html, text:`Your Kovax Academy verification code is: ${code}\n\nBonjou ${name}, mete kòd sa a sou paj enskripsyon an. Si ou pa t mande l, inyore mesaj sa a.\n\n@kovaxacademy.com #${code}` });
      if (!r.ok) warnings.push('Etidyan email pa ale: ' + r.text);
      else emailSent = true;
    } catch (e) { warnings.push('Etidyan email error: ' + e.message); }
  } else {
    warnings.push('RESEND_API_KEY pa mete nan paramèt sèvè a. Kòd la retounen sou paj la sèlman.');
  }

  if (warnings.length) console.error('[send-code]', warnings.join(' ').slice(0, 300));
  return res.status(200).json({ success: true, emailSent, ticket: emailSent ? ticket(low, code, Date.now() + 15 * 60e3) : '' });
}

async function sendResend(apiKey, payload){
  const r = await fetch('https://api.resend.com/emails', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${apiKey}` },
    body: JSON.stringify(payload)
  });
  const text = await r.text();
  return { ok:r.ok, status:r.status, text };
}
function escapeHtml(v){ return String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }
