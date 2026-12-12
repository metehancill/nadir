/* oyun */
var QSEC = 25, READSEC = 3, TM = 0;   /* READSEC: soru gelince süre işlemeden önce gizli okuma payı (çubuk dolu, sayı 25'te bekler) */
var SLOG = [
  ['Sis çöktü, iz kayboldu.', 'Bu patika haritada yok.', 'Tilki bir an durup şaşırdı.'],
  ['Herkes bu yoldan gider.', 'Ana yol kalabalık!', 'Kalabalıkla yürüdün.', 'Bu izi herkes biliyor.'],
  ['Güzel iz, patika açılıyor.', 'Tanıdık bir koku geliyor.', 'Yoldasın, biraz daha kıvrıl.'],
  ['Gizli bir kestirme buldun!', 'Az tilki bu yolu bilir.', 'Mantar gibi sürpriz çıktın!', 'Orman seni fark etti.'],
  ['Tilkinin aklına gelmez!', 'Bu patikayı kimse bilmiyordu!', 'Ateşböcekleri sana yol açtı!', 'Ormanın en nadir izi!']
];
var SLOGPAS = ['Tilki bir adım geri durdu.', 'Pas geçtin, patika bekler.'];
var SLOGTIME = ['Süre doldu, tilki oyalandı!', 'Tilki beklerken dalıp gitti.', 'Zaman tükendi, patika bekler.'];
function slogan(a, i){
  if(a.timeout) return SLOGTIME[i % SLOGTIME.length];
  if(!a.input) return SLOGPAS[i % SLOGPAS.length];
  var arr = SLOG[a.tier]; return arr[(i * 3 + a.input.length) % arr.length];
}
function buddyHtml(st){
  var f = FOXIMG[st === 'rest' ? 'idle' : st];
  return '<div class="buddy b-' + st + '" id="buddy"><div class="fw" style="width:calc(var(--k) * ' + f.fw + 'px);height:calc(var(--k) * ' + f.fh + 'px)"><img alt="" src="' + f.u + '"></div></div>';
}
function countUp(el, from, to, suf){
  if(!el) return;
  if(from === to){ el.textContent = to + suf; return; }
  var t0 = performance.now();
  (function f(now){ var p = Math.min(1, (now - t0) / 700); el.textContent = Math.round(from + (to - from) * p) + suf; if(p < 1 && document.body.contains(el)) requestAnimationFrame(f); })(t0);
}
/* yol sayısı, bölge adı ve alttaki yol ölçeri */
function setYol(v){
  var hd = $('hDist'), hz = $('hZone'), r = $('rkm');
  if(hd) hd.textContent = Math.round(v) + ' m'; if(hz) hz.textContent = Stage.zone() || altZone(v); if(r) r.style.setProperty('--a', altFrac(v));
}
/* tilki yürürken (G.trav) yol, tilkiyle aynı sürede artar; yeni soru ekranı yürüyüş ortasında çizilse de kaldığı yerden sürer */
function trav(){
  var my = G, tr = my && my.trav; if(!tr) return;
  (function f(now){
    if(G !== my || my.trav !== tr) return;
    var q = Math.min(1, (now - tr.t0) / (tr.dur * 1000)), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
    setYol(tr.a + (tr.b - tr.a) * e);
    if(q < 1) requestAnimationFrame(f); else my.trav = null;
  })(performance.now());
}
function startTimer(){
  clearInterval(TM);
  var tf = $('tf'), ts = $('ts'), my = G;
  function tick(){
    if(G !== my || !tf || !document.body.contains(tf)){ clearInterval(TM); return; }
    /* okuma payında (G.rd) süre işlemez ama görünmez: çubuk dolu, sayı 25 */
    var now = Date.now(), left = now < G.rd ? QSEC * 1000 : Math.max(0, G.dl - now), sec = Math.ceil(left / 1000), f = left / (QSEC * 1000), hue = Math.round(145 * f);   /* yeşil (145) > sarı > kırmızı (0) */
    tf.style.width = (f * 100) + '%'; ts.textContent = sec;
    tf.style.setProperty('--c1', 'hsl(' + hue + ',80%,56%)'); tf.style.setProperty('--c2', 'hsl(' + hue + ',72%,46%)'); ts.style.color = 'hsl(' + hue + ',80%,64%)';
    tf.className = sec <= 5 ? 'low' : '';
    if(left <= 0){ clearInterval(TM); var i2 = $('ans'); submitAnswer(i2 ? i2.value : '', true); }
  }
  tick(); TM = setInterval(tick, 100);
}
/* soru ekranı: üstte HUD; soru kartı patikanın üstünde (#track, Stage kameraya göre kaydırır), tilki patikada, cevap kutusu patikanın altında, en altta yol ölçeri.
   Sayfa kaymaz (body.qview). Cevaptan sonra SONRAKİ SORU: tilki seviyesine göre ilerler, eski kart sola akar, yenisi sağdan gelir */
