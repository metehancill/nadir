/* ---------- orman sahnesi ----------
   Tam ekran arka plan: 4 manzara KODLA üretilir (piksel çizim, harici görsel yok): gece ormanı, şafak, sabah, zirve.
   Dördü aynı kompozisyondur (solda uzun çamlar, ortada göl/çayır ve tepeler, altta patika, sağda dağ); yalnız renk ve ışık
   değişir. Oyuncunun yolu (kazandığı metre) arttıkça manzaralar birbirine karışarak geceden öğleye geçer.
   Patika ve altındaki zemin ayrı, yatayda tekrarlanan bir şerittir (gr): kamerayla birebir kayar, uzak manzara (bg) yol ilerledikçe yavaşça kayar.
   Üstüne yıldız, ateşböceği, düşen yaprak, ön plan otları, hız çizgileri ve kıvılcım çizilir.
   Tilki (#fox) DOM'da bir sprite'tır; Stage onu patikada yürütür, kamera onu gecikmeli izler, soru kartlarını (#track) kamerayla kaydırır.
   Manzaralar ekranın mantıksal çözünürlüğünde (CSS'te tam sayı katı büyütülür) üretilir: keskin 8-bit görünüm. */
/* animasyonlar HER ZAMAN açık (kapatma seçeneği yok); sistemin 'hareketi azalt' ayarı yok sayılır. reduced() eski çağrılar için sabit false */
function reduced(){ return false; }
var ICON_URL = '@@ICON@@';
var FOXIMG = /*@@FOXIMG@@*/null;
/* yol: 0 m = başlangıç (gece), ALT_TOP m = bitiş (öğle) = 7 sorunun hepsi en nadir. Bölgeler eşit aralıklı */
var ALT_TOP = 7 * MET[MET.length - 1], ALT_NAMES = ['GECE', 'ŞAFAK', 'SABAH', 'ÖĞLE'];
/* manzara eğrisi: puan ve yol ölçeri 700 m'de kalır, ama ışık daha erken açılır (ortalama oyunda şafak/sabah görülür).
   SCENE_TOP m'de öğle; üs < 1 başı hızlandırır: ~78 m şafak, ~249 m sabah, 490 m öğle (altM ile) */
var SCENE_TOP = 490, SCENE_G = .6;
function altP(m){ return 3 * Math.pow(Math.max(0, Math.min(1, m / SCENE_TOP)), SCENE_G); }
function altM(p){ return SCENE_TOP * Math.pow(p / 3, 1 / SCENE_G); }   // altP'nin tersi: bölgenin başladığı metre
function altZone(m){ return ALT_NAMES[Math.min(3, Math.floor(altP(m)))]; }
function altFrac(m){ return Math.max(0, Math.min(1, m / ALT_TOP)); }

