/* ---------- veri ---------- */
var DATA = JSON.parse(document.getElementById('data').textContent);
var PROMPTS = [], PACKS = DATA.packs;
PACKS.forEach(function(pk, pi){ pk.sections.forEach(function(sec, si){ sec.bps = sec.prompts.map(function(p, qi){
  var bp = buildPrompt(p, DATA.sozluk); bp.pack = pi; bp.sec = si; bp.qi = qi; bp.id = pk.id + ':' + si + ':' + qi; bp.kimlik = p.kimlik; PROMPTS.push(bp); return bp; }); }); });
/* günlük/sınırsız havuz: "gunluk": false paketler (temalar) girmez, yalnızca kendi patikasında oynanır; geçmiş günler kaymasın */
var HAVUZ = PROMPTS.filter(function(p){ return PACKS[p.pack].gunluk !== false; });
/* havuzda bir paketten en çok CAP soru: az paket varken sınır yok (tek paketle günlük 7 soruyu doldurur) */
var CAP = PACKS.filter(function(pk){ return pk.gunluk !== false; }).length >= 4 ? 2 : 7;
/* puan = yol (metre). 5: Albino Tilki, editörün seçimi, yalnızca bugünün günlük patikasında (G.secki) */
var PTS = [0,20,40,75,100,200], MET = PTS;
var TIERN = ['LİSTEDE YOK','YAYGIN','TANIDIK','NADİR','ÇOK NADİR','EDİTÖRÜN SEÇİMİ'];
/* seviye adları: content/nadirlik.json (adlar.seviye_0..5); build gömer */
var TIERI = (/*@@ADLAR@@*/null).map(function(x){ return x.toLocaleUpperCase('tr-TR'); });
var TIERC = ['#8a97b5','#c98a4a','#7f8cff','#ffd23f','#b6ff5a','#fff4ea'];
var TIEREMO = ['⬛','🍂','🫐','🍄','✨','🦊'];
var RANKS = [[0,'Yolunu Kaybetmiş'],[100,'Patika Çaylağı'],[200,'İz Sürücü'],[300,'Orman Gezgini'],[400,'Gece Bekçisi'],[500,'Kurnaz Tilki'],[600,'Orman Ruhu']];
function rankOf(s){ var r = RANKS[0][1]; RANKS.forEach(function(x){ if(s >= x[0]) r = x[1]; }); return r; }

/* ---------- yardımcılar ---------- */
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function $(id){ return document.getElementById(id); }
var app = $('app');

/* ---------- depolama ---------- */
var KEY = 'nadir.v1';
var S = { sound: true, daily: {}, best: {}, games: [], found: {}, nGames: 0, opt: {}, cihaz: '' };
var OPT0 = { low: false, link: false, veri: true };
try { var raw = localStorage.getItem(KEY); if(raw){ var o = JSON.parse(raw); if(o && typeof o === 'object'){ for(var k in S) if(o[k] !== undefined) S[k] = o[k]; } } } catch(e){}
if(!S.opt || typeof S.opt !== 'object') S.opt = {};
for(var ok in OPT0) if(typeof S.opt[ok] !== 'boolean') S.opt[ok] = OPT0[ok];
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }

/* ---------- cevap toplama (gerçek nadirlik) ----------
 * UC boşken hiç istek gitmez. Hukuk (KVKK) onayı alınmadan doldurma. Sunucu: server/ (Turhost PHP + MySQL).
 * Gönderim yalnızca sayfa UC ile aynı alan adındayken (tilkigame.com) ve oyuncu VERİ PAYLAŞIMI'nı kapatmadıysa olur. */
var UC = ''; /* toplama ucu, ör. https://tilkigame.com/api */
function ucOn(){ try { return !!UC && location.hostname === new URL(UC).hostname; } catch(e){ return false; } }
/* Güncel seviyeler: sunucunun gece işi (server/api/gece.php) seviye.json yazar; yalnızca UC ile aynı alan adında okunur.
 * Biçim: {gun, sorular:{kimlik:{cevapAnahtari:seviye}}}. Okunamazsa içerik dosyalarındaki seviyeler kalır. Kilitli (1!) cevaba dokunulmaz. */
