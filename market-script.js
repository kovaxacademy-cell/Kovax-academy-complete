// ⚠ SEKIRITE: PAYPAL_CLIENT_ID vizib nan kòd piblik la.
// Pou pwodwi reyèl, voye l via backend/env variable — pa hardcode l isit.
const PAYPAL_CLIENT_ID="AYHMI8sH7vnVlOa8WDRSyH85V31GK_z7x8_NjjW7Dt2umkAgu2MSSGgLap1KEVcdil3-roUfIqVhctrZ";
let products=[
{id:'info',type:'book',title:'Enfòmatik',cat:'LIV PDF',price:2,img:'assets/book-real-informatique.jpg',desc:'Liv konplè ki kouvri baz enfòmatik, rezo sekirite, ak konsèp AI. Referans esansyèl pou tout etidyan.',meta:['PDF','Enfòmatik','Telechaje'],Telechaje:'Telechaje/informatique-kovax-academy.pdf',badge:'Teknoloji',people:false},
{id:'english',type:'book',title:'Anglè Jeneral',cat:'LIV PDF',price:2,img:'assets/book-real-english.jpg',desc:'Anglè, Pratik pale & odyo vizyèl.',meta:['Pale','Ekri','Konprann'],Telechaje:'Telechaje/english-comic-book-kovax.pdf',badge:'Konpetans',people:false},
{id:'ai-video',type:'video',title:'Videyo AI Viral',cat:'FÒMASYON VIDEYO',price:25,img:'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAwIDgwMCI+CjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZyIgeDE9IjAiIHgyPSIxIiB5MT0iMCIgeTI9IjEiPjxzdG9wIHN0b3AtY29sb3I9IiMxZDRlZDgiLz48c3RvcCBvZmZzZXQ9Ii41NSIgc3RvcC1jb2xvcj0iIzA2YjZkNCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiNWNmNiIvPjwvbGluZWFyR3JhZGllbnQ+PGZpbHRlciBpZD0iYmx1ciI+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iNDUiLz48L2ZpbHRlcj48L2RlZnM+CjxyZWN0IHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjgwMCIgZmlsbD0iIzAzMDcxMiIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjE0MCIgcj0iMjQwIiBmaWxsPSIjMDZiNmQ0IiBvcGFjaXR5PSIuMzUiIGZpbHRlcj0idXJsKCNibHVyKSIvPjxjaXJjbGUgY3g9Ijk4MCIgY3k9IjYyMCIgcj0iMjgwIiBmaWxsPSIjOGI1Y2Y2IiBvcGFjaXR5PSIuMjgiIGZpbHRlcj0idXJsKCNibHVyKSIvPgo8ZyBvcGFjaXR5PSIuMTUiIHN0cm9rZT0iI2ZmZiI+PHBhdGggZD0iTTAgMTEwSDEyMDBNMCAyMjBIMTIwME0wIDMzMEgxMjAwTTAgNDQwSDEyMDBNMCA1NTBIMTIwME0wIDY2MEgxMjAwTTEyMCAwVjgwME0yNDAgMFY4MDBNMzYwIDBWODAwTTQ4MCAwVjgwME02MDAgMFY4MDBNNzIwIDBWODAwTTg0MCAwVjgwME05NjAgMFY4MDBNMTA4MCAwVjgwMCIvPjwvZz4KPHJlY3QgeD0iOTUiIHk9Ijk1IiB3aWR0aD0iMTAxMCIgaGVpZ2h0PSI2MTAiIHJ4PSI1OCIgZmlsbD0idXJsKCNnKSIgb3BhY2l0eT0iLjE4IiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsLjM1KSIvPgo8Y2lyY2xlIGN4PSIyNzUiIGN5PSIzMjUiIHI9IjExMCIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwuMTgpIi8+PHRleHQgeD0iMjc1IiB5PSIzNjUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtc2l6ZT0iMTE1Ij7wn46sPC90ZXh0Pgo8cmVjdCB4PSI0NzAiIHk9IjIyNSIgd2lkdGg9IjQ4MCIgaGVpZ2h0PSI0MiIgcng9IjIxIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LC43MikiLz48cmVjdCB4PSI0NzAiIHk9IjMxMCIgd2lkdGg9IjM3MCIgaGVpZ2h0PSIzMCIgcng9IjE1IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LC40OCkiLz48cmVjdCB4PSI0NzAiIHk9IjM3MCIgd2lkdGg9IjQzMCIgaGVpZ2h0PSIzMCIgcng9IjE1IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LC4zMikiLz4KPHRleHQgeD0iMTEwIiB5PSI3MzUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSI2MiIgZm9udC13ZWlnaHQ9IjkwMCIgZmlsbD0id2hpdGUiPkFJIFZpZGVvIFZpcmFsPC90ZXh0Pjx0ZXh0IHg9IjExMCIgeT0iNzc4IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM2N2U4ZjkiPktPVkFYIEFDQURFTVkg4oCiIDIwMjY8L3RleHQ+PC9zdmc+',desc:'Aprann kreye videyo AI viral pou TikTok, YouTube ak Facebook.',meta:['Videyo','AI','Kontni Pro'],badge:'PREMIUM',access:'#'},
{id:'capcut',type:'video',title:'Adobe Premiere Pro, Inshot Editing',cat:'FÒMASYON VIDEYO',price:25,img:'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAwIDgwMCI+CjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZyIgeDE9IjAiIHgyPSIxIiB5MT0iMCIgeTI9IjEiPjxzdG9wIHN0b3AtY29sb3I9IiMxMTE4MjciLz48c3RvcCBvZmZzZXQ9Ii41NSIgc3RvcC1jb2xvcj0iIzIyZDNlZSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2VjNDg5OSIvPjwvbGluZWFyR3JhZGllbnQ+PGZpbHRlciBpZD0iYmx1ciI+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iNDUiLz48L2ZpbHRlcj48L2RlZnM+CjxyZWN0IHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjgwMCIgZmlsbD0iIzAzMDcxMiIvPjxjaXJjbGUgY3g9IjE4MCIgY3k9IjE0MCIgcj0iMjQwIiBmaWxsPSIjMjJkM2VlIiBvcGFjaXR5PSIuMzUiIGZpbHRlcj0idXJsKCNibHVyKSIvPjxjaXJjbGUgY3g9Ijk4MCIgY3k9IjYyMCIgcj0iMjgwIiBmaWxsPSIjZWM0ODk5IiBvcGFjaXR5PSIuMjgiIGZpbHRlcj0idXJsKCNibHVyKSIvPgo8ZyBvcGFjaXR5PSIuMTUiIHN0cm9rZT0iI2ZmZiI+PHBhdGggZD0iTTAgMTEwSDEyMDBNMCAyMjBIMTIwME0wIDMzMEgxMjAwTTAgNDQwSDEyMDBNMCA1NTBIMTIwME0wIDY2MEgxMjAwTTEyMCAwVjgwME0yNDAgMFY4MDBNMzYwIDBWODAwTTQ4MCAwVjgwME02MDAgMFY4MDBNNzIwIDBWODAwTTg0MCAwVjgwME05NjAgMFY4MDBNMTA4MCAwVjgwMCIvPjwvZz4KPHJlY3QgeD0iOTUiIHk9Ijk1IiB3aWR0aD0iMTAxMCIgaGVpZ2h0PSI2MTAiIHJ4PSI1OCIgZmlsbD0idXJsKCNnKSIgb3BhY2l0eT0iLjE4IiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsLjM1KSIvPgo8Y2lyY2xlIGN4PSIyNzUiIGN5PSIzMjUiIHI9IjExMCIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwuMTgpIi8+PHRleHQgeD0iMjc1IiB5PSIzNjUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtc2l6ZT0iMTE1Ij7inILvuI88L3RleHQ+CjxyZWN0IHg9IjQ3MCIgeT0iMjI1IiB3aWR0aD0iNDgwIiBoZWlnaHQ9IjQyIiByeD0iMjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsLjcyKSIvPjxyZWN0IHg9IjQ3MCIgeT0iMzEwIiB3aWR0aD0iMzcwIiBoZWlnaHQ9IjMwIiByeD0iMTUiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsLjQ4KSIvPjxyZWN0IHg9IjQ3MCIgeT0iMzcwIiB3aWR0aD0iNDMwIiBoZWlnaHQ9IjMwIiByeD0iMTUiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsLjMyKSIvPgo8dGV4dCB4PSIxMTAiIHk9IjczNSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjYyIiBmb250LXdlaWdodD0iOTAwIiBmaWxsPSJ3aGl0ZSI+Q2FwQ3V0IFBybzwvdGV4dD48dGV4dCB4PSIxMTAiIHk9Ijc3OCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjI0IiBmaWxsPSIjNjdlOGY5Ij5LT1ZBWCBBQ0FERU1ZIOKAoiAyMDI2PC90ZXh0Pjwvc3ZnPg==',desc:'Montaj videyo rapid, soutit, efè, tranzisyon elatriye.',meta:['Videyo','Montaj','Mobil'],badge:'EDIT PRO',access:'#'},
{id:'prompts',type:'prompt',title:'Pack Prompt sinematik 3D',cat:'PROMPT STORE',price:15,img:'assets/prompt-real.jpg',desc:'Prompt AI premium pou imaj, videyo sinematik, TikTok viral, Tikomik 3D.',meta:['Prompt','AI','Telechaje'],Telechaje:'Telechaje/prompt-pack-sample.txt',badge:'PROMPT'},
{id:'premium',type:'premium',title:'Kovax Royal',cat:'',price:49,img:'assets/premium-real.jpg',desc:'Jwenn tout fòmasyon yo, jenere prompt, imaj, videyo, tèks, metrize nouvo zouti AI.',meta:['Achte','All Access','Monthly'],badge:'',access:'#'}
];
// Pwodwi yo soti nan admin Market la (/admin/market). Lis ki anwo a se sekou si API a pa reponn.
const BUILTIN=Object.fromEntries(products.map(p=>[p.id,p]));
let bundleInfo={title:'Pake 2 Liv: Enfòmatik + Anglè',price:55,oldPrice:60,active:true};
const hx=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function applyBundle(){
  const el=document.querySelector('.bundle');if(!el)return;
  [['info','.bk-info'],['english','.bk-english']].forEach(([id,q])=>{const p=products.find(x=>x.id===id),c=el.querySelector(q);if(p&&c){c.querySelector('.bk-title').textContent=new DOMParser().parseFromString(p.title,'text/html').body.textContent;c.querySelector('.bk-price-tag').textContent='$'+(Number.isInteger(+p.price)?+p.price:(+p.price).toFixed(2));}});
  el.style.display=bundleInfo.active?'':'none';
  const b=products.filter(p=>p.id==='info'||p.id==='english'),full=Number(bundleInfo.oldPrice)||0,save=full-bundleInfo.price;
  const set=(q,t)=>{const e=el.querySelector(q);if(e)e.textContent=t;},d=n=>'$'+(Number.isInteger(+n)?+n:(+n).toFixed(2));
  set('.bundle-new-price',d(bundleInfo.price));
  const old=el.querySelector('.bundle-old-price');if(old){old.style.display=save>0?'':'none';const x=old.querySelector('s');if(x)x.textContent=d(full);}
  ['.bundle-save-badge','.bundle-save-line'].forEach(q=>{const e=el.querySelector(q);if(e)e.style.display=save>0?'':'none';});
  set('.bundle-save-badge','Ekonomize '+d(save)+' ✦');set('.bundle-save-line','✅ Ou ekonomize '+d(save)+' kounye a');
  const btn=el.querySelector('.bundle-btn');if(btn&&btn.lastChild)btn.lastChild.textContent=' Achte pake a '+d(bundleInfo.price);
}
// Dènye vèsyon ki te byen chaje a parèt touswit; vèsyon sèvè a ranplase l depi li rive.
let MKOK=false;
function applyMarket(j){
    if(j.fee)FEE=j.fee;
    if(window.KovaxMarketPage&&!KovaxMarketPage.preview)KovaxMarketPage.apply(j.page);
    if(!Array.isArray(j.products)||!j.products.length)return;
    MKOK=true;
    const b=j.products.find(p=>p.type==='bundle');bundleInfo=b?{title:b.title,price:b.price,oldPrice:b.oldPrice,ready:b.ready,active:true}:{...bundleInfo,active:false};
    products=j.products.filter(p=>p.type!=='bundle').map(p=>({...p,title:hx(p.title),cat:hx(p.cat),desc:hx(p.desc),badge:hx(p.badge),meta:(p.meta||[]).map(hx),customImg:!!p.img,img:hx(p.img||(BUILTIN[p.id]||{}).img||'')}));
    const n=cart.length;cart=cart.filter(i=>itemData(i.id));tidy();if(cart.length!==n)save();
    render();applyBundle();
    // Pa pwomèt telechajman touswit si pa gen fichye ki monte
    if(!j.products.some(p=>p.ready))document.querySelectorAll('.trust div,.benefit strong,.bundle-guarantee').forEach(e=>e.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent=n.textContent.replace(/Telechajman imedya/i,'Pwodwi dijital')}));
    if(document.getElementById('drawer')?.classList.contains('show')){renderCart();paypalRendered=false;loadPaypal();}
}
window.kovaxMarketApply=applyMarket;
async function loadProducts(){
  if(window.KovaxMarketPage&&KovaxMarketPage.preview)return;
  let had='';try{had=localStorage.getItem('kx_mk')||'';if(had)applyMarket(JSON.parse(had));}catch(e){}
  for(let t=0;t<3;t++){
    try{const r=await fetch('/api/site?a=market'),x=await r.text(),j=JSON.parse(x);if(!r.ok)throw 0;if(x!==had){applyMarket(j);try{localStorage.setItem('kx_mk',x)}catch(e){}}return;}catch(e){await new Promise(r=>setTimeout(r,1500));}
  }
  if(!MKOK)['productGrid','videoGrid','promptGrid','premiumGrid'].forEach((id,i)=>{document.getElementById(id).innerHTML=i?'':'<p class="small">Pwodwi yo pa ka chaje. Verifye entènèt ou, epi <a href="/market">rechaje paj la</a>.</p>'});
}
let cart=(function(){try{return JSON.parse(localStorage.getItem('kovax_cart')||'[]');}catch(e){return [];}})();let filter='all';
// FIX CHARYO: ansyen ID yo te diferan (enfo/anglè/videyo AI/inshot/prompt). Sa te ka fè pwodwi pa monte nan charyo.
const legacyIdMap={'enfo':'info','anglè':'english','videyo AI':'ai-video','inshot':'capcut','prompt':'prompts'};
function normalizeId(id){return legacyIdMap[id]||id;}
cart=cart.map(i=>({id:normalizeId(i.id),qty:1})).filter((i,n,l)=>i.id&&l.findIndex(x=>x.id===i.id)===n);
// BUG 2 FIX: money() toujou montre 2 desimal pou konsistans ($55.00 pa $55)
function money(n){return '$'+Number(n).toFixed(2)}function productCard(p){
if(p.type==='premium'){return `<article class="product premium-card" data-type="${p.type}" data-id="${p.id}"><div class="premium-shine"></div><div class="premium-orb orb1"></div><div class="premium-orb orb2"></div><div class="premium-orb orb3"></div><div class="premium-header"><div class="premium-crown">♛</div></div><div class="premium-body"><div class="premium-title-group"><div class="type" style="color:var(--gold);letter-spacing:.15em">${p.cat}</div><h3 class="premium-title">${p.title}</h3><p class="premium-desc">${p.desc}</p></div><div class="premium-perks"><div class="perk"><span>✦</span> Premiere Pro, Inshot</div><div class="perk"><span>✦</span> Tout videyo fòmasyon yo</div><div class="perk"><span>✦</span> Tout prompt pack yo</div><div class="perk"><span>✦</span> Metrize AI </div><div class="perk"><span>✦</span>TITO AI</div></div><div class="premium-price-row"><div class="premium-price-block"><div class="premium-price-label"></div><div class="premium-price-amount">${money(p.price)}<span></span></div></div><div class="km-pb"><button class="km-ghost" data-add-to-cart="${p.id}">Mete nan chanyo a</button><button class="premium-buy-btn" data-buy="${p.id}"><span class="btn-shimmer"></span>♛ Achte kounye a</button></div></div></div></article>`;}
const mediaPanels={
'info':`<div class="rich-media rm-info">
  <div class="rm-bg"></div>
  <div class="rm-circuit"></div>
  <div class="rm-content">
    <div class="rm-icon-big">💻</div>
    <div class="rm-chips"><span>Devlope</span><span>Rezo</span><span>Sekirite</span><span>Intèlijans atifisyèl</span></div>
    <div class="rm-book-spine"><span>Enfòmatik</span><span>Fondamantal</span></div>
  </div>
  <div class="rm-particles"><i></i><i></i><i></i><i></i><i></i></div>
</div>`,
'english':`<div class="rich-media rm-english">
  <div class="rm-bg"></div>
  <div class="rm-content">
    <div class="rm-speech-bubble">Hello! 👋</div>
    <div class="rm-icon-big" style="font-size:52px">📖</div>
    <div class="rm-chips"><span>Konvèsasyon</span><span>Gramè</span><span>Vokabilè</span></div>
    <div class="rm-wavy-text">A B C D E F G</div>
  </div>
  <div class="rm-particles"><i></i><i></i><i></i></div>
</div>`,
'ai-video':`<div class="rich-media rm-aivideo">
  <div class="rm-bg"></div>
  <div class="rm-content">
    <div class="rm-play-btn">▶</div>
    <div class="rm-icon-big" style="font-size:44px;margin-top:10px">🤖</div>
    <div class="rm-chips"><span>TikTok</span><span>YouTube</span><span>Reels</span></div>
    <div class="rm-progress"><span></span></div>
  </div>
  <div class="rm-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
</div>`,
'capcut':`<div class="rich-media rm-capcut">
  <div class="rm-bg"></div>
  <div class="rm-content">
    <div class="rm-icon-big" style="font-size:52px">🎬</div>
    <div class="rm-timeline"><span></span><span></span><span></span><span></span></div>
    <div class="rm-chips"><span>Koupe</span><span>Efè</span><span>Tranzisyon</span></div>
  </div>
  <div class="rm-particles"><i></i><i></i><i></i></div>
</div>`,
'prompts':`<div class="rich-media rm-prompts">
  <div class="rm-bg"></div>
  <div class="rm-content">
    <div class="rm-prompt-grid">
      <div class="rm-prompt-bubble rm-pb-text">✍️<span>Tèks</span></div>
      <div class="rm-prompt-bubble rm-pb-img">🖼️<span>Imaj</span></div>
      <div class="rm-prompt-bubble rm-pb-vid">🎬<span>Videyo</span></div>
    </div>
    <div class="rm-icon-big" style="font-size:38px;margin-top:8px">🤖</div>
    <div class="rm-chips"><span>ChatGPT</span><span>Claude</span><span>Midjourney</span></div>
  </div>
  <div class="rm-sparkles"><i></i><i></i><i></i><i></i></div>
</div>`};
// Bug 1: badge pa dwe parèt 2 fwa — si rich media panel la egziste, mete badge anndan yon wrapper relatif; sinon sèlman anndan .media
const hasRichMedia = !!mediaPanels[p.id] && !p.customImg;
const mediaHtml = hasRichMedia
  ? `<div style="position:relative">${mediaPanels[p.id]}<span class="label pcard-label">${p.badge}</span></div>`
  : `<div class="media"><span class="label">${p.badge}</span><img class="cover" src="${p.img||cartImage(p)}" alt="${p.title}" onerror="this.style.visibility='hidden';this.parentElement.style.minHeight='80px'"><div class="img-glow"></div></div>`;
return `<article class="product" data-type="${p.type}" data-id="${p.id}">${mediaHtml}<div class="body"><div class="type">${p.cat}</div><h3>${p.title}</h3><p>${p.desc}</p><div class="pills">${p.meta.map(m=>`<span>${m}</span>`).join('')}</div><div class="priceRow"><div class="price">${money(p.price)}<small class="kx-fx" data-usd="${p.price}" hidden></small></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="km-more" data-more="${p.id}">Detay</button><button class="km-cart" data-add-to-cart="${p.id}" aria-label="Mete ${p.title} nan chanyo a" title="Mete nan chanyo a"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11h10.6L20 7H6M12 8v5M9.5 10.5h5"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/></svg></button><button class="add" data-buy="${p.id}">Achte</button></div></div></div></article>`;}
function render(){
  if(!MKOK){const k='<article class="product km-sk" aria-hidden="true"><div class="media"></div><div class="body"><i></i><i></i><i></i></div></article>';document.getElementById('productGrid').innerHTML=k+k;document.getElementById('videoGrid').innerHTML=k+k;document.getElementById('promptGrid').innerHTML=k;document.getElementById('premiumGrid').innerHTML=k;updateCartCount();return}
  const q=(document.getElementById('search')?.value||'').toLowerCase();
  // Filtre selon rechèch sèlman (pa type) pou grids yo
  const all=products.filter(p=>(`${p.title} ${p.cat} ${p.desc}`).toLowerCase().includes(q));
  // Chak seksyon montre pwodwi pa type — filtre tab cache seksyon men pa retire pwodwi
  document.getElementById('productGrid').innerHTML=all.filter(p=>p.type==='book').map(productCard).join('')||'<p class="small">Pa gen liv ki koresponn.</p>';
  document.getElementById('videoGrid').innerHTML=all.filter(p=>p.type==='video').map(productCard).join('')||'<p class="small">Pa gen fòmasyon videyo ki koresponn.</p>';
  document.getElementById('promptGrid').innerHTML=all.filter(p=>p.type==='prompt').map(productCard).join('')||'<p class="small">Pa gen prompt ki koresponn.</p>';
  document.getElementById('premiumGrid').innerHTML=all.filter(p=>p.type==='premium').map(productCard).join('')||'<p class="small">Pa gen aksè premium ki koresponn.</p>';
  // Montre/kache seksyon selon filtre aktif
  var sections={book:'livres',video:'formations',prompt:'prompts',premium:'premium'};
  ['livres','formations','prompts','premium'].forEach(function(id){
    var sec=document.getElementById(id);
    if(!sec) return;
    if(filter==='all') sec.style.display='';
    else sec.style.display=(sections[filter]===id)?'':'none';
  });
  // Yon seksyon ki pa gen okenn pwodwi vizib pa parèt (ni meni li, ni kategori li)
  [['book','livres','nav-liv',2],['video','formations','nav-form',3],['prompt','prompts','nav-prompt',4],['premium','premium','nav-premium',5]].forEach(function(x){
    var no=!products.some(function(p){return p.type===x[0]})&&!(x[0]==='book'&&bundleInfo.active);
    [document.getElementById(x[1]),document.getElementById(x[2]),document.querySelector('.chip:nth-child('+x[3]+')'),document.querySelector('.catCard:nth-child('+(x[3]-1)+')')].concat(x[0]==='premium'?[document.querySelector('.premiumTop')]:[]).forEach(function(e){if(e)e.toggleAttribute('data-none',no)});
  });
  document.querySelector('.bundle')?.toggleAttribute('data-none',!bundleInfo.active);
  document.getElementById('products')?.toggleAttribute('data-none',new Set(products.map(p=>p.type)).size<2);
  document.querySelector('.heroBtns .ghost')?.toggleAttribute('data-none',!products.some(p=>p.type==='video'));
  if(window.KovaxFx)KovaxFx.paint();
  updateCartCount();
  // Re-kalkile scroll spy apre chanjman
  if(window._navSpy) setTimeout(window._navSpy, 50);
}
function setFilter(f,el){
  filter=f;
  document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
  el.classList.add('active');
  render();
updateAuthUI();
  // Scroll sou premye seksyon ki vizib
  var target = f==='all' ? 'livres' : (f==='book'?'livres':f==='video'?'formations':f==='prompt'?'prompts':'premium');
  var sec = document.getElementById(target);
  if(sec) sec.scrollIntoView({behavior:'smooth'});
}
// BUG 7 FIX: detectCountry async — rezoud pwomès la avan chanyo ouvri
let userCountry = null;
let countryReady = false;
let countryCallbacks = [];
function onCountryReady(cb){if(countryReady){cb(userCountry)}else{countryCallbacks.push(cb)}}
(async function detectCountry(){
  try{
    const r=await fetch('https://ipapi.co/json/');
    const d=await r.json();
    userCountry=d.country_code||null;
  }catch(e){userCountry=null;}
  countryReady=true;
  countryCallbacks.forEach(cb=>cb(userCountry));
  countryCallbacks=[];
  if(document.getElementById('drawer')?.classList.contains('show')){renderCart();paypalRendered=false;loadPaypal();}
})();

