# Nadirlik sistemi: tanım belgesi

| | |
|---|---|
| Belge sürümü | 1 (taslak) |
| Onay durumu | Ekip onayı bekliyor. Onaylanana kadar hiçbir bölüm uygulanmaz. |
| İlgili belgeler | `docs/GDD.md` (§4 puanlama, §6 soru seçimi, §11 kalıcılık), `CLAUDE.md`, `src/match.js` |
| Değişiklik kuralı | Bu belgedeki bir kural değişirse önce bu belge güncellenir, sonra kod. Belge ile kod çelişirse belge geçerlidir ve kod düzeltilir. |

Bu belge, konuşma geçmişi bilinmeden okunup uygulanabilecek biçimde yazılmıştır. Belirsiz kalan her nokta §15'te "açık soru" olarak listelenir; orada olmayan bir konuda tahmin yürütülmez, belge güncellenir.

## 1. Amaç ve kapsam

Oyunda her cevabın bir **seviyesi** vardır (1 yaygın, 2 tanıdık, 3 nadir, 4 çok nadir; GDD §4). Sürüm 0.1.0'da seviyeleri yalnızca içerik dosyasını yazan kişi belirler. Bu sistem:

1. Oyuncuların günlük dalışta verdiği cevapları anonim olarak toplar.
2. Belirli aralıklarla her cevabın kaç oyuncu tarafından verildiğini hesaplar.
3. Bu oranlara göre yeni seviyeler hesaplar ve bir **anlık görüntü** dosyasına (`content/rarity.json`) yazar.
4. Listede olmayan ama oyuncuların yazdığı girdileri bir **eksik cevap raporunda** toplar.
5. Değişiklikleri doğrudan yayına almaz; her güncelleme bir PR olarak gelir ve editör onaylar.

Kapsam dışı: hesap/giriş, arkadaş listesi, canlı çok oyunculu mod, puanlama değerlerinin (1/3/6/10 puan) değiştirilmesi, `pickSeven` günlük soru seçici.

## 2. Terimler

| Terim | Tanım |
|---|---|
| Editör | `content/` üzerinde PR onaylama yetkisi olan kişi (`.github/CODEOWNERS`). |
| Soru | `content/packs/<paket>.json` içindeki bir `prompts[]` öğesi. |
| Soru kimliği (`kimlik`) | Her soruya elle verilen, kalıcı, ASCII kimlik (§4). |
| Cevap | Bir sorunun `a[]` dizisindeki bir satır: `"seviye:Görünen Ad\|takma ad"`. |
| Cevap anahtarı | `nKey(Görünen Ad)`. Bir cevabın bu sistemdeki kimliği. |
| `nKey` | `src/match.js` fonksiyonu: metni `tr-TR` ile küçültür; â ä → a, î ï → i, û ú → u, é → e, ı → i, ğ → g, ş → s, ç → c, ö → o, ü → u; kalan aksanları siler; harf ve rakam dışındaki her şeyi ve tüm boşlukları siler. Örnek: `BEŞİKTAŞ` → `besiktas`, `Ali Sami Yen` → `alisamiyen`, `G.O.R.A.` → `gora`. |
| Kayıt | Bir oyuncunun bir soruya verdiği tek cevap için sunucuya gönderilen veri (§6). |
| Cihaz kimliği | Tarayıcıda üretilen, kişiyle bağı olmayan rastgele kimlik (§6.2). |
| Editör seviyesi | Cevap satırının başındaki sayı (1–4). |
| Etkin seviye | Oyunun o an puanlamada kullandığı seviye (§9). |
| Anlık görüntü | Bir hesaplama turunun sonucu: her cevap için hesaplanan seviye ve oran (§8). |
| Yürürlük tarihi | Bir anlık görüntünün günlük dalışta kullanılmaya başlandığı İstanbul tarihi (§9). |
| İstanbul tarihi | `Europe/Istanbul` saat dilimindeki `YYYY-MM-DD` tarihi (oyunun günlük seçimiyle aynı, GDD §6). |
| Pencere | Hesaplamada dikkate alınan son `pencereGun` günlük kayıtlar. |

## 3. Ayar dosyası

Tüm sayısal değerler tek dosyadadır: `content/rarity.config.json`. Kodda bu değerlerin sabit kopyası bulunmaz; her betik ve sayfa bu dosyayı okur (sayfa derlemede gömülü hâlini okur).

