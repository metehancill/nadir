# NADİR — Oyun Tasarım Belgesi (GDD)

Sürüm: 0.1.0 · Tarih: 2026-12-10 · Durum: oynanabilir ilk sürüm yayında (özel artifact)

## 1. Özet

**Tilki** (eski çalışma adı Nadir), Türkçe bir 8-bit günlük sözcük oyunudur. Oyuncuya soru sorulur, tek bir cevap yazar. Herkesin aklına gelen cevap az, az kişinin aklına gelen cevap çok puan kazandırır. Puanla birlikte kazanılan metre (rakım) artar; oyuncu gece ormanından şafaktan ve sabahtan geçip güneşli zirveye tırmanır, arka plan rakıma göre karanlıktan aydınlığa değişir. Tilki popup'ın yanında buddy olarak durur: beklerken uyur, cevaba göre yürür, koşar ya da depar atar. Her soruya 25 saniye verilir (önceki tema derin deniz dalışıydı).

İlham: Krillion (günlük, nadir cevap ödüllendiren sözcük oyunu). Nadir; ad, logo, metin ve içerik olarak bağımsız bir yorumdur. Krillion'un adı, kelime işareti ve metinleri kullanılmaz. Altbilgide "esinlenen, resmi olmayan hayran yapımı" notu bulunur.

- Tür: günlük bulmaca / sözcük-bilgi oyunu
- Platform: mobil öncelikli statik web sayfası (tek HTML dosyası)
- Dil: Türkçe
- Hedef kitle: Türk popüler kültürünü, sosyal medyayı ve futbol dilini bilen genel kitle
- Oturum süresi: günlük dalış ~2–4 dk

## 2. Tasarım sütunları

1. **Nadir olan kazanır.** Doğru cevap yetmez; ilk akla gelmeyen doğru cevap daha değerlidir.
2. **Hata yok.** Listedeki her cevap gerçekten geçerli olmalıdır. Emin olunmayan cevap listeye girmez.
3. **Türkçe önce.** Türkçe karakter, büyük/küçük harf, noktalı/noktasız i, argo ve jargon doğal çalışır.
4. **Her gün aynı sorular.** Günlük dalış herkese aynıdır; sonuç paylaşılabilir.
5. **Piksel dünyası.** 8-bit görünüm ve ses, gece ormanı teması.

## 3. Çekirdek döngü

1. Oyuncu bir mod seçer (günlük, paket bölümü, sınırsız, arşiv).
2. 7 soru sırayla gelir. Her soruda tek cevap yazılır ya da pas geçilir.
3. Cevap eşleştirilir; seviye, puan, derinlik ve "başka cevaplar" ipuçları gösterilir.
4. 7. sorudan sonra sonuç ekranı: toplam derinlik, puan (en çok 70), rütbe, her sorunun seviyesi, paylaşım metni.
5. Sonuç günlüğe işlenir; nadir bulunan cevaplar "dalış defteri"nde birikir.

## 4. Puanlama

| Seviye | Ad | Puan | Derinlik | Renk |
|---|---|---|---|---|
| 0 | Listede yok / pas | 0 | +0 m | gri `#6b7a99` |
| 1 | Yaygın | 1 | +10 m | mavi `#4aa3ff` |
| 2 | Tanıdık | 3 | +30 m | yeşil `#3ddc84` |
| 3 | Nadir | 6 | +60 m | sarı `#ffd23f` |
| 4 | Çok nadir | 10 | +100 m | kırmızı `#ff5d73` |

- Tek oyunda en çok 70 puan, 700 m.
- Seviyeler **editoryal tahmindir**, oyuncu verisinden gelmez (bkz. §13 yol haritası).
- Rütbeler (puana göre): 0 Sığ Su Turisti · 10 Şnorkelci · 20 Dalgıç · 30 Denizaltı Çırağı · 40 Derin Su Kaptanı · 50 Abis Avcısı · 60 Nadir Ustası.
- Paylaşım karesi: ⬛ 0, 🟦 1, 🟩 2, 🟨 3, 🟥 4.

