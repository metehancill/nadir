// Konsept sayfasını yazı tipleri gömülü tek dosya olarak derler.
// Kullanım: node docs/konsept/build.js [hepsi|safari|tilki|tilki-site] [çıktı yolu]
// Varsayılan çıktı: tmp/tema-konsepti.html, tmp/tema-safari.html, tmp/tema-tilki.html
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const R = { latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF' };

const THEMES = {
  hepsi: { file: 'tema-konsepti.html', h1: 'AYNI MOTOR, İKİ YENİ KOSTÜM', title: 'Nadir · Tema konsepti: SAFARİ ve TİLKİ', search: null },
  safari: { file: 'tema-safari.html', h1: 'SAFARİ: NADİR İÇİN TEMA KONSEPTİ', title: 'Nadir · Tema konsepti: SAFARİ',
    search: 'Türkçe 8-bit günlük sözcük oyunu Nadir için SAFARİ tema konsepti: gün batımında savanda ilerleyen cip, nadir cevaplarla görülen nadir hayvanlar. Ana sayfa, cevap sonrası ve sonuç ekranını gösteren telefon çerçeveli piksel ekranlar, rota haritası, hayvan albümü, seviye ve rütbe tabloları. Retro oyun arayüzü taslağı.' },
  tilki: { file: 'tema-tilki.html', h1: 'TİLKİ: NADİR İÇİN TEMA KONSEPTİ', title: 'Nadir · Tema konsepti: TİLKİ',
    search: 'Türkçe 8-bit günlük sözcük oyunu Nadir için TİLKİ tema konsepti: gece ormanında patikada yürüyen tilki, ateşböcekleri, nadir cevaplarla gizli kestirmeler. Ana sayfa, cevap sonrası ve sonuç ekranını gösteren telefon çerçeveli piksel ekranlar, patika haritası, seviye ve rütbe tabloları. Retro oyun arayüzü taslağı.' },
  'tilki-site': { src: 'tilki-site.html', file: 'tilki-site.html' }
};

const which = process.argv[2] || 'hepsi';
const th = THEMES[which];
if (!th) { console.error('tema: hepsi | safari | tilki | tilki-site'); process.exit(1); }

let css = '';
for (const [fam, pkg] of [['Press Start 2P', 'press-start-2p'], ['VT323', 'vt323']])
  for (const sub of ['latin', 'latin-ext']) {
    const b = fs.readFileSync(path.join(root, `node_modules/@fontsource/${pkg}/files/${pkg}-${sub}-400-normal.woff2`)).toString('base64');
    css += `@font-face{font-family:'${fam}';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${b}) format('woff2');unicode-range:${R[sub]}}\n`;
  }

let t = fs.readFileSync(path.join(__dirname, th.src || 'tema-konsepti.html'), 'utf8').replace('/*@@FONTS@@*/', () => css);
if (!th.src) t = t.replace('@@H1@@', th.h1).replace(/<title>[^<]*<\/title>/, `<title>${th.title}</title>`);
if (th.search) {
  t = t.replace('<html lang="tr">', `<html lang="tr" data-only="${which}">`)
    .replace(/<meta name="claude:search" content="[^"]*">/, `<meta name="claude:search" content="${th.search}">`);
}
const out = process.argv[3] || path.join(root, 'tmp', th.file);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, t);
console.log(path.relative(root, out), (t.length / 1024).toFixed(0) + ' KB');