```json
{
  "uc": "",
  "guncellemeSaati": 24,
  "pencereGun": 90,
  "minOyuncu": 100,
  "onAgirlik": 200,
  "basamakSiniri": 1,
  "esikler": [0.10, 0.03, 0.005],
  "onPay": { "1": 0.20, "2": 0.06, "3": 0.015, "4": 0.004 },
  "olcekCevap": 15,
  "olcekTavan": 3,
  "hamKayitGun": 90,
  "eksikMinCihaz": 3
}
```

| Anahtar | Tür ve izin verilen aralık | Anlamı |
|---|---|---|
| `uc` | metin; boş ya da `https://` ile başlayan URL | Kayıtların gönderileceği uç nokta. Boşsa sayfa hiç kayıt göndermez (ör. artifact derlemesi, yerel deneme). |
| `guncellemeSaati` | tam sayı, 1–168 | İki hesaplama turu arasındaki en az süre (saat). §10.2'deki zamanlayıcı bu değeri okur. |
| `pencereGun` | tam sayı, 7–365 | Hesaplamaya giren kayıtların yaş sınırı (gün). |
| `minOyuncu` | tam sayı, 1–100000 | Bir soruda pencere içindeki oyuncu sayısı (`n`) bunun altındaysa o sorunun seviyeleri değişmez ve oran gösterilmez. |
| `onAgirlik` | tam sayı, 0–100000 | Editör seviyesinin kaç oyuncu değerinde sayılacağı (§7, `k`). |
| `basamakSiniri` | tam sayı, 1–3 | Bir turda bir cevabın seviyesi en çok kaç basamak değişebilir. |
| `esikler` | 3 sayılık dizi, azalan sırada, her biri 0 ile 1 arasında | Seviye 1/2, 2/3, 3/4 sınırları (oran). |
| `onPay` | 1–4 anahtarlı nesne, değerler 0 ile 1 arasında | Editör seviyesinin varsayılan oran karşılığı (§7, `p0`). |
| `olcekCevap` | tam sayı, 1–1000 | Az cevaplı soru ölçeği için referans cevap sayısı (§7.3). |
| `olcekTavan` | sayı, 1–10 | Eşik ölçeğinin üst sınırı (§7.3). |
| `hamKayitGun` | tam sayı, `pencereGun` ve üzeri | Ham kayıtların sunucuda tutulduğu gün sayısı. |
| `eksikMinCihaz` | tam sayı, 1–1000 | Eksik cevap raporunda "öneri" sayılmak için gereken en az farklı cihaz sayısı (§11). |

`npm run validate` bu dosyayı denetler: anahtar eksikse, fazladan anahtar varsa, tür ya da aralık yanlışsa hata verir (çıkış kodu 1).

Değişiklik örneği: seviyeleri 6 saatte bir hesaplamak için yalnızca `"guncellemeSaati": 6` yazılır ve PR açılır. Başka dosya değişmez.

## 4. İçerik dosyası değişiklikleri

### 4.1 Kalıcı soru kimliği

Sürüm 0.1.0'da sayfa, soru kimliğini sıradan üretir: `paketId:bölümİndeksi:soruİndeksi` (0'dan başlar, `src/template.html`). Araya soru eklenince bu kimlikler kayar; toplanan veri yanlış soruya yazılır. Bu yüzden nadirlik sistemi sıra kimliğini **kullanmaz**.

Her soruya `kimlik` alanı eklenir:

```json
{ "kimlik": "turk-dizisi", "q": "Bir Türk dizisi yaz.", "a": ["1:Ezel", "..."] }
```

Kurallar:
- Biçim: `^[a-z0-9]+(-[a-z0-9]+)*$`, en çok 40 karakter.
- Tüm paketlerde benzersiz.
- Bir kez verildikten sonra değiştirilmez ve silinen bir sorunun kimliği başka soruya verilmez.
- Soru metni (`q`) düzeltilirse kimlik aynı kalır; sorunun anlamı değişirse yeni soru ve yeni kimlik açılır.
- `npm run validate`: kimlik eksik, biçimi yanlış ya da yinelenmişse hata.

Sıra kimliği (`S.found` anahtarları, GDD §11) olduğu gibi kalır; localStorage şeması bu yüzden bozulmaz. `kimlik` eklemek soruların sırasını değiştirmez, dolayısıyla günlük seçim kaymaz (`tests/daily.js` aynı kalmalıdır).

### 4.2 Cevap satırına iki işaret

Cevap satırının dil bilgisi şöyle genişler:

