# CLAUDE.md — Tilki (Türkçe 8-bit günlük sözcük oyunu)

Bu dosya Claude Code için proje rehberidir.

## Proje

Statik, tek dosyalık web oyunu. Derleme çıktısı `dist/index.html` (yazı tipleri, veri ve kod gömülü, harici bağımlılık yok). Dil: Türkçe. Ana kullanıcı Türkçe konuşur: kullanıcıyla Türkçe yaz.

Repo: https://github.com/metehancill/tilki (iki kişilik ekip; branch düzeni aşağıda "Git" bölümünde).

## Komutlar

```
npm install          # yalnızca yazı tipi paketleri (devDependency)
npm run validate     # cevap listesi ve Türkçe eşleştirme doğrulaması (hata = çıkış kodu 1)
npm run build        # src + content -> dist/index.html
npm run check        # validate + build + günlük seçim testi (tests/daily.js) + nadirlik testi (tests/nadirlik.js) + eşleştirme/sözlük testi (tests/match.js)
php server/test.php  # sunucu: kayıt doğrulayıcı + nadirlik algoritması testleri
npm test             # check + tarayıcı testleri (Python + playwright gerekir)
node tests/daily.js --write   # günlük seçimi BİLEREK kaydırdıysan fixture'ı yeniden üret
```

