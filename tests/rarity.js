/* Nadirlik hesabı birim testleri (docs/nadirlik-sistemi.md §7, §8, §9, §10.4, §11, §12.2). */
const assert = require('assert/strict');
const R = require('../scripts/rarity.js');
const P = require('../src/rarity.js');
const M = require('../src/match.js');
const CFG = { uc: '', guncellemeSaati: 6, pencereGun: 90, minOyuncu: 100, onAgirlik: 200, basamakSiniri: 1, esikler: [0.10, 0.03, 0.005],
  onPay: { 1: 0.20, 2: 0.06, 3: 0.015, 4: 0.004 }, olcekCevap: 15, olcekTavan: 3, hamKayitGun: 90, eksikMinCihaz: 3, otoSinir: 20 };
const cfg = (o = {}) => JSON.stringify({ ...CFG, ...o });
// 15 cevaplı tek soru: ölçek 1 (eşikler değişmez)
const soru = (a, ek = {}) => ({ packs: [{ id: 'p', sections: [{ prompts: [{ kimlik: 's', q: 'Soru?', a, ...ek }] }] }] });
const dolgu = Array.from({ length: 11 }, (_, i) => '3:Dolgu ' + String.fromCharCode(97 + i));
const T = new Date('2027-01-15T21:10:00Z'); // İstanbul 2027-01-16 00:10
let n = 0; const test = (ad, f) => { f(); n++; console.log('ok', ad); };
const tek = (a, sayim, o = {}) => R.hesapla({ content: soru([...a, ...dolgu], o.ek), configMetni: cfg(o.cfg), sayim: { sorular: { s: sayim } }, onceki: o.onceki || null, simdi: o.simdi || T });
const S = (h, ad) => h.anlik.sorular.s.cevap[M.nKey(ad)];