```
<seviye>[<işaret>]:<Görünen Ad>(|<takma ad>)*
seviye  = 1 | 2 | 3 | 4
işaret  = "!" | "="
```

| İşaret | Örnek | Anlamı |
|---|---|---|
| yok | `"2:Çukur"` | Seviye sistem tarafından güncellenebilir. Editör seviyesi başlangıç tahminidir. |
| `!` (bariz) | `"1!:Galatasaray\|gs"` | Cevap her zaman seviye 1'dir. Yalnızca seviye 1 ile kullanılır; `2!` gibi kullanım hatadır. |
| `=` (sabit) | `"4=:Süper Baba"` | Seviye editörün yazdığı değerde kalır; sistem hiçbir zaman değiştirmez. |

Gerekçe (`!`): oyuncular puan için bariz cevabı bilerek yazmaz; yalnızca sayılara bakılırsa bariz cevap nadir görünür. Bu işaret o hatayı önler.

`src/match.js` içindeki `buildPrompt` seviyeyi `parseInt` ile okuduğu için `"1!:..."` ve `"4=:..."` satırları mevcut kodla da 1 ve 4 olarak okunur. `buildPrompt`, işareti ayrı bir alanda (`flag: '!' | '=' | ''`) döndürecek şekilde güncellenir. Doğrulayıcı: geçersiz işaret, `!` ile 1 dışında bir seviye, aynı satırda iki işaret hata verir.

### 4.3 Cevap anahtarı ve yeniden adlandırma

Bir cevabın sistemdeki kimliği `nKey(Görünen Ad)` değeridir. Görünen ad değiştirilirse (ör. yazım düzeltmesi), eski anahtarın verisi yeni ada geçmez. Bunun için sorunun içine isteğe bağlı bir eşleme yazılır:

```json
{ "kimlik": "ornek-soru", "eskiAd": { "eskiyazim": "yeniyazim" }, "q": "...", "a": ["..."] }
```

`eskiAd` anahtarları ve değerleri `nKey` biçimindedir. Hesaplama, eski anahtardaki sayımları yeni anahtara ekler. Doğrulayıcı, değer tarafı sorudaki bir cevabın anahtarı değilse hata verir.

## 5. Bileşenler ve veri akışı

```
[Sayfa: dist/index.html]
   | her cevaptan sonra, veri izni açıksa ve "uc" boş değilse
   v  navigator.sendBeacon(uc + "/c", kayıt)
[Toplayıcı: Cloudflare Worker + D1]
   | ham kayıtları saklar, gece temizlik yapar
   v  GET uc + "/sayim"  (yetkili, salt okunur)
[Hesaplayıcı: GitHub Actions + scripts/rarity.js]
   | content/rarity.json üretir, eksik cevap raporu üretir
   v  bot/nadirlik branch'ine commit, main'e PR
[Editör] inceler, onaylar, birleştirir
   v
[CI: pages.yml] derler, rarity.json sayfaya gömülür, yayınlanır
```

Sayfa hiçbir zaman sunucudan veri **okumaz**. Etkin seviyeler ve oranlar derleme anında sayfaya gömülür. Toplayıcıya ulaşılamazsa oyun aynen çalışır; yalnızca o kayıt kaybolur.

## 6. Kayıt

### 6.1 Ne zaman gönderilir

Oyuncu bir soruyu bitirdiği anda (cevap eşleşti, eşleşmedi, pas geçti ya da süre bitti) aşağıdaki iki koşul da sağlanıyorsa tek kayıt gönderilir:

1. `rarity.config.json` içindeki `uc` boş değil.
2. Oyuncunun veri izni açık (§12.1).

Kayıt tüm modlarda gönderilir; modu `mod` alanı belirtir (§6.3). Seviye hesabına (§7) yalnızca `mod = gunluk` kayıtları girer. Diğer modların kayıtları yalnızca eksik cevap raporunu (§11) besler.

Gönderim `navigator.sendBeacon` ile yapılır; `sendBeacon` yoksa ya da `false` dönerse tekrar denenmez. Hata kullanıcıya gösterilmez.

### 6.2 Cihaz kimliği ve localStorage

`nadir.v1` nesnesine iki alan eklenir (eski kayıtlar bu alanlar olmadan yüklenmeye devam eder):

| Alan | Tür | Varsayılan | Not |
|---|---|---|---|
| `cihaz` | 32 karakter küçük harf onaltılık | İlk gerektiğinde `crypto.getRandomValues` ile 16 bayttan üretilir | Kişisel veri içermez. Ayarlar'daki "kayıtları sil" işlemi bunu da siler; sonraki kayıtta yenisi üretilir. |
| `veriIzni` | boolean | `true` | Ayarlar'dan değiştirilir (§12). |

