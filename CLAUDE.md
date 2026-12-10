# CLAUDE.md — Tilki (Türkçe 8-bit günlük sözcük oyunu)

Bu dosya Claude Code için proje rehberidir. Önce `docs/GDD.md` (tasarım) ve `PROGRESS.md` (durum ve son değişiklikler) dosyalarını oku.

## Proje

Statik, tek dosyalık web oyunu. Derleme çıktısı `dist/index.html` (yazı tipleri, veri ve kod gömülü, harici bağımlılık yok). Dil: Türkçe. Ana kullanıcı Türkçe konuşur: kullanıcıyla Türkçe yaz.

Repo: https://github.com/metehancill/tilki (iki kişilik ekip; katkı düzeni `CONTRIBUTING.md`).

## Komutlar

```
npm install          # yalnızca yazı tipi paketleri (devDependency)
npm run validate     # cevap listesi ve Türkçe eşleştirme doğrulaması (hata = çıkış kodu 1)
npm run build        # src + content -> dist/index.html
npm run check        # validate + build + günlük seçim testi (tests/daily.js)
npm test             # check + tarayıcı testleri (Python + playwright gerekir)
node tests/daily.js --write   # günlük seçimi BİLEREK kaydırdıysan fixture'ı yeniden üret
```

Testler için: `pip install playwright` ve `python -m playwright install chromium`. Python komutu Windows'ta `python`, diğerlerinde `python3`; farklıysa `PYTHON` ortam değişkeni. Sistem Chrome'u için `CHROME` ortam değişkeni. Test ekran görüntüleri `tmp/` içine yazılır (git'e girmez).

## Yapı

```
content/packs.json         Paket SIRASI (id listesi). Sıra günlük seçimi belirler: değiştirme.
content/packs/<id>.json    Her biri tek paket: tüm soru/cevap içeriği (tek gerçek kaynak)
src/template.html          Sayfa şablonu: CSS + HTML + uygulama JS'i; yer tutucular: /*@@FONTS@@*/ /*@@DATA@@*/ /*@@MATCH@@*/ /*@@STAGE@@*/ @@ICON@@
src/match.js               Türkçe normalleştirme + eşleştirme (hem sayfada hem validate'de kullanılır)
src/stage.js               Tam ekran arka plan: 4 manzara (gece, şafak, sabah, zirve) KODLA üretilir (`Scene`, paletler `PAL`; harici görsel yok) ve rakıma göre karışır (`altP`, `ALT_TOP`); üstüne yıldız, yaprak, ateşböceği, ön plan otu; Stage (tek tuval: oyun ekranı ve ana sayfa; ana sayfada rakım kendiliğinden gece>zirve>geri döner). Manzaralar ekranın mantıksal çözünürlüğünde çizilir (keskin piksel). Tilki sahnede değil, popup'ın yanında buddy. Şablona gömülür
src/assets/tilki-icon.png  Tilki ikonu (128 px, şeffaf): favicon, logo; build base64 gömer
src/assets/fox-*.png       Buddy tilki sprite'ları: sleep (cevap beklerken), walk (yaygın), run (tanıdık, nadir), sprint (çok nadir). Şeffaf PNG; build base64 + boyut gömer (`/*@@FOXIMG@@*/`)
scripts/content.js         İçerik yükleyici (packs.json + packs/*.json -> { packs: [...] })
scripts/build.js           Şablona yazı tiplerini (base64), veriyi ve match.js'i gömer -> dist/index.html
scripts/validate.js        Veri doğrulayıcı
tests/daily.js             Günlük seçim regresyon testi (dist'teki gerçek kodla; fixture: tests/fixtures/daily.json)
tests/browser.js           Python tarayıcı testlerini çalıştırır: answers.py (eşleştirme), smoke.py (tüm akış)
.github/                   CI (ci.yml), GitHub Pages (pages.yml), CODEOWNERS, PR/issue şablonları
dist/index.html            DERLEME ÇIKTISI: git'e girmez, elle düzenleme
docs/GDD.md                Oyun tasarım belgesi
PROGRESS.md                İlerleme ve değişiklik günlüğü (her iş sonunda güncelle)
CONTRIBUTING.md            Branch düzeni, commit biçimi, yerel kurulum
```

`dist/` repoda tutulmaz; CI derler, `main`'e her push GitHub Pages'e yayınlanır. Yerelde denemek için `npm run build`.

## İçerik yazma kuralları (en önemli bölüm)

Cevap biçimi: `"seviye:Görünen Ad|takma ad|takma ad"`. Seviye: 1 yaygın, 2 tanıdık, 3 nadir, 4 çok nadir.

- **Hata yapma.** Her cevap, sorunun koşuluna gerçekten uymalı. Emin değilsen ekleme. Kamuya açık bilgiyi doğrula (web araması serbest).
- Soruları kalıcı tut: güncel teknik direktör, sezon sonucu, transfer, bu haftanın trendi yok.
- Şarkı sözü, şiir, kitap/makale alıntısı yok; yalnızca eser/başlık adı.
- Küfür, hakaret, siyasi yönlendirme yok.
- Her sorunun benzersiz ve kalıcı bir `kimlik` alanı vardır (`a-z0-9` ve tek tire, en çok 40 karakter). Yeni soruya yeni kimlik ver; var olan kimliği değiştirme, silinen sorunun kimliğini yeniden kullanma (`docs/nadirlik-sistemi.md` §4.1). Soru metni düzeltilirse kimlik aynı kalır.
- `"names": true` ekle (soruya) kişi adı soruluyorsa: soyadı otomatik takma ad olur. Soyadı iki kişide aynıysa otomatik atlanır (ör. Altıntop).
- Takma adlar boşluk/ek/harf farkı için; ayrı bir cevabı kapsayan kısa takma ad ekleme (çakışma doğrulayıcıda hata verir).
- Bir soruda en az ~8 cevap ve en az bir 1. seviye olsun; doğrulayıcı uyarır.
- Yeni soru ya da bölüm eklemek, soruların ya da `content/packs.json`'daki paketlerin sırasını değiştirmek günlük soru seçimini kaydırır (bkz. GDD §6); `tests/daily.js` bunu yakalar. Bilinçli yap: `node tests/daily.js --write`, PROGRESS.md'ye yaz. Var olan sorunun cevaplarını değiştirmek seçimi kaydırmaz.
- Bir içerik işi yalnızca kendi paket dosyasına (`content/packs/<id>.json`) dokunsun; böylece paket branch'leri çakışmaz.
- Yeni paket: `id` ASCII ve tireli olsun (`#paket-<id>` rotası olur); dosyası `content/packs/<id>.json`, id'si `content/packs.json` listesinin sonuna; paket ikonu için `ICON` haritasına eşleşen anahtar ekle (`src/template.html`, `packIcon`), yoksa top ikonu görünür.

Her içerik değişikliğinden sonra: `npm run validate`. Hata 0 olmalı; uyarıları oku (çok yakın anahtarlar bulanık eşleşmeyi belirsiz yapabilir, kimse yanlış cevaba eşlenmez ama bulanık eşleşme çalışmaz).

## Kod kuralları

- **Türkçe harf kuralı:** büyük/küçük harf için her zaman `toLocaleUpperCase('tr-TR')` / `toLocaleLowerCase('tr-TR')` kullan; `toUpperCase()` "TURISTI" gibi yanlış çıktı verir.
- Pixel yazı tipinde `→ ← ∞` glifleri yok; oklar için `>` `<` (HTML'de `&gt;` `&lt;`) kullan. Emoji yalnızca paylaşım karelerinde.
- Yazı tipleri `latin` **ve** `latin-ext` alt kümeleriyle gömülmeli; yalnızca `latin` ile ğ ş İ görünmez.
- Kullanıcı girdisi ve veri `esc()` ile kaçırılmadan `innerHTML`'e yazılmaz.
- Rotalar yalnızca düz `#ad`; `#/yol`, sorgu dizesi yok. Ayrılmış adlar: settings, sidebar, customize, upgrade, downloads, comment-*.
- `localStorage` anahtarı `nadir.v1`; her erişim `try/catch` içinde. Şemayı değiştirirsen eski kayıtlar yüklenmeli (GDD §11). Ayarlar `opt` alanındadır (`low`, `fix`, `clr`, `link`); eksik anahtar varsayılanla dolar. Ses `sound` alanında kalır.
- Günlük soru seçici (`pickSeven`, tohum `'nadir|'+tarih`) değişirse geçmiş günler değişir: değiştirme.
- Dış istek yok (fetch/CDN yok). Tek HTML dosyası kalmalı.
- Hareket: **animasyonlar her zaman açıktır, kapatma seçeneği yoktur** (ürün sahibinin kararı). Sistemin `prefers-reduced-motion` ayarı bilinçli olarak yok sayılır; CSS'te reduce kuralı, ayar ya da düğme ekleme. `reduced()` eski çağrılar için sabit `false` döner. Çark panelindeki DÜŞÜK GÜÇ MODU animasyonları kapatmaz; yalnızca arka planı hafifletir (daha az piksel, ~25 kare/sn, daha az parçacık). Tilki ve soru animasyonları açık kalır.
- Soru süresi 25 sn (`QSEC`): süre dolunca yazılmış cevap gönderilir, yoksa 0 puan (`timeout`). Popup sağa çıkış/soldan giriş animasyonları ve buddy tilkinin yürüyüş hızı seviyeye göre `GAIT` tablosundadır. Odak halkası görünür kalmalı. Yatay kaydırma olmamalı (420 px'te dene).
- Tek tema: **TİLKİ** (gece ormanı, koyu yeşil zemin, turuncu tilki, sarı ateşböcekleri; konsept `docs/konsept/`). Renkler `:root` jetonlarından (`--acc` turuncu vurgu). Seviye adları: Yaprak (yaygın), Böğürtlen (tanıdık), Mantar (nadir), Ateşböceği (çok nadir); kazanılan metreler **rakım** olur (0–`ALT_TOP`=450 m): HUD'da RAKIM sayısı, sade, ince ve yarı saydam rakım ölçer (`#rkm`; geniş ekranda sol kenarda dikey, dar ekranda yatay; etiketsiz, çok ön planda olmasın), arka plan GECE (0) > ŞAFAK (150) > SABAH (300) > ZİRVE (450). Rakım değeri `depth` alanında saklanır (kayıt şeması aynı). İlk soruda "EN NADİR CEVABI YAZ!" ipucu kutusu görünür.
- Marka Tilki oldu ama teknik adlar eski kaldı: `localStorage` anahtarı `nadir.v1` ve günlük seçim tohumu `'nadir|'+tarih` DEĞİŞMEZ (kayıtlar ve geçmiş günler bozulmasın).

## Yayın

- **GitHub Pages:** `main`'e her push `.github/workflows/pages.yml` ile derlenip https://metehancill.github.io/tilki/ adresine yayınlanır.
- **Claude artifact (özel kopya):** `slug 7423bcd2-1ba8-4ccd-be1a-c87312d94a2b`, yalnızca sahibine açık. Güncellemek için önce yerelde `npm run build`, sonra `publish_files` (`dist/index.html` → `index.html`, `base_version` = son sürüm; `get_artifact` ile öğren).

## Yapılacaklar için bkz.

`PROGRESS.md` → "Sıradaki işler". Ürün yönü için `docs/GDD.md` §13.

## Git

Ayrıntı ve diyagram: `CONTRIBUTING.md`.

- `main`: korumalı, yayına hazır. Doğrudan push yok; PR + 1 onay + yeşil CI (`check`, `browser`).
- `pack/<id>` (futbol, cevrimici, mavi-ekran, nota-kutusu): paketin birleştirme branch'i; `main`'e PR ile girer, `main`'den düzenli güncellenir (PR ile). Korumalı: PR + yeşil CI.
- `<ad>/<konu>` (ör. `recep/futbol-lakaplar`): kısa ömürlü içerik branch'i; `pack/<id>`'den açılır, oraya PR ile girer, birleşince silinir.
- `feat/<konu>`, `fix/<konu>`: motor/arayüz işi; `main`'den açılır, `main`'e PR.
- Kişi başına kalıcı branch açma. Korumalı branch'lere doğrudan commit/push yapma: önce uygun iş branch'ini aç.
- Commit mesajı: `tür(kapsam): özet`, Türkçe (`icerik`, `feat`, `fix`, `docs`, `test`, `ci`, `chore`).
- Commit öncesi: `npm run check`.
- Claude'un yaptığı commit'lerin sonuna sistemin istediği `Co-Authored-By` satırını ekle.
