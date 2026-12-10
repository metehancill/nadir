/*
 * Wikidata kaynağı (docs/nadirlik-sistemi.md §11.1).
 * "kaynak": { "wikidata": "<ad>" } alanı olan her soru için scripts/wikidata/<ad>.rq sorgusunu çalıştırır
 * ve ?tr / ?al etiketlerinin nKey kümesini döndürür. Sonuçlar tmp/wikidata/<ad>.json içinde 24 saat önbelleklenir.
 * Kullanım (elle deneme): node scripts/wikidata.js [<ad>]  -> kaç öğe ve anahtar bulunduğunu yazar.
 * Ağ: query.wikidata.org (curl; ortamın HTTPS proxy ayarını kendiliğinden kullanır).
 */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { nKey } = require('../src/match.js');
const root = path.join(__dirname, '..');
const DIR = path.join(__dirname, 'wikidata'), CACHE = path.join(root, 'tmp', 'wikidata');
const UA = 'tilki-nadirlik/1 (https://github.com/metehancill/nadir)';

function sorguDosyasi(ad) { return path.join(DIR, ad + '.rq'); }

/* SPARQL JSON sonucundan nKey kümesi */
function anahtarlar(json) {
  const set = new Set();
  for (const b of json.results.bindings) for (const v of ['tr', 'al']) if (b[v]) { const k = nKey(b[v].value); if (k) set.add(k); }
  return set;
}

function getir(ad, { tazeSaat = 24 } = {}) {
  const onbellek = path.join(CACHE, ad + '.json');
  try {
    if (Date.now() - fs.statSync(onbellek).mtimeMs < tazeSaat * 3600e3) return anahtarlar(JSON.parse(fs.readFileSync(onbellek, 'utf8')));
  } catch (e) {}
  const q = fs.readFileSync(sorguDosyasi(ad), 'utf8');
  const out = execFileSync('curl', ['-sS', '--fail', '--max-time', '180', '-H', 'User-Agent: ' + UA, '-H', 'Accept: application/sparql-results+json',
    '--data-urlencode', 'query=' + q, 'https://query.wikidata.org/sparql'], { maxBuffer: 1 << 28 }).toString();
  const json = JSON.parse(out);
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(onbellek, out);
  return anahtarlar(json);
}

/* İçerikteki kaynaklı sorular için { kimlik: Set(nKey) }. Bir sorgu başarısız olursa o soru atlanır ve hata listesine yazılır. */
function kaynaklar(content) {
  const sonuc = {}, hatalar = [];
  for (const pk of content.packs) for (const sec of pk.sections) for (const p of sec.prompts) {
    if (!p.kaynak || !p.kaynak.wikidata) continue;
    try { sonuc[p.kimlik] = getir(p.kaynak.wikidata); }
    catch (e) { hatalar.push(`${p.kimlik}: ${String(e.message).split('\n')[0]}`); }
  }
  return { sonuc, hatalar };
}

module.exports = { getir, kaynaklar, anahtarlar, sorguDosyasi, DIR };

if (require.main === module) {
  const ad = process.argv[2];
  const adlar = ad ? [ad] : fs.readdirSync(DIR).filter(f => f.endsWith('.rq')).map(f => f.slice(0, -3));
  for (const a of adlar) console.log(a + ': ' + getir(a, { tazeSaat: 0 }).size + ' anahtar');
}
