<div align="center">

# 🦊 TİLKİ

### Herkes ana yoldan gider. Sen kimsenin bilmediği patikayı bul.

Türkçe, 8-bit, günlük bir kelime ve bilgi oyunu. 🌲

[![CI](https://github.com/metehancill/tilki/actions/workflows/ci.yml/badge.svg)](https://github.com/metehancill/tilki/actions/workflows/ci.yml)
[![Oyna](https://img.shields.io/badge/%F0%9F%8E%AE%20OYNA-metehancill.github.io%2Ftilki-ff8a2b?style=for-the-badge)](https://metehancill.github.io/tilki/)

</div>

---

## 🎮 Nasıl oynanır?

1. 📝 **Soru gelir.** Her soruya **25 saniyede** tek bir cevap yazarsın. Büyük küçük harf, Türkçe karakter ve küçük yazım hataları sorun değil.
2. 💎 **Nadir olan kazanır.** Herkesin yazacağı cevap az puan verir. Az kişinin aklına gelen cevap daha çok puan ve daha çok **rakım** kazandırır.
3. 🏔️ **Zirveye tırman.** Kazandığın her metre seni yükseltir. Gece ormanında başlarsın, şafak ve sabahtan geçip güneşli zirveye ulaşırsın.
4. 🏆 **Rütbeni al.** Yedi sorunun sonunda puanın ve rakımın rütben olur: *Yolunu Kaybetmiş*'ten *Orman Ruhu*'na.

Her gün herkes için aynı yedi soru gelir: **Günlük Patika** 📅. İstersen **Farklı Patikalar**'da (konu paketleri), **Eski Patikalar**'da (geçmiş günler) ya da sınırsız modda da oynayabilirsin.

## 🍂 Nadirlik seviyeleri

| Seviye | Anlamı | Puan | Rakım |
|---|---|---|---|
| 🍂 **Yaprak** | yaygın, herkes yazar | 1 | +10 m |
| 🫐 **Böğürtlen** | tanıdık | 3 | +30 m |
| 🍄 **Mantar** | nadir | 6 | +60 m |
| ✨ **Ateşböceği** | çok nadir, kimsenin aklına gelmez | 10 | +100 m |
| 🌫️ **Sis** | listede yok ya da pas | 0 | +0 m |

## 🌄 Rakım bölgeleri

Arka plan, kazandığın rakıma göre karanlıktan aydınlığa değişir:

| Bölge | Rakım |
|---|---|
| 🌙 **Gece** ormanı | 0 m |
| 🌅 **Şafak** | 150 m |
| ☀️ **Sabah** | 300 m |
| 🏔️ **Zirve** | 450 m |

## 🦊 Tilki yanında

Tilki popup'ın üstünde seninle birlikte durur:

- 😴 Cevap beklerken **uyur**.
- 🚶 Yaygın cevapta **yürür**.
- 🏃 Tanıdık ve nadir cevapta **koşar**.
- 💨 Çok nadir cevapta dili dışarda **depar atar**.
- ⏱️ Süre dolarsa o sorudan **0 puan** alırsın; yazdığın cevap varsa süre bitince gönderilir.

## 📚 Farklı Patikalar (konu paketleri)

| | Paket | Konu |
|---|---|---|
| ⚽ | **Futbol Ağzı** | sahadan tribüne, kırk yılın jargonu |
| 💻 | **Çevrimiçi** | sosyal medya ve internet |
| 📺 | **Mavi Ekran** | dizi, film ve televizyon |
| 🎵 | **Nota Kutusu** | Türkçe müzik |

Yeni paketler yolda: 🍲 Yemek ve Mutfak, 🗺️ Şehirler ve Coğrafya.

---

## 🛠️ Geliştirme

Tek dosyalık, bağımlılıksız bir web oyunu: yazı tipleri, veri, görseller ve kod `dist/index.html` içine gömülür. Dış istek yok, sunucu gerekmez.

```bash
npm install        # yalnızca yazı tipi paketleri
npm run check      # doğrulama + derleme + günlük seçim testi
npm test           # check + tarayıcı testleri (Python + Playwright)
```

Çıktı `dist/index.html` dosyasıdır ve tarayıcıda doğrudan açılır. `dist/` git'e girmez: `main`'e her push GitHub Actions ile derlenip GitHub Pages'e yayınlanır 🚀

```
content/packs/<paket>.json   soru ve cevap içeriği (tek gerçek kaynak)
content/packs.json           paket sırası (günlük seçimi belirler, değiştirme)
src/template.html            sayfa, arayüz ve oyun mantığı
src/stage.js                 arka plan sahnesi ve rakım geçişleri
src/match.js                 Türkçe normalleştirme ve cevap eşleştirme
src/assets/                  ikon ve tilki sprite'ları (manzaralar kodla üretilir)
scripts/                     derleme ve içerik doğrulama
tests/                       günlük seçim ve tarayıcı testleri
```

## 🤝 Katkı

`main` korumalıdır: PR, 1 onay ve yeşil CI gerekir. Branch düzeni, commit biçimi ve içerik yazma kuralları için [`CONTRIBUTING.md`](CONTRIBUTING.md) dosyasına bak.

## 📖 Belgeler

- 🧭 [`docs/GDD.md`](docs/GDD.md): oyun tasarımı
- 🤝 [`CONTRIBUTING.md`](CONTRIBUTING.md): branch düzeni, commit biçimi, yerel kurulum
- 🤖 [`CLAUDE.md`](CLAUDE.md): Claude Code için proje rehberi ve kurallar
- 📝 [`PROGRESS.md`](PROGRESS.md): ilerleme, son değişiklikler, yapılacaklar
