/* Paj Market la: tèks, imaj, koulè ak lòd seksyon yo. Admin lan modifye yo nan /admin/market, "Edite Market". Menm fichye a sèvi pou sit la ak pou editè a. */
(function () {
  'use strict';
  // k: kle · l: non nan editè a · q: ki eleman · m: 't' = sèlman tèks ki anndan l (san ikòn yo) · a: gran bwat tèks
  var head = function (id) { return [{ k: id + '.tag', l: 'Ti tit', q: '#' + id + ' .tag' }, { k: id + '.h', l: 'Tit', q: '#' + id + ' h2' }, { k: id + '.p', l: 'Deskripsyon', q: '#' + id + ' .head > p', a: 1 }]; };
  var S = [
    { id: 'market', l: 'Anlè paj la', fix: 1, f: [{ k: 'hero.tag', l: 'Ti tit', q: '#market .tag' }, { k: 'hero.t1', l: 'Tit, premye mo', q: '#market h1', m: 't' }, { k: 'hero.t2', l: 'Tit, mo ki gen koulè', q: '#market h1 .grad' }, { k: 'hero.p', l: 'Deskripsyon', q: '#market .lead', a: 1 }, { k: 'hero.b1', l: 'Premye bouton', q: '#market .heroBtns .primary' }, { k: 'hero.b2', l: 'Dezyèm bouton', q: '#market .heroBtns .ghost' }].concat([1, 2, 3, 4].map(function (n) { return { k: 'hero.a' + n, l: 'Avantaj ' + n, q: '#market .trust > div:nth-child(' + n + ')', m: 't' }; })), im: [{ k: 'hero', l: 'Gwo imaj la', q: '#market .student', bg: 1 }, { k: 'book', l: 'Dezyèm imaj la', q: '#market .bookStage img' }] },
    { id: 'products', l: 'Kategori yo', fix: 1, f: [].concat.apply([], [1, 2, 3, 4, 5].map(function (n) { var q = '#products .catCard:nth-child(' + n + ') '; return [{ k: 'cat' + n + '.h', l: 'Kategori ' + n, q: q + 'h3' }, { k: 'cat' + n + '.p', l: 'Deskripsyon ' + n, q: q + 'p' }]; })) },
    { id: 'livres', l: 'Liv yo', nav: 'nav-liv', chip: 2, f: head('livres') },
    { id: 'pake', l: 'Pake 2 liv yo', q: '.bundle', fix: 1, f: [{ k: 'pk.tag', l: 'Etikèt', q: '.bundle-badge' }, { k: 'pk.h', l: 'Tit', q: '.bundle-title', m: 't' }, { k: 'pk.p', l: 'Deskripsyon', q: '.bundle-sub' }, { k: 'pk.b', l: 'Bouton chanyo a', q: '.bundle .km-ghost' }, { k: 'pk.g', l: 'Ti liy anba a', q: '.bundle-guarantee' }] },
    { id: 'formations', l: 'Fòmasyon videyo', nav: 'nav-form', chip: 3, f: head('formations') },
    { id: 'prompts', l: 'Prompt yo', nav: 'nav-prompt', chip: 4, f: head('prompts') },
    { id: 'premium', l: 'Premium', nav: 'nav-premium', chip: 5, f: head('premium') },
    { id: 'kmHow', l: 'Kijan pou achte', f: [{ k: 'how.tag', l: 'Ti tit', q: '#kmHow .tag' }, { k: 'how.h', l: 'Tit', q: '#kmHow h2' }].concat([].concat.apply([], [1, 2, 3].map(function (n) { var q = '#kmHow li:nth-child(' + n + ') > '; return [{ k: 'how' + n + '.h', l: 'Etap ' + n, q: q + 'b' }, { k: 'how' + n + '.p', l: 'Esplikasyon ' + n, q: q + 'span', a: 1 }]; }))) },
    { id: 'kmHelp', l: 'Kesyon ak repons', faq: 1, f: [{ k: 'faq.h', l: 'Tit', q: '#kmHelp h2' }] },
    { id: 'avantaj', l: 'Avantaj yo', q: '.benefits', f: [].concat.apply([], [1, 2, 3, 4].map(function (n) { var q = '.benefits .benefit:nth-child(' + n + ') '; return [{ k: 'av' + n + '.h', l: 'Avantaj ' + n, q: q + 'strong' }, { k: 'av' + n + '.p', l: 'Deskripsyon ' + n, q: q + '.small' }]; })) },
    { id: 'pye', l: 'Anba paj la', q: 'footer', fix: 1, f: [{ k: 'ft.1', l: 'Non', q: 'footer b' }, { k: 'ft.2', l: 'Fraz', q: 'footer div:nth-child(1)', m: 't' }, { k: 'ft.3', l: 'Dwa', q: 'footer div:nth-child(2)' }] }
  ];
  var THEMES = [{ id: '', l: 'Ble ak vyolèt', c: ['#2563ff', '#27c8ff', '#8b5cf6'] }, { id: 'lanmè', l: 'Lanmè', c: ['#0f766e', '#2dd4bf', '#3b82f6'] }, { id: 'solèy', l: 'Solèy kouche', c: ['#c2410c', '#fbbf24', '#ec4899'] }, { id: 'fore', l: 'Fore', c: ['#15803d', '#a3e635', '#14b8a6'] }, { id: 'woz', l: 'Woz', c: ['#be185d', '#fb7185', '#a855f7'] }];
  var P = window.KovaxMarketPage = { sections: S, themes: THEMES };
  if (!document.getElementById('productGrid')) return;      // nan admin lan, nou bezwen sèlman lis ki anwo a
  var $ = function (q) { return document.querySelector(q); }, box = function (s) { return $(s.q || '#' + s.id); };
  var tnode = function (el) { return [].filter.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })[0]; };
  // **gra** ak [tèks](lyen) sèlman; pa gen HTML
  function rich(el, t) {
    el.textContent = ''; String(t).split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\n)/).forEach(function (x) {
      var m; if (!x) return; if (x === '\n') return el.appendChild(document.createElement('br'));
      if ((m = x.match(/^\*\*([^*]+)\*\*$/))) { var b = document.createElement('b'); b.textContent = m[1]; return el.appendChild(b); }
      if ((m = x.match(/^\[([^\]]+)\]\(((?:https:\/\/|mailto:|\/)[^)\s]+)\)$/))) { var a = document.createElement('a'); a.textContent = m[1]; a.href = m[2]; return el.appendChild(a); }
      el.appendChild(document.createTextNode(x)); });
  }
  function read(el) { return [].map.call(el.childNodes, function (n) { return n.nodeType === 3 ? n.textContent : n.nodeName === 'BR' ? '\n' : n.nodeName === 'B' ? '**' + n.textContent + '**' : n.nodeName === 'A' ? '[' + n.textContent + '](' + n.getAttribute('href') + ')' : n.textContent; }).join('').replace(/[ \t]+/g, ' ').trim(); }
  var each = function (fn) { S.forEach(function (s) { s.f.forEach(function (f) { var el = $(f.q); if (el) fn(f, el, s); }); }); };
  var D = P.defaults = { t: {}, faq: [], img: {} };
  each(function (f, el) { D.t[f.k] = f.m === 't' ? (tnode(el) || { textContent: '' }).textContent.trim() : read(el); });
  document.querySelectorAll('.km-faq details').forEach(function (d) { D.faq.push({ q: d.querySelector('summary').textContent, a: read(d.querySelector('p')) }); });
  D.order = S.filter(function (s) { return !s.fix; }).map(function (s) { return s.id; }); D.img.book = $('#market .bookStage img').getAttribute('src'); D.img.hero = '/k-etidyan.webp';
  var last = '';
  P.apply = function (c) {
    c = c || {}; var sig = JSON.stringify(c); if (sig === last) return; last = sig; var t = c.t || {}, off = c.hide || {}, im = c.img || {}, r = document.documentElement.style;
    each(function (f, el) { var v = t[f.k] || D.t[f.k]; if (f.m === 't') { var n = tnode(el); if (n && n.textContent.trim() !== v) n.textContent = n.textContent.replace(/\S[\s\S]*\S|\S/, function () { return v; }); } else if (read(el) !== v) rich(el, v); });
    var fq = $('.km-faq'), L = c.faq && c.faq.length ? c.faq : D.faq; fq.textContent = ''; L.forEach(function (x) { var d = document.createElement('details'), s = document.createElement('summary'), p = document.createElement('p'); s.textContent = x.q; rich(p, x.a); d.appendChild(s); d.appendChild(p); fq.appendChild(d); });
    S.forEach(function (s) { var b = box(s), h = !!off[s.id]; if (b) b.toggleAttribute('data-off', h); [s.nav && document.getElementById(s.nav), s.chip && $('.chip:nth-child(' + s.chip + ')')].forEach(function (e) { if (e) e.toggleAttribute('data-off', h); }); });
    var w = $('main > .wrap'), O = (c.order || []).filter(function (i) { return D.order.indexOf(i) >= 0; }); D.order.forEach(function (i) { if (O.indexOf(i) < 0) O.push(i); });
    if ([].filter.call(w.children, function (e) { return O.some(function (i) { return box(S.filter(function (s) { return s.id === i; })[0]) === e; }); }).map(function (e) { return e.id || 'avantaj'; }).join() !== O.join()) O.forEach(function (i) { w.appendChild(box(S.filter(function (s) { return s.id === i; })[0])); });
    var bk = $('#market .bookStage img'), st = $('#market .student'); if (bk.getAttribute('src') !== (im.book || D.img.book)) bk.src = im.book || D.img.book;
    st.style.backgroundImage = im.hero ? 'linear-gradient(180deg,transparent 55%,rgba(0,0,0,.45)),url("' + encodeURI(decodeURI(im.hero)) + '")' : ''; if (im.hero) { st.style.backgroundSize = 'cover'; st.style.backgroundPosition = 'center'; }
    var th = THEMES.filter(function (x) { return x.id && x.id === c.theme; })[0], C = th ? th.c : null; ['--blue', '--cyan', '--purple'].forEach(function (k, i) { C ? r.setProperty(k, C[i]) : r.removeProperty(k); }); C ? r.setProperty('--pink', C[2]) : r.removeProperty('--pink');
  };
  // Editè a: klike sou yon bagay nan aperçu a louvri chan ki pou li a
  P.edit = function (cb) {
    if (P._ed) { P._ed = cb; return; } P._ed = cb; var st = document.createElement('style'); st.textContent = '[data-off]:not(#_#_#_){display:none!important}.kme-h{outline:2px dashed #27c8ff!important;outline-offset:3px;cursor:pointer!important}#kvc,.kvc-b,.kx-b,.kvc-w{display:none!important}'; document.head.appendChild(st);
    var hit = function (e) { var p = e.target.closest('.product[data-id]'); if (p) return { el: p, id: p.dataset.id }; if (e.target.closest('.bundle-price-block,.bundle-btn')) return { el: e.target.closest('.bundle-price-block,.bundle-btn'), id: 'bundle' }; var b = null; each(function (f, el, s) { if (el.contains(e.target) && (!b || b.el.contains(el))) b = { el: el, k: f.k, s: s.id }; }); if (b) return b; var q = e.target.closest('.km-faq details'); if (q) return { el: q, s: 'kmHelp', n: [].indexOf.call(q.parentNode.children, q) }; if (e.target.closest('#market .visual')) return { el: $('#market .visual'), s: 'market', k: 'img' }; return null; }, on = null;
    document.addEventListener('mouseover', function (e) { if (on) on.classList.remove('kme-h'); var h = hit(e); on = h && h.el; if (on) on.classList.add('kme-h'); });
    document.addEventListener('click', function (e) { var a = e.target.closest('header,.chip,.acc-head,summary'), h = hit(e); if (!h && a && !e.target.closest('a[href]')) return; e.preventDefault(); e.stopPropagation(); if (h) P._ed(h); }, true);
  };
  P.goto = function (id) { var s = S.filter(function (x) { return x.id === id; })[0], b = s && box(s); if (b) b.scrollIntoView({ block: 'start' }); };
  P.preview = false; try { P.preview = window.parent !== window && !!window.parent.__kvxMk; } catch (e) {}
  try { if (!P.preview) P.apply(JSON.parse(localStorage.getItem('kx_mk') || '{}').page); } catch (e) {}
})();
