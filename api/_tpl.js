// Yon sèl desen pou tout email Kovax yo (tablo ak estil anndan, paske Gmail, Outlook ak Apple Mail mande sa)
import { esc } from './_resend.js';
const SITE = (process.env.SITE_URL || 'https://www.kovaxacademy.com').replace(/\/+$/, '');
const F = "font-family:'Outfit','Segoe UI',Helvetica,Arial,sans-serif;", INK = '#0b1330', MUT = '#55607a', BLUE = '#1c3fa8', NAVY = '#080d24';
export const p = (html) => `<p style="${F}margin:0 0 16px;font-size:16px;line-height:1.6;color:${INK}">${html}</p>`;
export const btn = (label, url) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px"><tr><td bgcolor="${BLUE}" style="border-radius:10px"><a href="${esc(url)}" style="${F}display:inline-block;padding:14px 26px;font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px">${esc(label)}</a></td></tr></table>`;
export const code = (c) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px"><tr><td align="center" bgcolor="#eef2fb" style="border-radius:12px;padding:24px 10px;font-family:'SF Mono',Menlo,Consolas,'Courier New',monospace;font-size:38px;line-height:1.2;font-weight:700;letter-spacing:8px;color:${NAVY}">${esc(c)}</td></tr></table>`;
export const facts = (o) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px;border-top:1px solid #dfe5f0">${Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `<tr><td valign="top" width="38%" style="${F}padding:12px 12px 12px 0;border-bottom:1px solid #dfe5f0;font-size:15px;line-height:1.5;color:${MUT}">${esc(k)}</td><td valign="top" style="${F}padding:12px 0;border-bottom:1px solid #dfe5f0;font-size:15px;line-height:1.5;font-weight:600;color:${INK};word-break:break-word">${esc(v)}</td></tr>`).join('')}</table>`;
export const box = (html) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px"><tr><td bgcolor="#eef2fb" style="border-radius:12px;padding:20px 20px 4px">${html}</td></tr></table>`;
const label = (u) => /zoom\.us|meet\.google/i.test(u) ? 'Antre nan klas la' : /\/paiement/.test(u) ? 'Peye kounye a' : /\/enskripsyon/.test(u) ? 'Enskri kounye a' : /youtu|vimeo|drive\.google|loom|\.mp4|zoom\.us\/rec/i.test(u) ? 'Gade videyo a' : /wa\.me|whatsapp/i.test(u) ? 'Louvri WhatsApp' : 'Louvri lyen an';
// Tèks nòmal -> paragraf; chak lyen tounen yon bouton
export function rich(text) {
  return String(text || '').trim().split(/\n{2,}/).map(par => {
    const urls = []; let t = par.replace(/https?:\/\/[^\s<]+/g, u => { const tail = u.match(/[.,;)]+$/)?.[0] || ''; if (tail) u = u.slice(0, -tail.length); if (/a=stop/.test(u)) return `\u0001${u}\u0002`; urls.push(u); return ''; }).replace(/[ \t]*:\s*$/, urls.length ? ':' : '$&').trim();
    t = esc(t).replace(/\u0001(.*?)\u0002/g, (_, u) => `<a href="${u}" style="color:${BLUE};font-weight:600">klike isit la</a>.`).replace(/\n/g, '<br>');
    return (t ? p(t) : '') + urls.map(u => btn(/zoom\.us\/rec/i.test(u) ? 'Gade videyo a' : label(u), u)).join('');
  }).join('');
}
export function page(title, body, { pre = '', why = 'Ou resevwa mesaj sa a paske ou sèvi ak sit Kovax Academy.', foot = '' } = {}) {
  const a = (t, u) => `<a href="${u}" style="color:${MUT};text-decoration:underline">${t}</a>`;
  return `<!doctype html><html lang="ht"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(title)}</title></head><body style="margin:0;padding:0;background:#eef1f7">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(pre || title)}${'&#847;&zwnj;&nbsp;'.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef1f7"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px">
<tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};border-radius:16px 16px 0 0;padding:28px 20px 26px"><a href="${SITE}" style="text-decoration:none;color:#ffffff;${F}font-size:22px;font-weight:700"><img src="${SITE}/email-logo.png" width="150" alt="Kovax Academy" style="display:block;width:150px;height:auto;border:0;color:#ffffff"></a></td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:0 0 16px 16px;padding:34px 30px 18px"><h1 style="${F}margin:0 0 18px;font-size:26px;line-height:1.25;font-weight:700;color:${INK}">${esc(title)}</h1>${body}</td></tr>
<tr><td align="center" style="${F}padding:24px 20px 8px;font-size:14px;line-height:1.7;color:${MUT}"><b style="color:${INK}">Kovax Academy</b><br>${a('Sit la', SITE)} &nbsp; ${a('Instagram', 'https://www.instagram.com/kovaxacademy2026/')} &nbsp; ${a('Facebook', 'https://www.facebook.com/share/1EJXDv6Xn5/')} &nbsp; ${a('YouTube', 'https://www.youtube.com/@KovaxAcademy')}<br>${a('kovaxacademy@gmail.com', 'mailto:kovaxacademy@gmail.com')}<br><span style="font-size:13px">${esc(why)}${foot ? '<br>' + foot : ''}</span></td></tr>
</table></td></tr></table></body></html>`;
}
export const site = (path) => SITE + path;
