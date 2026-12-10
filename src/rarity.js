/* Nadirlik: etkin seviye ve oran metni (docs/nadirlik-sistemi.md §9, §12.2). Hem sayfada hem testlerde aynı kod. */
/* Kullanılacak anlık görüntü. gunlukTarih: Günlük Patika'nın oynandığı İstanbul tarihi (bugün); diğer modlarda null. */
function anlikSec(R, gunlukTarih) {
  var a = (R && R.anliklar) || [];
  if (!a.length) return null;
  if (!gunlukTarih) return a[a.length - 1];
  for (var i = a.length - 1; i >= 0; i--) if (a[i].yururluk <= gunlukTarih) return a[i];
  return null;
}
function anlikCevap(anlik, kimlik, e) {
  var q = anlik && anlik.sorular && anlik.sorular[kimlik];
  var nk = typeof nKey === 'function' ? nKey : require('./match.js').nKey;
  return q && q.cevap ? q.cevap[nk(e.name)] || null : null;
}
/* e: buildPrompt girdisi (tier, flag, name) */
function etkinSeviye(anlik, kimlik, e) {
  if (e.flag === '!') return 1;
  if (e.flag === '=') return e.tier;
  var c = anlikCevap(anlik, kimlik, e);
  return c && c.s >= 1 && c.s <= 4 ? c.s : e.tier;
}
/* "%X'i" biçiminde Türkçe ek: sayının son okunan sözcüğüne göre */
function yuzdeEk(x) {
  var bir = ["", "'i", "'si", "'ü", "'ü", "'i", "'sı", "'si", "'i", "'u"];
  var on = ["", "'u", "'si", "'u", "'ı", "'si", "'ı", "'i", "'i", "'ı"];
  var ek = x === 100 ? "'ü" : (x % 10 ? bir[x % 10] : on[Math.floor(x / 10) % 10]);
  return '%' + x + ek;
}
/* Oran metni ya da '' (soruda yeterli oyuncu yoksa) */
function oranMetni(anlik, kimlik, e, minOyuncu) {
  var q = anlik && anlik.sorular && anlik.sorular[kimlik];
  if (!q || !(q.n >= minOyuncu)) return '';
  var c = anlikCevap(anlik, kimlik, e);
  if (!c || typeof c.p !== 'number') return '';
  if (c.p < 0.01) return "oyuncuların %1'inden azı bunu yazdı";
  return 'oyuncuların ' + yuzdeEk(Math.round(c.p * 100)) + ' bunu yazdı';
}
if (typeof module !== 'undefined') module.exports = { anlikSec: anlikSec, etkinSeviye: etkinSeviye, yuzdeEk: yuzdeEk, oranMetni: oranMetni };
