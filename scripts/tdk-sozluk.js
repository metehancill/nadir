/*
 * TDK Güncel Türkçe Sözlük madde listesinden "-lık" ve "-sız" ile biten kelimeleri süzer:
 *   content/sozluk/lik.txt, content/sozluk/siz.txt (satır başına bir kelime).
 * Yalnızca madde başları alınır (anlam/örnek yok). Kullanım:
 *   node scripts/tdk-sozluk.js              # https://sozluk.gov.tr/data/autocomplete.json adresini bir kez okur
 *   node scripts/tdk-sozluk.js dosya.json   # daha önce indirilmiş dosyadan (ağ isteği yok)
 * Not: sunucu "python" gibi betik istemci adlarını geri çevirebilir; adres ve davranış değişirse bu betik güncellenir.
 */
const fs = require('fs'), path = require('path');
const URL_ = 'https://sozluk.gov.tr/data/autocomplete.json';
const lc = s => s.toLocaleLowerCase('tr-TR');
async function oku(dosya) {
  if (dosya) return JSON.parse(fs.readFileSync(dosya, 'utf8'));
  const r = await fetch(URL_, { headers: { 'User-Agent': 'tilki-kelime-kontrolu' } });
  if (!r.ok) throw new Error('TDK adresi ' + r.status + ' döndü');
  return r.json();
}
(async () => {
  const j = await oku(process.argv[2]);
  if (!Array.isArray(j) || !j.length || typeof j[0].madde !== 'string') throw new Error('Beklenmeyen biçim: [{madde: ...}] bekleniyordu');
  // tek sözcük, yalnızca küçük harf (özel adları ve deyimleri dışarıda bırakır)
  const kelimeler = [...new Set(j.map(x => x.madde).filter(s => s && /^\p{L}+$/u.test(s) && s === lc(s)))];
  const cikti = path.join(__dirname, '..', 'content', 'sozluk');
  fs.mkdirSync(cikti, { recursive: true });
  for (const [ad, son] of [['lik', 'lık'], ['siz', 'sız']]) {
    const l = kelimeler.filter(w => w.length > son.length && w.endsWith(son)).sort((a, b) => a.localeCompare(b, 'tr'));
    fs.writeFileSync(path.join(cikti, ad + '.txt'), l.join('\n') + '\n');
    console.log(`${ad}.txt: ${l.length} kelime`);
  }
})().catch(e => { console.error('HATA', e.message); process.exit(1); });
