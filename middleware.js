// Tit, deskripsyon ak foto ou chanje nan admin lan (Google ak WhatsApp).
// Li aji sèlman lè yon robo (Google, WhatsApp, Facebook…) mande paj la. Vizitè yo resevwa paj la nòmalman.
export const config = { matcher: ['/', '/en', '/fr', '/es', '/pt', '/kou', '/enskripsyon', '/market', '/konfyans', '/temwayaj', '/nouvel', '/regleman', '/videyo', '/kiyes-nou-ye', '/aprann-angle', '/aprann-enfomatik', '/lekol-an-kreyol', '/lekol-ayisyen-usa', '/pale-angle'] };
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|facebookcatalog|meta-external|whatsapp|telegram|slack|discord|linkedin|pinterest|skype|snapchat|viber|preview|embedly|iframely|google-inspectiontool|googleother|bingpreview|yandex|duckduck|claude|gptbot|chatgpt|perplexity/i;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const go = () => new Response(null, { headers: { 'x-middleware-next': '1' } });

export function rewrite(h, t, d, i) {
  const meta = (names, v) => { h = h.replace(new RegExp(`(<meta (?:property|name)="(?:${names})" content=")[^"]*`, 'g'), (_, a) => a + esc(v)); };
  if (t) { h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(t)}</title>`); meta('og:title|twitter:title', t); }
  if (d) meta('description|og:description|twitter:description', d);
  if (i) { meta('og:image|twitter:image', i); h = h.replace(/<meta property="og:image:(?:width|height|type)"[^>]*>/g, ''); }
  return h;
}

export default async function middleware(req) {
  try {
    if (req.headers.get('x-kvx-raw') || !BOT.test(req.headers.get('user-agent') || '')) return go();
    const u = new URL(req.url), p = u.pathname.replace(/^\/+|\/+$/g, '') || 'index';
    const s = await fetch(new URL('/api/site?a=settings', u), { signal: AbortSignal.timeout(2500) }); if (!s.ok) return go();
    const C = (await s.json()).content || {}, k = x => C[`seo:${p}:${x}`];
    if (!k('t') && !k('d') && !k('i')) return go();
    const r = await fetch(u, { headers: { 'x-kvx-raw': '1' }, signal: AbortSignal.timeout(4000) }); if (!r.ok) return go();
    return new Response(rewrite(await r.text(), k('t'), k('d'), k('i')), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } });
  } catch { return go(); }
}
