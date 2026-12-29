/* KOVAX SON v8: ti kou dous tankou yon vibrasyon, fèt pa navigatè a menm (pa gen fichye pou chaje).
   Yon son sèlman lè moun nan peze yon bagay. Admin lan ka koupe yo, chanje volim, oswa mete pwòp fichye l. */
(function () {
  'use strict';
  if (window.KovaxSound) return;
  var A = null, OUT = null, isOn = true, vol = .5, last = 0, noop = function () {};
  function ac() { if (!A) try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return A; }
  // Yon ti eko kout bay son yo yon espas "teknoloji"; yon limitè anpeche yo vin fò
  function out(c) {
    if (OUT && OUT.c === c) return OUT.n; var n = c.createGain(), lim = c.createDynamicsCompressor(), dl = c.createDelay(.3), fb = c.createGain(), wet = c.createGain(), lp = c.createBiquadFilter();
    lim.threshold.value = -10; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12; dl.delayTime.value = .06; fb.gain.value = 0; wet.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 3800;
    n.connect(lim); n.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(lim); lim.connect(c.destination); OUT = { c: c, n: n }; return n;
  }
  // Yon nòt: soti nan f0 rive nan f1, pandan d segond
  function n(f0, f1, d, v, at, type) {
    var c = ac(); if (!c) return; var t = c.currentTime + .005 + (at || 0), o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d * .8); l.type = 'lowpass'; l.frequency.value = type && type !== 'sine' ? 3200 : 9000;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * vol), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(l); l.connect(g); g.connect(out(c)); o.start(t); o.stop(t + d + .02);
  }
  // Yon ti "tik" sèk, tankou yon bouton aparèy
  function k(v, f, at, d) {
    var c = ac(); if (!c) return; d = d || .018; var t = c.currentTime + .005 + (at || 0), L = Math.max(8, Math.floor(c.sampleRate * d)), b = c.createBuffer(1, L, c.sampleRate), x = b.getChannelData(0); for (var i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3);
    var s = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; p.type = 'bandpass'; p.frequency.value = f || 3000; p.Q.value = 1.1; g.gain.value = v * vol; s.connect(p); p.connect(g); g.connect(out(c)); s.start(t);
  }
  // Ti kou dous, tankou yon vibrasyon: nòt ba, kout, preske san bri
  function b(v, at, f) { n(f || 230, (f || 230) * .55, .034, v, at); k(v * .16, 1500, at, .008); }
  // Vrè vibrasyon lè telefòn nan pèmèt li (Android; iPhone ki gen bouton "switch")
  var IOS = /iP(hone|od)/.test(navigator.userAgent);
  function buzz(p) {
    try { if (navigator.vibrate) return void navigator.vibrate(p); } catch (e) {}
    if (!IOS) return; var N = Array.isArray(p) ? Math.ceil(p.length / 2) : 1;
    for (var i = 0; i < N; i++) setTimeout(function () { try { var l = document.createElement('label'), x = document.createElement('input'); x.type = 'checkbox'; x.setAttribute('switch', ''); l.style.display = 'none'; l.appendChild(x); document.head.appendChild(l); l.click(); l.remove(); } catch (e) {} }, i * 90);
  }
  function tap(v, f, p) { return function () { b(v, 0, f); buzz(p || 8); }; }
  function two(v, f1, f2, gap, p) { return function () { b(v, 0, f1); b(v * .85, gap, f2); buzz(p || [7, 40, 7]); }; }
  var S = {
    hover: noop, cardHover: noop, inputFocus: noop, keystroke: noop, welcome: noop, welcomeChoice: noop, welcomeForm: noop, welcomePayment: noop, shopBell: noop, payment: noop,
    btnPrimary: tap(.2, 240, 12), btnSecondary: tap(.12, 260, 6), cardSelect: two(.075, 220, 290, .055, 14), step: tap(.12, 280, 6), fieldOK: tap(.1, 320, 6), error: two(.085, 170, 150, .1, [18, 60, 18]), woosh: tap(.1, 200, 6),
    faqOpen: tap(.13, 270, 7), faqClose: tap(.11, 210, 6), menuOpen: tap(.14, 260, 8), menuClose: tap(.11, 200, 6), backTop: tap(.13, 280, 8), copy: two(.06, 300, 300, .06), toggleOn: tap(.14, 300, 8), toggleOff: tap(.12, 210, 7),
    chatOpen: tap(.14, 270, 8), chatClose: tap(.11, 200, 6), msgSend: tap(.13, 300, 7), msgRecv: two(.05, 260, 320, .07), addCart: two(.075, 240, 320, .06, 14), notify: two(.06, 280, 340, .08),
    success: function () { b(.07, 0, 230); b(.065, .09, 290); b(.06, .18, 360); n(523, 523, .32, .012, .2); buzz([12, 60, 12, 60, 20]); },
    triumph: function () { b(.07, 0, 230); b(.065, .1, 290); b(.06, .2, 360); n(523, 523, .4, .013, .22); n(784, 784, .5, .009, .34); }
  };
  // Volim, son pa ou, ak on/off soti nan admin lan (sound_on, sound_vol, snd_<non>)
  Object.keys(S).forEach(function (name) {
    var f = S[name]; S[name] = function () {
      var s = window.KOVAX_SETTINGS || {}, v = s.sound_vol == null || s.sound_vol === '' ? 50 : Math.max(0, Math.min(100, +s.sound_vol || 0)); if (!isOn || !v || s.sound_on === false || s.sound_on === 'false') return; var u = s['snd_' + name];
      if (f === noop && !u) return; if (Date.now() - last < 70) return; last = Date.now(); vol = v / 100 * 1.1;
      if (u) { try { var a = new Audio(u); a.volume = Math.min(1, v / 100); a.play().catch(noop); } catch (e) {} return; }
      var c = ac(); if (!c) return; if (c.state === 'running') f(); else c.resume().then(f).catch(noop);
    };
  });
  var api = window.KovaxSound = { play: S, enabled: function () { return isOn; }, on: function () { isOn = true; }, off: function () { isOn = false; clearTimeout(api._t); api._t = setTimeout(function () { isOn = true; }, 8500); }, _ctx: function (c) { A = c; OUT = null; } };
  if (window.KOVAX_SOUND_MANUAL) return;      // admin lan sèlman koute yo

  // Ki son pou ki bagay. Premye ki matche a jwe.
  var MAP = [
    ['[data-add-to-cart],.km-cart', 'addCart'], ['.km-rm', 'toggleOff'], ['.kx-b', 'chatOpen'], ['.kx .x', 'chatClose'], ['.kx-q button', 'msgSend'],
    ['.faq-q', function (e) { return e.parentElement.classList.contains('open') ? 'faqClose' : 'faqOpen'; }], ['summary', function (e) { return e.parentElement.open ? 'faqClose' : 'faqOpen'; }],
    ['#hamburger,.hamburger,.navToggle', function (e) { return e.classList.contains('open') || document.querySelector('.mobile-menu.open') ? 'menuClose' : 'menuOpen'; }], ['.cartBtn', 'menuOpen'], ['.close,.shade,.nav-mobile-overlay', 'menuClose'],
    ['#backTop,.back-top,[class*=backTop]', 'backTop'], ['[data-copy],.kz-to button', 'copy'], ['input[type=checkbox]', function (e) { return e.checked ? 'toggleOff' : 'toggleOn'; }], ['.kp-m,.kp12 .tm label,.sr label,input[type=radio],label input', 'cardSelect'],
    ['[data-buy],.kp-go,.btn-main,.btn-glow,.btn-pri,.btn-pri-m,.btn-liv,.nav-btn,.nav-cta,.bt,.add,.primary,.btn-ghost,.submit-btn,[type=submit]', 'btnPrimary'],
    ['.chip,.nav-links a,.mobile-menu a,.nav a', 'step'], ['.pri-card,.choice-card,.product,.liv-card', 'cardSelect'], ['a,button,[role=button]', 'btnSecondary']
  ];
  function hit(t) { if (!t || !t.closest) return; for (var i = 0; i < MAP.length; i++) { var e = t.closest(MAP[i][0]); if (e) { if (e.disabled) return; var s = MAP[i][1]; return S[typeof s === 'function' ? s(e) : s](); } } }
  // "pointerup" vini jis anvan klik la: son an kòmanse anvan nouvo paj la louvri. Si moun nan ap desann paj la, li pa jwe.
  var sx = 0, sy = 0; document.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; }, { passive: true, capture: true });
  document.addEventListener('pointerup', function (e) { if (e.button || Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 14) return; hit(e.target); }, { passive: true, capture: true });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && e.target.closest && e.target.closest('a,button,summary,[role=button]')) hit(e.target); }, true);
  document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('select')) S.step(); }, true);
  var bad = 0; document.addEventListener('invalid', function () { if (Date.now() - bad > 600) { bad = Date.now(); last = 0; S.error(); } }, true);
  // Pèman pase, oswa erè nan pèman an
  if (window.MutationObserver) document.addEventListener('DOMContentLoaded', watch), document.readyState !== 'loading' && watch();
  function watch() { if (watch.on) return; watch.on = 1; new MutationObserver(function (L) { L.forEach(function (m) { m.addedNodes.forEach(function (x) { if (x.nodeType === 1 && x.matches && x.matches('.kz-ok')) { last = 0; S.success(); } else if (x.nodeType === 1 && x.matches && x.matches('.kx-t.a') && document.querySelector('.kx.on') && document.querySelectorAll('.kx-t.u').length) S.msgRecv(); }); }); }).observe(document.body, { childList: true, subtree: true }); if (/^\/merci/.test(location.pathname)) setTimeout(S.triumph, 500); }
})();