### 6.3 Kayıt biçimi

`POST <uc>/c`, gövde JSON:

```json
{
  "v": 1,
  "gun": "2027-01-15",
  "soru": "turk-dizisi",
  "mod": "gunluk",
  "anahtar": "superbaba",
  "cevap": "superbaba",
  "seviye": 4,
  "sure": 11.2,
  "cihaz": "3f9a...e1"
}
```

| Alan | Kural |
|---|---|
| `v` | Biçim sürümü: `1`. Biçim değişirse artırılır ve toplayıcı eski sürümü kabul etmeye devam eder. |
| `gun` | Oynanan günün İstanbul tarihi (`YYYY-MM-DD`). Paket ve sınırsız modda oyuncunun o anki İstanbul tarihi. |
| `soru` | Sorunun `kimlik` alanı (§4.1). |
| `mod` | `gunluk`: günlük dalış ve oynanan tarih oyuncunun o anki İstanbul tarihine eşit. `arsiv`: günlük dalışın geçmiş bir tarihi. `paket`: paket bölümü. `sinirsiz`: sınırsız mod. |
| `anahtar` | Oyuncunun yazdığı metnin `nKey` hâli; en çok 60 karakter, yalnızca `[a-z0-9]`. Pas geçildiyse ya da süre bittiyse boş metin. |
| `cevap` | Eşleşen cevabın anahtarı (`nKey(Görünen Ad)`). Eşleşme yoksa boş metin. |
| `seviye` | Oyuncuya gösterilen etkin seviye: eşleşme yoksa 0, varsa 1–4. |
| `sure` | Soru ekrana geldiğinden cevap gönderilene kadar geçen saniye, bir ondalık; 0–600. |
| `cihaz` | §6.2. |

Ham metin, ad, e-posta, konum, tarayıcı bilgisi gönderilmez.

### 6.4 Toplayıcı kuralları

- Gövde 1 KB'tan büyükse, alanlardan biri kurala uymuyorsa ya da bilinmeyen alan varsa kayıt reddedilir (yanıt `400`, sayfa bunu görmez).
- Hız sınırı: aynı `cihaz` dakikada en çok 30 kayıt; fazlası sessizce atılır (`429`).
- Tekillik: `mod = gunluk` için (`gun`, `soru`, `cihaz`) üçlüsü tekildir; ilk kayıt saklanır, sonrakiler atılır.
- IP adresi saklanmaz. Hız sınırı için IP'nin tek yönlü özeti (tuzlu SHA-256) en çok 48 saat tutulabilir.
- Her gün bir kez, `hamKayitGun` günden eski ham kayıtlar silinir.

D1 tabloları:

```sql
CREATE TABLE kayit (
  gun TEXT NOT NULL, soru TEXT NOT NULL, mod TEXT NOT NULL,
  anahtar TEXT NOT NULL, cevap TEXT NOT NULL, seviye INTEGER NOT NULL,
  sure REAL NOT NULL, cihaz TEXT NOT NULL, alindi TEXT NOT NULL
);
CREATE UNIQUE INDEX kayit_gunluk_tekil ON kayit(gun, soru, cihaz) WHERE mod = 'gunluk';
CREATE INDEX kayit_soru ON kayit(soru, gun);
```

### 6.5 Sayım uç noktası

`GET <uc>/sayim?pencere=<gün>`. `Authorization: Bearer <token>` zorunludur; token GitHub deposunda `NADIR_SAYIM_TOKEN` gizli değişkenindedir ve Worker'da aynı değer tanımlıdır. Yanıt:

```json
{
  "uretim": "2027-01-15T21:05:00Z",
  "pencere": 90,
  "sorular": {
    "turk-dizisi": {
      "n": 1840,
      "cevap": { "ezel": 512, "superbaba": 6 },
      "eslesmeyen": { "gulpare": 2, "medcezir": 41 },
      "eslesmeyenCihaz": { "gulpare": 2, "medcezir": 38 }
    }
  }
}
```

