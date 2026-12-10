# CLAUDE.md — Nadir (Türkçe 8-bit günlük sözcük oyunu)

Bu dosya Claude Code için proje rehberidir. Önce `docs/GDD.md` (tasarım) ve `PROGRESS.md` (durum ve son değişiklikler) dosyalarını oku.

## Proje

Statik, tek dosyalık web oyunu. Derleme çıktısı `dist/index.html` (yazı tipleri, veri ve kod gömülü, harici bağımlılık yok). Dil: Türkçe. Ana kullanıcı Türkçe konuşur: kullanıcıyla Türkçe yaz.

Repo: https://github.com/metehancill/nadir (iki kişilik ekip; katkı düzeni `CONTRIBUTING.md`).

## Komutlar

```
npm install          # yalnızca yazı tipi paketleri (devDependency)
npm run validate     # cevap listesi ve Türkçe eşleştirme doğrulaması (hata = çıkış kodu 1)
npm run build        # src + content -> dist/index.html
npm run check        # validate + build + günlük seçim testi (tests/daily.js) + nadirlik hesabı (tests/rarity.js) + toplayıcı testleri (worker/test.mjs)
npm test             # check + tarayıcı testleri (Python + playwright gerekir)
node tests/daily.js --write   # günlük seçimi BİLEREK kaydırdıysan fixture'ı yeniden üret
```

Testler için: `pip install playwright` ve `python -m playwright install chromium`. Python komutu Windows'ta `python`, diğerlerinde `python3`; farklıysa `PYTHON` ortam değişkeni. Sistem Chrome'u için `CHROME` ortam değişkeni. Test ekran görüntüleri `tmp/` içine yazılır (git'e girmez).

## Yapı

```
content/packs.json         Paket SIRASI (id listesi). Sıra günlük seçimi belirler: değiştirme.
content/packs/<id>.json    Her biri tek paket: tüm soru/cevap içeriği (tek gerçek kaynak)
content/rarity.config.json Nadirlik sistemi ayarları (docs/nadirlik-sistemi.md §3; validate denetler)
content/aydinlatma.md      KVKK aydınlatma metni; derlemede #gizlilik görünümüne gömülür (scripts/aydinlatma.js)
worker/                    Nadirlik toplayıcısı: Cloudflare Worker + D1 (kurulum worker/README.md)
content/rarity.json        Nadirlik anlık görüntüleri: BOT ÜRETİR, elle düzenleme (yoksa editör seviyeleri kullanılır)
src/rarity.js              Sayfada etkin seviye ve oran metni (match.js gibi gömülür)
scripts/rarity.js          Seviye hesabı, eksik cevap raporu, birleştirme kararı (.github/workflows/rarity.yml çalıştırır)
scripts/wikidata.js        Soru "kaynak.wikidata" ise scripts/wikidata/<ad>.rq sorgusu (eksik cevap raporu için)
src/template.html          Sayfa şablonu: CSS + HTML + uygulama JS'i; yer tutucular: /*@@FONTS@@*/ /*@@DATA@@*/ /*@@MATCH@@*/
src/match.js               Türkçe normalleştirme + eşleştirme (hem sayfada hem validate'de kullanılır)
scripts/content.js         İçerik yükleyici (packs.json + packs/*.json -> { packs: [...] })
scripts/build.js           Şablona yazı tiplerini (base64), veriyi ve match.js'i gömer -> dist/index.html
scripts/validate.js        Veri doğrulayıcı
tests/daily.js             Günlük seçim regresyon testi (dist'teki gerçek kodla; fixture: tests/fixtures/daily.json)
tests/browser.js           Python tarayıcı testlerini çalıştırır: answers.py (eşleştirme), smoke.py (tüm akış), beacon.py (nadirlik kaydı), rarity.py (etkin seviye)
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
- Cevap satırında isteğe bağlı işaret: `"1!:Ad"` bariz cevap, nadirlik sistemi hep 1. seviyede tutar (yalnızca seviye 1 ile); `"4=:Ad"` sabit, sistem seviyesini değiştirmez (`docs/nadirlik-sistemi.md` §4.2). Emin değilsen işaret koyma.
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
- `localStorage` anahtarı `nadir.v1`; her erişim `try/catch` içinde. Şemayı değiştirirsen eski kayıtlar yüklenmeli (GDD §11).
- Günlük soru seçici (`pickSeven`, tohum `'nadir|'+tarih`) değişirse geçmiş günler değişir: değiştirme.
- Tek dış istek nadirlik kaydıdır: `navigator.sendBeacon` ile `rarity.config.json` içindeki `uc` adresine, yalnızca `uc` doluysa, oyuncunun izni açıksa ve sayfa o alan adında açıldıysa (`docs/nadirlik-sistemi.md` §6). Başarısız olması oyunu etkilemez; sayfa sunucudan veri okumaz. Başka fetch/CDN yok. Tek HTML dosyası kalmalı.
- `uc`, `content/aydinlatma.md` hukuk onayı almadan ve `[DOLDUR]` alanları dolmadan doldurulmaz (doğrulayıcı hata verir).
- `prefers-reduced-motion` kuralını koru. Odak halkası görünür kalmalı. Yatay kaydırma olmamalı (420 px'te dene).
- Tek tema (koyu). Renkler `:root` jetonlarından.

## Yayın

- **GitHub Pages:** `main`'e her push `.github/workflows/pages.yml` ile derlenip https://metehancill.github.io/nadir/ adresine yayınlanır.
- **Claude artifact (özel kopya):** `slug 7423bcd2-1ba8-4ccd-be1a-c87312d94a2b`, yalnızca sahibine açık. Güncellemek için önce yerelde `npm run build`, sonra `publish_files` (`dist/index.html` → `index.html`, `base_version` = son sürüm; `get_artifact` ile öğren).

## Yapılacaklar için bkz.

`PROGRESS.md` → "Sıradaki işler". Ürün yönü için `docs/GDD.md` §13.

## Git

Ayrıntı ve diyagram: `CONTRIBUTING.md`.

- `main`: korumalı, yayına hazır. Doğrudan push yok; PR + 1 onay + yeşil CI (`check`, `browser`).
- `pack/<id>` (futbol, cevrimici, mavi-ekran, nota-kutusu): paketin birleştirme branch'i; `main`'e PR ile girer, `main`'den düzenli güncellenir (PR ile). Korumalı: PR + yeşil CI.
- `<ad>/<konu>` (ör. `recep/futbol-lakaplar`): kısa ömürlü içerik branch'i; `pack/<id>`'den açılır, oraya PR ile girer, birleşince silinir.
- `feat/<konu>`, `fix/<konu>`: motor/arayüz işi; `main`'den açılır, `main`'e PR.
- `bot/nadirlik`: yalnızca nadirlik botu yazar; elle commit yapma.
- Kişi başına kalıcı branch açma. Korumalı branch'lere doğrudan commit/push yapma: önce uygun iş branch'ini aç.
- Commit mesajı: `tür(kapsam): özet`, Türkçe (`icerik`, `feat`, `fix`, `docs`, `test`, `ci`, `chore`).
- Commit öncesi: `npm run check`.
- Claude'un yaptığı commit'lerin sonuna sistemin istediği `Co-Authored-By` satırını ekle.