// Pa gen tax. Frè sèvis la kouvri frè PayPal la; li menm pou tout metòd pèman
let FEE={on:true,pct:3.49,fix:.49};
function serviceFee(){const s=subtotal();return FEE.on&&s>0?Math.ceil(((s+FEE.fix)/(1-FEE.pct/100)-s)*100-1e-6)/100:0}
function grandTotal(){return Math.round((subtotal()+serviceFee())*100)/100}
function subtotal(){return cart.reduce((s,i)=>{const p=itemData(i.id);return p?s+p.price*i.qty:s;},0)}

// Pa janm fè moun peye yon bagay ki deja nan pake a oswa nan Royal
function tidy(){const h=x=>cart.some(i=>i.id===x);if(h('premium'))cart=cart.filter(i=>i.id==='premium');else if(h('bundle'))cart=cart.filter(i=>i.id!=='info'&&i.id!=='english')}
// Achte yon sèl pwodwi san chanyo a: nou mete chanyo a sou kote, epi nou remèt li lè moun nan fèmen
let STASH=null;
function buyNow(id){id=normalizeId(id);if(!itemData(id))return;if(!STASH)STASH=cart;cart=[{id,qty:1}];openCart()}
function paidOut(l){if(STASH){const b=l.some(i=>i.id==='bundle');STASH=STASH.filter(i=>!l.some(x=>x.id===i.id)&&!(b&&(i.id==='info'||i.id==='english')))}}
function endBuyNow(){if(!STASH)return;cart=STASH;STASH=null;save()}
function save(){tidy();if(!STASH)try{localStorage.setItem('kovax_cart',JSON.stringify(cart));}catch(e){}updateCartCount()}
function updateCartCount(){const c=document.getElementById('cartCount');if(c)c.textContent=(STASH||cart).reduce((a,i)=>a+(Number(i.qty)||0),0)}
function addToCart(id){id=normalizeId(id);const p=products.find(x=>x.id===id);if(!p){console.warn('[Kovax cart] Produit pa jwenn:',id);return;}const item=cart.find(x=>x.id===id);if(!item)cart.push({id,qty:1});save();openCart()}
function addBundle(){if(!bundleInfo.active)return;if(STASH)return buyNow('bundle');cart=cart.filter(i=>!['info','english','enfo','anglè','bundle'].includes(i.id));cart.push({id:'bundle',qty:1});save();openCart()}
// FIX: itemData retounen objè ki valid toujou — bundle pa gen download string 'bundle', li gen 2 fichye separe
function itemData(id){if(id==='bundle')return !bundleInfo.active?null:{id:'bundle',title:hx(bundleInfo.title),price:bundleInfo.price,ready:bundleInfo.ready,img:`data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB4Mj0iMSIgeTE9IjAiIHkyPSIxIj48c3RvcCBzdG9wLWNvbG9yPSIjMjU2M2ViIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMjJkM2VlIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIHJ4PSIyMCIgZmlsbD0idXJsKCNnKSIvPjx0ZXh0IHg9IjUwJSIgeT0iNDAlIiBmb250LXNpemU9IjI4IiBmaWxsPSJ3aGl0ZSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXdlaWdodD0iYm9sZCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+UEFLRTwvdGV4dD48dGV4dCB4PSI1MCUiIHk9IjU4JSIgZm9udC1zaXplPSIxOCIgc3R5bGU9ImZpbGw6d2hpdGUiIGZvbnQtZmFtaWx5OkFyaWFsIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5FbmbDsm1hdGlrPC90ZXh0Pjx0ZXh0IHg9IjUwJSIgeT0iNzAlIiBmb250LXNpemU9IjE4IiBzdHlsZT0iZmlsbDp3aGl0ZSBmb250LWZhbWlseTpBcmlhbCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+KyBBbmdsw6g8L3RleHQ+PC9zdmc+`,download:null,bundlePack:true};id=normalizeId(id);const p=products.find(p=>p.id===id);return p||null;}

