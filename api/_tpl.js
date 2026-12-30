// Yon sèl desen pou tout email Kovax yo (tablo ak estil anndan, paske Gmail, Outlook ak Apple Mail mande sa)
import { esc } from './_resend.js';
const SITE = (process.env.SITE_URL || 'https://www.kovaxacademy.com').replace(/\/+$/, '');
const F = "font-family:'Outfit','Segoe UI',Helvetica,Arial,sans-serif;", INK = '#0b1330', MUT = '#55607a', BLUE = '#1c3fa8', NAVY = '#080d24';
export const p = (html) => `<p style="${F}margin:0 0 16px;font-size:16px;line-height:1.6;color:${INK}">${html}</p>`;
// Gmail sou telefòn chanje koulè yo an mòd nwa. Koulè ki nan yon gradyan pa chanje, epi ble sa a kite tèks la li byen ni an blan ni an nwa
export const btn = (label, url) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 24px"><tr><td align="center" bgcolor="#1f6fd0" style="background-color:#1f6fd0;background-image:linear-gradient(90deg,#1f6fd0,#2a85dc);border-radius:12px"><a href="${esc(url)}" style="${F}display:block;padding:17px 22px;font-size:17px;line-height:1.3;font-weight:600;color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;
export const code = (c) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px"><tr><td align="center" bgcolor="#eef2fb" style="border-radius:12px;padding:24px 10px;font-family:'SF Mono',Menlo,Consolas,'Courier New',monospace;font-size:38px;line-height:1.2;font-weight:700;letter-spacing:8px;color:${NAVY}">${esc(c)}</td></tr></table>`;
export const facts = (o) => { const L = Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== ''); return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f1f5fd" style="margin:6px 0 24px;background:#f1f5fd;border-radius:14px"><tr><td style="padding:6px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${L.map(([k, v], i) => { const b = i < L.length - 1 ? 'border-bottom:1px solid #d9e2f3;' : ''; return `<tr><td valign="top" width="36%" style="${F}padding:14px 12px 14px 0;${b}font-size:15px;line-height:1.5;color:${MUT}">${esc(k)}</td><td valign="top" align="right" style="${F}padding:14px 0;${b}font-size:16px;line-height:1.45;font-weight:600;color:${INK};word-break:break-word">${esc(v)}</td></tr>`; }).join('')}</table></td></tr></table>`; };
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
  return `<!doctype html><html lang="ht"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(title)}</title><style>@import url("https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&display=swap");@media(max-width:480px){.cd{padding:28px 20px 12px!important}.h1{font-size:25px!important}}</style></head><body class="body" style="margin:0;padding:0;background:#eef1f7">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(pre || title)}${'&#847;&zwnj;&nbsp;'.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef1f7"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px">
<tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};border-radius:18px 18px 0 0;font-size:0;line-height:0"><a href="${SITE}" style="display:block;text-decoration:none;color:#ffffff;${F}font-size:24px;line-height:1.4;font-weight:700"><img src="${SITE}/email-banner.gif" width="580" alt="Kovax Academy" style="display:block;width:100%;max-width:580px;height:auto;border:0;border-radius:18px 18px 0 0;color:#ffffff"></a></td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:0 0 18px 18px;padding:36px 34px 18px" class="cd"><h1 class="h1" style="${F}margin:0 0 18px;font-size:28px;line-height:1.25;font-weight:700;color:${INK}">${esc(title)}</h1>${body}</td></tr>
<tr><td align="center" style="${F}padding:24px 20px 8px;font-size:14px;line-height:1.7;color:${MUT}"><b style="color:${INK}">Kovax Academy</b><br>${a('Sit la', SITE)} &nbsp; ${a('Instagram', 'https://www.instagram.com/kovaxacademy2026/')} &nbsp; ${a('Facebook', 'https://www.facebook.com/share/1EJXDv6Xn5/')} &nbsp; ${a('YouTube', 'https://www.youtube.com/@KovaxAcademy')}<br>${a('kovaxacademy@gmail.com', 'mailto:kovaxacademy@gmail.com')}<br><span style="font-size:13px">${esc(why)}${foot ? '<br>' + foot : ''}</span></td></tr>
</table></td></tr></table></body></html>`;
}
export const site = (path) => SITE + path;
