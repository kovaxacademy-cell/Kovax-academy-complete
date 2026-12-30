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
// Sètifika a ale bay etidyan an nan lang sètifika a
const CM = {
  ht: ['Sètifika ou pare', n => `Felisitasyon ${n}!`, c => `Ou fini kou ${c} a nan Kovax Academy. Men sètifika orijinal ou, ak siyati a.`, 'Louvri sètifika mwen', 'Ou ka enprime l oswa sove l an PDF. Lyen sa a pou ou sèlman.', 'Pou yon anplwayè oswa yon lekòl verifye l, ba yo nimewo sa a oswa lyen verifikasyon an:', 'Nimewo', 'Ou resevwa mesaj sa a paske ou fini yon kou nan Kovax Academy.'],
  fr: ['Votre certificat est prêt', n => `Félicitations ${n} !`, c => `Vous avez terminé le cours ${c} à Kovax Academy. Voici votre certificat original, avec la signature.`, 'Ouvrir mon certificat', 'Vous pouvez l’imprimer ou l’enregistrer en PDF. Ce lien est réservé à vous seul.', 'Pour qu’un employeur ou une école le vérifie, donnez ce numéro ou le lien de vérification :', 'Numéro', 'Vous recevez ce message parce que vous avez terminé un cours à Kovax Academy.'],
  en: ['Your certificate is ready', n => `Congratulations ${n}!`, c => `You completed the ${c} course at Kovax Academy. Here is your original certificate, with the signature.`, 'Open my certificate', 'You can print it or save it as a PDF. This link is for you only.', 'To let an employer or a school check it, give them this number or the verification link:', 'Number', 'You are receiving this message because you completed a course at Kovax Academy.'],
  es: ['Su certificado está listo', n => `¡Felicidades ${n}!`, c => `Usted completó el curso ${c} en Kovax Academy. Aquí está su certificado original, con la firma.`, 'Abrir mi certificado', 'Puede imprimirlo o guardarlo en PDF. Este enlace es solo para usted.', 'Para que un empleador o una escuela lo verifique, dé este número o el enlace de verificación:', 'Número', 'Recibe este mensaje porque completó un curso en Kovax Academy.'],
  pt: ['Seu certificado está pronto', n => `Parabéns ${n}!`, c => `Você concluiu o curso ${c} na Kovax Academy. Aqui está o seu certificado original, com a assinatura.`, 'Abrir meu certificado', 'Você pode imprimir ou salvar em PDF. Este link é só para você.', 'Para um empregador ou uma escola verificar, informe este número ou o link de verificação:', 'Número', 'Você recebe esta mensagem porque concluiu um curso na Kovax Academy.']
};
export async function sendCert(to, c, own, check) {
  const t = CM[c.lang] || CM.ht, hi = t[1](c.name), body = t[2](c.course);
  return send(to, `${t[0]}: ${c.course}`, `${hi}\n\n${body}\n\n${own}\n${t[4]}\n\n${t[5]}\n${c.no}\n${check}\n\nKovax Academy`, page(t[0], p(esc(hi)) + p(esc(body)) + btn(t[3], own) + p(esc(t[4])) + p(esc(t[5])) + facts({ [t[6]]: c.no }) + p(`<a href="${esc(check)}" style="color:#1c3fa8">${esc(check.replace('https://', ''))}</a>`), { pre: body, why: t[7] }));
}
export async function sendOrderLinks(o, dl) {
  const ok = dl.filter(d => d.url), miss = dl.filter(d => !d.url).map(d => d.title);
  const text = `Bonjou ${o.name || ''},\n\nMèsi pou acha ou a. Men pwodwi ou yo:\n\n${ok.map(d => `${d.title}:\n${d.url}`).join('\n\n')}\n\nLyen telechajman yo bon pou 7 jou.\n\nKovax Academy`;
  if (!ok.length) return { emailed: false, to: o.email, subject: 'Kòmand Kovax Market ou', message: text, phone: o.phone || '', reason: 'Pwodwi yo pa gen fichye. Mete fichye yo, epi voye ankò.', links: dl };
  const r = await send(o.email, 'Kòmand Kovax Market ou', text, page('Mèsi pou acha ou a', p(`Bonjou ${esc(o.name || '')}, pwodwi ou yo prè. Peze bouton yo pou telechaje yo.`) + ok.map(d => btn(d.title, d.url)).join('') + p('Lyen yo bon pou 7 jou. Sove fichye yo sou aparèy ou.'), { pre: 'Pwodwi ou yo prè pou telechaje.', why: WHY }));
  if (miss.length) { r.reason = (r.reason ? r.reason + ' ' : '') + 'San fichye: ' + miss.join(', '); }
  return { ...r, phone: o.phone || '', links: dl };
}
export async function notifyAdmin(subject, text, { html, to = '/admin#stu', label = 'Louvri admin lan' } = {}) { const c = getConfig(); if (!c.error) await sendResendEmail({ apiKey: c.apiKey, from: c.from, to: c.adminEmail, subject, text, html: page(subject, (html || rich(text)) + btn(label, site(to)), { pre: text.replace(/\s+/g, ' ').slice(0, 110), why: 'Mesaj otomatik pou administratè Kovax Academy.' }) }); }
