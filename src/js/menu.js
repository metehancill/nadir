/* ---------- menü ---------- */
var MENU = [
  ['Günlük patika', 'ana', ''], ['Eski patikalar', 'arsiv', ''], ['Farklı patikalar', 'paketler', ''], ['Sınırsız', '*unl', 'karışık 7 soru'],
  ['Parti', null, 'yakında'], ['Günlüğüm', 'gunluk', ''], ['Arkadaşlar', null, 'yakında'], ['Kayıtları sil', 'ayarlar', ''], ['SSS', 'sss', '']
];
$('menuList').innerHTML = MENU.map(function(m, i){ return '<button class="mi" data-i="' + i + '"' + (m[1] ? '' : ' disabled') + '><span>' + esc(m[0]) + '</span>' + (m[2] ? '<small>' + esc(m[2]) + '</small>' : '') + '</button>'; }).join('');
$('menuList').addEventListener('click', function(ev){
  var b = ev.target.closest('.mi'); if(!b || b.disabled) return;
  var m = MENU[+b.getAttribute('data-i')]; sfxClick();
  if(m[1] === '*unl'){ closeMenu(); startUnlimited(); } else { if(location.hash.slice(1) === m[1]) render(); else location.hash = m[1]; closeMenu(); }
});
/* ayar anahtarları */
var OPTS = [
  ['snd', 'SES', 'Oyun sesleri ve efektler.'],
  ['low', 'DÜŞÜK GÜÇ MODU', 'Daha hafif arka plan: daha az piksel, daha az parçacık. Tilki ve soru animasyonları açık kalır.'],
  ['link', 'PAYLAŞIM BAĞLANTISI', 'Paylaştığın sonucun altına Tilki bağlantısı ekler.']
].concat(ucOn() ? [['veri', 'VERİ PAYLAŞIMI', 'Cevapların adsız olarak sayılır; gerçek nadirlik bundan hesaplanır. Ad, e-posta ya da konum gönderilmez.']] : []);
function optOn(k){ return k === 'snd' ? S.sound : S.opt[k]; }
function paintOpts(){
  $('optList').innerHTML = OPTS.map(function(o){ var on = optOn(o[0]); return '<div class="opt"><div><b>' + o[1] + '</b><small>' + o[2] + '</small></div><button class="sw' + (on ? ' on' : '') + '" data-opt="' + o[0] + '" role="switch" aria-checked="' + on + '" aria-label="' + o[1] + '">' + (on ? 'AÇIK' : 'KAPALI') + '</button></div>'; }).join('');
}
$('optList').addEventListener('click', function(ev){
  var b = ev.target.closest('.sw'); if(!b) return;
  var k = b.getAttribute('data-opt');
  if(k === 'snd') S.sound = !S.sound; else S.opt[k] = !S.opt[k];
  save(); paintOpts(); sfxClick(); if(k === 'low') Stage.refresh();
  var nb = $('optList').querySelector('[data-opt="' + k + '"]'); if(nb) nb.focus();
});
paintOpts();
function openMenu(){ $('ovl').classList.add('on'); $('menuBtn').setAttribute('aria-expanded', 'true'); var f = $('optList').querySelector('button'); if(f) f.focus(); }
function closeMenu(){ $('ovl').classList.remove('on'); $('menuBtn').setAttribute('aria-expanded', 'false'); }
$('menuBtn').addEventListener('click', openMenu);
$('ovlX').addEventListener('click', closeMenu);
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeMenu(); });
$('brand').addEventListener('click', function(){ if(location.hash.slice(1) === 'ana' || !location.hash) render(); else location.hash = 'ana'; });

render();
setInterval(function(){ var nx = $('nxt'); if(nx) nx.textContent = untilMidnight(); }, 30000);
setInterval(function(){ if((location.hash.slice(1) || 'ana') === 'ana' && !$('ovl').classList.contains('on')){ var d = document.querySelector('.dmeta span:last-child'); if(d) d.textContent = 'yeni patikaya ' + untilMidnight(); } }, 30000);
