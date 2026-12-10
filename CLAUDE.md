# CLAUDE.md — Nadir (Türkçe 8-bit günlük sözcük oyunu)

Bu dosya Claude Code için proje rehberidir. Önce `docs/GDD.md` (tasarım) ve `PROGRESS.md` (durum ve son değişiklikler) dosyalarını oku.

## Proje

Statik, tek dosyalık web oyunu. Derleme çıktısı `dist/index.html` (yazı tipleri, veri ve kod gömülü, harici bağımlılık yok). Dil: Türkçe. Ana kullanıcı Türkçe konuşur: kullanıcıyla Türkçe yaz.

## Komutlar

```
npm install          # yalnızca yazı tipi paketleri (devDependency)
npm run validate     # cevap listesi ve Türkçe eşleştirme doğrulaması (hata = çıkış kodu 1)
npm run build        # src + content -> dist/index.html
npm run check        # validate + build
npm test             # check + tarayıcı testleri (python3 + playwright gerekir)
CHROME=/usr/bin/google-chrome npm test   # sistem Chrome'u ile
```

Testler için: `pip install playwright` ve `playwright install chromium` (ya da `CHROME` ortam değişkeni). Test ekran görüntüleri `tmp/` içine yazılır (git'e girmez).

## Yapı

```
content/data.json      TÜM soru/cevap içeriği (tek gerçek kaynak)
src/template.html      Sayfa şablonu: CSS + HTML + uygulama JS'i; yer tutucular: /*@@FONTS@@*/ /*@@DATA@@*/ /*@@MATCH@@*/
src/match.js           Türkçe normalleştirme + eşleştirme (hem sayfada hem validate'de kullanılır)
scripts/build.js       Şablona yazı tiplerini (base64), veriyi ve match.js'i gömer -> dist/index.html
scripts/validate.js    Veri doğrulayıcı
tests/                 smoke.py (tüm akış) ve answers.py (eşleştirme uçtan uca)
dist/index.html        DERLEME ÇIKTISI, elle düzenleme
docs/GDD.md            Oyun tasarım belgesi
PROGRESS.md            İlerleme ve değişiklik günlüğü (her iş sonunda güncelle)
```

`dist/index.html` repoda tutulur (yayına hazır dosya). Kaynağı değiştirince `npm run check` çalıştır ve güncel `dist/` dosyasını commit et.

## İçerik yazma kuralları (en önemli bölüm)

Cevap biçimi: `"seviye:Görünen Ad|takma ad|takma ad"`. Seviye: 1 yaygın, 2 tanıdık, 3 nadir, 4 çok nadir.

- **Hata yapma.** Her cevap, sorunun koşuluna gerçekten uymalı. Emin değilsen ekleme. Kamuya açık bilgiyi doğrula (web araması serbest).
- Soruları kalıcı tut: güncel teknik direktör, sezon sonucu, transfer, bu haftanın trendi yok.
- Şarkı sözü, şiir, kitap/makale alıntısı yok; yalnızca eser/başlık adı.
- Küfür, hakaret, siyasi yönlendirme yok.
- `"names": true` ekle (soruya) kişi adı soruluyorsa: soyadı otomatik takma ad olur. Soyadı iki kişide aynıysa otomatik atlanır (ör. Altıntop).
- Takma adlar boşluk/ek/harf farkı için; ayrı bir cevabı kapsayan kısa takma ad ekleme (çakışma doğrulayıcıda hata verir).
- Bir soruda en az ~8 cevap ve en az bir 1. seviye olsun; doğrulayıcı uyarır.
- Yeni soru ya da bölüm eklemek günlük soru seçimini kaydırır (bkz. GDD §6). Bilinçli yap, PROGRESS.md'ye yaz.
- Yeni paket: `id` ASCII ve tireli olsun (`#paket-<id>` rotası olur); paket ikonu için `ICON` haritasına eşleşen anahtar ekle (`src/template.html`, `packIcon`), yoksa top ikonu görünür.

Her içerik değişikliğinden sonra: `npm run validate`. Hata 0 olmalı; uyarıları oku (çok yakın anahtarlar bulanık eşleşmeyi belirsiz yapabilir, kimse yanlış cevaba eşlenmez ama bulanık eşleşme çalışmaz).

## Kod kuralları

- **Türkçe harf kuralı:** büyük/küçük harf için her zaman `toLocaleUpperCase('tr-TR')` / `toLocaleLowerCase('tr-TR')` kullan; `toUpperCase()` "TURISTI" gibi yanlış çıktı verir.
- Pixel yazı tipinde `→ ← ∞` glifleri yok; oklar için `>` `<` (HTML'de `&gt;` `&lt;`) kullan. Emoji yalnızca paylaşım karelerinde.
- Yazı tipleri `latin` **ve** `latin-ext` alt kümeleriyle gömülmeli; yalnızca `latin` ile ğ ş İ görünmez.
- Kullanıcı girdisi ve veri `esc()` ile kaçırılmadan `innerHTML`'e yazılmaz.
- Rotalar yalnızca düz `#ad`; `#/yol`, sorgu dizesi yok. Ayrılmış adlar: settings, sidebar, customize, upgrade, downloads, comment-*.
- `localStorage` anahtarı `nadir.v1`; her erişim `try/catch` içinde. Şemayı değiştirirsen eski kayıtlar yüklenmeli (GDD §11).
- Günlük soru seçici (`pickSeven`, tohum `'nadir|'+tarih`) değişirse geçmiş günler değişir: değiştirme.
- Dış istek yok (fetch/CDN yok). Tek HTML dosyası kalmalı.
- `prefers-reduced-motion` kuralını koru. Odak halkası görünür kalmalı. Yatay kaydırma olmamalı (420 px'te dene).
- Tek tema (koyu). Renkler `:root` jetonlarından.

## Yayın

Şu an özel bir Claude artifact olarak yayında (`slug 7423bcd2-1ba8-4ccd-be1a-c87312d94a2b`, sürüm `1796896096-b488`, yalnızca sahibine açık). Claude Code dışında, claude.ai oturumunda şu araçla güncellenir: `publish_files` (`dist/index.html` → `index.html`, `base_version` = son sürüm). Başka bir statik barındırma için `dist/index.html` yeterlidir (GitHub Pages, Netlify, Cloudflare Pages).

## Yapılacaklar için bkz.

`PROGRESS.md` → "Sıradaki işler". Ürün yönü için `docs/GDD.md` §13.

## Git

- Ana dal `main`. Küçük, anlamlı commit'ler; mesajlar Türkçe ya da İngilizce olabilir (tutarlı ol).
- Commit öncesi: `npm run check`.
- Claude'un yaptığı commit'lerin sonuna sistemin istediği `Co-Authored-By` satırını ekle.
