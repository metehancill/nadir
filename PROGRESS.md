# PROGRESS — Nadir

Son güncelleme: 2026-12-10 (Europe/Istanbul)

## Durum

**v0.1.0 — oynanabilir ilk sürüm.** Tüm modlar çalışıyor, 56 soru / 1146 cevap, doğrulayıcı 0 hata. Özel bir Claude artifact olarak yayında; henüz herkese açık değil.

## Son değişiklikler (en yenisi üstte)

### 2026-12-10 · Nadirlik F2 + F3: seviye hesabı, eksik cevap raporu, oyunda kullanım
- `scripts/rarity.js`: §7 kuralları (oran, ölçek, `!`/`=`, `minOyuncu`, basamak sınırı, `eskiAd`), §8 anlık görüntü ekleme, §10.4 birleştirme kararı, §11 eksik cevap raporu (Wikidata durumu, `scripts/kufur.txt` süzgeci). Birim testleri `tests/rarity.js`.
- `scripts/wikidata.js` + `scripts/wikidata/turk-dizisi.rq`: deneme betiği genelleştirildi; `"kaynak": {"wikidata": "turk-dizisi"}` Türk dizisi sorusuna eklendi. Doğrulayıcı `kaynak` ve `eskiAd` alanlarını denetler.
- `.github/workflows/rarity.yml` + `scripts/rarity-yayinla.sh`: saat başı denetim, `guncellemeSaati` geçtiyse sayım > hesap > `npm run check` > `bot/nadirlik` PR'ı + `nadirlik-raporu` issue'su; koşullar sağlanırsa GitHub otomatik birleştirme. `uc` boşken hiçbir şey yapmaz. Kurulum: `worker/README.md`.
- Sayfa (F3): `content/rarity.json` derlemede gömülür; Günlük Patika yürürlükteki görüntüyü, diğer modlar en yenisini kullanır; `n >= minOyuncu` ise "oyuncuların %X'i bunu yazdı" metni (Türkçe ek). Dosya yokken 0.1.0 davranışı. Tarayıcı testi `tests/rarity.py`.

### 2026-12-10 · Nadirlik F1: kayıt toplama (kod hazır, kapalı)
- `worker/`: Cloudflare Worker + D1 toplayıcısı (`POST /api/c`, `GET /api/sayim`, günlük temizlik), şema, `wrangler.toml`, kurulum adımları (`worker/README.md`). Birim testleri `worker/test.mjs` (node:sqlite ile aynı SQL), `npm run check` içinde.
- Sayfa: her soru bitince tek kayıt (`navigator.sendBeacon`); yalnızca `uc` dolu, izin açık ve sayfa `uc` alan adındaysa. Ayarlar'da gönderim anahtarı (varsayılan açık), cihaz kimliği, aydınlatma metni; ana sayfada bir kerelik bilgi notu; SSS'de "Hangi verileri topluyorsunuz?"; `#gizlilik` görünümü. `nadir.v1`'e `veriIzni`, `cihaz`, `bilgiNotu` eklendi (eski kayıtlar yükleniyor). Toplama kapalıyken arayüz değişmez.
- `content/aydinlatma.md`: KVKK aydınlatma metni TASLAĞI (veri sorumlusu, başvuru adresi, yurt dışı aktarım dayanağı ve tarih `[DOLDUR]`). Doğrulayıcı: `[DOLDUR]` varken `uc` doluysa hata.
- `tests/beacon.py`: `uc` boşken ve başka alan adındayken istek yok; koşullar sağlanınca soru başına tek kayıt, alanlar doğru; izin kapalıyken istek yok; eski kayıt yükleniyor.
- `uc` hâlâ boş: Cloudflare kurulumu (`worker/README.md`) ve onaylı, doldurulmuş aydınlatma metni bekleniyor.

