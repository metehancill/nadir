/*
 * Nadirlik hesaplayıcısı (docs/nadirlik-sistemi.md §7, §8, §10, §11).
 * Saf fonksiyonlar (hesapla, ekle, karar, rapor) ağa erişmez; tests/rarity.js bunları sınar.
 *
 * Komutlar:
 *   node scripts/rarity.js denetle [--elle] [--ek <bot dalındaki rarity.json>]
 *       Turun çalışıp çalışmayacağını yazar (calis=true|false). GITHUB_OUTPUT varsa oraya da yazar.
 *   node scripts/rarity.js hesapla --sayim <dosya> [--simdi <ISO>] [--wikidata-yok]
 *       content/rarity.json'ı günceller; tmp/nadirlik/{pr.md, rapor.md, karar.json} yazar.
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const M = require('../src/match.js');
const root = path.join(__dirname, '..');
const CONFIG = path.join(root, 'content', 'rarity.config.json');
const RARITY = path.join(root, 'content', 'rarity.json');
const KUFUR = path.join(__dirname, 'kufur.txt');
const OUT = path.join(root, 'tmp', 'nadirlik');

function istTarih(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
function gunEkle(ds, n) { const p = ds.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
const ozet = metin => 'sha256:' + crypto.createHash('sha256').update(metin, 'utf8').digest('hex');
const yuvarla = x => Math.round(x * 10000) / 10000;

/* İçerikteki sorular: { kimlik, q, eskiAd, cevaplar: [{ ad, anahtar, seviye, isaret }] } */
function sorular(content) {
  const out = [];
  for (const pk of content.packs) for (const sec of pk.sections) for (const p of sec.prompts) {
    const bp = M.buildPrompt(p);
    out.push({ kimlik: p.kimlik, q: p.q, eskiAd: p.eskiAd || {}, cevaplar: bp.entries.map(e => ({ ad: e.name, anahtar: M.nKey(e.name), seviye: e.tier, isaret: e.flag })) });
  }
  return out;
}

/* Bir hesaplama turu (§7). onceki: rarity.json nesnesi ya da null. */
function hesapla({ content, configMetni, sayim, onceki, simdi }) {
  const c = JSON.parse(configMetni);
  const son = onceki && onceki.anliklar && onceki.anliklar.length ? onceki.anliklar[onceki.anliklar.length - 1] : null;
  const k = c.onAgirlik;
  const anlik = { yururluk: gunEkle(istTarih(simdi), 1), uretim: simdi.toISOString().replace(/\.\d{3}Z$/, 'Z'), ayarOzeti: ozet(configMetni), sorular: {} };
  const degisimler = [], azOyuncu = [], bilinen = new Set();
  for (const s of sorular(content)) {
    bilinen.add(s.kimlik);
    const sy = (sayim.sorular || {})[s.kimlik] || {};
    const n = sy.n || 0, cevapSay = sy.cevap || {};
    const m = s.cevaplar.length;
    const olcek = Math.min(c.olcekTavan, Math.max(1, c.olcekCevap / m));
    const [e1, e2, e3] = c.esikler.map(x => Math.min(1, x * olcek));
    if (n < c.minOyuncu) azOyuncu.push({ kimlik: s.kimlik, q: s.q, n });
    const q = anlik.sorular[s.kimlik] = { n, cevap: {} };
    for (const a of s.cevaplar) {
      let say = cevapSay[a.anahtar] || 0;
      for (const [eski, yeni] of Object.entries(s.eskiAd)) if (yeni === a.anahtar) say += cevapSay[eski] || 0;
      const p0 = c.onPay[String(a.seviye)];
      const pay = n + k === 0 ? p0 : (say + k * p0) / (n + k);
      const ham = pay >= e1 ? 1 : pay >= e2 ? 2 : pay >= e3 ? 3 : 4;
      const oncekiC = son && son.sorular[s.kimlik] && son.sorular[s.kimlik].cevap[a.anahtar];
      const ons = oncekiC ? oncekiC.s : a.seviye;
      let sonuc;
      if (a.isaret === '=') sonuc = a.seviye;
      else if (a.isaret === '!') sonuc = 1;
      else if (n < c.minOyuncu) sonuc = ons;
      else sonuc = ons + Math.max(-c.basamakSiniri, Math.min(c.basamakSiniri, ham - ons));
      q.cevap[a.anahtar] = { s: sonuc, p: yuvarla(pay) };
      if (sonuc !== ons) degisimler.push({ kimlik: s.kimlik, q: s.q, ad: a.ad, eski: ons, yeni: sonuc, n, c: say, pay: yuvarla(pay) });
    }
  }
  const bilinmeyen = Object.keys(sayim.sorular || {}).filter(x => !bilinen.has(x)).sort();
  return { anlik, dosya: ekle(onceki, anlik), degisimler, azOyuncu, bilinmeyen };
}

