/* ---------- tema ekranları: çağ yolculuğu ----------
   Bir tema paketinin (CAG[paket id]) oyununda orman yerine çağ manzaraları çizilir: her soru bir çağ, SONRAKİ SORU'da tilki
   bir sonraki çağa yürür (soru i = çağ i % çağ sayısı). Manzara KODLA çizilir (harici görsel yok); tilkiye çağın şapkası takılır.
   Her çağ: ad (HUD'da bölge adı), ciz (Scene ile aynı katmanlar: sky, far, mid, gr, near), sapka (piksel harita), fgd (alttaki koyulaşma).
   Gökyüzü ekran genişliğinde (SW) sabit; far/mid kesintisiz tekrarlanan RW (= SH * 1.78) şeritleri, konumlar RW oranı, sabit boyutlar u = SH / 300 ile ölçeklenir: her çözünürlükte aynı kompozisyon. */
var Cag = (function(){
  function mk(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function pen(g){ return function(x, y, w, h, c){ g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }; }
  function lerp(a, b, t){ var p = function(s){ return [1, 3, 5].map(function(i){ return parseInt(s.substr(i, 2), 16); }); }, A = p(a), B = p(b);
    return 'rgb(' + A.map(function(v, i){ return Math.round(v + (B[i] - v) * t); }).join(',') + ')'; }
  /* bantlı (8-bit) dikey geçiş */
  function bands(r, W, stops, y0, y1, n){
    for(var y = Math.round(y0); y < y1; y++){
      var t = Math.max(0, Math.floor((y - y0) / (y1 - y0) * n) / (n - 1)), k = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(k));
      r(0, y, W, 1, lerp(stops[i], stops[i + 1], k - i));
    }
  }
  var TAU = 6.2832;
  function disc(g, x, y, rr, c){ g.fillStyle = c; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  /* patika şeridi: RW genişliğinde, yatayda tekrarlanır; patika m satırında başlar (Scene.ground ile aynı ölçüler) */
  function strip(SH, fn){
    var RW = Math.round(SH * 1.78), gh = Math.ceil(SH * .54), c = mk(RW, gh), m = Math.ceil(SH * .013), th = Math.round(SH * .05);
    fn(pen(c.getContext('2d')), RW, gh, m, th, mulberry(11));
    return c;
  }

  function misir(SW, SH){
    var RW = Math.round(SH * 1.78), sky = mk(SW, SH), far = mk(RW, SH), mid = mk(RW, SH), g = sky.getContext('2d'), r = pen(g), rn = mulberry(7), u = SH / 300, PY = Math.round(SH * .795), HZ = PY - Math.round(SH * .2), i, x;
    // gökyüzü (sabit)
    bands(r, SW, ['#1c2a5c', '#3f4f8a', '#c9705a', '#f2a65a', '#ffe2a0'], 0, HZ, 9);
    var sx = SW * .72, sy = HZ - 30 * u;
    for(var rr = 22; rr > 0; rr -= 4) disc(g, sx, sy, rr * u, rr > 12 ? 'rgba(255,230,160,.18)' : '#fff1c2');
    for(i = 0; i < 40; i++) r(rn() * SW, rn() * HZ * .35, 1, 1, '#e8e4ff');
    // uzak (0.1 x): kum tepeleri, piramitler, sfenks
    r = pen(far.getContext('2d'));
    for(x = 0; x < RW; x++){ var dh = (6 + 4 * Math.sin(x / RW * TAU * 5) + 3 * Math.sin(x / RW * TAU * 13)) * u; r(x, HZ - dh, 1, dh, '#d99a5c'); }
    function pyr(cx, h, lit, shd){ for(var k = 0; k < h; k++){ var line = k % 4 === 3, y = HZ - h + k; r(cx - k - 1, y, k + 1, 1, line ? shd : lit); r(cx, y, k + 1, 1, line ? '#7a5428' : shd); } }
    pyr(RW * .64, Math.round(SH * .23), '#f0c87e', '#b07c3e'); pyr(RW * .80, Math.round(SH * .17), '#e9bf74', '#a97438');
    pyr(RW * .90, Math.round(SH * .09), '#e3b66c', '#a06d33'); pyr(RW * .12, Math.round(SH * .07), '#dcae66', '#9a6a33');
    // sfenks: yatan gövde, başında çizgili örtü
    var bx = RW * .2, by = HZ, s = function(X, Y, w, h, c){ r(bx + X * u, by + Y * u, w * u, h * u, c); };
    s(0, -5, 28, 5, '#c8954f'); s(2, -7, 18, 2, '#c8954f'); s(28, -2, 8, 2, '#b8853f'); s(20, -15, 8, 10, '#c8954f');
    s(18, -16, 9, 3, '#d9a862'); s(18, -13, 3, 8, '#b07c3e'); s(26, -11, 2, 1, '#6b4422'); s(27, -8, 1, 2, '#9a6a33');
    // orta (0.45 x): Nil, yeşil kıyı, sazlar, çöl, palmiyeler
    r = pen(mid.getContext('2d'));
    var NH = Math.round(SH * .045), BK = HZ + NH;
    r(0, HZ, RW, NH, '#2f6f9e');
    for(i = 0; i < 70; i++) r(rn() * RW, HZ + 1 + rn() * (NH - 2), 3 + rn() * 5, 1, rn() > .5 ? '#7fb6d6' : '#f7c27a');
    r(0, BK, RW, 3 * u, '#5f8a3a');
    for(x = 0; x < RW; x += 2 + Math.floor(rn() * 3)) r(x, BK - 3 - rn() * 3, 1, 5, '#4e7a2e');
    bands(r, RW, ['#e2b06a', '#d39b55'], BK + 3 * u, SH, 4);
    for(i = 0; i < 60; i++) r(rn() * RW, BK + 4 * u + rn() * (PY - BK - 6 * u), 2, 1, '#c78c49');
    function palm(px, base, h){
      h *= u;
      for(var k = 0; k < h; k++) r(px + Math.round(Math.sin(k / 5 / u) * 1.5 * u), base - k, 2 * u, 1, k % 3 ? '#7a5228' : '#5e3d1c');
      var tx = px + Math.round(Math.sin(h / 5 / u) * 1.5 * u), ty = base - h;
      [[-1, -.3], [1, -.3], [-1, .25], [1, .25], [-.5, -.8], [.6, -.8]].forEach(function(d){
        for(var j = 0; j < 10 * u; j++) r(tx + d[0] * j, ty + d[1] * j + j * j / (14 * u), 2 * u, 1, j > 6 * u ? '#3f7a2c' : '#4f9a36'); });
    }
    [[.06, 22], [.27, 18], [.55, 24], [.93, 20]].forEach(function(p){ palm(RW * p[0], BK + 2 * u, p[1]); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      r(0, m, RW, th, '#f3d49a'); r(0, m, RW, 1, '#c79a5a'); r(0, m + th - 1, RW, 1, '#c79a5a');
      for(var k = 0; k < RW * .25; k++) r(rn() * RW, m + 1 + rn() * (th - 2), 2, 1, rn() > .5 ? '#e0b877' : '#fff0c6');
      bands(r, RW, ['#d8a35c', '#a8703a', '#6e4626'], m + th, gh, 6);
      r(0, m + th, RW, 2, 'rgba(60,30,10,.45)');                         // patika kenar gölgesi
      // patika kenarında yarı gömülü kum taşı blokları ve çömlekler
      [[.12, 0], [.38, 1], [.61, 0], [.83, 1]].forEach(function(b){ var X = b[0] * RW, Y = m + th - 2 * u;
        if(b[1]){ r(X, Y - 4 * u, 6 * u, 5 * u, '#b06a3a'); r(X + u, Y - 5 * u, 4 * u, u, '#8a4f28'); r(X + u, Y - 3 * u, u, 2 * u, '#d08a50'); }
        else { r(X, Y - 3 * u, 10 * u, 4 * u, '#c9a36a'); r(X, Y - 3 * u, 10 * u, u, '#e6c98e'); r(X + 4 * u, Y - 3 * u, u, 4 * u, '#9a7442'); } });
      for(k = 0; k < RW / 14; k++){ var X = rn() * RW, Y = m + th + 4 + rn() * SH * .3;
        [0, -RW].forEach(function(o){ r(X + o, Y, 5 * u, 3 * u, '#8a5a30'); r(X + o + u, Y, 3 * u, u, '#b07c48'); }); }
    });
    return { sky: sky, far: far, mid: mid, gr: gr, near: Scene.near('#2a1a0c', '#5a3a1c', 640), fgd: '#2a1a0c' };
  }

  function osmanli(SW, SH){
    var RW = Math.round(SH * 1.78), sky = mk(SW, SH), far = mk(RW, SH), mid = mk(RW, SH), g = sky.getContext('2d'), r = pen(g), rn = mulberry(7), u = SH / 300, PY = Math.round(SH * .795), HZ = PY - Math.round(SH * .2), i, x;
    // gökyüzü ve Boğaz (sabit): güneş ve sudaki yansıması birlikte durur
    bands(r, SW, ['#232052', '#4a3570', '#8a4f78', '#d9785e', '#f6b26b'], 0, HZ, 10);
    for(i = 0; i < 50; i++) r(rn() * SW, rn() * HZ * .4, 1, 1, '#f0e6ff');
    var sx = SW * .5; disc(g, sx, HZ - 6 * u, 13 * u, '#ffd98a');
    var NY = PY - Math.round(SH * .055), WH = NY - HZ;
    bands(r, SW, ['#6a4a82', '#3c3a6e', '#283060'], HZ, NY, 5);
    for(i = 0; i < 26; i++){ var rw2 = (10 - i * .3) * u; r(sx - rw2 / 2 + (rn() - .5) * 6 * u, HZ + 2 + i * (WH / 28), Math.max(2, rw2), 1, i % 2 ? '#ffd98a' : '#f2a65a'); }
    for(i = 0; i < 80; i++) r(rn() * SW, HZ + 2 + rn() * (WH - 3), 2 + rn() * 4, 1, '#8a7ab0');
    // uzak (0.1 x): karşı kıyı tepeleri, Galata Kulesi, kadırga, Tarihi Yarımada
    r = pen(far.getContext('2d'));
    for(x = 0; x < RW; x++){ var hh = (5 + 3 * Math.sin(x / RW * TAU * 4) + 2 * Math.sin(x / RW * TAU * 11)) * u; r(x, HZ - hh, 1, hh, '#5a3e6e'); }
    var gx = RW * .86, gb = HZ - 3 * u, t = function(X, Y, w, h, c){ r(gx + X * u, gb + Y * u, w * u, h * u, c); };
    t(0, -26, 11, 26, '#43295a'); t(-2, -28, 15, 2, '#43295a'); t(-1, -30, 13, 2, '#3b2550');
    for(i = 0; i < 12; i++){ var w = Math.max(1, 13 - i); t(5.5 - w / 2, -31 - i, w, 1, '#352048'); }
    t(5, -45, 1, 3, '#352048'); [[3, 20], [7, 20], [5, 12]].forEach(function(d){ t(d[0], -d[1], 1, 2, '#ffcf70'); });
    var kx = RW * .2, ky = HZ + WH * .45, k = function(X, Y, w, h, c){ r(kx + X * u, ky + Y * u, w * u, h * u, c); };
    k(0, 0, 34, 3, '#3a2216'); k(2, 3, 30, 1, '#3a2216'); k(34, -2, 3, 3, '#3a2216');
    for(i = 0; i < 8; i++) k(4 + i * 4, 3, 1, 3, '#2a160e');
    [[10, 18], [22, 14]].forEach(function(m){ k(m[0], -m[1], 1, m[1], '#3a2216');
      for(var j = 0; j < m[1]; j++) k(m[0] + 1, -m[1] + j, Math.max(1, Math.round((m[1] - j) * .7)), 1, j % 4 ? '#f2e2c0' : '#c84a3a'); });
    // Tarihi Yarımada: kıyıda sur ve kuleler, kubbeli camiler (4 minare), kandil ışıkları
    var SB = HZ + 3 * u, SK = '#2a1e3e';
    function dome(cx, base, rad){ for(var y = 0; y <= rad; y++){ var dw = Math.sqrt(rad * rad - y * y); r(cx - dw, base - y, dw * 2, 1, SK); } }
    function mosque(cx, s){
      r(cx - 22 * s, SB - 8 * s, 44 * s, 8 * s, SK); dome(cx - 14 * s, SB - 8 * s, 6 * s); dome(cx + 14 * s, SB - 8 * s, 6 * s);
      r(cx - 11 * s, SB - 13 * s, 22 * s, 5 * s, SK); dome(cx, SB - 13 * s, 11 * s); r(cx, SB - 26 * s, 1, 3 * s, SK);
      [-26, -21, 21, 26].forEach(function(dx){ var mx = cx + dx * s, mh = (Math.abs(dx) > 22 ? 30 : 36) * s, mw = Math.max(2, 2.5 * s);
        r(mx - mw / 2, SB - mh, mw, mh, SK); r(mx - mw, SB - mh * .7, mw * 2, 1, SK); r(mx - mw, SB - mh * .45, mw * 2, 1, SK);
        for(var j = 0; j < 7 * s; j++) r(mx - (j < 3 * s ? mw / 2 : .5), SB - mh - 1 - j, j < 3 * s ? mw : 1, 1, SK); });
      for(var j = -16; j <= 16; j += 4) r(cx + j * s, SB - 4 * s, 1, 2 * s, '#ffcf70');
    }
    r(0, SB - 5 * u, RW * .72, 5 * u, SK); for(x = 0; x < RW * .72; x += 3 * u) r(x, SB - 6 * u, 2 * u, u, SK);
    for(x = 6 * u; x < RW * .72; x += 38 * u){ r(x, SB - 13 * u, 8 * u, 13 * u, SK); for(i = 0; i < 8; i += 2) r(x + i * u, SB - 14 * u, u, u, SK); r(x + 3 * u, SB - 10 * u, 2 * u, 2 * u, '#ffcf70'); }
    mosque(RW * .22, 1.35 * u); mosque(RW * .66, .8 * u);
    for(i = 0; i < 9; i++) r(rn() * RW * .7, SB - 3 * u, 1, 1, '#ffcf70');
    // orta (0.45 x): yakın kıyı, taş rıhtım, servi ağaçları
    r = pen(mid.getContext('2d'));
    r(0, NY, RW, SH - NY, '#5e6a3a');
    for(x = 0; x < RW; x += 5 * u) r(x, NY, 4 * u, 2 * u, '#7d7464');
    function cypress(cx, base, h){ h *= u; for(var j = 0; j < h; j++){ var cw = Math.max(1, Math.round(Math.sin(Math.PI * Math.min(1, (j + 2) / h)) * 3.2 * u)); r(cx - cw, base - h + j, cw * 2 + 1, 1, j % 3 ? '#1f3a24' : '#2a4a2c'); } r(cx, base, u, 2 * u, '#3a2216'); }
    [[.05, 34], [.09, 26], [.6, 30], [.9, 36], [.95, 24]].forEach(function(c){ cypress(RW * c[0], NY + 2 * u, c[1]); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      r(0, m, RW, th, '#8e8577');
      var st = Math.max(3, Math.round(3 * u));
      for(var y = m, row = 0; y < m + th; y += st, row++) for(var X = row % 2 ? st : 0; X < RW; X += st * 2){ r(X, y, st * 2 - 1, st - 1, '#a89e8c'); r(X, y, st * 2 - 1, 1, '#bdb3a0'); }
      r(0, m, RW, 1, '#5c5448'); r(0, m + th - 1, RW, 1, '#5c5448');
      bands(r, RW, ['#4e6a32', '#3a5228', '#22341a'], m + th, gh, 6);
      r(0, m + th, RW, 2, 'rgba(0,0,0,.4)');                             // patika kenar gölgesi
      // lale bahçesi
      for(var k = 0; k < RW / 6; k++){ var tx = rn() * RW, ty = m + th + 5 + rn() * SH * .3, c = ['#d8324a', '#e85a2a', '#f2c23a', '#b8306a'][Math.floor(rn() * 4)];
        [0, -RW].forEach(function(o){ var X = tx + o; r(X, ty + 2 * u, u, 4 * u, '#2e5a24'); r(X - u, ty, 3 * u, 2 * u, c); r(X - u, ty - u, u, u, c); r(X + u, ty - u, u, u, c); }); }
    });
    return { sky: sky, far: far, mid: mid, gr: gr, near: Scene.near('#0e1a0a', '#2c3a1e', 640), fgd: '#0e1a0a' };
  }

  /* şapkalar: piksel harita; x = şapkanın ortası, y = oturduğu satır (yürüme karesinde, sprite px), base = haritada o satır.
     Karelerde baş oynar: şapka CSS'te (hat-*, sahne.css) kareyle birlikte kayar */
  var HAT = {
    nemes: { x: 72, y: 12, base: 5, rows: [
      '.....YYYYYYY.......',
      '...YYBBYYBBYYY.....',
      '..YBBYYBBYYBBYY....',
      '.YYBBYYBBYYBBYYRR..',
      '.YBBYYBBYYBBYYYRR..',
      'YYYYYYYYYYYYYYYY...',
      'YBBY...............',
      'YBBY...............',
      'YYBB...............',
      'YBBY...............',
      'YBBYY..............',
      '.YYYY..............'], col: { Y: '#f2c43a', B: '#2c4fa8', R: '#d43a2a' } },
    /* Kanuni dönemi kavuğu: beyaz sarık, kırmızı tepelik, mücevherli sorguç (festen önce) */
    kavuk: { x: 72, y: 11, base: 14, rows: [
      '........F.........',
      '.......FF.........',
      '.......FFF........',
      '........FF........',
      '........FJ........',
      '.....WWWWJWW......',
      '...WWWWWRRWWWW....',
      '..WWSWWWRRWWWSW...',
      '.WWWWSWWWWWSWWWW..',
      '.WSWWWWSWWWWWSWW..',
      '.WWWSWWWWWWSWWWW..',
      '..WWWWWSWWWWWWW...',
      '...WWWWWWWWWWW....',
      '....GGGGGGGGGG....'], col: { F: '#f4f0ff', J: '#2fb36a', W: '#fbf7ec', S: '#d9d2c0', R: '#b8283a', G: '#e2b23a' } }
  };
  var HP = 1.5;   // şapkanın bir pikseli = 1,5 sprite pikseli

  var ERAS = {
    tarih: [
      { ad: 'ANTİK MISIR', ciz: misir, sapka: 'nemes', tabela: 'misir', kart: .45 },
      { ad: 'OSMANLI · 16. YY', ciz: osmanli, sapka: 'kavuk', tabela: 'osmanli', kart: .05 }
    ]
  };
  var cache = {}, cacheKey = '';
  /* tema paketinin çağ manzaraları (yalnız son boyut tutulur) */
  function build(id, SW, SH){
    var key = id + SW + 'x' + SH;
    if(key !== cacheKey){ cache = ERAS[id].map(function(e){ return e.ciz(SW, SH); }); cacheKey = key; }
    return cache;
  }
  function hatCanvas(name){
    var h = HAT[name], c = mk(h.rows[0].length, h.rows.length), g = c.getContext('2d');
    h.rows.forEach(function(row, y){ for(var x = 0; x < row.length; x++){ var col = h.col[row[x]]; if(col){ g.fillStyle = col; g.fillRect(x, y, 1, 1); } } });
    return c;
  }
  /* TEMALAR kartı için şerit: çağların manzaraları yan yana (data URL) */
  function banner(id){
    var es = ERAS[id], SH = 160, SW = 150, top = 34, h = 104, c = mk(SW * es.length, h), g = c.getContext('2d');
    var y0 = Math.round(SH * .795) - Math.ceil(SH * .013) - top;   // patika şeridinin karttaki satırı
    es.forEach(function(e, i){ var s = e.ciz(SW, SH), ox = Math.round(e.kart * s.far.width);   // kart: şeritte gösterilecek bölgenin başı
      g.drawImage(s.sky, 0, top, SW, h, i * SW, 0, SW, h);
      ['far', 'mid'].forEach(function(L){ g.drawImage(s[L], ox, top, SW, h, i * SW, 0, SW, h); });
      g.drawImage(s.gr, 0, 0, SW, h - y0, i * SW, y0, SW, h - y0); });
    return c.toDataURL();
  }
  return { ERAS: ERAS, HAT: HAT, HP: HP, build: build, hatCanvas: hatCanvas, banner: banner };
})();
