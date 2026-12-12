/* ---------- mutfak (YEMEK teması) ----------
   Yolculuk yok: tilki ekranın ortasında iki ayağı üstünde büyük bakır tencereyi karıştırır. Kodla çizilen piksel, #fox içinde ayrı tuval (cv);
   bu temada tilki sprite'ı gizlenir, arka plan gece ormanında sabit kalır (Stage). Doğru cevap açılınca seviyesine göre tencerenin çevresinde
   havada malzemeler büyüyle belirir (LIST: yaygın 1 soğan ... çok nadir 4, biri safran; pas/yanlışta yok), sırayla tencereye süzülür,
   her biri girince baloncuk patlar (sfxPop). Her şey Stage'in saatinden (T) hesaplanır. */
var Mutfak = (function(){
  var W = 140, H = 48, CX = 70, RIM = 29;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'kit';
  var g = cv.getContext('2d'), items = [];
  function r(x, y, w, h, c){ g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function hash(n){ var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  function line(x0, y0, x1, y1, w, c){ var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for(var i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); }
  function ell(cx, cy, rx, ry, c){ for(var d = -ry; d <= ry; d++){ var hw = Math.round(rx * Math.sqrt(1 - (d / (ry + .5)) * (d / (ry + .5)))); r(cx - hw, cy + d, hw * 2 + 1, 1, c); } }
  function map(rows, pal, x, y){ rows.forEach(function(row, j){ for(var i = 0; i < row.length; i++){ var c = pal[row[i]]; if(c) r(x + i, y + j, 1, 1, c); } }); }

  /* ayakta tilki, önden: sol yarı yazılır, sağ yarı aynası (kulak, göz, beyaz yanak ve ağız, turuncu gövde, beyaz göğüs) */
  var FOX = ['.k........', '.kk.......', '.kok......', '.kpok.....', '.kppokkkkk', '.kppoooooo', '..kooooooo', '..kooooooo', '.koookhkoo', '.koookkkoo', '.kowwwoooo', '..kwwwwwww', '...kwwwwww',
    '....kwwwwk', '.....kwwww', '......kkkk', '....koowww', '...kooowww', '..koooowww', '..koooowww', '..koooowww', '..koooowww', '..koooowww', '..koooowww', '..koooowww', '..koooowww', '..koooowww']
    .map(function(s){ return s + s.split('').reverse().join(''); });
  var FP = { o: '#e8742a', k: '#1e1208', p: '#f0a080', w: '#f6ecd8', h: '#ffffff' }, ARM = '#9a3e12', CU = ['#f0a060', '#b8642a', '#7a3a18', '#3a1a0a'], SOUP = '#d8682a';

  /* malzemeler (7x7) ve seviyeye göre hangileri belirir */
  var ING = {
    sogan: [['...g...', '...g...', '..vvv..', '.vVvvv.', '.vVvvv.', '.vvvvv.', '..vvv..'], { g: '#7ac04a', v: '#a8487a', V: '#d88ab0' }],
    domates: [['..g.g..', '...g...', '.rrrrr.', 'rRrrrrr', 'rRrrrrr', 'rrrrrrr', '.rrrrr.'], { g: '#4a9a3a', r: '#d83a2a', R: '#ff8a6a' }],
    biber: [['......s', '.....s.', '...ggg.', '..gGgg.', '.gGgg..', 'gGgg...', 'gg.....'], { s: '#5a3a1a', g: '#3aa040', G: '#8ee070' }],
    havuc: [['....GG.', '...G.G.', '...oo..', '..oOo..', '..oo...', '.oo....', '.o.....'], { G: '#4fb83a', o: '#f08a24', O: '#ffc070' }],
    mantar: [['..rrr..', '.rwrrr.', 'rrrrwrr', 'rrrrrrr', '..www..', '..wWw..', '..www..'], { r: '#c84a2a', w: '#f2e8d0', W: '#d8c8a8' }],
    sarimsak: [['...s...', '...w...', '..www..', '.wwWww.', 'wwWwWww', 'wwWwWww', '.wwwww.'], { s: '#8a9a5a', w: '#f4f0e4', W: '#c8bfa8' }],
    safran: [['.r...r.', '..r.r..', '.pprpp.', 'pPpppPp', '.ppppp.', '...g...', '...g...'], { r: '#e02a1a', p: '#8a4ad0', P: '#c08af0', g: '#4a9a3a' }]
  };
  var LIST = [[], ['sogan'], ['domates', 'biber'], ['havuc', 'mantar', 'sarimsak'], ['domates', 'mantar', 'sarimsak', 'safran']];
  var SLOT = [[-40, -14], [40, -12], [-54, -1], [54, 1]];   // tencerenin çevresinde, havada (merkez: CX, RIM)
  function spr(k, x, y){ map(ING[k][0], ING[k][1], Math.round(x) - 3, Math.round(y) - 3); }
  function star(x, y, q, c){ var L = Math.round(5 * Math.sin(Math.PI * q)); r(x - L, y, L * 2 + 1, 1, c); r(x, y - L, 1, L * 2 + 1, c); r(x, y, 1, 1, '#ffffff'); }

  /* seviyeye göre malzemeleri sıraya koy; dönen: son malzeme tencereye girene kadar süre (sn) */
  function cook(tier, T){
    var L = LIST[Math.min(4, tier)] || [];
    items = items.filter(function(it){ return T < it.land + .6; });
    L.forEach(function(k, i){ items.push({ k: k, x: CX + SLOT[i][0], y: RIM + SLOT[i][1], lx: CX + (i % 2 ? 5 : -5), a: T + i * .15, f: T + 1 + i * .55, land: T + 1.5 + i * .55, c: TIERC[tier], pop: false }); });
    return L.length ? 1.5 + (L.length - 1) * .55 : 0;
  }
  function draw(T){
    var a = T * 3.4, c = Math.cos(a), k, j;
    g.clearRect(0, 0, W, H);
    for(j = 0; j < 9; j++) r(CX + 15 + j * .9 + Math.sin(T * 2.2) * j / 4, 25 - j * 1.6, 4, 3, j > 6 ? FP.w : FP.o);   // kuyruk, tencerenin arkasından sallanır
    map(FOX, FP, CX - 10, 2);
    ell(CX, RIM, 21, 3, CU[3]); ell(CX, RIM, 19, 2, SOUP); r(CX - 12, RIM - 2, 18, 1, '#f08a40');   // ağız ve çorba
    for(k = 0; k < 5; k++){ var q = (T * (.5 + hash(k) * .5) + hash(k + 9)) % 1, bx = CX - 14 + hash(k + 3) * 28;   // çorbada baloncuklar
      if(q < .8) r(bx, RIM - 1, q < .4 ? 1 : 2, 1, '#ffb070'); else { r(bx - 1, RIM - 2, 1, 1, '#ffe0b0'); r(bx + 2, RIM - 2, 1, 1, '#ffe0b0'); } }
    var tip = [CX + c * 8, RIM - 1], gr = [CX - 2 + c * 4, 20 + Math.sin(a)];   // kepçe: ucu çorbada daire çizer, patiler sapta
    line(gr[0] + (gr[0] - tip[0]) * .3, gr[1] - (tip[1] - gr[1]) * .3, tip[0], tip[1], 2, '#a8743a');
    line(CX - 7, 18, gr[0], gr[1], 2, ARM); line(CX + 6, 18, gr[0] + 1, gr[1] + 2, 2, ARM);
    r(gr[0] - 1, gr[1] - 1, 3, 3, FP.o); r(gr[0], gr[1] + 2, 3, 3, FP.o);
    items.forEach(function(it, n){   // belirir (büyü ışıltısı), havada süzülür, sırası gelince tencereye kavis çizerek iner
      var t = T - it.a; if(t < 0) return;
      if(T < it.f){
        if(!(t < .2 && Math.floor(t * 20) % 2)) spr(it.k, it.x, it.y + Math.round(Math.sin(T * 4 + n)));
        if(t < .45) star(it.x, it.y, t / .45, it.c); else if(hash(Math.floor(T * 8) + n) > .7) r(it.x - 5 + hash(n + Math.floor(T * 8) * 3) * 10, it.y - 5, 1, 1, it.c);
      } else if(T < it.land){ var p = (T - it.f) / (it.land - it.f), e = p * p; spr(it.k, it.x + (it.lx - it.x) * e, it.y + (RIM + 3 - it.y) * e - 9 * Math.sin(Math.PI * p)); }
    });
    for(var y = RIM + 1; y < H - 2; y++){ var u = (y - RIM - 1) / (H - RIM - 4), hw = Math.round(20 + 2 * Math.sin(u * 2.4) - (u > .8 ? (u - .8) * 25 : 0));   // tencerenin önü (malzeme arkasında kaybolur)
      r(CX - hw, y, hw * 2 + 1, 1, CU[1]); r(CX - hw + 2, y, 3, 1, CU[0]); r(CX + hw - 5, y, 5, 1, CU[2]); r(CX - hw, y, 1, 1, CU[3]); r(CX + hw, y, 1, 1, CU[3]); }
    r(CX - 21, RIM + 1, 43, 1, CU[0]); r(CX - 21, RIM + 2, 43, 1, CU[3]); r(CX - 19, RIM + 8, 39, 1, CU[2]);
    r(CX - 25, RIM + 2, 4, 3, CU[3]); r(CX + 22, RIM + 2, 4, 3, CU[3]); r(CX - 13, H - 2, 4, 2, CU[3]); r(CX + 10, H - 2, 4, 2, CU[3]);   // kulplar, ayaklar
    for(k = 0; k < 3; k++){ var sq = (T * .5 + k / 3) % 1; g.globalAlpha = (1 - sq) * .45; r(CX - 10 + k * 10 + Math.sin(T * 2 + k * 2) * 2, RIM - 3 - sq * 20, 1, 2, '#e8eef4'); }   // buhar
    g.globalAlpha = 1;
    items.forEach(function(it, n){   // tencereye girdi: baloncuk patlar, çorba sıçrar
      var t = T - it.land; if(t < 0 || t > .6) return;
      if(!it.pop){ it.pop = true; sfxPop(); }
      if(t < .25){ var rr = 2 + t * 16; r(it.lx - rr, RIM - 2, 1, 1, '#ffe0b0'); r(it.lx + rr, RIM - 2, 1, 1, '#ffe0b0'); r(it.lx, RIM - 2 - rr / 2, 1, 1, '#ffe0b0'); }
      for(k = 0; k < 7; k++) r(it.lx + (hash(n * 7 + k) - .5) * 40 * t, RIM - 1 - (25 + hash(k + n) * 25) * t + 90 * t * t, 1, 1, k % 2 ? '#ffb070' : SOUP);
    });
  }
  return { W: W, H: H, cv: cv, has: function(id){ return id === 'yemek'; }, cook: cook, draw: draw, clear: function(){ items = []; } };
})();