/* §8 ekleme kuralı: aynı yururluk ise son öğeyi değiştir, değilse ekle; en çok 2 öğe. */
function ekle(onceki, anlik) {
  const a = (onceki && onceki.anliklar ? onceki.anliklar : []).slice();
  if (a.length && a[a.length - 1].yururluk === anlik.yururluk) a[a.length - 1] = anlik; else a.push(anlik);
  return { v: 1, anliklar: a.slice(-2) };
}

/* §10.4: kendiliğinden birleştirme kararı */
function karar({ degisimler, configMetni, mainConfigMetni, anlik, dosyalar }) {
  const c = JSON.parse(configMetni), neden = [];
  if (!(dosyalar.length === 1 && dosyalar[0] === 'content/rarity.json')) neden.push('content/rarity.json dışında dosya değişti: ' + dosyalar.join(', '));
  if (degisimler.some(d => Math.abs(d.yeni - d.eski) > 1)) neden.push('1 basamaktan büyük değişiklik var');
  if (c.otoSinir === 0) neden.push('otoSinir 0 (kendiliğinden birleştirme kapalı)');
  else if (degisimler.length > c.otoSinir) neden.push(`değişen cevap ${degisimler.length} > otoSinir ${c.otoSinir}`);
  if (anlik.ayarOzeti !== ozet(mainConfigMetni)) neden.push('ayarOzeti main\'deki rarity.config.json ile aynı değil');
  return { oto: neden.length === 0, etiket: neden.length ? 'editor-onayi' : 'oto-birlesme', neden, degisen: degisimler.length };
}

function kufurListesi(metin) {
  return metin.split(/\r?\n/).map(x => x.trim()).filter(x => x && !x.startsWith('#'));
}
/* Tam eşleşme; 5 ve daha uzun girdiler anahtarın içinde geçerse de sayılır. */
function kufurMu(anahtar, liste) { return liste.some(k => anahtar === k || (k.length >= 5 && anahtar.includes(k))); }

/* §11 eksik cevap raporu satırları */
function rapor({ content, sayim, configMetni, wikidata, kufur }) {
  const c = JSON.parse(configMetni), satirlar = [];
  const SIRA = { 'öneri': 0, 'elle bak': 1, 'bekliyor': 2 };
  for (const s of sorular(content)) {
    const sy = (sayim.sorular || {})[s.kimlik];
    if (!sy || !sy.eslesmeyenCihaz) continue;
    const wd = wikidata[s.kimlik];
    for (const [anahtar, cihaz] of Object.entries(sy.eslesmeyenCihaz)) {
      if (kufurMu(anahtar, kufur)) continue;
      const w = wd ? (wd.has(anahtar) ? 'var' : 'yok') : '-';
      const durum = w === 'var' ? (cihaz >= c.eksikMinCihaz ? 'öneri' : 'bekliyor') : (cihaz >= c.eksikMinCihaz ? 'elle bak' : null);
      if (durum) satirlar.push({ kimlik: s.kimlik, q: s.q, anahtar, cihaz, kayit: (sy.eslesmeyen || {})[anahtar] || cihaz, wikidata: w, durum });
    }
  }
  satirlar.sort((a, b) => SIRA[a.durum] - SIRA[b.durum] || b.cihaz - a.cihaz || a.anahtar.localeCompare(b.anahtar));
  return satirlar.slice(0, 200);
}

const md = s => String(s).replace(/\|/g, '\\|');
function prMetni({ anlik, degisimler, azOyuncu, bilinmeyen, karar: k, raporAdresi }) {
  const L = [];
  const toplam = Object.values(anlik.sorular).reduce((t, q) => t + q.n, 0);
  L.push('## Nadirlik güncellemesi', '',
    `- Yürürlük (Günlük Patika): **${anlik.yururluk}** · üretim: ${anlik.uretim}`,
    `- Soru başına oyuncu toplamı (n): ${toplam}`,
    `- Seviyesi değişen cevap: **${degisimler.length}**`,
    `- Karar: \`${k.etiket}\`` + (k.neden.length ? ' (' + k.neden.join('; ') + ')' : ' (tüm koşullar sağlandı, §10.4)'), '');
  L.push('### Seviye değişiklikleri', '');
  if (degisimler.length) {
    L.push('| Soru | Cevap | Eski | Yeni | n | c | pay |', '|---|---|---|---|---|---|---|');
    for (const d of degisimler) L.push(`| ${md(d.kimlik)} | ${md(d.ad)} | ${d.eski} | ${d.yeni} | ${d.n} | ${d.c} | ${d.pay} |`);
  } else L.push('Değişiklik yok.');
  L.push('', `### minOyuncu altında kalan sorular (${azOyuncu.length})`, '', azOyuncu.length ? azOyuncu.map(a => `\`${a.kimlik}\` (n=${a.n})`).join(', ') : 'Yok.');
  L.push('', '### Bilinmeyen soru kimlikleri', '', bilinmeyen.length ? bilinmeyen.map(x => '`' + x + '`').join(', ') : 'Yok.');
  L.push('', '### Eksik cevap raporu', '', raporAdresi ? raporAdresi : '`nadirlik-raporu` etiketli issue.', '', '---', '_Bu PR `.github/workflows/rarity.yml` tarafından üretildi (docs/nadirlik-sistemi.md §10)._');
  return L.join('\n') + '\n';
}
function raporMetni({ satirlar, uretim, wikidataHatalari }) {
  const L = ['## Eksik cevap raporu', '', `Son güncelleme: ${uretim}. Kaynak: oyuncuların yazdığı ama listede olmayan cevaplar (tüm modlar). Durum kuralları: docs/nadirlik-sistemi.md §11.`, '',
    'Hiçbir satır içeriğe kendiliğinden eklenmez. Eklemek için ilgili paket dosyasını ayrı PR ile değiştir.', ''];
  if (wikidataHatalari.length) L.push('Wikidata sorgusu başarısız: ' + wikidataHatalari.join('; '), '');
  if (!satirlar.length) L.push('Rapora giren satır yok.');
  else {
    L.push('| Durum | Soru | Yazılan (nKey) | Cihaz | Kayıt | Wikidata |', '|---|---|---|---|---|---|');
    for (const r of satirlar) L.push(`| ${r.durum} | \`${md(r.kimlik)}\` ${md(r.q)} | ${md(r.anahtar)} | ${r.cihaz} | ${r.kayit} | ${r.wikidata} |`);
  }
  return L.join('\n') + '\n';
}

