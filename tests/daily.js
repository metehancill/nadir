/*
 * Günlük soru seçimi regresyon testi.
 * dist/index.html içindeki gerçek kodu (veri + pickSeven) Node'da çalıştırır ve
 * tests/fixtures/daily.json içindeki kayıtlı günlük soru kimlikleriyle karşılaştırır.
 *
 *   node tests/daily.js            # karşılaştır (fark varsa çıkış kodu 1)
 *   node tests/daily.js --write    # fixture'ı yeniden yaz (yalnızca günlük seçimi BİLEREK kaydırıyorsan)
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const fixture = path.join(__dirname, 'fixtures/daily.json');

function between(s, a, b) {
  const i = s.indexOf(a), j = s.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error('dist/index.html içinde bulunamadı: ' + a + ' ... ' + b);
  return s.slice(i, j);
}
const dataJson = between(html, '<script type="application/json" id="data">', '</script>').replace(/^[^>]*>/, '');
const matchSrc = between(html, 'function nFold(', '</script>');
const setupSrc = between(html, 'var DATA = ', 'var PTS = ');
const pickSrc = between(html, 'function xmur(', 'function untilMidnight(');

const ctx = { document: { getElementById: () => ({ textContent: dataJson }) } };
vm.createContext(ctx);
vm.runInContext(matchSrc + '\n' + setupSrc + '\n' + pickSrc + '\nthis.dailyPrompts = dailyPrompts;', ctx);

function dates(from, to) {
  const out = [];
  for (let d = new Date(from + 'T00:00:00Z'); d <= new Date(to + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10));
  return out;
}
const days = dates('2026-11-01', '2027-12-31');
const actual = {};
days.forEach(ds => { actual[ds] = ctx.dailyPrompts(ds).map(p => p.id); });

if (process.argv.includes('--write')) {
  fs.mkdirSync(path.dirname(fixture), { recursive: true });
  fs.writeFileSync(fixture, JSON.stringify(actual, null, 1) + '\n');
  console.log('yazıldı:', path.relative(root, fixture), days.length, 'gün');
  process.exit(0);
}
const expected = JSON.parse(fs.readFileSync(fixture, 'utf8'));
let bad = 0;
Object.keys(expected).forEach(ds => {
  const a = (actual[ds] || []).join(','), e = expected[ds].join(',');
  if (a !== e) { bad++; if (bad <= 5) console.log('FARK', ds, '\n  beklenen:', e, '\n  çıkan   :', a); }
});
console.log(`günlük seçim: ${Object.keys(expected).length} gün, ${bad} fark`);

/* "gunluk": false paketler (temalar) havuza girmez: 4 sahte tema eklenince de günler aynı kalmalı (CAP de değişmemeli) */
const withThemes = JSON.parse(dataJson);
const base = withThemes.packs[0];
for (let i = 0; i < 4; i++) withThemes.packs.push(Object.assign(JSON.parse(JSON.stringify(base)), { id: 'tema-test-' + i, gunluk: false }));
const tctx = { document: { getElementById: () => ({ textContent: JSON.stringify(withThemes) }) } };
vm.createContext(tctx);
vm.runInContext(matchSrc + '\n' + setupSrc + '\n' + pickSrc + '\nthis.dailyPrompts = dailyPrompts;', tctx);
const tbad = days.filter(ds => tctx.dailyPrompts(ds).map(p => p.id).join(',') !== actual[ds].join(',')).length;
console.log(`gunluk:false tema paketleriyle: ${tbad} fark`);
if (tbad) bad++;
if (bad) console.log('Günlük sorular kaydı. Bilerek yaptıysan: node tests/daily.js --write ve PR açıklamasına yaz.');
process.exit(bad ? 1 : 0);