test('7.1 pay = (c + k*p0) / (n + k)', () => {
  const h = tek(['2:Bir', '2:İki', '1:Üç', '4:Dört'], { n: 1000, cevap: { bir: 300 } });
  assert.equal(S(h, 'Bir').p, Math.round((300 + 200 * 0.06) / 1200 * 1e4) / 1e4);
});
test('7.1 n + k = 0 ise pay = p0', () => {
  const h = tek(['2:Bir', '1:İki', '3:Üç', '4:Dört'], {}, { cfg: { onAgirlik: 0 } });
  assert.equal(S(h, 'Bir').p, 0.06);
});
test('7.2 ham seviye ve 7.4 basamak sınırı', () => {
  // pay(Bir) = (900 + 12) / 1200 = 0.76 -> ham 1; önceki 2 -> 1
  // pay(Dört) = (900 + 0.8) / 1200 -> ham 1; önceki 4 -> basamak sınırıyla 3
  const h = tek(['2:Bir', '4:Dört', '1:Üç', '3:Beş'], { n: 1000, cevap: { bir: 900, dort: 900 } });
  assert.equal(S(h, 'Bir').s, 1); assert.equal(S(h, 'Dört').s, 3);
  // Üç: c=0 -> pay = 40/1200 = 0.0333 -> ham 2; önceki 1 -> 2
  assert.equal(S(h, 'Üç').s, 2);
  assert.equal(h.degisimler.length >= 3, true);
  const h2 = tek(['2:Bir', '4:Dört', '1:Üç', '3:Beş'], { n: 1000, cevap: { dort: 900 } }, { cfg: { basamakSiniri: 3 } });
  assert.equal(S(h2, 'Dört').s, 1);
});
test('7.3 az cevaplı soruda eşik ölçeği', () => {
  // 10 cevap: ölçek 1.5, seviye 1 eşiği 0.15. pay = (130 + 12)/1200 = 0.118 -> ham 2 (ölçeksiz 1 olurdu)
  const c = { packs: [{ id: 'p', sections: [{ prompts: [{ kimlik: 's', q: 'S', a: ['2:Bir', ...Array.from({ length: 9 }, (_, i) => '3:X' + i)] }] }] }] };
  const h = R.hesapla({ content: c, configMetni: cfg(), sayim: { sorular: { s: { n: 1000, cevap: { bir: 130 } } } }, onceki: null, simdi: T });
  assert.equal(h.anlik.sorular.s.cevap.bir.s, 2);
});
test('7.4 kural 1: "=" editör seviyesinde kalır, pay yine yazılır', () => {
  const h = tek(['4=:Bir', '1:İki', '2:Üç', '3:Dört'], { n: 1000, cevap: { bir: 900 } });
  assert.equal(S(h, 'Bir').s, 4); assert.ok(S(h, 'Bir').p > 0.7);
});
test('7.4 kural 2: "!" her zaman 1', () => {
  const h = tek(['1!:Bir', '2:İki', '3:Üç', '4:Dört'], { n: 1000, cevap: {} });
  assert.equal(S(h, 'Bir').s, 1);
});
test('7.4 kural 3: n < minOyuncu ise önceki seviye', () => {
  const h = tek(['2:Bir', '1:İki', '3:Üç', '4:Dört'], { n: 99, cevap: { bir: 99 } });
  assert.equal(S(h, 'Bir').s, 2); assert.equal(h.degisimler.length, 0);
  assert.deepEqual(h.azOyuncu.map(x => x.kimlik), ['s']);
  // önceki görüntü varsa önceki görüntüdeki seviye
  const onceki = { v: 1, anliklar: [{ yururluk: '2027-01-10', uretim: 'x', ayarOzeti: 'x', sorular: { s: { n: 5, cevap: { bir: { s: 3, p: 0.01 } } } } }] };
  assert.equal(S(tek(['2:Bir', '1:İki', '3:Üç', '4:Dört'], { n: 5 }, { onceki }), 'Bir').s, 3);
});
test('4.3 eskiAd sayımları yeni anahtara eklenir', () => {
  const h = tek(['2:Yeni Ad', '1:İki', '3:Üç', '4:Dört'], { n: 1000, cevap: { yeniad: 100, eskiad: 800 } }, { ek: { eskiAd: { eskiad: 'yeniad' } } });
  assert.equal(S(h, 'Yeni Ad').s, 1);
});
test('7.5 bilinmeyen soru kimlikleri listelenir', () => {
  const h = R.hesapla({ content: soru(['1:A', ...dolgu]), configMetni: cfg(), sayim: { sorular: { s: { n: 1 }, eski: { n: 3 } } }, onceki: null, simdi: T });
  assert.deepEqual(h.bilinmeyen, ['eski']);
});
test('8 yururluk = İstanbul tarihinin ertesi günü; ekleme kuralı; en çok 2', () => {
  const h = tek(['1:A'], { n: 0 });
  assert.equal(h.anlik.yururluk, '2027-01-17'); // 21:10Z = İstanbul 16'sı 00:10
  const a = y => ({ yururluk: y, sorular: {} });
  assert.deepEqual(R.ekle({ v: 1, anliklar: [a('2027-01-16')] }, a('2027-01-16')).anliklar.length, 1);
  assert.deepEqual(R.ekle({ v: 1, anliklar: [a('2027-01-15'), a('2027-01-16')] }, a('2027-01-17')).anliklar.map(x => x.yururluk), ['2027-01-16', '2027-01-17']);
  assert.deepEqual(R.ekle(null, a('2027-01-16')).anliklar.length, 1);
});
test('10.4 karar', () => {
  const c = cfg(); const anlik = { ayarOzeti: R.ozet(c) };
  const d1 = [{ eski: 2, yeni: 1 }];
  assert.equal(R.karar({ degisimler: d1, configMetni: c, mainConfigMetni: c, anlik, dosyalar: ['content/rarity.json'] }).oto, true);
  assert.equal(R.karar({ degisimler: d1, configMetni: cfg({ otoSinir: 0 }), mainConfigMetni: c, anlik, dosyalar: ['content/rarity.json'] }).oto, false);
  assert.equal(R.karar({ degisimler: Array(21).fill(d1[0]), configMetni: c, mainConfigMetni: c, anlik, dosyalar: ['content/rarity.json'] }).oto, false);
  assert.equal(R.karar({ degisimler: [{ eski: 4, yeni: 2 }], configMetni: c, mainConfigMetni: c, anlik, dosyalar: ['content/rarity.json'] }).oto, false);
  assert.equal(R.karar({ degisimler: d1, configMetni: c, mainConfigMetni: cfg({ minOyuncu: 5 }), anlik, dosyalar: ['content/rarity.json'] }).oto, false);
  assert.equal(R.karar({ degisimler: d1, configMetni: c, mainConfigMetni: c, anlik, dosyalar: ['content/rarity.json', 'x'] }).etiket, 'editor-onayi');
});
test('11 eksik cevap raporu: durum, sıralama, küfür', () => {
  const sayim = { sorular: { s: { n: 10, eslesmeyen: { medcezir: 9, gulpare: 2, yenidizi: 5, az: 1, sikerimbunu: 9 }, eslesmeyenCihaz: { medcezir: 8, gulpare: 2, yenidizi: 4, az: 1, sikerimbunu: 9 } } } };
  const wikidata = { s: new Set(['medcezir', 'gulpare']) };
  const r = R.rapor({ content: soru(['1:A', ...dolgu]), sayim, configMetni: cfg(), wikidata, kufur: R.kufurListesi('# yorum\nsikerim\naq') });
  assert.deepEqual(r.map(x => x.anahtar + ':' + x.durum), ['medcezir:öneri', 'yenidizi:elle bak', 'gulpare:bekliyor']);
  const r2 = R.rapor({ content: soru(['1:A', ...dolgu]), sayim, configMetni: cfg(), wikidata: {}, kufur: [] });
  assert.equal(r2.find(x => x.anahtar === 'medcezir').wikidata, '-');
  assert.equal(R.kufurMu('aqil', ['aq']), false); assert.equal(R.kufurMu('aq', ['aq']), true);
});
test('9 sayfa: anlık seçimi ve etkin seviye', () => {
  const R2 = { anliklar: [{ yururluk: '2027-01-16', sorular: { s: { n: 500, cevap: { bir: { s: 4, p: 0.003 } } } } }, { yururluk: '2027-01-17', sorular: { s: { n: 600, cevap: { bir: { s: 3, p: 0.012 } } } } }] };
  assert.equal(P.anlikSec(R2, '2027-01-16').yururluk, '2027-01-16'); // Günlük Patika: yururluk <= bugün
  assert.equal(P.anlikSec(R2, '2027-01-17').yururluk, '2027-01-17');
  assert.equal(P.anlikSec(R2, '2027-01-15'), null);
  assert.equal(P.anlikSec(R2, null).yururluk, '2027-01-17'); // diğer modlar: en yeni
  assert.equal(P.anlikSec({ anliklar: [] }, null), null);
  const e = { name: 'Bir', tier: 2, flag: '' };
  assert.equal(P.etkinSeviye(R2.anliklar[0], 's', e), 4);
  assert.equal(P.etkinSeviye(null, 's', e), 2);
  assert.equal(P.etkinSeviye(R2.anliklar[0], 's', { ...e, flag: '=' }), 2);
  assert.equal(P.etkinSeviye(R2.anliklar[0], 's', { ...e, flag: '!' }), 1);
  assert.equal(P.etkinSeviye(R2.anliklar[0], 's', { name: 'Yok', tier: 3, flag: '' }), 3);
});
test('12.2 oran metni ve Türkçe ek', () => {
  const a = { sorular: { s: { n: 500, cevap: { bir: { s: 4, p: 0.003 }, iki: { s: 1, p: 0.2783 }, uc: { s: 2, p: 0.04 } } } } };
  assert.equal(P.oranMetni(a, 's', { name: 'Bir' }, 100), "oyuncuların %1'inden azı bunu yazdı");
  assert.equal(P.oranMetni(a, 's', { name: 'İki' }, 100), "oyuncuların %28'i bunu yazdı");
  assert.equal(P.oranMetni(a, 's', { name: 'Üç' }, 100), "oyuncuların %4'ü bunu yazdı");
  assert.equal(P.oranMetni(a, 's', { name: 'Bir' }, 501), '');
  const ek = [[1, "'i"], [2, "'si"], [3, "'ü"], [4, "'ü"], [5, "'i"], [6, "'sı"], [7, "'si"], [8, "'i"], [9, "'u"], [10, "'u"], [20, "'si"], [30, "'u"], [40, "'ı"], [50, "'si"], [60, "'ı"], [70, "'i"], [80, "'i"], [90, "'ı"], [100, "'ü"], [26, "'sı"]];
  for (const [x, s] of ek) assert.equal(P.yuzdeEk(x), '%' + x + s);
});
console.log(`nadirlik: ${n} test geçti`);
