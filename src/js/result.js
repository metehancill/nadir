/* Üst üste oynanan günlük patika sayısı: bugünden (oynanmadıysa dünden) geriye */
function seri(){
  var p = istDate().split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2])), n = 0;
  function ds(){ return d.toISOString().slice(0, 10); }
  if(!S.daily[ds()]) d.setUTCDate(d.getUTCDate() - 1);
  while(S.daily[ds()]){ n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}
/* Oyun sonu patika haritası: 7 cevabın basamak basamak yolculuğu, yol bölgeleri (stage.js ALT_NAMES) çizgi olarak */
function pathMap(ans){
  /* çizim ekranın gerçek genişliğinde (1:1), yazılar her ekranda aynı boyda kalsın */
  var W = Math.max(280, Math.min(820, app.clientWidth - 72)), H = W < 500 ? 170 : 220, L = 74, R = 28, T = 46, B = 26, cum = 0, pts = [[0, 0]];
  ans.forEach(function(a){ cum += a.m; pts.push([pts.length, cum]); });
  var top = Math.max(ALT_TOP, cum), step = (W - L - R) / ans.length;
  function X(i){ return Math.round(L + i * step); }
  function Y(m){ return Math.round(H - B - m / top * (H - T - B)); }
  var g = '<svg class="pmap" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="crispEdges" role="img" aria-label="Yolculuk: ' +
    ans.map(function(a, i){ return (i + 1) + '. soru ' + TIERI[a.tier] + ' +' + a.m + ' m'; }).join(', ') + '">';
  ALT_NAMES.forEach(function(nm, i){ var y = Y(altM(i));
    g += '<line x1="' + L + '" y1="' + y + '" x2="' + (W - 10) + '" y2="' + y + '" stroke="#1d4532" stroke-width="2" stroke-dasharray="6 6"/>' +
      '<text x="' + (L - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + nm + '</text>'; });
  var d = 'M' + X(0) + ' ' + Y(0);
  for(var i = 1; i < pts.length; i++) d += ' H' + X(i) + ' V' + Y(pts[i][1]);
  g += '<path d="' + d + '" fill="none" stroke="#ff8a3d" stroke-width="4"/>';
  ans.forEach(function(a, i){ var x = X(i + 1), y = Y(pts[i + 1][1]);
    g += '<rect x="' + (x - 8) + '" y="' + (y - 8) + '" width="16" height="16" fill="' + TIERC[a.tier] + '" stroke="#000" stroke-width="3"><title>' + (i + 1) + '. soru: ' + TIERI[a.tier] + '</title></rect>' +
      '<text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle">' + (i + 1) + '</text>'; });
  var fx = X(ans.length), fy = Y(cum);
  return g + '<image href="' + ICON_URL + '" x="' + (fx - 16) + '" y="' + (fy - 44) + '" width="32" height="32"/></svg>';
}
function renderResult(){
  var t = totals(G.ans), tiers = G.ans.map(function(a){ return a.tier; });
  Stage.show(); Stage.setAlt(t.depth, 0);
  var share = 'TİLKİ · ' + G.title.replace('GÜNLÜK PATİKA','Günlük').replace('ESKİ PATİKA','Eski patika') + ' · ' + (G.date ? fmtDate(G.date, false) : G.sub) + '\n' + tiers.map(function(x){ return TIEREMO[x]; }).join('') + '\n' + t.depth + ' m yol · ' + t.score + ' puan · ' + rankOf(t.score) + (S.opt.link ? '\nhttps://metehancill.github.io/tilki/' : '');
  var today = G.mode === 'gunluk' && !G.stored && G.date === istDate();
  var best = null; G.ans.forEach(function(a){ if(a.tier >= 2 && (!best || a.tier > best.tier)) best = a; });
  var h = STYLE_COMMON + '<style>.resw{margin-top:30vh}' +
    '.rhead{display:flex;gap:14px;align-items:center;margin:4px 0 14px}.rhead img{flex:none;width:64px;height:64px}' +
    '.card>.tag{line-height:1.8}.unv{font-family:var(--f-pix);font-size:20px;color:var(--acc);line-height:1.4;margin:6px 0 8px}' +
    '.big{font-family:var(--f-pix);font-size:11px;line-height:1.9;color:var(--ink)}.big .n{color:var(--yellow);font-size:16px}' +
    '.pmap{display:block;width:100%;height:auto;background:#040a07;border:4px solid var(--line);margin:0 0 14px}.pmap text{font-family:var(--f-pix);font-size:10px;fill:var(--dim)}' +
    '.enn{border:4px solid;padding:10px 12px;margin:0 0 14px;font-size:22px}.enn .tag{display:block;margin-bottom:4px}' +
    '.rrow{display:flex;gap:12px;align-items:flex-start;border-top:3px solid var(--line);padding:8px 0}.rrow .sq{flex:none;width:16px;height:16px;margin-top:5px;border:2px solid #000}.rrow .q{color:var(--dim);font-size:18px}.rrow .a{font-size:22px}' +
    '.seri{display:flex;gap:10px 22px;flex-wrap:wrap;font-family:var(--f-pix);font-size:11px;line-height:1.8;color:var(--green);border-top:3px solid var(--line);padding:12px 0 0;margin-top:4px}.seri b{color:var(--yellow)}' +
    '.shr{white-space:pre-wrap;background:#040a07;border:4px solid var(--line);padding:12px;margin:14px 0}' +
    '.racts{display:flex;gap:12px;flex-wrap:wrap}.racts .pbtn{flex:1 1 150px}' +
    '@media(max-width:520px){.unv{font-size:15px}.rhead img{width:48px;height:48px}}</style>';
  h += '<section class="sec resw">' + (G.stored ? '<p class="crumb"><button id="back">&lt; GERİ</button></p>' : '');
  h += '<div class="card"><div class="tag muted">' + (G.stored ? '' : 'MACERA TAMAMLANDI · ') + esc(G.title) + ' · ' + esc(G.date ? fmtDate(G.date, false) : G.sub) + '</div>';
  h += '<div class="rhead"><img src="' + ICON_URL + '" alt=""><div><div class="unv">' + esc(rankOf(t.score).toLocaleUpperCase('tr-TR')) + '</div>' +
    '<div class="big"><span class="n">' + t.depth + ' m</span> · ' + altZone(t.depth) + '<br>' + t.score + ' / ' + ALT_TOP + ' PUAN</div></div></div>';
  h += pathMap(G.ans);
  if(best) h += '<div class="enn" style="border-color:' + TIERC[best.tier] + '"><span class="tag" style="color:' + TIERC[best.tier] + '">EN NADİR İZİN · ' + TIERI[best.tier] + '</span>' + esc(best.name) + '</div>';
  G.ans.forEach(function(a, i){
    var r = a.name ? esc(a.name) + ' <span class="muted">· ' + TIERN[a.tier].toLocaleLowerCase('tr-TR') + ' · +' + a.pts + ' puan</span>'
      : a.input ? esc(a.input) + ' <span class="muted">· listede yok</span>' : '<span class="muted">' + (a.timeout ? 'süre doldu' : 'pas') + '</span>';
    h += '<div class="rrow"><span class="sq" style="background:' + TIERC[a.tier] + '" title="' + TIERI[a.tier] + '"></span><div><div class="q">' + esc(G.prompts[i].q) + '</div><div class="a">' + r + '</div></div></div>';
  });
  if(today) h += '<div class="seri"><span>SERİ: <b>' + seri() + ' GÜN</b></span><span>SONRAKİ PATİKA: <b id="nxt">' + untilMidnight() + '</b></span></div>';
  h += '<div class="shr" id="shr">' + esc(share) + '</div><div class="racts"><button class="pbtn" id="copy">SONUCU KOPYALA</button>' +
    (today ? '<button class="pbtn alt" id="more">SINIRSIZ PATİKA</button>' : '') +
    '<button class="pbtn alt" id="again">' + (G.mode === 'sinirsiz' ? 'YENİ PATİKA' : 'ANA SAYFA') + '</button></div><p class="muted" id="cmsg" style="margin:10px 0 0"></p></div></section>';
  app.innerHTML = h;
  if(G.fresh){ G.fresh = false; sfxTier(t.score >= 300 ? 4 : t.score >= 150 ? 3 : 2); }
  if($('back')) $('back').addEventListener('click', function(){ var b = G.back; G = null; location.hash = b; });
  if($('more')) $('more').addEventListener('click', function(){ sfxClick(); startUnlimited(); });
  $('again').addEventListener('click', function(){ sfxClick(); if(G.mode === 'sinirsiz'){ startUnlimited(); } else { var b = G.back; G = null; location.hash = b === 'oyun' ? 'ana' : b; } });
  $('copy').addEventListener('click', function(){
    var ok = false;
    try { if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(share).then(function(){ $('cmsg').textContent = 'Kopyalandı.'; }, function(){ $('cmsg').textContent = 'Kopyalanamadı. Yukarıdaki metni seçip kopyalayabilirsin.'; }); ok = true; } } catch(e){}
    if(!ok){ $('cmsg').textContent = 'Kopyalanamadı. Yukarıdaki metni seçip kopyalayabilirsin.'; }
  });
}
function startUnlimited(fromHome){
  var rnd = Math.random, sh = shuffle(HAVUZ, rnd), cnt = {}, out = [];
  for(var i = 0; i < sh.length && out.length < 7; i++){ var p = sh[i]; if((cnt[p.pack] || 0) < CAP){ cnt[p.pack] = (cnt[p.pack] || 0) + 1; out.push(p); } }
  startGame({mode:'sinirsiz', title:'SINIRSIZ PATİKA', sub:'karışık 7 soru', prompts:out, key:'u', back:'ana', fromHome:fromHome});
}

