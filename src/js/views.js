/* ---------- görünümler ---------- */
var VIEWS = {};
function render(){
  var h = location.hash.slice(1) || 'ana', v;
  if(h.indexOf('paket-') === 0) v = 'paket'; else v = h;
  if(!VIEWS[v]) v = 'ana';
  if(v === 'oyun' && !G) v = 'ana';
  closeMenu();
  clearInterval(TM);
  if(v !== 'oyun' && v !== 'ana') Stage.hide();
  app.innerHTML = '';
  VIEWS[v](h);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);

/* ortak parçalar */
var STYLE_COMMON = '<style>' +
'.sec{margin:0 0 26px}.sec>h2{font-size:12px;color:var(--dim);margin:0 0 14px;letter-spacing:1px}' +
'.card{background:var(--panel);border:4px solid var(--line);box-shadow:6px 6px 0 #000;padding:16px}' +
'.pbtn{display:inline-block;font-family:var(--f-pix);font-size:12px;line-height:1.4;background:var(--acc);color:#1a0b00;border:4px solid #000;padding:14px 16px;cursor:pointer;box-shadow:4px 4px 0 #000;text-align:center}' +
'.pbtn:hover{background:#ffa566}.pbtn:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #000}' +
'.pbtn.alt{background:var(--panel2);color:var(--ink);border-color:var(--line)}.pbtn.alt:hover{border-color:var(--acc)}' +
'.pbtn[disabled]{opacity:.45;cursor:not-allowed}' +
'.muted{color:var(--dim)}.tag{font-family:var(--f-pix);font-size:10px;letter-spacing:1px}' +
'.crumb{font-family:var(--f-pix);font-size:10px;margin:0 0 16px}.crumb button{background:none;border:0;color:var(--acc);cursor:pointer;font:inherit;padding:0}' +
'</style>';

/* FARKLI PATİKALAR kartları tek dilde konuşur: köşesinden (sırayla sol, sağ) kartın kenarına patilerini koymuş şapkalı logo tilkisi bakar,
   üstte kısa etiket, ad, varsa rekor, tek cümle, düğme. Teknik bilgi (soru sayısı, bölüm) yok. Tema paketinin düğmesi ara sayfa olmadan oyunu başlatır */
