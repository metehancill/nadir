// Nadirlik: kilit söz dizimi ve sunucuya giden cevap listesi (node tests/nadirlik.js; npm run check içinde)
const assert = require('assert');
const M = require('../src/match.js'), C = require('../scripts/content.js');
const bp = M.buildPrompt({ q: 'x', a: ['1!:Galatasaray|gs', '2:Göztepe', '4:Ordu', '5:Yok', '1!!:Çift', 'a:Harf'] });
const t = bp.entries.map(e => [e.tier, e.kilit]);
assert.deepStrictEqual(t.slice(0, 3), [[1, true], [2, false], [4, false]], 'kilit ve seviye okunur');
assert(t.slice(3).every(([x]) => Number.isNaN(x)), 'geçersiz önek NaN olur (validate hata verir)');
assert.strictEqual(M.matchAnswer(bp, 'gs').entry.name, 'Galatasaray', 'kilit eşleşmeyi bozmaz');
const L = C.cevapListesi({ packs: [{ sections: [{ prompts: [{ kimlik: 'k1', a: ['1!:Galatasaray', '3:Göztepe'] }] }] }] }, M.nKey, M.buildPrompt);
assert.deepStrictEqual(L, { k1: { galatasaray: [1, 1], goztepe: [3, 0] } }, 'cevaplar.json biçimi');
const N = C.loadNadirlik();
assert.strictEqual(Object.keys(N.adlar).length, 5, 'beş seviye adı');
console.log('nadirlik: tamam');