### 2026-12-10 · Nadirlik F0: soru kimlikleri, ayar dosyası, cevap işaretleri
- 56 sorunun her birine `kimlik` alanı eklendi (ör. `turk-dizisi`, `superlig-kulubu`). Nadirlik sistemi verileri bu kimlikle tutacak (`docs/nadirlik-sistemi.md` §4.1).
- `npm run validate`: kimlik eksik, biçimi yanlış (`a-z0-9`, tek tire, en çok 40) ya da yinelenmişse hata.
- Soru sırası değişmedi: günlük seçim aynı (`tests/daily.js` 0 fark). Sayfa ve localStorage şeması değişmedi.
- CLAUDE.md içerik kurallarına kimlik kuralı eklendi.
- `content/rarity.config.json` (nadirlik ayarları; `otoSinir` ilk 3 bot PR'ı elle incelenene kadar 0). Doğrulayıcı anahtarları, türleri ve aralıkları denetler.
- Cevap satırı işaretleri: `1!:` (bariz) ve `4=:` (sabit). `buildPrompt` işareti `flag` alanında döndürür; doğrulayıcı geçersiz işareti ve `!` ile 1 dışı seviyeyi hata sayar. Henüz hiçbir cevapta işaret yok.

### 2026-12-10 · GitHub'a taşıma ve ekip iş akışı
- İçerik paketlere bölündü: `content/data.json` → `content/packs.json` (paket sırası) + `content/packs/<id>.json`. Cevaplar değişmedi; derleme çıktısı bölmeden önceki ile bayt bayt aynı.
- `scripts/content.js` (ortak yükleyici); `build.js` ve `validate.js` bunu kullanıyor.
- `tests/daily.js`: günlük seçim regresyon testi (2026-11-01 – 2027-12-31, 426 gün; fixture `tests/fixtures/daily.json`). `npm run check` içinde.
- Tarayıcı testleri `tests/browser.js` ile her işletim sisteminde çalışıyor (Windows `python`, diğerleri `python3`, `PYTHON` ile değiştirilebilir); hata olursa çıkış kodu 1.
- `dist/` artık git'te değil: CI derliyor, GitHub Pages yayınlıyor.
- `.github/`: CI (`check` + `browser`), Pages, CODEOWNERS, PR şablonu, issue şablonları (yanlış/eksik cevap, yeni soru).
- `CONTRIBUTING.md` (branch düzeni: `main`, `pack/<id>`, `<ad>/<konu>`, `feat|fix/<konu>`); CLAUDE.md ve README güncellendi.
- `.gitattributes`: satır sonları LF.

### 2026-12-10 · Projeyi Claude Code'a hazırlama
- Dosyalar yeniden düzenlendi: `src/`, `content/`, `scripts/`, `tests/`, `docs/`, `dist/`.
- `build.js` artık yazı tiplerini `node_modules/@fontsource` içinden okuyor (`npm install` yeterli); çıktı `dist/index.html`.
- `package.json` komutları: `validate`, `build`, `check`, `test`.
- Tarayıcı testleri `tests/` altına taşındı (yol bağımsız, `CHROME` ortam değişkeni destekli).
- `docs/GDD.md`, `CLAUDE.md`, `PROGRESS.md`, `README.md` yazıldı; git deposu oluşturuldu.

### 2026-12-10 · İlk yayın (artifact)
- Türkçe büyük/küçük harf: `toUpperCase/LowerCase` yerine `tr-TR` sürümleri ("SIĞ SU TURİSTİ" doğru çıkıyor).
- Pixel yazı tipinde bulunmayan `→ ←` okları `>` `<` ile değiştirildi.
- Paylaşım metnindeki tarih sadeleştirildi (gün adı çıkarıldı); kullanılmayan değişken temizlendi.
- İçerik düzeltmeleri (emin olunamayan cevaplar çıkarıldı): Şener Şen listesinden Hababam Sınıfı, arabesk/halk listesinden Cem Karaca, rap listesinden Defkhan, Eurovision listesinden Mustafa Sandal (yerine Yüksek Sadakat, Can Bonomo, Moğollar, Gülseren, Sedat Yüce, Pınar Ayhan, Buket Bengisu), yabancı futbolculardan Mario Jardel, hocalardan Coşkun Özarı, Tarkan'dan "Start the Fire", komedi filmlerinden "Her Şey Çok Güzel Olacak". "Danla Bilic" → "Danla Biliç".
- Yazı tipleri: Press Start 2P ve VT323, `latin` + `latin-ext` alt kümeleri base64 olarak gömüldü (ğ ş İ ı doğrulandı).
- Türkçe eşleştirme: `nFold/nKey`, bulanık eşleşme (Levenshtein), otomatik soyadı takma adı; doğrulayıcı betik eklendi.
- Uygulama: ana sayfa, günlük dalış, 4 paket (8 bölüm), sınırsız, arşiv (14 gün), günlüğüm, ayarlar, SSS, menü katmanı, ses, sonuç paylaşım metni, localStorage kaydı.

## Yapılanlar (özellik listesi)

- [x] Günlük 7 soru (İstanbul tarihi, tohumlu seçim, paket başına en çok 2 soru)
- [x] Puan + derinlik + rütbe, sonuç ekranı, paylaşım metni (emoji kareleri)
- [x] Paketler: Futbol Ağzı, Çevrimiçi, Mavi Ekran, Nota Kutusu
- [x] Sınırsız mod, arşiv, günlük defteri (nadir cevap listesi), en iyi skorlar
- [x] Türkçe girdi toleransı (harf biçimi, boşluk, yazım hatası)
- [x] Piksel arayüz, balık maskotu, baloncuk animasyonu, bip sesleri
- [x] Mobil öncelikli düzen, klavye ve odak erişilebilirliği, `prefers-reduced-motion`
- [x] "Yakında" kartları: Parti, Arkadaşlar, Yemek ve Mutfak, Şehirler ve Coğrafya

## Bilinen sorunlar ve sınırlamalar

- **Nadirlik seviyeleri tahmin.** Gerçek oyuncu verisi yok.
- **İçerik doğrulama (web kaynaklarıyla):** doğrulananlar: stadyum adları (Tüpraş, Kalyon, Timsah Arena, Çaykur Didi, Ankara 19 Mayıs), Eurovision katılımcıları (Wikipedia tablosu; Moğollar katılmadığı için çıkarıldı), Pandora'nın Kutusu (San Sebastián Altın Midye), Banker Bilo, Tarkan şarkıları, Vartolu (doğrusu "Vartolu Saadettin", Çukur). Doğrulanamayanlar: Sezen Aksu "Küçüğüm", "Seni Yerler", "Sev Kardeşim" (yayın öncesi elle bakılmalı).
- Kısa listeler: Şener Şen genişletildi (7 -> 51); Hababam/yeşilçam bazı (≈10) sorular hâlâ kısa. Doğru ama listede olmayan cevaplar 0 puan alır.
- Doğrulayıcı 5 uyarı veriyor (zararsız): Hamit/Halil Altıntop, Demiral/Demirel, Counter-Strike/1.6, Ebru Gündeş/Burcu Güneş (Şener Şen uyarısı giderildi). Bu çiftlerde bulanık (hatalı yazım) eşleşme çalışmaz, tam eşleşme çalışır.
- Soru ekleyince günlük seçim kayar (bkz. GDD §6).
- Pano kopyalama bazı gömülü görüntüleyicilerde engelli olabilir; hata mesajı gösterilir.
- Ses: ilk dokunuştan sonra çalar; bazı tarayıcılarda `AudioContext` kısıtlıdır.
- Gerçek cihaz testi yapılmadı; yalnızca headless Chrome (420×900) ile denendi. Ekran okuyucu testi yok.

## Sıradaki işler (öneri, öncelik sırasıyla)

1. İçeriği insan gözüyle gözden geçir ve listeleri genişlet (özellikle kısa listeler).
2. Her paketi 2 bölümden 4+ bölüme çıkar; Yemek ve Mutfak ile Şehirler ve Coğrafya paketlerini yaz.
3. Herkese açık yayın: statik barındırma (GitHub Pages / Netlify), alan adı, sosyal paylaşım görseli.
4. Gerçek nadirlik: cevapları toplayan hafif bir sunucu/DB; seviyeleri veriden hesapla.
5. Kullanıcıdan "listeye ekle" önerisi.
6. Arkadaşlar, parti modu, kayıt geri yükleme.
7. PWA / çevrimdışı oynama.
8. Otomatik testlere veri-bütünlüğü ve görsel regresyon (ekran görüntüsü karşılaştırma) eklemek.

## Nasıl devam edilir

```
git clone https://github.com/metehancill/nadir.git && cd nadir
npm install
npm run check            # doğrula + derle + günlük seçim testi
# dist/index.html dosyasını tarayıcıda aç
```
Yeni içerik: `pack/<id>`'den branch aç → `content/packs/<id>.json` → `npm run check` → PR (ayrıntı: `CONTRIBUTING.md`).
