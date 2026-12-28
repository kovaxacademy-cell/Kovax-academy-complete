import { page, p, btn, facts, site } from './_tpl.js';
import { db, dbReady } from './_db.js';
import { registered } from './_students.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ success:false, error:'Method not allowed' });

  const d = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || 'Kovax Academy <onboarding@resend.dev>';
  const admin = process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com';
  const studentEmail = String(d.email || d.to_email || '').trim();
  const fullName = String(d.name || `${d.prenon || ''} ${d.nom || ''}`).trim() || 'Etidyan';
  const warnings = [];
  try { if (dbReady()) await db('messages', { method: 'POST', body: { kind: 'enskripsyon', name: fullName, email: studentEmail, phone: String(d.telephone || ''), subject: String(d.kou || d.cours || ''), body: `Nouvo enskripsyon: ${d.kou || d.cours || ''} ${d.prix || ''} ${d.detail || ''}`.trim(), data: d } }); } catch (e) {}
  try { if (dbReady()) await registered(d); } catch (e) { console.error('[registered]', e.message); }

  const kou = d.kou || d.cours || '', isAng = /^ang/i.test(kou), pay = site('/paiement?kou=' + (isAng ? 'anglais' : 'informatique')), adr = [d.adresse1, d.adresse2, d.vil, d.eta, d.zip, d.pays_adresse].filter(Boolean).join(', ');
  const adminHtml = page('Nouvo enskripsyon', facts({ Non: fullName, Email: studentEmail, 'Email verifye': d.email_verified, Telefòn: d.telephone, Kou: kou, Pri: d.prix, Detay: d.detail, Peyi: d.peyi || d.pays, Sèks: d.sex, 'Dat nesans': d.birthdate, Adrès: adr }) + btn('Wè etidyan an', site('/admin#stu')), { pre: `${fullName}: ${kou}`, why: 'Mesaj otomatik pou administratè Kovax Academy.' });
  const studentHtml = page('Enskripsyon ou anrejistre', p(`Bonjou ${escapeHtml(fullName)},`) + p('Mèsi paske ou chwazi Kovax Academy. Men sa nou anrejistre:') + facts({ Kou: kou, Pri: d.prix, Detay: d.detail }) + p('Plas ou konfime lè pèman an fèt. Si ou poko peye, ou ka fini l kounye a:') + btn('Fini pèman an', pay) + p('Si ou gen kesyon, reponn email sa a.'), { pre: `Kou ${kou}. Youn dènye etap: pèman an.`, why: 'Ou resevwa mesaj sa a paske ou ranpli fòm enskripsyon Kovax Academy.' });
  const studentText = `Bonjou ${fullName},\n\nEnskripsyon ou anrejistre.\nKou: ${kou}\nPri: ${d.prix || ''}\n\nSi ou poko peye: ${pay}\n\nKovax Academy`;

  if (!apiKey) return res.status(200).json({ success:true, warnings:['RESEND_API_KEY pa mete. Fòmilè a pa ka voye pa email sou Vercel.'] });

  let adminSent = false;
  try {
    const r = await sendResend(apiKey, { from, to:[admin], ...(studentEmail.includes('@') ? { reply_to: studentEmail } : {}), subject:`Nouvo enskripsyon: ${fullName.slice(0, 80)}`, html:adminHtml });
    if (!r.ok) warnings.push('Admin email pa ale: ' + r.text); else adminSent = true;
  } catch(e){ warnings.push('Admin email error: ' + e.message); }

  let studentSent = false;
  if (studentEmail && studentEmail.includes('@')) {
    try {
      const r = await sendResend(apiKey, { from, to:[studentEmail], reply_to: admin, subject:'Enskripsyon ou anrejistre', html:studentHtml, text:studentText });
      if (!r.ok) warnings.push('Etidyan email pa ale: ' + r.text); else studentSent = true;
    } catch(e){ warnings.push('Etidyan email error: ' + e.message); }
  }

  return res.status(200).json({ success:true, adminSent, studentSent, warnings });
}
async function sendResend(apiKey, payload){
  const r = await fetch('https://api.resend.com/emails', { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${apiKey}`}, body:JSON.stringify(payload) });
  const text = await r.text(); return { ok:r.ok, text, status:r.status };
}
function escapeHtml(v){ return String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }
