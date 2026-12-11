/* oyun */
var QSEC = 25, READSEC = 3, TM = 0;   /* READSEC: soru gelince süre işlemeden önce okuma payı (3-2-1) */
var SLOG = [
  ['Sis çöktü, iz kayboldu.', 'Bu patika haritada yok.', 'Tilki bir an durup şaşırdı.'],
  ['Herkes bu yoldan gider.', 'Ana yol kalabalık!', 'Kalabalıkla yürüdün.', 'Bu izi herkes biliyor.'],
  ['Güzel iz, patika açılıyor.', 'Tanıdık bir koku geliyor.', 'Yoldasın, biraz daha kıvrıl.'],
  ['Gizli bir kestirme buldun!', 'Az tilki bu yolu bilir.', 'Mantar gibi sürpriz çıktın!', 'Orman seni fark etti.'],
  ['Tilkinin aklına gelmez!', 'Bu patikayı kimse bilmiyordu!', 'Ateşböcekleri sana yol açtı!', 'Ormanın en nadir izi!']
];
var SLOGPAS = ['Tilki bir adım geri durdu.', 'Pas geçtin, patika bekler.'];
var SLOGTIME = ['Süre doldu, tilki uyuyakaldı!', 'Tilki beklerken dalıp gitti.', 'Zaman tükendi, patika bekler.'];
/* cevabın seviyesine göre tilkinin yürüyüşü: yürür, koşar, depar atar. rev: cevap gösterilirken, exit: popup sağa çıkarken (sn) */
var GAIT = [
  {st:'sleep', rev:0, exit:1.25},
  {st:'walk', rev:1.4, exit:1.3},
  {st:'run', rev:1.1, exit:.95},
  {st:'run', rev:.95, exit:.75},
  {st:'sprint', rev:.8, exit:.55}
];
function slogan(a, i){
  if(a.timeout) return SLOGTIME[i % SLOGTIME.length];
  if(!a.input) return SLOGPAS[i % SLOGPAS.length];
  var arr = SLOG[a.tier]; return arr[(i * 3 + a.input.length) % arr.length];
}
function buddyHtml(st){
  var f = FOXIMG[st === 'rest' ? 'walk' : st];
  return '<div class="buddy b-' + st + '" id="buddy"><img alt="" src="' + f.u + '" style="width:calc(var(--k,1.2) * ' + f.w + 'px)"><span class="zzz" aria-hidden="true"><i>Z</i><i>Z</i><i>Z</i></span></div>';
}
function setBuddy(st){
  var b = $('buddy'); if(!b) return;
  var f = FOXIMG[st === 'rest' ? 'walk' : st], im = b.firstChild;
  im.src = f.u; im.style.width = 'calc(var(--k,1.2) * ' + f.w + 'px)'; b.className = 'buddy b-' + st;
}
function countUp(el, from, to, suf){
  if(!el) return;
  if(from === to || reduced()){ el.textContent = to + suf; return; }
  var t0 = performance.now();
  (function f(now){ var p = Math.min(1, (now - t0) / 700); el.textContent = Math.round(from + (to - from) * p) + suf; if(p < 1 && document.body.contains(el)) requestAnimationFrame(f); })(t0);
}
var CLIMB = 1.6;
/* rakım sayısı, bölge adı ve ölçer birlikte yükselir (Stage arka planı aynı sürede karıştırır) */
function climbUI(from, to, dur){
  var alt = $('rkm'), hd = $('hDist'), hz = $('hZone');
  function set(v){ if(hd) hd.textContent = Math.round(v) + ' m'; if(hz) hz.textContent = altZone(v); if(alt) alt.style.setProperty('--a', altFrac(v)); }
  if(from === to || reduced()){ set(to); return; }
  var t0 = performance.now();
  (function f(now){ var q = Math.min(1, (now - t0) / (dur * 1000)), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; set(from + (to - from) * e); if(q < 1 && document.body.contains(hd)) requestAnimationFrame(f); })(t0);
}
function startTimer(){
  clearInterval(TM);
  var tf = $('tf'), ts = $('ts'), my = G;
  function tick(){
    if(G !== my || !tf || !document.body.contains(tf)){ clearInterval(TM); return; }
    var now = Date.now();
    if(now < G.rd){   /* okuma payı: çubuk dolu ve mavi, 3-2-1; 25 sn henüz işlemiyor (cevap yazılabilir) */
      tf.style.width = '100%'; ts.textContent = Math.ceil((G.rd - now) / 1000); tf.className = 'rd'; return;
    }
    var left = Math.max(0, G.dl - now), sec = Math.ceil(left / 1000), f = left / (QSEC * 1000), hue = Math.round(145 * f);   /* yeşil (145) > sarı > kırmızı (0) */
    tf.style.width = (f * 100) + '%'; ts.textContent = sec;
    tf.style.setProperty('--c1', 'hsl(' + hue + ',80%,56%)'); tf.style.setProperty('--c2', 'hsl(' + hue + ',72%,46%)'); ts.style.color = 'hsl(' + hue + ',80%,64%)';
    tf.className = sec <= 5 ? 'low' : '';
    if(left <= 0){ clearInterval(TM); var i2 = $('ans'); submitAnswer(i2 ? i2.value : '', true); }
  }
  tick(); TM = setInterval(tick, 100);
}
VIEWS.oyun = function(){
  if(G.phase === 'done') return renderResult();
  var bp = G.prompts[G.i], pack = PACKS[bp.pack], col = pack.color;
  var review = G.phase === 'review', t = totals(G.ans), prev = review ? totals(G.ans.slice(0, -1)) : t;
  var already = review && G.walked === G.i, hud = already ? t : prev, ra = review ? G.ans[G.i] : null;
  Stage.show(); Stage.setAlt(hud.depth, 0);
  if(!review && G.dlFor !== G.i){ G.dlFor = G.i; G.rd = Date.now() + READSEC * 1000; G.dl = G.rd + QSEC * 1000; }
  var pips = '';
  for(var i = 0; i < 7; i++){ var pa = G.ans[i]; pips += '<span class="pip" style="background:' + (pa ? TIERC[pa.tier] : (i === G.i ? '#fff' : 'transparent')) + '"></span>'; }
  var h = STYLE_COMMON + '<style>' +
  '.game{display:flex;flex-direction:column;min-height:calc(100vh - 100px)}' +
  '.hud{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start}' +
  '.hp{background:rgba(7,20,31,.86);border:4px solid #2e5a52;box-shadow:4px 4px 0 rgba(0,0,0,.55);padding:7px 10px;min-width:0;justify-self:start}.hp.r{justify-self:end;text-align:right}' +
  '.hl{display:block;font-family:var(--f-pix);font-size:10px;color:#9cc7a8;letter-spacing:1px;margin-bottom:5px}' +
  '.hp b{font-family:var(--f-pix);font-size:16px;font-weight:400;color:var(--acc)}.hp.r b{color:#ff7a8a}' +
  '.hc{text-align:center;padding-top:4px}.hs{font-family:var(--f-pix);font-size:10px;color:#e6f2ee;margin-top:6px;text-shadow:1px 1px 0 #000}' +
  '.pips{display:flex;gap:4px;justify-content:center}.pip{width:14px;height:14px;border:3px solid #2e5a52;background-color:rgba(7,20,31,.7)}' +
  '.gsub{display:flex;gap:10px;align-items:center;margin:10px 0 0;font-family:var(--f-pix);font-size:10px;line-height:1.5;color:#dfeee6;text-shadow:1px 1px 0 #000}' +
  '.gsub button{font-family:var(--f-pix);font-size:10px;background:rgba(7,20,31,.86);border:3px solid #2e5a52;color:var(--acc);cursor:pointer;padding:6px 10px;min-height:44px;flex:none}' +
  '.gsub .dsh{display:none}@media(max-width:520px){.gsub .dl{display:none}.gsub .dsh{display:inline}}' +
  '.pops{margin:auto;width:min(94vw,540px);padding:132px 0 28px}' +
  '.grp{position:relative}' +
  '.grp.pop-in{animation:popin .3s steps(5)}@keyframes popin{0%{transform:scale(.82);opacity:0}100%{transform:none;opacity:1}}' +
  '.grp.enter{animation:enterl .6s cubic-bezier(.15,.7,.2,1) both}@keyframes enterl{from{transform:translateX(-125vw)}to{transform:none}}' +
  '.grp.exit{animation:exitr var(--d,1s) cubic-bezier(.55,0,.95,.55) forwards}@keyframes exitr{to{transform:translateX(125vw)}}' +
  '.flip{perspective:1400px}.fi{display:grid;transform-style:preserve-3d;transition:transform .7s steps(9)}' +
  '.fc{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:rgba(7,20,31,.94);border:4px solid var(--qc);box-shadow:6px 6px 0 rgba(0,0,0,.6);padding:18px 16px;min-width:0}' +
  '.fc.back{transform:rotateY(180deg);border-color:var(--rc)}.flipped .fi{transform:rotateY(180deg)}' +
  '.flip:not(.flipped) .back,.flipped .front{pointer-events:none}' +
  '.tm{display:flex;align-items:center;gap:10px;margin-bottom:12px}.tbar{flex:1;height:14px;border:3px solid #2e5a52;background:#040a07}' +
  '.tbar i{display:block;height:100%;width:100%;background:repeating-linear-gradient(90deg,var(--c1,var(--green)) 0 6px,var(--c2,#2fb868) 6px 12px)}' +
  '.tbar i.rd{--c1:var(--blue);--c2:#6571d9}' +
  '.tbar i.low{animation:tblink .5s steps(2) infinite}@keyframes tblink{50%{opacity:.55}}' +
  '.tm b{font-family:var(--f-pix);font-size:12px;font-weight:400;color:#e6f2ee;min-width:2ch;text-align:right}' +
  '.qtag{font-family:var(--f-pix);font-size:10px;line-height:1.6;color:var(--qc);margin-bottom:12px}.qtxt{font-size:30px;line-height:1.2;margin:0 0 16px}' +
  '.hint{text-align:center;color:#9cc7a8;font-size:19px;margin:14px 0 0}' +
  '.yours{font-size:26px;color:#cfe3d8;border:3px dashed #2e5a52;padding:8px 10px;overflow-wrap:anywhere}' +
  '.inp{width:100%;font-size:28px;background:#040a07;color:var(--ink);border:4px solid var(--line);padding:12px;border-radius:0;outline:none}.inp:focus{border-color:var(--ink)}' +
  '.brow{display:flex;gap:12px;margin-top:14px;flex-wrap:wrap}' +
  '.rbadge{display:inline-block;font-family:var(--f-pix);font-size:10px;line-height:1.5;color:#06110d;background:var(--rc);padding:8px 10px;margin-bottom:12px}' +
  '.slogan{font-family:var(--f-pix);font-size:13px;line-height:1.7;color:var(--rc);margin:0 0 12px;text-shadow:2px 2px 0 #000;text-wrap:balance}' +
  '.rname{font-size:30px;margin:0 0 6px;overflow-wrap:anywhere}.rpts{font-family:var(--f-pix);font-size:12px;color:var(--yellow);line-height:1.8;margin-bottom:10px}' +
  '.lrow{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap;margin-bottom:6px;min-height:30px}.lrow label{display:block}' +
  '.dym{font:inherit;font-size:19px;line-height:1.2;color:#1a1205;background:var(--acc);border:0;padding:3px 9px;cursor:pointer;text-align:left}.dym[hidden]{display:none}.dym:focus-visible{outline:3px solid var(--ink);outline-offset:2px}' +
  '.hz{display:block;font-family:var(--f-pix);font-size:10px;line-height:1.4;color:#9cc7a8;margin-top:6px}' +
  '.tip{border:3px solid var(--acc);background:rgba(255,138,43,.1);padding:8px 10px;margin:0 0 14px}.tip b{display:block;font-family:var(--f-pix);font-size:11px;line-height:1.6;font-weight:400;color:var(--acc)}.tip span{display:block;font-size:19px;line-height:1.15;color:#cfe3d8;margin-top:4px}' +
  /* rakım ölçer: sade, ince çizgi; geniş ekranda sol kenarda dikey, dar ekranda HUD altında yatay. Sayı ve bölge adı HUD'da */
  '.rkm{--a:0;position:fixed;z-index:2;left:14px;top:50%;transform:translateY(-50%);height:min(38vh,260px);width:6px;opacity:.6;pointer-events:none}' +
  '.rkm-t{position:absolute;inset:0;background:rgba(0,0,0,.4)}' +
  '.rkm-t i{position:absolute;inset:0;background:var(--acc);clip-path:inset(calc((1 - var(--a)) * 100%) 0 0 0)}' +
  '.rkm-k{position:absolute;left:-3px;right:-3px;height:2px;bottom:calc(var(--a) * 100% - 1px);background:#fff}' +
  '@media(max-width:819px){.rkm{position:relative;left:auto;top:auto;transform:none;height:6px;width:auto;margin:10px 4px 0}' +
  '.rkm-t i{clip-path:inset(0 calc((1 - var(--a)) * 100%) 0 0)}' +
  '.rkm-k{top:-3px;bottom:-3px;height:auto;width:2px;left:calc(var(--a) * 100% - 1px);right:auto}}' +
  '</style>';
  h += '<div class="game"><div><div class="hud">' +
    '<div class="hp"><span class="hl">RAKIM</span><b id="hDist">' + hud.depth + ' m</b><span class="hz" id="hZone">' + altZone(hud.depth) + '</span></div>' +
    '<div class="hc"><div class="pips" aria-label="Soru ' + (G.i + 1) + ' / 7">' + pips + '</div><div class="hs">SORU ' + (G.i + 1) + ' / 7</div></div>' +
    '<div class="hp r"><span class="hl">PUAN</span><b id="hScore">' + hud.score + '</b></div></div>' +
    '<div class="gsub"><button id="quit">&lt; ÇIK</button><span>' + esc(G.title) + ' · <span class="dl">' + esc(G.sub) + '</span><span class="dsh">' + esc(G.date ? shortDate(G.date) : G.sub) + '</span></span>' + '</div>' +
    '<div class="rkm" id="rkm" style="--a:' + altFrac(hud.depth) + '" role="img" aria-label="Rakım ölçer"><div class="rkm-t"><i></i><u class="rkm-k"></u></div>' + '</div></div>';
  var front = '<div class="fc front card qbox" style="--qc:' + col + '">', back = '';
  if(!review){
    front += '<div class="tm" aria-label="Kalan süre"><div class="tbar"><i id="tf"></i></div><b id="ts">' + READSEC + '</b></div>' + (G.i === 0 ? '<div class="tip"><b>EN NADİR CEVABI YAZ!</b><span>Herkesin bildiği az, kimsenin aklına gelmeyen çok rakım kazandırır.</span></div>' : '') + '<div class="qtag">' + esc(pack.name) + '</div><p class="qtxt">' + esc(bp.q) + '</p>' +
      '<form id="f" autocomplete="off"><div class="lrow"><label class="muted" for="ans">Cevabın</label><button class="dym" id="dym" type="button" hidden aria-live="polite"></button></div><input class="inp" id="ans" type="text" lang="tr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="60" placeholder="buraya yaz...">' +
      '<div class="brow"><button class="pbtn alt" type="button" id="skip">PAS GEÇ</button><button class="pbtn" type="submit">CEVAPLA</button></div></form>' +
      (G.i === 0 ? '' : '<p class="hint">&gt; nadir cevap seni daha yükseğe çıkarır &lt;</p>') + '</div>';
  } else {
    var a = ra, e = a.entry;
    front += '<div class="qtag">' + esc(pack.name) + '</div><p class="qtxt">' + esc(bp.q) + '</p><div class="yours">' + (a.input ? esc(a.input) : (a.timeout ? 'süre doldu' : 'pas geçtin')) + '</div></div>';
    back = '<div class="fc back rev" style="--rc:' + TIERC[a.tier] + ';--qc:' + TIERC[a.tier] + '" role="status"><div class="rbadge">' + TIERI[a.tier] + ' · ' + TIERN[a.tier] + '</div><p class="slogan">' + esc(slogan(a, G.i)) + '</p>';
    if(e){
      back += '<p class="rname">' + esc(e.name) + '</p>' + (a.fuzzy ? '<p class="muted" style="margin:0 0 8px">"' + esc(a.input) + '" yazdın, bunu bu şekilde anladık.</p>' : '');
      back += '<div class="rpts">+' + a.pts + ' PUAN · +' + a.m + ' m RAKIM</div>';
    } else if(a.input){
      back += '<p class="rname">' + esc(a.input) + '</p><p class="muted" style="margin:0 0 8px">Bu cevap listemizde yok. Doğru olsa bile bu sorunun listesinde yer almadığı için 0 puan.</p><div class="rpts">+0 PUAN</div>';
    } else {
      back += '<p class="rname">' + (a.timeout ? 'Süre doldu' : 'Pas geçtin') + '</p><div class="rpts">+0 PUAN</div>';
    }
    back += '<button class="pbtn" id="next">' + (G.i === 6 ? 'SONUCU GÖR &gt;' : 'SONRAKİ SORU &gt;') + '</button></div>';
  }
  var bst = !review ? 'sleep' : (!ra.tier ? 'sleep' : (already ? 'rest' : GAIT[ra.tier].st));
  var gcls = 'grp' + (!review ? ((G.i > 0 || G.fromHome) ? ' enter' : ' pop-in') : ''); G.fromHome = false;
  h += '<div class="pops"><div class="' + gcls + '" id="grp">' + buddyHtml(bst) + '<div class="flip' + (already ? ' flipped' : '') + '" id="flip"><div class="fi">' + front + back + '</div></div></div></div></div>';
  app.innerHTML = h;
  $('quit').addEventListener('click', function(){ clearInterval(TM); var b = G.back; G = null; location.hash = b; });

  if(!review){
    var inp = $('ans'); inp.focus({preventScroll:true});
    $('f').addEventListener('submit', function(ev){ ev.preventDefault(); if(!inp.value.trim()){ inp.focus(); return; } submitAnswer(inp.value); });
    /* "bunu mu demek istediniz?": yazım hatalı ama bir cevaba yakın giriş için anlaşılan cevabı gösterir. 1. Enter öneriyi kutuya yazar, 2. Enter gönderir (CEVAPLA düğmesi doğrudan gönderir) */
    var dym = $('dym'), dymName = '';
    inp.addEventListener('input', function(){
      var r = inp.value.trim() ? matchAnswer(bp, inp.value) : null;
      if(r && r.fuzzy){ dymName = r.entry.name; dym.textContent = 'bunu mu demek istediniz: ' + dymName + '?'; dym.hidden = false; }
      else { dymName = ''; dym.hidden = true; }
    });
    function applyDym(){ inp.value = dymName; dymName = ''; dym.hidden = true; inp.focus(); }
    dym.addEventListener('click', function(){ if(dymName) applyDym(); });
    inp.addEventListener('keydown', function(ev){ if(ev.key === 'Enter' && !ev.isComposing && dymName){ ev.preventDefault(); applyDym(); } });
    $('skip').addEventListener('click', function(){ submitAnswer(''); });
    startTimer();
  } else {
    var my = G, gt = GAIT[ra.tier], nx = $('next');
    if(!already){
      G.walked = G.i;
      if(ra.tier){
        Stage.burst(ra.tier, gt.rev);
        setTimeout(function(){ if(G === my && my.phase === 'review' && $('buddy') && !$('grp').classList.contains('exit')) setBuddy('rest'); }, gt.rev * 1000);
        if(ra.tier >= 3){ var br = $('buddy').getBoundingClientRect(); Stage.sparkAt(br.left + br.width / 2, br.top + br.height * .4, ra.tier); }
      }
      Stage.setAlt(t.depth, CLIMB); climbUI(prev.depth, t.depth, CLIMB); countUp($('hScore'), prev.score, t.score, '');
      var fl = $('flip'); requestAnimationFrame(function(){ requestAnimationFrame(function(){ fl.classList.add('flipped'); }); });
    }
    nx.addEventListener('click', function(){
      sfxClick(); nx.disabled = true;
      var grp = $('grp');
      function go(){ if(G !== my) return; if(my.i === 6){ finishGame(); } else { my.i++; my.phase = 'ask'; render(); } }
      if(reduced()){ go(); return; }
      setBuddy(ra.tier ? gt.st : 'sleep'); Stage.burst(ra.tier, gt.exit);
      grp.style.setProperty('--d', gt.exit + 's'); grp.classList.add('exit');
      setTimeout(go, gt.exit * 1000 + 30);
    });
    /* flip bitene kadar düğme pasif: dönen yüze yapılan tıklama kaybolmasın */
    if(already || reduced()){ nx.focus({preventScroll:true}); }
    else { nx.disabled = true; setTimeout(function(){ nx.disabled = false; if(document.body.contains(nx)) nx.focus({preventScroll:true}); }, 780); }
  }
};
function submitAnswer(txt, timed){
  if(!G || G.phase !== 'ask') return;
  var bp = G.prompts[G.i], r = txt.trim() ? matchAnswer(bp, txt) : null;
  clearInterval(TM);
  var tier = r ? r.entry.tier : 0;
  G.ans.push({input:txt.trim(), entry:r ? r.entry : null, name:r ? r.entry.name : '', fuzzy:r ? r.fuzzy : false, tier:tier, pts:PTS[tier], m:MET[tier], timeout:!!timed && !txt.trim()});
  sendRecord(bp, txt, r ? r.entry : null, Math.max(0, QSEC - (G.dl - Date.now()) / 1000));   /* okuma payında 0: sunucu negatif süreyi reddeder */
  G.phase = 'review'; sfxTier(tier); render();
}
function finishGame(){
  var t = totals(G.ans), tiers = G.ans.map(function(a){ return a.tier; });
  var label = G.title + ' · ' + G.sub, firstDaily = false;
  if(G.mode === 'gunluk' && !S.daily[G.date]){
    S.daily[G.date] = {score:t.score, depth:t.depth, tiers:tiers, ans:G.ans.map(function(a){ return [a.input, a.name, a.tier]; })}; firstDaily = true;
  }
  if(G.mode === 'paket'){ var b = S.best[G.bestKey]; if(!b || t.score > b.score) S.best[G.bestKey] = {score:t.score, depth:t.depth}; }
  S.nGames++; S.games.push({label:label, score:t.score, depth:t.depth, tiers:tiers}); if(S.games.length > 60) S.games.shift();
  G.ans.forEach(function(a, i){ if(a.tier >= 3){ var k = G.prompts[i].id; S.found[k] = S.found[k] || []; if(S.found[k].indexOf(a.name) < 0) S.found[k].push(a.name); } });
  save(); G.phase = 'done'; G.fresh = true; G.firstDaily = firstDaily; render();
}