VIEWS.oyun = function(){
  if(G.phase === 'done') return renderResult();
  var bp = G.prompts[G.i], pack = PACKS[bp.pack], col = pack.color;
  var review = G.phase === 'review', t = totals(G.ans), prev = review ? totals(G.ans.slice(0, -1)) : t;
  var already = review && G.walked === G.i, ra = review ? G.ans[G.i] : null, yol = review ? prev.depth : t.depth;
  Stage.show(); document.body.classList.add('qview');
  if(!G.trk){ G.trk = true; Stage.reset(); Stage.tema(PACKS[G.prompts[0].pack].id); Stage.sign(0, '0 m'); }
  Stage.setAlt(yol, 0); Stage.era(G.i, 0);
  if(!review && G.dlFor !== G.i){ G.dlFor = G.i; G.rd = Date.now() + READSEC * 1000; G.dl = G.rd + QSEC * 1000; }
  var pips = '';
  for(var i = 0; i < 7; i++){ var pa = G.ans[i]; pips += '<span class="pip" style="background:' + (pa ? TIERC[pa.tier] : (i === G.i ? '#fff' : 'transparent')) + '"></span>'; }
  var h = STYLE_COMMON + '<style>' +
  '.game{position:fixed;inset:0;padding:76px 12px 0}.gin{max-width:876px;margin:0 auto}' +
  '.hud{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start}' +
  '.hp{background:rgba(7,20,31,.86);border:4px solid #2e5a52;box-shadow:4px 4px 0 rgba(0,0,0,.55);padding:7px 10px;min-width:0;justify-self:start}.hp.r{justify-self:end;text-align:right}' +
  '.hl{display:block;font-family:var(--f-pix);font-size:10px;color:#9cc7a8;letter-spacing:1px;margin-bottom:5px}' +
  '.hp b{font-family:var(--f-pix);font-size:16px;font-weight:400;color:var(--acc)}.hp.r b{color:#ff7a8a}' +
  '.hz{display:block;font-family:var(--f-pix);font-size:10px;line-height:1.4;color:#9cc7a8;margin-top:6px}' +
  '.hc{text-align:center;padding-top:4px}.hs{font-family:var(--f-pix);font-size:10px;color:#e6f2ee;margin-top:6px;text-shadow:1px 1px 0 #000}' +
  '.pips{display:flex;gap:4px;justify-content:center}.pip{width:14px;height:14px;border:3px solid #2e5a52;background-color:rgba(7,20,31,.7)}' +
  '.gsub{display:flex;gap:10px;align-items:center;margin:10px 0 0;font-family:var(--f-pix);font-size:10px;line-height:1.5;color:#dfeee6;text-shadow:1px 1px 0 #000}' +
  '.gsub button{font-family:var(--f-pix);font-size:10px;background:rgba(7,20,31,.86);border:3px solid #2e5a52;color:var(--acc);cursor:pointer;padding:6px 10px;min-height:44px;flex:none}' +
  '.gsub .dsh{display:none}@media(max-width:520px){.gsub .dl{display:none}.gsub .dsh{display:inline}}' +
  /* soru kartı: tilkinin başının hemen üstünde biter; HUD'a taşmaz */
  '.qc{position:absolute;left:0;right:0;margin:0 auto;width:min(94vw,540px);bottom:calc(100% - var(--py) - var(--pth) * .7 + var(--k) * 48px + var(--hat,0px) + 6px);max-height:calc(var(--py) + var(--pth) * .7 - var(--k) * 84px - 206px);display:flex;flex-direction:column;justify-content:flex-end}' +
  '.qc .flip{min-height:0}.pop-in{animation:popin .3s steps(5)}@keyframes popin{0%{transform:scale(.82);opacity:0}100%{transform:none;opacity:1}}' +
  '.flip{perspective:1400px}.fi{display:grid;transform-style:preserve-3d;transition:transform .7s steps(9)}' +
  '.fc{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:rgba(7,20,31,.94);border:4px solid var(--qc);box-shadow:6px 6px 0 rgba(0,0,0,.6);padding:14px 16px;min-width:0;overflow:hidden}' +
  '.fc.back{transform:rotateY(180deg);border-color:var(--rc)}.flipped .fi{transform:rotateY(180deg)}' +
  '.qtag{font-family:var(--f-pix);font-size:10px;line-height:1.6;color:var(--qc);margin-bottom:10px}.qtxt{font-size:clamp(22px,3.6vh,30px);line-height:1.2;margin:0}' +
  '.yours{font-size:24px;color:#cfe3d8;border:3px dashed #2e5a52;padding:6px 10px;margin-top:12px;overflow-wrap:anywhere}' +
  '.rbadge{display:inline-block;font-family:var(--f-pix);font-size:10px;line-height:1.5;color:#06110d;background:var(--rc);padding:8px 10px;margin-bottom:10px}' +
  '.slogan{font-family:var(--f-pix);font-size:13px;line-height:1.7;color:var(--rc);margin:0 0 10px;text-shadow:2px 2px 0 #000;text-wrap:balance}' +
  '.rname{font-size:30px;margin:0 0 6px;overflow-wrap:anywhere}.rpts{font-family:var(--f-pix);font-size:12px;color:var(--yellow);line-height:1.8}' +
  /* cevap kutusu: patikanın altında; süre çubuğu hemen üstünde */
  '.apan{position:absolute;left:0;right:0;margin:0 auto;width:min(94vw,540px);top:calc(var(--py) + var(--pth) + 8px);background:rgba(7,20,31,.94);border:4px solid var(--qc);box-shadow:6px 6px 0 rgba(0,0,0,.6);padding:10px 12px}' +
  '.tm{display:flex;align-items:center;gap:10px;margin-bottom:8px}.tbar{flex:1;height:14px;border:3px solid #2e5a52;background:#040a07}' +
  '.tbar i{display:block;height:100%;width:100%;background:repeating-linear-gradient(90deg,var(--c1,var(--green)) 0 6px,var(--c2,#2fb868) 6px 12px)}' +
  '.tbar i.low{animation:tblink .5s steps(2) infinite}@keyframes tblink{50%{opacity:.55}}' +
  '.tm b{font-family:var(--f-pix);font-size:12px;font-weight:400;color:#e6f2ee;min-width:2ch;text-align:right}' +
  '.iw{position:relative}.inp{width:100%;font-size:26px;background:#040a07;color:var(--ink);border:4px solid var(--line);padding:8px 12px;border-radius:0;outline:none}.inp:focus{border-color:var(--ink)}' +
  '.brow{display:flex;gap:12px;margin-top:10px}.brow .pbtn{flex:1 1 0}.apan #next{width:100%}' +
  /* "bunu mu demek istedin": cevap kutusunun hemen üstünde küçük konuşma balonu */
  '.dym{position:absolute;left:8px;bottom:calc(100% + 10px);z-index:3;max-width:calc(100% - 16px);font:inherit;font-size:19px;line-height:1.2;color:#1a1205;background:var(--acc);border:0;padding:4px 10px;cursor:pointer;text-align:left;box-shadow:3px 3px 0 #000}' +
  '.dym::after{content:"";position:absolute;left:16px;top:100%;border:8px solid transparent;border-top-color:var(--acc);border-bottom:0}' +
  '.dym[hidden]{display:none}.dym:focus-visible{outline:3px solid var(--ink);outline-offset:2px}' +
  /* yol ölçeri: ekranın en altında, solda başlangıç, sağda bitiş */
  '.rkm{--a:0;position:absolute;left:16px;right:16px;bottom:12px;display:flex;align-items:center;gap:10px;font-family:var(--f-pix);font-size:8px;color:#9cc7a8;opacity:.8;pointer-events:none;text-shadow:1px 1px 0 #000}' +
  '.rkm-t{position:relative;flex:1;height:6px;background:rgba(0,0,0,.45)}' +
  '.rkm-t i{position:absolute;inset:0;background:var(--acc);clip-path:inset(0 calc((1 - var(--a)) * 100%) 0 0)}' +
  '.rkm-t s{position:absolute;top:-3px;bottom:-3px;width:2px;background:#9cc7a8;opacity:.75}' +
  '.rkm-k{position:absolute;top:-4px;bottom:-4px;width:3px;left:calc(var(--a) * 100% - 1px);background:#fff}' +
  '</style>';
  h += '<div class="game"><div class="gin"><div class="hud">' +
    '<div class="hp"><span class="hl">YOL</span><b id="hDist">' + yol + ' m</b><span class="hz" id="hZone">' + (Stage.zone() || altZone(yol)) + '</span></div>' +
    '<div class="hc"><div class="pips" aria-label="Soru ' + (G.i + 1) + ' / 7">' + pips + '</div><div class="hs">SORU ' + (G.i + 1) + ' / 7</div></div>' +
    '<div class="hp r"><span class="hl">PUAN</span><b id="hScore">' + (review && !already ? prev.score : t.score) + '</b></div></div>' +
    '<div class="gsub"><button id="quit">&lt; ÇIK</button><span>' + esc(G.title) + ' · <span class="dl">' + esc(G.sub) + '</span><span class="dsh">' + esc(G.date ? shortDate(G.date) : G.sub) + '</span></span>' + '</div></div>';
  var front = '<div class="fc front card qbox" style="--qc:' + col + '"><div class="qtag">' + esc(pack.name) + '</div><p class="qtxt">' + esc(bp.q) + '</p>', back = '';
  if(!review){
    front += '</div>';
    h += '<div class="apan" style="--qc:' + col + '"><form id="f" autocomplete="off"><div class="tm" aria-label="Kalan süre"><div class="tbar"><i id="tf"></i></div><b id="ts">' + QSEC + '</b></div>' +
      '<div class="iw"><button class="dym" id="dym" type="button" hidden aria-live="polite"></button><input class="inp" id="ans" type="text" lang="tr" aria-label="Cevabın" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="60" placeholder="cevabını yaz..."></div>' +
      '<div class="brow"><button class="pbtn alt" type="button" id="skip">PAS GEÇ</button><button class="pbtn" type="submit">CEVAPLA</button></div></form></div>';
  } else {
    var a = ra, e = a.entry;
    front += '<div class="yours">' + (a.input ? esc(a.input) : (a.timeout ? 'süre doldu' : 'pas geçtin')) + '</div></div>';
    back = '<div class="fc back rev" style="--rc:' + TIERC[a.tier] + ';--qc:' + TIERC[a.tier] + '" role="status"><div class="rbadge">' + TIERI[a.tier] + ' · ' + TIERN[a.tier] + '</div><p class="slogan">' + esc(slogan(a, G.i)) + '</p>';
    if(e){
      back += '<p class="rname">' + esc(e.name) + '</p>' + (a.fuzzy ? '<p class="muted" style="margin:0 0 8px">"' + esc(a.input) + '" yazdın, bunu bu şekilde anladık.</p>' : '');
      back += '<div class="rpts">+' + a.pts + ' PUAN · +' + a.m + ' m YOL</div>';
    } else if(a.input){
      back += '<p class="rname">' + esc(a.input) + '</p><p class="muted" style="margin:0 0 8px">Bu cevap listemizde yok. Doğru olsa bile bu sorunun listesinde yer almadığı için 0 puan.</p><div class="rpts">+0 PUAN</div>';
    } else {
      back += '<p class="rname">' + (a.timeout ? 'Süre doldu' : 'Pas geçtin') + '</p><div class="rpts">+0 PUAN</div>';
    }
    back += '</div>';
    h += '<div class="apan" style="--qc:' + TIERC[a.tier] + '"><button class="pbtn" id="next">' + (G.i === 6 ? 'SONUCU GÖR &gt;' : 'SONRAKİ SORU &gt;') + '</button></div>';
  }
  h += '<div class="rkm" id="rkm" style="--a:' + altFrac(yol) + '" role="img" aria-label="Yol ölçer: solda başlangıç, sağda bitiş"><span>0 m</span><div class="rkm-t"><i></i>' + [1, 2, 3].map(function(z){ return '<s title="' + ALT_NAMES[z] + '" style="left:' + (altM(z) / ALT_TOP * 100).toFixed(1) + '%"></s>'; }).join('') + '<u class="rkm-k"></u></div><span>' + ALT_TOP + ' m</span></div></div>';
  app.innerHTML = h;
  /* soru kartı: her soru için bir kart, tilkinin varacağı yerde (dünya konumu). Cevaptan sonra aynı kart döner */
  var tr = $('track'), card = tr.querySelector('[data-i="' + G.i + '"]');
  if(!card){ card = document.createElement('div'); card.className = 'qc'; card.setAttribute('data-i', G.i); card.setAttribute('data-wx', Stage.target()); tr.appendChild(card); }
  card.innerHTML = '<div class="flip' + (already ? ' flipped' : '') + (G.i === 0 && !review ? ' pop-in' : '') + '"><div class="fi">' + front + back + '</div></div>';
  Stage.place();
  trav();
  $('quit').addEventListener('click', function(){ clearInterval(TM); var b = G.back; G = null; location.hash = b; });

  if(!review){
    var inp = $('ans'); inp.focus({preventScroll:true});
    $('f').addEventListener('submit', function(ev){ ev.preventDefault(); if(!inp.value.trim()){ inp.focus(); return; } submitAnswer(inp.value); });
    /* "bunu mu demek istedin?": yazım hatalı ama bir cevaba yakın giriş için anlaşılan cevabı gösterir. 1. Enter öneriyi kutuya yazar, 2. Enter gönderir (CEVAPLA düğmesi doğrudan gönderir) */
    var dym = $('dym'), dymName = '';
    inp.addEventListener('input', function(){
      var r = inp.value.trim() ? matchAnswer(bp, inp.value) : null;
      if(r && r.fuzzy){ dymName = r.entry.name; dym.textContent = 'bunu mu demek istedin: ' + dymName + '?'; dym.hidden = false; }
      else { dymName = ''; dym.hidden = true; }
    });
    function applyDym(){ inp.value = dymName; dymName = ''; dym.hidden = true; inp.focus(); }
    dym.addEventListener('click', function(){ if(dymName) applyDym(); });
    inp.addEventListener('keydown', function(ev){ if(ev.key === 'Enter' && !ev.isComposing && dymName){ ev.preventDefault(); applyDym(); } });
    $('skip').addEventListener('click', function(){ submitAnswer(''); });
    startTimer();
  } else {
    var my = G, nx = $('next');
    if(!already){
      G.walked = G.i;
      if(ra.tier >= 3){ var br = $('fox').firstElementChild.getBoundingClientRect(); Stage.sparkAt(br.left + br.width / 2, br.top + br.height * .4, ra.tier); }
      countUp($('hScore'), prev.score, t.score, '');
      var fl = card.firstChild; requestAnimationFrame(function(){ requestAnimationFrame(function(){ fl.classList.add('flipped'); }); });
    }
    nx.addEventListener('click', function(){
      sfxClick(); nx.disabled = true;
      var dur = Stage.travel(ra.tier);
      my.trav = {a:prev.depth, b:t.depth, t0:performance.now(), dur:dur}; Stage.setAlt(t.depth, dur); if(my.i < 6) Stage.era(my.i + 1, dur); Stage.sign(Stage.target(), t.depth + ' m');
      if(my.i === 6){ trav(); setTimeout(function(){ if(G === my) finishGame(); }, dur * 1000 + 500); return; }
      my.i++; my.phase = 'ask'; render();
    });
    /* flip bitene kadar düğme pasif: sonuç okunmadan geçilmesin */
    if(already){ nx.focus({preventScroll:true}); }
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