## 5. Modlar ve ekranlar

| Rota (hash) | Ekran | Not |
|---|---|---|
| `#ana` | Ana sayfa | tam ekran manzara üstünde tek kutu (başlık, tek satır anlatım, tarih), tek büyük düğme (Günlük Patikaya Gir), altta üç küçük bağlantı: Eski Patikalar, Farklı Patikalar, Sınırsız. Düğmeye basınca sayfa sağa kayar, oyun soldan gelir |
| `#paketler` | Farklı Patikalar | konu paketleri: 4 paket + 2 "yakında" kartı |
| `#paket-<id>` | Paket ayrıntısı | bölüm listesi, en iyi skor |
| `#oyun` | Oyun / sonuç | oyun yoksa ana sayfaya döner |
| `#arsiv` | Eski Patikalar | son 30 günün günlük patikaları, oynanabilir |
| `#gunluk` | Günlüğüm | istatistik, bulunan nadir cevaplar, son oyunlar |
| `#ayarlar` | Kayıtlar | kayıtları sil (çift tıkla onay). Ayarlar sağ üstteki çark panelindedir: SES, DÜŞÜK GÜÇ MODU, CEVAP DÜZELTME (yazım hatalı cevabı puanlamadan önce sorar, varsayılan açık), REDDEDİLEN GİRİŞİ TEMİZLE, PAYLAŞIM BAĞLANTISI; altında sayfa listesi |
| `#sss` | SSS | puanlama, liste, yazım toleransı, depolama |

- **Günlük dalış:** 7 soru, İstanbul tarihine göre sabit tohumla seçilir. Gün için ilk tamamlanan sonuç kaydedilir, tekrar oynanabilir.
- **Paket bölümü:** bir bölümün 7 sorusu sırayla gelir; bölüm başına en iyi skor tutulur.
- **Sınırsız:** tüm havuzdan rastgele 7 soru.
- **Arşiv:** aynı seçici geçmiş tarihlerle çalışır.
- **Yakında (devre dışı):** Parti, Arkadaşlar, Yemek ve Mutfak paketi, Şehirler ve Coğrafya paketi.

Rota kuralı: artifact ortamı yalnızca düz `#ad` hash'ine izin verir (`#/yol`, `?q=` yok); `settings`, `sidebar`, `customize`, `upgrade`, `downloads`, `comment-*` adları ayrılmıştır.

## 6. Soru seçimi

- Günlük tohum: `'nadir|' + 'YYYY-MM-DD'` (Europe/Istanbul). `xmur3` ile karma, `mulberry32` ile üretici, Fisher-Yates karıştırma.
- Karıştırılmış havuzdan 7 soru alınır; **bir paketten en çok 2 soru**.
- Bu algoritma değişirse geçmiş günlerin soruları da değişir (arşiv ve kayıtlı sonuçlar uyuşmaz). Değiştirme.
- Havuza soru eklemek bile günlük seçimi kaydırır. Yayına alınmış günlük dalışlar için bunu bilerek yap.
- Havuz sırası: `content/packs.json`'daki paket sırası, paket içinde bölüm ve soru sırası. `tests/daily.js` 426 günlük seçimi kayıtlı fixture ile karşılaştırır; kayma CI'da kırmızı olur.

## 7. Cevap eşleştirme

Kod: `src/match.js` (sayfada ve doğrulama betiğinde aynı kod).

1. `nFold`: `tr-TR` küçük harfe çevirir; ı→i, ğ→g, ş→s, ç→c, ö→o, ü→u, aksanları atar, harf/rakam dışını boşluğa çevirir.
2. `nKey`: boşlukları da siler. Böylece `ali sami yen` = `AliSamiYen`, `G.O.R.A.` = `gora`, `4-4-2` = `442`.
3. Tam eşleşme: cevabın adı, takma adları ve otomatik soyadı takma adı.
4. Bulanık eşleşme (tam eşleşme yoksa): giriş ≥5 karakter; anahtar uzunluğu ≥6 için 1, ≥12 için 2 harf toleransı (Levenshtein). Birden fazla cevap eşit uzaklıktaysa eşleşme **yapılmaz**.
5. `names:true` sorularda çok sözcüklü adın son sözcüğü (≥4 harf, soruda başka yerde kullanılmıyorsa) otomatik takma ad olur.
6. Kısmi/içerme eşleşmesi yoktur (ör. `hakan` iki oyuncuyu karıştırır).

