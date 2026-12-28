import { page, p, code as codeBox } from './_tpl.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ success:false, error:'Method not allowed' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const email = String(body.email || '').trim();
  const name = String(body.name || 'Etidyan').trim().slice(0, 60);
  const code = /^\d{6}$/.test(String(body.code || '')) ? String(body.code) : ''; if (!code) return res.status(400).json({ success:false, error:'Kòd pa valid' });
  const course = String(body.course || 'Kou Kovax Academy');
  const apiKey = process.env.RESEND_API_KEY;
  const replyTo = process.env.REPLY_TO_EMAIL || process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com';
  const from = process.env.RESEND_FROM || 'Kovax Academy <onboarding@resend.dev>';
  const admin = process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com';
  const warnings = [];

  if (!email || !email.includes('@')) return res.status(400).json({ success:false, error:'Email pa valid' });

  const html = page('Kòd verifikasyon ou', p(`Bonjou ${escapeHtml(name)},`) + p('Mete kòd sa a sou paj enskripsyon an pou konfime email ou:') + codeBox(code) + p('Si ou pa t mande kòd sa a, inyore mesaj sa a. Pa bay pèsonn kòd la.'), { pre: `Kòd ou se ${code}`, why: 'Ou resevwa mesaj sa a paske yon moun mete email sa a nan fòm enskripsyon Kovax Academy.' });

  let emailSent = false;
  if (apiKey) {
    try {
      const r = await sendResend(apiKey, { from, reply_to: replyTo, to:[email], subject:`${code} se kòd verifikasyon Kovax Academy ou`, html, text:`Bonjou ${name},\n\nKòd verifikasyon ou se: ${code}\nYour Kovax Academy verification code is: ${code}\n\nSi ou pa t mande kòd sa a, inyore mesaj sa a.` });
      if (!r.ok) warnings.push('Etidyan email pa ale: ' + r.text);
      else emailSent = true;
    } catch (e) { warnings.push('Etidyan email error: ' + e.message); }

    // Kopi bay admin pou ou wè kòd la menm si Resend sandbox bloke etidyan an.
    if (!emailSent) try {
      await sendResend(apiKey, { from, to:[admin], subject:'Kòd etidyan — Kovax Academy', html: page('Kòd yon etidyan', p('Resend pa t ka voye kòd la bay etidyan an.') + p(`Email: <b>${escapeHtml(email)}</b><br>Kou: ${escapeHtml(course)}`) + codeBox(code), { why: 'Mesaj otomatik pou administratè Kovax Academy.' }) });
    } catch (e) { warnings.push('Admin kopi kòd error: ' + e.message); }
  } else {
    warnings.push('RESEND_API_KEY pa mete sou Vercel. Kòd la retounen sou paj la sèlman.');
  }

  return res.status(200).json({ success:true, emailSent, warnings });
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
