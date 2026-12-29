/* KOVAX SON v7: ti son teknoloji, fèt pa navigatè a menm (pa gen fichye pou chaje).
   Yon son sèlman lè moun nan peze yon bagay. Admin lan ka koupe yo, chanje volim, oswa mete pwòp fichye l. */
(function () {
  'use strict';
  if (window.KovaxSound) return;
  var A = null, OUT = null, isOn = true, vol = .5, last = 0, noop = function () {};
  function ac() { if (!A) try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return A; }
  // Yon ti eko kout bay son yo yon espas "teknoloji"; yon limitè anpeche yo vin fò
  function out(c) {
    if (OUT && OUT.c === c) return OUT.n; var n = c.createGain(), lim = c.createDynamicsCompressor(), dl = c.createDelay(.3), fb = c.createGain(), wet = c.createGain(), lp = c.createBiquadFilter();
    lim.threshold.value = -10; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12; dl.delayTime.value = .085; fb.gain.value = .22; wet.gain.value = .2; lp.type = 'lowpass'; lp.frequency.value = 3800;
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
  var S = {
    hover: noop, cardHover: noop, inputFocus: noop, keystroke: noop, welcome: noop, welcomeChoice: noop, welcomeForm: noop, welcomePayment: noop, shopBell: noop,
    btnPrimary: function () { k(.5, 3400); n(520, 1040, .11, .2, 0, 'triangle'); n(1560, 1560, .16, .09, .055); },
    btnSecondary: function () { k(.42, 2600); n(1250, 820, .055, .13); },
    cardSelect: function () { k(.45, 2200); n(660, 660, .08, .15, 0, 'triangle'); k(.3, 4200, .07); n(990, 990, .14, .13, .07); },
    step: function () { k(.35, 3000); n(740, 1110, .09, .13); },
    fieldOK: function () { n(880, 880, .06, .08); n(1320, 1320, .1, .07, .05); },
    error: function () { n(300, 230, .12, .16, 0, 'square'); n(230, 180, .16, .14, .13, 'square'); },
    woosh: function () { k(.4, 1400, 0, .16); n(300, 900, .16, .07); },
    faqOpen: function () { k(.3, 3000); n(600, 950, .1, .2); }, faqClose: function () { k(.3, 2400); n(900, 560, .1, .18); },
    menuOpen: function () { k(.35, 1800, 0, .07); n(420, 1050, .13, .13, 0, 'triangle'); }, menuClose: function () { k(.3, 1600, 0, .06); n(1000, 420, .12, .11, 0, 'triangle'); },
    backTop: function () { n(480, 1440, .2, .12); k(.25, 3600, .14); },
    copy: function () { k(.4, 4000); n(1480, 1480, .07, .11, .03); }, toggleOn: function () { k(.45, 2800); n(700, 1050, .08, .14); }, toggleOff: function () { k(.4, 2200); n(900, 600, .08, .12); },
    chatOpen: function () { n(660, 660, .09, .13); n(990, 990, .09, .12, .07); n(1320, 1320, .18, .11, .14); }, chatClose: function () { n(990, 990, .07, .1); n(660, 660, .12, .1, .06); },
    msgSend: function () { k(.3, 3800); n(700, 1500, .1, .12); }, msgRecv: function () { n(1180, 1180, .08, .1); n(880, 880, .14, .1, .08); },
    addCart: function () { k(.45, 2600); n(988, 988, .07, .15, 0, 'triangle'); n(1319, 1319, .24, .15, .07, 'triangle'); },
    notify: function () { n(1047, 1047, .1, .11); n(1397, 1397, .2, .1, .1); }, payment: noop,
    success: function () { [523, 659, 784, 1047].forEach(function (f, i) { n(f, f, .22, .1, i * .085, 'triangle'); }); n(2093, 2093, .5, .05, .34); },
    triumph: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { n(f, f, .26, .1, i * .095, 'triangle'); }); n(1568, 1568, .6, .08, .48); n(2093, 2093, .7, .05, .52); }
  };
  // Volim, son pa ou, ak on/off soti nan admin lan (sound_on, sound_vol, snd_<non>)
  Object.keys(S).forEach(function (name) {
    var f = S[name]; S[name] = function () {
      var s = window.KOVAX_SETTINGS || {}, v = s.sound_vol == null || s.sound_vol === '' ? 50 : Math.max(0, Math.min(100, +s.sound_vol || 0)); if (!isOn || !v || s.sound_on === false || s.sound_on === 'false') return; var u = s['snd_' + name];
      if (f === noop && !u) return; if (Date.now() - last < 70) return; last = Date.now(); vol = v / 100 * 2.8;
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
