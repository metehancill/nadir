/* exact bayrağı: kelime sorusunda bulanık eşleşme kapalı, normal soruda açık. */
const assert = require('assert');
const M = require('../src/match.js');
const a = ['1:Açıklık', '1:Başlık', '2:Sağlık', '2:Kalabalık', '3:Hastalık', '3:Karanlık', '3:Uzaklık', '4:Ayrıcalık'];
const normal = M.buildPrompt({ q: 'x', a }), exact = M.buildPrompt({ q: 'x', exact: true, a });
assert.ok(M.matchAnswer(normal, 'karanlik'), 'tam yazım (aksansız) eşleşir');
assert.ok(M.matchAnswer(exact, 'KARANLIK'), 'exact: tam yazım (aksansız, büyük harf) eşleşir');
assert.ok(M.matchAnswer(normal, 'karanlk') && M.matchAnswer(normal, 'karanlk').fuzzy, 'normal soruda yazım hatası bulanık eşleşir');
assert.strictEqual(M.matchAnswer(exact, 'karanlk'), null, 'exact soruda yazım hatası eşleşmez');
console.log('match: tamam');

/* sozluk: TDK listesindeki her kelime geçerli cevap (elle listede olmayanlar SOZLUK_SEVIYE'den sayılır) */
const C = require('../scripts/content.js');
const S = C.loadContent().sozluk;
assert.ok(S.lik.length > 2000 && S.siz.length > 500, 'content/sozluk listeleri dolu');
const lik = M.buildPrompt({ q: 'x', exact: true, sozluk: 'lik', a: ['1:Balık'] }, S);
const r1 = M.matchAnswer(lik, 'Abacılık');
assert.ok(r1 && r1.entry.name === 'Abacılık' && r1.entry.tier === 3 && !r1.fuzzy, 'sözlükteki kelime kabul edilir (seviye 3)');
assert.ok(M.matchAnswer(lik, 'abacilik'), 'Türkçe karakter yazılmasa da eşleşir');
assert.strictEqual(M.matchAnswer(lik, 'BALIK').entry.tier, 1, 'elle yazılmış cevap kendi seviyesini korur');
assert.strictEqual(M.matchAnswer(lik, 'abacilk'), null, 'yazım hatası sözlük sorusunda eşleşmez');
assert.strictEqual(M.matchAnswer(lik, 'zzzlık'), null, 'sözlükte olmayan kelime eşleşmez');
assert.strictEqual(M.matchAnswer(lik, 'güzellik'), null, 'sonu "lik" olan kelime "lık" sorusunda geçmez');
const noDict = M.buildPrompt({ q: 'x', exact: true, a: ['1:Balık'] });
assert.strictEqual(M.matchAnswer(noDict, 'Abacılık'), null, 'sozluk alanı yoksa sözlük kullanılmaz');
console.log('sözlük: tamam (' + S.lik.length + ' + ' + S.siz.length + ' kelime)');

/* yer değiştirmiş harfler tek hata sayılır: "piramti" -> "piramit" */
const harika = M.buildPrompt({ q: 'x', a: ['1:Keops Piramidi|piramit', '2:Taj Mahal', '3:Petra', '3:Çin Seddi'] });
const rp = M.matchAnswer(harika, 'piramti');
assert.ok(rp && rp.fuzzy && rp.entry.name === 'Keops Piramidi', 'yer değiştirme (piramti) düzeltilir');
assert.ok(M.matchAnswer(harika, 'tac mahal') && M.matchAnswer(harika, 'taj mhal').fuzzy, 'eksik harf düzeltilir');
assert.strictEqual(M.matchAnswer(harika, 'piramiiit'), null, 'iki hata fazla (kısa anahtarlarda toleransı aşar)');
console.log('yazım düzeltme: tamam');

/* 5 harfli kelimede de 1 hata affedilir: "noıhut" -> "Nohut" (ı/i fark etmez, fazladan harf tek hata) */
const bakla = M.buildPrompt({ q: 'x', a: ['1:Nohut', '1:Mercimek', '1:Fasulye', '2:Bakla', '2:Bezelye'] });
['noıhut', 'nohıt', 'nohutt', 'noihut'].forEach(function (t) {
  const r = M.matchAnswer(bakla, t);
  assert.ok(r && r.fuzzy && r.entry.name === 'Nohut', t + ' -> Nohut');
});
assert.strictEqual(M.matchAnswer(bakla, 'bkla'), null, '4 harfli kelimede yazım hatası affedilmez');
console.log('5 harf toleransı: tamam');

/* içerme: "tükenmez kalem" -> "Basmalı tükenmez kalem"; belirsizse ya da kısaysa eşleşmez */
const yayli = M.buildPrompt({ q: 'x', a: ['1:Basmalı tükenmez kalem|basmalı kalem', '2:Versatil kalem|mekanik kurşun kalem', '2:Yaylı yatak', '2:Fare kapanı', '2:Çamaşır mandalı'] });
const rc = M.matchAnswer(yayli, 'tükenmez kalem');
assert.ok(rc && rc.fuzzy && rc.entry.name === 'Basmalı tükenmez kalem', 'cevabın bir parçası yazılırsa kabul (tükenmez kalem)');
const rr = M.matchAnswer(yayli, 'büyük fare kapanı');
assert.ok(rr && rr.entry.name === 'Fare kapanı', 'cevabı içeren giriş kabul (büyük fare kapanı)');
assert.strictEqual(M.matchAnswer(yayli, 'kalem'), null, 'iki cevaba uyan parça eşleşmez (kalem)');
assert.strictEqual(M.matchAnswer(yayli, 'yay'), null, 'kısa girişte içerme kapalı');
assert.strictEqual(M.matchAnswer(yayli, 'kapan'), null, 'kelime bütün olmalı (kapan != kapanı)');
assert.strictEqual(M.matchAnswer(M.buildPrompt({ q: 'x', exact: true, a: ['1:Basmalı tükenmez kalem'] }), 'tükenmez kalem'), null, 'exact soruda içerme kapalı');
console.log('içerme: tamam');
const gen = M.buildPrompt({ q: 'x', a: ['1:Yumurtalı Ekmek', '1:Sahanda', '2:Haşlama'] });
assert.strictEqual(M.matchAnswer(gen, 'ekmek'), null, 'tek genel kelime (ekmek) cevabı kabul ettirmez');
assert.ok(M.matchAnswer(gen, 'yumurtalı ekmek tarifi'), 'cevabı içeren giriş kabul');
console.log('içerme (tek kelime kapalı): tamam');
