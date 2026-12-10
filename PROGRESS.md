# PROGRESS — Tilki (eski ad: Nadir)

Son güncelleme: 2026-12-10 (Europe/Istanbul)

## Durum

**v0.1.0 — oynanabilir ilk sürüm.** Tüm modlar çalışıyor, 56 soru / 1146 cevap, doğrulayıcı 0 hata. Özel bir Claude artifact olarak yayında; henüz herkese açık değil.

## Son değişiklikler (en yenisi üstte)

### 2026-12-10 · Gereksiz dosyalar kaldırıldı (chore/gereksiz-dosyalari-kaldir)
- `docs/konsept/` (tema konseptleri, ekran görüntüleri, derleme betiği) ve `docs/rakip-analizi.md` repodan çıkarıldı; ikisi de uygulamanın parçası değildi. Git geçmişinde duruyor.

### 2026-12-10 · Çark düğmesi ve ayarlar (feat/cark-ayarlar)
- "MENÜ" yazısı kalktı; sağ üstte yalnızca çark simgesi var. Panel: AYARLAR (SES, DÜŞÜK GÜÇ MODU, CEVAP DÜZELTME, REDDEDİLEN GİRİŞİ TEMİZLE, PAYLAŞIM BAĞLANTISI; renk körlüğü yok) ve altında SAYFALAR listesi. Ayarlar sayfası artık yalnızca "Kayıtları sil".
- Düşük güç modu animasyonları kapatmaz: tuval daha az piksel, ~25 kare/sn, daha az yaprak/ateşböceği/yıldız. Cevap düzeltme: bulanık eşleşen cevapta "Doğru mu?" onayı (süre işler; süre bitince olduğu gibi gider). Paylaşım bağlantısı: sonuç metnine Pages adresi eklenir.
- Ayarlar `opt` alanında kayıtlı (eski kayıtlar varsayılanla yüklenir). Yeni test: `tests/settings.py`.
- Birleşmiş eski dallar silindi.

### 2026-12-10 · Sade ana menü (feat/sade-ana-menu)
- Ana sayfa Krillion gibi sadeleşti: tam ekran manzara (gece>şafak>sabah>zirve yavaşça döner), ortada tek kutu (TİLKİ, "Herkes ana yoldan gider. Sen patikayı bul.", "7 soru · her soruya 25 sn · nadir cevap seni daha yükseğe çıkarır", tarih), tek büyük düğme, altta ESKİ PATİKALAR / FARKLI PATİKALAR / SINIRSIZ. Anlatım kartları, seviye tablosu, bölge resimleri ve paket kartları ana sayfadan çıktı.
- GÜNLÜK PATİKAYA GİR'e basınca ana sayfa sağa kayar, rakım geceye iner, oyun soldan kayarak açılır.
- Arşiv adı ESKİ PATİKALAR (son 30 gün), Konu paketleri adı FARKLI PATİKALAR oldu; rota adları (`#arsiv`, `#paketler`) aynı. Küçük bant (Banner) kaldırıldı, ana sayfa Stage'i kullanır.

### 2026-12-10 · Kodla manzara, büyük tilki, sade rakım ölçer (feat/kodla-manzara-sade-olcer)
- Arka plan görselleri kaldırıldı; 4 manzara (gece, şafak, sabah, zirve) ilkindeki gibi kodla, keskin pikselle üretilir (`Scene` in `src/stage.js`). Kompozisyon aynı: solda uzun çamlar, ortada göl/çayır ve tepeler, altta patika, sağda dağ (zirvede karlı, güneşli). Rakıma göre çapraz geçiş mantığı aynı. Dosya 581 KB'den 355 KB'ye indi.
- Buddy tilki ~%35 büyüdü (`--k` 1,2; mobil 0,95), popup üst boşluğu ayarlandı.
- Rakım ölçer sadeleşti: ince, yarı saydam çizgi (geniş ekranda sol kenar, dar ekranda HUD altı), etiketsiz. Sayı ve bölge adı HUD'da.

### 2026-12-10 · Animasyonlar hep açık (fix/oyunda-animasyon-dugmesi)
- Karar: animasyonlar kapatılamaz. Ayarlar'daki ANİMASYON seçeneği, ana sayfadaki "ANİMASYONLARI AÇ" notu ve CSS `prefers-reduced-motion` kuralı kaldırıldı; sistem "hareketi azalt" açık olsa da tilki, kart dönmesi, orman ve rakım geçişleri çalışır. Eski kayıttaki `motion` alanı yok sayılır (şema bozulmaz).
- Çalışma düzeni: geliştirmeler önce kısa, basit bir liste olarak sunulur; kullanıcı onaylayınca yapılır.

### 2026-12-10 · Rakım ölçer, yükselen arka plan, ana sayfa anlatımı (feat/tilki-oyun-sahnesi, PR #9)
- Kazanılan metre artık **rakım**: HUD'da RAKIM (bölge adıyla), geniş ekranda popup'ın solunda dikey, dar ekranda HUD altında yatay rakım ölçer. Sayı, ölçer ve arka plan cevaptan sonra 1,6 sn'de birlikte yükselir.
- Arka plan 4 görselden oluşur (`src/assets/bg-0..3.webp`): gece ormanı (0 m), şafak (150), sabah (300), zirve (450). Rakım arttıkça çapraz geçişle karanlıktan aydınlığa gider; yıldızlar ve ateşböcekleri geceye, yapraklar her yere ait. Kamera rakıma ve tilkinin koşusuna göre yana kayar. Eski kodla üretilen orman kaldırıldı.
- Ana sayfa: bant manzaraları gece > zirve arası dolaşır (canlı rakım yazısıyla), kahraman metni ve "NASIL OYNANIR" (3 kart + 4 bölge küçük görseli + puan/rakım tablosu) günlük patikanın hemen altına alındı.
- İlk soruda ipucu: "EN NADİR CEVABI YAZ!" (kısa açıklamasıyla). `tests/altitude.py` eklendi. Kayıt şeması ve günlük seçim değişmedi (`depth` alanı rakımı tutar).

### 2026-12-10 · Buddy tilki, 25 sn süre, popup hareketi (feat/tilki-oyun-sahnesi, PR #9)
- Oyun ekranı tam ekran orman (tilki ve cetvel sahneden çıktı). Tilki popup'ın üst kenarında "buddy": cevap beklerken uyur (zzz), cevaplanınca seviyeye göre yürür (yaprak), koşar (böğürtlen, mantar) ya da dili dışarda depar atar (ateşböceği). Dört sprite `src/assets/fox-*.png`.
- Cevaptan sonra orman seviyeye göre kayar; "Sonraki soru"da popup ve tilki sağa doğru hızlanarak çıkar (yürüyüş 1,3 sn, depar 0,55 sn), yeni soru soldan girer ve tilki yine uyur. Nadirde kıvılcım, depar da hız çizgileri.
- Her soruya 25 sn: sayaç çubuğu (yeşil, sarı, kırmızı). Süre bitince yazılmış cevap gönderilir; hiçbir şey yazılmadıysa 0 puan ("Süre doldu, tilki uyuyakaldı!"). `tests/timer.py` (sahte saatle) eklendi.
- Animasyonlar sistem "hareketi azalt" modunda kapalıydı; bu yüzden Ayarlar'a ANİMASYON: OTOMATİK / AÇIK / KAPALI ve ana sayfaya "ANİMASYONLARI AÇ" notu eklendi (`S.motion`).
- Ana sayfa bandı yalnızca orman + yürüyen tilki sprite'ı.

### 2026-12-10 · Oyun sahnesi: tilki mesafeyle ilerler
- Oyun ekranı tam ekran orman sahnesine döndü (`src/stage.js`): gökyüzü, tepeler, çam katmanları, çayır, patika ve ön plan paralaksla kayar; alt yarıda karanlık orman (geyik, tavşan, baykuş siluetleri) ve ateşböcekleri. Görsellerin hepsi kodla üretilir, harici dosya yok.
- Tilki cevabın seviyesine göre cetvelde (0–700 m) yürür: yaprak +10, böğürtlen +30, mantar +60, ateşböceği +100 m. Nadirde (mantar, ateşböceği) zıplar ve kıvılcım saçar. Üstte MESAFE / PUAN panelleri (sayarak artar) ve soru noktaları.
- Soru popup'ı ortada; cevap verilince kart döner (flip), arka yüzde seviye rozeti, seviyeye göre slogan ("Tilkinin aklına gelmez!", "Gizli bir kestirme buldun!", "Herkes bu yoldan gider." …), cevap ve diğer cevaplar. Sloganlar `SLOG` dizisinde (`src/template.html`).
- Yeni tilki ikonu (`src/assets/tilki-icon.png`): favicon, başlık logosu, ana sayfa ve sonuç maskotu. Ana sayfada yürüyen tilkili orman bandı.
- `prefers-reduced-motion`: sahne tek kare çizilir, flip ve yürüyüş anlık olur. 420 px'te yatay kaydırma yok. Puanlama, eşleştirme, günlük seçim ve kayıt şeması değişmedi (`tests/daily.js` 0 fark).

### 2026-12-10 · TİLKİ teması ve repo adı
- Repo `metehancill/nadir` → `metehancill/tilki`; Pages adresi https://metehancill.github.io/tilki/ (eski adresler GitHub yönlendirmesiyle çalışır).
- Arayüz deniz temasından TİLKİ temasına çevrildi (tema konseptine göre): gece ormanı paleti (`--bg #06110d`, turuncu `--acc`), piksel tilki maskot ve logosu, ay/çam/patika sahnesi (`scene()`), baloncuk yerine ateşböcekleri, seviye adları Yaprak/Böğürtlen/Mantar/Ateşböceği (paylaşım emojileri 🍂🫐🍄✨), rütbeler Yolunu Kaybetmiş … Orman Ruhu, "dalış/derinlik" yerine "patika/mesafe".
- Yalnızca görünüm ve metin: puanlar, eşleştirme, günlük seçim, sınıf/id'ler, `nadir.v1` anahtarı ve `'nadir|'` tohumu aynı (`tests/daily.js` 0 fark; `npm test` geçti; 420 px'te yatay kaydırma yok).
- Konseptteki oyun içi yenilikler (patika haritası, "ine kalan", gece numarası, yüzdelik, gecelik seri) henüz yok: nadirlik sistemi belgesindeki aşamalara bağlı.
- Alt bilgideki "Krillion'dan esinlenen hayran yapımı" cümlesi kaldırıldı (README'den de kaldırılmıştı).

### 2026-12-10 · Kalıcı soru kimlikleri (nadirlik F0, ilk adım)
- 56 sorunun her birine `kimlik` alanı eklendi (ör. `turk-dizisi`, `superlig-kulubu`). Nadirlik sistemi verileri bu kimlikle tutacak (`docs/nadirlik-sistemi.md` §4.1).
- `npm run validate`: kimlik eksik, biçimi yanlış (`a-z0-9`, tek tire, en çok 40) ya da yinelenmişse hata.
- Soru sırası değişmedi: günlük seçim aynı (`tests/daily.js` 0 fark). Sayfa ve localStorage şeması değişmedi.
- CLAUDE.md içerik kurallarına kimlik kuralı eklendi.

### 2026-12-10 · Rakip analizi ve tema konsepti
- (Dosya sonradan repodan kaldırıldı; git geçmişinde.) Rakip analizi: Krillion ve Targon Climb'da olup bizde olmayan özellikler (güven düzeyleriyle), korunacak güçlerimiz, üç aşamalı yol haritası önerisi. Kaynaklar web araması; resmi sitelere bu ortamdan erişilemedi, oynayarak teyit edilmeli.
- (Klasör sonradan repodan kaldırıldı; git geçmişinde.) Tema konsepti: SAFARİ (savanda cip, km) ve TİLKİ (gece ormanında patika, m) 8-bit tema konsepti; her tema için ana sayfa, cevap sonrası, sonuç ekranı. `node docs/konsept/build.js [hepsi|safari|tilki]` ile `tmp/` altına birleşik ya da tek temalı sayfa derlenir (iki ayrı özel artifact olarak da yayında). `tilki-site.html`: TİLKİ temasının web sitesi ana sayfa prototipi (yalnızca görsel; `build.js tilki-site`); ekran görüntüleri `safari.png`, `tilki.png`. Oyun koduna ve içeriğe dokunulmadı.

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
