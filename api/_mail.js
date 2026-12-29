// Mesaj pou kliyan yo apre pèman konfime. Si email pa ka pati, admin lan resevwa tèks la pou l voye l li menm.
import { db } from './_db.js';
import { getConfig, esc, sendResendEmail } from './_resend.js';
import { page, p, btn, box, facts, rich, site } from './_tpl.js';
const WHY = 'Ou resevwa mesaj sa a paske ou enskri oswa achte sou sit Kovax Academy.';
async function send(to, subject, text, html) {
  const out = { emailed: false, to, subject, message: text, reason: '' }, c = getConfig();
  if (!to) out.reason = 'Kliyan an pa bay email.';
  else if (c.error) out.reason = 'Resend poko konfigire nan paramèt sèvè a.';
  else try { await sendResendEmail({ apiKey: c.apiKey, from: c.from, replyTo: c.replyTo, to, subject, html, text }); out.emailed = true; } catch (e) { out.reason = /own email|verify a domain|testing emails/i.test(e.message) ? 'Resend bezwen yon domèn verifye pou l voye bay kliyan yo.' : 'Email la pa pati: ' + String(e.message).slice(0, 140); }
  return out;
}
export async function sendStudent(s, subject, text, raw) {
  const t = raw ? text : `Bonjou ${s.name || ''},\n\n${text}\n\nKovax Academy`;
  return send(s.email, subject, t, page(subject, rich(t.replace(/\n+Kovax Academy\s*$/, '')), { pre: text.replace(/https?:\/\/\S+/g, '').slice(0, 110), why: WHY }));
}
export async function sendCourseInfo(pay, plan = '') {
  const s = Object.fromEntries((await db('settings?key=in.(_course_info,courses)&select=key,value')).map(x => [x.key, x.value])), c = String(pay.course || ''), low = c.toLowerCase();
  const own = (s.courses || []).find(x => x.id === c || x.name === c), id = own?.id || (low.startsWith('ang') ? 'anglais' : /^(enf|inf)/.test(low) ? 'informatique' : c), title = own?.name || (id === 'anglais' ? 'Anglè' : id === 'informatique' ? 'Enfòmatik' : c || 'kou ou a');
  const ore = await db(`students?email=eq.${encodeURIComponent(String(pay.email || '').trim().toLowerCase())}&course=eq.${encodeURIComponent(id)}&select=schedule`).then(r => r[0]?.schedule || '').catch(() => '');
  const info = (s._course_info || {})[id] || `Yon konseye ap kontakte ou nan 24 èdtan pou ba ou aksè${ore ? ' nan kou a' : ' ak orè kou a'}.`, amt = '$' + (+pay.amount || 0).toFixed(2);
  const text = `Bonjou ${pay.name || ''},\n\nPèman ou a konfime: ${amt} pou ${title}. Byenveni nan Kovax Academy!${ore ? `\n\nOrè ou: ${ore}` : ''}\n\n${info}${plan ? '\n\n' + plan : ''}\n\nKont ou (orè, lyen klas, resi): ${site('/kont')}\n\nKovax Academy`;
  return { ...await send(pay.email, `Pèman ou konfime: ${title}`, text, page('Pèman ou konfime', p(`Bonjou ${esc(pay.name || '')},`) + p('Byenveni nan Kovax Academy! Men resi ou ak enfòmasyon kou a.') + facts({ Kou: title, ...(ore ? { Orè: ore } : {}), Montan: amt, Referans: pay.ref }) + box(rich(info)) + (plan ? rich(plan) : '') + p('Orè ou, lyen klas la ak resi ou yo nan kont ou. Pa gen modpas: ou antre ak email ou.') + btn('Louvri kont mwen', site('/kont')) + p('Si ou gen kesyon, reponn email sa a.'), { pre: `${amt} pou ${title}. Mèsi!`, why: WHY })), phone: pay.phone || '' };
}
export async function sendOrderLinks(o, dl) {
  const ok = dl.filter(d => d.url), miss = dl.filter(d => !d.url).map(d => d.title);
  const text = `Bonjou ${o.name || ''},\n\nMèsi pou acha ou a. Men pwodwi ou yo:\n\n${ok.map(d => `${d.title}:\n${d.url}`).join('\n\n')}\n\nLyen telechajman yo bon pou 7 jou.\n\nKovax Academy`;
  if (!ok.length) return { emailed: false, to: o.email, subject: 'Kòmand Kovax Market ou', message: text, phone: o.phone || '', reason: 'Pwodwi yo pa gen fichye. Mete fichye yo, epi voye ankò.', links: dl };
  const r = await send(o.email, 'Kòmand Kovax Market ou', text, page('Mèsi pou acha ou a', p(`Bonjou ${esc(o.name || '')}, pwodwi ou yo prè. Peze bouton yo pou telechaje yo.`) + ok.map(d => btn(d.title, d.url)).join('') + p('Lyen yo bon pou 7 jou. Sove fichye yo sou aparèy ou.'), { pre: 'Pwodwi ou yo prè pou telechaje.', why: WHY }));
  if (miss.length) { r.reason = (r.reason ? r.reason + ' ' : '') + 'San fichye: ' + miss.join(', '); }
  return { ...r, phone: o.phone || '', links: dl };
}
export async function notifyAdmin(subject, text) { const c = getConfig(); if (!c.error) await sendResendEmail({ apiKey: c.apiKey, from: c.from, to: c.adminEmail, subject, text, html: page(subject, rich(text) + btn('Louvri admin lan', site('/admin#stu')), { why: 'Mesaj otomatik pou administratè Kovax Academy.' }) }); }