var PSAPKA = { tarih: 'kavuk', yemek: 'asci' };   /* tema portresinin şapkası (Cag.HAT) */
var PATI = ['.cbbc......cbbc.', 'cbbbbc....cbbbbc', 'bbbbbb....bbbbbb', 'bdbbdb....bdbbdb', '.cccc......cccc.'], PATIC = { b: '#f4e7cd', c: '#d9c3a3', d: '#8a6a55' };
function pixUrl(rows, col){
  var c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; var g = c.getContext('2d');
  rows.forEach(function(r, y){ for(var x = 0; x < r.length; x++) if(col[r[x]]){ g.fillStyle = col[r[x]]; g.fillRect(x, y, 1, 1); } });
  return c.toDataURL();
}
function pfox(sapka, sag){
  return '<div class="pfox' + (sag ? ' sag' : '') + '" aria-hidden="true">' + (sapka ? '<img class="pf-hat pf-' + sapka + '" alt="" src="' + Cag.hatCanvas(sapka).toDataURL() + '">' : '') +
    '<img class="pf-face" alt="" src="' + ICON_URL + '"><img class="pf-paws" alt="" src="' + pixUrl(PATI, PATIC) + '"></div>';
}
function packCards(){
  var h = '<div class="pgrid">', k = 0;
  function kart(c, id, tag, ad, line, dugme, sapka){
    return '<article class="pcard' + (id ? '' : ' soon') + '" style="--c:' + c + '">' + pfox(sapka, k++ % 2) + '<div class="tag" style="color:' + c + '">' + esc(tag) + '</div><h3>' + esc(ad) + '</h3>' +
      (id ? rekor(id) : '') + '<p>' + esc(line) + '</p>' + dugme + '</article>';
  }
  PACKS.forEach(function(pk){
    if(pk.gizli) return;   /* gizli paket listede görünmez; soruları günlük/sınırsız havuzda gelir, #paket-<id> ile yine açılır */
    h += kart(pk.color, pk.id, pk.tag, pk.name, pk.line, '<button class="pbtn" data-pack="' + esc(pk.id) + '" style="background:' + pk.color + '">' + esc(pk.cta) + ' &gt;</button>', PSAPKA[pk.id]);
  });
  [['Şehirler ve Coğrafya', '81 İL', '81 ilde pasaportsuz bir tur.']].forEach(function(c){
    h += kart('#6b7a99', '', c[1], c[0].toLocaleUpperCase('tr-TR'), c[2], '<button class="pbtn" disabled>YAKINDA</button>', '');
  });
  return h + '</div>';
}
var STYLE_PACKS = '<style>' +
'.pgrid{display:grid;grid-template-columns:1fr;gap:120px 18px;padding-top:108px}@media(min-width:720px){.pgrid{grid-template-columns:1fr 1fr}}' +
'.pcard{position:relative;background:var(--panel);border:4px solid var(--c);box-shadow:6px 6px 0 #000;padding:30px 16px 16px;min-width:0}' +
'.pcard h3{font-size:15px;margin:8px 0}.pcard p{margin:8px 0 16px;color:var(--ink)}' +
'.pcard.soon{border-style:dashed}.pcard.soon .pfox{filter:grayscale(1) brightness(.75)}.pcard.soon .pbtn{background:var(--panel2);color:var(--dim);border-color:var(--line)}' +
/* portre: yüz kartın üstünde, patiler kenarın üstünde; şapka yüzün tepesinde */
'.pfox{position:absolute;bottom:calc(100% - 8px);left:18px;width:100px;pointer-events:none;line-height:0}.pfox.sag{left:auto;right:18px}' +
'.pfox img{image-rendering:pixelated;display:block}.pf-face{width:100%;height:auto}' +
'.pf-paws{position:absolute;left:12%;bottom:-10px;width:76%;height:auto}' +
'.pf-hat{position:absolute;left:50%;transform:translateX(-50%);width:64%;height:auto;bottom:72%}.pf-asci{width:50%;bottom:70%}' +
'@media(max-width:520px){.pgrid{gap:100px 18px;padding-top:90px}.pfox{width:80px}}' +
'.rekor{font-family:var(--f-pix);font-size:11px;margin:8px 0 0;text-shadow:1px 1px 0 #000}' +
'</style>';

/* tema kartında rekor: o pakette gidilen en uzun yol (puan metreyle orantılı: en iyi skorun yolu); uzadıkça gri > sarı > turuncu > kırmızı */
function rekor(id){
  var m = -1; Object.keys(S.best || {}).forEach(function(k){ if(k === id || k.indexOf(id + ':') === 0) m = Math.max(m, S.best[k].depth || 0); });
  if(m < 0) return '';
  return '<div class="rekor" style="color:' + (m >= 400 ? '#ff4a3a' : m >= 250 ? '#ff9a3c' : m >= 100 ? '#ffd23f' : '#8a97b5') + '">REKOR: ' + m + (Mutfak.has(id) ? ' PUAN' : ' m') + '</div>';
}
/* tema paketi: tüm paketten rastgele 7 soru */
function startTema(pk, back){
  var pi = PACKS.indexOf(pk), havuz = PROMPTS.filter(function(p){ return p.pack === pi; });
  startGame({mode:'paket', title:pk.name, sub:'7 rastgele soru', prompts:shuffle(havuz, Math.random).slice(0, 7), key:'p:' + pk.id, bestKey:pk.id, back:back, color:pk.color});
}

function bindPacks(){
  app.querySelectorAll('[data-pack]').forEach(function(b){ b.addEventListener('click', function(){
    sfxClick(); var id = b.getAttribute('data-pack');
    var pk = PACKS.filter(function(x){ return x.id === id; })[0];
    if(pk && pk.gunluk === false){ startTema(pk, 'paketler'); return; }   /* tema paketi: ara sayfa yok, doğrudan oyun */
    location.hash = 'paket-' + id;
  }); });
}

/* ana sayfa: manzaranın üstünde büyük başlık; tek tıkla günlük (YOLA ÇIK); bugün oynandıysa düğme ikiye bölünür (SONUCU GÖR + sayaç | SONSUZ);
   altında yolculuk numarası ve ARŞİV / FARKLI PATİKALAR (/ SINIRSIZ PATİKA); en altta nasıl oynanır ve nadirlik. Bugün oynandıysa tilki uyur */