// BUG 3 FIX: paypalRendered flag pou evite doublaj bouton PayPal
let paypalRendered=false;
let selectedWallet='card';
function updateWalletUI(){
  document.querySelectorAll('.market-wallet-row [data-wallet]').forEach(b=>{
    b.classList.toggle('active', b.getAttribute('data-wallet')===selectedWallet);
  });
}
function showPay(){
  const w=selectedWallet,s=(id,on)=>{const e=document.getElementById(id);if(e)e.style.display=on?'':'none';};
  s('kpZelle',w==='zelle');s('kpCard',w==='card');s('paypal-button-container',w!=='zelle'&&w!=='card');s('paypal-wallet-message',w==='apple'||w==='google');
}
const PAYPAL_SDK=`https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=USD&intent=capture&components=buttons,marks,funding-eligibility,card-fields&enable-funding=venmo,paylater,card&disable-funding=credit`;
let sdkWait=null;
function paySdk(){
  if(window.paypal)return Promise.resolve();
  return sdkWait||(sdkWait=new Promise((y,n)=>{const s=document.createElement('script');s.src=PAYPAL_SDK;s.onload=y;s.onerror=()=>{sdkWait=null;s.remove();n(new Error('PayPal'));};document.body.appendChild(s);}));
}
// Si moun nan deja enskri sou aparèy sa a, nou pa mande email li ankò
function knownBuyer(){try{const s=JSON.parse(localStorage.getItem('kovax_last_student')||'{}');return s.email?{email:s.email,name:((s.prenom||'')+' '+(s.nom||'')).trim(),phone:s.telephone||''}:{}}catch(e){return {}}}
function drawCard(){
  const c=document.getElementById('kpCard');if(!c||selectedWallet!=='card'||!cart.length)return;
  if(c.firstChild){KovaxPay.amounts();return;}
  KovaxPay.card(c,{amount:()=>grandTotal(),sdk:paySdk,who:knownBuyer(),body:()=>({kind:'market',items:cart}),
    done:j=>setTimeout(()=>{c.innerHTML='';unlockDownloads({id:j.ref},j);},900),
    fallback:el=>window.paypal.Buttons({...payConfig(),fundingSource:window.paypal.FUNDING.CARD,style:{shape:'rect',color:'black',height:52,label:'pay'}}).render(el).catch(()=>{})});
}
function mountPay(){
  const g=document.getElementById('kpGrid');if(!g||!window.KovaxPay||g._m)return;showPay();
  g._m=KovaxPay.mount(g,'card',(m)=>{selectedWallet=m;showPay();if(m==='zelle')drawZelle();else if(m==='card')drawCard();else selectWallet(m);});
}
function drawZelle(){
  const z=document.getElementById('kpZelle');if(!z||selectedWallet!=='zelle'||!cart.length)return;
  const a=z.querySelector('.kz-a');if(z._z&&a){a.textContent=money(grandTotal());return;}
  KovaxPay.zelle(z,{amount:()=>grandTotal(),note:()=>'Kovax Market',who:knownBuyer(),body:()=>({kind:'market',items:cart,amount:grandTotal().toFixed(2)}),
    done:()=>{paidOut(cart);cart=[];save();document.getElementById('cartItems').innerHTML='';const g=document.getElementById('kpGrid');g.style.display='none';document.querySelectorAll('#checkoutBox .total,#cartFee').forEach(e=>e.style.display='none');}});
}
// Egzanp chanyo pou editè pèman an nan admin lan (li pa sove anyen)
window.kovaxPreviewCart=function(){const p=products[0];if(!p)return;cart=[{id:p.id,qty:1}];document.getElementById('drawer').classList.add('show');renderCart();loadPaypal();};
function selectWallet(type){
  selectedWallet=type||'paypal';
  updateWalletUI();
  const box=document.getElementById('paypal-button-container');
  if(box) box.innerHTML='';
  paypalRendered=false;
  if(window.paypal){renderPaypal();}
  else{loadPaypal();}
}

