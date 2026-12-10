/* ---------- orman sahnesi ----------
   Tam ekran, katmanlı paralaks orman (gökyüzü, tepeler, çamlar, çayır, patika, ön plan otları),
   bulutlar, ateşböcekleri, düşen yapraklar. Tilki bu sahnede DEĞİL; popup'ın yanında "buddy" olarak durur.
   Katmanlar bir kez kodla üretilir (harici görsel yok); canvas küçük çözünürlükte çizilip CSS ile büyütülür. */
/* hareket: sistem 'hareketi azalt' derse varsayılan kapalı; kullanıcı Ayarlar'dan açabilir (S.motion: auto | on | off) */
var SYSRED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function reduced(){ return S.motion === 'off' || (S.motion !== 'on' && SYSRED); }
function applyMotion(){ var c = document.documentElement.classList; c.toggle('mo', S.motion === 'on'); c.toggle('calm', S.motion === 'off'); }
applyMotion();
var ICON_URL = '@@ICON@@';
var FOXIMG = /*@@FOXIMG@@*/null;
var World = (function(){
  var TW = 512, PAD = 200, TH = 110, TL = null;
  function mk(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  /* karo: üstte PAD kadar boşluk (uzun ekranlarda ağaç tepeleri kesilmesin); çizim koordinatları 0..TH */
  function tile(w, fn){ var c = mk(w, TH + PAD), x = c.getContext('2d'); x.translate(0, PAD); fn(x); return c; }
  function rc(x, col, X, Y, w, h){ x.fillStyle = col; x.fillRect(X, Y, w, h); }
  function hex(c){ return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, t){ var A = hex(a), B = hex(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')'; }
  function grad(stops, y){ for(var i = 1; i < stops.length; i++){ if(y <= stops[i][0]){ var a = stops[i - 1], b = stops[i]; return mix(a[1], b[1], (y - a[0]) / (b[0] - a[0] || 1)); } } return stops[stops.length - 1][1]; }
  function pine(x, cx, base, h, w, c1, c2){
    var tiers = Math.max(3, Math.round(h / 9)), th = h / tiers;
    for(var r = 0; r < h; r++){
      var tier = Math.floor(r / th), inner = r - tier * th;
      var half = Math.max(1, Math.round((w / 2) * ((tier + 1) / tiers) * (0.4 + 0.6 * inner / th)));
      var y = base - h + r, sh = Math.round(half * 0.3);
      rc(x, c1, cx - half, y, half * 2 + 1, 1);
      rc(x, c2, cx + sh, y, half - sh + 1, 1);
    }
    rc(x, '#2b1d16', cx - 1, base - 2, 3, 3);
  }
  function wrap(cx, fn, tw){ fn(cx); fn(cx - tw); fn(cx + tw); }
  function hills(x, base, a1, f1, a2, f2, ph, col, rim){
    for(var X = 0; X < TW; X++){ var a = X / TW * Math.PI * 2, y = Math.round(base + Math.sin(a * f1 + ph) * a1 + Math.sin(a * f2) * a2);
      rc(x, col, X, y, 1, TH - y + 4); if(rim) rc(x, rim, X, y, 1, 1); }
  }
  function forest(x, seed, hmin, hr, wmin, wr, gmin, gr, base, c1, c2){
    var rn = mulberry(seed), X;
    rc(x, c2, 0, base - 10, TW, 24);
    for(X = 0; X < TW; X += gmin + Math.floor(rn() * gr)){
      var h = hmin + Math.floor(rn() * hr), w = wmin + Math.floor(rn() * wr);
      wrap(X, function(cx){ pine(x, cx, base, h, w, c1, c2); }, TW);
    }
    rc(x, c2, 0, base - 1, TW, 14);
  }
  function build(){
    var T = {}, X, i;
    T.hf = tile(TW, function(x){ hills(x, 58, 5, 2, 3, 5, 0, '#9db5ba', '#bacfd1'); });
    T.hm = tile(TW, function(x){ hills(x, 67, 4, 3, 2, 7, 2, '#7b9c97', '#93b2ac'); });
    T.tf = tile(TW, function(x){ forest(x, 11, 14, 12, 8, 4, 5, 7, 84, '#5a8377', '#4a7367'); });
    T.tm = tile(TW, function(x){ forest(x, 29, 30, 22, 14, 6, 12, 14, 91, '#2f5d4d', '#244d3f'); });
    T.m = tile(TW, function(x){
      var rn = mulberry(5); for(var y = 84; y < 101; y++) rc(x, mix('#79a468', '#3f6e4a', (y - 84) / 16), 0, y, TW, 1);
      for(i = 0; i < 220; i++){ rc(x, rn() > .5 ? '#9cc27a' : '#355f3f', Math.floor(rn() * TW), 85 + Math.floor(rn() * 15), 1, 2); }
      for(i = 0; i < 26; i++){ rc(x, i % 3 ? '#ffe27a' : '#f4b1c4', Math.floor(rn() * TW), 86 + Math.floor(rn() * 11), 1, 1); }
    });
    T.p = tile(TW, function(x){
      var rn = mulberry(77);
      for(X = 0; X < TW; X++){ var a = X / TW * Math.PI * 2, top = 90 + Math.round(Math.sin(a * 3) * 1.4), bot = 99 + Math.round(Math.sin(a * 4 + 2) * 1.4);
        for(var y = top; y <= bot; y++){ var q = (y - top) / (bot - top); rc(x, q < .2 ? '#b0a07f' : q < .65 ? '#8f8066' : '#6f624e', X, y, 1, 1); } }
      for(i = 0; i < 90; i++){ rc(x, rn() > .5 ? '#c4b490' : '#5a4e3c', Math.floor(rn() * TW), 91 + Math.floor(rn() * 8), 2, 1); }
      for(X = 0; X < TW; X += 3){ if(rn() > .6) rc(x, '#7d6f57', X, 95 + Math.floor(rn() * 2), 2, 1); }
    });
    T.g = tile(TW, function(x){
      var rn = mulberry(9); rc(x, '#1f3829', 0, 101, TW, 4);
      for(X = 0; X < TW; X += 2){ var h = 2 + Math.floor(rn() * 5); rc(x, rn() > .5 ? '#2f5440' : '#3e6a4c', X, 103 - h, 1, h); }
    });
    T.n = tile(768, function(x){
      [[64, 120, 42], [388, 100, 36], [650, 128, 46]].forEach(function(t){
        wrap(t[0], function(cx){
          rc(x, '#241912', cx - 2, -40, 5, 150); rc(x, '#33231a', cx - 1, -40, 2, 150);
          pine(x, cx, 52, t[1], t[2], '#1d4235', '#122e24'); rc(x, '#241912', cx - 2, 50, 5, 54);
        }, 768);
      });
    });
    /* ekranın altına hizalı ön plan otları */
    function blades(seed, n, hmin, hr, c1, c2){
      var c = mk(TW, 60), x = c.getContext('2d'), rn = mulberry(seed);
      for(var k = 0; k < n; k++){ var bx = Math.floor(rn() * TW), h = hmin + Math.floor(rn() * hr), bend = rn() > .5 ? 1 : -1;
        rc(x, c1, bx, 60 - h, 1, h); rc(x, c2, bx + (h > 12 ? bend : 0), 60 - h, 1, 2); if(h > 16) rc(x, c1, bx + bend, 60 - h + 3, 1, 3); }
      return c;
    }
    T.b1 = blades(3, 170, 4, 14, '#12301f', '#2f5e3d');
    T.b2 = blades(8, 70, 10, 26, '#07150f', '#12301f');
    return T;
  }
  function blit(ctx, tile, off, y, W){
    var tw = tile.width, s = ((Math.round(off) % tw) + tw) % tw;
    for(var x = -s; x < W; x += tw) ctx.drawImage(tile, x, y);
  }
  var SKY = [[0, '#6fa3b0'], [40, '#9fc5ca'], [80, '#cfd4d0'], [112, '#ead0cc'], [140, '#f0d8cf']];
  function sky(W, H, dy){
    var c = mk(W, H), x = c.getContext('2d'), span = Math.max(60, dy + 100);
    for(var y = 0; y < H; y += 2) rc(x, grad(SKY, Math.min(140, y / span * 140)), 0, y, W, 2);
    return c;
  }
  var GND = [[0, '#2c4a32'], [10, '#1e3a27'], [50, '#102618'], [140, '#07130d']];
  function ground(W, H, dy){
    var h = Math.max(2, H - (dy + 100)), c = mk(W, h), x = c.getContext('2d'), rn = mulberry(61), y;
    for(y = 0; y < h; y += 2) rc(x, grad(GND, y), 0, y, W, 2);
    for(var i = 0; i < W * h / 90; i++) rc(x, 'rgba(120,170,110,.13)', Math.floor(rn() * W), Math.floor(rn() * h), 1, 1);
    return c;
  }
  function draw(ctx, W, H, o){
    TL = TL || build();
    var cam = o.cam, t = o.t, dy = o.dy, y0 = dy - PAD, i, rn;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(o.sky, 0, 0);
    // bulutlar (yavaş kayar)
    for(i = 0; i < 5; i++){ var cw = 20 + i * 6, cxp = ((i * 83 + t * (2 + i * .7)) % (W + cw * 2)) - cw, cyp = dy + 6 + i * 9;
      rc(ctx, 'rgba(255,255,255,.22)', Math.round(cxp), cyp, cw, 2); rc(ctx, 'rgba(255,255,255,.16)', Math.round(cxp) + 3, cyp - 1, cw - 7, 1); rc(ctx, 'rgba(255,255,255,.12)', Math.round(cxp) - 3, cyp + 2, cw + 4, 1); }
    blit(ctx, TL.hf, cam * .05, y0, W); blit(ctx, TL.hm, cam * .12, y0, W);
    blit(ctx, TL.tf, cam * .22, y0, W); blit(ctx, TL.tm, cam * .4, y0, W);
    blit(ctx, TL.m, cam * .75, y0, W); blit(ctx, TL.p, cam, y0, W);
    rc(ctx, 'rgba(214,228,232,.12)', 0, dy + 66, W, 14); rc(ctx, 'rgba(214,228,232,.10)', 0, dy + 78, W, 10);
    ctx.drawImage(o.gnd, 0, dy + 100);
    blit(ctx, TL.g, cam * 1.1, y0, W);
    blit(ctx, TL.n, cam * 1.35, y0, W);
    blit(ctx, TL.b1, cam * 1.6, H - 60, W);
    blit(ctx, TL.b2, cam * 2.2, H - 60, W);
    rc(ctx, 'rgba(190,215,225,.10)', 0, dy + 92, W, 8);
    // düşen yapraklar
    rn = mulberry(505);
    for(i = 0; i < 10; i++){ var sx = rn() * W, sp = 6 + rn() * 8, lp = rn() * 6.28, sy = rn() * H;
      var lx = ((sx - cam * .6 + Math.sin(t * 1.2 + lp) * 8) % W + W) % W, ly = ((sy + t * sp) % (H + 10)) - 5;
      rc(ctx, i % 3 ? '#c9772e' : '#d9a441', Math.round(lx), Math.round(ly), 2, 1); }
    // ateşböcekleri
    rn = mulberry(404);
    for(i = 0; i < 24; i++){
      var bx = rn() * W * 1.2, by = dy + 36 + rn() * Math.max(30, H - dy - 50), ph = rn() * 6.28;
      var fx = ((bx + Math.sin(t * .6 + ph) * 7 - cam * .3) % (W + 20) + (W + 20)) % (W + 20) - 10, fy = by + Math.sin(t * .9 + ph * 2) * 5;
      if(Math.sin(t * 1.8 + ph * 3) > -.2){ rc(ctx, 'rgba(255,233,122,.28)', Math.round(fx) - 1, Math.round(fy) - 1, 3, 3); rc(ctx, '#ffe97a', Math.round(fx), Math.round(fy), 1, 1); }
    }
    // hız çizgileri (hızlı koşuda)
    if(o.speed > 70){
      rn = mulberry(77 + Math.floor(t * 12));
      for(i = 0; i < 9; i++){ var ln = 10 + o.speed / 12, sxl = W - ((t * o.speed * 1.4 + rn() * W) % (W + ln)); rc(ctx, 'rgba(255,255,255,.3)', Math.round(sxl), dy + 30 + Math.floor(rn() * (H - dy - 60)), Math.round(ln), 1); }
    }
    if(o.sparks) o.sparks.forEach(function(p){ rc(ctx, p.c, Math.round(p.x), Math.round(p.y), p.s, p.s); });
  }
  return { draw: draw, sky: sky, ground: ground };
})();

var Stage = (function(){
  var host = $('stage'), cv = $('stageCv'), cx = cv.getContext('2d');
  var W = 0, H = 0, SC = 4, vw = -1, dy = 0, sky = null, gnd = null, on = false, raf = 0, last = 0, T = 0;
  var SCR = [20, 45, 100, 170, 280];            // seviyeye göre ormanın kayma miktarı (mantıksal piksel)
  var s = { scroll: 0, sc0: 0, sc1: 0, bt0: 0, bdur: 1, burst: false, speed: 0, sparks: [] };
  function size(){
    var w = window.innerWidth, h = window.innerHeight;
    if(w === vw && W) return; vw = w;
    SC = Math.max(2, Math.floor(Math.min(h / 200, Math.max(w / 170, 2.5)) * 2) / 2);
    W = Math.ceil(w / SC) + 2; H = Math.ceil(h / SC) + 2; dy = Math.round(H * .66 - 99);
    cv.width = W; cv.height = H; cv.style.width = (W * SC) + 'px'; cv.style.height = (H * SC) + 'px';
    sky = World.sky(W, H, dy); gnd = World.ground(W, H, dy);
  }
  function draw(){ World.draw(cx, W, H, { cam: s.scroll, t: T, dy: dy, sky: sky, gnd: gnd, speed: s.speed, sparks: s.sparks }); }
  function update(dt){
    if(s.burst){
      var p = Math.min(1, (T - s.bt0) / s.bdur), e = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
      s.scroll = s.sc0 + (s.sc1 - s.sc0) * e; s.speed = (s.sc1 - s.sc0) / s.bdur * (p < .5 ? 4 * p : 4 * (1 - p));
      if(p >= 1){ s.burst = false; s.speed = 0; s.scroll = s.sc1; }
    }
    for(var i = s.sparks.length - 1; i >= 0; i--){ var q = s.sparks[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 40 * dt; if(q.life <= 0) s.sparks.splice(i, 1); }
  }
  function step(now){
    raf = 0; if(!on) return;
    var dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; update(dt); draw();
    raf = requestAnimationFrame(step);
  }
  function kick(){ if(!on) return; if(reduced()){ draw(); return; } if(!raf){ last = performance.now(); raf = requestAnimationFrame(step); } }
  /* tier'e göre orman kayar: yürüyüşte yavaş, depar da hızlı; dur: saniye */
  function burst(tier, dur){
    var d = SCR[tier] || 0; if(!d) return;
    if(reduced()){ s.scroll += d; kick(); return; }
    s.sc0 = s.scroll; s.sc1 = s.scroll + d; s.bt0 = T; s.bdur = dur; s.burst = true; kick();
  }
  /* ekran koordinatında (CSS px) kıvılcım patlaması */
  function sparkAt(px, py, tier){
    if(reduced()) return;
    var n = tier >= 4 ? 28 : 16, X = px / SC, Y = py / SC;
    for(var i = 0; i < n; i++) s.sparks.push({ x: X + (Math.random() - .5) * 24, y: Y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 30, vy: -16 - Math.random() * 28, life: .8 + Math.random() * .7, c: i % 2 ? '#ffe97a' : (tier >= 4 ? '#b6ff5a' : '#ffd23f'), s: i % 5 ? 1 : 2 });
    kick();
  }
  function show(){
    if(on) return;
    on = true; size(); host.style.display = 'block'; document.body.classList.add('ingame'); kick();
  }
  function hide(){ if(!on) return; on = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } host.style.display = 'none'; document.body.classList.remove('ingame'); }
  window.addEventListener('resize', function(){ if(on){ size(); draw(); } });
  return { show: show, hide: hide, burst: burst, sparkAt: sparkAt };
})();

/* ana sayfa bandı: yalnızca orman; tilki bandın üstünde ayrı bir görsel olarak yürür */
var Banner = (function(){
  var W = 240, VH = 112, raf = 0, cx = null, sky = null, gnd = null, dy = 0, t = 0, last = 0, cv = null;
  function draw(){ World.draw(cx, W, VH, { cam: t * 14, t: t, dy: dy, sky: sky, gnd: gnd, speed: 0 }); }
  function step(now){ raf = 0; if(!cv || !document.body.contains(cv)) return; var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; draw(); raf = requestAnimationFrame(step); }
  function start(c){
    stop(); cv = c; cx = c.getContext('2d'); c.width = W; c.height = VH; dy = Math.round(VH * .6 - 99);
    sky = World.sky(W, VH, dy); gnd = World.ground(W, VH, dy); draw();
    if(!reduced()){ last = performance.now(); raf = requestAnimationFrame(step); }
  }
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } cv = null; }
  return { start: start, stop: stop };
})();
