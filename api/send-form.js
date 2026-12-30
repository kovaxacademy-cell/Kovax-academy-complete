import { page, p, btn, facts, site } from './_tpl.js';
import { guard, cleanName, cleanText, isEmail, jsonBody } from './_guard.js';
import { emailProof } from './send-code.js';
import { db, dbReady } from './_db.js';
import { newsOn } from './_nouvel.js';
import { registered } from './_students.js';
import { pushAll } from './_push.js';
import { waAlert } from './_wa.js';
export default async function handler(req, res) {

  const raw = jsonBody(req); if (await guard(req, res, 'fom', 25, 3600, [String(raw.email || '').toLowerCase(), 6])) return;
  const d = {}; for (const k of ['email', 'telephone', 'pays', 'peyi', 'sex', 'adresse1', 'adresse2', 'vil', 'eta', 'zip', 'pays_adresse', 'birthdate', 'kou', 'cours', 'prix', 'detail']) d[k] = cleanText(raw[k], 120);
  d.prenon = cleanName(raw.prenon); d.nom = cleanName(raw.nom); d.name = cleanName(raw.name, 120);
  if (!isEmail(d.email)) return res.status(400).json({ success: false, error: 'Email la pa bon.' });
  d.email_verified = emailProof(d.email, raw.proof) ? 'Wi' : 'Non';
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || 'Kovax Academy <info@kovaxacademy.com>';
  const admin = process.env.ADMIN_EMAIL || 'kovaxacademy@gmail.com';
  const studentEmail = String(d.email || d.to_email || '').trim();
  const fullName = String(d.name || `${d.prenon || ''} ${d.nom || ''}`).trim() || 'Etidyan';
  const warnings = [];
  try { if (dbReady()) await db('messages', { method: 'POST', body: { kind: 'enskripsyon', name: fullName, email: studentEmail, phone: String(d.telephone || ''), subject: String(d.kou || d.cours || ''), body: `Nouvo enskripsyon: ${d.kou || d.cours || ''} ${d.prix || ''} ${d.detail || ''}`.trim(), data: d } }); } catch (e) {}
  await pushAll({ title: 'Nouvo enskripsyon', body: `${fullName}, ${d.kou || d.cours || ''}`, url: '/admin#stu', tag: 'ens-' + studentEmail }).catch(() => {});
  await waAlert('Nouvo enskripsyon', fullName, d.telephone, studentEmail, [d.kou || d.cours, d.prix, d.detail, d.vil, d.peyi || d.pays].filter(Boolean).join(', '));
  try { if (dbReady()) await registered(d); } catch (e) { console.error('[registered]', e.message); }

  if (raw.nouvel === true && d.email_verified === 'Wi') await newsOn(d.email, d.name, 'enskripsyon').catch(e => console.error('[nouvel]', e.message));

  const kou = d.kou || d.cours || '', isAng = /^ang/i.test(kou), pay = site('/paiement?kou=' + encodeURIComponent(/^[a-z0-9-]{2,60}$/.test(d.kou_id || '') ? d.kou_id : isAng ? 'anglais' : 'informatique')), adr = [d.adresse1, d.adresse2, d.vil, d.eta, d.zip, d.pays_adresse].filter(Boolean).join(', ');
  const adminHtml = page('Nouvo enskripsyon', facts({ Non: fullName, Email: studentEmail, 'Email verifye': d.email_verified, Telefòn: d.telephone, Kou: kou, Pri: d.prix, Detay: d.detail, Peyi: d.peyi || d.pays, Sèks: d.sex, 'Dat nesans': d.birthdate, Adrès: adr }) + btn('Wè etidyan an', site('/admin#stu')), { pre: `${fullName}: ${kou}`, why: 'Mesaj otomatik pou administratè Kovax Academy.' });
  const studentHtml = page('Enskripsyon ou anrejistre', p(`Bonjou ${escapeHtml(fullName)},`) + p('Mèsi paske ou chwazi Kovax Academy. Men sa nou anrejistre:') + facts({ Kou: kou, Pri: d.prix, Detay: d.detail }) + p('Plas ou konfime lè pèman an fèt. Si ou poko peye, ou ka fini l kounye a:') + btn('Fini pèman an', pay) + p('Si ou gen kesyon, reponn email sa a.'), { pre: `Kou ${kou}. Youn dènye etap: pèman an.`, why: 'Ou resevwa mesaj sa a paske ou ranpli fòm enskripsyon Kovax Academy.' });
  const studentText = `Bonjou ${fullName},\n\nEnskripsyon ou anrejistre.\nKou: ${kou}\nPri: ${d.prix || ''}\n\nSi ou poko peye: ${pay}\n\nKovax Academy`;

  if (!apiKey) return res.status(200).json({ success:true, warnings:['RESEND_API_KEY pa mete. Fòmilè a pa ka voye pa email nan paramèt sèvè a.'] });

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

  if (warnings.length) console.error('[send-form]', warnings.join(' ').slice(0, 400));
  return res.status(200).json({ success: true, studentSent });
}
async function sendResend(apiKey, payload){
  const r = await fetch('https://api.resend.com/emails', { method:'POST', headers:{'Content-Type':'application/json','Authorization':`Bearer ${apiKey}`}, body:JSON.stringify(payload) });
  const text = await r.text(); return { ok:r.ok, text, status:r.status };
}
function escapeHtml(v){ return String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }
