/* ---------- orman sahnesi ----------
   Tam ekran arka plan: 4 görsel (gece ormanı, şafak, sabah, zirve). Oyuncunun rakımı (kazandığı metre) arttıkça
   görseller birbirine karışarak karanlıktan en parlak dağ manzarasına geçer. Üstüne yıldız, ateşböceği, düşen yaprak,
   ön plan otları, hız çizgileri ve kıvılcım çizilir. Tilki bu sahnede DEĞİL; popup'ın yanında "buddy" olarak durur.
   Canvas küçük çözünürlükte çizilip CSS ile (tam sayı katı) büyütülür: 8-bit görünüm. */
/* hareket: sistem 'hareketi azalt' derse varsayılan kapalı; kullanıcı Ayarlar'dan açabilir (S.motion: auto | on | off) */
var SYSRED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function reduced(){ return S.motion === 'off' || (S.motion !== 'on' && SYSRED); }
function applyMotion(){ var c = document.documentElement.classList; c.toggle('mo', S.motion === 'on'); c.toggle('calm', S.motion === 'off'); }
applyMotion();
var ICON_URL = '@@ICON@@';
var FOXIMG = /*@@FOXIMG@@*/null;
var BGIMG = /*@@BGIMG@@*/null;
/* rakım: 0 m = gece ormanı, ALT_TOP m = zirve. Bölgeler eşit aralıklı: gece, şafak, sabah, zirve */
var ALT_TOP = 450, ALT_NAMES = ['GECE', 'ŞAFAK', 'SABAH', 'ZİRVE'];
function altP(m){ return Math.max(0, Math.min(3, m / ALT_TOP * 3)); }
function altZone(m){ return ALT_NAMES[Math.min(3, Math.floor(altP(m)))]; }
function altFrac(m){ return Math.max(0, Math.min(1, m / ALT_TOP)); }

