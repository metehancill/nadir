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