var SEVGUN = ''; /* okunan seviye.json'un günü; bugünün günlük patikası başlarken eskiyse yeniden okunur */
function seviyeYukle(){
  if(!ucOn() || !window.fetch) return;
  fetch(UC + '/seviye.json', {cache:'no-cache'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    var sq = d && d.sorular; if(!sq || typeof sq !== 'object') return;
    SEVGUN = String(d.gun || '');
    PROMPTS.forEach(function(bp){ var q = sq[bp.kimlik] || {}; bp.entries.forEach(function(e){
      if(e.t0 === undefined) e.t0 = e.tier; /* içerik seviyesi */
      var t = q[nKey(e.name)]; e.tier = !e.kilit && t >= 1 && t <= 4 && t === (t | 0) ? t : e.t0; }); });
  }).catch(function(){});
}
seviyeYukle();
function cihaz(){
  if(!/^[0-9a-f]{32}$/.test(S.cihaz || '')){ var b = new Uint8Array(16); crypto.getRandomValues(b); S.cihaz = Array.prototype.map.call(b, function(x){ return (x < 16 ? '0' : '') + x.toString(16); }).join(''); save(); }
  return S.cihaz;
}
function sendRecord(bp, input, entry, sec, tier){
  if(!ucOn() || !S.opt.veri || !bp.kimlik || !navigator.sendBeacon) return;
  var md = G.mode === 'gunluk' ? (G.date === istDate() ? 'gunluk' : 'arsiv') : G.mode;
  var rec = { v:1, gun:G.date || istDate(), soru:bp.kimlik, mod:md, anahtar:nKey(input).slice(0, 60), cevap:entry ? nKey(entry.name) : '', seviye:entry ? tier : 0, sure:Math.round(Math.min(600, Math.max(0, sec)) * 10) / 10, cihaz:cihaz() };
  try { navigator.sendBeacon(UC + '/c', JSON.stringify(rec)); } catch(e){}
}

