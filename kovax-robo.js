/* KOVAX ROBO: Kovi, ti robo ki pale ak moun an anglè oswa an kreyòl. Vwa a soti nan aparèy moun nan. */
(function () {
  'use strict';
  if (window.KovaxRobo) return;
  var CSS = '.rb{display:flex;flex-direction:column;align-items:center;gap:14px;color:#fff;font:400 17px/1.5 Outfit,system-ui,sans-serif;text-align:center}.rb *{box-sizing:border-box}.rb [hidden]{display:none!important}.rb .lg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.08);width:100%;max-width:320px}.rb .lg button{min-height:44px;border:0;border-radius:11px;background:none;color:#cfdaf6;font:500 16px Outfit,system-ui,sans-serif;cursor:pointer}.rb .lg [aria-pressed=true]{background:#fff;color:#0b1130}' +
    '.rb svg.ro{width:168px;height:168px;overflow:visible}.rb .ey{transform-box:fill-box;transform-origin:center;animation:rbB 4.6s infinite}.rb .mo{transform-box:fill-box;transform-origin:center;transition:transform .12s}.rb .hd{transform-origin:100px 120px;transition:transform .4s}.rb .wv{opacity:0;stroke:#29ABE2}@keyframes rbB{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}@keyframes rbT{0%,100%{transform:scaleY(.35)}30%{transform:scaleY(1.25)}60%{transform:scaleY(.6)}80%{transform:scaleY(1.05)}}@keyframes rbW{50%{opacity:1}}.rb[data-s=pale] .mo{animation:rbT .42s infinite}.rb[data-s=tande] .hd{transform:rotate(-5deg)}.rb[data-s=tande] .wv{animation:rbW 1.1s infinite}.rb[data-s=reflechi] .hd{transform:rotate(5deg)}.rb[data-s=reflechi] .an{animation:rbW .7s infinite}' +
    '.rb .sy{margin:0;min-height:52px;max-width:34em;font-size:18px;color:#fff;overflow-wrap:anywhere}.rb .sy small{display:block;margin-top:6px;font-size:16px;color:#b9c8ec}.rb .me{margin:0;font-size:16px;color:#9fd8f5;overflow-wrap:anywhere;max-width:34em}.rb .mc{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:58px;min-width:230px;padding:0 26px;border:0;border-radius:99px;background:#29ABE2;color:#06091a;font:600 18px Outfit,system-ui,sans-serif;cursor:pointer}.rb .mc svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.rb .mc:hover{background:#5cc3ee}.rb[data-s=tande] .mc{background:#ff6b6b;color:#1b0509}.rb .mc:disabled{opacity:.55;cursor:default}.rb button:focus-visible,.rb input:focus-visible{outline:3px solid #29ABE2;outline-offset:3px}' +
    '.rb form{display:flex;gap:8px;width:100%;max-width:440px}.rb input{flex:1;min-width:0;min-height:48px;padding:0 14px;border-radius:13px;border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.07);color:#fff;font:400 16px Outfit,system-ui,sans-serif}.rb input::placeholder{color:rgba(255,255,255,.62)}.rb form button{min-height:48px;padding:0 18px;border:1px solid rgba(255,255,255,.3);border-radius:13px;background:none;color:#fff;font:500 16px Outfit,system-ui,sans-serif;cursor:pointer}.rb .sy b{color:#7fd3ff;font-weight:600}.rb .id{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.rb .id button{min-height:44px;padding:0 15px;border:1px solid rgba(127,211,255,.45);border-radius:99px;background:none;color:#dcecff;font:500 15px Outfit,system-ui,sans-serif;cursor:pointer}.rb .no{margin:0;font-size:14px;color:#a9b7da}@media(prefers-reduced-motion:reduce){.rb *{animation:none!important;transition:none!important}}';
  var ROBO = '<svg class="ro" viewBox="0 0 200 200" role="img" aria-label="Kovi, robo Kovax la"><defs><linearGradient id="rbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c9dcfb"/></linearGradient></defs><path d="M58 198c2-28 18-42 42-42s40 14 42 42z" fill="url(#rbg)"/><path d="M82 172h36l-6 26H88z" fill="#1c49b8"/><g class="hd"><path class="an" d="M100 38V20" stroke="#c9dcfb" stroke-width="6" stroke-linecap="round"/><circle class="an" cx="100" cy="15" r="9" fill="#29ABE2"/><rect x="18" y="80" width="18" height="40" rx="9" fill="#29ABE2"/><rect x="164" y="80" width="18" height="40" rx="9" fill="#29ABE2"/><rect x="30" y="38" width="140" height="116" rx="44" fill="url(#rbg)"/><rect x="46" y="58" width="108" height="74" rx="30" fill="#0b1540"/><ellipse class="ey" cx="78" cy="88" rx="9" ry="12" fill="#7fe0ff"/><ellipse class="ey" cx="122" cy="88" rx="9" ry="12" fill="#7fe0ff"/><path class="mo" d="M82 107q18 17 36 0z" fill="#7fe0ff" stroke="#7fe0ff" stroke-width="4" stroke-linejoin="round"/></g><g class="wv" fill="none" stroke-width="5" stroke-linecap="round"><path d="M6 84c-7 10-7 22 0 32M194 84c7 10 7 22 0 32"/></g></svg>';
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var HI = { en: ['Hi! I am Kovi. Let’s practice English. What is your name?', 'Bonjou! Mwen se Kovi. Ann pratike anglè. Kijan ou rele?'], ht: ['Bonjou! Mwen se Kovi, robo Kovax Academy. Kisa ou ta renmen konnen?', ''] },
    HI2 = { en: ['Welcome back! What do you want to talk about?', 'Kontan wè ou ankò! Sou kisa ou vle pale?'], ht: ['Kontan wè ou ankò! Kisa ou ta renmen konnen?', ''] },
    ID = { en: [['Entèvyou travay', 'Let’s practice a job interview.'], ['Nan ayewopò', 'Let’s play a scene at the airport. You are the officer.'], ['Fè m yon egzamen', 'Give me a short English quiz, one question at a time.']], ht: [['Kijan yo di…', 'Aprann mwen 3 fraz anglè pou m itilize chak jou.'], ['Pri kou yo', 'Konbyen kou yo koute?'], ['Ki orè ki bon pou mwen?', 'Mwen travay lajounen. Ki orè anglè ki bon pou mwen?']] };
  var TX = { mic: 'Peze pou pale', stop: 'Mwen fini pale', wait: 'Kovi ap reflechi…', talk: 'Kanpe', no: 'Mikwo a pa louvri. Pèmèt mikwo a nan navigatè ou, oswa ekri mesaj ou anba a.', nada: 'Mwen pa t tande ou byen. Eseye ankò, pi pre telefòn nan.', err: 'Koneksyon an pa mache. Eseye ankò.' };

  /* ── Vwa kreyòl: pa gen vwa kreyòl nan telefòn yo, donk nou ekri son yo pou yon vwa franse li yo byen ── */
  var WD = { mwen: 'mouin', m: 'me', w: 'ou', l: 'le', n: 'ne', k: 'que', t: 'te', y: 'i', ou: 'ou', yo: 'yo', gen: 'guin', genyen: 'guin-yin', 'anglè': 'anglè', kovax: 'covaxe', academy: 'acadèmi', kovi: 'covi', zelle: 'zèle', paypal: 'pépal', zoom: 'zoume', google: 'gougueul', whatsapp: 'ouatsap', am: 'di matin', pm: 'dans l’après-midi', email: 'imèl', pdf: 'pé dé èf' };
  function mot(w) {
    if (WD[w]) return WD[w];
    var o = '', i = 0, V = 'aeiouàèéò', isV = function (c) { return c && V.indexOf(c) >= 0; }, n = w.length;
    while (i < n) {
      var c = w[i], d = w[i + 1] || '', e = w[i + 2] || '', p = w[i - 1] || '', last = i === n - 1;
      if (c === 'o' && d === 'u') { if (e === 'n' && !isV(w[i + 3])) { o += 'oune'; i += 3; } else { o += 'ou'; i += 2; } continue; }
      if ((c === 'a' || c === 'o' || c === 'e') && d === 'n' && !isV(e)) { o += (c === 'e' ? 'in' : c + 'n'); i += 2; if (w[i] === 'n') { o += i === n - 1 ? 'ne' : 'n'; i++; } continue; }
      if (c === 'a' && d === 'y' && !isV(e)) { o += 'aille'; i += 2; continue; }
      if ((c === 'e' || c === 'è') && d === 'y' && !isV(e)) { o += 'eille'; i += 2; continue; }
      if (c === 'c' && d === 'h') { o += i + 2 === n ? 'che' : 'ch'; i += 2; continue; }
      if (c === 'e') o += 'é'; else if (c === 'ò') o += 'o'; else if (c === 'à') o += 'a';
      else if (c === 'w') o += isV(d) ? 'ou' : 'ou';
      else if (c === 'k') o += last ? 'que' : /[eièéy]/.test(d) ? 'qu' : 'c';
      else if (c === 'g') o += last ? 'gue' : /[eièéy]/.test(d) ? 'gu' : 'g';
      else if (c === 's') o += last ? 'sse' : isV(p) && isV(d) ? 'ss' : 's';
      else if (last && /[bdfjlmnprtvz]/.test(c)) o += (isV(p) && /[lmnt]/.test(c) ? c + c : c) + 'e';
      else o += c;
      i++;
    }
    return o;
  }
  function fr(t) {
    return String(t).normalize('NFC').toLowerCase().replace(/[*_#`]/g, '').replace(/https?:\/\/\S+|www\.\S+/g, 'sit la').replace(/\$\s?(\d+)(?:\.00)?/g, '$1 dola').replace(/(\d+)\s*h\b(\d*)/g, '$1 è $2').replace(/%/g, ' pou san').replace(/[a-zàâèéêòôç]+/g, mot).replace(/(\d+) dola/g, '$1 dola');
  }
  var synth = window.speechSynthesis, VO = [];
  function voices() { try { VO = synth.getVoices() || []; } catch (e) {} } if (synth) { voices(); if (synth.addEventListener) synth.addEventListener('voiceschanged', voices); }
  function pick(re, want) { var L = VO.filter(function (v) { return re.test(v.lang.replace('_', '-')); }), s = function (v) { var n = v.name; return (/natural|premium|enhanced|neural|google/i.test(n) ? 4 : 0) + (want.test(n) ? 3 : 0) + (/compact|eloquence|novelty|albert|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|whisper|jester|organ|superstar|wobble|fred|ralph|junior|kathy|eddy|flo|grandm|grandp|reed|rocko|sandy|shelley/i.test(n) ? -6 : 0) + (/US|FR/.test(v.lang) ? 1 : 0); }; return L.sort(function (a, b) { return s(b) - s(a); })[0] || null; }
  // Yon repons ka gen anglè ak kreyòl: chak moso jwenn vwa pa l
  function speakAll(L, done) { var i = 0, stop = null, off = false; (function nx() { if (off) return; if (i >= L.length) { off = true; return done(); } var x = L[i++]; stop = speak(x.t, x.l, nx); })(); return function () { if (off) return; off = true; if (stop) stop(); done(); }; }
  function speak(text, lang, done) {
    if (!synth || !text) return setTimeout(done, 300); try { synth.cancel(); } catch (e) {} if (!VO.length) voices();
    var ht = lang === 'ht', nat = ht ? VO.filter(function (v) { return /^ht/i.test(v.lang); })[0] : null, t = ht && !nat ? fr(text) : text.replace(/[*_#`]/g, ''), P = t.match(/[^.!?\n]+[.!?]*/g) || [t], v = nat || (ht ? pick(/^fr/i, /amelie|amélie|audrey|thomas|denise|hortense/i) : pick(/^en/i, /samantha|ava|allison|aria|jenny|zira/i)), i = 0, over = false, to, end = function () { if (over) return; over = true; clearTimeout(to); done(); };
    (function nx() { if (over) return; if (i >= P.length) return end(); var s = P[i++].trim(); if (!s) return nx(); var u = new SpeechSynthesisUtterance(s); u.lang = nat ? nat.lang : ht ? 'fr-FR' : 'en-US'; if (v) u.voice = v; u.rate = ht ? .94 : .9; u.pitch = 1.08; clearTimeout(to); to = setTimeout(end, 4000 + s.length * 130); u.onend = nx; u.onerror = end; window.__kvu = u; synth.speak(u); })();
    return end;
  }

  function mount(host, opt) {
    opt = opt || {}; if (!document.getElementById('rb-css')) { var c = document.createElement('style'); c.id = 'rb-css'; c.textContent = CSS; document.head.appendChild(c); }
    var lang = opt.lang === 'ht' ? 'ht' : 'en', H = [], st = '', rec = null, stopTalk = null, dead = false, first = true, runs = 0;
    var r = document.createElement('div'); r.className = 'rb'; r.innerHTML = '<div class="lg" role="group" aria-label="Lang"><button type="button" data-l="en">Pratike anglè</button><button type="button" data-l="ht">Pale kreyòl</button></div>' + ROBO + '<p class="me" hidden></p><p class="sy" role="status" aria-live="polite"></p><button type="button" class="mc"></button><div class="id" hidden></div><form hidden><input maxlength="400" aria-label="Mesaj ou" placeholder="Ekri mesaj ou"><button>Voye</button></form><p class="no">Kovi se yon AI, li ka fè erè. Vwa ou pa sove.</p>';
    host.appendChild(r); var q = function (s) { return r.querySelector(s); }, B = q('.mc'), S = q('.sy'), ME = q('.me'), FO = q('form'), ID_ = q('.id');
    ID_.onclick = function (e) { var x = e.target.closest('[data-i]'); if (!x || st === 'reflechi') return; unlock(); var m = ID[lang][x.dataset.i][1]; hush(); first = false; ME.textContent = 'Ou di: ' + m; ME.hidden = false; answer({ say: m, _v: 1 }); };
    function unlock() { if (synth && !window.__kvUnlock) { window.__kvUnlock = 1; try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) {} } }   // iPhone: premye son an dwe soti nan yon klik
    function set(x) { st = x; r.dataset.s = x; B.disabled = x === 'reflechi'; B.innerHTML = x === 'tande' ? STOP + TX.stop : x === 'reflechi' ? TX.wait : x === 'pale' ? STOP + TX.talk : MIC + TX.mic; }
    function say(a, b) { S.textContent = a; if (b) { var k = document.createElement('small'); k.textContent = b; S.appendChild(k); } }
    function keep() { try { sessionStorage.setItem('kx_kovi_' + lang, JSON.stringify(H.slice(-20))); } catch (e) {} }
    function ideas(on) { ID_.hidden = !on; if (on) { ID_.innerHTML = ID[lang].map(function (x, i) { return '<button type="button" data-i="' + i + '">' + esc(x[0]) + '</button>'; }).join(''); } }
    function hi() { return (H.length ? HI2 : HI)[lang]; }
    function choose(l) { lang = l; try { H = JSON.parse(sessionStorage.getItem('kx_kovi_' + l)) || []; } catch (e) { H = []; } hush(); r.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === l); }); ME.hidden = true; first = true; say(hi()[0], hi()[1]); ideas(true); set('pare'); }
    function hush() { if (stopTalk) { var f = stopTalk; stopTalk = null; try { synth.cancel(); } catch (e) {} f(); } if (rec) rec.kill(); }
    function talk(text, again) { set('pale'); stopTalk = speakAll(typeof text === 'string' ? [{ l: lang, t: text }] : text, function () { stopTalk = null; if (dead || st !== 'pale') return; set('pare'); if (again && document.visibilityState === 'visible') listen(true); }); }
    function answer(b) {
      set('reflechi'); ideas(false); b.robo = lang; b.history = H.slice(-20); var me = ++runs;
      fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(function (x) { return x.json(); }).then(function (j) {
        if (dead || me !== runs) return; if (!j.text) { say(j.error || TX.err); return set('pare'); }
        if (j.heard) { ME.textContent = 'Ou di: ' + j.heard; ME.hidden = false; H.push({ role: 'user', content: j.heard }); }
        if (j.quiet) { say(TX.nada); return set('pare'); }
        H.push({ role: 'assistant', content: j.raw || j.text }); keep(); say(j.text, j.note); if (lang === 'ht' && j.parts && j.parts.length > 1) { S.innerHTML = j.parts.map(function (x) { return x.l === 'en' ? '<b lang="en">' + esc(x.t) + '</b>' : esc(x.t); }).join(' ').replace(/ ([.,!?])/g, '$1'); } talk(j.parts && j.parts.length ? j.parts : j.text, !!(b.audio || b._v));
      }).catch(function () { if (!dead && me === runs) { say(TX.err); set('pare'); } });
    }
    function listen(auto) {
      if (!navigator.mediaDevices || !window.MediaRecorder) return typed();
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (sm) {
        var off = function () { sm.getTracks().forEach(function (t) { t.stop(); }); }; if (dead || (auto && st !== 'pare')) return off();
        var ty = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0], m = new MediaRecorder(sm, ty ? { mimeType: ty, audioBitsPerSecond: 32000 } : {}), D = [], killed = false, t0 = Date.now(), spoke = 0, quiet = 0, ax = null, iv, fl = .012;
        try { ax = new (window.AudioContext || window.webkitAudioContext)(); if (ax.state === 'suspended') ax.resume(); var an = ax.createAnalyser(); an.fftSize = 1024; ax.createMediaStreamSource(sm).connect(an); var buf = new Uint8Array(1024); } catch (e) { ax = null; }
        // Kanpe pou kont li lè moun nan fini pale (1,4 segond silans), oswa apre 25 segond
        iv = setInterval(function () { var n = Date.now(), v = 0; if (ax) { an.getByteTimeDomainData(buf); for (var i = 0; i < buf.length; i++) { var x = (buf[i] - 128) / 128; v += x * x; } v = Math.sqrt(v / buf.length); if (n - t0 < 350) fl = Math.max(fl, Math.min(.05, v * 1.8)); else if (v > fl) { spoke += 100; quiet = 0; } else quiet += 100; } if (n - t0 > 25000 || (spoke > 250 && quiet > 1400) || (ax && !spoke && n - t0 > 8000)) fin(); }, 100);
        var ended = false, end = function () { if (ended) return; ended = true; clearInterval(iv); off(); if (ax) try { ax.close(); } catch (e) {} if (rec && rec.id === t0) rec = null; }, fin = function () { if (m.state !== 'inactive') m.stop(); };
        rec = { id: t0, fin: fin, kill: function () { killed = true; fin(); end(); } };
        m.ondataavailable = function (e) { if (e.data.size) D.push(e.data); };
        m.onstop = function () { end(); if (killed || dead) return; if (ax && !spoke && Date.now() - t0 >= 7900) { set('pare'); return; } var b = new Blob(D, { type: ty || 'audio/webm' }), fr = new FileReader(); if (b.size < 800) { say(TX.nada); return set('pare'); } fr.onload = function () { answer({ audio: String(fr.result).split(',')[1] }); }; fr.readAsDataURL(b); };
        m.start(); set('tande');
      }).catch(function () { if (!auto) { say(TX.no); typed(); } });
    }
    function typed() { FO.hidden = false; if (st !== 'pare') set('pare'); }
    B.onclick = function () {
      unlock();
      if (st === 'tande') return rec && rec.fin(); if (st === 'pale') return hush(), set('pare');
      if (first) { first = false; if (!opt.quiet) return talk(hi()[0], true); } listen();
    };
    FO.onsubmit = function (e) { e.preventDefault(); unlock(); var i = q('input'), v = i.value.trim(); if (!v || st === 'reflechi') return; i.value = ''; hush(); first = false; ME.textContent = 'Ou ekri: ' + v; ME.hidden = false; answer({ say: v }); };
    r.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { runs++; choose(b.dataset.l); }; });
    if (opt.typed) FO.hidden = false; choose(lang);
    return { stop: function () { runs++; hush(); if (st !== 'pare') set('pare'); }, destroy: function () { dead = true; hush(); r.remove(); } };
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && synth) try { synth.cancel(); } catch (e) {} });
  window.KovaxRobo = { mount: mount, fr: fr };
})();
