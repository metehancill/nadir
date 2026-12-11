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

function packCards(){
  var h = '<div class="pgrid">';
  PACKS.forEach(function(pk, pi){
    if(pk.gizli) return;   /* gizli paket listede görünmez; soruları günlük/sınırsız havuzda gelir, #paket-<id> ile yine açılır */
    var n = 0; pk.sections.forEach(function(s){ n += s.prompts.length; });
    h += '<article class="pcard" style="--c:' + pk.color + '"><div class="pic">' + packIcon(pk.id, pk.color, 5) + '</div>' +
      '<div class="ptxt"><div class="tag" style="color:' + pk.color + '">' + esc(pk.tag) + '</div><h3>' + esc(pk.name) + '</h3>' +
      '<div class="muted">' + n + ' soru · ' + pk.sections.length + ' bölüm</div><p>' + esc(pk.line) + '</p>' +
      '<button class="pbtn" data-pack="' + esc(pk.id) + '" style="background:' + pk.color + '">' + esc(pk.cta) + ' &gt;</button></div></article>';
  });
  [['Yemek ve Mutfak','LEZZET DURAĞI','tencere kaynıyor, sorular geliyor'],['Şehirler ve Coğrafya','81 İL','pasaportsuz bir tur']].forEach(function(c){
    h += '<article class="pcard soon" style="--c:#6b7a99"><div class="pic">' + packIcon('kilit', '#9cc7a8', 5) + '</div><div class="ptxt"><div class="tag" style="color:#8fa9d1">' + c[1] + '</div><h3>' + c[0].toLocaleUpperCase('tr-TR') + '</h3><div class="muted">yakında</div><p>' + c[2] + '</p></div></article>';
  });
  return h + '</div>';
}
var STYLE_PACKS = '<style>' +
'.pgrid{display:grid;grid-template-columns:1fr;gap:18px}@media(min-width:720px){.pgrid{grid-template-columns:1fr 1fr}}' +
'.pcard{display:flex;gap:14px;background:var(--panel);border:4px solid var(--c);box-shadow:6px 6px 0 #000;padding:16px;min-width:0}' +
'.pcard .pic{flex:none;padding-top:4px}.pcard .ptxt{min-width:0}.pcard h3{font-size:15px;margin:8px 0}.pcard p{margin:6px 0 14px;color:var(--ink)}' +
'.pcard.soon{border-style:dashed;opacity:.75}' +
'</style>';

function bindPacks(){
  app.querySelectorAll('[data-pack]').forEach(function(b){ b.addEventListener('click', function(){ sfxClick(); location.hash = 'paket-' + b.getAttribute('data-pack'); }); });
}

/* ana sayfa: tam ekran manzara üstünde tek kutu, tek büyük düğme, üç küçük bağlantı */
VIEWS.ana = function(){
  Stage.show(true);
  var ds = istDate(), done = S.daily[ds];
  var h = STYLE_COMMON + '<style>' +
  '.hm{min-height:calc(100vh - 100px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;text-align:center;padding:96px 0 20px}' +
  '.hm.out{animation:hmout .55s cubic-bezier(.55,0,.95,.55) forwards}@keyframes hmout{to{transform:translateX(125vw)}}' +
  '.hbox{position:relative;width:min(94vw,540px);background:rgba(7,20,31,.88);border:4px solid #2e5a52;box-shadow:6px 6px 0 rgba(0,0,0,.6);padding:24px 18px 20px}' +
  '.hbox h1{font-size:30px;color:var(--acc);letter-spacing:3px;text-shadow:3px 3px 0 #000}' +
  '.hbox .l1{font-size:26px;margin:12px 0 4px}.hbox .l2{font-size:21px;color:#9cc7a8;margin:0}' +
  '.dmeta{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 16px;color:var(--dim);font-size:19px;margin:12px 0 16px}' +
  '.dres{font-family:var(--f-pix);font-size:10px;line-height:1.8;color:var(--green);margin:0 0 14px}' +
  '.hbtn{width:100%;font-size:14px;padding:18px 16px}' +
  '.hlinks{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:min(94vw,540px)}' +
  '.hlinks .pbtn{font-size:10px;padding:11px 12px;background:rgba(7,20,31,.88)}.hlinks .pbtn:hover{background:var(--panel2)}' +
  '</style>';
  h += '<section class="hm" id="hm"><div class="hbox">' + buddyHtml('walk') + '<h1>TİLKİ</h1>' +
    '<p class="l1">Herkes ana yoldan gider. Sen patikayı bul.</p>' +
    '<p class="l2">7 soru · her soruya 25 sn · nadir cevap seni daha yükseğe çıkarır</p>' +
    '<div class="dmeta"><span>' + esc(fmtDate(ds, true)) + '</span><span>yeni patikaya ' + untilMidnight() + '</span></div>';
  if(done){
    h += '<div class="dres">BUGÜN TAMAMLADIN: ' + done.score + ' PUAN · ' + done.depth + ' m<br>' + done.tiers.map(function(x){ return TIEREMO[x]; }).join('') + '</div><button class="pbtn hbtn" id="dSee">SONUCU GÖR</button>';
  } else {
    h += '<button class="pbtn hbtn" id="dGo">GÜNLÜK PATİKAYA GİR &gt;</button>';
  }
  h += '</div><div class="hlinks">' + (done ? '<button class="pbtn alt" id="dGo">TEKRAR OYNA</button>' : '') +
    '<button class="pbtn alt" data-go="arsiv">ESKİ PATİKALAR</button><button class="pbtn alt" data-go="paketler">FARKLI PATİKALAR</button><button class="pbtn alt" id="dUnl">SINIRSIZ</button></div></section>';
  app.innerHTML = h;
  /* oyuna girerken ana sayfa sağa kayar, rakım geceye iner; oyun soldan kayarak gelir */
  function slideOut(fn){
    var hm = $('hm'); sfxClick();
    if(!hm || hm.classList.contains('out')) return;
    hm.querySelectorAll('button').forEach(function(x){ x.disabled = true; });
    hm.classList.add('out'); Stage.setAlt(0, .55);
    setTimeout(function(){ if(document.body.contains(hm)) fn(); }, 570);
  }
  $('dGo').addEventListener('click', function(){ slideOut(function(){ startDaily(ds, true); }); });
  if($('dSee')) $('dSee').addEventListener('click', function(){ sfxClick(); showStored(ds); });
  $('dUnl').addEventListener('click', function(){ slideOut(function(){ startUnlimited(true); }); });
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
  pk.sections.forEach(function(sec, si){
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