function oku(f, varsayilan) { try { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); } catch (e) { return varsayilan; } }
function arg(ad) { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : undefined; }

/* ek: açık bot PR'ındaki rarity.json (henüz birleşmemiş son tur); en yeni üretim zamanı esas alınır */
function denetle(elle, simdi, ek) {
  const c = JSON.parse(oku(CONFIG));
  if (!c.uc) return { calis: false, sebep: 'uc boş: kayıt toplanmıyor' };
  if (elle) return { calis: true, sebep: 'elle çalıştırma' };
  const uretimler = [oku(RARITY, null), ek ? oku(ek, null) : null].filter(Boolean)
    .flatMap(t => { try { return JSON.parse(t).anliklar.map(a => a.uretim); } catch (e) { return []; } }).sort();
  const son = uretimler.length ? { uretim: uretimler[uretimler.length - 1] } : null;
  if (!son) return { calis: true, sebep: 'ilk tur' };
  const gecen = (simdi - new Date(son.uretim)) / 3600e3;
  return gecen >= c.guncellemeSaati ? { calis: true, sebep: `son turdan ${gecen.toFixed(1)} saat geçti` } : { calis: false, sebep: `son turdan ${gecen.toFixed(1)} saat geçti, guncellemeSaati ${c.guncellemeSaati}` };
}

module.exports = { hesapla, ekle, karar, rapor, kufurMu, kufurListesi, prMetni, raporMetni, denetle, ozet, istTarih, gunEkle };

if (require.main === module) {
  const komut = process.argv[2];
  const simdi = arg('--simdi') ? new Date(arg('--simdi')) : new Date();
  if (komut === 'denetle') {
    const d = denetle(process.argv.includes('--elle'), simdi, arg('--ek'));
    console.log(`calis=${d.calis} (${d.sebep})`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `calis=${d.calis}\n`);
  } else if (komut === 'hesapla') {
    const content = require('./content.js').loadContent();
    const configMetni = oku(CONFIG);
    const sayim = JSON.parse(oku(arg('--sayim')));
    const onceki = JSON.parse(oku(RARITY, 'null'));
    const h = hesapla({ content, configMetni, sayim, onceki, simdi });
    fs.writeFileSync(RARITY, JSON.stringify(h.dosya, null, 1) + '\n');
    let wikidata = {}, wikidataHatalari = [];
    if (!process.argv.includes('--wikidata-yok')) ({ sonuc: wikidata, hatalar: wikidataHatalari } = require('./wikidata.js').kaynaklar(content));
    const satirlar = rapor({ content, sayim, configMetni, wikidata, kufur: kufurListesi(oku(KUFUR, '')) });
    // karar: bu betik yalnızca content/rarity.json yazar; iş akışı başka dosya değişirse ayrıca durur
    const k = karar({ degisimler: h.degisimler, configMetni, mainConfigMetni: configMetni, anlik: h.anlik, dosyalar: ['content/rarity.json'] });
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(OUT, 'pr.md'), prMetni({ ...h, karar: k, raporAdresi: process.env.RAPOR_ADRESI }));
    fs.writeFileSync(path.join(OUT, 'rapor.md'), raporMetni({ satirlar, uretim: h.anlik.uretim, wikidataHatalari }));
    fs.writeFileSync(path.join(OUT, 'karar.json'), JSON.stringify(k, null, 1) + '\n');
    console.log(`yürürlük ${h.anlik.yururluk}; ${h.degisimler.length} değişiklik; rapor ${satirlar.length} satır; karar ${k.etiket}`);
  } else {
    console.error('kullanım: node scripts/rarity.js denetle [--elle] | hesapla --sayim <dosya> [--simdi <ISO>] [--wikidata-yok]');
    process.exit(2);
  }
}
