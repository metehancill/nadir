/* Türkçe cevap eşleştirme: hem sayfada hem doğrulama betiğinde aynı kod kullanılır. */
function nFold(s) {
  s = String(s).toLocaleLowerCase('tr-TR');
  s = s.replace(/[âä]/g, 'a').replace(/[îï]/g, 'i').replace(/[ûú]/g, 'u').replace(/é/g, 'e');
  s = s.replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u');
  s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  s = s.replace(/[^a-z0-9]+/g, ' ').trim();
  return s;
}
function nKey(s) { return nFold(s).replace(/ /g, ''); }
/* Düzenleme mesafesi; iki harfin yer değiştirmesi ("piramti") tek hata sayılır. max aşılınca max+1 döner. */
function nLev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  var pp = [], prev = [], cur = [], i, j, prevMin = 0;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur = [i];
    var rowMin = i;
    for (j = 1; j <= b.length; j++) {
      var c = a[i - 1] === b[j - 1] ? 0 : 1;
      var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max && prevMin > max) return max + 1;
    pp = prev; prev = cur; prevMin = rowMin;
  }
  return prev[b.length];
}
function nTol(len) { return len >= 10 ? 2 : (len >= 5 ? 1 : 0); }
/* "seviye:Ad|takma|takma" -> {tier,kilit,name,keys[]}. "1!:Ad": kilitli, gece işi seviyesini değiştirmez.
   "5:Ad": editörün seçimi (Albino Tilki): her zaman kilitli; yalnızca bugünün günlük patikasında 5, başka yerde 4 sayılır (game.js) */
/* TDK sözlüğünde olup elle yazılmış listede bulunmayan kelime (soruda "sozluk" alanı varsa) bu seviyeden sayılır */
var SOZLUK_SEVIYE = 3;
/* sozluk: { ad: [kelime, ...] } (content/sozluk/*.txt). Soruda "sozluk":"lik" varsa listedeki her kelime geçerli cevaptır. */
function buildPrompt(p, sozluk) {
  var entries = (p.a || []).map(function (raw) {
    var i = raw.indexOf(':'), pre = raw.slice(0, i), parts = raw.slice(i + 1).split('|');
    return { tier: /^([1-4]!?|5)$/.test(pre) ? +pre[0] : NaN, kilit: pre === '5' || pre.slice(-1) === '!', name: parts[0], aliases: parts.slice(1), raw: raw };
  });
  var used = {};
  entries.forEach(function (e) { [e.name].concat(e.aliases).forEach(function (x) { used[nKey(x)] = (used[nKey(x)] || 0) + 1; }); });
  entries.forEach(function (e) {
    e.auto = [];
    if (p.names) {
      var w = nFold(e.name).split(' ');
      if (w.length > 1) {
        var last = w[w.length - 1];
        if (last.length >= 4 && !used[last]) { e.auto.push(last); used[last] = 1; }
      }
    }
    e.keys = [e.name].concat(e.aliases, e.auto).map(nKey).filter(Boolean);
  });
  return { q: p.q, names: !!p.names, exact: !!p.exact, entries: entries, sozluk: (p.sozluk && sozluk && sozluk[p.sozluk]) || null, dict: null };
}
function matchAnswer(bp, input) {
  var k = nKey(input);
  if (!k) return null;
  var i, j, e;
  for (i = 0; i < bp.entries.length; i++) { e = bp.entries[i]; if (e.keys.indexOf(k) >= 0) return { entry: e, fuzzy: false }; }
  if (bp.sozluk) {
    if (!bp.dict) { bp.dict = {}; bp.sozluk.forEach(function (w) { var x = nKey(w); if (x && !bp.dict[x]) bp.dict[x] = w; }); }
    var w = bp.dict[k];
    if (w) return { entry: { tier: SOZLUK_SEVIYE, kilit: false, name: w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1), aliases: [], keys: [k], dict: true, raw: '' }, fuzzy: false };
  }
  if (bp.exact || k.length < 5) return null; // exact: kelime sorusu, yazım hatası başka geçerli kelimeye dönüşmesin
  var best = null, bestD = 99, tie = false;
  for (i = 0; i < bp.entries.length; i++) {
    e = bp.entries[i];
    for (j = 0; j < e.keys.length; j++) {
      var key = e.keys[j], tol = Math.min(nTol(key.length), nTol(k.length));
      if (!tol) continue;
      var d = nLev(k, key, tol);
      if (d <= tol) {
        if (d < bestD) { best = e; bestD = d; tie = false; }
        else if (d === bestD && best !== e) tie = true;
      }
    }
  }
  if (best && !tie) return { entry: best, fuzzy: true };
  return nContain(bp, k, nFold(input).split(' '));
}
/* İçerme eşleşmesi: yazılan, bir cevabın en az iki kelimesiyse ("tükenmez kalem" -> "Basmalı tükenmez kalem"; tek
   kelime "ekmek", "kabak" gibi genel sözcüklerle yanlış cevabı kabul ettirirdi)
   ya da bir cevabın tüm kelimelerini içeriyorsa ("büyük tükenmez kalem") kabul edilir. Kelime bütün olmalı, tek
   cevaba işaret etmeli (iki cevap uyuyorsa eşleşme yok); yanlış cevaba kaymasın diye 5 harften kısa girişte kapalı. */
function nContain(bp, k, toks) {
  if (!bp.tk) bp.tk = bp.entries.map(function (e) {
    return e.keys.length ? [e.name].concat(e.aliases, e.auto).map(function (x) { return nFold(x).split(' '); }).filter(function (t) { return t.join('').length >= 5; }) : [];
  });
  var fwd = [], rev = [], rl = 0, i, j;
  function has(a, w) { return a.indexOf(w) >= 0; }
  for (i = 0; i < bp.entries.length; i++) {
    var f = false, r = 0;
    for (j = 0; j < bp.tk[i].length; j++) {
      var t = bp.tk[i][j];
      if (toks.length > 1 && toks.every(function (w) { return has(t, w); })) f = true;
      if (t.every(function (w) { return has(toks, w); })) r = Math.max(r, t.join('').length);
    }
    if (f) fwd.push(bp.entries[i]);
    if (r) { if (r > rl) { rl = r; rev = [bp.entries[i]]; } else if (r === rl) rev.push(bp.entries[i]); }
  }
  if (fwd.length === 1) return { entry: fwd[0], fuzzy: true };
  if (!fwd.length && rev.length === 1) return { entry: rev[0], fuzzy: true };
  return null;
}
if (typeof module !== 'undefined') module.exports = { nFold: nFold, nKey: nKey, nLev: nLev, nTol: nTol, buildPrompt: buildPrompt, matchAnswer: matchAnswer };