var DAY1 = Date.UTC(2026, 11, 10);   /* Yolculuk #1 */
function dayNo(ds){ var p = ds.split('-'); return Math.round((Date.UTC(+p[0], p[1] - 1, +p[2]) - DAY1) / 864e5) + 1; }
function hms(s){ return [s / 3600, s % 3600 / 60, s % 60].map(function(x){ return ('0' + Math.floor(x)).slice(-2); }).join(':'); }
VIEWS.ana = function(){
  Stage.show(true);
  var ds = istDate(), done = S.daily[ds];
  var h = STYLE_COMMON + '<style>' +
  '.hm{text-align:center}.hm.out,.hfox.out{animation:hmout .55s cubic-bezier(.55,0,.95,.55) forwards}@keyframes hmout{to{transform:translateX(-125vw)}}' +
  '.hero{min-height:calc(100vh - 90px);display:flex;flex-direction:column;align-items:center;gap:14px;padding:clamp(24px,9vh,110px) 0 24px}' +
  '.hm h1{font-size:clamp(44px,9vw,96px);color:var(--acc);letter-spacing:6px;text-shadow:5px 5px 0 #000;margin:4px 0 0;line-height:1}' +
  '.hplay{width:min(92vw,600px);margin-top:clamp(12px,4vh,40px)}' +
  '.hbig{display:block;width:100%;font-size:18px;padding:24px 16px;letter-spacing:2px}' +
  '.hsplit{display:flex;gap:12px}.hsplit .pbtn{flex:1;padding:16px 10px}.hsplit b{display:block;font-size:14px;margin-bottom:10px}.hsplit span{display:block;font-family:var(--f-body);font-size:20px}' +
  '.hsplit .hres{background:rgba(6,17,13,.85);color:#fff;border-color:#3fae6b}.hsplit .hres span{color:#9cc7a8}.hsplit #dUnl{flex:0 0 38%}.hsplit #dUnl b{margin:0;line-height:1.6}' +
  '.hunder{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}' +
  '.hno{font-family:var(--f-pix);font-size:9px;color:#cfe8d6;text-shadow:2px 2px 0 #000;letter-spacing:1px}.hno em{font-style:normal;color:#6fe39a}' +
  '.hlinks{display:flex;gap:8px;flex-wrap:wrap}' +
  '.hlk{font-family:var(--f-pix);font-size:9px;color:#cfe8d6;background:rgba(6,17,13,.8);border:2px solid #2e5a52;padding:12px;min-height:44px;cursor:pointer}.hlk:hover{background:var(--panel2)}' +
  '.hhow{font-family:var(--f-pix);font-size:10px;color:#eaf6ee;background:none;border:0;text-shadow:2px 2px 0 #000,0 0 10px rgba(0,0,0,.9);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px;padding:14px;cursor:pointer}.hhow:hover{color:var(--acc)}' +
  '.hfold{position:relative;z-index:4;background:#06110d;border-top:4px solid #2e5a52;padding:30px 12px 36px}' +
  '.hfold h2{font-size:14px;color:var(--acc);letter-spacing:2px;margin:0 0 18px}' +
  '.hgrid{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;max-width:900px;margin:0 auto 30px}.hgrid:last-child{margin-bottom:0}' +
  '.hstep{flex:1 1 220px;max-width:280px;background:#0c2230;border:3px solid #2e5a52;padding:16px 14px;font-size:20px;color:#dfeee4}' +
  '.hstep b{display:block;font-family:var(--f-pix);font-size:22px;color:var(--acc);margin-bottom:8px}' +
  '.htier{flex:1 1 150px;max-width:200px;border:3px solid var(--c);background:#0c2230;padding:12px 8px}' +
  '.htier i{display:block;width:18px;height:18px;margin:0 auto 8px;background:var(--c);box-shadow:3px 3px 0 #000}' +
  '.htier b{display:block;font-family:var(--f-pix);font-size:10px;color:var(--c);margin-bottom:6px}.htier span{font-size:19px;color:#cfe8d6}' +
  '.hfox{position:fixed;left:20%;top:82vh;transform:translate(-50%,-100%);z-index:3;pointer-events:none}.hfox .buddy{position:static}.hfox .b-sleep{position:relative}' +
  '@media(max-width:520px){.hunder{justify-content:center}.hlinks{justify-content:center}.hno{width:100%}.hsplit b{font-size:12px}.hsplit span{font-size:18px}}' +
  '</style>';
  h += '<div class="hfox" id="hfox">' + buddyHtml(done ? 'sleep' : 'rest') + '</div><section class="hm" id="hm"><div class="hero"><h1>TİLKİ</h1><div class="hplay">';
  if(done){
    h += '<div class="hsplit"><button class="pbtn hres" id="dSee"><b>SONUCU GÖR</b><span>sonraki yolculuğa <i id="hcd">' + hms(secsToMidnight()) + '</i></span></button>' +
      '<button class="pbtn" id="dUnl"><b>SINIRSIZ PATİKA &gt;</b></button></div>';
  } else {
    h += '<button class="pbtn hbig" id="dGo">YOLA ÇIK &gt;</button>';
  }
  h += '<div class="hunder"><div class="hno">YOLCULUK #' + dayNo(ds) + (done ? ' · <em>TAMAMLANDI</em>' : '') + '</div><div class="hlinks">' +
    '<button class="hlk" data-go="arsiv">ARŞİV</button><button class="hlk" data-go="paketler">FARKLI PATİKALAR</button>' +
    (done ? '' : '<button class="hlk" id="dUnl">SINIRSIZ PATİKA</button>') + '</div></div></div>' +
    '<button class="hhow" id="hhow">NASIL OYNANIR?</button></div>' +
    '<div class="hfold" id="nasil"><h2>NASIL OYNANIR</h2><div class="hgrid">' +
    '<div class="hstep"><b>1</b>Her gün yeni bir yolculuk: 7 soru. Her soruya ' + QSEC + ' saniye.</div>' +
    '<div class="hstep"><b>2</b>Doğru ama az bilinen bir cevap yaz.</div>' +
    '<div class="hstep"><b>3</b>Cevap ne kadar nadirse tilki o kadar uzağa gider: ' + TIERI[1] + ' ' + MET[1] + '&nbsp;m\'den ' + TIERI[4] + ' ' + MET[4] + '&nbsp;m\'ye.</div>' +
    '<div class="hstep"><b>4</b>PAS GEÇ, yanlış cevap ya da süre dolması yol kazandırmaz.</div>' +
    '<div class="hstep"><b>5</b>En nadiri ' + TIERI[5] + ': ' + MET[5] + '&nbsp;m. Yalnızca günlük yolculukta sayılır.</div></div>' +
    '<h2>NADİRLİK</h2><div class="hgrid">' + [1, 2, 3, 4, 5].map(function(t){
      return '<div class="htier" style="--c:' + TIERC[t] + '"><i></i><b>' + TIERI[t] + '</b><span>' + TIERN[t].toLocaleLowerCase('tr-TR') + ' · ' + MET[t] + ' m</span></div>';
    }).join('') + '</div></div></section>';
  app.innerHTML = h;
  /* yeni güne sayaç; gün dönünce sayfa yenilenir, sayfadan çıkınca durur */
  if(done){
    var tm = setInterval(function(){
      var e = $('hcd');
      if(!e) return clearInterval(tm);
      if(istDate() !== ds){ clearInterval(tm); render(); return; }
      e.textContent = hms(secsToMidnight());
    }, 1000);
  }
  /* yola çıkarken ana sayfa sola akar, yol geceye iner; ilk soru belirir */
  function slideOut(fn){
    var hm = $('hm'); sfxClick();
    if(!hm || hm.classList.contains('out')) return;
    hm.querySelectorAll('button').forEach(function(x){ x.disabled = true; });
    hm.classList.add('out'); $('hfox').classList.add('out'); Stage.setAlt(0, .55);
    setTimeout(function(){ if(document.body.contains(hm)) fn(); }, 570);
  }
  if($('dGo')) $('dGo').addEventListener('click', function(){ slideOut(function(){ startDaily(ds, true); }); });
  if($('dSee')) $('dSee').addEventListener('click', function(){ sfxClick(); showStored(ds); });
  $('dUnl').addEventListener('click', function(){ slideOut(function(){ startUnlimited(true); }); });
  $('hhow').addEventListener('click', function(){ $('nasil').scrollIntoView({behavior:'smooth'}); });
  app.querySelectorAll('[data-go]').forEach(function(x){ x.addEventListener('click', function(){ sfxClick(); location.hash = x.getAttribute('data-go'); }); });
};
function startDaily(ds, fromHome){ startGame({mode:'gunluk', title:'GÜNLÜK PATİKA', sub:fmtDate(ds, true), prompts:dailyPrompts(ds), key:'d:' + ds, date:ds, back:'ana', fromHome:fromHome}); }
function showStored(ds){
  var d = S.daily[ds]; if(!d) return;
  var ps = dailyPrompts(ds);
  var ans = d.ans.map(function(a){ return {input:a[0], name:a[1], tier:a[2], pts:PTS[a[2]], m:MET[a[2]]}; });
  G = { mode:'gunluk', title:'GÜNLÜK PATİKA', sub:fmtDate(ds, true), prompts:ps, i:7, ans:ans, phase:'done', key:'d:' + ds, date:ds, back:'ana', stored:true };
  if(location.hash === '#oyun') render(); else location.hash = 'oyun';
}