Testler için: `pip install playwright` ve `python -m playwright install chromium`. Python komutu Windows'ta `python`, diğerlerinde `python3`; farklıysa `PYTHON` ortam değişkeni. Sistem Chrome'u için `CHROME` ortam değişkeni. Test ekran görüntüleri `tmp/` içine yazılır (git'e girmez).

## Yapı

```
content/nadirlik.json      Nadirlik ayarları (TEK KAYNAK): seviye adları (adlar.seviye_0..5), eşikler, minCihaz, adim. Oyun, sunucu, testler buradan okur
content/packs.json         Paket SIRASI (id listesi). Sıra günlük seçimi belirler: değiştirme.
content/packs/<id>.json    Her biri tek paket: tüm soru/cevap içeriği (tek gerçek kaynak)
src/template.html          Sayfa iskeleti (HTML); parçaları /*@@INC:yol@@*/ ile çağırır; diğer yer tutucular: /*@@FONTS@@*/ /*@@DATA@@*/ /*@@MATCH@@*/ /*@@STAGE@@*/ @@ICON@@
src/css/                   base.css (renk jetonları :root, yazı, düğme, odak), sahne.css (üst çubuk, arka plan, ana sayfa buddy tilkisi, patikadaki tilki #fox, soru kartı şeridi #track, qview), menu.css (menü/ayar katmanı)
src/js/                    Uygulama JS'i, build SIRAYLA tek <script> ve tek kapsam içine gömer (dosyalar birbirinin değişkenlerini görür; sıra önemli):
                           core.js (veri, seviye adları, puan, esc/yardımcılar, depolama, cevap toplama + seviye.json, ses, piksel çizim, tarih + günlük seçim, oyun durumu),
                           views.js (render yönlendirici, ortak stiller, ana sayfa: tek tıkla günlük YOLA ÇIK, altında YOLCULUK #n + ARŞİV/FARKLI PATİKALAR/SINIRSIZ PATİKA; bugün oynandıysa SONUCU GÖR + yeni güne sayaç | SINIRSIZ PATİKA, alttaki SINIRSIZ PATİKA kalkar; altta nasıl oynanır + nadirlik; paketler, eski patikalar, günlük, SSS, kayıtlar),
                           game.js (soru ekranı: HUD, yol ölçer, süre, soru kartı, cevap kutusu, cevap gönderme, oyun sonu kaydı),
                           result.js (sonuç ekranı: seri, patika haritası, en nadir iz, paylaşım; sınırsız oyun),
                           menu.js (menü, ayar anahtarları, açılış),
                           cag.js (tema ekranları, `Cag`: çağ yolculuğu. `Cag.ERAS[paket id]` = çağ listesi {ad, ciz, sapka}, ESKİDEN YENİYE sıralı; o paketin oyununda orman yerine çağ manzarası KODLA çizilir. Çağ YOLDAN seçilir (`Cag.at`): 0 m'de ilk çağ, `CAG_TOP` = 550 m'de son çağ, aralar eşit; pas/yanlış çağı değiştirmez, sınır geçilirken manzara yürüyüşle karışır. HUD bölge adı çağ adı olur, tilkiye çağın piksel şapkası takılır (`HAT`). FARKLI PATİKALAR kartları için kural, bkz. İçerik yazma kuralları > Kartlar. Şu an `tarih` (8 çağ): Antik Mısır (nemes), Pers (Ahameniş tacı), Antik Yunan (defne tacı), Roma (lejyoner miğferi), Viking (boynuzsuz miğfer), Orta Çağ Avrupası (şövalye miğferi), Japonya samuray (kabuto), Osmanlı 16. yy (kavuk + sorguç, fes öncesi). Yeni çağ: listede tarihine göre yerine ekle, çizim fonksiyonu Scene biçiminde {sky, far, mid, gr, near, fgd} döner (`sahne`/`bitir` yardımcıları); eklemek sınırları kaydırır)
                           mutfak.js (YEMEK teması, `Mutfak`: yolculuk yok. `Mutfak.has(paket id)` (şu an `yemek`) ise Stage tilki sprite'ını gizler (`body.mutfak`), #fox içine KODLA çizilen tuvali (`Mutfak.cv`) koyar: tilki iki ayağı üstünde bakır tencereyi kepçeyle karıştırır; arka plan kodla çizilen gece mutfağı (`Mutfak.scene`: karo duvar, raf ve kavanozlar, asılı bakır tavalar, aylı pencere, dama döşeme; kamera kaymaz). Tilki sprite'larla aynı paletle çizilir: baş `Cag.head`, başında aşçı şapkası (`Cag.HAT.asci`), gövde/kol/kuyruk kodla. Cevap açılınca (`Stage.cook(seviye)`) seviyeye göre malzemeler tencerenin çevresinde havada büyü ışıltısıyla belirir (`LIST`: yaygın 1 soğan, tanıdık 2, nadir 3, çok nadir 4 ve biri safran; pas/yanlış yok), sırayla tencereye süzülür, her biri girince baloncuk sesi (`sfxPop`, core.js). Alt ölçer TENCERE yüzdesidir (puan / `ALT_TOP`), HUD bölgesi MUTFAK; SONRAKİ SORU'da kart yerinde değişir (eski solar). Tuval genişte bir boy büyük; kart tencerenin üstünde kalsın diye `--hat`. Editörün seçimi temada 4 sayıldığından altın malzeme yok)
src/match.js               Türkçe normalleştirme + eşleştirme (hem sayfada hem validate'de kullanılır)
src/stage.js               Tam ekran arka plan: 4 manzara (gece, şafak, sabah, öğle) KODLA üretilir (`Scene`, paletler `PAL`; harici görsel yok) ve yola göre karışır (`altP`); her manzara paralaks katmanlarıdır: `sky` sabit, `far` (dağlar, sisli çamlar) 0.1, `mid` (çayır, her saatte göl, ön çam ormanı) 0.45, `gr` (patika: kenar gölgesi, çimen dişleri, altındaki zemin) 1, `near` (koyu kaya/kütük/eğrelti silüetleri, ekranın dibinde) 1.5 x kamera; far/mid/gr/near yatayda kesintisiz tekrarlanan RW (= SH * 1.78) şeritleri, dört palet aynı yerleşimde (karışırken nesneler yerinde kalır); üstüne yıldız, yaprak, ateşböceği, ön plan otu, hafif hareket bulanıklığı; Stage (tek tuval: oyun ekranı ve ana sayfa; ana sayfada yol kendiliğinden gece>öğle>geri döner). Stage patikadaki tilkiyi (`#fox`) yürütür (`travel`, seviyeye göre yol/süre/yürüyüş `GO` tablosu), kamera onu gecikmeli izler, soru kartlarını (`#track`, `data-wx` dünya konumu) kaydırır ve hızla orantılı yatay bulanıklaştırır; patikanın ekran konumunu `--py`, kalınlığını `--pth` CSS değişkeni olarak verir. Manzaralar ekranın mantıksal çözünürlüğünde çizilir (keskin piksel); kayarken tuval, tilki ve kartlar alt pikselle kaydırılır (akıcılık: tuval tam pikselde çizilir, kesir CSS `translateX` ile), uzak manzara kayarken yumuşatılır, dururken keskin. Şablona gömülür
src/assets/tilki-icon.png  Tilki ikonu (128 px, şeffaf): favicon, logo; build base64 gömer
src/assets/fox-*.png       Tilki sprite'ları: yatay kare şeritleri, her kare 88x48 px: idle (bekler, 4 kare, 2,4 sn döngü), walk, run, sprint (6'şar kare), sleep (kıvrılıp uyur, Metehan'ın uyuyan tilkisinden küçültüldü, 2 kare nefes; bugünün günlük yolculuğu bittiyse ana sayfada, üstünden z'ler yükselir). Şeffaf PNG; build base64 + kare boyutu (fw, fh) + kare sayısı (n) gömer (`/*@@FOXIMG@@*/`). Tilki tek kare penceresidir (`.fw`), şerit CSS `steps()` ile döner (`fr-*`, sahne.css); `--k` = sprite pikseli başına CSS px (masaüstü 2, mobil 1.5). Yolda yürüyüş anlık hıza göre seçilir (yürü/koş/depar, cevabın kazandığını aşmaz; `GAIT`, stage.js). Çağ şapkası karelerde başla birlikte kayar (`hat-*`, kare başına baş konumu şeritlerden ölçüldü); şapka varken soru kartı şapka kadar yukarı çıkar (`--hat`)
scripts/content.js         İçerik yükleyici (packs.json + packs/*.json -> { packs: [...] })
scripts/build.js           Şablona yazı tiplerini (base64), veriyi ve match.js'i gömer -> dist/index.html
scripts/validate.js        Veri doğrulayıcı
tests/daily.js             Günlük seçim regresyon testi (dist'teki gerçek kodla; fixture: tests/fixtures/daily.json)
tests/browser.js           Python tarayıcı testlerini çalıştırır: answers.py (eşleştirme), smoke.py (tüm akış), timer.py (süre, tilki yürüyüşü), yol.py (soru ekranı düzeni, yol), settings.py (ayarlar, öneri balonu), toplama.py (cevap kaydı), karsilama.py (ana sayfa), cag.py (çağ yolculuğu, TARİH kartı), mutfak.py (YEMEK teması: tencere, malzemeler, baloncuk sesi). Kartlar #track'te birikebilir: testte güncel kart `.qc:last-child`
server/                    Turhost PHP 8.3 + MySQL: api/c.php (kayıt + nadirlik oyu), api/nadirlik.php (ALGORİTMA, saf fonksiyonlar), api/gece.php (gece işi, cron), api/sayim.php (sayım, token), schema.sql, test.php. Kurulum: server/README.md. Henüz yayında DEĞİL
tests/nadirlik.js          Kilit söz dizimi ve cevaplar.json biçimi testi
.github/                   CI (ci.yml), GitHub Pages (pages.yml), CODEOWNERS, PR/issue şablonları
dist/index.html            DERLEME ÇIKTISI: git'e girmez, elle düzenleme
dist/api/*.json            Derleme çıktısı, sunucu için: nadirlik.json (ayarlar), cevaplar.json (kimlik > cevap anahtarı > [seviye, kilit])
```

`dist/` repoda tutulmaz; CI derler, `main`'e her push GitHub Pages'e yayınlanır. Yerelde denemek için `npm run build`.

## İçerik yazma kuralları (en önemli bölüm)

Cevap biçimi: `"seviye:Görünen Ad|takma ad|takma ad"`. Seviye: 1 yaygın, 2 tanıdık, 3 nadir, 4 çok nadir, 5 editörün seçimi (Albino Tilki). Kilitli cevap: `"1!:Galatasaray|gs"` (bkz. Nadirlik). Editörün seçimi: `"5:Ad"`, yalnızca bugünün günlük patikasında 5 sayılır (`G.secki`), eski patika/tema/SONSUZ'da 4; her zaman kilitlidir, algoritma dokunmaz.

- **Hata yapma.** Her cevap, sorunun koşuluna gerçekten uymalı. Emin değilsen ekleme. Kamuya açık bilgiyi doğrula (web araması serbest).
- Soruları kalıcı tut: güncel teknik direktör, sezon sonucu, transfer, bu haftanın trendi yok.
- Şarkı sözü, şiir, kitap/makale alıntısı yok; yalnızca eser/başlık adı.
- Küfür, hakaret, siyasi yönlendirme yok.
- Her sorunun benzersiz ve kalıcı bir `kimlik` alanı vardır (`a-z0-9` ve tek tire, en çok 40 karakter). Yeni soruya yeni kimlik ver; var olan kimliği değiştirme, silinen sorunun kimliğini yeniden kullanma. Soru metni düzeltilirse kimlik aynı kalır.
- `"names": true` ekle (soruya) kişi adı soruluyorsa: soyadı otomatik takma ad olur. Soyadı iki kişide aynıysa otomatik atlanır (ör. Altıntop).
- Takma adlar boşluk/ek/harf farkı için; ayrı bir cevabı kapsayan kısa takma ad ekleme (çakışma doğrulayıcıda hata verir).
- Bir soruda en az ~8 cevap ve en az bir 1. seviye olsun; doğrulayıcı uyarır.
- Yeni soru ya da bölüm eklemek, soruların ya da `content/packs.json`'daki paketlerin sırasını değiştirmek günlük soru seçimini kaydırır; `tests/daily.js` bunu yakalar. Bilinçli yap: `node tests/daily.js --write` ve PR açıklamasına yaz. Var olan sorunun cevaplarını değiştirmek seçimi kaydırmaz.
- Bir içerik işi yalnızca kendi paket dosyasına (`content/packs/<id>.json`) dokunsun; böylece paket branch'leri çakışmaz.
- `genel` (GENEL KÜLTÜR) paketi Krillion veri setinden (CC BY 4.0) türetilmiştir; atıf `content/KAYNAKLAR.md`'dedir, koru. Yeni sorular aynı yöntemle eklenir: İngilizce soruyu birebir çevirme, Türkçeye uyarla, her cevabı doğrula, seviyeleri 1-4'e eşle.
- Kelime sorusu ("sonu -lık ile biten kelime" gibi) için soruya `"exact": true` ekle: bulanık eşleşme kapanır, yazım hatası başka geçerli kelimeye dönüşmez. `genel` paketinin son bölümü "Dil ve Niş Sorular" böyle sorulardır; günlükte diğer sorularla karışık gelir, ayrı bir kategori yoktur.
- Cevap yazımı: yer değiştirme dahil küçük yazım hataları (`nTol`) otomatik düzeltilir; Tolerans: 5-9 harfli anahtarda 1, 10+ harfte 2 hata (4 harf ve altı tam eşleşir). Yazarken yazım hatalı giriş bir cevaba yakınsa cevap kutusunun hemen üstünde küçük konuşma balonunda "bunu mu demek istedin" önerisi çıkar (tıklayınca kutuyu doldurur). İçerme: yazılan, bir cevabın en az iki kelimesiyse ("tükenmez kalem" -> "Basmalı tükenmez kalem") ya da bir cevabın tüm kelimelerini içeriyorsa ("büyük fare kapanı") kabul edilir; tek cevaba işaret etmeli, kelimeler bütün olmalı, `exact` soruda kapalı (`nContain`, `src/match.js`). Eşleşme bulanık sayılır (öneri + iki aşamalı Enter aynı). Öneri varken ilk Enter öneriyi kutuya yazar, ikinci Enter gönderir (öneri yoksa Enter doğrudan gönderir; CEVAPLA düğmesi her zaman gönderir). PAS GEÇ solda, CEVAPLA sağdadır. Sonuç ekranında "Başka cevaplar" listesi yoktur (ürün sahibinin kararı).
- Kelime sorusuna `"sozluk": "lik"` (ya da `"siz"`) eklenirse `content/sozluk/<ad>.txt` içindeki her kelime geçerli cevaptır (elle yazılmış listede olmayanlar 3. seviye sayılır; elle yazılan cevap kendi seviyesini korur). Listeler TDK sözlüğünden `node scripts/tdk-sozluk.js` ile üretilir; yeni liste için betikteki süzgece ekleme yap. Kaynak: `content/KAYNAKLAR.md`.
- Günlük havuzda 4'ten az paket varsa "pakette en çok 2 soru" sınırı kalkar (`CAP`, `src/js/core.js`).
- Paket başlığına `"gunluk": false` konursa (tema paketleri) paket günlük ve SONSUZ havuzuna (`HAVUZ`, `src/js/core.js`) girmez, `CAP` sayımına da katılmaz; yalnızca kendi patikasında (`#paket-<id>`) oynanır: orada bölüm listesi yoktur, her oyunda tüm paketten rastgele 7 soru gelir (en iyi skor paket başına, `S.best[id]`; TEMALAR kartında `REKOR: n m`, en uzun yol, rengi 100/250/400 m'de sarı/turuncu/kırmızı, `rekor`, views.js); soru sayısı 7'nin katı olmak zorunda değil, en az 7. Bölümlü paketlerde (günlük havuzdakiler) her bölüm tam 7 sorudur; doğrulayıcı ikisini de denetler. Böyle paket eklemek geçmiş günleri KAYDIRMAZ (`tests/daily.js` bunu sahte temalarla da sınar). Paket `content/packs.json` sonuna eklenir.
- **Kartlar (FARKLI PATİKALAR, `packCards`, views.js):** hepsi aynı dilde: köşesinden (sırayla sol, sağ) kartın kenarına patilerini koymuş, temanın şapkasını takmış logo tilkisi bakar (`pfox`; şapka `PSAPKA[paket id]`, `Cag.HAT`'tan: tarih kavuk, yemek aşçı; yoksa şapkasız), sonra etiket (`tag`), ad, varsa REKOR, tek cümle (`line`), düğme (`cta`). Soru sayısı, bölüm gibi teknik bilgi yazılmaz. `line` oyunu anlatmaz, oyuncuyu aptal yerine koymaz: kısa, esprili, tek cümle. Tema paketinin (`"gunluk": false`) düğmesi ara sayfa (`#paket-<id>`) olmadan doğrudan oyunu başlatır (`startTema`), ÇIK listeye döner. Yakında kartı da aynı biçimdedir (gri tilki, YAKINDA düğmesi kapalı).
- Paket başlığına `"gizli": true` konursa paket FARKLI PATİKALAR listesinde görünmez; soruları günlük/sınırsız havuzda gelmeye devam eder, `#paket-<id>` rotası açılır (testler kullanır). `genel` böyledir.
- Yeni paket: `id` ASCII ve tireli olsun (`#paket-<id>` rotası olur); dosyası `content/packs/<id>.json`, id'si `content/packs.json` listesinin sonuna; paket ikonu için `ICON` haritasına eşleşen anahtar ekle (`src/js/core.js`, `packIcon`), yoksa top ikonu görünür.

Her içerik değişikliğinden sonra: `npm run validate`. Hata 0 olmalı; uyarıları oku (çok yakın anahtarlar bulanık eşleşmeyi belirsiz yapabilir, kimse yanlış cevaba eşlenmez ama bulanık eşleşme çalışmaz).

## Kod kuralları

- **Türkçe harf kuralı:** büyük/küçük harf için her zaman `toLocaleUpperCase('tr-TR')` / `toLocaleLowerCase('tr-TR')` kullan; `toUpperCase()` "TURISTI" gibi yanlış çıktı verir.
- Pixel yazı tipinde `→ ← ∞` glifleri yok; oklar için `>` `<` (HTML'de `&gt;` `&lt;`) kullan. Emoji yalnızca paylaşım karelerinde.
- Yazı tipleri `latin` **ve** `latin-ext` alt kümeleriyle gömülmeli; yalnızca `latin` ile ğ ş İ görünmez.
- Kullanıcı girdisi ve veri `esc()` ile kaçırılmadan `innerHTML`'e yazılmaz.
- Rotalar yalnızca düz `#ad`; `#/yol`, sorgu dizesi yok. Ayrılmış adlar: settings, sidebar, customize, upgrade, downloads, comment-*.
- `localStorage` anahtarı `nadir.v1`; her erişim `try/catch` içinde. Şemayı değiştirirsen eski kayıtlar yüklenmeli. Ayarlar `opt` alanındadır (`low`, `link`, `veri`); eksik anahtar varsayılanla dolar, eski kayıttaki fazla anahtarlar (`fix`, `clr`) yok sayılır. Ses `sound` alanında kalır. Anonim cihaz kimliği `cihaz` alanında (Kayıtları sil onu da siler).
- Günlük soru seçici (`pickSeven`, tohum `'nadir|'+tarih`) değişirse geçmiş günler değişir: değiştirme.
- Yolculuk numarası: 10 Aralık 2026 = YOLCULUK #1 (`DAY1`, `src/js/views.js`); değiştirme. Sınırsız mod oyunda SINIRSIZ PATİKA adıyla görünür (ana sayfada altında açıklama yok) (kod adı `sinirsiz` aynı). Ana sayfada ARŞİV = eski patikalar (`#arsiv`), FARKLI PATİKALAR (`#paketler`).
- Dış istek yok (fetch/CDN yok). Tek HTML dosyası kalmalı. Tek istisna cevap toplama: `sendRecord` (`src/js/core.js`) her soru sonunda bir `navigator.sendBeacon` gönderir; yalnızca `UC` doluysa, sayfa `UC` ile aynı alan adındaysa ve VERİ PAYLAŞIMI açıksa. Sayfa sunucudan yalnızca `seviye.json` okur (`seviyeYukle`, aynı koşul: `ucOn()`; VERİ PAYLAŞIMI'ndan bağımsız, kişisel veri göndermez); okunamazsa içerik seviyeleri kalır. **`UC` boş kalır**: KVKK aydınlatma metni hukukçuya onaylatılıp site `tilkigame.com`a taşınmadan doldurma. Kayıt biçimi değişirse `server/api/ortak.php` (`kayitDogrula`) ve `tests/toplama.py` birlikte güncellenir.
- Hareket: **animasyonlar her zaman açıktır, kapatma seçeneği yoktur** (ürün sahibinin kararı). Sistemin `prefers-reduced-motion` ayarı bilinçli olarak yok sayılır; CSS'te reduce kuralı, ayar ya da düğme ekleme. `reduced()` eski çağrılar için sabit `false` döner. Çark panelindeki DÜŞÜK GÜÇ MODU animasyonları kapatmaz; yalnızca arka planı hafifletir (daha az piksel, ~25 kare/sn, daha az parçacık). Tilki ve soru animasyonları açık kalır.
- Soru gelince önce 3 sn okuma payı (`READSEC`: oyuncuya görünmez, çubuk dolu, sayı 25'te bekler; süre işlemez, cevap yazılabilir; yeni kart bu sırada gelir), sonra 25 sn süre (`QSEC`); çubuk ve sayı süre azaldıkça yeşilden sarıya, kırmızıya geçer (HSL tonu 145 > 0). Cevap toplama süresi (`sure`) okuma payında 0'a sabitlenir (sunucu negatifi reddeder). Süre dolunca yazılmış cevap gönderilir, yoksa 0 puan (`timeout`). Soru ekranı sayfaya sığar, kaymaz (`body.qview`): üstte HUD (solda logonun altında küçük ÇIK; ortada soru noktaları, SORU n / 7, altında PUAN kutusu; altında başlık · tarih · bölge/çağ adı `#hZone`; YOL kutusu yok), hiçbir öğe üst üste binmez (`tests/yol.py` 3 ekranda ölçer), patikanın üstünde soru kartı, patikada tilki, patikanın altında cevap kutusu (süre çubuğu hemen üstünde), en altta yol ölçer. SONRAKİ SORU'da tilki seviyeye göre ilerler (pas/süre doldu yavaş yürür, yaygın yürür, üst seviyeler giderek hızlı); kamera gecikmeli izler, tilki ortaya döner; cevaplanan kart sola akar, yenisi sağdan gelir, kenarlarda solar (`mask-image`); yol, ölçer ve arka plan tilkiyle aynı sürede artar (`G.trav`). Yol/süre/yürüyüş `GO` tablosundadır (`src/stage.js`; pas 1.05, çok nadir 2.8, editörün seçimi 3.4 ekran: pas en az bir ekran gider ki eski kart çıksın); nadir ve çok nadirde kamera daha geride kalır (`lead`). Odak halkası görünür kalmalı. Yatay kaydırma olmamalı (420 px'te dene).
- Tek tema: **TİLKİ** (gece ormanı, koyu yeşil zemin, turuncu tilki, sarı ateşböcekleri). Renkler `:root` jetonlarından (`--acc` turuncu vurgu). Seviye adları `content/nadirlik.json` > `adlar`dan gelir (şu an Sis listede yok, Yaprak yaygın, Böğürtlen tanıdık, Mantar nadir, Ateşböceği çok nadir, Albino Tilki editörün seçimi); kodda ya da testte adı elle yazma; kazanılan metreler patikada gidilen **yol** olur (`MET`: 0/20/40/75/100/200 m; puan = yol, `PTS = MET`; 0–`ALT_TOP`=700 m = 7 x Ateşböceği, Albino Tilki ölçeri aşabilir): yol sayısı yol ölçerin solunda (`#hDist`), ekranın en altında soldan (başlangıç) sağa (bitiş) ince yol ölçeri (`#rkm`), arka plan GECE (0) > ŞAFAK > SABAH > ÖĞLE. Manzara eğrisi yol ölçerden ayrıdır (`SCENE_TOP` = 600, üs `SCENE_G` = 1, tersi `altM`): bölgeler eşit aralıklı, 200 m şafak, 400 m sabah, 600 m öğle. Yol ölçerde bu üç sınır çentiktir, sonuç haritasındaki bölge çizgileri de `altM`'den gelir. Oyunun dili yolculuk/macera ("YOLA ÇIK"), tırmanış/rakım değil. Yol değeri `depth` alanında saklanır (kayıt şeması aynı). İpucu kutusu yok.
- Marka Tilki oldu ama teknik adlar eski kaldı: `localStorage` anahtarı `nadir.v1` ve günlük seçim tohumu `'nadir|'+tarih` DEĞİŞMEZ (kayıtlar ve geçmiş günler bozulmasın).

## Nadirlik (gerçek seviye algoritması)

Kod: `server/api/nadirlik.php` (saf fonksiyonlar, testleri `server/test.php`). Ayarlar: `content/nadirlik.json`. Gece işi: `server/api/gece.php`.

- **Oy:** her cihazın bir sorudaki **ilk doğru** cevabı, tüm modlarda (günlük, eski patika, farklı patika, sınırsız), tüm zamanlar. `oy` tablosu, PRIMARY KEY (soru, cihaz). Yanlış/boş deneme oy değildir; çok denemeli tahmin gelse de kural değişmez. Ham kayıt temizliği `oy`'a dokunmaz.
- **Yalıtım:** oy ve seviye `(soru kimliği, cevap anahtarı)` ile tutulur. Aynı cevap başka soruda ayrı sayılır. Aynı soru hem günlük patikada hem paket patikasında aynı kimlikle tek veridir.
- **Cevap anahtarı** = `nKey(görünen ad)`. Görünen adı değiştirmek o cevabın oylarını ve seviye geçmişini sıfırlar (takma ad eklemek sıfırlamaz).
- **Pay** = cevabın oyu / o sorunun listedeki doğru cevaplarına verilen oyların toplamı (kilitliler dahil). Hedef seviye `esikler` ile: pay >= 0,10 > 1, >= 0,03 > 2, >= 0,005 > 3, altı 4.
- **Eşik:** sorunun toplam oyu `minCihaz` (100) altındaysa o sorunun hiçbir seviyesi değişmez.
- **Adım:** her gece bir cevap hedefe doğru en çok `adim` (1) basamak gider.
- **Günde bir kez:** gece işi İstanbul gününe bağlıdır (`calisma` tablosu). Aynı gün ikinci çalıştırma seviyeleri değiştirmez. Tümü tek transaction: ya hepsi değişir ya hiçbiri.
- **Kilit:** `"1!:Ad"` cevabı o seviyede tutar (çok bilinen ama az yazılan cevap nadir görünmesin diye). Gece işi kilitliye dokunmaz, oyun da `seviye.json`'u kilitliye uygulamaz. `"5:Ad"` (editörün seçimi) her zaman kilitlidir (`cevaplar.json`: `[5, 1]`); kayıtta seviye 5 olabilir.
- **Başlangıç:** içerik dosyasındaki seviye başlangıçtır. Algoritma bir cevabı bir kez değiştirdiyse `seviye` tablosundaki değer geçerlidir; içerikte seviyeyi elle değiştirmek onu ezmez, zorlamak için kilit kullan.
- **Oyuncu tarafı:** kaydedilmiş sonuçlar değişmez; eski patika yeniden oynanınca güncel seviyeler kullanılır. GitHub Pages'te (`ucOn()` false) içerik seviyeleri kullanılır, oyun tam oynanır.
- **Seviye adları** yalnızca `content/nadirlik.json` > `adlar`dan gelir (rozet, testler). Sonuç ekranındaki süs cümleleri (`SLOG`) sabit metindir, ad değişince değişmez.
- Algoritma kuralı değişirse: `nadirlik.php` + `server/test.php` + bu bölüm birlikte güncellenir.

## Yayın

- **GitHub Pages:** `main`'e her push `.github/workflows/pages.yml` ile derlenip https://metehancill.github.io/tilki/ adresine yayınlanır.
- **Claude artifact (özel kopya):** `slug 7423bcd2-1ba8-4ccd-be1a-c87312d94a2b`, yalnızca sahibine açık. Güncellemek için önce yerelde `npm run build`, sonra `publish_files` (`dist/index.html` → `index.html`, `base_version` = son sürüm; `get_artifact` ile öğren).
- **Cevap toplama + nadirlik sunucusu (Turhost, henüz kurulmadı):** adım adım kurulum `server/README.md`. `UC` doldurulmadan önce: gerçek SSL sertifikası (şu an kendinden imzalı), hukukçu onaylı KVKK metni ve oyunda görünür bir bilgi notu. Gönderim yalnızca sayfa ile `UC` aynı alan adındayken olur: oyun da Turhost'a (`public_html/index.html`) taşınmalı ya da `ucOn` değişmeli. `www.tilkigame.com` hem bu koşulu hem sunucunun `origin` kontrolünü geçmez (www'yi köke yönlendir).

## Git

- `main`: korumalı, yayına hazır. Doğrudan push yok; PR + 1 onay + yeşil CI (`check`, `browser`).
- `pack/<id>` (futbol, cevrimici, mavi-ekran, nota-kutusu): paketin birleştirme branch'i; `main`'e PR ile girer, `main`'den düzenli güncellenir (PR ile). Korumalı: PR + yeşil CI.
- `<ad>/<konu>` (ör. `recep/futbol-lakaplar`): kısa ömürlü içerik branch'i; `pack/<id>`'den açılır, oraya PR ile girer, birleşince silinir.
- `feat/<konu>`, `fix/<konu>`: motor/arayüz işi; `main`'den açılır, `main`'e PR.
- Kişi başına kalıcı branch açma. Korumalı branch'lere doğrudan commit/push yapma: önce uygun iş branch'ini aç.
- Commit mesajı: `tür(kapsam): özet`, Türkçe (`icerik`, `feat`, `fix`, `docs`, `test`, `ci`, `chore`).
- Commit öncesi: `npm run check`.
- Claude'un yaptığı commit'lerin sonuna sistemin istediği `Co-Authored-By` satırını ekle.
- İşe başlamadan önce: `git switch main`, `git pull`, sonra iş branch'ini aç. Başka bir bilgisayarda devam edilen branch'te önce `git pull`.
- PR açmadan önce: `git fetch` ve `git merge origin/main`; çakışma varsa yerelde çöz.
- Arayüz işi (`src/template.html`, `src/css/`, `src/js/`, `src/stage.js`): aynı DOSYAYA dokunan tek PR açık olsun; farklı dosyalardaki işler (ör. `result.js` ile `game.js`) paralel yürüyebilir. Yeni büyük özellik yeni dosyaya (ör. `src/js/basarim.js`, `src/template.html`e INC satırı ekle; sıra o satırların sırasıdır). İçerik işi (`content/packs/<id>.json`) paralel yürüyebilir, çünkü her paket kendi dosyasında.
- Başka bir açık PR'a bağlı iş, ya o PR birleşince `main`'den açılır ya da o PR'ın branch'inden açılıp PR açıklamasında belirtilir.
- PR'lar küçük tutulur ve mümkünse aynı gün incelenir. Bekleyen PR çakışma biriktirir.
- Claude yeni bir işe başlamadan önce açık PR'ları ve dokundukları dosyaları kontrol eder (`gh pr list`, `gh pr diff <no> --name-only`). Çakışacaksa kullanıcıyı uyarır.