var Scene = (function(){
  /* paletler: 0 gece, 1 şafak, 2 sabah, 3 zirve */
  var PAL = [
    { sky: [[0, '#071228'], [.55, '#14284d'], [1, '#3a5f86']], mtn: '#243f5e', peak: .50, hill1: '#1d3a52', hill2: '#173047', fog: '#4a6f94', fogA: .3,
      p1: '#09201a', p2: '#0f2e25', p3: '#1b4638', trunk: '#161210', g1: '#15343a', g2: '#0f2830', g3: '#0a1c24', tuft: '#245048', rock: ['#26364c', '#384c66'],
      bush: ['#0c2822', '#16403a'], path: ['#304657', '#293b4b', '#213240'], fgd: '#050c16', lake: ['#2c5078', '#16335c'], hi: '#7fa0c8',
      clouds: [[.15, .12, .7, .05, '#1c3358', .75], [.55, .2, .8, .045, '#223d66', .6], [.3, .3, .9, .04, '#1a2f52', .55], [.8, .36, .6, .03, '#2a4a76', .5]] },
    { sky: [[0, '#8fa6cf'], [.5, '#e3b3b4'], [1, '#fbe0b4']], mtn: '#a99bbd', peak: .44, hill1: '#9ba3b6', hill2: '#6f8c78', fog: '#efd9d8', fogA: .45,
      p1: '#1d4235', p2: '#2b5845', p3: '#46806a', trunk: '#382a20', g1: '#6d9858', g2: '#4c7b47', g3: '#2f5838', tuft: '#8ab56a', rock: ['#686d7e', '#888ea0'],
      bush: ['#2a5a3a', '#3e7a4a'], path: ['#d6bb88', '#bfa071', '#a78959'], fgd: '#0f2419', lake: ['#e7b7b0', '#9d86a8'], hi: '#fff0c8', glow: [.62, .6, '#ffe6b0'],
      clouds: [[.1, .2, .6, .018, '#f6c9c4', .8], [.5, .28, .7, .016, '#f2bcb8', .7], [.3, .4, .5, .014, '#fde0c8', .7], [.75, .15, .5, .016, '#e9b6c4', .6]] },
    { sky: [[0, '#9fd0d8'], [.55, '#d6e6e2'], [1, '#f1e4d8']], mtn: '#a5b8c0', peak: .44, hill1: '#a2b8b8', hill2: '#78a088', fog: '#e6ece8', fogA: .4,
      p1: '#1e4839', p2: '#2e5f47', p3: '#4a8a68', trunk: '#483424', g1: '#76a25a', g2: '#568a4b', g3: '#366a3c', tuft: '#9cc476', rock: ['#6a7280', '#8a92a0'],
      bush: ['#2d613d', '#45804d'], path: ['#d4bd8c', '#bea373', '#a68a5b'], fgd: '#122f1f', lake: ['#b4d8dc', '#6f9eb4'], hi: '#fff6dc', glow: [.6, .6, '#fff2d6'],
      clouds: [[.12, .18, .5, .02, '#f2f6f4', .55], [.6, .26, .6, .018, '#f2f6f4', .5]] },
    { sky: [[0, '#4f9ee0'], [.5, '#86c4ee'], [1, '#d2eaf6']], mtn: '#9db8d6', peak: .36, snow: '#f5f9ff', snow2: '#c0d4ee', hill1: '#86b4a8', hill2: '#5c9a58', fog: '#e8f4fa', fogA: .3,
      p1: '#1e5833', p2: '#2c7240', p3: '#4a9a54', trunk: '#593b25', g1: '#90c23c', g2: '#68a23a', g3: '#3e7a30', tuft: '#b8dc5a', rock: ['#6e7683', '#8e96a4'],
      bush: ['#2e6a37', '#498b47'], path: ['#dfc78f', '#c8ad77', '#af915f'], fgd: '#17401c', lake: ['#62b2e6', '#2f78b8'], hi: '#e8f6ff', sun: [.5, .13, .05],
      clouds: [[.12, .22, .22, .06, '#ffffff', 1, '#cfe4f4'], [.62, .16, .2, .05, '#ffffff', 1, '#cfe4f4'], [.34, .4, .3, .07, '#ffffff', .95, '#d6e8f6'], [.95, .3, .22, .06, '#ffffff', .95, '#cfe4f4']] }
  ];
  function hex(c){ return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, t){ var A = hex(a), B = hex(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')'; }
  function grad(st, t){ for(var i = 1; i < st.length; i++){ if(t <= st[i][0]){ var a = st[i - 1], b = st[i]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0] || 1)); } } return st[st.length - 1][1]; }
  function mk(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rc(x, col, X, Y, w, h){ x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
  function ell(x, cx, cy, rx, ry, col){ ry = Math.max(1, Math.round(ry)); for(var d = -ry; d <= ry; d++){ var hw = Math.round(rx * Math.sqrt(1 - (d / ry) * (d / ry))); rc(x, col, cx - hw, cy + d, hw * 2 + 1, 1); } }
  function hash(n){ var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }

  /* çam: katman katman üçgen; sol yarı koyu, sağ yarı açık, kenarlarda hafif tırtık. bare: gövde oranı */
  function pine(x, rn, cx, base, h, w, c1, c2, c3, trunk, bare){
    var fh = Math.round(h * (1 - bare)), tiers = Math.max(3, Math.round(fh / 9)), th = fh / tiers, r, top = base - h;
    if(bare > 0) rc(x, trunk, cx - Math.max(1, Math.round(w * .06)), top + fh - 2, Math.max(2, Math.round(w * .12)), h - fh + 2);
    for(r = 0; r < fh; r++){
      var tier = Math.floor(r / th), inner = r - tier * th, half = Math.max(1, Math.round((w / 2) * ((tier + 1) / tiers) * (.35 + .65 * inner / th)));
      var j = rn() > .78 ? 1 : 0, y = top + r, mid = Math.round(half * .25);
      rc(x, c1, cx - half - j, y, half + j + mid + 1, 1);
      rc(x, c2, cx + mid, y, half - mid + j + 1, 1);
      if(half > 2) rc(x, c3, cx + half - 1, y, 1 + j, 1);
    }
    if(bare === 0) rc(x, trunk, cx - 1, base - 2, 3, 3);
  }
  function snag(x, cx, base, h, col){ // yapraksız, ince uzun gövde ve birkaç dal
    rc(x, col, cx - 1, base - h, 2, h);
    for(var k = 0; k < 7; k++){ var by = base - h + 6 + k * 7, bl = 3 + (k % 3); rc(x, col, cx + (k % 2 ? 1 : -bl), by, bl, 1); rc(x, col, cx + (k % 2 ? bl : -bl - 1), by + 1, 1, 2); }
  }
  function bush(x, rn, cx, cy, r, cols){ ell(x, cx, cy, r, r * .62, cols[0]); ell(x, cx - r * .15, cy - r * .12, r * .8, r * .46, cols[1]); for(var k = 0; k < r; k++) rc(x, cols[1], cx - r + rn() * r * 1.6, cy - r * .5 + rn() * r * .6, 1, 1); }
  function cloud(x, cx, cy, w, h, col, a, shade){
    x.globalAlpha = a;
    var bumps = [[0, 1, 1], [-.3, .55, .8], [.32, .6, .85], [.12, .5, 1.2]];
    if(shade) bumps.forEach(function(b){ ell(x, cx + b[0] * w, cy + h * .35, w * b[1] * .5, h * b[2] * .55, shade); });
    bumps.forEach(function(b){ ell(x, cx + b[0] * w, cy, w * b[1] * .5, h * b[2] * .55, col); });
    x.globalAlpha = 1;
  }

  /* tek manzara, paralaks katmanları: sky (sabit), far (0.1 x kamera), mid (0.45 x), gr (patika, 1 x), near (ön plan, 1.5 x).
     far/mid/gr/near yatayda kesintisiz tekrarlanan RW (= SH * 1.78) genişliğinde şeritlerdir: dalgalar RW'ye tam bölünür, kenara taşan nesne öbür kenarda sürer.
     Dört palet aynı yerleşimi (aynı tohumları) kullanır: karışırken göl, ağaç, kaya yerinde kalır, yalnız ışık değişir. Hepsi SH yüksekliğinde; patika satırı SH * .795 */
  var TAU = 6.2832;
  function scene(i, SW, SH){
    var P = PAL[i], RW = Math.round(SH * 1.78), yH = Math.round(SH * .62), X, Y, k, rn, x;
    function wrap(fn){ fn(0); fn(-RW); fn(RW); }
    function wave(X, a, ph){ return Math.sin(X / RW * TAU * a + (ph || 0)); }
    // gökyüzü (sabit): geçiş, ışıma, güneş, bulutlar
    var sky = mk(SW, SH); x = sky.getContext('2d');
    for(Y = 0; Y < yH + 2; Y += 2) rc(x, grad(P.sky, Math.min(1, Y / yH)), 0, Y, SW, 2);
    if(P.glow){ var g = P.glow; x.globalAlpha = .12; for(k = 9; k > 0; k--) ell(x, g[0] * RW, g[1] * SH, k * SH * .06, k * SH * .04, g[2]); x.globalAlpha = 1; }
    if(P.sun){ var s = P.sun, sx = s[0] * RW, sy = s[1] * SH, sr = s[2] * SH;
      x.globalAlpha = .06; for(k = 8; k > 1; k--) ell(x, sx, sy, sr * (1 + k * .45), sr * (1 + k * .45), '#ffffff'); x.globalAlpha = 1;
      ell(x, sx, sy, sr, sr, '#fffbe0'); ell(x, sx, sy, sr * .75, sr * .75, '#ffffff'); }
    P.clouds.forEach(function(cl){ for(var rep = 0; rep < 1 + Math.floor(SW / RW); rep++) cloud(x, (cl[0] + rep) * RW, cl[1] * SH, cl[2] * RW, cl[3] * SH + 2, cl[4], cl[5], cl[6]); });
    // uzak (0.1 x): soluk sırt, karlı ana tepe, sis, uzak tepeler, sisli çamlar
    var far = mk(RW, SH); x = far.getContext('2d');
    function peak(px0, top, half, col, snow, snow2){
      var base = yH + 4;
      wrap(function(o){ var c0 = px0 + o;
        for(X = Math.max(0, Math.round(c0 - half)); X < Math.min(RW, c0 + half); X++){
          var d = Math.abs(X - c0) / half, yy = Math.round(top + (base - top) * Math.pow(d, .95) + (hash(X * .31) - .5) * 3 + wave(X, 9) * 2);
          rc(x, col, X, yy, 1, base - yy);
          if(snow){ var sd = Math.round((base - top) * .34 * (1 - d) + hash(X * .7) * 3); if(sd > 1) rc(x, X > c0 ? snow2 : snow, X, yy, 1, sd); }
          if(!snow && X > c0 && d < .8) rc(x, mix(col, P.fog, .25), X, yy + 2, 1, 2);
        } });
    }
    peak(.62 * RW, yH - SH * .2, .32 * RW, mix(P.mtn, P.sky[P.sky.length - 1][1], .45), null);   // mix onaltılık renk ister (grad rgb() döner)
    peak(.8 * RW, SH * P.peak, .3 * RW, P.mtn, P.snow, P.snow2);
    peak(.12 * RW, SH * (P.peak + .1), .2 * RW, mix(P.mtn, P.hill1, .35), null);
    x.globalAlpha = P.fogA; rc(x, P.fog, 0, yH - SH * .1, RW, SH * .12); x.globalAlpha = 1;
    for(X = 0; X < RW; X++){ var h1 = Math.round(yH + 2 - SH * (.03 + .035 * wave(X, 1, 1) + .02 * wave(X, 3))); rc(x, P.hill1, X, h1, 1, SH * .1); }
    rn = mulberry(31);
    for(k = 0; k < 34; k++){ var fx = rn() * RW, fh = SH * (.1 + .14 * rn()), fp = Math.round(fh * .34);
      wrap(function(o){ pine(x, mulberry(k), Math.round(fx + o), yH + 6, Math.round(fh), fp, mix(P.p1, P.fog, .5), mix(P.p2, P.fog, .5), mix(P.p3, P.fog, .45), mix(P.trunk, P.fog, .5), 0); }); }
    x.globalAlpha = P.fogA * .8; rc(x, P.fog, 0, yH - SH * .02, RW, SH * .08); x.globalAlpha = 1;
    // orta (0.45 x): çayır, her saatte göl, ön çam ormanı, çalılar, kayalar (tilkinin hemen arkası: hız en çok burada okunur)
    var mid = mk(RW, SH); x = mid.getContext('2d');
    function gl(X){ return Math.round(SH * (.655 + .006 * wave(X, 2))); }
    for(X = 0; X < RW; X++){
      var yy0 = gl(X) + Math.round((hash(X * .13) - .5) * 1.5), room = SH - yy0;
      rc(x, P.hill2, X, yy0 - 3, 1, 3);
      rc(x, P.g1, X, yy0, 1, room * .25); rc(x, mix(P.g1, P.g2, .5), X, yy0 + room * .25, 1, room * .3); rc(x, P.g2, X, yy0 + room * .55, 1, SH - yy0 - room * .55);
    }
    rn = mulberry(5);
    for(k = 0; k < RW * SH / 70; k++){ var tx = Math.floor(rn() * RW), ty = Math.floor(rn() * SH); if(ty > gl(tx) + 3) rc(x, rn() > .5 ? P.tuft : P.g3, tx, ty, rn() > .6 ? 2 : 1, 1); }
    var L0 = .5 * RW, L1 = .93 * RW, lt = Math.round(SH * .652), lb = Math.round(SH * .745), lw = .07 * RW;
    for(X = Math.round(L0); X < L1; X++){ var edge = Math.min(1, (X - L0) / lw, (L1 - X) / lw);
      for(Y = lt; Y < lb; Y++){ var q = (Y - lt) / (lb - lt); if(q < edge) rc(x, mix(P.lake[0], P.lake[1], q), X, Y, 1, 1); } }
    rn = mulberry(9); for(k = 0; k < 70; k++){ var wx = L0 + lw + rn() * (L1 - L0 - 2 * lw), wy = SH * (.665 + rn() * .07); rc(x, P.hi, wx, wy, 3 + rn() * 8, 1); }
    rn = mulberry(13); for(X = Math.round(L0 + lw * .6); X < L1 - lw * .6; X += 2){ var sh = SH * (.012 + .025 * rn()); rc(x, mix(P.p1, P.lake[1], .35), X, lt - sh, 3, sh + 1); }
    rn = mulberry(21);
    for(k = 0; k < 22; k++) bush(x, rn, .03 * RW + rn() * .42 * RW, SH * (.66 + rn() * .07), SH * (.02 + .03 * rn()), [P.bush[0], mix(P.bush[0], P.bush[1], .6)]);
    var TR = [[.045, .62, .685, .22], [.15, .5, .67, .12], [.215, .43, .655, .12], [.265, .35, .645, 0], [.315, .28, .64, 0], [.355, .21, .63, 0], [.39, .15, .625, 0], [.42, .1, .62, 0]];
    rn = mulberry(77);
    snag(x, Math.round(.115 * RW), Math.round(SH * .67), Math.round(SH * .6), P.trunk);
    TR.forEach(function(t, idx){ var h = Math.round(t[1] * SH); pine(x, rn, Math.round(t[0] * RW), Math.round(t[2] * SH), h, Math.round(h * (idx === 0 ? .36 : .34)), P.p1, P.p2, P.p3, P.trunk, t[3]); });
    rn = mulberry(88);
    [[.845, .17], [.9, .1], [.935, .12], [.965, .09]].forEach(function(t){ var px = Math.round(t[0] * RW); pine(x, rn, px, lt + 2, Math.round(t[1] * SH), Math.round(t[1] * SH * .34), P.p1, P.p2, P.p3, P.trunk, 0); });
    rn = mulberry(3);
    [[.2, .735, .018], [.255, .75, .012], [.085, .725, .012], [.97, .76, .014]].forEach(function(r){ rock(x, r[0] * RW, r[1] * SH, r[2] * SH, P); });
    [[.48, .7, .03], [.6, .765, .022], [.95, .74, .03]].forEach(function(b){ bush(x, rn, b[0] * RW, b[1] * SH, b[2] * SH, P.bush); });
    for(k = 0; k < RW * .3; k++){ var gx = rn() * RW, gy = SH * (.7 + rn() * .1), gh = 2 + Math.floor(rn() * 4); rc(x, rn() > .4 ? P.tuft : P.g3, gx, gy - gh, 1, gh); }
    return { sky: sky, far: far, mid: mid, gr: ground(P, i, RW, SH), near: near(P.fgd, mix(P.fgd, P.p2, .45), 640), fgd: P.fgd };
  }
  /* yakın ön plan (1.5 x): koyu kaya, kütük, eğrelti ve ot silüetleri; aralarda boşluk bırakır. c1 koyu, c2 kenar ışığı */
  var NH = 64;
  function near(c1, c2, w){
    var c = mk(w, NH), x = c.getContext('2d'), rn = mulberry(61), k, j;
    function at(fn){ fn(0); fn(-w); fn(w); }
    for(k = 0; k < w * .35; k++){ var bx = Math.floor(rn() * w), h = 4 + Math.floor(rn() * 12), bend = rn() > .5 ? 1 : -1; rc(x, c1, bx, NH - h, 1, h); if(h > 10) rc(x, c2, bx + bend, NH - h, 1, 2); }
    [[.08, 'rock', 14], [.3, 'fern', 22], [.47, 'log', 12], [.7, 'rock', 10], [.86, 'fern', 18]].forEach(function(o){
      var cx = o[0] * w, s = o[2];
      at(function(d){ var X = cx + d;
        if(o[1] === 'rock'){ ell(x, X, NH - s * .45, s * 1.3, s * .7, c1); ell(x, X - s * .3, NH - s * .8, s * .6, s * .25, c2); ell(x, X - s * .2, NH - s * .75, s * .5, s * .22, c1); }
        if(o[1] === 'log'){ rc(x, c1, X - s * 2.4, NH - s, s * 4.8, s); ell(x, X + s * 2.4, NH - s / 2, s * .3, s / 2, c2); rc(x, c2, X - s * 2.4, NH - s, s * 4.8, 1); }
        if(o[1] === 'fern'){ for(j = -5; j <= 5; j++){ var ang = j * .26, len = s * (1 - Math.abs(j) * .07);
          for(var t = 0; t < len; t++) rc(x, t > len - 3 ? c2 : c1, X + Math.sin(ang) * t + (t * t) / (len * 3) * Math.sign(j || 1), NH - Math.cos(ang) * t, 2, 1); } }
      }); });
    return c;
  }
  function rock(x, cx, cy, rr, P){ ell(x, cx, cy, rr * 1.2, rr, P.rock[0]); ell(x, cx - rr * .15, cy - rr * .25, rr * .8, rr * .6, P.rock[1]); }
  /* patika + altındaki zemin: RW genişliğinde, yatayda kesintisiz tekrarlanan şerit. Üst kenarı (GM) patikanın en yüksek dalgası */
  var GM = .013, GTH = .05;
  function ground(P, i, RW, SH){
    var gh = Math.ceil(SH * .54), c = mk(RW, gh), x = c.getContext('2d'), m = Math.ceil(SH * GM), th2 = Math.round(SH * GTH), X, k, rn = mulberry(77), TAU = 6.2832;
    function wrap(fn){ fn(0); fn(-RW); fn(RW); }
    for(X = 0; X < RW; X++){ var w1 = Math.round(Math.sin(X / RW * TAU * 2) * SH * .008 + Math.sin(X / RW * TAU * 5) * SH * .004), t0 = m + w1, gt = t0 + th2;
      rc(x, P.path[0], X, t0, 1, th2 * .3); rc(x, P.path[1], X, t0 + th2 * .3, 1, th2 * .45); rc(x, P.path[2], X, t0 + th2 * .75, 1, th2 * .25);
      rc(x, P.g2, X, gt, 1, SH * .1); rc(x, mix(P.g2, P.g3, .5), X, gt + SH * .1, 1, SH * .06); rc(x, P.g3, X, gt + SH * .16, 1, gh);
      rc(x, mix(P.path[2], '#000000', .45), X, gt, 1, 2);                                     // patikayı zeminden ayıran kenar gölgesi
      if(hash(X * 1.7) > .62) rc(x, hash(X * 2.3) > .5 ? P.tuft : P.g1, X, t0 - 1 - Math.round(hash(X * 3.1) * 2), 1, 3);   // üst kenara taşan çimen dişleri
      if(hash(X * 4.9) > .8) rc(x, P.g2, X, gt - 2, 1, 2); }
    for(k = 0; k < RW / 2; k++) rc(x, rn() > .5 ? mix(P.path[0], '#ffffff', .25) : P.path[2], rn() * RW, m + rn() * th2, 2, 1);
    for(k = 0; k < RW * gh / 55; k++){ var tx = Math.floor(rn() * RW), ty = m + th2 + 2 + Math.floor(rn() * gh); rc(x, rn() > .5 ? P.tuft : P.g3, tx, ty, rn() > .6 ? 2 : 1, 1); }
    rn = mulberry(3);
    [[.34, .125, .018], [.46, .155, .012], [.15, .135, .016], [.7, .2, .014]].forEach(function(r){ wrap(function(o){ rock(x, r[0] * RW + o, m + r[1] * SH, r[2] * SH, P); }); });
    [[.78, .09, .04], [.93, .12, .05], [.55, .22, .045], [.1, .28, .05]].forEach(function(b){ wrap(function(o){ bush(x, mulberry(b[0] * 1e3),b[0] * RW + o, m + b[1] * SH, b[2] * SH, P.bush); }); });
    for(k = 0; k < RW * .4; k++){ var gx = rn() * RW, gy = m + th2 + 4 + rn() * gh, h3 = 2 + Math.floor(rn() * 4); rc(x, rn() > .4 ? P.tuft : P.g3, gx, gy - h3, 1, h3); }
    if(i > 0) for(k = 0; k < 40; k++) rc(x, k % 3 ? '#ffe27a' : '#f4b1c4', rn() * RW, m + th2 + 4 + rn() * SH * .25, 1, 1);
    return c;
  }

  /* yalnız son boyut tutulur: pencere boyutu değiştikçe eski tuvaller birikmesin */
  var cache = null, cacheKey = '';
  function build(SW, SH){ var key = SW + 'x' + SH; if(key !== cacheKey){ cache = [0, 1, 2, 3].map(function(i){ return scene(i, SW, SH); }); cacheKey = key; } return cache; }

  function blit(ctx, tile, off, y, W, smooth){
    var tw = tile.width, s = ((off % tw) + tw) % tw; if(!smooth) s = Math.round(s);
    for(var x = -s; x < W; x += tw) ctx.drawImage(tile, x, y);
  }
  /* o: sc (manzara dizisi), p (0..sc.length-1: hangi manzara; ormanda yol konumu, çağ yolculuğunda soru), era (çağ: orman süsleri yok), c (uzak manzara kayması 0..1), cam (kamera: patika ve ön plan kayması), py (patikanın ekrandaki satırı),
     t, speed, blur (hareket bulanıklığı, mantıksal px), sparks, fg (ön plan otları) */
  function draw(ctx, W, H, o){
    var sc = o.sc, p = o.p, t = o.t, i = Math.min(sc.length - 2, Math.floor(p)), f = p >= sc.length - 1 ? 1 : p - i, rn, n, low = !!o.low, fa = f * f * (3 - 2 * f);
    ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    /* paralaks: her katman kameranın k katı kayar. Tuval CSS'te kesirli kaydırıldığı için (o.cf) katman konumu bunu geri alır;
       kayarken (o.cs) alt piksel ve yumuşatma, dururken keskin. Patika (k = 1) her zaman tam piksel */
    var cf = o.cf || 0, sm = !!o.cs, dy = o.py - Math.round(H * .795), gy = o.py - Math.ceil(H * GM), A = sc[i], B = sc[i + 1];   // i aşağıda döngüde yeniden kullanılır
    function lay(L, k, y){
      ctx.imageSmoothingEnabled = sm && k !== 1;
      blit(ctx, A[L], (o.cam + cf) * k - cf, y, W, sm);
      if(f > .003){ ctx.globalAlpha = fa; blit(ctx, B[L], (o.cam + cf) * k - cf, y, W, sm); ctx.globalAlpha = 1; }
      ctx.imageSmoothingEnabled = false;
    }
    lay('sky', 0, dy); lay('far', .1, dy); lay('mid', .45, dy); lay('gr', 1, gy);
    for(var Y = Math.round(H * .9); Y < H; Y += 2){ ctx.globalAlpha = .15 + .5 * (Y - H * .9) / (H * .1); rc(ctx, A.fgd, 0, Y, W, 2); } ctx.globalAlpha = 1;
    // yıldızlar (yalnız geceye yakınken)
    n = o.era ? 0 : Math.max(0, 1 - p * 1.25);
    if(n > 0){
      rn = mulberry(808); ctx.globalAlpha = n;
      for(i = 0; i < (low ? 16 : 40); i++){ var sx = Math.floor(rn() * W), sy = Math.floor(rn() * H * .34), ph = rn() * 6.28;
        if(Math.sin(t * 1.6 + ph) > -.3) rc(ctx, '#e8f1ff', sx, sy, 1, 1); }
      ctx.globalAlpha = 1;
    }
    // düşen yapraklar
    rn = mulberry(505);
    for(i = 0; i < (o.era ? 0 : low ? 4 : 10); i++){ var lx0 = rn() * W, sp = 6 + rn() * 8, lp = rn() * 6.28, ly0 = rn() * H;
      var lx = ((lx0 - o.cam * .6 + Math.sin(t * 1.2 + lp) * 8) % W + W) % W, ly = ((ly0 + t * sp) % (H + 10)) - 5;
      rc(ctx, i % 3 ? '#c9772e' : '#d9a441', Math.round(lx), Math.round(ly), 2, 1); }
    // ateşböcekleri (gece ve şafakta)
    n = o.era ? 0 : Math.max(0, Math.min(1, 1.9 - p));
    if(n > 0){
      rn = mulberry(404); ctx.globalAlpha = n;
      for(i = 0; i < (low ? 8 : 24); i++){
        var bx = rn() * W * 1.2, by = H * .5 + rn() * H * .36, ph2 = rn() * 6.28;
        var fx = ((bx + Math.sin(t * .6 + ph2) * 7 - o.cam * .3) % (W + 20) + (W + 20)) % (W + 20) - 10, fy = by + Math.sin(t * .9 + ph2 * 2) * 5;
        if(Math.sin(t * 1.8 + ph2 * 3) > -.2){ rc(ctx, 'rgba(255,233,122,.28)', Math.round(fx) - 1, Math.round(fy) - 1, 3, 3); rc(ctx, '#ffe97a', Math.round(fx), Math.round(fy), 1, 1); }
      }
      ctx.globalAlpha = 1;
    }
    lay('near', 1.5, H - NH);
    // hız çizgileri (hızlı koşuda)
    if(o.speed > W * 1.4 && !low){
      rn = mulberry(77 + Math.floor(t * 12));
      for(i = 0; i < 9; i++){ var ln = 10 + Math.min(o.speed, 900) / 12, sxl = W - ((t * o.speed * 1.4 + rn() * W) % (W + ln)); rc(ctx, 'rgba(255,255,255,.3)', Math.round(sxl), Math.floor(H * .3 + rn() * H * .55), Math.round(ln), 1); }
    }
    // hafif hareket bulanıklığı: kare kendi üstüne, hareketin tersine birkaç piksel kaydırılıp saydam basılır
    if(o.blur >= 1){ ctx.globalAlpha = .3; ctx.drawImage(ctx.canvas, Math.round(o.blur), 0); ctx.drawImage(ctx.canvas, -Math.round(o.blur), 0); ctx.globalAlpha = 1; }
    if(o.sparks) o.sparks.forEach(function(q){ rc(ctx, q.c, Math.round(q.x), Math.round(q.y), q.s, q.s); });
  }
  return { draw: draw, build: build, near: near };
})();