Listede olmayan geçerli cevap 0 puan alır ve oyuncuya bunun söylendiği bir mesaj gösterilir.

## 7a. Sonuç ekranı ve ipuçları

Cevaptan sonra "Başka cevaplar" altında her seviyeden birer örnek gösterilir (seçim soruya göre sabit, rastgele değil).

## 8. İçerik

Dosyalar: `content/packs/<paketId>.json` (her biri tek paket) ve paket sırasını sabitleyen `content/packs.json` (sıra günlük seçimi belirler, bkz. §6). Ayrıntılı yazım kuralları `CLAUDE.md` içindedir.

### Cevap biçimi
`"seviye:Görünen Ad|takma ad|takma ad"` — örnek: `"3:Doksana takmak|doksana taktı"`.

### Paketler (v0.1.0): 4 paket × 2 bölüm × 7 soru = 56 soru, 1146 cevap

| Paket | Kimlik | Renk | Bölümler |
|---|---|---|---|
| FUTBOL AĞZI (Süper Lig ve tribün dili) | `futbol` | `#3ddc84` | Tribün Dili · Teknik Direktör Masası |
| ÇEVRİMİÇİ (Sosyal medya ve internet) | `cevrimici` | `#3fd0ff` | Akış · Trend Avı |
| MAVİ EKRAN (Dizi, film, televizyon) | `mavi-ekran` | `#ff6fb1` | Mavi Ekran · Beyaz Perde |
| NOTA KUTUSU (Türkçe müzik) | `nota-kutusu` | `#ffd23f` | Radyo Dinlemek · Müzik Kutusu |

### Seviye atama ilkesi
- 1 Yaygın: soruyu duyan çoğu kişinin ilk akla getireceği cevap.
- 2 Tanıdık: bilinen ama ilk akla gelmeyen.
- 3 Nadir: ilgilisinin bildiği, az kişinin aklına gelen.
- 4 Çok nadir: uzman bilgisi, eski/tarihî ya da küçük örnek.

### İçerik kuralları
- Kalıcı (evergreen) bilgiler: güncel teknik direktör, sezon şampiyonu, transfer, bu haftanın fenomeni gibi çabuk eskiyen sorular yok.
- Şarkı sözü, şiir ya da kitap/makale alıntısı yok; yalnızca eser/başlık adları.
- Küfür ve hakaret yok. Siyasi yönü olan sorular yok; haber siteleri listesi nötr tutulur.
- Her cevap gerçekten geçerli olmalı. Emin değilsen listeye alma.
- Yaşayan ya da güncel kişilerde yalnızca bilinen kamusal mesleki bilgi.

## 9. Sanat yönü

- Zemin: gece ormanı koyu yeşili (`--bg #06110d`), turuncu vurgu (`--acc #ff8a3d`), yanıp sönen sarı ateşböcekleri, 4 px koyu çerçeveli paneller, `4px 4px 0 #000` gölge.
- Renk jetonları: `--cyan #3fd0ff`, `--yellow #ffd23f`, `--pink #ff6fb1`, `--green #3ddc84`, `--red #ff5d73`, `--blue #4aa3ff`.
- Yazı tipleri: başlık/etiket **Press Start 2P**, gövde **VT323**. İkisi de `latin` + `latin-ext` alt kümeleriyle **base64 woff2** olarak sayfaya gömülür; Türkçe karakterler (ğ Ğ ş Ş İ ı) yalnızca iki alt küme birlikte olunca görünür. Fontlarda `→ ←` yok: oklar `>` ve `<` ile yazılır.
- Sprite'lar: `pix()` ile harf haritasından SVG üretilir (`shape-rendering: crispEdges`): tilki maskot (TİLKİ), gece ormanı sahnesi (`scene()`), paket ikonları (top, ekran, TV, nota), kilit.
- Tek tema (koyu); açık tema yok.
- Mobil öncelikli, 420 px'te tek sütun, ≥720 px'te paketler iki sütun. Yatay kaydırma yok.
- Hareket: baloncuklar ve derinlik çubuğu `steps()` ile; `prefers-reduced-motion` açıksa hepsi kapanır.