/* paketler */
VIEWS.paketler = function(){
  app.innerHTML = STYLE_COMMON + STYLE_PACKS + '<section class="sec"><h2>FARKLI PATİKALAR</h2><p class="muted" style="margin-top:0">Günlüğün dışında konuya göre patikalar.</p>' + packCards() + '</section>';
  bindPacks();
};
VIEWS.paket = function(h){
  var id = h.slice(6), pi = -1;
  PACKS.forEach(function(p, i){ if(p.id === id) pi = i; });
  if(pi < 0){ location.hash = 'paketler'; return; }
  var pk = PACKS[pi];
  var out = STYLE_COMMON + '<style>.sgrid{display:grid;gap:16px}.scard{border-color:' + pk.color + '}.scard h3{font-size:14px;margin:6px 0 8px}.scard .row2{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:12px}.bestl{font-family:var(--f-pix);font-size:10px;color:var(--green);line-height:1.7}</style>';
  out += '<p class="crumb"><button id="cb">&lt; FARKLI PATİKALAR</button></p>' +
    '<section class="sec"><div style="display:flex;gap:16px;align-items:center;margin-bottom:18px">' + packIcon(pk.id, pk.color, 6) +
    '<div><div class="tag" style="color:' + pk.color + '">' + esc(pk.tag) + '</div><h1 style="font-size:20px;margin-top:8px">' + esc(pk.name) + '</h1><p class="muted" style="margin:6px 0 0">' + esc(pk.line) + '</p></div></div><div class="sgrid">';
  /* tema paketi ("gunluk": false): bölüm yok, her oyunda tüm paketten rastgele 7 soru; soru sayısı 7'nin katı olmak zorunda değil */
  var tema = pk.gunluk === false, havuz = PROMPTS.filter(function(p){ return p.pack === pi; });
  if(tema){ var tb = S.best[pk.id];
    out += '<div class="card scard"><div class="tag muted">' + havuz.length + ' SORU</div><h3>RASTGELE 7 SORU</h3>' +
      '<div class="muted">Her oyunda paketin tüm sorularından rastgele 7 soru gelir.</div><div class="row2">' +
      '<button class="pbtn" data-rnd style="background:' + pk.color + '">OYNA &gt;</button>' +
      (tb ? '<span class="bestl">EN İYİ: ' + tb.score + ' PUAN · ' + tb.depth + ' m</span>' : '') + '</div></div>'; }
  if(!tema) pk.sections.forEach(function(sec, si){
    var b = S.best[pk.id + ':' + si];
    out += '<div class="card scard"><div class="tag muted">BÖLÜM ' + (si + 1) + ' · ' + sec.prompts.length + ' SORU</div><h3>' + esc(sec.title.toLocaleUpperCase('tr-TR')) + '</h3>' +
      '<div class="muted">' + sec.prompts.length + ' soru, her oyunda hepsi sırayla gelir.</div><div class="row2">' +
      '<button class="pbtn" data-sec="' + si + '" style="background:' + pk.color + '">OYNA &gt;</button>' +
      (b ? '<span class="bestl">EN İYİ: ' + b.score + ' PUAN · ' + b.depth + ' m</span>' : '') + '</div></div>';
  });
  out += '</div></section>';
  app.innerHTML = out;
  $('cb').addEventListener('click', function(){ location.hash = 'paketler'; });
  app.querySelectorAll('[data-sec]').forEach(function(b){ b.addEventListener('click', function(){
    sfxClick(); var si = +b.getAttribute('data-sec');
    startGame({mode:'paket', title:pk.name, sub:'Bölüm ' + (si + 1) + ' · ' + pk.sections[si].title, prompts:pk.sections[si].bps, key:'p:' + pk.id + ':' + si, bestKey:pk.id + ':' + si, back:'paket-' + pk.id, color:pk.color});
  }); });
  if(tema) app.querySelector('[data-rnd]').addEventListener('click', function(){
    sfxClick(); startTema(pk, 'paket-' + pk.id);
  });
};