var Stage = (function(){
  var host = $('stage'), cv = $('stageCv'), cx = cv.getContext('2d'), foxEl = $('fox'), track = $('track'), mbg = $('mbg');
  var W = 0, H = 0, SC = 2, vw = -1, vh = -1, on = false, home = false, auto = false, raf = 0, last = 0, T = 0, scn = null, PY = 0, mb = -1;
  /* çağ yolculuğu (tema paketi): tema = paket id, scE = soru başına manzara (7), hat = tilkinin şapkası, hi = şapkanın çağı */
  var tema = null, scE = null, hat = null, hi = -1;
  /* seviyeye göre tilkinin yolu (ekran genişliği katı; en az bir ekran: eski kart çıkar, yenisi girer), süresi (sn) ve yürüyüşü.
     Süre kısaldıkça ve yol uzadıkça hız artar: pas/süre doldu < yaygın < tanıdık < nadir < çok nadir */
  var GAIT = ['walk', 'run', 'sprint'];
  var GO = [[1.05, 2, 'walk'], [1.25, 1.6, 'walk'], [1.65, 1.3, 'run'], [2.2, 1.15, 'run'], [2.8, 1.05, 'sprint']];
  var s = { cam: 0, camv: 0, fox: 0, f0: 0, f1: 0, ft0: 0, fdur: 1, walk: false, speed: 0, sparks: [], alt: 0, a0: 0, a1: 0, at0: 0, adur: 1, climb: false, py: 0, lead: .22, e: 0, e0: 0, e1: 0, et0: 0, edur: 1, eg: false };
  function size(){
    var w = window.innerWidth, h = window.innerHeight;
    /* oyunda patika ekranın altına yakın, altındaki cevap kutusu ve yol ölçerine yer kalacak kadar yukarıda (CSS: --py, --pth) */
    PY = Math.round(Math.max(h * .5, h - 290) / SC);
    if(W && w === vw && h <= vh){ layout(); return; }      // yalnız genişlik değişince ya da ekran uzayınca yeniden kur (mobilde adres çubuğu oynar)
    if(w !== vw) vh = 0; vw = w; vh = Math.max(vh, h);
    SC = Math.max(2, Math.round(w / 640)) + (S.opt.low ? 1 : 0);   // düşük güç: daha az piksel
    W = Math.ceil(w / SC) + 2; H = Math.ceil(vh / SC) + 2;
    cv.width = W; cv.height = H; cv.style.width = (W * SC) + 'px'; cv.style.height = (H * SC) + 'px';
    scn = Scene.build(Math.max(Math.ceil(W * 1.12), Math.round(H * 1.78)), H); eras();
    PY = Math.round(Math.max(h * .5, h - 290) / SC); layout();
  }
  function layout(){
    var r = document.documentElement.style;
    r.setProperty('--py', (PY * SC) + 'px'); r.setProperty('--pth', (Math.round(H * .05) * SC) + 'px');
  }
  function homeY(){ return Math.round(H * .795); }
  /* soru i'nin manzarası: çağ i % çağ sayısı */
  function eras(){ if(!tema || !W){ scE = null; return; } var b = Cag.build(tema, Math.max(Math.ceil(W * 1.12), Math.round(H * 1.78)), H); scE = [0, 1, 2, 3, 4, 5, 6].map(function(q){ return b[q % b.length]; }); }
  function era(q){ var l = Cag.ERAS[tema]; return l[q % l.length]; }
  function draw(){
    var bl = S.opt.low ? 0 : Math.min(2, Math.abs(s.camv) / (W * 1.1));
    /* tuval tam mantıksal pikselde çizilir, artan kesir (cf) tuvali CSS'te kaydırır: yavaş kayışta 2-3 px'lik sıçrama olmaz */
    var cf = s.cam - Math.floor(s.cam);
    cv.style.transform = cf ? 'translateX(' + (-cf * SC).toFixed(2) + 'px)' : '';
    Scene.draw(cx, W, H, { sc: scE || scn, p: scE ? s.e : altP(s.alt), era: !!scE, cam: s.cam - cf, cf: cf, cs: s.climb || s.walk || Math.abs(s.camv) > .5, py: Math.round(s.py), t: T, speed: Math.abs(s.camv), blur: bl, sparks: s.sparks, low: S.opt.low });
    place();
  }
  /* tilki ve soru kartları: dünya konumu (mantıksal px) - kamera = ekranın ortasından uzaklık. Kartlar hızla orantılı, yatay bulanıklaşır */
  function place(){
    var half = W * SC / 2;
    foxEl.style.transform = 'translateX(' + ((s.fox - s.cam) * SC).toFixed(2) + 'px)';   // alt piksel: akıcı kayış
    for(var c = track.firstElementChild; c; ){
      var nx = c.nextElementSibling, off = (+c.getAttribute('data-wx') - s.cam) * SC;
      if(off < -half * 2) track.removeChild(c);   /* ekranın tamamen solunda: sil */ else c.style.transform = 'translateX(' + off.toFixed(2) + 'px)';
      c = nx;
    }
    sgn = sgn.filter(function(g){ var off = (g.wx - s.cam) * SC; if(off < -half * 2){ g.el.remove(); return false; } g.el.style.transform = 'translateX(' + (off - 13 * SC).toFixed(2) + 'px)'; return true; });
    var b = Math.round(Math.min(4, Math.abs(s.camv) * SC / 700) * 2) / 2;
    if(b !== mb){ mb = b; mbg.setAttribute('stdDeviation', b + ' 0'); track.style.filter = b ? 'url(#mbf)' : ''; }
  }
  function ease(p){ return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  /* ana sayfada yol kendiliğinden yavaşça gece > şafak > sabah > öğle > geri döner */
  function update(dt){
    if(home && auto && !s.climb){ var hp = 1.5 - 1.5 * Math.cos(T / 28 * 6.2832); s.alt += (hp / 3 * ALT_TOP - s.alt) * Math.min(1, dt * 1.5); }
    s.py += ((home ? homeY() : PY) - s.py) * Math.min(1, dt * 4);
    var fv = 0;
    if(s.walk){
      var p = Math.min(1, (T - s.ft0) / s.fdur), nf = s.f0 + (s.f1 - s.f0) * ease(p);
      fv = (nf - s.fox) / (dt || 1); s.fox = nf;
      if(p >= 1){ s.walk = false; s.fox = s.f1; fox('rest'); }
      /* vites: anlık hıza göre yürü/koş/depar (ekran genişliği/sn), cevabın kazandığı yürüyüşü (gait) aşmadan; hızlanırken yükselir, varırken düşer */
      else { var v = fv / W, want = v > 1.5 ? 2 : v > .6 ? 1 : 0; fox(GAIT[Math.min(want, GAIT.indexOf(s.gait))]); }
    }
    /* kamera tilkiyi gecikmeli izler (kritik sönümlü yay); tilki ekranın ortasından en çok %22 öne geçebilir */
    var w0 = 3.2, lead = W * s.lead;
    s.camv += (w0 * w0 * (s.fox - s.cam) - 2 * w0 * s.camv) * dt; s.cam += s.camv * dt;
    if(s.cam < s.fox - lead){ s.cam = s.fox - lead; s.camv = Math.max(s.camv, fv); }
    if(Math.abs(s.fox - s.cam) < .05 && Math.abs(s.camv) < 1 && !s.walk){ s.cam = s.fox; s.camv = 0; }
    if(s.climb){
      var q = Math.min(1, (T - s.at0) / s.adur);
      s.alt = s.a0 + (s.a1 - s.a0) * ease(q); if(q >= 1){ s.climb = false; s.alt = s.a1; }
    }
    if(s.eg){ var qe = Math.min(1, (T - s.et0) / s.edur); s.e = s.e0 + (s.e1 - s.e0) * ease(qe); if(qe >= 1){ s.eg = false; s.e = s.e1; } }
    if(tema && Math.round(s.e) !== hi) hatOn();
    for(var i = s.sparks.length - 1; i >= 0; i--){ var k = s.sparks[i]; k.life -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 40 * dt; if(k.life <= 0) s.sparks.splice(i, 1); }
  }
  function step(now){
    raf = 0; if(!on) return;
    if(S.opt.low && now - last < 40){ raf = requestAnimationFrame(step); return; }   // düşük güç: ~25 kare/sn
    var dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; update(dt); draw();
    raf = requestAnimationFrame(step);
  }
  function kick(){ if(!on) return; if(!raf){ last = performance.now(); raf = requestAnimationFrame(step); } }
  /* tilkinin sprite'ı: walk | run | sprint | rest (yürüme karesi, kıpırtısız) */
  function fox(st){
    var f = FOXIMG[st === 'rest' ? 'idle' : st], fw = foxEl.firstElementChild;
    if(fw.getAttribute('data-st') !== st){ fw.firstElementChild.src = f.u; fw.style.width = kp(f.fw); fw.style.height = kp(f.fh); fw.setAttribute('data-st', st); foxEl.className = 'fox b-' + st; }
  }
  /* çağın şapkası: tilkinin başına oturur, karelerde başla birlikte kayar (sahne.css hat-*) */
  function kp(v){ return 'calc(var(--k,2) * ' + v + 'px)'; }
  function hatOn(){
    if(hat){ hat.remove(); hat = null; document.documentElement.style.removeProperty('--hat'); } hi = Math.round(s.e); if(!tema) return;
    hat = Cag.hatCanvas(era(hi).sapka); hat.className = 'hat'; hat.setAttribute('data-sapka', era(hi).sapka); foxEl.appendChild(hat); hatPos();
  }
  function hatPos(){
    if(!hat) return;
    var h = Cag.HAT[hat.getAttribute('data-sapka')], P = Cag.HP, w = h.rows[0].length * P, hs = hat.style;
    hs.left = kp(h.x - FOXIMG.walk.fw / 2 - w / 2); hs.top = kp(h.y - h.base * P); hs.width = kp(w); hs.height = kp(h.rows.length * P);
    document.documentElement.style.setProperty('--hat', kp(Math.max(0, h.base * P - h.y)));   // soru kartı şapkanın üstünde dursun
  }
  /* tema paketi oyunu: id (Cag.ERAS'ta varsa) çağ yolculuğunu açar, yoksa orman */
  function setTema(id){
    id = Cag.ERAS[id] ? id : null; if(id === tema) return;
    tema = id; s.e = s.e1 = 0; s.eg = false; eras(); hatOn(); if(on) draw();
  }
  /* soru q'nun çağına geç; dur verilirse o sürede (tilkiyle birlikte) */
  function setEra(q, dur){
    if(!tema) return;
    if(!dur){ if(!(s.eg && s.e1 === q)){ s.e = s.e1 = q; s.eg = false; } kick(); return; }
    s.e0 = s.e; s.e1 = q; s.et0 = T; s.edur = dur; s.eg = true; kick();
  }
  function zone(){ return tema ? era(Math.round(s.e)).ad : null; }
  /* cevabın seviyesine göre tilki patikada ilerler; dönen değer süre (sn). Kamera arkadan gelir */
  function travel(tier){
    var g = GO[tier] || GO[0];
    s.f0 = s.fox; s.f1 = (s.walk ? s.f1 : s.fox) + Math.round(W * g[0]); s.ft0 = T; s.fdur = g[1]; s.walk = true; s.gait = g[2]; s.lead = tier >= 3 ? .28 : .22; fox('walk'); kick();   // nadir/çok nadirde kamera daha geride: fırlayış büyür
    return g[1];
  }
  /* tilkinin vardığı (ya da varacağı) dünya konumu: yeni soru kartı buraya konur */
  function target(){ return s.walk ? s.f1 : s.fox; }
  /* yeni oyun: tilki ve kamera başa, eski kartlar silinir */
  function reset(){ s.fox = s.cam = s.camv = s.f0 = s.f1 = 0; s.walk = false; track.innerHTML = ''; signs(); fox('rest'); }
  /* yol tabelaları: tilkinin durduğu her yerde, patikanın arka kenarında o ana kadarki yol (DOM: piksel yazı keskin kalsın).
     Dünya konumu wx (tilkinin burnunun biraz önü); kartlar gibi kamerayla kayar, ekranın solundan çıkınca silinir */
  var SIGN = {}, sgn = [];
  function signImg(kind){
    if(SIGN[kind]) return SIGN[kind];
    var c = document.createElement('canvas'), x; c.width = 26; c.height = 30; x = c.getContext('2d');
    function r(X, Y, w, h, col){ x.fillStyle = col; x.fillRect(X, Y, w, h); }
    if(kind === 'misir'){        // kum taşı dikilitaş, altın tepelik, yazı levhası
      r(9, 10, 8, 20, '#c9a36a'); r(9, 10, 2, 20, '#e6c98e'); r(15, 10, 2, 20, '#9a7442'); r(10, 6, 6, 4, '#f2c43a'); r(11, 4, 4, 2, '#f2c43a'); r(12, 3, 2, 1, '#fff1c2');
      r(1, 12, 24, 11, '#7a5428'); r(2, 13, 22, 9, '#e8cc8a');
    } else if(kind === 'osmanli'){   // yuvarlak başlı mermer mil taşı
      r(4, 5, 18, 25, '#6e6a62'); r(5, 3, 16, 2, '#6e6a62'); r(7, 2, 12, 1, '#6e6a62');
      r(5, 5, 16, 24, '#e9e4d8'); r(6, 3, 14, 2, '#e9e4d8'); r(5, 5, 2, 24, '#fbf7ec'); r(19, 5, 2, 24, '#c9c2b2'); r(2, 28, 22, 2, '#5c5448');
      r(1, 12, 24, 11, '#5c5448'); r(2, 13, 22, 9, '#f4efe2');
    } else {                         // ahşap yol tabelası
      r(11, 10, 4, 20, '#4a2e18'); r(11, 10, 1, 20, '#6b4423');
      r(1, 12, 24, 11, '#4a2e18'); r(2, 13, 22, 9, '#c08a50'); r(2, 13, 22, 1, '#e0a868'); r(3, 17, 20, 1, '#a8743e'); r(3, 14, 1, 1, '#4a2e18'); r(22, 14, 1, 1, '#4a2e18');
    }
    return (SIGN[kind] = c.toDataURL());
  }
  function sign(wx, txt){
    var el = document.createElement('div'), kind = tema ? (era(s.e1).tabela || 'orman') : 'orman';
    el.className = 'tabela'; el.innerHTML = '<b>' + esc(txt) + '</b>';
    el.style.cssText = 'width:' + 26 * SC + 'px;height:' + 30 * SC + 'px;background-image:url(' + signImg(kind) + ');font-size:' + 4 * SC + 'px;--sc:' + SC + 'px';
    host.insertBefore(el, foxEl); sgn.push({ el: el, wx: wx + 60 }); place();
  }
  function signs(){ sgn.forEach(function(g){ g.el.remove(); }); sgn = []; }
  /* yolu (metre) ayarla; dur verilirse o sürede ilerleyerek (arka plan karışır) */
  function setAlt(m, dur){
    auto = false;
    if(!dur && s.climb && s.a1 === m) return;      // aynı hedefe zaten gidiyor: sıçratma
    if(!dur){ s.alt = m; s.climb = false; kick(); return; }
    s.a0 = s.alt; s.a1 = m; s.at0 = T; s.adur = dur; s.climb = true; kick();
  }
  /* ekran koordinatında (CSS px) kıvılcım patlaması */
  function sparkAt(px, py, tier){
    var n = tier >= 4 ? 28 : 16, X = px / SC, Y = py / SC;
    for(var i = 0; i < n; i++) s.sparks.push({ x: X + (Math.random() - .5) * 24, y: Y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 30, vy: -16 - Math.random() * 28, life: .8 + Math.random() * .7, c: i % 2 ? '#ffe97a' : (tier >= 4 ? '#b6ff5a' : '#ffd23f'), s: i % 5 ? 1 : 2 });
    kick();
  }
  /* h: true = ana sayfa (kendiliğinden dönen manzara), yoksa oyun. Soru ekranı (qview) sınıfını VIEWS.oyun ekler */
  function show(h){
    h = !!h; document.body.classList.remove('qview'); if(h){ setTema(null); signs(); }
    if(on && home === h) return;
    var was = on; on = true; home = h; auto = h;
    if(!was){ size(); s.py = h ? homeY() : PY; host.style.display = 'block'; }
    document.body.classList.toggle('ingame', !h); document.body.classList.toggle('home', h); kick();
  }
  function hide(){ document.body.classList.remove('qview'); if(!on) return; on = false; home = false; auto = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } host.style.display = 'none'; document.body.classList.remove('ingame'); document.body.classList.remove('home'); }
  /* düşük güç ayarı değişince yeniden kur */
  function refresh(){ vw = -1; if(on){ size(); draw(); } }
  window.addEventListener('resize', function(){ if(on){ size(); draw(); } });
  return { show: show, hide: hide, travel: travel, target: target, reset: reset, fox: fox, place: place, sparkAt: sparkAt, setAlt: setAlt, refresh: refresh, tema: setTema, era: setEra, zone: zone, sign: sign };
})();
