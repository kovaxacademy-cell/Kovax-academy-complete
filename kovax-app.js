/* Kovax app: enstalasyon sou Mac, Windows ak telefòn, epi meni anba a lè app la louvri sou telefòn. */
(function () {
  'use strict';
  if (window.KovaxApp) return;
  var ev = null, subs = [], U = navigator.userAgent, admin = /^\/admin|^\/market-admin/.test(location.pathname);
  var alone = function () { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; };
  var ios = /iPhone|iPad|iPod/.test(U) || (/Macintosh/.test(U) && navigator.maxTouchPoints > 1), android = /Android/.test(U), mac = !ios && /Macintosh/.test(U), safari = /Safari\//.test(U) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Android/.test(U), fx = /Firefox|FxiOS/.test(U);
  var plat = ios ? 'iphone' : android ? 'android' : mac ? (safari ? 'macs' : 'mac') : 'windows';
  var STEPS = {
    mac: ['Mac (Chrome)', ['Louvri sit la nan Google Chrome.', 'Nan bout dwat ba adrès la, peze ti ikòn ekran an. Ou ka peze 3 pwen yo tou, epi “Cast, Save, and Share”, epi “Install page as app”.', 'Peze “Install”. App la ale nan Applications ak Launchpad.']],
    macs: ['Mac (Safari)', ['Louvri sit la nan Safari.', 'Nan meni anlè a, peze “File”, epi “Add to Dock”.', 'Peze “Add”. App la parèt nan Dock la.']],
    windows: ['Windows (Chrome oswa Edge)', ['Louvri sit la nan Chrome oswa Edge.', 'Nan bout dwat ba adrès la, peze ti ikòn ekran an.', 'Peze “Install”. App la ale nan meni Start la.']],
    iphone: ['iPhone ak iPad', ['Louvri sit la nan Safari.', 'Peze bouton Pataje a (kare ak flèch anlè).', 'Desann, peze “Add to Home Screen”, epi “Add”.']],
    android: ['Android', ['Louvri sit la nan Chrome.', 'Peze 3 pwen ki anlè a dwat yo.', 'Peze “Add to Home screen” oswa “Install app”, epi “Install”.']]
  };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; tell(); });
  window.addEventListener('appinstalled', function () { ev = null; try { localStorage.setItem('kovax_app', '1'); } catch (x) {} tell(); });
  function tell() { subs.forEach(function (f) { f(!!ev); }); }
  async function prompt() { if (!ev) return false; var e = ev; ev = null; e.prompt(); var r = await e.userChoice; tell(); return r.outcome === 'accepted' ? 'yes' : 'no'; }
  function dlg() {
    var d = document.getElementById('kxd') || document.body.appendChild(document.createElement('dialog')), s = STEPS[plat], m = location.origin.replace(/^https?:\/\//, '') + (admin ? '/admin' : ''); d.id = 'kxd';
    d.innerHTML = '<img src="/' + (admin ? 'app-admin' : 'app') + '-512.png" alt=""><h2>Enstale ' + (admin ? 'Kovax Admin' : 'Kovax Academy') + '</h2><p>' + s[0] + '</p><ol>' + s[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="a">Adrès la: <b>' + m + '</b></p><button type="button">Mwen konprann</button>';
    d.querySelector('button').onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); }; d.showModal();
  }
  window.KovaxApp = { plat: plat, steps: STEPS, installed: alone, can: function () { return !!ev; }, on: function (f) { subs.push(f); f(!!ev); }, prompt: prompt, open: async function () { if (await prompt()) return; dlg(); } };

  function css() {
    var s = document.createElement('style'); s.textContent =
      '#kxd{border:0;border-radius:26px;padding:28px;width:min(460px,calc(100vw - 28px));box-sizing:border-box;background:#0b1130;color:#fff;font:17px/1.5 Outfit,system-ui,sans-serif;margin:auto}#kxd::backdrop{background:rgba(2,4,14,.78)}#kxd img{width:84px;height:84px;display:block}#kxd h2{font-size:25px;margin:16px 0 2px;color:#fff}#kxd p{margin:0;color:#a9d8f5}#kxd ol{padding-left:22px;margin:16px 0}#kxd li{margin-bottom:10px}#kxd .a{color:#c3cbe6;font-size:16px;margin-bottom:20px}#kxd button{min-height:50px;border:0;border-radius:14px;background:#2668ff;color:#fff;font:700 16px Outfit,system-ui,sans-serif;cursor:pointer;padding:0 22px}#kxd button{width:100%}' +
      '#kxh{position:relative;z-index:2;border-top:1px solid rgba(255,255,255,.1);background:#080d24;color:#fff;font:16px/1.5 Outfit,system-ui,sans-serif;padding:34px 24px;text-align:left}#kxh .w{max-width:1120px;margin:auto;display:flex;flex-wrap:wrap;gap:20px 32px;align-items:center}#kxh .t{flex:1 1 260px}#kxh h2{font-size:24px;line-height:1.2;margin:0 0 4px;color:#fff;font-weight:700;letter-spacing:-.01em}#kxh p{margin:0;color:rgba(255,255,255,.76);font-size:16px}#kxh .b{display:flex;flex-wrap:wrap;gap:10px}#kxh .b>*{min-height:48px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;padding:0 20px;border-radius:12px;border:1px solid rgba(255,255,255,.24);background:none;color:#fff;font:600 16px Outfit,system-ui,sans-serif;text-decoration:none;cursor:pointer}#kxh .b>button{background:#fff;color:#0b1130;border-color:#fff}#kxh .b>*:hover{border-color:#fff}#kxh .c{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding-top:18px;border-top:1px solid rgba(255,255,255,.1)}#kxh .c[hidden]{display:none}#kxh select{min-height:44px;max-width:250px;border-radius:10px;border:1px solid rgba(255,255,255,.24);background:#121a45;color:#fff;font:500 16px Outfit,system-ui,sans-serif;padding:0 10px;margin-left:6px}#kxh small{font-size:14px;color:rgba(255,255,255,.7)}#kxh :focus-visible{outline:3px solid #29abe2;outline-offset:2px}@media(max-width:560px){#kxh{padding:30px 20px}#kxh .b{width:100%}#kxh .b>*{flex:1 1 100%}#kxh .c label{width:100%}#kxh select{display:block;width:100%;max-width:none;margin:6px 0 0}}' +
      '#kxn{position:fixed;left:0;right:0;bottom:0;z-index:890;display:none;grid-template-columns:repeat(4,1fr);background:rgba(8,13,36,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-top:1px solid rgba(255,255,255,.12);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}#kxn a{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 2px;border-radius:14px;color:#aab4d6;text-decoration:none;font:600 13px Outfit,system-ui,sans-serif}#kxn a[aria-current]{color:#fff;background:rgba(38,104,255,.32)}#kxn svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
      '@media(max-width:820px){.kx-app #kxn{display:grid}.kx-app body{padding-bottom:calc(74px + env(safe-area-inset-bottom))!important}.kx-app .kx-b{bottom:calc(88px + env(safe-area-inset-bottom))!important}.kx-app .back-top{bottom:calc(92px + env(safe-area-inset-bottom))!important}.km-lock #kxn{display:none!important}}#kxd button:focus-visible,#kxn a:focus-visible{outline:3px solid #29abe2;outline-offset:2px}';
    document.head.appendChild(s);
  }
  function nav() {
    var p = location.pathname.replace(/\.html$/, ''); if (admin || /^\/(paiement|formulaire|merci)/.test(p)) return;
    var L = [['/', 'Akèy', 'M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10'], ['/enskripsyon', 'Kou', 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5'], ['/market', 'Market', 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14'], ['/setifika', 'Sètifika', 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.500 14 7 22l5-3 5 3-1.500-8']], n = document.createElement('nav');
    n.id = 'kxn'; n.setAttribute('aria-label', 'Meni app la'); n.innerHTML = L.map(function (x) { var on = x[0] === '/' ? p === '/' || p === '/index' : p === x[0] || (x[0] === '/enskripsyon' && p === '/enskri'); return '<a href="' + x[0] + '"' + (on ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + x[2].replace(/\.500/g, '.5') + '"/></svg>' + x[1] + '</a>'; }).join(''); document.body.appendChild(n);
  }
  // "Bezwen èd?" anba tout paj piblik yo
  var EN = document.documentElement.lang === 'en';
  function chat() { if (window.KovaxChatOpen) return window.KovaxChatOpen(); window.__kxOpen = 1; if (document.getElementById('kxcs')) return; var c = document.createElement('script'); c.id = 'kxcs'; c.src = '/kovax-chat.js'; document.head.appendChild(c); }
  function help() {
    var p = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/'; if (admin || window.top !== window || !/^\/(index|en|konfyans|temwayaj|enskri|enskripsyon|formulaire|paiement|market|kou|regleman|merci-peman|setifika|p\/.*)?$/.test(p) || document.getElementById('kxh')) return;
    var T = EN ? ['Need help?', 'We answer in English, Creole, French and Spanish.', 'Chat with the assistant', 'Email us', 'Common questions', '/en#faq', 'Prices in', 'You pay in US dollars. Other currencies are estimates.'] : ['Bezwen èd?', 'Nou reponn an kreyòl, anglè, franse ak panyòl.', 'Pale ak asistan an', 'Ekri nou', 'Kesyon moun poze', '/#faq', 'Wè pri yo an', 'Ou peye an dola ameriken. Lòt lajan yo se estimasyon.'];
    var h = document.createElement('section'); h.id = 'kxh'; h.setAttribute('aria-labelledby', 'kxht'); h.innerHTML = '<div class="w"><div class="t"><h2 id="kxht">' + T[0] + '</h2><p>' + T[1] + '</p></div><div class="b"><button type="button">' + T[2] + '</button><a href="mailto:kovaxacademy@gmail.com">' + T[3] + '</a>' + (/^\/(setifika|p\/)/.test(p) ? '' : '<a href="' + T[5] + '">' + T[4] + '</a>') + '</div><div class="c" hidden><label>' + T[6] + ' <select></select></label><small>' + T[7] + '</small></div></div>';
    var f = document.querySelector('body > footer'); f ? f.before(h) : document.body.appendChild(h); h.querySelector('button').onclick = chat;
    var c = h.querySelector('.c'), s = c.querySelector('select'), fill = function () { if (!window.KovaxFx || !document.querySelector('[data-usd],#fxLine')) return; var L = KovaxFx.list(); if (L.length < 3) return; var dn; try { dn = new Intl.DisplayNames([EN ? 'en' : 'fr'], { type: 'currency' }); } catch (e) {} if (s.options.length !== L.length) s.innerHTML = L.map(function (k) { var n = dn ? dn.of(k) : ''; return '<option value="' + k + '">' + k + (n && n !== k ? ' · ' + n : '') + '</option>'; }).join(''); s.value = KovaxFx.cur; c.hidden = false; };
    s.onchange = function () { KovaxFx.set(s.value); }; document.addEventListener('kovax:fx', fill); fill();
  }
  function go() {
    css(); if (alone()) { document.documentElement.classList.add('kx-app'); try { localStorage.setItem('kovax_app', '1'); } catch (x) {} nav(); }
    if (!admin && !document.querySelector('link[rel=manifest]')) { var l = document.createElement('link'); l.rel = 'manifest'; l.href = '/manifest.json'; document.head.appendChild(l); }
    var b = document.getElementById('apb'); if (b && !alone()) b.hidden = false; help();
    // Boul la parèt touswit lè yon moun peze yon lyen, jiskaske lòt paj la louvri
    if (!admin && window.top === window) {
      var ball = null, wait = null, off = function () { clearTimeout(wait); if (ball) ball.style.display = 'none'; };
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin || (a.pathname === location.pathname && a.search === location.search)) return;
        wait = setTimeout(function () { if (!ball) { ball = document.createElement('div'); ball.setAttribute('role', 'status'); ball.setAttribute('aria-label', 'Ap chaje'); ball.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(6,9,26,.72)'; ball.innerHTML = '<style>@keyframes kxBall{to{transform:rotate(360deg)}}</style><i style="width:58px;height:58px;box-sizing:border-box;border-radius:50%;border:4px solid rgba(255,255,255,.14);border-top-color:#29ABE2;animation:kxBall .8s linear infinite"></i>'; document.body.appendChild(ball); } ball.style.display = 'grid'; setTimeout(off, 8000); }, 120);
      });
      window.addEventListener('pageshow', off); window.addEventListener('pagehide', off);
    }
    // Pare pwochen paj la depi moun nan pral klike sou yon lyen
    if (!admin && window.top === window && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) { var sr = document.createElement('script'); sr.type = 'speculationrules'; sr.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/api/*' } }, { not: { href_matches: '/admin*' } }, { not: { href_matches: '/market-admin*' } }] }, eagerness: 'moderate' }] }); document.head.appendChild(sr); }
    if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('/sw.js').catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