/* arşiv */
VIEWS.arsiv = function(){
  var today = istDate(), h = STYLE_COMMON + '<style>.arow{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.arow .pbtn{font-size:10px;padding:10px 12px}.ad{font-size:22px}</style><section class="sec"><h2>ESKİ PATİKALAR</h2><p class="muted" style="margin-top:0">Geçmiş günlerin patikalarını yeniden yürü. Her gün için ilk tamamlanan sonuç kaydedilir.</p>';
  for(var n = 1; n <= 30; n++){
    var ds = addDays(today, -n), d = S.daily[ds];
    h += '<div class="card arow"><div><div class="ad">' + esc(fmtDate(ds, true)) + '</div><div class="muted">' + (d ? d.tiers.map(function(t){ return TIEREMO[t]; }).join('') + ' ' + d.score + ' puan · ' + d.depth + ' m' : 'henüz oynanmadı') + '</div></div>' +
      '<div style="display:flex;gap:8px">' + (d ? '<button class="pbtn alt" data-see="' + ds + '">SONUÇ</button>' : '') + '<button class="pbtn" data-play="' + ds + '">' + (d ? 'TEKRAR' : 'OYNA') + '</button></div></div>';
  }
  app.innerHTML = h + '</section>';
  app.querySelectorAll('[data-play]').forEach(function(b){ b.addEventListener('click', function(){ sfxClick(); var ds = b.getAttribute('data-play'); startGame({mode:'gunluk', title:'ESKİ PATİKA', sub:fmtDate(ds, true), prompts:dailyPrompts(ds), key:'d:' + ds, date:ds, back:'arsiv'}); }); });
  app.querySelectorAll('[data-see]').forEach(function(b){ b.addEventListener('click', function(){ sfxClick(); showStored(b.getAttribute('data-see')); if(G) G.back = 'arsiv'; }); });
};