let currentUser=null;
function loadUser(){}
function saveUser(u){}
function updateAuthUI(){}
function continueProvider(provider){}
function showEmailLogin(){}
function continueEmail(){}
function logoutUser(){}
loadUser();
function openCart(){const d=document.getElementById('drawer');if(!d)return;const g=document.getElementById('kpGrid');if(g&&g.style.display==='none'&&cart.length){g.style.display='';document.querySelectorAll('#checkoutBox .total,#cartFee').forEach(e=>e.style.display='');const z=document.getElementById('kpZelle');z.innerHTML='';z._z=null;}d.classList.add('show');document.documentElement.classList.add('km-lock');renderCart();loadPaypal()}
function closeCart(){const d=document.getElementById('drawer');if(d)d.classList.remove('show');document.documentElement.classList.remove('km-lock');endBuyNow();paypalRendered=false;}

// BUG 1 FIX: removeItem rele renderCart() ET rechaje PayPal
// BUG 4 FIX: qty kontròl — bouton + ak - ajoute
function removeItem(id){if(STASH)return closeCart();id=normalizeId(id);cart=cart.filter(i=>i.id!==id);save();renderCart();paypalRendered=false;loadPaypal()}
function changeQty(id,delta){id=normalizeId(id);const item=cart.find(i=>i.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0){cart=cart.filter(i=>i.id!==id);}save();renderCart();paypalRendered=false;loadPaypal();}


