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
function nLev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  var prev = [], cur = [], i, j;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur = [i];
    var rowMin = i;
    for (j = 1; j <= b.length; j++) {
      var c = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
function nTol(len) { return len >= 12 ? 2 : (len >= 6 ? 1 : 0); }
/* "seviye:Ad|takma|takma" -> {tier,name,keys[]} */
function buildPrompt(p) {
  var entries = (p.a || []).map(function (raw) {
    // "1:Ad", "1!:Ad" (bariz), "4=:Ad" (sabit): docs/nadirlik-sistemi.md §4.2
    var i = raw.indexOf(':'), head = raw.slice(0, i), tier = parseInt(head, 10), parts = raw.slice(i + 1).split('|');
    var flag = /[!=]$/.test(head) ? head.slice(-1) : '';
    return { tier: tier, flag: flag, head: head, name: parts[0], aliases: parts.slice(1), raw: raw };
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
  return { q: p.q, kimlik: p.kimlik || '', names: !!p.names, entries: entries };
}
function matchAnswer(bp, input) {
  var k = nKey(input);
  if (!k) return null;
  var i, j, e;
  for (i = 0; i < bp.entries.length; i++) { e = bp.entries[i]; if (e.keys.indexOf(k) >= 0) return { entry: e, fuzzy: false }; }
  if (k.length < 5) return null;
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
  return best && !tie ? { entry: best, fuzzy: true } : null;
}
if (typeof module !== 'undefined') module.exports = { nFold: nFold, nKey: nKey, nLev: nLev, nTol: nTol, buildPrompt: buildPrompt, matchAnswer: matchAnswer };
