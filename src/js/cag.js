/* ---------- tema ekranları: çağ yolculuğu ----------
   Bir tema paketinin (ERAS[paket id]) oyununda orman yerine çağ manzaraları çizilir. Çağ yoldan seçilir (at): 0 m'de en eski çağ,
   CAG_TOP metrede en yenisi; tilki bir sınırı geçerken manzara yürüyüş boyunca sonrakine karışır. Manzara KODLA çizilir (harici görsel yok); tilkiye çağın şapkası takılır.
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

  /* ---- yeni çağlar için ortak parçalar ---- */
  /* gökyüzü (sabit, ufuk altı son renkle dolu), uzak ve orta şeritler; o.rs/rf/rm: o katmanın kalemi */
  function sahne(SW, SH, gok, tohum){
    var o = { RW: Math.round(SH * 1.78), u: SH / 300, PY: Math.round(SH * .795), rn: mulberry(tohum) };
    o.HZ = o.PY - Math.round(SH * .2);
    o.sky = mk(SW, SH); o.far = mk(o.RW, SH); o.mid = mk(o.RW, SH); o.g = o.sky.getContext('2d');
    o.rs = pen(o.g); o.rf = pen(o.far.getContext('2d')); o.rm = pen(o.mid.getContext('2d'));
    bands(o.rs, SW, gok, 0, o.HZ, 9); o.rs(0, o.HZ, SW, SH - o.HZ, gok[gok.length - 1]);
    return o;
  }
  function bitir(o, gr, fgd, n2){ return { sky: o.sky, far: o.far, mid: o.mid, gr: gr, near: Scene.near(fgd, n2, 640), fgd: fgd }; }
  /* RW boyunca kesintisiz tepe sırası (sin dalgaları RW'nin tam katı) */
  function ridge(r, RW, base, amp, k, ph, col){
    for(var x = 0; x < RW; x++){ var a = x / RW * TAU, h = amp * (.6 + .28 * Math.sin(a * k[0] + ph) + .12 * Math.sin(a * k[1] + ph * 2)); r(x, base - h, 1, h + 1, col); }
  }
  function hump(r, cx, base, w, h, col){ for(var dx = -w; dx <= w; dx++){ var hh = h * (1 - (dx / w) * (dx / w)); r(cx + dx, base - hh, 1, hh + 1, col); } }
  function blob(r, cx, cy, R, c){ for(var dy = -R; dy <= R; dy++){ var w = Math.sqrt(R * R - dy * dy); r(cx - w, cy + dy, w * 2, 1, c); } }
  function bulut(r, x, y, w, u, c, c2){ r(x, y, w, 4 * u, c); r(x + 3 * u, y - 3 * u, w * .6, 3 * u, c); r(x, y + 4 * u, w, u, c2); }
  function servi(r, cx, base, h, u, c1, c2){ h *= u; for(var j = 0; j < h; j++){ var cw = Math.max(1, Math.round(Math.sin(Math.PI * Math.min(1, (j + 2) / h)) * 3.2 * u)); r(cx - cw, base - h + j, cw * 2 + 1, 1, j % 3 ? c1 : c2); } r(cx, base, u, 2 * u, '#3a2216'); }
  function agac(r, cx, base, R, u, gv, c1, c2){ r(cx - u, base - R * 1.6, 2 * u, R * 1.6, gv); blob(r, cx, base - R * 1.9, R, c2); blob(r, cx - R * .25, base - R * 2.1, R * .7, c1); }
  function cam(r, cx, base, h, u, c, kar){ for(var k = 0; k < h; k++){ var w = (k % (h / 3)) / (h / 3) * h * .12 + k * .14; r(cx - w, base - h + k, w * 2 + 1, 1, c); if(kar && k % 7 === 3) r(cx - w, base - h + k, 2 * u, 1, kar); } r(cx - .5 * u, base, u, 2 * u, '#2a1c10'); }
  /* taş döşeli patika (Osmanlı'daki gibi kaydırmalı sıralar) */
  function tasYol(r, RW, m, th, u, zem, tas, acik, kenar){
    r(0, m, RW, th, zem); var st = Math.max(3, Math.round(3 * u));
    for(var y = m, row = 0; y < m + th; y += st, row++) for(var X = row % 2 ? st : 0; X < RW; X += st * 2){ r(X, y, st * 2 - 1, st - 1, tas); r(X, y, st * 2 - 1, 1, acik); }
    r(0, m, RW, 1, kenar); r(0, m + th - 1, RW, 1, kenar);
  }
  function zemin(r, RW, m, th, gh, stops){ bands(r, RW, stops, m + th, gh, 6); r(0, m + th, RW, 2, 'rgba(0,0,0,.4)'); }

  /* PERS (Ahameniş, MÖ 5. yy): Zagros dağları, Persepolis terası ve sütunları, Milletler Kapısı */
  function pers(SW, SH){
    var o = sahne(SW, SH, ['#2c4a7c', '#5f86b4', '#a9bccb', '#e6cfa4', '#f3ddb0'], 13), u = o.u, HZ = o.HZ, RW = o.RW, rn = o.rn, r, i, x;
    disc(o.g, SW * .26, HZ - 84 * u, 9 * u, '#fff6dc');
    for(i = 0; i < 6; i++) o.rs(rn() * SW, 24 * u + rn() * 60 * u, (18 + rn() * 24) * u, 3 * u, 'rgba(255,255,255,.3)');
    r = o.rf; ridge(r, RW, HZ, 52 * u, [2, 5], .7, '#8a7488'); ridge(r, RW, HZ, 26 * u, [3, 8], 2.1, '#a8866e');
    r = o.rm; bands(r, RW, ['#cbb07a', '#b89a62', '#a88a52'], HZ - 2 * u, SH, 4);
    for(i = 0; i < 50; i++) r(rn() * RW, HZ + rn() * 56 * u, 2 * u, u, '#9a7e4a');
    var tx = RW * .28, tw = RW * .36, tt = HZ - 6 * u;
    r(tx, tt, tw, 10 * u, '#cdb38a'); r(tx, tt, tw, u, '#e6d2a8');
    for(x = tx; x < tx + tw; x += 8 * u) r(x, tt + 2 * u, u, 8 * u, '#a88e66');
    for(i = 0; i < 5; i++) r(tx - (i + 1) * 3 * u, tt + i * 2 * u, 3 * u, 10 * u - i * 2 * u, '#c4aa80');
    for(x = tx + 5 * u; x < tx + tw - 4 * u; x += 9 * u){
      r(x, tt - 42 * u, 2 * u, 42 * u, '#e4d0a4'); r(x + 1.4 * u, tt - 42 * u, u, 42 * u, '#b89c70');
      r(x - 2 * u, tt - 45 * u, 6 * u, 3 * u, '#d6bc8a'); r(x - 2 * u, tt - 46 * u, u, u, '#d6bc8a'); r(x + 3 * u, tt - 46 * u, u, u, '#d6bc8a');
    }
    r(tx + 2 * u, tt - 48 * u, tw * .55, 3 * u, '#a8865e');
    var gx = RW * .78;
    [0, 16].forEach(function(d){ var X = gx + d * u; r(X, HZ - 30 * u, 7 * u, 32 * u, '#c9ad7e'); r(X, HZ - 30 * u, 7 * u, u, '#e2caa0'); r(X + u, HZ - 22 * u, 5 * u, 8 * u, '#a88a5e'); r(X + u, HZ - 24 * u, 2 * u, 2 * u, '#8a6e48'); });
    r(gx - u, HZ - 33 * u, 25 * u, 3 * u, '#b8986a');
    [[.06, 30], [.11, 24], [.9, 28], [.95, 22]].forEach(function(p){ servi(r, RW * p[0], HZ + 6 * u, p[1], u, '#4a6a2a', '#5e7e34'); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      tasYol(r, RW, m, th, u, '#b8a27a', '#d4c098', '#ecdcb4', '#7a6440');
      zemin(r, RW, m, th, gh, ['#a88a52', '#7a6438', '#4a3c20']);
      for(var k = 0; k < RW / 12; k++) r(rn() * (RW - 4 * u), m + th + 4 + rn() * SH * .3, 2 * u, u, '#6a5a34');
    });
    return bitir(o, gr, '#2a2014', '#5a4a2c');
  }

  /* ANTİK YUNAN (MÖ 5. yy): Ege, Akropolis'te Parthenon, zeytinlikler, sütunlu tapınak */
  function tapinak(r, cx, base, s, ak, gol){
    r(cx - 22 * s, base - 2 * s, 44 * s, 2 * s, gol); r(cx - 21 * s, base - 3 * s, 42 * s, s, ak);
    for(var j = 0; j < 8; j++){ r(cx - 20 * s + j * 5.5 * s, base - 15 * s, 2 * s, 12 * s, ak); r(cx - 18.6 * s + j * 5.5 * s, base - 15 * s, .7 * s, 12 * s, gol); }
    r(cx - 22 * s, base - 18 * s, 44 * s, 3 * s, ak); r(cx - 22 * s, base - 16 * s, 44 * s, s, gol);
    for(var k = 0; k < 6 * s; k++){ var w = 44 * s * (1 - k / (6 * s)); r(cx - w / 2, base - 18 * s - k - 1, w, 1, ak); }
  }
  function zeytin(r, cx, base, u){ for(var k = 0; k < 8 * u; k++) r(cx + Math.round(Math.sin(k / 3 / u) * u), base - k, 2 * u, 1, '#6a5a40');
    blob(r, cx - 4 * u, base - 11 * u, 5 * u, '#6e7e50'); blob(r, cx + 4 * u, base - 12 * u, 5 * u, '#6e7e50'); blob(r, cx, base - 14 * u, 5 * u, '#8a9a68'); }
  function yunan(SW, SH){
    var o = sahne(SW, SH, ['#1d5aa8', '#3f86d0', '#7cb8e6', '#bfe0f2'], 17), u = o.u, HZ = o.HZ, RW = o.RW, rn = o.rn, r, i;
    disc(o.g, SW * .8, HZ - 90 * u, 8 * u, '#fffbe8');
    [[.12, 40, 40], [.42, 70, 30], [.66, 30, 46]].forEach(function(b){ bulut(o.rs, SW * b[0], b[1] * u, b[2] * u, u, '#ffffff', '#d4eaf6'); });
    r = o.rf; r(0, HZ - 14 * u, RW, 16 * u, '#2f7fc0');
    for(i = 0; i < 60; i++) r(rn() * RW, HZ - 13 * u + rn() * 14 * u, (3 + rn() * 4) * u, 1, '#8fd0f0');
    hump(r, RW * .14, HZ - 12 * u, 26 * u, 9 * u, '#8a9ab0'); hump(r, RW * .4, HZ - 12 * u, 16 * u, 6 * u, '#9aa8bc');
    hump(r, RW * .64, HZ + 2 * u, 30 * u, 20 * u, '#b0a080'); tapinak(r, RW * .64, HZ - 17 * u, .6 * u, '#f4efe4', '#c8bfae');
    r = o.rm; bands(r, RW, ['#c4b878', '#a8a060', '#8e8a4c'], HZ + 2 * u, SH, 4);
    for(i = 0; i < 50; i++) r(rn() * RW, HZ + 4 * u + rn() * 50 * u, 2 * u, u, '#7e7a40');
    tapinak(r, RW * .24, HZ + 8 * u, 1.1 * u, '#f6f2e8', '#cfc6b2');
    [.05, .45, .52, .82, .9].forEach(function(p, j){ zeytin(r, RW * p, HZ + (10 + j % 2 * 4) * u, u); });
    [[.36, 26], [.74, 30]].forEach(function(p){ servi(r, RW * p[0], HZ + 8 * u, p[1], u, '#2e4a26', '#3a5a2e'); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      tasYol(r, RW, m, th, u, '#c8c2b4', '#e2dccf', '#f8f4ea', '#9a9282');
      zemin(r, RW, m, th, gh, ['#8e8a4c', '#6e6a38', '#44421e']);
      for(var X = 0; X < RW - 8 * u; X += 8 * u){ r(X, m + th + 2 * u, 6 * u, u, '#3a6aa8'); r(X + 5 * u, m + th + 2 * u, u, 3 * u, '#3a6aa8'); r(X + 2 * u, m + th + 4 * u, 4 * u, u, '#3a6aa8'); }   // menderes
    });
    return bitir(o, gr, '#1e2210', '#4a4a26');
  }

  /* ROMA (MS 2. yy): Kolezyum, su kemeri, fıstık çamları, taş döşeli Roma yolu */
  function fistik(r, cx, base, h, u){ r(cx, base - h * u, 1.5 * u, h * u, '#5a4030'); [10, 14, 16, 13].forEach(function(w, k){ r(cx - w * u / 2 + u, base - h * u - (4 - k) * 2 * u, w * u, 2 * u, k < 2 ? '#527a3a' : '#3e5e2e'); }); }
  function roma(SW, SH){
    var o = sahne(SW, SH, ['#3a69a4', '#709ccb', '#b8cfd8', '#ecd4a4'], 19), u = o.u, HZ = o.HZ, RW = o.RW, rn = o.rn, r, i, x, j;
    for(var rr = 18; rr > 0; rr -= 4) disc(o.g, SW * .7, HZ - 64 * u, rr * u, rr > 10 ? 'rgba(255,240,200,.2)' : '#fff0c8');
    bulut(o.rs, SW * .2, 36 * u, 40 * u, u, '#f4f6f8', '#c8d8e4');
    r = o.rf; ridge(r, RW, HZ + 2 * u, 30 * u, [3, 7], 1.3, '#7d9a86'); ridge(r, RW, HZ + 2 * u, 16 * u, [4, 9], .4, '#6a8a6a');
    var cx = RW * .76, cb = HZ - 4 * u;
    r(cx - 32 * u, cb - 30 * u, 64 * u, 30 * u, '#d4b486'); r(cx - 32 * u, cb - 30 * u, 64 * u, 3 * u, '#c4a476');
    for(var row = 0; row < 3; row++) for(x = cx - 30 * u; x < cx + 28 * u; x += 6 * u){ var y = cb - 26 * u + row * 9 * u; r(x + .5 * u, y + u, 2 * u, u, '#8a6a46'); r(x, y + 2 * u, 3 * u, 5 * u, '#8a6a46'); }
    r(cx + 18 * u, cb - 30 * u, 14 * u, 30 * u, 'rgba(110,70,40,.25)');
    [.1, .6, .66].forEach(function(p){ fistik(r, RW * p, HZ - 4 * u, 10, .7 * u); });
    // orta: iki katlı su kemeri (açıklıklar silinir, arkası görünür)
    r = o.rm; var mc = o.mid.getContext('2d'), P = RW / 12, pw = 4 * u, y0 = HZ - 46 * u, bot = HZ + 2 * u;
    function hole(x, w, top, b){ var R = w / 2; for(var y = Math.round(top); y < b; y++){ var dy = top + R - y, hw = dy > 0 ? Math.sqrt(Math.max(0, R * R - dy * dy)) : R; mc.clearRect(Math.round(x + R - hw), y, Math.round(hw * 2), 1); } }
    r(P, y0, P * 6 + pw, bot - y0, '#c8a878'); r(P, y0, P * 6 + pw, 2 * u, '#e0c498');
    for(j = 1; j < 7; j++){ hole(j * P + pw, P - pw, HZ - 22 * u, bot); hole(j * P + pw, (P - pw) / 2 - u, y0 + 5 * u, HZ - 26 * u); hole(j * P + pw + (P - pw) / 2 + u, (P - pw) / 2 - u, y0 + 5 * u, HZ - 26 * u); }
    bands(r, RW, ['#8aa058', '#76884a', '#66783e'], bot, SH, 4);
    for(i = 0; i < 50; i++) r(rn() * RW, bot + rn() * 50 * u, 2 * u, u, '#5e7036');
    [.05, .82, .93].forEach(function(p){ fistik(r, RW * p, bot + 4 * u, 34, u); });
    [[.75, 30], [.88, 24]].forEach(function(p){ servi(r, RW * p[0], bot + 6 * u, p[1], u, '#2e4a26', '#3a5a2e'); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      r(0, m, RW, th, '#4a4a52');
      for(var k = 0; k < RW * th / (24 * u * u); k++){ var X = rn() * (RW - 6 * u), Y = m + 2 * u + rn() * (th - 5 * u), w = (3 + rn() * 3) * u; r(X, Y, w, (2 + rn()) * u, '#62626c'); r(X, Y, w, 1, '#80808c'); }
      r(0, m, RW, 2 * u, '#a89e8a'); r(0, m + th - 2 * u, RW, 2 * u, '#a89e8a');
      zemin(r, RW, m, th, gh, ['#76884a', '#56663a', '#33401f']);
    });
    return bitir(o, gr, '#1a2010', '#3e4a26');
  }

  /* VİKİNG (MS 10. yy): kutup ışıkları, karlı fiyort dağları, ejderha başlı uzun gemi, çim çatılı uzun evler */
  function viking(SW, SH){
    var o = sahne(SW, SH, ['#070c22', '#0e1c40', '#1c3660', '#2e5276'], 23), u = o.u, HZ = o.HZ, RW = o.RW, rn = o.rn, r = o.rs, i, x;
    for(i = 0; i < 70; i++) r(rn() * SW, rn() * HZ * .7, 1, 1, '#dfe8ff');
    disc(o.g, SW * .14, HZ - 86 * u, 7 * u, '#e8eef8');
    for(x = 0; x < SW; x++){ var a = x / SW * TAU, y = HZ * .4 + 10 * u * Math.sin(a * 1.3) + 6 * u * Math.sin(a * 3.1), len = (18 + 10 * Math.sin(a * 2.2 + 1)) * u;
      r(x, y - 6 * u, 1, 6 * u, 'rgba(170,110,255,.14)'); r(x, y, 1, len, 'rgba(90,255,170,.2)'); r(x, y + len * .7, 1, 2 * u, 'rgba(160,255,210,.45)'); }
    r = o.rf;
    for(x = 0; x < RW; x++){ var b = x / RW * TAU, h = 72 * u * (.55 + .3 * Math.abs(Math.sin(b * 3 + .4)) + .15 * Math.sin(b * 7 + 1.3));
      r(x, HZ - h, 1, h + 1, '#26344c'); if(h > 56 * u) r(x, HZ - h, 1, (h - 56 * u) * .9, '#c8d6e6'); }
    ridge(r, RW, HZ, 32 * u, [5, 11], .9, '#1a2638');
    r = o.rm; r(0, HZ - 2 * u, RW, 22 * u, '#12284a');
    for(i = 0; i < 60; i++) r(rn() * RW, HZ + rn() * 18 * u, (3 + rn() * 6) * u, 1, rn() > .5 ? '#3a7a6a' : '#4a6a92');
    var wl = HZ + 9 * u, sx = RW * .32;
    for(var k = 0; k < 5 * u; k++) r(sx - 20 * u + k, wl - 5 * u + k, 40 * u - 2 * k, 1, '#5a3a22');
    for(i = 0; i < 7; i++) r(sx - 14 * u + i * 4.5 * u, wl - 7 * u, 3 * u, 3 * u, i % 2 ? '#c8a030' : '#b8283a');
    r(sx + 19 * u, wl - 12 * u, 2 * u, 8 * u, '#5a3a22'); r(sx + 20 * u, wl - 14 * u, 4 * u, 2 * u, '#5a3a22'); r(sx + 23 * u, wl - 13 * u, u, u, '#e8c040');
    r(sx - 21 * u, wl - 10 * u, 2 * u, 6 * u, '#5a3a22'); r(sx - 23 * u, wl - 11 * u, 3 * u, 2 * u, '#5a3a22');
    r(sx, wl - 34 * u, 1.5 * u, 28 * u, '#3a2414');
    for(x = 0; x < 22 * u; x += 3 * u) r(sx - 11 * u + x, wl - 32 * u, 3 * u, 18 * u, Math.round(x / (3 * u)) % 2 ? '#f0e8d8' : '#c8283a');
    var sb = HZ + 20 * u; bands(r, RW, ['#2c3c30', '#22302a'], sb, SH, 3);
    for(i = 0; i < 12; i++) r(rn() * RW, sb + rn() * 40 * u, (4 + rn() * 8) * u, u, '#a8b8c8');
    [.6, .74].forEach(function(p){ var X = RW * p, B = sb + 2 * u;
      r(X, B - 6 * u, 26 * u, 6 * u, '#4a3020'); for(var q = 0; q < 8 * u; q++) r(X - 2 * u + q * .6, B - 6 * u - q - 1, 30 * u - q * 1.2, 1, q < 2 * u ? '#3a5a2a' : '#4e7a34');
      r(X + 11 * u, B - 4 * u, 3 * u, 4 * u, '#1a1008'); r(X + 4 * u, B - 4 * u, 2 * u, 2 * u, '#f2b84a'); });
    [[.04, 30], [.09, 22], [.5, 26], [.88, 34], [.94, 24]].forEach(function(p){ cam(r, RW * p[0], sb + 4 * u, p[1] * u, u, '#122418', '#cfdbe6'); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      r(0, m, RW, th, '#6e5236'); for(var X = 0; X < RW; X += 5 * u) r(X, m, Math.max(1, .6 * u), th, '#4a3420');
      r(0, m, RW, 1, '#9a7a52'); r(0, m + th - 1, RW, 1, '#3a2818');
      zemin(r, RW, m, th, gh, ['#2a3a2e', '#1e2c22', '#121c14']);
      for(var k = 0; k < RW / 30; k++){ var X2 = rn() * (RW - 10 * u), Y = m + th + 4 + rn() * SH * .3; r(X2, Y, (4 + rn() * 6) * u, 2 * u, '#b8c6d4'); r(X2 + u, Y + 2 * u, 3 * u, u, '#8a9aac'); }
    });
    return bitir(o, gr, '#060c10', '#1c2a30');
  }

  /* ORTA ÇAĞ AVRUPASI (MS 13. yy): tepede kale, ahşap çatkılı köy evleri, kilise, yel değirmeni, tarlalar */
  function ortacag(SW, SH){
    var o = sahne(SW, SH, ['#46679a', '#7fa2c6', '#bcd2dc', '#e2e8d6'], 29), u = o.u, HZ = o.HZ, RW = o.RW, rn = o.rn, r, i, x;
    [[.08, 30, 50], [.36, 56, 36], [.7, 22, 60]].forEach(function(b){ bulut(o.rs, SW * b[0], b[1] * u, b[2] * u, u, '#f2f4f2', '#c2ccd4'); });
    r = o.rf; ridge(r, RW, HZ + 2 * u, 26 * u, [2, 7], 2.2, '#6e8e62'); ridge(r, RW, HZ + 2 * u, 14 * u, [4, 9], .3, '#5a7a52');
    var cx = RW * .6, cb = HZ - 18 * u; hump(r, cx, HZ + 2 * u, 46 * u, 22 * u, '#5a7a52');
    r(cx - 20 * u, cb - 12 * u, 40 * u, 12 * u, '#9a948a'); for(x = cx - 20 * u; x < cx + 20 * u; x += 3 * u) r(x, cb - 13 * u, 2 * u, u, '#9a948a');
    r(cx - 5 * u, cb - 30 * u, 10 * u, 30 * u, '#a49e94'); for(x = cx - 5 * u; x < cx + 5 * u; x += 3 * u) r(x, cb - 31 * u, 2 * u, u, '#a49e94');
    r(cx - u, cb - 24 * u, 2 * u, 3 * u, '#2a2620');
    [-22, 16].forEach(function(d){ var X = cx + d * u; r(X, cb - 22 * u, 6 * u, 22 * u, '#8a847a'); for(var k = 0; k < 8 * u; k++){ var w = 7 * u * (1 - k / (8 * u)); r(X + 3 * u - w / 2, cb - 22 * u - k - 1, w, 1, '#3e4c7a'); }
      r(X + 3 * u, cb - 34 * u, Math.max(1, .5 * u), 4 * u, '#2a2620'); r(X + 3.5 * u, cb - 34 * u, 3 * u, 2 * u, '#c8283a'); r(X + 2 * u, cb - 16 * u, u, 2 * u, '#2a2620'); });
    r = o.rm; var fc = ['#8aa84a', '#c8b858', '#6e9a3e', '#a8b860', '#7a9444'];
    for(var bnd = 0; bnd < 4; bnd++) for(x = 0; x < RW;){ var w2 = (20 + rn() * 40) * u; r(x, HZ + 2 * u + bnd * 5 * u, w2, 5 * u, fc[Math.floor(rn() * fc.length)]); x += w2; }
    bands(r, RW, ['#5e8040', '#56763a'], HZ + 22 * u, SH, 3);
    var vb = HZ + 24 * u;
    function ev(X, w, h){ r(X, vb - h, w, h, '#e8dcc0'); r(X, vb - h, w, u, '#4a3020'); r(X, vb - h / 2, w, u, '#4a3020'); r(X, vb - h, u, h, '#4a3020'); r(X + w - u, vb - h, u, h, '#4a3020'); r(X + w / 2, vb - h, u, h, '#4a3020');
      for(var k = 0; k < w / 2 + u; k++) r(X - u + k, vb - h - k * .8 - 1, w + 2 * u - 2 * k, 1, k % 3 ? '#8a3a28' : '#6e2a1c'); r(X + w * .25, vb - h * .4, 2 * u, 2 * u, '#3a2a1a'); }
    ev(RW * .12, 16 * u, 10 * u); ev(RW * .18, 12 * u, 12 * u); ev(RW * .23, 18 * u, 9 * u);
    var kx = RW * .32; r(kx, vb - 14 * u, 20 * u, 14 * u, '#d8ccb0'); for(var q = 0; q < 6 * u; q++) r(kx - u + q, vb - 14 * u - q - 1, 22 * u - q * 2, 1, '#6e5a4a');
    r(kx + 20 * u, vb - 26 * u, 8 * u, 26 * u, '#cfc2a6'); for(q = 0; q < 16 * u; q++){ var sw = 8 * u * (1 - q / (16 * u)); r(kx + 24 * u - sw / 2, vb - 26 * u - q - 1, sw, 1, '#5a4a6a'); }
    r(kx + 23.5 * u, vb - 46 * u, u, 4 * u, '#e6c040'); r(kx + 22.5 * u, vb - 45 * u, 3 * u, u, '#e6c040'); r(kx + 23 * u, vb - 20 * u, 2 * u, 4 * u, '#3a2a1a');
    var mx = RW * .8, my = vb - 22 * u; for(q = 0; q < 22 * u; q++) r(mx - (3 + q / (22 * u) * 3) * u, my + q, (6 + q / (22 * u) * 6) * u, 1, '#d8ccb0');
    r(mx - 4 * u, my - 3 * u, 8 * u, 3 * u, '#6e2a1c');
    [[1, -1], [-1, -1], [1, 1], [-1, 1]].forEach(function(d){ for(var t = 0; t < 16 * u; t += u){ r(mx + d[0] * t * .7, my + d[1] * t * .7, 1.5 * u, 1.5 * u, '#6e5a40'); if(t > 5 * u) r(mx + d[0] * t * .7 + d[1] * 2 * u, my + d[1] * t * .7 - d[0] * 2 * u, 2 * u, 2 * u, '#efe6d0'); } });
    [.04, .44, .5, .68, .93].forEach(function(p, j){ agac(r, RW * p, vb + 2 * u, (5 + j % 2 * 2) * u, u, '#4a3020', '#56843a', '#3e6a2e'); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      r(0, m, RW, th, '#9a7a52'); r(0, m, RW, 1, '#5a7a3a'); r(0, m + th - 1, RW, 1, '#6a5030');
      r(0, m + th * .3, RW, u, '#7a5a38'); r(0, m + th * .7, RW, u, '#7a5a38');
      for(var k = 0; k < RW / 5; k++) r(rn() * RW, m + 1 + rn() * (th - 2), u, u, rn() > .5 ? '#b8986a' : '#6e5434');
      zemin(r, RW, m, th, gh, ['#56763a', '#40582a', '#26381a']);
      for(k = 0; k < RW / 8; k++){ var X = rn() * (RW - 2 * u), Y = m + th + 5 + rn() * SH * .3; r(X, Y + u, u, 2 * u, '#2e4a1e'); r(X - u * .5, Y, 2 * u, u, ['#d8324a', '#f2d23a', '#f4f0e8'][Math.floor(rn() * 3)]); }
    });
    return bitir(o, gr, '#14200c', '#34481e');
  }

  /* JAPONYA, SAMURAY ÇAĞI (MS 16. yy): batan güneş, Fuji Dağı, beyaz kale, pagoda, torii, sakura ağaçları */
  function japon(SW, SH){
    var o = sahne(SW, SH, ['#2a1c48', '#5e3466', '#b45a78', '#e88c80', '#f6c49c'], 31), u = o.u, HZ = o.HZ, RW = o.RW, rn = o.rn, r = o.rs, i, x, k;
    var sx = SW * .62, sy = HZ - 34 * u; disc(o.g, sx, sy, 22 * u, '#f2563a');
    r(sx - 44 * u, sy + 4 * u, 88 * u, 2 * u, '#8a3a6a'); r(sx - 30 * u, sy + 10 * u, 70 * u, 2 * u, '#9a4a72');
    r = o.rf; var fx = RW * .42, fh = 66 * u;
    for(k = 0; k < fh; k++){ var hw = (k / fh) * 92 * u + 3 * u, Y = HZ - fh + k; r(fx - hw, Y, hw * 2, 1, '#4e4478');
      if(k < fh * .26) r(fx - hw, Y, hw * 2, 1, '#f4eef6');
      else if(k < fh * .38) for(x = fx - hw; x < fx + hw; x += 2 * u) if(Math.sin((x - fx) / u * .5) > (k / fh - .26) * 6) r(x, Y, 2 * u, 1, '#f4eef6'); }
    ridge(r, RW, HZ + 2 * u, 14 * u, [4, 9], 1.7, '#3e3462');
    r = o.rm; bands(r, RW, ['#5e6e44', '#4c5c38'], HZ + 2 * u, SH, 3);
    var base = HZ + 12 * u;
    function sakura(X, R){ r(X, base - R * 1.6, 2 * u, R * 1.6, '#4a2e2a'); blob(r, X - R * .6, base - R * 1.8, R * .8, '#e488a8'); blob(r, X + R * .5, base - R * 1.9, R * .8, '#e488a8'); blob(r, X, base - R * 2.3, R * .85, '#f2b0c8');
      for(var q = 0; q < 6; q++) r(X - R + rn() * R * 2, base - R * 2.6 + rn() * R * 1.4, u, u, '#fad0dc'); }
    var cx = RW * .18;
    for(k = 0; k < 10 * u; k++){ var w = 34 * u - k * .8; r(cx - w / 2, base - k - 1, w, 1, '#7a7a80'); }
    for(var t = 0; t < 3; t++){ var bw = (30 - t * 8) * u, by = base - 10 * u - t * 9 * u;
      r(cx - bw / 2, by - 7 * u, bw, 7 * u, '#f0ece4'); r(cx - bw / 2 + 2 * u, by - 5 * u, 2 * u, 2 * u, '#3a3a4a');
      r(cx - bw / 2 - 3 * u, by - 9 * u, bw + 6 * u, 2 * u, '#3a3a4a'); r(cx - bw / 2 - 4 * u, by - 10 * u, u, u, '#3a3a4a'); r(cx + bw / 2 + 3 * u, by - 10 * u, u, u, '#3a3a4a'); }
    r(cx - 2 * u, base - 40 * u, u, 2 * u, '#e6b83a'); r(cx + u, base - 40 * u, u, 2 * u, '#e6b83a');
    var px = RW * .72;
    for(t = 0; t < 5; t++){ var pw = (20 - t * 3) * u, py = base - t * 7 * u;
      r(px - pw / 2 + 2 * u, py - 5 * u, pw - 4 * u, 5 * u, '#b8302a'); r(px - pw / 2 - 2 * u, py - 7 * u, pw + 4 * u, 2 * u, '#2e2a3a'); r(px - pw / 2 - 3 * u, py - 8 * u, u, u, '#2e2a3a'); r(px + pw / 2 + 2 * u, py - 8 * u, u, u, '#2e2a3a'); }
    r(px - .5 * u, base - 45 * u, u, 10 * u, '#c8a040');
    var tx = RW * .47; r(tx, base - 20 * u, 2 * u, 20 * u, '#d23a2a'); r(tx + 16 * u, base - 20 * u, 2 * u, 20 * u, '#d23a2a');
    r(tx - 3 * u, base - 22 * u, 24 * u, 2 * u, '#2e2a3a'); r(tx - 4 * u, base - 23 * u, u, u, '#2e2a3a'); r(tx + 20 * u, base - 23 * u, u, u, '#2e2a3a');
    r(tx - 2 * u, base - 20 * u, 22 * u, 1.5 * u, '#d23a2a'); r(tx - u, base - 15 * u, 20 * u, 1.5 * u, '#d23a2a');
    [[.06, 8], [.32, 7], [.58, 8], [.9, 9]].forEach(function(p){ sakura(RW * p[0], p[1] * u); });
    var gr = strip(SH, function(r, RW, gh, m, th, rn){
      r(0, m, RW, th, '#c4baa8'); for(var q = 0; q < RW / 2; q++) r(rn() * RW, m + 1 + rn() * (th - 2), u, u, rn() > .5 ? '#a89e8c' : '#ddd4c4');
      r(0, m, RW, 1, '#8a8274'); r(0, m + th - 1, RW, 1, '#8a8274');
      zemin(r, RW, m, th, gh, ['#4c5c38', '#3a4a2c', '#24301c']);
      [.2, .55, .85].forEach(function(p){ var X = RW * p, Y = m + th + 2 * u; r(X - u, Y, 6 * u, 2 * u, '#6a6a68'); r(X, Y + 2 * u, 4 * u, 3 * u, '#8a8a88'); r(X + u, Y + 3 * u, 2 * u, u, '#f6d68a'); r(X + .5 * u, Y + 5 * u, 3 * u, 4 * u, '#7a7a78'); });
      for(q = 0; q < RW / 6; q++) r(rn() * RW, m + th + 4 + rn() * SH * .3, u, u, rn() > .5 ? '#f2b0c8' : '#e488a8');
    });
    return bitir(o, gr, '#140c14', '#3a2434');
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
    /* Ahameniş tacı: dişli altın kule, taşlı */
    pers: { x: 72, y: 11, base: 7, rows: [
      '.G.G.G.G.G.G..',
      '.GGGGGGGGGGG..',
      '.GBGGRGGBGGR..',
      '.GGGGGGGGGGG..',
      '.GRGGBGGRGGB..',
      '.GGGGGGGGGGG..',
      'KKKKKKKKKKKKK.',
      '.KKKKKKKKKKK..'], col: { G: '#e6b83a', B: '#2c4fa8', R: '#c8283a', K: '#8a5a1a' } },
    /* defne tacı */
    yunan: { x: 72, y: 12, base: 3, rows: [
      '..L.L..L..L.L....',
      '.LDLLDLLDLLDLLL..',
      'LLLDLLDLLDLLDLLL.',
      '.L.............L.'], col: { L: '#7ab84a', D: '#3e7a2a' } },
    /* lejyoner miğferi (galea), kırmızı sorguç */
    roma: { x: 72, y: 12, base: 7, rows: [
      '....RRRRRRRR......',
      '...RRRRRRRRRR.....',
      '....SSSSSSSSS.....',
      '..SSSHSSSSSSSS....',
      '.SSSHSSSSSSSSSS...',
      '.SSSSSSSSSSSSSSS..',
      '.GGGGGGGGGGGGGGG..',
      '.SS...........SS..',
      '.SS...............'], col: { S: '#b8bcc8', H: '#eef0f6', G: '#d8a83a', R: '#c8283a' } },
    /* yuvarlak demir miğfer, burun siperi (boynuzsuz: tarihsel) */
    viking: { x: 72, y: 12, base: 5, rows: [
      '......SSSS.......',
      '....SSHSSSSS.....',
      '...SSHSSSSSSSS...',
      '..SSSSSSSSSSSSS..',
      '..SSSSSSSSSSSSSS.',
      '.BBBBBBBBBBBBBBB.',
      '............BB...',
      '............BB...'], col: { S: '#8a909c', H: '#c8ced8', B: '#5a4a3a' } },
    /* şövalye miğferi, tüylü */
    ortacag: { x: 72, y: 12, base: 7, rows: [
      '.......WRW........',
      '......WRWR........',
      '.....SSSSSS.......',
      '...SSSHSSSSSS.....',
      '..SSSHSSSSSSSS....',
      '.SSSSSSSSSSSSSS...',
      '.SSSSSKSKSKSSSSS..',
      '.SSSSSSSSSSSSSSSS.'], col: { S: '#a8aeb8', H: '#e4e8f0', K: '#2a2a32', W: '#f4f0e8', R: '#c8283a' } },
    /* samuray miğferi (kabuto): altın kuwagata, yan siperler */
    samuray: { x: 72, y: 12, base: 9, rows: [
      '.G............G..',
      '..G..........G...',
      '...G........G....',
      '....G..RR..G.....',
      '.....GGRRGG......',
      '...KKKKKKKKKK....',
      '..KKHKKKKKKKKK...',
      '.KKKKKKKKKKKKKK..',
      '.RRRRRRRRRRRRRR..',
      'KKKKKKKKKKKKKKKK.',
      'KK............KK.'], col: { K: '#2a2a3a', H: '#5a5a7a', G: '#e6b83a', R: '#b8283a' } },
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
      '....GGGGGGGGGG....'], col: { F: '#f4f0ff', J: '#2fb36a', W: '#fbf7ec', S: '#d9d2c0', R: '#b8283a', G: '#e2b23a' } },
    /* aşçı şapkası (YEMEK: mutfak tuvali ve tema kartı); p: 1 = sprite pikseliyle aynı boy (mutfak tuvalinde keskin kalsın) */
    asci: { x: 71, y: 12, base: 10, p: 1, rows: [
      '...WWW..WWW...',
      '..WWWWWWWWWWS.',
      '.WWHWWWWWWWWSS',
      '.WHWWWWWWWWWSS',
      '.WWWWWWWWWWWSS',
      '..WWWWWWWWWSS.',
      '...WWWWWWWWS..',
      '...WSWWSWWSS..',
      '...WSWWSWWSS..',
      '...WWWWWWWWS..',
      '...LLLLLLLLL..'], col: { W: '#fbf8f0', H: '#ffffff', S: '#d4cfc4', L: '#b8b0a2' } }
  };
  var HP = 1.5;   // şapkanın bir pikseli = 1,5 sprite pikseli

  /* tilkinin başı ve omzu, bekleme karesinden (fox-idle.png, aynı palet): tema portresi ve mutfak tilkisi. Sütun 0 = sprite x HX, satır 0 = sprite y HY */
  var HEAD = [
    '.......a.......a.....', '......abb....aac.....', '......dcbb..aadb.....', '.....ddabb..ddcb.....', '.....acacbefddb......', '....aabaceeegge......',
    '....afbacceeeeg......', '....afgceaeeeeeg.....', '...aafeeeeeeeeeeg....', '...effeeeeeeeeeee....', '..geefeeeeeeefeee....', '.geeeeeeeeefchfee....',
    '.geefeeeeefedhheeg...', 'eeeefeebcceeeeffeeg..', 'ffeeeebbbbbbbcfffeeg.', 'feeefbbbbbbbbbbccbbaa', 'eeeeefcbbbbbbadbbbbb.', 'feeeeefccbcccccaddd..',
    'eeeeeegccccc.........', 'eeeeeebccccc.........', 'eeefeebbbcccc........', 'eeeefebbbbcc.........'];
  var HCOL = { a: '#633b30', b: '#f4e7cd', c: '#d9c3a3', d: '#422823', e: '#e4722c', f: '#c85422', g: '#f29242', h: '#281916' }, HX = 60, HY = 3;
  /* başı (ve şapkayı) g'ye çizer: (x, y) = HEAD'in sol üstü, s = sprite pikseli başına px. Şapka yürüme karesindeki yerinden (bekleme karesinde baş 1 px yukarıda) */
  function head(g, x, y, s, sapka){
    HEAD.forEach(function(row, j){ for(var i = 0; i < row.length; i++){ var c = HCOL[row[i]]; if(c){ g.fillStyle = c; g.fillRect(x + i * s, y + j * s, s, s); } } });
    if(!sapka) return;
    var h = HAT[sapka], P = (h.p || HP) * s, w = h.rows[0].length * P;
    g.imageSmoothingEnabled = false;
    g.drawImage(hatCanvas(sapka), Math.round(x + (h.x - HX) * s - w / 2), Math.round(y + (h.y - 1 - HY) * s - h.base * P), w, h.rows.length * P);
  }
  /* TEMALAR kartı için portre şeridi: şapkalı tilki başları yan yana, arkalarında temanın renginde daire (data URL). En az 4 hücre: tek portre ortada */
  function portre(sapkalar, renk){
    var s = 2, CW = 30, top = 15, CH = top + HEAD.length + 2, n = Math.max(4, sapkalar.length), c = mk(CW * n * s, CH * s), g = c.getContext('2d'), x0 = (n - sapkalar.length) * CW * s / 2;
    sapkalar.forEach(function(k, i){ var X = x0 + i * CW * s;
      g.globalAlpha = .22; disc(g, X + CW * s / 2, (top + 12) * s, 12 * s, renk); g.globalAlpha = 1;
      head(g, X + 5 * s, top * s, s, k); });
    return c.toDataURL();
  }

  var ERAS = {
    tarih: [
      { ad: 'ANTİK MISIR', ciz: misir, sapka: 'nemes' },
      { ad: 'PERS', ciz: pers, sapka: 'pers' },
      { ad: 'ANTİK YUNAN', ciz: yunan, sapka: 'yunan' },
      { ad: 'ROMA', ciz: roma, sapka: 'roma' },
      { ad: 'VİKİNG', ciz: viking, sapka: 'viking' },
      { ad: 'ORTA ÇAĞ AVRUPASI', ciz: ortacag, sapka: 'ortacag' },
      { ad: 'JAPONYA · SAMURAY', ciz: japon, sapka: 'samuray' },
      { ad: 'OSMANLI · 16. YY', ciz: osmanli, sapka: 'kavuk' }
    ]
  };
  /* çağ yoldan seçilir: en eskiden başlar, son çağa CAG_TOP metrede varılır (aralar eşit) */
  var CAG_TOP = 550;
  function at(id, m){ var n = ERAS[id].length; return Math.min(n - 1, Math.floor(m / (CAG_TOP / (n - 1)) + 1e-9)); }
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
  return { ERAS: ERAS, HAT: HAT, HP: HP, at: at, build: build, hatCanvas: hatCanvas, head: head, portre: portre };
})();
