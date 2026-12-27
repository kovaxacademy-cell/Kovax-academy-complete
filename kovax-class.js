/* KOVAX CLASS: pri, orè ak dat sesyon an. Admin lan modifye yo nan "Kou ak Pri". */
(function () {
  'use strict';
  var DEF = { price_informatique: 200, fee_informatique: 8, price_anglais: 45, fee_anglais: 5, months_anglais: 16, session_date: '2027-01-15',
    sched_anglais: 'Lendi, mèkredi, vandredi: 10h AM - 12h PM | 2h PM - 4h PM | 4h PM - 6h PM | 8h PM - 10h PM\nMadi, jedi, vandredi: 10h AM - 12h PM | 2h PM - 4h PM | 4h PM - 6h PM | 8h PM - 10h PM\nSamdi: 8h AM - 12h PM | 1h PM - 5h PM\nDimanch: 8h AM - 12h PM | 1h PM - 5h PM' };
  var MO = ['janvye', 'fevriye', 'mas', 'avril', 'me', 'jen', 'jiyè', 'out', 'septanm', 'oktòb', 'novanm', 'desanm'], S = {};
  function get(k) { var v = S[k], d = DEF[k]; if (typeof d === 'number') { v = parseFloat(v); return isNaN(v) ? d : v; } return v ? String(v) : d; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function add(d, n) { var p = d.split('-').map(Number), last = new Date(Date.UTC(p[0], p[1] - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(p[0], p[1] - 1 + n, Math.min(p[2], last))).toISOString().slice(0, 10); }
  function today() { return new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10); }
  function nice(d, y) { var p = d.split('-').map(Number); return p[2] + ' ' + MO[p[1] - 1] + (y === false ? '' : ' ' + p[0]); }
  function slots() { return get('sched_anglais').split('\n').map(function (l) { var i = l.indexOf(':'); if (i < 1) return null; var d = l.slice(0, i).trim(); return { days: d, week: !/^(sam|dim)/i.test(d), times: l.slice(i + 1).split('|').map(function (x) { return x.trim(); }).filter(Boolean) }; }).filter(function (x) { return x && x.times.length; }); }
  var CSS = '.kcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;text-align:left;font-family:Outfit,system-ui,sans-serif}.kcs-g{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.045);border-radius:18px;padding:22px}.kcs-g h3{font-size:19px;font-weight:700;margin:0 0 14px;color:#fff}.kcs-r+.kcs-r{margin-top:18px}.kcs-r b{display:block;font-size:15px;font-weight:600;color:rgba(255,255,255,.86);margin-bottom:9px}.kcs-t{display:grid;grid-template-columns:1fr 1fr;gap:8px}.kcs-p .kcs-t{grid-template-columns:repeat(auto-fill,minmax(136px,1fr))}.kcs-t span{display:block;border-radius:10px;background:rgba(41,171,226,.13);color:#dff3fc;padding:10px 8px;font-size:15px;text-align:center;white-space:nowrap}' +
    '.kcs-t label{display:block;cursor:pointer;position:relative}.kcs-t input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}.kcs-t label span{border:2px solid transparent}.kcs-t label:hover span{background:rgba(41,171,226,.24)}.kcs-t input:checked+span{border-color:#29ABE2;background:rgba(41,171,226,.34);color:#fff;font-weight:600}.kcs-t input:focus-visible+span{outline:3px solid #29ABE2;outline-offset:2px}.kcs.kcs-p{grid-template-columns:1fr;gap:12px}.kcs-p .kcs-g{padding:18px}@media(max-width:420px){.kcs-g{padding:16px}.kcs-p .kcs-t{grid-template-columns:1fr 1fr}.kcs-t span{font-size:14px;padding:10px 4px}}';
  function css() { if (!document.getElementById('kcs-css')) { var s = document.createElement('style'); s.id = 'kcs-css'; s.textContent = CSS; document.head.appendChild(s); } }
  function sched(el, pick) {
    css(); var L = slots(), old = (el.querySelector('input:checked') || {}).value;
    el.innerHTML = '<div class="kcs' + (pick ? ' kcs-p' : '') + '">' + [[true, 'Orè semèn'], [false, 'Orè wikenn']].map(function (g) { var R = L.filter(function (x) { return x.week === g[0]; }); return !R.length ? '' : '<div class="kcs-g"><h3>' + g[1] + '</h3>' + R.map(function (r) { return '<div class="kcs-r"><b>' + esc(r.days) + '</b><div class="kcs-t">' + r.times.map(function (t) { var v = r.days + ', ' + t; return pick ? '<label><input type="radio" name="Ore" value="' + esc(v) + '"' + (v === old ? ' checked' : '') + '><span>' + esc(t) + '</span></label>' : '<span>' + esc(t) + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div>'; }).join('') + '</div>';
  }
  function draw() {
    document.querySelectorAll('[data-price]').forEach(function (e) { var v = get(e.getAttribute('data-price')); e.textContent = '$' + (v % 1 ? v.toFixed(2) : v); });
    document.querySelectorAll('[data-months]').forEach(function (e) { e.textContent = get('months_anglais'); });
    document.querySelectorAll('[data-session]').forEach(function (e) { var d = get('session_date'), t = nice(d, e.getAttribute('data-session') !== 'short'); e.textContent = e.hasAttribute('data-up') ? t.toUpperCase() : t; });
    document.querySelectorAll('[data-session-on]').forEach(function (e) { e.style.display = get('session_date') < today() ? 'none' : ''; });
    document.querySelectorAll('[data-sched]').forEach(function (e) { sched(e, e.getAttribute('data-sched') === 'pick'); });
  }
  window.KovaxClass = { get: get, defaults: DEF, slots: slots, nice: nice, addMonths: add, draw: draw,
    second: function () { var t = today(), s = get('session_date'); return add(s > t ? s : t, 1); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
  document.addEventListener('kovax:ready', function (e) { S = (e.detail || {}).settings || {}; draw(); document.dispatchEvent(new Event('kovax:class')); });
})();