- `n`: pencere içinde bu soruya `mod = gunluk` kaydı gönderen **farklı cihaz** sayısı (pas ve eşleşmeyenler dahil). Aynı cihaz aynı soruyu farklı günlerde gördüyse yalnızca en eski kaydı sayılır.
- `cevap`: aynı kayıt kümesinde, her cevap anahtarını veren farklı cihaz sayısı.
- `eslesmeyen` ve `eslesmeyenCihaz`: **tüm modlardan**, `cevap` alanı boş ve `anahtar` dolu kayıtlar; sırasıyla kayıt sayısı ve farklı cihaz sayısı.

## 7. Seviye hesabı

Hesaplama `scripts/rarity.js` içindedir; saf bir fonksiyondur (girdi: içerik, ayar, sayım, önceki anlık görüntü; çıktı: yeni anlık görüntü). Ağ erişimi yoktur, aynı girdiyle her zaman aynı çıktıyı verir ve `tests/` altında birim testleri vardır.

Her soru ve o sorunun her cevabı için sırayla:

### 7.1 Oran

```
n   = sayim.sorular[kimlik].n             (soru sayımda yoksa n = 0)
c   = sayim.sorular[kimlik].cevap[anahtar] (yoksa 0; eskiAd eşlemeleri eklenir)
p0  = onPay[editör seviyesi]
k   = onAgirlik
pay = (c + k * p0) / (n + k)
```

`n + k = 0` ise (`k = 0` ve hiç oyuncu yoksa) `pay = p0`.

### 7.2 Ham seviye

```
e1, e2, e3 = esikler (ölçeklenmiş, 7.3)
pay >= e1          -> 1
e2 <= pay < e1     -> 2
e3 <= pay < e2     -> 3
pay < e3           -> 4
```

### 7.3 Az cevaplı sorularda eşik ölçeği

Geçerli cevap sayısı az olan sorularda oyuncular kaçınılmaz olarak aynı birkaç cevapta toplanır. Bu yüzden eşikler sorunun cevap sayısıyla büyütülür:

```
m       = sorudaki cevap satırı sayısı
olcek   = min(olcekTavan, max(1, olcekCevap / m))
e_i     = esikler[i] * olcek      (her e_i en çok 1 olur)
```

Örnek: `m = 10`, `olcekCevap = 15` → `olcek = 1.5`; seviye 1 eşiği %10 yerine %15 olur.

### 7.4 Kurallar (bu sırayla uygulanır)

`önceki` = önceki anlık görüntüdeki seviye; önceki anlık görüntü yoksa ya da cevap orada yoksa editör seviyesi.

1. İşaret `=` ise: sonuç = editör seviyesi. Diğer kurallar atlanır.
2. İşaret `!` ise: sonuç = 1. Diğer kurallar atlanır.
3. `n < minOyuncu` ise: sonuç = `önceki`.
4. Basamak sınırı: sonuç = `önceki + clamp(ham − önceki, −basamakSiniri, +basamakSiniri)`.

