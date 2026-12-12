const fs = require('fs');
const M = require('../src/match.js');
let data;
try { data = require('./content.js').loadContent(process.argv[2]); } // isteğe bağlı: başka bir content klasörü
catch (e) { console.log('HATA  ', e.message); process.exit(1); }
let errors = 0, warns = 0, nPrompts = 0, nAns = 0;
const err = (m) => { errors++; console.log('HATA  ', m); };
const warn = (m) => { warns++; console.log('uyarı ', m); };
// kalıcı soru kimliği: zorunlu, biçimli, tüm paketlerde benzersiz
const KIMLIK = /^[a-z0-9]+(-[a-z0-9]+)*$/, kimlikler = new Map();
// oyun 7 soru sürer: bölümlü pakette her bölüm tam 7 soru; tema paketi ("gunluk": false) tüm paketten rastgele 7 çeker, en az 7 soru
data.packs.forEach(pack => {
  if (pack.gunluk === false) { const n = pack.sections.reduce((a, s) => a + s.prompts.length, 0); if (n < 7) err(`${pack.id}: tema paketinde en az 7 soru olmalı (${n})`); }
  else pack.sections.forEach((sec, si) => { if (sec.prompts.length !== 7) err(`${pack.id}/${si + 1}: bölümde tam 7 soru olmalı (${sec.prompts.length})`); });
});
data.packs.forEach(pack => pack.sections.forEach((sec, si) => sec.prompts.forEach((p, pi) => {
  const id = `${pack.id}/${si + 1}.${pi + 1} "${String(p.q || '').slice(0, 40)}"`;
  nPrompts++;
  if (typeof p.kimlik !== 'string' || !p.kimlik) err(id + ' kimlik yok');
  else if (!KIMLIK.test(p.kimlik) || p.kimlik.length > 40) err(`${id}: kimlik biçimi yanlış -> ${p.kimlik} (a-z, 0-9, tek tire; en çok 40)`);
  else if (kimlikler.has(p.kimlik)) err(`${id}: kimlik "${p.kimlik}" zaten ${kimlikler.get(p.kimlik)} için kullanılıyor`);
  else kimlikler.set(p.kimlik, id);
  if (!p.q || !p.a || !p.a.length) return err(id + ' soru ya da cevap yok');
  const bp = M.buildPrompt(p, data.sozluk);
  if (p.sozluk && !bp.sozluk) err(`${id}: sozluk "${p.sozluk}" listesi yok (content/sozluk/${p.sozluk}.txt)`);
  if (bp.sozluk) { const ks = new Set(bp.sozluk.map(M.nKey)); bp.entries.forEach(e => { if (!ks.has(M.nKey(e.name))) warn(`${id}: "${e.name}" TDK sözlük listesinde yok (elle eklenmiş, sorun değil ama yazımı kontrol et)`); }); }
  const tiers = {};
  const names = new Set();
  bp.entries.forEach(e => {
    nAns++;
    if (![1, 2, 3, 4, 5].includes(e.tier)) err(`${id}: geçersiz seviye (1-4, kilit için 1!, editörün seçimi 5) -> ${e.raw}`);
    tiers[e.tier] = (tiers[e.tier] || 0) + 1;
    if (!e.name || !M.nKey(e.name)) err(`${id}: boş ad -> ${e.raw}`);
    const nk = M.nKey(e.name);
    if (names.has(nk)) err(`${id}: aynı ad iki kez -> ${e.name}`); names.add(nk);
    if (e.name.length > 48) warn(`${id}: ad çok uzun -> ${e.name}`);
  });
  // kendi anahtarlarını bulmalı + çakışma yok
  const seen = {};
  bp.entries.forEach(e => e.keys.forEach(k => {
    if (seen[k] && seen[k] !== e) err(`${id}: "${k}" hem "${seen[k].name}" hem "${e.name}" için kullanılıyor`);
    seen[k] = e;
    const r = M.matchAnswer(bp, k);
    if (!r || r.entry !== e) err(`${id}: "${k}" kendi cevabını bulamadı (${e.name})`);
  }));
  // özgün biçimlerin (yazıldığı gibi) eşleşmesi
  bp.entries.forEach(e => [e.name, ...e.aliases].forEach(x => {
    [x, x.toUpperCase(), x.toLocaleUpperCase('tr-TR'), x.toLocaleLowerCase('tr-TR')].forEach(v => {
      const r = M.matchAnswer(bp, v);
      if (!r || r.entry !== e) err(`${id}: "${v}" -> ${r ? r.entry.name : 'eşleşmedi'} (beklenen ${e.name})`);
    });
  }));
  // bulanık eşleşme belirsizliği: farklı cevapların anahtarları birbirine çok yakın mı
  const flat = [];
  bp.entries.forEach(e => e.keys.forEach(k => flat.push([k, e])));
  if (!bp.exact) for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) {
    const [a, ea] = flat[i], [b, eb] = flat[j];
    if (ea === eb) continue;
    const tol = Math.max(M.nTol(a.length), M.nTol(b.length));
    if (tol && M.nLev(a, b, tol) <= tol) warn(`${id}: "${a}" (${ea.name}) ve "${b}" (${eb.name}) birbirine çok yakın`);
  }
  if (!tiers[1] || bp.entries.length < 8) warn(`${id}: az cevap (${bp.entries.length}) ya da 1. seviye yok`);
  if (process.env.V) console.log(`${id}: ${bp.entries.length} cevap`, JSON.stringify(tiers));
})));
// nadirlik ayarları (content/nadirlik.json)
try {
  const N = require('./content.js').loadNadirlik();
  [0, 1, 2, 3, 4, 5].forEach(i => { if (typeof N.adlar['seviye_' + i] !== 'string' || !N.adlar['seviye_' + i].trim()) err(`nadirlik.json: adlar.seviye_${i} yok`); });
  const t = N.esikler;
  if (!Array.isArray(t) || t.length !== 3 || !t.every((x, i) => typeof x === 'number' && x > 0 && x < 1 && (!i || x < t[i - 1]))) err('nadirlik.json: esikler 0-1 arası, büyükten küçüğe 3 sayı olmalı');
  if (!Number.isInteger(N.minCihaz) || N.minCihaz < 1) err('nadirlik.json: minCihaz pozitif tam sayı olmalı');
  if (!Number.isInteger(N.adim) || N.adim < 1 || N.adim > 3) err('nadirlik.json: adim 1-3 arası tam sayı olmalı');
} catch (e) { err('nadirlik.json okunamadı: ' + e.message); }
console.log(`\n${nPrompts} soru, ${nAns} cevap, ${errors} hata, ${warns} uyarı`);
process.exit(errors ? 1 : 0);