/* günlüğüm */
VIEWS.gunluk = function(){
  var best = 0, deep = 0, rare = 0, names = [];
  S.games.forEach(function(g){ if(g.score > best) best = g.score; if(g.depth > deep) deep = g.depth; });
  for(var k in S.found){ rare += S.found[k].length; S.found[k].forEach(function(x){ names.push(x); }); }
  var h = STYLE_COMMON + '<style>.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}@media(min-width:720px){.stats{grid-template-columns:repeat(4,1fr)}}.stat b{display:block;font-family:var(--f-pix);font-size:18px;color:var(--yellow);margin-bottom:8px}.chip{display:inline-block;border:3px solid var(--line);background:var(--panel2);padding:4px 10px;margin:0 8px 8px 0}.lrow{display:flex;justify-content:space-between;gap:10px;border-bottom:3px solid var(--line);padding:8px 0;flex-wrap:wrap}</style>' +
    '<section class="sec"><h2>GÜNLÜĞÜM · PATİKA DEFTERİ</h2><div class="stats">' +
    '<div class="card stat"><b>' + S.nGames + '</b>tamamlanan oyun</div><div class="card stat"><b>' + best + '</b>en yüksek puan</div>' +
    '<div class="card stat"><b>' + deep + ' m</b>en uzun yürüyüş</div><div class="card stat"><b>' + rare + '</b>bulunan nadir cevap</div></div></section>';
  h += '<section class="sec"><h2>BULUNAN NADİR CEVAPLAR</h2>' + (names.length ? names.slice(-40).reverse().map(function(x){ return '<span class="chip">' + esc(x) + '</span>'; }).join('') : '<p class="muted">Nadir ya da çok nadir bir cevap bulunca burada birikir.</p>') + '</section>';
  h += '<section class="sec"><h2>SON OYUNLAR</h2><div class="card">' + (S.games.length ? S.games.slice(-12).reverse().map(function(g){ return '<div class="lrow"><span>' + esc(g.label) + '</span><span class="muted">' + g.tiers.map(function(t){ return TIEREMO[t]; }).join('') + ' ' + g.score + ' puan · ' + g.depth + ' m</span></div>'; }).join('') : '<p class="muted" style="margin:0">Henüz oyun yok.</p>') + '</div></section>';
  app.innerHTML = h;
};

