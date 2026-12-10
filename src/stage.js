/* ---------- orman sahnesi ----------
   Katmanlı paralaks (gökyüzü, tepeler, çamlar, çayır, patika, ön plan), yürüyen tilki,
   ateşböcekleri ve mesafe cetveli. Tüm katmanlar bir kez kodla üretilir (harici görsel yok).
   Mantıksal piksel: canvas küçük çözünürlükte çizilir, CSS ile büyütülür (image-rendering: pixelated). */
var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var ICON_URL = '@@ICON@@';
var World = (function(){
  var TW = 512, PY = 93, RY = 102, TL = null;
  function mk(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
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
  function wrap(x, cx, fn, tw){ fn(cx); fn(cx - tw); fn(cx + tw); }
  function hills(x, base, a1, f1, a2, f2, ph, col, rim, h){
    for(var X = 0; X < TW; X++){ var a = X / TW * Math.PI * 2, y = Math.round(base + Math.sin(a * f1 + ph) * a1 + Math.sin(a * f2) * a2);
      rc(x, col, X, y, 1, h - y); if(rim) rc(x, rim, X, y, 1, 1); }
  }
  function rabbit(x, cx, by, col){ rc(x, col, cx, by - 5, 6, 4); rc(x, col, cx + 5, by - 7, 3, 3); rc(x, col, cx + 6, by - 11, 1, 4); rc(x, col, cx + 7, by - 10, 1, 3); rc(x, col, cx - 1, by - 4, 1, 2); rc(x, col, cx + 1, by - 1, 2, 1); rc(x, col, cx + 4, by - 1, 2, 1); }
  function deer(x, cx, by, col){
    rc(x, col, cx, by - 12, 12, 5); rc(x, col, cx + 1, by - 8, 1, 8); rc(x, col, cx + 3, by - 8, 1, 8); rc(x, col, cx + 9, by - 8, 1, 8); rc(x, col, cx + 11, by - 8, 1, 8);
    rc(x, col, cx + 11, by - 18, 2, 7); rc(x, col, cx + 12, by - 21, 4, 4); rc(x, col, cx + 15, by - 20, 2, 2);
    rc(x, col, cx + 12, by - 27, 1, 6); rc(x, col, cx + 10, by - 26, 2, 1); rc(x, col, cx + 14, by - 27, 1, 6); rc(x, col, cx + 15, by - 26, 2, 1); rc(x, col, cx + 11, by - 24, 1, 1);
  }
  function owl(x, cx, by, col){ rc(x, col, cx - 2, by - 6, 8, 6); rc(x, col, cx - 1, by - 1, 6, 5); rc(x, col, cx - 2, by - 9, 2, 3); rc(x, col, cx + 4, by - 9, 2, 3); rc(x, '#d8c860', cx, by - 5, 1, 1); rc(x, '#d8c860', cx + 3, by - 5, 1, 1); }

  function build(){
    var T = {}, r, X, i;
    T.hf = mk(TW, 110); hills(T.hf.getContext('2d'), 58, 5, 2, 3, 5, 0, '#9db5ba', '#bacfd1', 110);
    T.hm = mk(TW, 110); hills(T.hm.getContext('2d'), 67, 4, 3, 2, 7, 2, '#7b9c97', '#93b2ac', 110);
    // uzak ve orta çamlar
    function forest(c, seed, y0, hmin, hr, wmin, wr, gmin, gr, base, c1, c2, floor){
      var x = c.getContext('2d'), rn = mulberry(seed);
      rc(x, c2, 0, base - 10, TW, 24);
      for(X = 0; X < TW; X += gmin + Math.floor(rn() * gr)){
        var h = hmin + Math.floor(rn() * hr), w = wmin + Math.floor(rn() * wr);
        wrap(x, X, function(cx){ pine(x, cx, base, h, w, c1, c2); }, TW);
      }
      rc(x, floor, 0, base - 1, TW, 14);
    }
    T.tf = mk(TW, 110); forest(T.tf, 11, 0, 14, 12, 8, 4, 5, 7, 84, '#5a8377', '#4a7367', '#4a7367');
    T.tm = mk(TW, 110); forest(T.tm, 29, 0, 30, 22, 14, 6, 12, 14, 91, '#2f5d4d', '#244d3f', '#244d3f');
    // çayır
    T.m = mk(TW, 110); (function(x){
      var rn = mulberry(5); for(var y = 84; y < 101; y++) rc(x, mix('#79a468', '#3f6e4a', (y - 84) / 16), 0, y, TW, 1);
      for(i = 0; i < 220; i++){ var tx = Math.floor(rn() * TW), ty = 85 + Math.floor(rn() * 15); rc(x, rn() > .5 ? '#9cc27a' : '#355f3f', tx, ty, 1, 2); }
      for(i = 0; i < 26; i++){ rc(x, i % 3 ? '#ffe27a' : '#f4b1c4', Math.floor(rn() * TW), 86 + Math.floor(rn() * 11), 1, 1); }
    })(T.m.getContext('2d'));
    // patika
    T.p = mk(TW, 110); (function(x){
      var rn = mulberry(77);
      for(X = 0; X < TW; X++){ var a = X / TW * Math.PI * 2, top = 90 + Math.round(Math.sin(a * 3) * 1.4), bot = 99 + Math.round(Math.sin(a * 4 + 2) * 1.4);
        for(var y = top; y <= bot; y++){ var q = (y - top) / (bot - top); rc(x, q < .2 ? '#b0a07f' : q < .65 ? '#8f8066' : '#6f624e', X, y, 1, 1); } }
      for(i = 0; i < 90; i++){ rc(x, rn() > .5 ? '#c4b490' : '#5a4e3c', Math.floor(rn() * TW), 91 + Math.floor(rn() * 8), 2, 1); }
      for(X = 0; X < TW; X += 3){ if(rn() > .6) rc(x, '#7d6f57', X, 95 + Math.floor(rn() * 2), 2, 1); }
    })(T.p.getContext('2d'));
    // ön plan otları
    T.g = mk(TW, 110); (function(x){
      var rn = mulberry(9); rc(x, '#1f3829', 0, 101, TW, 4);
      for(X = 0; X < TW; X += 2){ var h = 2 + Math.floor(rn() * 5); rc(x, rn() > .5 ? '#2f5440' : '#3e6a4c', X, 103 - h, 1, h); }
    })(T.g.getContext('2d'));
    // yakın büyük çamlar (yalnızca taç; gövde çıplak)
    T.n = mk(768, 110); (function(x){
      [[64, 120, 42], [388, 100, 36], [650, 128, 46]].forEach(function(t){
        wrap(x, t[0], function(cx){
          rc(x, '#241912', cx - 2, 38, 5, 70, '#241912'); rc(x, '#33231a', cx - 1, 38, 2, 70);
          pine(x, cx, 52, t[1], t[2], '#1d4235', '#122e24'); rc(x, '#241912', cx - 2, 50, 5, 54);
        }, 768);
      });
    })(T.n.getContext('2d'));
    // alt (karanlık) bölge siluetleri; y=0 cetvel hizası (RY)
    T.l1 = mk(TW, 170); hills(T.l1.getContext('2d'), 30, 6, 3, 3, 7, 0, '#1d445a', '#2d5d74', 170);
    T.l2 = mk(TW, 170); (function(x){
      hills(x, 52, 5, 2, 3, 6, 1, '#133349', '#1c4660', 170);
      [[90, 'd'], [330, 'r'], [450, 'r']].forEach(function(a){
        var by = Math.round(52 + Math.sin(a[0] / TW * Math.PI * 4 + 1) * 5 + Math.sin(a[0] / TW * Math.PI * 12) * 3) + 1;
        if(a[1] === 'd') deer(x, a[0], by, '#0b2033'); else rabbit(x, a[0], by, '#0b2033');
      });
    })(T.l2.getContext('2d'));
    T.l3 = mk(TW, 170); (function(x){
      var rn = mulberry(3);
      hills(x, 88, 4, 4, 2, 9, 2, '#0b1f33', '#143550', 170);
      for(i = 0; i < 150; i++){ X = Math.floor(rn() * TW); var h = 3 + Math.floor(rn() * 11), y = 90 + Math.round(Math.sin(X / TW * Math.PI * 8 + 2) * 4); rc(x, '#08172a', X, y - h, 1, h + 2); if(h > 8) rc(x, '#08172a', X + (rn() > .5 ? 1 : -1), y - h + 3, 1, 3); }
      rabbit(x, 150, 90, '#06121f'); rabbit(x, 400, 90, '#06121f');
      rc(x, '#0a1a2c', 258, 78, 7, 12); owl(x, 260, 78, '#06121f');
    })(T.l3.getContext('2d'));
    return T;
  }
  function blit(ctx, tile, off, y, W){
    var tw = tile.width, s = ((Math.round(off) % tw) + tw) % tw;
    for(var x = -s; x < W; x += tw) ctx.drawImage(tile, x, y);
  }
  var SKY = [[0, '#7fb0b9'], [34, '#a2c7cb'], [62, '#cdd3d0'], [86, '#ead0cc'], [102, '#f0d8cf']];
  function sky(W){
    var c = mk(W, RY), x = c.getContext('2d');
    for(var y = 0; y < RY; y += 2) rc(x, grad(SKY, y), 0, y, W, 2);
    var rn = mulberry(21);
    for(var i = 0; i < Math.ceil(W / 60); i++){ var cx = Math.floor(rn() * W), cy = 14 + Math.floor(rn() * 40), w = 14 + Math.floor(rn() * 22);
      rc(x, 'rgba(255,255,255,.22)', cx, cy, w, 2); rc(x, 'rgba(255,255,255,.16)', cx + 3, cy - 1, w - 7, 1); rc(x, 'rgba(255,255,255,.12)', cx - 3, cy + 2, w + 4, 1); }
    return c;
  }
  var LOW = [[0, '#2c5568'], [30, '#1b3a52'], [80, '#0d1f36'], [120, '#09162a']];
  function low(W, H){
    var c = mk(W, Math.max(2, H - RY)), x = c.getContext('2d');
    for(var y = 0; y < c.height; y += 2) rc(x, grad(LOW, y), 0, y, W, 2);
    return c;
  }
  function geom(W){ var x0 = Math.max(16, Math.round(W * 0.1)); return { x0: x0, span: W - 2 * x0 }; }
  function px(d, g){ return g.x0 + Math.round(g.span * d / 700); }

  function fox(ctx, f, t){
    var ox = Math.round(f.x) - 14, oy = Math.round(f.y) - 15 - (f.hop || 0), mv = f.moving, ph = f.ph;
    var O = '#e8772e', D = '#b9531d', W = '#fff1de', K = '#2b1a14', B = '#3a2419';
    var bob = mv && Math.sin(ph * 2) > .6 ? -1 : 0, sw = Math.round(Math.sin(t * (mv ? 6 : 2)) * 1.2);
    rc(ctx, 'rgba(0,0,0,.28)', ox + 5, Math.round(f.y), 21, 1);
    // bacaklar
    [[9, 0, B], [13, Math.PI, K], [18, Math.PI, K], [21, 0, B]].forEach(function(l){
      var s = mv ? Math.sin(ph + l[1]) : 0, lx = ox + l[0] + Math.round(s * 2), lift = mv && Math.cos(ph + l[1]) > .45 ? 1 : 0;
      rc(ctx, l[2] === K ? D : O, lx, oy + 11 + bob, 2, 1); rc(ctx, l[2], lx, oy + 12 + bob, 2, 3 - lift);
    });
    // kuyruk
    rc(ctx, O, ox + 6, oy + 7 + bob, 5, 5); rc(ctx, O, ox + 3, oy + 6 + sw + bob, 4, 6); rc(ctx, D, ox + 4, oy + 10 + sw + bob, 5, 2);
    rc(ctx, W, ox, oy + 6 + sw + bob, 3, 5); rc(ctx, W, ox + 1, oy + 5 + sw + bob, 2, 1); rc(ctx, O, ox + 2, oy + 5 + sw + bob, 2, 1);
    // gövde
    rc(ctx, O, ox + 10, oy + 6 + bob, 12, 6); rc(ctx, O, ox + 11, oy + 5 + bob, 9, 1); rc(ctx, D, ox + 10, oy + 11 + bob, 12, 1); rc(ctx, D, ox + 11, oy + 6 + bob, 5, 1);
    rc(ctx, W, ox + 17, oy + 10 + bob, 5, 2);
    // boyun + kafa
    rc(ctx, O, ox + 20, oy + 4 + bob, 4, 8); rc(ctx, O, ox + 21, oy + 2 + bob, 6, 7);
    rc(ctx, W, ox + 24, oy + 6 + bob, 4, 3); rc(ctx, W, ox + 22, oy + 8 + bob, 4, 2); rc(ctx, K, ox + 27, oy + 6 + bob, 1, 1);
    rc(ctx, K, ox + 25, oy + 4 + bob, 1, 1);
    // kulaklar
    var tw = (Math.sin(t * 1.3) > .96 ? 1 : 0);
    rc(ctx, O, ox + 21, oy + 0 + tw + bob, 2, 3); rc(ctx, K, ox + 21, oy + 0 + tw + bob, 2, 1); rc(ctx, D, ox + 25, oy + 0 + bob, 2, 3); rc(ctx, K, ox + 25, oy + bob, 2, 1);
    rc(ctx, W, ox + 22, oy + 1 + tw + bob, 1, 1);
  }

  function draw(ctx, W, H, o){
    TL = TL || build();
    var cam = o.cam, t = o.t, oy = o.oy || 0, g = o.geom, i;
    ctx.imageSmoothingEnabled = false;
    ctx.save(); if(oy) ctx.translate(0, -oy);
    ctx.drawImage(o.sky, 0, 0);
    blit(ctx, TL.hf, cam * .05, 0, W); blit(ctx, TL.hm, cam * .12, 0, W);
    blit(ctx, TL.tf, cam * .22, 0, W); blit(ctx, TL.tm, cam * .4, 0, W);
    blit(ctx, TL.m, cam * .75, 0, W); blit(ctx, TL.p, cam, 0, W);
    // sis
    rc(ctx, 'rgba(214,228,232,.12)', 0, 66, W, 14); rc(ctx, 'rgba(214,228,232,.10)', 0, 78, W, 10);
    // alt bölge
    ctx.drawImage(o.low, 0, RY);
    blit(ctx, TL.l1, cam * .3, RY, W); blit(ctx, TL.l2, cam * .55, RY, W); blit(ctx, TL.l3, cam * .85, RY, W);
    rc(ctx, '#0b1f33', 0, RY + 170, W, Math.max(0, H + oy - RY - 170));
    // tilki + kıvılcımlar
    if(o.fox) fox(ctx, o.fox, t);
    blit(ctx, TL.g, cam * 1.1, 0, W); blit(ctx, TL.n, cam * 1.35, 0, W);
    rc(ctx, 'rgba(190,215,225,.14)', 0, RY - 3, W, 7);
    // cetvel
    if(o.ruler){
      rc(ctx, 'rgba(236,244,246,.8)', 0, RY, W, 1);
      for(var d = 0; d <= 700; d += 10){ var X = px(d, g), major = d % 100 === 0; rc(ctx, major ? 'rgba(255,255,255,.95)' : 'rgba(236,244,246,.55)', X, RY + 1, 1, major ? 5 : 2); }
      if(o.fox){ var fxp = Math.round(o.fox.x); rc(ctx, '#ff8a3d', fxp - 2, RY + 7, 5, 1); rc(ctx, '#ff8a3d', fxp - 1, RY + 8, 3, 1); rc(ctx, '#ff8a3d', fxp, RY + 9, 1, 1); }
    }
    // ateşböcekleri
    var rn = mulberry(404);
    for(i = 0; i < 22; i++){
      var bx = rn() * W * 1.2, by = i % 3 ? RY + 8 + rn() * Math.max(30, H + oy - RY - 20) : 70 + rn() * 28, ph = rn() * 6.28;
      var fx = ((bx + Math.sin(t * .6 + ph) * 7 - cam * .3) % (W + 20) + (W + 20)) % (W + 20) - 10, fy = by + Math.sin(t * .9 + ph * 2) * 5;
      if(Math.sin(t * 1.8 + ph * 3) > -.2){ var lo = fy > RY; rc(ctx, lo ? 'rgba(201,255,122,.28)' : 'rgba(255,233,122,.3)', Math.round(fx) - 1, Math.round(fy) - 1, 3, 3); rc(ctx, lo ? '#d4ff8a' : '#ffe97a', Math.round(fx), Math.round(fy), 1, 1); }
    }
    if(o.sparks) o.sparks.forEach(function(p){ rc(ctx, p.c, Math.round(p.x), Math.round(p.y), p.s, p.s); });
    ctx.restore();
  }
  return { draw: draw, sky: sky, low: low, geom: geom, px: px, PY: PY, RY: RY };
})();

var Stage = (function(){
  var host = $('stage'), cv = $('stageCv'), cx = cv.getContext('2d'), rl = $('ruler');
  var W = 0, H = 0, SC = 4, vw = -1, sky = null, low = null, geom = null, on = false, raf = 0, last = 0, T = 0;
  var s = { shown: 0, from: 0, to: 0, t0: 0, dur: 1, tier: 0, moving: false, ph: 0, hop: -1, sparks: [] };
  function size(){
    var w = window.innerWidth, h = window.innerHeight;
    if(w === vw && W) return; vw = w;
    /* ölçek: sahne ekranı doldurur ama üst bölüm (tilki + patika + cetvel) popup'ın üstünde kalacak kadar küçük kalır */
    SC = Math.max(2, Math.floor(Math.min(h / 200, w / 170, (h - 430) / (World.RY + 16)) * 2) / 2);
    document.documentElement.style.setProperty('--sy', Math.round((World.RY + 16) * SC) + 'px');
    W = Math.ceil(w / SC) + 2; H = Math.ceil(h / SC) + 2;
    cv.width = W; cv.height = H; cv.style.width = (W * SC) + 'px'; cv.style.height = (H * SC) + 'px';
    rl.style.width = (W * SC) + 'px'; rl.style.height = (H * SC) + 'px';
    sky = World.sky(W); low = World.low(W, H); geom = World.geom(W);
    var lb = ''; for(var d = 0; d <= 700; d += 100) lb += '<span style="left:' + (World.px(d, geom) * SC) + 'px;top:' + ((World.RY + 7) * SC) + 'px">' + d + 'm</span>';
    rl.innerHTML = lb;
  }
  function draw(){
    var hop = s.hop >= 0 ? Math.round(Math.sin(Math.min(1, s.hop / .5) * Math.PI) * 11) : 0;
    World.draw(cx, W, H, { cam: s.shown / 700 * 400, t: T, sky: sky, low: low, geom: geom, ruler: true, sparks: s.sparks,
      fox: { x: World.px(s.shown, geom), y: World.PY, ph: s.ph, moving: s.moving, hop: hop } });
  }
  function burst(){
    var fx = World.px(s.to, geom), n = s.tier >= 4 ? 26 : 14;
    for(var i = 0; i < n; i++) s.sparks.push({ x: fx + (Math.random() - .5) * 18, y: World.PY - 8, vx: (Math.random() - .5) * 26, vy: -14 - Math.random() * 26, life: .8 + Math.random() * .6, c: i % 2 ? '#ffe97a' : (s.tier >= 4 ? '#b6ff5a' : '#ffd23f'), s: i % 5 ? 1 : 2 });
  }
  function update(dt){
    if(s.moving){
      var p = Math.min(1, (T - s.t0) / s.dur), e = 1 - Math.pow(1 - p, 2);
      s.shown = s.from + (s.to - s.from) * e; s.ph += dt * 11;
      if(p >= 1){ s.moving = false; s.shown = s.to; if(s.tier >= 3){ s.hop = 0; burst(); } }
    }
    if(s.hop >= 0){ s.hop += dt; if(s.hop > .55) s.hop = -1; }
    for(var i = s.sparks.length - 1; i >= 0; i--){ var p2 = s.sparks[i]; p2.life -= dt; p2.x += p2.vx * dt; p2.y += p2.vy * dt; p2.vy += 40 * dt; if(p2.life <= 0) s.sparks.splice(i, 1); }
  }
  function step(now){
    raf = 0; if(!on) return;
    var dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; update(dt); draw();
    raf = requestAnimationFrame(step);
  }
  function kick(){ if(!on) return; if(REDUCE){ draw(); return; } if(!raf){ last = performance.now(); raf = requestAnimationFrame(step); } }
  function go(d, tier, animate){
    if(!animate || REDUCE || Math.abs(d - s.shown) < .5){ s.shown = s.from = s.to = d; s.moving = false; if(animate && !REDUCE && tier >= 3){ s.tier = tier; s.hop = 0; burst(); } kick(); return; }
    s.from = s.shown; s.to = d; s.t0 = T; s.dur = .55 + Math.abs(d - s.from) / 100 * 1.1; s.tier = tier; s.moving = true; kick();
  }
  function show(d){
    if(on) return;
    on = true; size(); host.style.display = 'block'; document.body.classList.add('ingame');
    s.shown = s.from = s.to = d; s.moving = false; s.hop = -1; s.sparks = []; kick();
  }
  function hide(){ if(!on) return; on = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } host.style.display = 'none'; document.body.classList.remove('ingame'); }
  window.addEventListener('resize', function(){ if(on){ size(); draw(); } });
  return { show: show, hide: hide, go: go };
})();

/* ana sayfa bandı: tilki ormanda yürür (yalnızca ana sayfa açıkken) */
var Banner = (function(){
  var W = 240, VH = 112, OY = 14, raf = 0, cx = null, sky = null, low = null, geom = null, t = 0, last = 0, cv = null;
  function draw(){
    World.draw(cx, W, VH + OY, { cam: t * 16, t: t, sky: sky, low: low, geom: geom, ruler: false, oy: OY,
      fox: { x: 74, y: World.PY, ph: t * 9, moving: !REDUCE, hop: 0 } });
  }
  function step(now){ raf = 0; if(!cv || !document.body.contains(cv)) return; var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; draw(); raf = requestAnimationFrame(step); }
  function start(c){
    stop(); cv = c; cx = c.getContext('2d'); c.width = W; c.height = VH;
    sky = World.sky(W); low = World.low(W, VH + OY); geom = World.geom(W); draw();
    if(!REDUCE){ last = performance.now(); raf = requestAnimationFrame(step); }
  }
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } cv = null; }
  return { start: start, stop: stop };
})();
