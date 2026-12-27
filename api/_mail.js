// Mesaj pou kliyan yo apre pèman konfime. Si email pa ka pati, admin lan resevwa tèks la pou l voye l li menm.
import { db } from './_db.js';
import { getConfig, esc, sendResendEmail } from './_resend.js';
const wrap = (title, inner) => `<div style="font-family:Arial,sans-serif;background:#f3f5fa;padding:24px"><div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;overflow:hidden;color:#0b1330"><div style="background:#080d24;color:#fff;padding:20px 26px;font-size:18px;font-weight:bold">Kovax Academy</div><div style="padding:26px;font-size:16px;line-height:1.6"><h2 style="margin:0 0 12px;font-size:22px">${esc(title)}</h2>${inner}</div></div></div>`;
const links = (t) => esc(t).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" style="color:#1c3fa8">${u}</a>`).replace(/\n/g, '<br>');
async function send(to, subject, text, html) {
  const out = { emailed: false, to, subject, message: text, reason: '' }, c = getConfig();
  if (!to) out.reason = 'Kliyan an pa bay email.';
  else if (c.error) out.reason = 'Resend poko konfigire sou Vercel.';
  else try { await sendResendEmail({ apiKey: c.apiKey, from: c.from, replyTo: c.replyTo, to, subject, html }); out.emailed = true; } catch (e) { out.reason = /own email|verify a domain|testing emails/i.test(e.message) ? 'Resend bezwen yon domèn verifye pou l voye bay kliyan yo.' : 'Email la pa pati: ' + String(e.message).slice(0, 140); }
  return out;
}
export async function sendStudent(s, subject, text, raw) {
  const t = raw ? text : `Bonjou ${s.name || ''},\n\n${text}\n\nKovax Academy`;
  return send(s.email, subject, t, wrap(subject, `<p>${links(t)}</p>`));
}
export async function sendCourseInfo(p, plan = '') {
  const s = Object.fromEntries((await db('settings?key=in.(_course_info,courses)&select=key,value')).map(x => [x.key, x.value])), c = String(p.course || ''), low = c.toLowerCase();
  const own = (s.courses || []).find(x => x.id === c || x.name === c), id = own?.id || (low.startsWith('ang') ? 'anglais' : /^(enf|inf)/.test(low) ? 'informatique' : c), title = own?.name || (id === 'anglais' ? 'Anglè' : id === 'informatique' ? 'Enfòmatik' : c || 'kou ou a');
  const info = (s._course_info || {})[id] || 'Yon konseye ap kontakte ou nan 24 èdtan pou ba ou aksè ak orè kou a.', amt = '$' + (+p.amount || 0).toFixed(2);
  const text = `Bonjou ${p.name || ''},\n\nPèman ou a konfime: ${amt} pou ${title}. Byenveni nan Kovax Academy!\n\n${info}${plan ? '\n\n' + plan : ''}\n\nKovax Academy`;
  return { ...await send(p.email, `Pèman ou konfime: ${title}`, text, wrap('Pèman ou konfime', `<p>Bonjou ${esc(p.name || '')},</p><p>Nou konfime pèman <b>${amt}</b> pou <b>${esc(title)}</b>. Byenveni!</p><div style="background:#eef2f9;border-radius:12px;padding:16px;margin:16px 0">${links(info)}</div>${plan ? `<p>${links(plan)}</p>` : ''}<p>Si ou gen kesyon, reponn email sa a.</p>`)), phone: p.phone || '' };
}
export async function sendOrderLinks(o, dl) {
  const ok = dl.filter(d => d.url), miss = dl.filter(d => !d.url).map(d => d.title);
  const text = `Bonjou ${o.name || ''},\n\nMèsi pou acha ou a. Men pwodwi ou yo:\n\n${ok.map(d => `${d.title}:\n${d.url}`).join('\n\n')}\n\nLyen telechajman yo bon pou 7 jou.\n\nKovax Academy`;
  if (!ok.length) return { emailed: false, to: o.email, subject: 'Kòmand Kovax Market ou', message: text, phone: o.phone || '', reason: 'Pwodwi yo pa gen fichye. Mete fichye yo, epi voye ankò.', links: dl };
  const r = await send(o.email, 'Kòmand Kovax Market ou', text, wrap('Mèsi pou acha ou a', `<p>Bonjou ${esc(o.name || '')}, men pwodwi ou yo:</p>${ok.map(d => `<p style="margin:12px 0"><a href="${esc(d.url)}" style="display:inline-block;background:#1c3fa8;color:#fff;text-decoration:none;border-radius:10px;padding:12px 18px;font-weight:bold">${esc(d.title)}</a></p>`).join('')}<p>Lyen telechajman yo bon pou 7 jou.</p>`));
  if (miss.length) { r.reason = (r.reason ? r.reason + ' ' : '') + 'San fichye: ' + miss.join(', '); }
  return { ...r, phone: o.phone || '', links: dl };
}
export async function notifyAdmin(subject, text) { const c = getConfig(); if (!c.error) await sendResendEmail({ apiKey: c.apiKey, from: c.from, to: c.adminEmail, subject, html: wrap(subject, `<p>${links(text)}</p>`) }); }
