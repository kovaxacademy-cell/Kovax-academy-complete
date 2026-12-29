/* KOVAX VIEW: gade yon foto oswa yon PDF san soti nan paj la (admin yo) */
(function () {
  'use strict';
  var css = '#kvw{position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#0a0e1f;color:#fff;font:16px/1.4 Inter,system-ui,sans-serif;overflow:hidden}#kvw[open]{display:flex;flex-direction:column}#kvw .kvt{display:flex;align-items:center;gap:8px;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top));background:#080d24;border-bottom:1px solid rgba(255,255,255,.12)}#kvw .kvt b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}#kvw .kvt span{color:#a9b7e0;white-space:nowrap;font-variant-numeric:tabular-nums}#kvw button{min-width:44px;min-height:44px;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;font:600 16px Inter,system-ui,sans-serif;padding:0 14px;cursor:pointer}#kvw button:hover{background:rgba(255,255,255,.2)}#kvw button:focus-visible{outline:2px solid #45b4ea;outline-offset:2px}#kvw .kvb{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:16px}#kvw .kvp{margin:0 auto 14px;background:#fff;border-radius:4px;overflow:hidden;box-shadow:0 6px 30px rgba(0,0,0,.4)}#kvw canvas{display:block;width:100%;height:100%}#kvw .kvf{display:block;margin:auto;max-width:100%;max-height:100%;border-radius:8px;cursor:zoom-in}#kvw .kvb.im{display:flex}#kvw .kvb.im.z{display:block}#kvw .kvb.z .kvf{max-width:none;max-height:none;width:220%;cursor:zoom-out}#kvw .kvm{margin:auto;text-align:center;color:#c9d4f5;padding:40px 20px}@media(max-width:560px){#kvw .kvb{padding:8px}#kvw .zm{display:none}}';
  var D, lib, cur = 0;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function box(title, pdf) {
    if (!D) { var s = document.createElement('style'); s.textContent = css; document.head.append(s); D = document.createElement('dialog'); D.id = 'kvw'; document.body.append(D); D.addEventListener('close', function () { cur++; D.innerHTML = ''; }); }
    D.setAttribute('aria-label', title);
    D.innerHTML = '<div class="kvt"><b>' + E(title) + '</b><span></span>' + (pdf ? '<button class="zm" data-z="-1" aria-label="Pi piti">−</button><button class="zm" data-z="1" aria-label="Pi gwo">+</button>' : '') + '<button data-x>Fèmen</button></div><div class="kvb"><p class="kvm" role="status">Ap louvri…</p></div>';
    D.querySelector('[data-x]').onclick = function () { D.close(); }; if (!D.open) D.showModal(); return D.querySelector('.kvb');
  }
  async function photo(get, title) {
    var b = box(title || 'Foto'), me = ++cur;
    try { var u = typeof get === 'function' ? await get() : get; if (me !== cur) return; var i = new Image(); i.className = 'kvf'; i.alt = title || ''; i.onload = function () { if (me !== cur) return; b.className = 'kvb im'; b.replaceChildren(i); }; i.onerror = function () { if (me === cur) b.innerHTML = '<p class="kvm">Foto a pa ka louvri. Fèmen epi eseye ankò.</p>'; }; i.onclick = function () { b.classList.toggle('z'); if (b.classList.contains('z')) b.scrollLeft = (b.scrollWidth - b.clientWidth) / 2; }; i.src = u; }
    catch (e) { if (me === cur) b.innerHTML = '<p class="kvm">' + E(e.message) + '</p>'; }
  }
  // Louvri PDF la moso pa moso lè sèvè a pèmèt sa, pou yon gwo liv louvri vit
  async function open(url, on, small) {
    lib = lib || await import('/pdf.min.js'); lib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
    var o = { isEvalSupported: false }, size = 0, first = null;
    try { var h = await fetch(url, { method: 'HEAD' }); size = h.ok ? +h.headers.get('Content-Length') : 0; if (size > 4e5) { var r = await fetch(url, { headers: { Range: 'bytes=0-262143' } }); if (r.status === 206) first = new Uint8Array(await r.arrayBuffer()); else if (r.body) r.body.cancel(); } } catch (e) {}
    if (first) { var T = new lib.PDFDataRangeTransport(size, first); T.requestDataRange = function (a, z) { var go = function (n) { fetch(url, { headers: { Range: 'bytes=' + a + '-' + (z - 1) } }).then(function (r) { if (r.status !== 206) throw 0; return r.arrayBuffer(); }).then(function (x) { T.onDataRange(a, new Uint8Array(x)); }).catch(function () { if (n < 3) setTimeout(go, 800, n + 1); }); }; go(0); }; o.range = T; o.rangeChunkSize = 262144; o.disableAutoFetch = o.disableStream = true; }
    else { if (small && size > 6e6) return null; o.url = url; }
    var t = lib.getDocument(o); if (on) t.onProgress = function (p) { on(p.loaded, size || p.total); }; return t.promise;
  }
  async function draw(page, c, w) { var v = page.getViewport({ scale: 1 }), k = Math.min(w / v.width, Math.sqrt(6e6 / (v.width * v.height))), q = page.getViewport({ scale: k }); c.width = Math.round(q.width); c.height = Math.round(q.height); await page.render({ canvasContext: c.getContext('2d'), viewport: q }).promise; return c; }
  async function pdf(get, title) {
    var b = box(title || 'PDF', 1), me = ++cur, m = b.querySelector('.kvm'), n = D.querySelector('.kvt span'), doc, zoom = 1;
    try { var u = await get(); if (me !== cur) return; doc = await open(u, function (a, z) { if (z && a < z && m.isConnected) m.textContent = 'Ap louvri… ' + Math.round(a / z * 100) + '%'; }); if (me !== cur) return doc.destroy(); }
    catch (e) { if (me === cur) b.innerHTML = '<p class="kvm">PDF la pa ka louvri. ' + (/password/i.test(e.name || '') ? 'Li gen yon modpas sou li.' : 'Verifye entènèt ou, epi eseye ankò.') + '</p>'; return; }
    var p1 = await doc.getPage(1), v = p1.getViewport({ scale: 1 }), P = []; if (me !== cur) return doc.destroy(); b.innerHTML = ''; D.addEventListener('close', function () { doc.destroy(); }, { once: true });
    var width = function () { return Math.min(860, b.clientWidth - 16) * zoom; };
    var io = new IntersectionObserver(function (L) { L.forEach(function (x) { var d = x.target, i = +d.dataset.i; if (x.isIntersecting) { if (d.firstChild) return; var c = document.createElement('canvas'); d.append(c); doc.getPage(i).then(function (p) { var s = p.getViewport({ scale: 1 }); d.style.aspectRatio = s.width + '/' + s.height; return draw(p, c, width() * Math.min(2, devicePixelRatio || 1)); }).catch(function () {}); } else d.replaceChildren(); }); }, { root: b, rootMargin: '900px 0px' });
    var frag = document.createDocumentFragment(); for (var i = 1; i <= doc.numPages; i++) { var d = document.createElement('div'); d.className = 'kvp'; d.dataset.i = i; d.style.aspectRatio = v.width + '/' + v.height; d.style.width = width() + 'px'; P.push(d); frag.append(d); } b.append(frag); P.forEach(function (d) { io.observe(d); });
    var show = function () { var y = b.scrollTop + b.clientHeight / 2, k = P.findIndex(function (d) { return d.offsetTop - b.offsetTop + d.offsetHeight > y; }); n.textContent = 'Paj ' + (k < 0 ? P.length : k + 1) + ' sou ' + P.length; }; b.onscroll = show; show();
    D.querySelectorAll('[data-z]').forEach(function (x) { x.onclick = function () { var r = b.scrollTop / b.scrollHeight; zoom = Math.max(.5, Math.min(2.5, zoom + .25 * +x.dataset.z)); P.forEach(function (d) { d.style.width = width() + 'px'; d.replaceChildren(); io.unobserve(d); io.observe(d); }); b.scrollTop = r * b.scrollHeight; }; });
  }
  // Ti imaj premye paj la; li sove sou aparèy la pou li parèt touswit pwochen fwa
  async function thumb(key, get) {
    var k = 'kvw_' + key, s; try { s = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (s && s.i) return s;
    var doc = await open(await get(), null, 1); if (!doc) return null; var c = await draw(await doc.getPage(1), document.createElement('canvas'), 220); s = { i: c.toDataURL('image/jpeg', .72), n: doc.numPages }; doc.destroy(); try { localStorage.setItem(k, JSON.stringify(s)); } catch (e) {} return s;
  }
  window.KovaxView = { photo: photo, pdf: pdf, thumb: thumb };
})();