Hesaplanan `pay` her durumda anlık görüntüye yazılır (kural 1–3'te de).

### 7.5 Sorudan bağımsız kurallar

- Sayımda olup içerikte bulunmayan soru kimlikleri yok sayılır ve rapora "bilinmeyen soru" olarak yazılır.
- İçerikten silinmiş cevapların sayımları yok sayılır.
- İçeriğe yeni eklenen cevabın `önceki` değeri editör seviyesidir.

## 8. Anlık görüntü dosyası: `content/rarity.json`

```json
{
  "v": 1,
  "anliklar": [
    {
      "yururluk": "2027-01-16",
      "uretim": "2027-01-15T21:10:00Z",
      "ayarOzeti": "sha256:…",
      "sorular": {
        "turk-dizisi": {
          "n": 1840,
          "cevap": {
            "ezel": { "s": 1, "p": 0.2783 },
            "superbaba": { "s": 4, "p": 0.0036 }
          }
        }
      }
    }
  ]
}
```

- `anliklar` en çok **2** öğe tutar, `yururluk` sırasına göre eskiden yeniye. Yeni görüntü eklenince en eskisi silinir.
- `yururluk`: hesaplamanın yapıldığı anın İstanbul tarihinin **ertesi günü**.
- `uretim`: hesaplamanın UTC zamanı (ISO 8601).
- `ayarOzeti`: hesaplamada kullanılan `rarity.config.json` içeriğinin SHA-256 özeti.
- `s`: hesaplanan seviye (1–4). `p`: `pay`, 4 ondalık basamak.
- Dosya yoksa ya da `anliklar` boşsa oyun editör seviyelerini kullanır (sürüm 0.1.0 davranışı).
- `npm run validate`: biçim hatası, 2'den fazla öğe, bilinmeyen soru kimliği ya da 1–4 dışında seviye hata verir.

## 9. Etkin seviye: oyun hangi seviyeyi kullanır

Bir cevabın etkin seviyesi şöyle bulunur:

1. Cevap `!` işaretliyse 1, `=` işaretliyse editör seviyesi.
2. Değilse kullanılacak anlık görüntü seçilir:
   - **Günlük dalış ve arşiv** (oynanan tarih `D`): `yururluk <= D` olan en yeni görüntü. Böyle bir görüntü yoksa editör seviyesi.
   - **Paket bölümü ve sınırsız mod**: oyuncunun o anki İstanbul tarihi `T` için `yururluk <= T` olan en yeni görüntü. Böyle bir görüntü yoksa editör seviyesi.
3. Seçilen görüntüde cevap varsa onun `s` değeri, yoksa editör seviyesi.

Sonuç: Günlük dalışta aynı gün oynayan herkes, sayfa gün içinde yeniden derlenmiş olsa bile aynı seviyelerle puanlanır. Bir görüntü en erken üretildiği günün ertesi günü etkin olur. `guncellemeSaati` 24'ten küçükse aynı gün içinde birden fazla görüntü üretilebilir; aynı `yururluk` tarihine sahip ikinci görüntü birinciyi **değiştirir** (dizide aynı tarihli iki öğe olmaz).

Kaydedilmiş eski sonuçlar (`S.daily`) yeniden puanlanmaz; oyuncunun gördüğü puan kalıcıdır.

## 10. Hesaplama ve güncelleme döngüsü

### 10.1 İş akışı

Dosya: `.github/workflows/rarity.yml`.

1. Tetikleyici: saat başı (`cron: '7 * * * *'`) ve elle çalıştırma (`workflow_dispatch`).
2. `content/rarity.config.json` ve `content/rarity.json` okunur. Son görüntünün `uretim` zamanından bu yana `guncellemeSaati` saatten az geçtiyse iş başarıyla biter ve hiçbir şey yapmaz. Elle çalıştırmada bu denetim atlanır.
3. `GET <uc>/sayim?pencere=<pencereGun>` çağrılır. Hata olursa iş başarısız olur; mevcut dosyalar değişmez.
4. `node scripts/rarity.js` yeni görüntüyü üretir ve `content/rarity.json`'a yazar (§8 kuralları).
5. `npm run check` çalışır. Başarısızsa iş durur.
6. Değişiklik `bot/nadirlik` branch'ine commit edilir ve `main`'e PR açılır (açık PR varsa güncellenir). PR açıklamasının içeriği §10.3'tedir.
7. PR, `main` koruma kurallarına tabidir: 1 onay ve yeşil CI olmadan birleşmez. Otomatik birleştirme kullanılmaz.

`guncellemeSaati` değiştirildiğinde iş akışı dosyası değişmez; denetim 2. adımda yapılır.

### 10.2 Yetkiler

- İş akışı yalnızca `bot/nadirlik` branch'ine yazar (`contents: write`, `pull-requests: write`).
- Worker'ın GitHub'a erişimi yoktur.
- `NADIR_SAYIM_TOKEN` yalnızca okuma yetkisi verir; kayıt silme ya da değiştirme yetkisi yoktur.

### 10.3 PR açıklaması (bot üretir)

1. Özet: görüntü tarihi, toplam oyuncu, seviyesi değişen cevap sayısı.
2. Seviye değişiklikleri tablosu: soru, cevap, eski → yeni seviye, `n`, `c`, `pay`.
3. `minOyuncu` altında kaldığı için değişmeyen soruların listesi.
4. Eksik cevap raporu (§11), en çok 50 satır.
5. Bilinmeyen soru kimlikleri (§7.5).

## 11. Eksik cevap raporu

Kaynak: sayımdaki `eslesmeyen` ve `eslesmeyenCihaz` (tüm modlar). Her satır:

| Alan | Açıklama |
|---|---|
| Soru | `kimlik` ve soru metni |
| Anahtar | Oyuncuların yazdığı `nKey` |
| Cihaz | Farklı cihaz sayısı |
| Wikidata | Sorunun `kaynak` tanımı varsa (§11.1) sonucu: `var` / `yok`; tanım yoksa `-` |
| Durum | Aşağıdaki tabloya göre |

| Koşul | Durum |
|---|---|
| Wikidata `var` ve cihaz ≥ `eksikMinCihaz` | `öneri` |
| Wikidata `var` ve cihaz < `eksikMinCihaz` | `bekliyor` |
| Wikidata `yok` ya da `-`, cihaz ≥ `eksikMinCihaz` | `elle bak` |
| Diğer | rapora girmez |

Sıralama: önce `öneri`, sonra `elle bak`, sonra `bekliyor`; her grupta cihaz sayısına göre azalan.

Rapordaki hiçbir satır içeriğe otomatik eklenmez. Editör bir cevabı eklemek isterse ilgili paket dosyasını ayrı bir PR ile değiştirir ve CLAUDE.md'deki içerik kurallarına uyar. Yeni eklenen cevap için editör, rapordaki oranı göz önüne alarak bir seviye yazar.

Ham sayımlardaki küfür ve hakaret içeren anahtarlar rapora yazılmaz; liste `scripts/kufur.txt` dosyasındadır (her satırda bir `nKey`).

### 11.1 Wikidata kaynağı (isteğe bağlı)

Soruya `kaynak` alanı eklenebilir:

```json
{ "kimlik": "turk-dizisi", "kaynak": { "wikidata": "turk-dizisi" }, "q": "..." }
```

`"turk-dizisi"`, `scripts/wikidata/turk-dizisi.rq` SPARQL dosyasının adıdır. Sorgu en az `?s` (öğe) ve `?tr` (Türkçe etiket) döndürür; isteğe bağlı `?al` (Türkçe takma adlar). Eşleştirme `nKey` ile yapılır. `kaynak` alanı yoksa Wikidata sütunu `-` olur. Örnek uygulama: `scripts/wikidata-check.js`.

## 12. Oyuncu arayüzü

### 12.1 Veri izni

- Ayarlar ekranında anahtar: "Cevaplarımı nadirlik hesabına gönder". Varsayılan: açık.
- Altında açıklama: "Yazdığın cevaplar adın olmadan sayılır ve hangi cevabın ne kadar nadir olduğunu bulmak için kullanılır. Kapatırsan oyun aynen çalışır."
- İlk oyundan önce bir kez bilgi notu gösterilir; kapatıldığı localStorage'a yazılır (`bilgiNotu: true`).
- SSS'ye "Hangi verileri topluyorsunuz?" bölümü eklenir: §6.3'teki alanlar, saklama süresi (`hamKayitGun`), kapatma ve silme yolu.

### 12.2 Oran gösterimi

Sonuç ekranında, eşleşen her cevabın altında, kullanılan anlık görüntüde (§9) o sorunun `n` değeri `minOyuncu` ve üzerindeyse:

| `p` | Metin |
|---|---|
| `p < 0.01` | "oyuncuların %1'inden azı bunu yazdı" |
| `0.01 <= p` | "oyuncuların %X'i bunu yazdı" (X = `Math.round(p * 100)`) |

Türkçe ek uyumu (`%4'ü`, `%10'u`, `%30'u`) sayının okunuşuna göre seçilir. Bunu `src/template.html` içindeki tek bir yardımcı fonksiyon yapar ve testi vardır. `p` editör tahmini içerdiği için metin "yazdı" der, "yazacak" demez; `n < minOyuncu` ise hiçbir oran gösterilmez.

## 13. Gizlilik ve KVKK

- Toplanan alanlar yalnızca §6.3'tekilerdir. Cihaz kimliği kişiyle ilişkilendirilmez; hesap sistemi yoktur.
- Saklama: ham kayıtlar `hamKayitGun` gün, sayımlar ve anlık görüntüler süresiz (kişisel veri içermez).
- Silme: oyuncu, Ayarlar'da gösterilen cihaz kimliğini geri bildirim yoluyla gönderirse o kimliğin ham kayıtları silinir.
- Veri konumu: Cloudflare D1 veritabanı oluşturulurken bölge ipucu olarak Avrupa (`weur`) seçilir; aydınlatma metninde belirtilir.
- **Ön koşul:** F1 (§14) yayına alınmadan önce aydınlatma metni bir hukuk uzmanına gösterilir. Bu onay alınmadan `uc` değeri doldurulmaz.

## 14. Aşamalar ve kabul ölçütleri

Her aşama `main`'den açılan ayrı bir `feat/nadirlik-<aşama>` branch'inde yapılır ve PR ile girer.

| Aşama | Kapsam | Bitti sayılması için |
|---|---|---|
| F0 Hazırlık | `kimlik` alanları (§4.1), işaretler (§4.2), `rarity.config.json`, doğrulayıcı kuralları, `CLAUDE.md` güncellemesi (§16) | `npm run check` yeşil; `tests/daily.js` farksız; her soruda `kimlik` var |
| F1 Toplama | Worker + D1 (§6.4), sayfada kayıt gönderimi ve veri izni (§6.1, §12.1), SSS metni | `uc` boşken hiç istek yok (tarayıcı testi); doluyken her soru sonunda tek istek; kapatılınca istek yok; Worker birim testleri |
| F2 Öneri | `scripts/rarity.js` (§7), `rarity.json` (§8), iş akışı (§10), eksik cevap raporu (§11) | §7 için birim testleri (her kural için en az bir örnek); elle çalıştırmada PR açılıyor |
| F3 Gösterme | Sayfa etkin seviyeyi `rarity.json`'dan alır (§9), oran metni (§12.2) | Günlük dalışta `yururluk` kuralını doğrulayan tarayıcı testi; dosya yokken 0.1.0 davranışı |

Bir aşama bitmeden sonrakine geçilmez. F3'te otomatik birleştirme yoktur; her görüntü editör onayıyla girer.

## 15. Açık sorular

Bu sorular yanıtlanana kadar ilgili bölüm uygulanmaz.

1. Toplayıcı platformu: bu belge Cloudflare Workers + D1 varsayar. Alternatif Supabase'dir (Postgres, AB bölgesi). Platform değişirse §6.4, §6.5 ve §13 güncellenir.
2. Varsayılan veri izni: bu belge "açık" varsayar (§12.1). "Kapalı" seçilirse §12.1 ve SSS metni değişir.
3. Hukuk görüşü: kimden ve hangi tarihte alınacağı belirlenmedi (§13 ön koşulu).
4. `onPay` ve `esikler` başlangıç değerleri editör tahminidir; F2'nin ilk raporlarından sonra ekip tarafından gözden geçirilir.

## 16. CLAUDE.md'de değişecek kurallar

F0 ile birlikte `CLAUDE.md` şu şekilde güncellenir:

- "Dış istek yok (fetch/CDN yok)" kuralının yerine: "Tek dış istek, nadirlik kaydıdır: `navigator.sendBeacon` ile `rarity.config.json` içindeki `uc` adresine (bkz. `docs/nadirlik-sistemi.md` §6). Başarısız olması oyunu etkilemez; sayfa sunucudan veri okumaz. Başka fetch/CDN yok."
- İçerik kurallarına: "Her sorunun benzersiz ve kalıcı bir `kimlik` alanı vardır; değiştirilmez, yeniden kullanılmaz (§4.1)." ve "Cevap satırında `!` (bariz, yalnızca seviye 1) ve `=` (sabit) işaretleri kullanılabilir (§4.2)."
- Yapı bölümüne: `content/rarity.config.json`, `content/rarity.json` (bot üretir, elle düzenlenmez), `scripts/rarity.js`, `.github/workflows/rarity.yml`.

## Ek A: Rakip oyunlar (2026-12-10 tarihinde kendi sitelerinden okunmuştur)

| | Targon Climb (targonclimb.com) | Krillion (krillion.io) |
|---|---|---|
| Nadirlik kaynağı | Oyuncu cevapları | Yaygınlık veritabanı (sözcüğün yazıda geçme sıklığı); sayıya dökülemeyen sorularda yapay zekâ desteği ve elle kontrol |
| Başlangıç | Cevabın ne kadar bilindiği: oyun wikisi, oyun verisi, seçilme oranları | Aynı veritabanı |
| Güncelleme | Her gece yarısı, önceki günlerin cevapları sayılır | Sabit |
| Gün içinde | Seviyeler sabit | Sabit |
| Bariz cevap | Az yazılsa da hep en alt seviyede | - |
| Sıçrama | Bir cevap başladığı yerin çok üstüne çıkamaz | - |
| En üst seviye | Gerçekten verilmiş en nadir cevap, yeterince az kişi verdiyse; her soruda olmayabilir | Elle seçilir, eğlence değeri de gözetilir |
| Gizlilik | Rastgele kimlik, hesap yok, cevap göndermeyi kapatma, veri AB'de (Frankfurt) | Google ile isteğe bağlı giriş |

Bu sistem Targon Climb'ın oyuncu verisi yaklaşımını, Krillion'un başlangıç tahmini yaklaşımıyla birleştirir: editör seviyesi başlangıç değeridir, oyuncu verisi onu düzeltir. Wikidata yalnızca eksik cevap raporunda kullanılır (§11.1).