/* SSS */
VIEWS.sss = function(){
  var q = [
    ['Puan nasıl hesaplanır?', 'Her cevabın bir nadirlik seviyesi vardır: yaygın 1, tanıdık 3, nadir 6, çok nadir 10 puan. Cevabın listede yoksa ya da pas geçersen 0 puan alırsın. Yedi sorunun toplamı en çok 70 puandır.'],
    ['Cevabım doğru ama "listede yok" dedi. Neden?', 'Her sorunun elle hazırlanmış bir cevap listesi var. Doğru olup listede bulunmayan cevaplar 0 puan alır. Cevap listeleri zamanla genişletilir.'],
    ['Nadirlik seviyeleri nasıl belirlendi?', 'Bu sürümde seviyeler oyuncu verisinden değil, hazırlayanın tahmininden gelir: bir cevabın kaç kişinin aklına ilk gelebileceği düşünülerek yaygından çok nadire sıralanmıştır.'],
    ['Yazım hatası yapsam olur mu?', 'Büyük küçük harf, noktalı ve noktasız i, ş ğ ç ö ü gibi harfler ve boşluklar önemli değil. Uzun cevaplarda bir iki harflik hatalar da kabul edilir.'],
    ['Günlük patika herkese aynı mı?', 'Evet. Her gün İstanbul saatiyle gece yarısında yedi yeni soru seçilir ve o gün herkes aynı soruları görür.'],
    ['Süre var mı?', 'Evet, her soruya 25 saniyen var. Süre dolarken tilki uyur; süre bitince yazdığın cevap gönderilir, hiçbir şey yazmadıysan o sorudan 0 puan alırsın.'],
    ['Kayıtlarım nerede duruyor?', 'Sonuçların, günlüğün ve açtığın cevaplar yalnızca bu tarayıcıda saklanır. Başka cihaza taşınmaz. Çark menüsündeki "Kayıtları sil" ile silebilirsin.'],
    ['Arkadaşlarla oynayabilir miyim?', 'Arkadaş listesi ve parti modu henüz yok, yakında.']
  ];
  app.innerHTML = STYLE_COMMON + '<style>.faq{margin-bottom:14px}.faq h3{font-size:11px;color:var(--yellow);margin-bottom:8px}.faq p{margin:0}</style><section class="sec"><h2>SIK SORULAN SORULAR</h2>' + q.map(function(x){ return '<div class="card faq"><h3>' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p></div>'; }).join('') + '</section>';
};

/* kayıtlar (menüdeki "Kayıtları sil") */
VIEWS.ayarlar = function(){
  app.innerHTML = STYLE_COMMON + '<section class="sec"><h2>KAYITLAR</h2><div class="card" style="display:grid;gap:16px">' +
    '<div><p class="muted" style="margin:0 0 10px">Tüm sonuçlarını, günlüğünü, en iyi puanlarını ve anonim cihaz kimliğini bu tarayıcıdan siler. Ayarların korunur.</p><button class="pbtn alt" id="wipe">KAYITLARI SİL</button></div></div></section>';
  var armed = false;
  $('wipe').addEventListener('click', function(){
    if(!armed){ armed = true; $('wipe').textContent = 'EMİN MİSİN? TEKRAR BAS'; $('wipe').style.borderColor = 'var(--red)'; return; }
    S.daily = {}; S.best = {}; S.games = []; S.found = {}; S.nGames = 0; S.cihaz = ''; save(); $('wipe').textContent = 'SİLİNDİ'; armed = false;
  });
};