## 10. Ses

WebAudio ile üretilen kısa kare dalga bip'leri: tık, seviyeye göre yükselen ikili/üçlü ton, 0. seviyede alçak testere dalgası. Yalnızca kullanıcı tıklamasından sonra çalar; Ayarlar'dan kapatılır; hata olursa sessizce atlanır.

## 11. Kalıcılık (localStorage)

Anahtar: `nadir.v1`. Değer (JSON):

```
{ sound: bool,
  daily: { "YYYY-MM-DD": { score, depth, tiers:[7], ans:[[girdi, ad, seviye] x7] } },
  best:  { "<paketId>:<bölümNo>": { score, depth } },
  games: [ { label, score, depth, tiers } ]   // son 60
  found: { "<soruId>": [nadir/çok nadir cevap adları] },
  nGames: sayı }
```

- Tüm okuma/yazma `try/catch` içindedir; depolama yoksa oyun çalışır, kayıt tutulmaz.
- Şema değişirse eski kayıtlar yüklenmeye devam etmeli: anahtarları koru ya da dönüştür.
- Soru kimliği: `<paketId>:<bölümNo>:<soruNo>`.

## 12. Teknik kısıtlar (artifact ortamı)

- Tek, kendi kendine yeterli HTML; yalnızca izin verilen CDN'ler dışarıdan yüklenebilir (bu proje hiçbirini kullanmaz).
- `alert/confirm/prompt`, indirme, pano **okuma** ve çoğu tarayıcı API'si engelli. Pano **yazma** yalnızca tıklama içinden ve hatası yakalanarak kullanılır.
- Form gönderimi yok (submit `preventDefault`).
- Ağ istekleri (fetch) kapalı: veri sayfaya gömülü.
- Statik barındırmaya (GitHub Pages, Netlify vb.) taşınırken bu kısıtların hiçbiri gerekmez.

## 13. Yol haritası (öneri)

**Kısa vade**
- Cevap listelerini genişletmek ve her paketi bir uzmanla gözden geçirmek ("listede yok" oranını düşürür).
- Şener Şen sorusu gibi kısa listeleri (7 cevap) büyütmek.
- Yeni paketler: Yemek ve Mutfak, Şehirler ve Coğrafya (kartları hazır, "yakında").
- Bölüm başına soru sayısını artırmak (Krillion'da paket başına 30 bölüm var).

**Orta vade**
- Gerçek nadirlik: cevapları sunucu tarafında toplayıp seviyeleri oyuncu verisinden hesaplamak.
- Kullanıcı önerisi: "Bu cevap listede olmalı" bildirimi.
- Hesaplar ve arkadaşlar, parti modu, cihazlar arası kayıt geri yükleme.
- PWA (çevrimdışı oynama), paylaşım için görsel kart.

**Uzun vade**
- Müzik paketi için licensed/özgün chiptune müzik, daha zengin ses efektleri.
- Haftalık/aylık etkinlik paketleri.

## 14. Riskler

| Risk | Önlem |
|---|---|
| Seviyeler tahmin, oyuncuyu "haksız" hissettirebilir | SSS'de açıkça belirtilir; ileride gerçek veri |
| Listede olmayan doğru cevap | 0 puan + açık mesaj; listeleri genişlet |
| İçerikte olgu hatası | Cevapları doğrula; belirsizse çıkar |
| Telif | Sözler/alıntı yok; marka ve metinler özgün |
| Günlük seçimin kayması | Algoritmayı ve havuz sırasını bilinçli değiştir |
