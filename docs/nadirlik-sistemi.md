# Nadirlik sistemi: tanım belgesi

| | |
|---|---|
| Belge sürümü | 2 (taslak) |
| Onay durumu | Ekip kararları 2026-12-10 tarihinde işlendi (§17). Uygulama F0 aşamasından başlar (§14); F1, hukuk onayı alınmadan başlamaz (§13). |
| İlgili belgeler | `docs/GDD.md` (§4 puanlama, §6 soru seçimi, §11 kalıcılık), `CLAUDE.md`, `src/match.js` |
| Değişiklik kuralı | Bu belgedeki bir kural değişirse önce bu belge güncellenir, sonra kod. Belge ile kod çelişirse belge geçerlidir ve kod düzeltilir. |

Bu belge, konuşma geçmişi bilinmeden okunup uygulanabilecek biçimde yazılmıştır. Belirsiz kalan her nokta §15'te "açık soru" olarak listelenir; orada olmayan bir konuda tahmin yürütülmez, belge güncellenir.

**Adlar.** Oyunun markası **Tilki**dir (alan adı `tilkigame.com`). Günlük modun adı **Günlük Patika**dır; ilerleme birimi metredir (GDD §4'teki +10/30/60/100 m). Depo adı (`nadir`), localStorage anahtarı (`nadir.v1`) ve bu belgedeki teknik adlar (`rarity.*`, `NADIR_SAYIM_TOKEN`) marka geçişinden bağımsızdır ve bu sistem kapsamında değiştirilmez. Marka geçişi ayrı bir iştir (§15).

## 1. Amaç ve kapsam

Oyunda her cevabın bir **seviyesi** vardır (1 yaygın, 2 tanıdık, 3 nadir, 4 çok nadir; GDD §4). Sürüm 0.1.0'da seviyeleri yalnızca içerik dosyasını yazan kişi belirler. Bu sistem:

1. Oyuncuların verdiği cevapları anonim olarak toplar.
2. Belirli aralıklarla her cevabın kaç oyuncu tarafından verildiğini hesaplar (seviye hesabına yalnızca Günlük Patika cevapları girer).
3. Bu oranlara göre yeni seviyeler hesaplar ve bir **anlık görüntü** dosyasına (`content/rarity.json`) yazar.
4. Listede olmayan ama oyuncuların yazdığı girdileri bir **eksik cevap raporunda** toplar.
5. Değişiklikleri PR ile getirir. Küçük seviye değişiklikleri koşullar sağlanınca kendiliğinden birleşir (§10.4); diğer her şey editör onayı ister. Listeye yeni cevap ekleme her zaman editör işidir.

Kapsam dışı: hesap/giriş, arkadaş listesi, canlı çok oyunculu mod, puanlama değerlerinin (1/3/6/10 puan) değiştirilmesi, `pickSeven` günlük soru seçici, marka geçişi.

## 2. Terimler

| Terim | Tanım |
|---|---|
| Editör | `content/` üzerinde PR onaylama yetkisi olan kişi (`.github/CODEOWNERS`). |
| Günlük Patika | Her İstanbul gününde herkese aynı 7 soruyu veren mod (GDD §6). Sürüm 0.1.0 arayüzündeki "günlük" mod. |
| Soru | `content/packs/<paket>.json` içindeki bir `prompts[]` öğesi. |
| Soru kimliği (`kimlik`) | Her soruya elle verilen, kalıcı, ASCII kimlik (§4.1). |
| Cevap | Bir sorunun `a[]` dizisindeki bir satır: `"seviye:Görünen Ad\|takma ad"`. |
| Cevap anahtarı | `nKey(Görünen Ad)`. Bir cevabın bu sistemdeki kimliği. |
| `nKey` | `src/match.js` fonksiyonu: metni `tr-TR` ile küçültür; â ä → a, î ï → i, û ú → u, é → e, ı → i, ğ → g, ş → s, ç → c, ö → o, ü → u; kalan aksanları siler; harf ve rakam dışındaki her şeyi ve tüm boşlukları siler. Örnek: `BEŞİKTAŞ` → `besiktas`, `Ali Sami Yen` → `alisamiyen`, `G.O.R.A.` → `gora`. |
| Kayıt | Bir oyuncunun bir soruya verdiği tek cevap için sunucuya gönderilen veri (§6). |
| Cihaz kimliği | Tarayıcıda üretilen, kişiyle bağı olmayan rastgele kimlik (§6.2). |
| Editör seviyesi | Cevap satırının başındaki sayı (1–4). |
| Etkin seviye | Oyunun o an puanlamada kullandığı seviye (§9). |
| Anlık görüntü | Bir hesaplama turunun sonucu: her cevap için hesaplanan seviye ve oran (§8). |
| Yürürlük tarihi | Bir anlık görüntünün Günlük Patika'da kullanılmaya başlandığı İstanbul tarihi (§8, §9). |
| İstanbul tarihi | `Europe/Istanbul` saat dilimindeki `YYYY-MM-DD` tarihi (oyunun günlük seçimiyle aynı, GDD §6). |
| Pencere | Hesaplamada dikkate alınan son `pencereGun` günlük kayıtlar. |
| Bot | §10.2'de tanımlanan GitHub App. Hesaplama PR'larını açar ve §10.4 koşullarında birleştirir. |

## 3. Ayar dosyası

Tüm sayısal değerler tek dosyadadır: `content/rarity.config.json`. Kodda bu değerlerin sabit kopyası bulunmaz; her betik ve sayfa bu dosyayı okur (sayfa derlemede gömülü hâlini okur).

```json
{
  "uc": "",
  "guncellemeSaati": 6,
  "pencereGun": 90,
  "minOyuncu": 100,
  "onAgirlik": 200,
  "basamakSiniri": 1,
  "esikler": [0.10, 0.03, 0.005],
  "onPay": { "1": 0.20, "2": 0.06, "3": 0.015, "4": 0.004 },
  "olcekCevap": 15,
  "olcekTavan": 3,
  "hamKayitGun": 90,
  "eksikMinCihaz": 3,
  "otoSinir": 0
}
```

| Anahtar | Tür ve izin verilen aralık | Anlamı |
|---|---|---|
| `uc` | metin; boş ya da `https://` ile başlayan URL, sonunda `/` yok | Kayıtların gönderileceği uç nokta. Boşsa sayfa hiç kayıt göndermez. Üretim değeri `https://tilkigame.com/api` olacaktır; §13'teki hukuk onayı alınana kadar boş kalır. |
| `guncellemeSaati` | tam sayı, 1–168 | İki hesaplama turu arasındaki en az süre (saat). §10.1'deki zamanlayıcı bu değeri okur. Paket ve sınırsız modlar yeni seviyeleri bu aralıkla alır; Günlük Patika yalnızca gün sınırında alır (§9). |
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
| `otoSinir` | tam sayı, 0–10000 | Bir hesaplama PR'ında seviyesi değişen cevap sayısı bunu aşmıyorsa PR kendiliğinden birleşebilir (§10.4). `0`: kendiliğinden birleştirme kapalı, her PR editör onayı ister. Başlangıç değeri 0; §14'teki koşul sağlanınca ekip bir değer seçer (öneri: 20). |

`npm run validate` bu dosyayı denetler: anahtar eksikse, fazladan anahtar varsa, tür ya da aralık yanlışsa hata verir (çıkış kodu 1).

Değişiklik örneği: seviyeleri 12 saatte bir hesaplamak için yalnızca `"guncellemeSaati": 12` yazılır ve PR açılır. Başka dosya değişmez.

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
- İlk atama (F0): var olan tüm sorular için kimlik listesini Claude önerir (soru metni → kimlik tablosu), editör onaylar; onaydan sonra paket dosyalarına yazılır. Sonradan eklenen sorunun kimliğini soruyu ekleyen kişi yazar, editör PR'da onaylar.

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

## 5. Barındırma, bileşenler ve veri akışı

### 5.1 Barındırma

| Parça | Yer |
|---|---|
| Oyun sayfası (`dist/index.html`) | GitHub Pages, özel alan adı `tilkigame.com`. `main`'e her push `.github/workflows/pages.yml` ile yayınlanır (sürüm 0.1.0 düzeni aynen kalır). |
| DNS | Cloudflare. `tilkigame.com` kayıtları GitHub Pages'e yönelir ve Cloudflare proxy'si (turuncu bulut) açıktır. SSL modu "Full (strict)". |
| Toplayıcı | Cloudflare Worker, rota `tilkigame.com/api/*`. Kaynak kodu depoda `worker/` klasöründe, yapılandırması `worker/wrangler.toml`. |
| Veritabanı | Cloudflare D1, bölge ipucu `weur` (Batı Avrupa). |
| Hesaplayıcı | GitHub Actions (`.github/workflows/rarity.yml`) + `scripts/rarity.js`. |

Kurulum sırası (bir kez, F1'de): GitHub Pages özel alan adı ayarı yapılır ve GitHub sertifikası verilene kadar Cloudflare kayıtları "DNS only" tutulur; sertifika verildikten sonra proxy açılır ve Worker rotası eklenir. Sayfa ve `/api` aynı kökenden (`https://tilkigame.com`) sunulduğu için CORS gerekmez.

### 5.2 Veri akışı

```
[Sayfa: https://tilkigame.com]
   | her soru bitince; veri izni açık, "uc" dolu ve sayfa uc ile aynı alan adındaysa (§6.1)
   v  navigator.sendBeacon(uc + "/c", kayıt)
[Toplayıcı: Worker tilkigame.com/api/* + D1]
   | ham kayıtları saklar, günde bir temizlik yapar
   v  GET uc + "/sayim"  (yetkili, salt okunur)
[Hesaplayıcı: GitHub Actions + scripts/rarity.js]
   | content/rarity.json üretir; eksik cevap raporunu issue'ya yazar
   v  bot/nadirlik branch'ine commit, main'e PR
[§10.4 koşulları sağlanıyorsa bot birleştirir; sağlanmıyorsa editör inceler ve birleştirir]
   v
[CI: pages.yml] derler, rarity.json sayfaya gömülür, yayınlanır
```

Sayfa hiçbir zaman sunucudan veri **okumaz**. Etkin seviyeler ve oranlar derleme anında sayfaya gömülür. Toplayıcıya ulaşılamazsa oyun aynen çalışır; yalnızca o kayıt kaybolur.

## 6. Kayıt

### 6.1 Ne zaman gönderilir

Oyuncu bir soruyu bitirdiği anda (cevap eşleşti, eşleşmedi, pas geçti ya da süre bitti) aşağıdaki üç koşul da sağlanıyorsa tek kayıt gönderilir:

1. `rarity.config.json` içindeki `uc` boş değil.
2. Oyuncunun veri izni açık (§12.1).
3. `location.hostname`, `new URL(uc).hostname` ile aynı. Bu koşul, aynı derlemenin başka bir adreste (Claude artifact kopyası, yerel dosya, `*.github.io`) açıldığında kayıt göndermesini engeller.

Kayıt tüm modlarda gönderilir; modu `mod` alanı belirtir (§6.3). Seviye hesabına (§7) yalnızca `mod = gunluk` kayıtları girer. Diğer modların kayıtları yalnızca eksik cevap raporunu (§11) besler.

Gönderim `navigator.sendBeacon` ile yapılır; `sendBeacon` yoksa ya da `false` dönerse tekrar denenmez. Hata kullanıcıya gösterilmez.

### 6.2 Cihaz kimliği ve localStorage

`nadir.v1` nesnesine üç alan eklenir (eski kayıtlar bu alanlar olmadan yüklenmeye devam eder):

| Alan | Tür | Varsayılan | Not |
|---|---|---|---|
| `cihaz` | 32 karakter küçük harf onaltılık | İlk gerektiğinde `crypto.getRandomValues` ile 16 bayttan üretilir | Kişisel veri içermez. Ayarlar'daki "kayıtları sil" işlemi bunu da siler; sonraki kayıtta yenisi üretilir. |
| `veriIzni` | boolean | `true` (açık) | Oyuncu Ayarlar'dan kapatabilir (§12.1). Alan yoksa `true` sayılır. |
| `bilgiNotu` | boolean | `false` | Bilgi notu kapatılınca `true` olur (§12.1). |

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
| `mod` | `gunluk`: Günlük Patika ve oynanan tarih oyuncunun o anki İstanbul tarihine eşit. `arsiv`: Günlük Patika'nın geçmiş bir tarihi. `paket`: paket bölümü. `sinirsiz`: sınırsız mod. |
| `anahtar` | Oyuncunun yazdığı metnin `nKey` hâli; en çok 60 karakter, yalnızca `[a-z0-9]`. Pas geçildiyse ya da süre bittiyse boş metin. |
| `cevap` | Eşleşen cevabın anahtarı (`nKey(Görünen Ad)`). Eşleşme yoksa boş metin. |
| `seviye` | Oyuncuya gösterilen etkin seviye: eşleşme yoksa 0, varsa 1–4. |
| `sure` | Soru ekrana geldiğinden cevap gönderilene kadar geçen saniye, bir ondalık; 0–600. |
| `cihaz` | §6.2. |

Ham metin, ad, e-posta, konum, tarayıcı bilgisi gönderilmez.

### 6.4 Toplayıcı kuralları

- `Origin` başlığı `https://tilkigame.com` değilse kayıt reddedilir (`403`).
- Gövde 1 KB'tan büyükse, alanlardan biri kurala uymuyorsa ya da bilinmeyen alan varsa kayıt reddedilir (`400`, sayfa bunu görmez).
- Hız sınırı: aynı `cihaz` dakikada en çok 30 kayıt; fazlası sessizce atılır (`429`).
- Tekillik: `mod = gunluk` için (`gun`, `soru`, `cihaz`) üçlüsü tekildir; ilk kayıt saklanır, sonrakiler atılır.
- IP adresi saklanmaz. Hız sınırı için IP'nin tek yönlü özeti (tuzlu SHA-256) en çok 48 saat tutulabilir.
- Her gün bir kez (Worker zamanlanmış tetikleyicisi, 03:00 UTC), `hamKayitGun` günden eski ham kayıtlar silinir.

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

`GET <uc>/sayim?pencere=<gün>`. `Authorization: Bearer <token>` zorunludur; token GitHub deposunda `NADIR_SAYIM_TOKEN` gizli değişkenindedir ve Worker'da aynı değer gizli değişken olarak tanımlıdır. Yanıt:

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

`önceki` = önceki anlık görüntüdeki (dizinin son öğesi, §8) seviye; önceki anlık görüntü yoksa ya da cevap orada yoksa editör seviyesi.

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

- `yururluk`: hesaplamanın yapıldığı anın İstanbul tarihinin **ertesi günü**.
- `uretim`: hesaplamanın UTC zamanı (ISO 8601).
- `ayarOzeti`: hesaplamada kullanılan `rarity.config.json` içeriğinin SHA-256 özeti.
- `s`: hesaplanan seviye (1–4). `p`: `pay`, 4 ondalık basamak.
- Dizi `yururluk` sırasına göre eskiden yeniye dizilir ve aynı `yururluk` tarihli iki öğe içermez.
- Ekleme kuralı: yeni görüntünün `yururluk` tarihi dizinin son öğesininkiyle aynıysa son öğe yeni görüntüyle **değiştirilir**; değilse yeni görüntü sona eklenir. Ardından dizide 2'den fazla öğe varsa en eskiler silinir (en çok **2** öğe kalır).
- `guncellemeSaati = 6` ile bir İstanbul gününde en çok 4 tur çalışır; hepsi aynı `yururluk` tarihini taşır, her biri bir öncekini değiştirir. Böylece dizinin ilk öğesi Günlük Patika'nın o gün kullandığı görüntü olarak gün boyu değişmeden kalır, son öğe en yeni hesaplamadır.
- Dosya yoksa ya da `anliklar` boşsa oyun editör seviyelerini kullanır (sürüm 0.1.0 davranışı).
- `npm run validate`: biçim hatası, 2'den fazla öğe, sıra hatası, aynı tarihli iki öğe, bilinmeyen soru kimliği ya da 1–4 dışında seviye hata verir.

## 9. Etkin seviye: oyun hangi seviyeyi kullanır

Bir cevabın etkin seviyesi şöyle bulunur:

1. Cevap `!` işaretliyse 1, `=` işaretliyse editör seviyesi.
2. Değilse kullanılacak anlık görüntü seçilir:
   - **Günlük Patika** (oynanan tarih `D`, oyuncunun o anki İstanbul tarihi): `yururluk <= D` olan en yeni görüntü. Böyle bir görüntü yoksa editör seviyesi.
   - **Arşiv, paket bölümü ve sınırsız mod**: dizinin son öğesi (en yeni hesaplama), `yururluk` tarihine bakılmaz.
3. Seçilen görüntüde cevap varsa onun `s` değeri, yoksa editör seviyesi.

Sonuçlar:
- Günlük Patika'da aynı İstanbul gününde oynayan herkes, sayfa gün içinde yeniden derlenmiş olsa bile aynı seviyelerle puanlanır. Seviyeler yalnızca İstanbul gün sınırında (00:00) değişir.
- Diğer modlar her yeni görüntü yayına girdiğinde, yani en sık `guncellemeSaati` saatte bir, yeni seviyeleri kullanır.
- Arşiv eski bir günü yeniden oynatır; en çok 2 görüntü saklandığı için o günün asıl seviyeleri artık bulunmayabilir. Bu yüzden arşiv en yeni görüntüyü kullanır; arşivde alınan puan, o günü zamanında oynayanların puanıyla karşılaştırılabilir değildir.

Kaydedilmiş eski sonuçlar (`S.daily`) yeniden puanlanmaz; oyuncunun gördüğü puan kalıcıdır.

## 10. Hesaplama ve güncelleme döngüsü

### 10.1 İş akışı

Dosya: `.github/workflows/rarity.yml`.

1. Tetikleyici: saat başı (`cron: '7 * * * *'`) ve elle çalıştırma (`workflow_dispatch`).
2. `content/rarity.config.json` ve `content/rarity.json` okunur. Son görüntünün `uretim` zamanından bu yana `guncellemeSaati` saatten az geçtiyse iş başarıyla biter ve hiçbir şey yapmaz. Elle çalıştırmada bu denetim atlanır. `uc` boşsa iş başarıyla biter ve hiçbir şey yapmaz.
3. `GET <uc>/sayim?pencere=<pencereGun>` çağrılır. Hata olursa iş başarısız olur; mevcut dosyalar değişmez.
4. `node scripts/rarity.js` yeni görüntüyü üretir ve `content/rarity.json`'a yazar (§8 kuralları).
5. `npm run check` çalışır. Başarısızsa iş durur.
6. Değişiklik bot kimliğiyle (§10.2) `bot/nadirlik` branch'ine commit edilir ve `main`'e PR açılır (açık PR varsa aynı branch güncellenir). PR açıklamasının içeriği §10.3'tedir.
7. Eksik cevap raporu (§11) `nadirlik-raporu` etiketli tek bir GitHub issue'suna yazılır (issue yoksa açılır, varsa gövdesi değiştirilir). Rapor PR'a yazılmaz; böylece kendiliğinden birleşen PR'larda kaybolmaz.
8. §10.4 koşulları sağlanıyorsa PR'a `oto-birlesme` etiketi eklenir; sağlanmıyorsa `editor-onayi` etiketi eklenir ve PR editörü bekler.

`guncellemeSaati` değiştirildiğinde iş akışı dosyası değişmez; denetim 2. adımda yapılır.

### 10.2 Bot ve yetkiler

- Bot, deponun sahibi tarafından oluşturulan ve yalnızca bu depoya kurulan bir **GitHub App**'tir (ad: `tilki-nadirlik-bot`). İzinleri: `contents: write`, `pull-requests: write`, `issues: write`; başka izin yoktur.
- İş akışı App'in kısa ömürlü token'ını `actions/create-github-app-token` ile alır. App kimliği ve özel anahtarı depo gizli değişkenlerindedir: `NADIR_BOT_APP_ID`, `NADIR_BOT_KEY`. (Varsayılan `GITHUB_TOKEN` ile açılan PR'lar CI'yi tetiklemediği için kullanılmaz.)
- Bot yalnızca `bot/nadirlik` branch'ine push eder.
- `main` koruma kuralı (GitHub ruleset) şöyle ayarlanır: "1 onay" kuralının atlama (bypass) listesinde yalnızca bu App bulunur, atlama türü "pull request only"dir. Yeşil CI (`check`, `browser`) kuralı bot için de geçerlidir ve atlanamaz. Doğrudan push yasağı bot için de geçerlidir.
- Worker'ın GitHub'a erişimi yoktur.
- `NADIR_SAYIM_TOKEN` yalnızca okuma yetkisi verir; kayıt silme ya da değiştirme yetkisi yoktur.

### 10.3 PR açıklaması (bot üretir)

1. Özet: görüntünün `yururluk` ve `uretim` değerleri, toplam oyuncu, seviyesi değişen cevap sayısı, birleştirme kararı (`oto-birlesme` ya da `editor-onayi`) ve gerekçesi.
2. Seviye değişiklikleri tablosu: soru, cevap, eski → yeni seviye, `n`, `c`, `pay`.
3. `minOyuncu` altında kaldığı için değişmeyen soruların listesi.
4. Bilinmeyen soru kimlikleri (§7.5).
5. Eksik cevap raporu issue'sunun bağlantısı.

### 10.4 Kendiliğinden birleştirme

Bot PR'ı yalnızca aşağıdaki koşulların **hepsi** sağlanırsa birleştirir:

1. PR'daki tek değişen dosya `content/rarity.json`.
2. Her cevabın seviyesi önceki görüntüye göre en çok 1 basamak değişmiş. (`basamakSiniri = 1` iken bu her zaman sağlanır; `basamakSiniri` 2 ya da 3 yapılırsa 1'den büyük değişiklik içeren PR editör onayı ister.)
3. Seviyesi değişen cevap sayısı `otoSinir` değerini aşmıyor ve `otoSinir` 0 değil.
4. PR'daki görüntünün `ayarOzeti`, `main`'deki `rarity.config.json` ile hesaplanan özetle aynı.
5. Zorunlu CI denetimleri (`check`, `browser`) yeşil.

Bot, CI tamamlandıktan sonra 1–5'i yeniden denetler; hepsi sağlanıyorsa PR'ı "squash" ile birleştirir. Koşullardan biri sağlanmıyorsa PR açık kalır, `editor-onayi` etiketi alır ve yalnızca editör onayıyla birleşir.

Kendiliğinden birleştirme hiçbir zaman şunları yapmaz: içerik dosyalarını (`content/packs/*`) değiştirmek, listeye cevap eklemek ya da silmek, `rarity.config.json`'ı değiştirmek. Bunlar her zaman editörün açtığı ya da onayladığı ayrı PR'larla yapılır.

Kendiliğinden birleştirmeyi kapatmak için `"otoSinir": 0` yazılır.

## 11. Eksik cevap raporu

Kaynak: sayımdaki `eslesmeyen` ve `eslesmeyenCihaz` (tüm modlar). Yeri: `nadirlik-raporu` etiketli GitHub issue'su (§10.1 adım 7). Her satır:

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

Sıralama: önce `öneri`, sonra `elle bak`, sonra `bekliyor`; her grupta cihaz sayısına göre azalan. Rapor en çok 200 satırdır.

Rapordaki hiçbir satır içeriğe otomatik eklenmez. Editör bir cevabı eklemek isterse ilgili paket dosyasını ayrı bir PR ile değiştirir ve CLAUDE.md'deki içerik kurallarına uyar. Yeni eklenen cevap için editör, rapordaki oranı göz önüne alarak bir seviye yazar. Bu PR'lar her zaman editör onayı ister (§10.4).

Ham sayımlardaki küfür ve hakaret içeren anahtarlar rapora yazılmaz; liste `scripts/kufur.txt` dosyasındadır (her satırda bir `nKey`).

### 11.1 Wikidata kaynağı (isteğe bağlı, F2)

Soruya `kaynak` alanı eklenebilir:

```json
{ "kimlik": "turk-dizisi", "kaynak": { "wikidata": "turk-dizisi" }, "q": "..." }
```

`"turk-dizisi"`, `scripts/wikidata/turk-dizisi.rq` SPARQL dosyasının adıdır. Sorgu en az `?s` (öğe) ve `?tr` (Türkçe etiket) döndürür; isteğe bağlı `?al` (Türkçe takma adlar). Eşleştirme `nKey` ile yapılır. `kaynak` alanı yoksa Wikidata sütunu `-` olur.

Tek soruluk deneme betiği (`scripts/wikidata-check.js`, "Bir Türk dizisi yaz." sorusu için) F2'de `scripts/wikidata.js` adıyla genelleştirilir: `kaynak` alanı olan her soru için ilgili `.rq` dosyasını çalıştırır, sonucu `tmp/` altına önbelleğe yazar ve hesaplayıcıya verir. Deneme betiği F2'ye kadar depoya girmez.

## 12. Oyuncu arayüzü

### 12.1 Veri izni

- Ayarlar ekranında anahtar: "Cevaplarımı nadirlik hesabına gönder". Varsayılan: **açık**. Oyuncu istediği an kapatabilir; kapatınca o andan sonra hiçbir kayıt gönderilmez.
- Altında açıklama: "Yazdığın cevaplar adın olmadan sayılır ve hangi cevabın ne kadar nadir olduğunu bulmak için kullanılır. Kapatırsan oyun aynen çalışır."
- İlk oyundan önce bir kez bilgi notu gösterilir; içinde aydınlatma metnine (§13) bağlantı ve Ayarlar'a gitme düğmesi vardır. Kapatıldığı localStorage'a yazılır (`bilgiNotu: true`).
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
- Veri konumu: Cloudflare D1, bölge ipucu `weur` (Batı Avrupa). Aydınlatma metninde belirtilir.
- **Aydınlatma metni:** taslağı Claude yazar (`content/aydinlatma.md`; derlemede sayfanın `#gizlilik` görünümüne gömülür). Taslak; veri sorumlusunu, toplanan alanları (§6.3), amacı, hukuki dayanağı, saklama süresini, yurt dışına aktarımı (Cloudflare), oyuncunun haklarını ve başvuru yolunu içerir. Taslağın hukuki doğruluğu Claude tarafından garanti edilmez.
- **Ön koşul:** taslak bir hukuk uzmanına gösterilir ve uzmanın onayladığı metin yayına alınır. Bu onay alınmadan ve metindeki `[DOLDUR]` alanları doldurulmadan `uc` değeri doldurulmaz ve F1 yayına alınmaz; `npm run validate`, `[DOLDUR]` varken `uc` doluysa hata verir. Onayın tarihi ve onaylayan kişi bu belgenin §17 tablosuna yazılır.

## 14. Aşamalar ve kabul ölçütleri

Her aşama `main`'den açılan ayrı bir `feat/nadirlik-<aşama>` branch'inde yapılır ve PR ile girer.

| Aşama | Kapsam | Bitti sayılması için |
|---|---|---|
| F0 Hazırlık | `kimlik` alanları (§4.1: Claude önerir, editör onaylar), işaretler (§4.2), `rarity.config.json`, doğrulayıcı kuralları, `CLAUDE.md` güncellemesi (§16) | `npm run check` yeşil; `tests/daily.js` farksız; her soruda `kimlik` var |
| F1 Toplama | KVKK taslağı (§13), Cloudflare DNS + Worker + D1 kurulumu (§5.1, §6.4), sayfada kayıt gönderimi ve veri izni (§6.1, §12.1), SSS metni | Hukuk onayı alınmış; `uc` boşken ve sayfa başka alan adındayken hiç istek yok (tarayıcı testi); koşullar sağlanınca her soru sonunda tek istek; izin kapatılınca istek yok; Worker birim testleri |
| F2 Öneri | `scripts/rarity.js` (§7), `rarity.json` (§8), bot ve iş akışı (§10), eksik cevap raporu (§11), Wikidata betiğinin genelleştirilmesi (§11.1) | §7 ve §10.4 için birim testleri (her kural için en az bir örnek); elle çalıştırmada PR ve rapor issue'su açılıyor; `otoSinir = 0` iken PR birleşmiyor |
| F3 Gösterme | Sayfa etkin seviyeyi `rarity.json`'dan alır (§9), oran metni (§12.2) | Günlük Patika'nın `yururluk` kuralını ve diğer modların son görüntüyü kullandığını doğrulayan tarayıcı testi; dosya yokken 0.1.0 davranışı |

Bir aşama bitmeden sonrakine geçilmez. Kendiliğinden birleştirme (§10.4) F2 bittikten sonra, editör ilk en az 3 bot PR'ını elle inceleyip birleştirdikten sonra açılır; o zamana kadar `otoSinir` 0 tutulur.

## 15. Açık sorular

Bu sorular yanıtlanana kadar ilgili bölüm uygulanmaz.

1. Hukuk görüşü: kimden ve hangi tarihte alınacağı belirlenmedi (§13 ön koşulu; F1'i bekletir).
2. Veri sorumlusu: aydınlatma metninde veri sorumlusu olarak hangi gerçek ya da tüzel kişinin yazılacağı belirlenmedi (§13).
3. `onPay`, `esikler` ve `otoSinir` başlangıç değerleri editör tahminidir; F2'nin ilk raporlarından sonra ekip tarafından gözden geçirilir.
4. Marka geçişi (Nadir → Tilki): oyun içi ad, logo, alan adı yönlendirmesi ve `metehancill.github.io/nadir` adresinden `tilkigame.com`'a geçiş ayrı bir plan belgesinde ele alınır. Bu sistem o geçişi beklemez; yalnızca §6.1 koşul 3 nedeniyle kayıtlar `tilkigame.com` yayına girmeden toplanmaz.

## 16. CLAUDE.md'de değişecek kurallar

F0 ile birlikte `CLAUDE.md` şu şekilde güncellenir:

- "Dış istek yok (fetch/CDN yok)" kuralının yerine: "Tek dış istek, nadirlik kaydıdır: `navigator.sendBeacon` ile `rarity.config.json` içindeki `uc` adresine, yalnızca sayfa o alan adında açıldığında (bkz. `docs/nadirlik-sistemi.md` §6). Başarısız olması oyunu etkilemez; sayfa sunucudan veri okumaz. Başka fetch/CDN yok."
- İçerik kurallarına: "Her sorunun benzersiz ve kalıcı bir `kimlik` alanı vardır; değiştirilmez, yeniden kullanılmaz (§4.1)." ve "Cevap satırında `!` (bariz, yalnızca seviye 1) ve `=` (sabit) işaretleri kullanılabilir (§4.2)."
- Yapı bölümüne: `content/rarity.config.json`, `content/rarity.json` (bot üretir, elle düzenlenmez), `scripts/rarity.js`, `worker/`, `.github/workflows/rarity.yml`.
- Git bölümüne: "`bot/nadirlik` branch'ine yalnızca bot yazar; bot PR'ları §10.4 koşullarında kendiliğinden birleşir."

## 17. Karar kaydı

| Tarih | Karar | Etkilenen bölüm |
|---|---|---|
| 2026-12-10 | Oyun GitHub Pages'te kalır; alan adı `tilkigame.com`, DNS Cloudflare'de; toplayıcı Worker (`tilkigame.com/api/*`) + D1. Supabase seçeneği kapandı. | §5.1, §6, §13 |
| 2026-12-10 | Veri izni varsayılan açık, oyuncu kapatabilir. | §6.2, §12.1 |
| 2026-12-10 | Soru kimliklerini Claude önerir, editör onaylar. | §4.1, §14 |
| 2026-12-10 | Wikidata betiği F2'de genelleştirilir; o zamana kadar depoya girmez. | §11.1 |
| 2026-12-10 | Marka Tilki, günlük mod Günlük Patika, birim metre. | Adlar, §2 |
| 2026-12-10 | `guncellemeSaati = 6`; Günlük Patika seviyeleri yalnızca gün sınırında değişir, diğer modlar her yeni görüntüyü kullanır. | §3, §8, §9 |
| 2026-12-10 | Küçük seviye değişiklikleri (en çok 1 basamak, en çok `otoSinir` cevap) kendiliğinden birleşir; eksik cevaplar ve yeni cevaplar her zaman editör onayı ister. | §3, §10 |
| 2026-12-10 | KVKK aydınlatma metni taslağını Claude yazar, hukuk uzmanı onaylar; onay olmadan F1 yayına girmez. | §13 |
| 2026-12-10 | Ekip, hukuk onayının alındığını bildirdi. Taslak metin (`content/aydinlatma.md`) bu bildirimden sonra yazıldı; `uc` doldurulmadan önce hukuk uzmanının bu metni görmesi, onaylayan kişinin ve onay tarihinin buraya yazılması gerekir. | §13, §15 |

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