/* ---------- ses ---------- */
var AC = null;
function beep(freq, dur, type, delay, to){
  if(!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if(AC.state === 'suspended') AC.resume();
    var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'square'; o.frequency.value = freq; if(to) o.frequency.exponentialRampToValueAtTime(to, t + dur);   /* to: sesin kaydığı frekans */
    g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch(e){}
}
function sfxTier(t){
  if(t === 0){ beep(150, .18, 'sawtooth'); return; }
  var base = [0,330,392,523,659,784][t]; beep(base, .09); beep(base * 1.5, .12, 'square', .09); if(t >= 3) beep(base * 2, .16, 'square', .2);
}
function sfxClick(){ beep(440, .05); }
function sfxPop(){ beep(380, .09, 'sine', 0, 1500); }   /* tencereye düşen malzeme: baloncuk patlaması */

/* ---------- piksel çizim ---------- */
function pix(map, pal, sc){
  var h = map.length, w = map[0].length, r = '';
  for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){ var c = map[y][x]; if(c !== '.' && pal[c]) r += '<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+pal[c]+'"/>'; }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+(w*sc)+'" height="'+(h*sc)+'" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'+r+'</svg>';
}
/*@@STAGE@@*/
var ICON = {
  genel: ['..kkkkkk..','.kk....kk.','.kk....kk.','......kk..','.....kk...','....kk....','....kk....','..........','....kk....','....kk....'],
  tarih: ['kkkkkkkkkk','.kkkkkkkk.','..k.kk.k..','..k.kk.k..','..k.kk.k..','..k.kk.k..','..k.kk.k..','..k.kk.k..','.kkkkkkkk.','kkkkkkkkkk'],
  yemek: ['...k..k...','..k..k....','...k..k...','..........','kkkkkkkkkk','.kkkkkkkk.','.kkkkkkkk.','.kkkkkkkk.','..kkkkkk..','..k....k..'],
  kilit: ['...kkkk...','..k....k..','..k....k..','.kkkkkkkk.','.kyyyyyyk.','.kyykkyyk.','.kyykkyyk.','.kyyyyyyk.','.kkkkkkkk.','..........']
};
function packIcon(id, color, sc){
  var m = ICON[id] || ICON.genel;
  return pix(m, {k:color,w:'#ffffff',b:color,c:'#06110d',y:color}, sc);
}
var GEAR = ['.....kkk.....','.kk..kkk..kk.','.kkkkkkkkkkk.','..kkkkkkkkk..','..kkk...kkk..','kkkk.....kkkk','kkkk.....kkkk','kkkk.....kkkk','..kkk...kkk..','..kkkkkkkkk..','.kkkkkkkkkkk.','.kk..kkk..kk.','.....kkk.....'];
$('menuBtn').innerHTML = pix(GEAR, {k:'#eafbe8'}, 2);
$('logo').innerHTML = '<img class="ico" src="' + ICON_URL + '" width="36" height="36" alt="">';

/* ---------- tarih ve günlük seçim ---------- */
function istDate(){ return new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Istanbul', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date()); }
function addDays(ds, n){ var p = ds.split('-').map(Number); return new Date(Date.UTC(p[0], p[1]-1, p[2] + n)).toISOString().slice(0,10); }
function fmtDate(ds, long){ var p = ds.split('-').map(Number); var d = new Date(Date.UTC(p[0], p[1]-1, p[2]));
  return d.toLocaleDateString('tr-TR', {timeZone:'UTC', day:'numeric', month:'long', year:'numeric', weekday: long ? 'long' : undefined}); }
/* mobil başlık için kısa tarih: "11 Ara 2026" */
function shortDate(ds){ var p = ds.split('-').map(Number); return new Date(Date.UTC(p[0], p[1]-1, p[2])).toLocaleDateString('tr-TR', {timeZone:'UTC', day:'numeric', month:'short', year:'numeric'}); }
function xmur(str){ var h = 1779033703 ^ str.length; for(var i = 0; i < str.length; i++){ h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function(){ h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; }; }
function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function seeded(seedStr){ return mulberry(xmur(seedStr)()); }
function shuffle(arr, rnd){ var a = arr.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pickSeven(seedStr){
  var sh = shuffle(HAVUZ, seeded(seedStr)), cnt = {}, out = [];
  for(var i = 0; i < sh.length && out.length < 7; i++){ var p = sh[i]; if((cnt[p.pack] || 0) < CAP){ cnt[p.pack] = (cnt[p.pack] || 0) + 1; out.push(p); } }
  return out;
}
function dailyPrompts(ds){ return pickSeven('nadir|' + ds); }
function secsToMidnight(){
  var parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Istanbul', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false}).formatToParts(new Date());
  var v = {}; parts.forEach(function(p){ v[p.type] = parseInt(p.value, 10) % 24; });
  return 86400 - (v.hour * 3600 + v.minute * 60 + v.second);
}
function untilMidnight(){
  var left = secsToMidnight();
  return Math.floor(left / 3600) + ' sa ' + Math.floor(left % 3600 / 60) + ' dk';
}

/* ---------- oyun durumu ---------- */
var G = null;
function startGame(o){ if(o.mode === 'gunluk' && o.date === istDate() && SEVGUN !== o.date) seviyeYukle(); G = { mode:o.mode, title:o.title, sub:o.sub, prompts:o.prompts, i:0, ans:[], phase:'ask', key:o.key, bestKey:o.bestKey, date:o.date, back:o.back || 'ana', fromHome:!!o.fromHome, secki:o.mode === 'gunluk' && o.date === istDate() }; if(location.hash === '#oyun') render(); else location.hash = 'oyun'; }
function totals(ans){ var s = 0, m = 0; ans.forEach(function(a){ s += a.pts; m += a.m; }); return {score:s, depth:m}; }