function cartImage(p){
  const safeTitle = (p && p.title ? p.title : 'Kovax').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const iconMap={info:'💻',english:'📖','ai-video':'🤖',capcut:'🎬',prompts:'🎨',premium:'♛',bundle:'🎁'};
  const icon=iconMap[p.id]||'📦';
  if(p.img && !String(p.img).startsWith('assets/')) return p.img;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#2563ff"/><stop offset=".55" stop-color="#27c8ff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="18"/></filter></defs>
    <rect width="300" height="300" rx="42" fill="#071126"/>
    <circle cx="68" cy="58" r="72" fill="#27c8ff" opacity=".25" filter="url(#b)"/>
    <circle cx="235" cy="240" r="82" fill="#8b5cf6" opacity=".28" filter="url(#b)"/>
    <rect x="34" y="34" width="232" height="232" rx="32" fill="url(#g)" opacity=".22" stroke="rgba(255,255,255,.36)"/>
    <text x="150" y="142" text-anchor="middle" font-size="76">${icon}</text>
    <text x="150" y="205" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="900" fill="white">KOVAX</text>
    <text x="150" y="234" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#a7f3ff">MARKET</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
}

const COVER={info:['#0b2a55','#1c6fd6','💻'],english:['#0d3015','#2f8f46','📖'],'ai-video':['#24084a','#8b3df0','🤖'],capcut:['#3a1d05','#e07b1c','🎬'],prompts:['#1d1036','#b14be0','✨'],premium:['#3a2504','#f0b429','♛']},TYPEC={book:['#0b2a55','#1c6fd6','📘'],video:['#24084a','#8b3df0','🎬'],prompt:['#1d1036','#b14be0','✨'],premium:['#3a2504','#f0b429','♛']};
function kindName(p){return p.id==='bundle'?'2 liv PDF':{book:'Liv PDF',video:'Fòmasyon videyo',prompt:'Pak prompt',premium:'Aksè konplè'}[p.type]||'Pwodwi dijital'}
function oneCover(p){if(p.customImg)return `<img src="${p.img}" alt="">`;const c=COVER[p.id]||TYPEC[p.type]||TYPEC.book;return `<i style="background:linear-gradient(150deg,${c[1]},${c[0]} 72%)"><em>${c[2]}</em></i>`}
function miniCover(p){const l=p.id==='bundle'?['info','english'].map(id=>products.find(x=>x.id===id)||{id,type:'book'}):[p];return `<span class="km-cv${l.length>1?' two':''}" aria-hidden="true">${l.map(oneCover).join('')}</span>`}
// Si yon liv nan chanyo a, montre pake 2 liv la
function upsell(){
  const u=document.getElementById('kmUp');if(!u)return;const n=cart.filter(i=>i.id==='info'||i.id==='english').length,full=['info','english'].reduce((t,id)=>t+(products.find(p=>p.id===id)?.price||0),0),sv=full-bundleInfo.price;
  u.innerHTML=bundleInfo.active&&n&&sv>0?`<button class="km-up" onclick="addBundle()"><span><b>Pran 2 liv yo pou ${money(bundleInfo.price)}</b><small>Ou ekonomize ${money(sv)}</small></span><span class="km-upb">Chanje</span></button>`:'';
}
// Detay yon pwodwi
function openProduct(id){
  const p=itemData(id),d=document.getElementById('kmDlg');if(!p||!d)return;
  const inc=p.id==='bundle'?['info','english'].map(i=>products.find(x=>x.id===i)?.title).filter(Boolean):p.type==='premium'?products.filter(x=>x.type!=='premium').map(x=>x.title):(p.meta||[]).filter(m=>!/^(telechaje|achte|monthly)$/i.test(m)),old=p.id==='bundle'?bundleInfo.oldPrice:p.oldPrice,f=FEE.on?Math.ceil(((p.price+FEE.fix)/(1-FEE.pct/100)-p.price)*100-1e-6)/100:0;
  d.innerHTML=`<button class="km-x" aria-label="Fèmen">×</button><div class="km-d">${miniCover(p)}<div><small>${kindName(p)}</small><h3 id="kmT">${p.title}</h3><p>${p.desc||(p.id==='bundle'?'Tou de liv yo ansanm pou yon pi bon pri.':'')}</p></div></div>${inc.length?`<h4>Sa ki ladan l</h4><ul>${inc.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<h4>Kijan w ap resevwa l</h4><p>${p.ready===false?'Lyen an ap vini apre pèman an. Li p ap parèt touswit.':'Lyen telechajman an parèt sou paj la lè pèman an konfime.'}</p><div class="km-buy"><div><strong>${money(p.price)}</strong>${old>p.price?` <s>${money(old)}</s>`:''}${f?`<small>+ ${money(f)} frè sèvis</small>`:''}</div><div class="km-bb"><button class="km-ghost" data-c>Mete nan chanyo a</button><button class="btn primary" data-b>Achte kounye a</button></div></div>`;
  d.querySelector('.km-x').onclick=()=>d.close();d.querySelector('[data-c]').onclick=()=>{d.close();p.id==='bundle'?addBundle():addToCart(p.id)};d.querySelector('[data-b]').onclick=()=>{d.close();buyNow(p.id)};d.onclick=e=>{if(e.target===d)d.close()};d.showModal();
}
document.addEventListener('click',e=>{const c=e.target.closest('.product[data-id]');if(c&&!e.target.closest('button,a'))openProduct(c.dataset.id);const b=e.target.closest('[data-more]');if(b)openProduct(b.dataset.more);const y=e.target.closest('[data-buy]');if(y)buyNow(y.dataset.buy)});
function renderCart(){
  const ct=document.getElementById('kmCT');if(ct)ct.textContent=STASH?'Peye kounye a':'Chanyo ou';
  const box=document.getElementById('cartItems');
  const checkoutBox=document.getElementById('checkoutBox');
  if(!cart.length){
    if(checkoutBox) checkoutBox.style.display='none';
    box.innerHTML=`<div style="text-align:center;padding:32px 16px 24px">
      <div style="font-size:52px;margin-bottom:14px;opacity:.7">🛒</div>
      <p style="font-weight:900;font-size:17px;margin-bottom:8px">Chanyo ou a vid!</p>
      <p class="small" style="margin-bottom:22px;line-height:1.6">Eksplore pwodwi yo epi klike sou<br><b style="color:var(--cyan)">ti chanyo a</b> pou ajoute yo.</p>
      <button onclick="closeCart();document.getElementById('livres').scrollIntoView({behavior:'smooth'})" style="display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,var(--blue),var(--cyan),var(--purple));border:0;border-radius:14px;color:#fff;padding:13px 22px;font:900 14px Outfit;cursor:pointer;transition:.2s" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform=''">🛒 Eksplore Market la</button>
    </div>`;
    paypalRendered=false;
  }else{
    if(checkoutBox) checkoutBox.style.display='';
    // BUG 4 FIX: bouton qty + ak - pou chak pwodwi
    box.innerHTML=cart.map(i=>{
      const p=itemData(i.id);
      if(!p) return '';
      return `<div class="cartItem">${miniCover(p)}<div class="km-ci"><b>${p.title}</b><small>${kindName(p)}</small></div><div class="km-cp"><strong>${money(p.price)}</strong><button class="km-rm" onclick="removeItem('${i.id}')" aria-label="Retire ${p.title}">${STASH?'Anile':'Retire'}</button></div></div>`;
    }).join('');
  }
  upsell();
  const lt=document.getElementById('kmLater');if(lt)lt.textContent=cart.some(i=>itemData(i.id)?.ready===false)?'Lyen telechajman an ap vini apre pèman an, li p ap parèt touswit. ':'';
  if(cart.length){mountPay();drawZelle();drawCard();}
  const sub=subtotal();
  const gt=grandTotal(),fee=serviceFee(),fl=document.getElementById('cartFee');
  if(fl){fl.hidden=!fee;document.getElementById('cartSub').textContent=money(sub);document.getElementById('cartFeeAmt').textContent=money(fee);}
  const totalBox=document.getElementById('cartTotal');
  if(totalBox){totalBox.textContent=money(gt);const l=window.KovaxFx&&KovaxFx.local(gt);let x=document.getElementById('cartFx');if(!x){x=document.createElement('p');x.id='cartFx';x.style.cssText='margin:0 0 10px;font-size:15px;color:rgba(255,255,255,.75)';totalBox.closest('.total').after(x);}x.hidden=!l;x.textContent=l?'Apeprè '+l+'. Ou peye an dola ameriken (USD).':'';}
  document.getElementById('success').classList.remove('show');
}

function loadPaypal(){
  const box=document.getElementById('paypal-button-container');
  // FIX #6: si chanyo vid, efase konteyner a sèlman — pa afiche mesaj.
  // checkoutBox kache dejà lè chanyo vid, donc nenpòt mesaj nan box la pa vizib epi parèt etranj.
  if(!cart.length||selectedWallet==='zelle'||selectedWallet==='card'){box.innerHTML='';return}
  // BUG 7 FIX: tann peyi avan afiche PayPal si li poko prè
  if(!countryReady){
    box.innerHTML='';
    onCountryReady(()=>{paypalRendered=false;loadPaypal();});
    return;
  }
  if(window.paypal){
    // BUG 3 FIX: rann sèlman si li pa deja rann
    if(!paypalRendered){renderPaypal();}
    return;
  }
  box.innerHTML='<p class="small">PayPal ap chaje...</p>';
  paySdk().then(()=>{paypalRendered=false;renderPaypal();}).catch(()=>{box.innerHTML='<p class="small">PayPal pa ka chaje kounya. Verifye entènèt ou, epi rechaje paj la.</p>';});
}

function payConfig(){
  const box=document.getElementById('paypal-button-container'),msg=document.getElementById('paypal-wallet-message');
  return {
    style:{layout:'vertical',shape:'pill',label:'pay',height:45},
    createOrder:(data,actions)=>actions.order.create({
      intent:'CAPTURE',
      purchase_units:[{description:'Kovax Market Products',amount:{currency_code:'USD',value:grandTotal().toFixed(2)}}],
      application_context:{shipping_preference:'NO_SHIPPING',user_action:'PAY_NOW',brand_name:'Kovax Academy'}
    }),
    onApprove:(data,actions)=>actions.order.capture().then(unlockDownloads),
    onCancel:()=>{ if(msg) msg.textContent='Ou kansele pèman an. Ou ka eseye ankò.'; },
    onError:(err)=>{
      console.error('[Kovax PayPal]',err);
      box.innerHTML='<p class="small" style="color:#fca5a5">Erè PayPal. Refreshi paj la oubyen eseye yon lòt metòd.</p>';
      paypalRendered=false;
    }
  };
}
function renderPaypal(){
  if(paypalRendered)return;
  const box=document.getElementById('paypal-button-container');
  const msg=document.getElementById('paypal-wallet-message');
  if(!box)return;
  box.innerHTML='';
  if(msg) msg.textContent='';
  updateWalletUI();
  if(!window.paypal)return;

  const fundingMap={
    paypal: window.paypal.FUNDING && window.paypal.FUNDING.PAYPAL,
    card:   window.paypal.FUNDING && window.paypal.FUNDING.CARD,
    apple:  window.paypal.FUNDING && window.paypal.FUNDING.APPLEPAY,
    google: window.paypal.FUNDING && window.paypal.FUNDING.GOOGLEPAY
  };
  const labelMap={paypal:'PayPal',card:'Debit/Credit Card',apple:'Apple Pay',google:'Google Pay'};
  const chosen=fundingMap[selectedWallet];

  const baseConfig=payConfig();

  function renderDefaultPayPal(note){
    if(msg && note) msg.textContent=note;
    const btn=window.paypal.Buttons({...baseConfig, style:{...baseConfig.style, color:'gold'}});
    btn.render('#paypal-button-container').then(()=>{paypalRendered=true;}).catch(e=>{
      console.error('[Kovax PayPal fallback render]',e);
      box.innerHTML='<p class="small" style="color:#fca5a5">Bouton PayPal pa ka chaje. Verifye adblock/VPN epi refreshi paj la.</p>';
    });
  }

  // Google Pay ak Apple Pay pa suporte nan SDK standard — redirijè sou PayPal
  if(selectedWallet==='google'||selectedWallet==='apple'){
    const note=(selectedWallet==='google')
      ? '⚠️ Google Pay pa disponib nan peyi w. Nou ap itilize PayPal — ou ka peye ak kat debi/kredi ladan l.'
      : '⚠️ Apple Pay disponib sèlman sou Safari/iPhone. Nou ap itilize PayPal — ou ka peye ak kat debi/kredi ladan l.';
    renderDefaultPayPal(note);
    return;
  }

  if(!chosen){
    renderDefaultPayPal('Metòd sa a pa disponib. Nou ap itilize PayPal nòmal la.');
    return;
  }

  try{
    const btn=window.paypal.Buttons({...baseConfig, fundingSource:chosen});
    if(typeof btn.isEligible==='function' && !btn.isEligible()){
      const note=(selectedWallet==='card')
        ? 'Kat la pa eligible sou navigatè sa a. M ap montre PayPal nòmal la.'
        : `${labelMap[selectedWallet]} pa eligible. M ap montre PayPal nòmal la.`;
      renderDefaultPayPal(note);
      return;
    }
    if(msg){
      msg.textContent=(selectedWallet==='card')
        ? '' : '';
    }
    btn.render('#paypal-button-container').then(()=>{paypalRendered=true;}).catch(e=>{
      console.error('[Kovax Wallet render]',e);
      renderDefaultPayPal(`${labelMap[selectedWallet]} pa ka rann kounya. M ap montre PayPal nòmal la.`);
    });
  }catch(e){
    console.error('[Kovax Wallet error]',e);
    renderDefaultPayPal(`${labelMap[selectedWallet]} pa disponib kounya. M ap montre PayPal nòmal la.`);
  }
}

async function recordOrder(details,items,amount){
  const u=details?.purchase_units?.[0],pay=details?.payer||{};
  const body=JSON.stringify({ref:details?.id||'',items,amount:u?.payments?.captures?.[0]?.amount?.value||amount,email:pay.email_address||'',name:[pay.name?.given_name,pay.name?.surname].filter(Boolean).join(' ')});
  for(let t=0;t<4;t++){
    try{const r=await fetch('/api/site?a=order',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true});const j=await r.json();if(j&&j.ok)return j;}catch(e){}
    await new Promise(r=>setTimeout(r,1200*(t+1)));
  }
  return null;
}
function showDownloads(j,ref){
  const box=document.getElementById('dlBox');if(!box)return;
  const code=ref?`<p class="confirm-msg" style="font-size:13px">Nimewo kòmand ou: <b>${hx(ref)}</b></p>`:'';
  const later=(t)=>`<div class="dl-link" style="cursor:default"><span class="dl-arrow">✉</span><div class="dl-info"><strong>${t}</strong><span>N ap voye l ba ou sou email PayPal ou.</span></div></div>`;
  if(j&&j.verified&&j.downloads){
    box.innerHTML=j.downloads.map(d=>d.url?`<a class="dl-link" href="${hx(d.url)}" target="_blank" rel="noopener"><span class="dl-arrow">${d.kind==='file'?'⬇':'▶'}</span><div class="dl-info"><strong>${hx(d.title)}</strong><span>${d.kind==='file'?'Klike pou telechaje (lyen an bon pou 48 èdtan)':'Klike pou ouvri aksè ou a'}</span></div></a>`:later(hx(d.title))).join('')+code;
  }else box.innerHTML=later('Nou resevwa kòmand ou a')+code+'<p class="confirm-msg" style="font-size:13px">Kenbe nimewo sa a. Si w pa jwenn anyen, ekri kovaxacademy@gmail.com.</p>';
}
function unlockDownloads(details,known){
  // Sove kòpi chanyo avan nou vide l
  paidOut(cart);
  const paidCart = [...cart], paidTotal = grandTotal();
  localStorage.setItem('kovax_paid_orders', JSON.stringify(paidCart));
  (known?Promise.resolve(known):recordOrder(details,paidCart,paidTotal)).then(j=>setTimeout(()=>showDownloads(j,details?.id),0));

  // Vide chanyo
  cart = [];
  save();
  paypalRendered = false;

  // Fèmen chanyo a
  closeCart();

  // Kache tout pwodwi yo + seksyon ki pa nesesè
  document.querySelector('main').style.display = 'none';

  const confirmPage = document.createElement('div');
  confirmPage.id = 'confirmPage';
  confirmPage.innerHTML = `
    
    <div class="confirm-topbar">
      <a class="confirm-brand" href="#">
        <img class="confirm-brand-logo" src="/k-mak.webp" alt="Kovax" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">
        <span class="confirm-brand-emoji" style="display:none">🏆</span>
        <b>KOVAX <span>ACADEMY</span></b>
      </a>
      <div style="font-size:13px;font-weight:700;color:var(--muted)">✅ Acha Konfime</div>
    </div>
    <div class="confirm-body">
    <div class="confirm-card">
      <span class="confirm-icon">🎉</span>
      <div class="confirm-title">Pèman Konfime!</div>
      <p class="confirm-msg">Mèsi pou acha ou a. Pwodwi ou yo anba a.</p>
      <div id="dlBox"><p class="confirm-msg">N ap prepare pwodwi ou yo…</p></div>
      <button class="back-btn" onclick="document.getElementById('confirmPage').remove();document.querySelector('main').style.display='';filter='all';document.querySelectorAll('.chip').forEach((c,i)=>c.classList.toggle('active',i===0));window.scrollTo({top:0,behavior:'smooth'});render();">← Retounen sou Market la</button>
    </div>
    </div>`;
  document.body.appendChild(confirmPage);
}
// ===== HAMBURGER MENU =====
function toggleMobileNav(){
  const nav=document.getElementById('mainNav');
  const btn=document.getElementById('hamburgerBtn');
  const overlay=document.getElementById('navOverlay');
  const isOpen=nav.classList.toggle('mobile-open');
  btn.classList.toggle('open',isOpen);
  overlay.classList.toggle('show',isOpen);
}
function closeMobileNav(){
  document.getElementById('mainNav').classList.remove('mobile-open');
  document.getElementById('hamburgerBtn').classList.remove('open');
  document.getElementById('navOverlay').classList.remove('show');
}


// ✅ FIX MENU MOBILE: lyen Fòmasyon/Liv/Prompt/Premium yo filtre + scroll kòrèk
function goMarketSection(type, sectionId, navId){
  closeMobileNav();

  if(type){
    filter = type;
    document.querySelectorAll('.chip').forEach(function(c){
      c.classList.remove('active');
    });

    var chipIndex = {all:1, book:2, video:3, prompt:4, premium:5}[type] || 1;
    var chip = document.querySelector('.chip:nth-child(' + chipIndex + ')');
    if(chip) chip.classList.add('active');

    render();
  }

  document.querySelectorAll('.nav a').forEach(function(a){
    a.classList.remove('active');
  });
  var nav = document.getElementById(navId);
  if(nav) nav.classList.add('active');

  var sec = document.getElementById(sectionId);
  if(sec){
    sec.style.display = '';
    var acc = document.getElementById('acc-' + sectionId);
    if(acc) acc.classList.add('open');
    setTimeout(function(){
      sec.scrollIntoView({behavior:'smooth', block:'start'});
    }, 80);
  }
}


// FIX: Si onclick inline pa pran sou kèk navigatè, event delegation sa a fè bouton Achte yo mache toujou.
document.addEventListener('click',function(e){
  const btn=e.target.closest('[data-add-to-cart]');
  if(!btn) return;
  e.preventDefault();
  addToCart(btn.getAttribute('data-add-to-cart'));
});
Object.assign(window,{buyNow,addToCart,removeItem,changeQty,openCart,closeCart,addBundle,render,setFilter,selectWallet,toggleMobileNav,closeMobileNav,goMarketSection,toggleSection});

function toggleSection(id){
  if(window.innerWidth>900) return;
  const body=document.getElementById('acc-'+id);
  const head=body?.previousElementSibling;
  if(!body) return;
  const isOpen=body.classList.toggle('open');
  if(head) head.setAttribute('aria-expanded', isOpen);
}

render();

// Scroll spy — bouton nav ble selon seksyon ou ye
(function(){
  var sections = [
    {id:'market',    navId:'nav-market'},
    {id:'livres',    navId:'nav-liv'},
    {id:'formations',navId:'nav-form'},
    {id:'prompts',   navId:'nav-prompt'},
    {id:'premium',   navId:'nav-premium'}
  ];
  function getTop(el){
    // Kalkile pozisyon absolye yon eleman depi tet paj la
    var top = 0;
    while(el){ top += el.offsetTop; el = el.offsetParent; }
    return top;
  }
  function setActive(navId){
    document.querySelectorAll('.nav a').forEach(function(x){ x.classList.remove('active'); });
    var el = document.getElementById(navId);
    if(el) el.classList.add('active');
  }
  function onScroll(){
    var scrollY = window.scrollY + 160;
    var current = 'nav-market';
    for(var i = 0; i < sections.length; i++){
      var el = document.getElementById(sections[i].id);
      // Sote seksyon kache yo
      if(!el || el.style.display === 'none') continue;
      if(scrollY >= getTop(el)){
        current = sections[i].navId;
      }
    }
    setActive(current);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  // Re-kalkile apre render() kache/montre seksyon
  window._navSpy = onScroll;
  onScroll();
})();




// ✅ Sync mobile search ak rechèch prensipal la san chanje fonksyon site la
function syncMobileSearch(value){
  const desktopSearch = document.querySelector('.search input');
  if(desktopSearch){
    desktopSearch.value = value;
    desktopSearch.dispatchEvent(new Event('input', {bubbles:true}));
  }
}
document.addEventListener('DOMContentLoaded',()=>{
  const desktopSearch = document.querySelector('.search input');
  const mobileSearch = document.getElementById('mobileSearchInput');
  if(desktopSearch && mobileSearch){
    mobileSearch.value = desktopSearch.value || '';
    desktopSearch.addEventListener('input',()=>{ mobileSearch.value = desktopSearch.value || ''; });
  }
});


// ✅ Charyo: peze bouton charyo a ankò pou fèmen li epi retounen sou pwodwi yo
function toggleCart(){
  const drawer = document.getElementById('drawer');
  if(drawer && drawer.classList.contains('show')){
    closeCart();
    const products = ['products','livres'].map(i => document.getElementById(i)).find(x => x && x.offsetParent !== null);
    if(products){ setTimeout(()=>products.scrollIntoView({behavior:'smooth', block:'start'}),80); }
  }else{
    openCart();
  }
}

document.addEventListener('keydown', function(e){
  if(e.key === 'Escape'){
    const drawer = document.getElementById('drawer');
    if(drawer && drawer.classList.contains('show')) closeCart();
  }
});



/* ✅ KOVAX final JS mobile fix */
function syncMobileSearch(value){
  const desktopSearch = document.querySelector('.search input');
  if(desktopSearch){
    desktopSearch.value = value;
    desktopSearch.dispatchEvent(new Event('input', {bubbles:true}));
  }
}

function goProducts(){
  const el = ['products','livres','formations','prompts','premium'].map(i => document.getElementById(i)).find(x => x && x.offsetParent !== null);
  if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
}

function toggleCart(){
  const drawer = document.getElementById('drawer');
  if(!drawer) return;
  if(drawer.classList.contains('show')){
    closeCart();
    setTimeout(goProducts,120);
  }else{
    openCart();
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  const desktopSearch = document.querySelector('.search input');
  const mobileSearch = document.getElementById('mobileSearchInput');
  if(desktopSearch && mobileSearch){
    mobileSearch.value = desktopSearch.value || '';
    desktopSearch.addEventListener('input',()=>{ mobileSearch.value = desktopSearch.value || ''; });
  }

  document.querySelectorAll('.nav a').forEach(a=>{
    a.addEventListener('click',()=>{
      if(typeof closeMobileNav === 'function') closeMobileNav();
    });
  });

  const explore = Array.from(document.querySelectorAll('a,button')).find(el => (el.textContent || '').toLowerCase().includes('eksplore market'));
  if(explore){
    explore.addEventListener('click', function(e){
      e.preventDefault();
      goProducts();
    });
  }
});

document.addEventListener('keydown', function(e){
  if(e.key === 'Escape'){
    const drawer = document.getElementById('drawer');
    if(drawer && drawer.classList.contains('show')) closeCart();
    if(typeof closeMobileNav === 'function') closeMobileNav();
  }
});



/* ✅ KOVAX MARKET — menm sound effects ak paj akèy la
   - Active apre premye klik/touch (règleman navigatè)
   - Hover, bouton, charyo, menu, rechèch, checkout
*/
(function(){
  if (window.__KOVAX_MARKET_SOUND_BRIDGE__) return;
  window.__KOVAX_MARKET_SOUND_BRIDGE__ = true;

  function KS(){ return window.KovaxSound && window.KovaxSound.play ? window.KovaxSound : null; }
  function play(name){
    var k = KS();
    if (!k || !k.play || !k.play[name]) return;
    try { k.on && k.on(); k.play[name](); } catch(e){}
  }
  function closest(e, sel){ return e.target && e.target.closest ? e.target.closest(sel) : null; }

  var welcomed = false;
  function welcomeOnce(){
    if (welcomed) return;
    welcomed = true;
    setTimeout(function(){ play('shopBell'); }, 80);
  }
  ['click','touchstart','keydown'].forEach(function(ev){
    document.addEventListener(ev, welcomeOnce, {once:true, passive:true});
  });

  document.addEventListener('click', function(e){
    if (closest(e,'[data-add-to-cart], .add, .premium-buy-btn')) { play('addCart'); return; }
    if (closest(e,'.cartBtn, [onclick*="openCart"], [onclick*="toggleCart"]')) { play('shopBell'); return; }
    if (closest(e,'.close, .shade, [onclick*="closeCart"]')) { play('toggleOff'); return; }
    if (closest(e,'.navToggle, .hamburger, [onclick*="toggleMobileNav"]')) { play('menuOpen'); return; }
    if (closest(e,'.nav-mobile-overlay, [onclick*="closeMobileNav"]')) { play('menuClose'); return; }
    if (closest(e,'.chip, .nav a, .filter button, [data-filter]')) { play('step'); return; }
    if (closest(e,'.mw-paypal,.mw-card,.mw-apple,.mw-google,[data-wallet]')) { play('cardSelect'); return; }
    if (closest(e,'#paypal-button-container button, .primary, .btn.primary')) { play('payment'); return; }
    if (closest(e,'button, .btn, a')) { play('btnPrimary'); return; }
    if (closest(e,'.product,.premium-card,.bundle,.visual-card')) { play('cardSelect'); return; }
  }, true);

  document.addEventListener('mouseover', function(e){
    if (closest(e,'.product,.premium-card,.cartItem,.bundle,.glass-card')) play('cardHover');
    else if (closest(e,'button,.btn,a,.chip')) play('hover');
  }, true);

  document.addEventListener('focusin', function(e){
    if (closest(e,'input,select,textarea')) play('inputFocus');
  }, true);

  document.addEventListener('input', function(e){
    if (closest(e,'input,textarea')) {
      if (Math.random() > 0.68) play('keystroke');
    }
  }, true);

  if (window.MutationObserver) {
    var cartCount = document.getElementById('cartCount');
    if (cartCount) new MutationObserver(function(){ play('notify'); }).observe(cartCount, {childList:true, characterData:true, subtree:true});

    var success = document.getElementById('success');
    if (success) new MutationObserver(function(){
      if (success.offsetParent !== null || /confirme|konfime/i.test(success.textContent || '')) play('success');
    }).observe(success, {attributes:true, childList:true, subtree:true, attributeFilter:['class','style']});
  }
})();

loadProducts();
