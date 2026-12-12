/* ---------- mutfak (YEMEK teması) ----------
   Yolculuk yok: tilki ekranın ortasında iki ayağı üstünde büyük bakır tencereyi karıştırır. Kodla çizilen piksel, #fox içinde ayrı tuval (cv);
   bu temada tilki sprite'ı gizlenir, arka plan gece ormanında sabit kalır (Stage). Doğru cevap açılınca seviyesine göre tencerenin çevresinde
   havada malzemeler büyüyle belirir (LIST: yaygın 1 soğan ... çok nadir 4, biri safran; pas/yanlışta yok), sırayla tencereye süzülür,
   her biri girince baloncuk patlar (sfxPop). Her şey Stage'in saatinden (T) hesaplanır. */
var Mutfak = (function(){
  var W = 140, H = 60, CX = 70, RIM = 41;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'kit';
  var g = cv.getContext('2d'), items = [];
  function r(x, y, w, h, c){ g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function hash(n){ var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  function line(x0, y0, x1, y1, w, c){ var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for(var i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); }
  function ell(cx, cy, rx, ry, c){ for(var d = -ry; d <= ry; d++){ var hw = Math.round(rx * Math.sqrt(1 - (d / (ry + .5)) * (d / (ry + .5)))); r(cx - hw, cy + d, hw * 2 + 1, 1, c); } }
  function map(rows, pal, x, y){ rows.forEach(function(row, j){ for(var i = 0; i < row.length; i++){ var c = pal[row[i]]; if(c) r(x + i, y + j, 1, 1, c); } }); }

  /* ayakta tilki, sprite'larla aynı palet (fox-*.png): baş bekleme karesinden (Cag.head), başında aşçı şapkası; gövde, kollar ve kuyruk kodla.
     Gövde satır satır: sırtta gölge, ortada turuncu, önde krem göğüs; ışık sağ üstten (sprite gibi dış çizgi yok) */
  var FP = { e: '#e4722c', f: '#c85422', g: '#f29242', i: '#9e3c1c', b: '#f4e7cd', c: '#d9c3a3', d: '#422823' }, CU = ['#f0a060', '#b8642a', '#7a3a18', '#3a1a0a'], SOUP = '#d8682a';
  function body(){
    for(var y = 20; y <= RIM; y++){ var u = (y - 20) / (RIM - 20), L = CX - 6 - Math.round(u * 6), R = CX + 6 + Math.round(u * 4);
      r(L, y, R - L + 1, 1, FP.e); r(L, y, 2, 1, FP.i); r(L + 2, y, 1, 1, FP.f); r(R, y, 1, 1, FP.g);
      var bx = CX + 1 - Math.round(u * 2), bw = 5 + Math.round(u * 2); r(bx, y, bw, 1, y > RIM - 4 ? FP.c : FP.b); r(bx, y, 1, 1, FP.c); }
  }
  function tail(T){   // tencerenin ve gövdenin arkasında, solda sallanır; ucu krem
    for(var j = 0; j < 14; j++){ var x = CX - 8 - j * 1.1, y = RIM - 3 - j * j / 16 + Math.sin(T * 2.2 + j * .3) * j / 7, w = j < 3 ? 4 : j < 11 ? 5 : 4;
      r(x - 1, y, w, 3, j > 10 ? FP.b : FP.e); r(x - 1, y + 2, w, 1, j > 10 ? FP.c : FP.f); if(j > 3 && j < 11) r(x + w - 2, y, 1, 1, FP.g); }
  }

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
    tail(T); body(); Cag.head(g, CX - 10, 3, 1, 'asci');
    ell(CX, RIM, 21, 3, CU[3]); ell(CX, RIM, 19, 2, SOUP); r(CX - 12, RIM - 2, 18, 1, '#f08a40');   // ağız ve çorba
    for(k = 0; k < 5; k++){ var q = (T * (.5 + hash(k) * .5) + hash(k + 9)) % 1, bx = CX - 14 + hash(k + 3) * 28;   // çorbada baloncuklar
      if(q < .8) r(bx, RIM - 1, q < .4 ? 1 : 2, 1, '#ffb070'); else { r(bx - 1, RIM - 2, 1, 1, '#ffe0b0'); r(bx + 2, RIM - 2, 1, 1, '#ffe0b0'); } }
    var tip = [CX + c * 8, RIM - 1], gr = [CX - 2 + c * 4, 32 + Math.sin(a)];   // kepçe: ucu çorbada daire çizer, patiler sapta
    line(gr[0] + (gr[0] - tip[0]) * .3, gr[1] - (tip[1] - gr[1]) * .3, tip[0], tip[1], 2, '#a8743a');
    line(CX - 5, 25, CX - 8, 30, 2, FP.i); line(CX - 8, 30, gr[0], gr[1], 2, FP.f);            // arkadaki kol gölgede, patiler koyu (sprite'taki ayaklar gibi)
    line(CX + 4, 25, CX + 8, 30, 2, FP.e); line(CX + 8, 30, gr[0] + 1, gr[1] + 2, 2, FP.e); r(CX + 4, 25, 2, 1, FP.g);   // öndeki kol, omzunda ışık
    r(gr[0] - 1, gr[1] - 1, 3, 3, FP.d); r(gr[0], gr[1] + 2, 3, 3, FP.d);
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
  /* arka plan: gece mutfağı, Scene katmanlarıyla (Stage çağ manzarası gibi çizer; kamera kıpırdamaz). Duvar sabit (sky): sıva, karo,
     solda raf ve kavanozlar, altında asılı bakır tavalar; sağda ay görünen pencere. Zemin (gr) patika satırında başlayan dama döşeme */
  var bg = null, bgKey = '';
  function scene(SW, SH, VW){   // VW: ekranın görünen genişliği (süsler bunun içinde kalır)
    if(bgKey === SW + 'x' + SH + 'x' + VW) return bg;
    function mk(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function pen(c){ var x = c.getContext('2d'); return function(X, Y, w, h, col){ x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }; }
    var u = SH / 300, PY = Math.round(SH * .795), sky = mk(SW, SH), p = pen(sky), rn = mulberry(31), i, x, y;
    var TT = PY - Math.round(34 * u), t = Math.max(3, Math.round(5 * u)), k = Math.min(u, VW / 240);   // k: süs ölçeği (dar ekranda küçülür)
    for(y = 0; y < TT; y++) p(0, y, SW, 1, y % Math.round(18 * u) < 1 ? '#40261f' : y < TT * .5 ? '#3a241e' : '#462b22');   // sıva, hafif bantlı
    p(0, TT - 3 * u, SW, 3 * u, '#2a1810');                                                                                   // karo üstü pervaz
    for(y = TT, i = 0; y < PY; y += t, i++) for(x = i % 2 ? -t : 0; x < SW; x += t * 2){ p(x, y, t * 2 - 1, t - 1, '#2c5e5a'); p(x, y, t * 2 - 1, 1, '#3d7a72'); }
    for(y = TT; y < PY; y += t) p(0, y + t - 1, SW, 1, '#163634');
    p(0, PY - 4 * u, SW, 4 * u, '#2a1810'); p(0, PY, SW, SH - PY, '#2a1810');                                                  // süpürgelik
    // pencere (sağ): gece göğü, ay, yıldızlar, haç kayıt, pervaz ve saksı
    var ww = 52 * k, wh = 50 * k, wx = VW * .8 - ww / 2, wy = TT - 66 * k;
    p(wx - 4 * k, wy - 4 * k, ww + 8 * k, wh + 8 * k, '#5a3a22'); p(wx, wy, ww, wh, '#16224a'); p(wx, wy + wh * .6, ww, wh * .4, '#1e2e5c');
    for(i = 0; i < 14; i++) p(wx + rn() * ww, wy + rn() * wh * .7, 1, 1, '#e8f1ff');
    var MR = Math.round(7 * k); for(y = -MR; y <= MR; y++){ var mw = Math.sqrt(MR * MR - y * y); p(wx + ww * .7 - mw, wy + wh * .3 + y, mw * 2, 1, '#f4ecc0'); }
    p(wx + ww * .7 - 2 * k, wy + wh * .3 - 3 * k, 3 * k, 2 * k, '#d8cc98');
    p(wx + ww / 2 - 1.5 * k, wy, 3 * k, wh, '#5a3a22'); p(wx, wy + wh / 2 - 1.5 * k, ww, 3 * k, '#5a3a22');
    p(wx - 7 * k, wy + wh + 4 * k, ww + 14 * k, 4 * k, '#6a4428'); p(wx - 7 * k, wy + wh + 8 * k, ww + 14 * k, k, '#2a1810');
    p(wx + 8 * k, wy + wh - 4 * k, 10 * k, 8 * k, '#b0582a'); p(wx + 8 * k, wy + wh - 4 * k, 10 * k, 2 * k, '#d07a40');
    [[-2, -12], [3, -15], [8, -11], [5, -8], [0, -7]].forEach(function(l){ p(wx + 13 * k + l[0] * k, wy + wh - 4 * k + l[1] * k, 3 * k, 4 * k, '#3e8a3a'); });
    // raf (sol): kavanozlar ve baharat; altında askı çubuğu, bakır tavalar ve kepçe
    var sx = VW * .05, sy = TT - 40 * k, sw = 70 * k;
    p(sx, sy, sw, 4 * k, '#6a4428'); p(sx, sy + 4 * k, sw, k, '#2a1810'); p(sx + 4 * k, sy + 4 * k, 3 * k, 8 * k, '#4a2e1a'); p(sx + sw - 7 * k, sy + 4 * k, 3 * k, 8 * k, '#4a2e1a');
    [['#c8d8d0', '#e0a030', 12], ['#c8d8d0', '#8a3a2a', 16], ['#b08a5a', null, 10], ['#c8d8d0', '#d8d0b0', 14], ['#3a6a3a', null, 18], ['#c8d8d0', '#c84a2a', 11]].forEach(function(j, n){
      var jx = sx + 4 * k + n * 11 * k, jh = j[2] * k;
      p(jx, sy - jh, 8 * k, jh, j[0]); if(j[1]) p(jx + k, sy - jh * .7, 6 * k, jh * .7 - k, j[1]); p(jx + k, sy - jh - 2 * k, 6 * k, 2 * k, '#7a4a2a'); p(jx + k, sy - jh + k, k, jh - 3 * k, 'rgba(255,255,255,.35)'); });
    var ry = sy + 14 * k; p(sx, ry, sw, 2 * k, '#8a8a92');
    [[8, 11], [30, 14], [56, 9]].forEach(function(t2){ var cx = sx + t2[0] * k, R = t2[1] * k;   // tavalar: kanca, sap, gövde
      p(cx, ry, k, 3 * k, '#8a8a92'); p(cx - k, ry + 3 * k, 3 * k, 6 * k, '#4a2e1a');
      for(var d = -R; d <= R; d++){ var hw = Math.sqrt(R * R - d * d); p(cx - hw, ry + 9 * k + R + d, hw * 2, 1, d < -R * .5 ? '#e89a5a' : '#c0642a'); }
      p(cx - R * .5, ry + 9 * k + R * .6, R * .4, k, '#f0b878'); });
    p(sx + 44 * k, ry, k, 20 * k, '#a8a8b0'); p(sx + 42 * k, ry + 20 * k, 5 * k, 3 * k, '#a8a8b0');   // kepçe
    // zemin: patika satırından aşağı dama döşeme (k = 1 katmanı; mutfakta kamera durur)
    var RW = Math.round(SH * 1.78), gh = Math.ceil(SH * .54), gr = mk(RW, gh), q = pen(gr), m = Math.ceil(SH * .013), ts = Math.max(4, Math.round(12 * u));
    q(0, 0, RW, m, '#2a1810');
    for(y = m, i = 0; y < gh; y += ts, i++) for(x = (i % 2) * ts; x < RW; x += ts * 2){ q(x - ts, y, ts, ts, '#6a4a36'); q(x, y, ts, ts, '#4a3226'); q(x, y, ts, 1, '#5a3e2e'); }
    q(0, m, RW, 2, 'rgba(0,0,0,.45)');
    var E = mk(RW, 1);
    bg = [{ sky: sky, far: E, mid: E, gr: gr, near: E, fgd: '#140a06' }]; bg.push(bg[0]); bgKey = SW + 'x' + SH + 'x' + VW;
    return bg;
  }
  return { W: W, H: H, cv: cv, has: function(id){ return id === 'yemek'; }, cook: cook, draw: draw, scene: scene, clear: function(){ items = []; } };
})();
