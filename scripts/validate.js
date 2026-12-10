const fs = require('fs');
const M = require('../src/match.js');
let data;
try { data = require('./content.js').loadContent(process.argv[2]); } // isteğe bağlı: başka bir content klasörü
catch (e) { console.log('HATA  ', e.message); process.exit(1); }
let errors = 0, warns = 0, nPrompts = 0, nAns = 0;
const err = (m) => { errors++; console.log('HATA  ', m); };
const warn = (m) => { warns++; console.log('uyarı ', m); };
// kalıcı soru kimliği (docs/nadirlik-sistemi.md §4.1): zorunlu, biçimli, tüm paketlerde benzersiz
const KIMLIK = /^[a-z0-9]+(-[a-z0-9]+)*$/, kimlikler = new Map();
data.packs.forEach(pack => pack.sections.forEach((sec, si) => sec.prompts.forEach((p, pi) => {
  const id = `${pack.id}/${si + 1}.${pi + 1} "${p.q.slice(0, 40)}"`;
  nPrompts++;
  if (typeof p.kimlik !== 'string' || !p.kimlik) err(id + ' kimlik yok');
  else if (!KIMLIK.test(p.kimlik) || p.kimlik.length > 40) err(`${id}: kimlik biçimi yanlış -> ${p.kimlik} (a-z, 0-9, tek tire; en çok 40)`);
  else if (kimlikler.has(p.kimlik)) err(`${id}: kimlik "${p.kimlik}" zaten ${kimlikler.get(p.kimlik)} için kullanılıyor`);
  else kimlikler.set(p.kimlik, id);
  if (!p.q || !p.a || !p.a.length) return err(id + ' soru ya da cevap yok');
  if (p.kaynak !== undefined) {
    const w = p.kaynak && p.kaynak.wikidata;
    if (typeof w !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w)) err(`${id}: kaynak.wikidata geçersiz`);
    else if (!fs.existsSync(require('path').join(__dirname, 'wikidata', w + '.rq'))) err(`${id}: scripts/wikidata/${w}.rq yok`);
  }
  const bp = M.buildPrompt(p);
  const tiers = {};
  const names = new Set();
  bp.entries.forEach(e => {
    nAns++;
    if (!/^[1-4][!=]?$/.test(e.head)) err(`${id}: geçersiz seviye ya da işaret -> ${e.raw} (1-4, isteğe bağlı ! ya da =)`);
    else if (e.flag === '!' && e.tier !== 1) err(`${id}: "!" (bariz) yalnızca seviye 1 ile kullanılır -> ${e.raw}`);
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
  for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) {
    const [a, ea] = flat[i], [b, eb] = flat[j];
    if (ea === eb) continue;
    const tol = Math.max(M.nTol(a.length), M.nTol(b.length));
    if (tol && M.nLev(a, b, tol) <= tol) warn(`${id}: "${a}" (${ea.name}) ve "${b}" (${eb.name}) birbirine çok yakın`);
  }
  // eskiAd (§4.3): { eskiAnahtar: yeniAnahtar }, ikisi de nKey biçiminde, değer sorudaki bir cevabın anahtarı
  if (p.eskiAd !== undefined) {
    if (!p.eskiAd || typeof p.eskiAd !== 'object' || Array.isArray(p.eskiAd)) err(`${id}: eskiAd bir nesne olmalı`);
    else for (const [k, v] of Object.entries(p.eskiAd)) {
      if (k !== M.nKey(k) || v !== M.nKey(v)) err(`${id}: eskiAd "${k}" -> "${v}" nKey biçiminde değil`);
      else if (!names.has(v)) err(`${id}: eskiAd "${k}" -> "${v}": sorunun cevabı değil`);
      else if (names.has(k)) err(`${id}: eskiAd "${k}" hâlâ bir cevabın adı`);
    }
  }
  if (!tiers[1] || bp.entries.length < 8) warn(`${id}: az cevap (${bp.entries.length}) ya da 1. seviye yok`);
  if (process.env.V) console.log(`${id}: ${bp.entries.length} cevap`, JSON.stringify(tiers));
})));
// nadirlik ayarları (docs/nadirlik-sistemi.md §3)
(function checkRarityConfig() {
  const f = require('path').join(__dirname, '..', 'content', 'rarity.config.json');
  let c;
  try { c = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { return err('content/rarity.config.json okunamadı: ' + e.message); }
  const int = (lo, hi) => v => Number.isInteger(v) && v >= lo && v <= hi;
  const num = (lo, hi) => v => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
  const pay = v => typeof v === 'number' && v > 0 && v < 1;
  const R = {
    uc: v => v === '' || (typeof v === 'string' && /^https:\/\/[^\s]+[^/\s]$/.test(v)),
    guncellemeSaati: int(1, 168), pencereGun: int(7, 365), minOyuncu: int(1, 100000), onAgirlik: int(0, 100000),
    basamakSiniri: int(1, 3),
    esikler: v => Array.isArray(v) && v.length === 3 && v.every(pay) && v[0] > v[1] && v[1] > v[2],
    onPay: v => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === '1,2,3,4' && Object.values(v).every(pay),
    olcekCevap: int(1, 1000), olcekTavan: num(1, 10), hamKayitGun: v => Number.isInteger(v) && v >= c.pencereGun && v <= 3650,
    eksikMinCihaz: int(1, 1000), otoSinir: int(0, 10000)
  };
  for (const k in R) if (!(k in c)) err(`rarity.config.json: "${k}" eksik`); else if (!R[k](c[k])) err(`rarity.config.json: "${k}" geçersiz -> ${JSON.stringify(c[k])}`);
  for (const k in c) if (!(k in R)) err(`rarity.config.json: bilinmeyen anahtar "${k}"`);
  // aydınlatma metni (docs/nadirlik-sistemi.md §13): yer tutucular doldurulmadan kayıt toplanmaz
  const A = require('./aydinlatma.js');
  let md = '';
  try { md = A.read(); } catch (e) { return err('content/aydinlatma.md okunamadı: ' + e.message); }
  const eksik = A.eksikler(md);
  if (eksik.length && c.uc) err(`content/aydinlatma.md doldurulmamış (${eksik.length} yer tutucu) ama "uc" dolu: önce metni tamamla (§13)`);
  else if (eksik.length) warn(`content/aydinlatma.md: ${eksik.length} [DOLDUR] yer tutucusu var ("uc" boş olduğu için kayıt gönderilmiyor)`);
})();
// anlık görüntü dosyası (docs/nadirlik-sistemi.md §8); yoksa sorun değil
(function checkRarity() {
  const f = require('path').join(__dirname, '..', 'content', 'rarity.json');
  if (!fs.existsSync(f)) return;
  let r;
  try { r = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { return err('content/rarity.json okunamadı: ' + e.message); }
  if (!r || r.v !== 1 || !Array.isArray(r.anliklar)) return err('content/rarity.json: { "v": 1, "anliklar": [...] } biçiminde olmalı');
  if (r.anliklar.length > 2) err('content/rarity.json: en çok 2 anlık görüntü');
  const tarih = /^\d{4}-\d{2}-\d{2}$/;
  const kimlikSet = new Set(data.packs.flatMap(pk => pk.sections.flatMap(sec => sec.prompts.map(p => p.kimlik))));
  r.anliklar.forEach((a, i) => {
    const yer = `content/rarity.json anliklar[${i}]`;
    if (!a || !tarih.test(a.yururluk) || typeof a.uretim !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(a.ayarOzeti) || !a.sorular || typeof a.sorular !== 'object') return err(yer + ': yururluk, uretim, ayarOzeti, sorular alanları hatalı');
    if (i > 0 && !(r.anliklar[i - 1].yururluk < a.yururluk)) err(yer + ': yururluk sırası artan ve tekil olmalı');
    for (const [k, q] of Object.entries(a.sorular)) {
      if (!kimlikSet.has(k)) err(`${yer}: bilinmeyen soru kimliği "${k}"`);
      if (!q || !Number.isInteger(q.n) || q.n < 0 || !q.cevap) { err(`${yer} ${k}: n ya da cevap hatalı`); continue; }
      for (const [an, c] of Object.entries(q.cevap)) if (!c || ![1, 2, 3, 4].includes(c.s) || typeof c.p !== 'number' || c.p < 0 || c.p > 1) err(`${yer} ${k}/${an}: s 1-4, p 0-1 olmalı`);
    }
  });
})();
console.log(`\n${nPrompts} soru, ${nAns} cevap, ${errors} hata, ${warns} uyarı`);
process.exit(errors ? 1 : 0);