var Scene = (function(){
  var imgs = BGIMG.map(function(u){ var im = new Image(); im.src = u; return im; });
  var BL = null;
  function mk(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rc(x, col, X, Y, w, h){ x.fillStyle = col; x.fillRect(X, Y, w, h); }
  /* ön plan otları: ekranın altına hizalı iki katman */
  function blades(seed, n, hmin, hr, c1, c2){
    var c = mk(512, 60), x = c.getContext('2d'), rn = mulberry(seed);
    for(var k = 0; k < n; k++){ var bx = Math.floor(rn() * 512), h = hmin + Math.floor(rn() * hr), bend = rn() > .5 ? 1 : -1;
      rc(x, c1, bx, 60 - h, 1, h); rc(x, c2, bx + (h > 12 ? bend : 0), 60 - h, 1, 2); if(h > 16) rc(x, c1, bx + bend, 60 - h + 3, 1, 3); }
    return c;
  }
  function blit(ctx, tile, off, y, W){
    var tw = tile.width, s = ((Math.round(off) % tw) + tw) % tw;
    for(var x = -s; x < W; x += tw) ctx.drawImage(tile, x, y);
  }
  /* görseli ekranı kaplayacak şekilde çiz; c: yatay kamera konumu 0..1 (0 = sol ağaçlar), zoom pay bırakır */
  function cover(ctx, im, W, H, c, zoom){
    var iw = im.naturalWidth, ih = im.naturalHeight; if(!iw) return false;
    var k = Math.max(W / iw, H / ih) * zoom, dw = iw * k, dh = ih * k;
    ctx.drawImage(im, -(dw - W) * c, -(dh - H) * .8, dw, dh); return true;
  }
  /* o: p (0..3 rakım konumu), c (kamera), zoom, cam (ön plan kayması), t, speed, sparks, fg (ön plan otları) */
  function draw(ctx, W, H, o){
    var p = o.p, t = o.t, i = Math.min(2, Math.floor(p)), f = p >= 3 ? 1 : p - i, rn, n;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = 1;
    rc(ctx, '#0a1729', 0, 0, W, H);
    cover(ctx, imgs[i], W, H, o.c, o.zoom);
    if(f > .003){ ctx.globalAlpha = f * f * (3 - 2 * f); cover(ctx, imgs[i + 1], W, H, o.c, o.zoom); ctx.globalAlpha = 1; }
    ctx.imageSmoothingEnabled = false;
    // yıldızlar (yalnız geceye yakınken)
    n = Math.max(0, 1 - p * 1.25);
    if(n > 0){
      rn = mulberry(808); ctx.globalAlpha = n;
      for(i = 0; i < 40; i++){ var sx = Math.floor(rn() * W), sy = Math.floor(rn() * H * .34), ph = rn() * 6.28;
        if(Math.sin(t * 1.6 + ph) > -.3) rc(ctx, '#e8f1ff', sx, sy, 1, 1); }
      ctx.globalAlpha = 1;
    }
    // düşen yapraklar
    rn = mulberry(505);
    for(i = 0; i < 10; i++){ var lx0 = rn() * W, sp = 6 + rn() * 8, lp = rn() * 6.28, ly0 = rn() * H;
      var lx = ((lx0 - o.cam * .6 + Math.sin(t * 1.2 + lp) * 8) % W + W) % W, ly = ((ly0 + t * sp) % (H + 10)) - 5;
      rc(ctx, i % 3 ? '#c9772e' : '#d9a441', Math.round(lx), Math.round(ly), 2, 1); }
    // ateşböcekleri (gece ve şafakta)
    n = Math.max(0, Math.min(1, 1.9 - p));
    if(n > 0){
      rn = mulberry(404); ctx.globalAlpha = n;
      for(i = 0; i < 24; i++){
        var bx = rn() * W * 1.2, by = H * .5 + rn() * H * .36, ph2 = rn() * 6.28;
        var fx = ((bx + Math.sin(t * .6 + ph2) * 7 - o.cam * .3) % (W + 20) + (W + 20)) % (W + 20) - 10, fy = by + Math.sin(t * .9 + ph2 * 2) * 5;
        if(Math.sin(t * 1.8 + ph2 * 3) > -.2){ rc(ctx, 'rgba(255,233,122,.28)', Math.round(fx) - 1, Math.round(fy) - 1, 3, 3); rc(ctx, '#ffe97a', Math.round(fx), Math.round(fy), 1, 1); }
      }
      ctx.globalAlpha = 1;
    }
    if(o.fg){ BL = BL || { a: blades(3, 170, 4, 14, '#12301f', '#2f5e3d'), b: blades(8, 70, 10, 26, '#07150f', '#12301f') };
      blit(ctx, BL.a, o.cam * 1.6, H - 60, W); blit(ctx, BL.b, o.cam * 2.2, H - 60, W); }
    // hız çizgileri (hızlı koşuda)
    if(o.speed > 70){
      rn = mulberry(77 + Math.floor(t * 12));
      for(i = 0; i < 9; i++){ var ln = 10 + o.speed / 12, sxl = W - ((t * o.speed * 1.4 + rn() * W) % (W + ln)); rc(ctx, 'rgba(255,255,255,.3)', Math.round(sxl), Math.floor(H * .3 + rn() * H * .55), Math.round(ln), 1); }
    }
    if(o.sparks) o.sparks.forEach(function(q){ rc(ctx, q.c, Math.round(q.x), Math.round(q.y), q.s, q.s); });
  }
  return { draw: draw, imgs: imgs };
})();

var Stage = (function(){
  var host = $('stage'), cv = $('stageCv'), cx = cv.getContext('2d');
  var W = 0, H = 0, SC = 2, vw = -1, vh = -1, on = false, raf = 0, last = 0, T = 0;
  var SCR = [20, 45, 100, 170, 280];            // seviyeye göre kamera/ön plan kayma miktarı (mantıksal piksel)
  var s = { scroll: 0, sc0: 0, sc1: 0, bt0: 0, bdur: 1, burst: false, speed: 0, sparks: [], alt: 0, a0: 0, a1: 0, at0: 0, adur: 1, climb: false };
  function size(){
    var w = window.innerWidth, h = window.innerHeight;
    if(W && w === vw && h <= vh) return;      // yalnız genişlik değişince ya da ekran uzayınca yeniden kur (mobilde adres çubuğu oynar)
    if(w !== vw) vh = 0; vw = w; vh = Math.max(vh, h);
    SC = Math.max(2, Math.round(w / 640));
    W = Math.ceil(w / SC) + 2; H = Math.ceil(vh / SC) + 2;
    cv.width = W; cv.height = H; cv.style.width = (W * SC) + 'px'; cv.style.height = (H * SC) + 'px';
  }
  function pan(){ return 1 - Math.exp(-(s.scroll + s.alt * .6) / 700); }
  function draw(){ Scene.draw(cx, W, H, { p: altP(s.alt), c: pan(), zoom: 1.12, cam: s.scroll, t: T, speed: s.speed, sparks: s.sparks, fg: true }); }
  function ease(p){ return p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
  function update(dt){
    if(s.burst){
      var p = Math.min(1, (T - s.bt0) / s.bdur), e = ease(p);
      s.scroll = s.sc0 + (s.sc1 - s.sc0) * e; s.speed = (s.sc1 - s.sc0) / s.bdur * (p < .5 ? 4 * p : 4 * (1 - p));
      if(p >= 1){ s.burst = false; s.speed = 0; s.scroll = s.sc1; }
    }
    if(s.climb){
      var q = Math.min(1, (T - s.at0) / s.adur), e2 = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      s.alt = s.a0 + (s.a1 - s.a0) * e2; if(q >= 1){ s.climb = false; s.alt = s.a1; }
    }
    for(var i = s.sparks.length - 1; i >= 0; i--){ var k = s.sparks[i]; k.life -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 40 * dt; if(k.life <= 0) s.sparks.splice(i, 1); }
  }
  function step(now){
    raf = 0; if(!on) return;
    var dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; update(dt); draw();
    raf = requestAnimationFrame(step);
  }
  function kick(){ if(!on) return; if(reduced()){ draw(); return; } if(!raf){ last = performance.now(); raf = requestAnimationFrame(step); } }
  /* seviyeye göre kamera kayar: yürüyüşte yavaş, depar da hızlı; dur: saniye */
  function burst(tier, dur){
    var d = SCR[tier] || 0; if(!d) return;
    if(reduced()){ s.scroll += d; kick(); return; }
    s.sc0 = s.scroll; s.sc1 = s.scroll + d; s.bt0 = T; s.bdur = dur; s.burst = true; kick();
  }
  /* rakımı (metre) ayarla; dur verilirse o sürede yükselerek (arka plan karışır) */
  function setAlt(m, dur){
    if(!dur && s.climb && s.a1 === m) return;      // aynı hedefe zaten çıkıyor: sıçratma
    if(!dur || reduced()){ s.alt = m; s.climb = false; kick(); return; }
    s.a0 = s.alt; s.a1 = m; s.at0 = T; s.adur = dur; s.climb = true; kick();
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
    on = true; s.scroll = 0; size(); host.style.display = 'block'; document.body.classList.add('ingame'); kick();
  }
  function hide(){ if(!on) return; on = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } host.style.display = 'none'; document.body.classList.remove('ingame'); }
  window.addEventListener('resize', function(){ if(on){ size(); draw(); } });
  Scene.imgs.forEach(function(im){ im.addEventListener('load', function(){ if(on) draw(); }); });
  return { show: show, hide: hide, burst: burst, sparkAt: sparkAt, setAlt: setAlt };
})();

/* ana sayfa bandı: 4 manzara arasında yavaşça yükselir (gece > şafak > sabah > zirve > geri); rakım yazısı canlı */
var Banner = (function(){
  var W = 480, VH = 224, raf = 0, cx = null, cv = null, lab = null, t = 0, last = 0, txt = '';
  function draw(){
    var p, c;
    if(reduced()){ p = 1; c = .3; } else { p = 1.5 - 1.5 * Math.cos(t / 28 * 6.2832); c = .5 - .5 * Math.cos(t / 70 * 6.2832); }
    Scene.draw(cx, W, VH, { p: p, c: c, zoom: 1.1, cam: t * 14, t: t, speed: 0, fg: false });
    if(lab){ var m = Math.round(p / 3 * ALT_TOP), s = m + ' m · ' + altZone(m); if(s !== txt){ txt = s; lab.textContent = s; } }
  }
  function step(now){ raf = 0; if(!cv || !document.body.contains(cv)) return; var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; draw(); raf = requestAnimationFrame(step); }
  function start(c, label){
    stop(); cv = c; lab = label; txt = ''; cx = c.getContext('2d'); c.width = W; c.height = VH; draw();
    if(!reduced()){ last = performance.now(); raf = requestAnimationFrame(step); }
  }
  Scene.imgs.forEach(function(im){ im.addEventListener('load', function(){ if(cv && cx) draw(); }); });
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } cv = null; }
  return { start: start, stop: stop };
})();
