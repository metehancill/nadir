<!-- TASLAK. Claude tarafından yazıldı; hukuki doğruluğu garanti edilmez. docs/nadirlik-sistemi.md §13: bu metin bir hukuk uzmanınca onaylanmadan rarity.config.json "uc" doldurulmaz. -->
<!-- "<!--" ile başlayan satırlar hukuk incelemesi notlarıdır, sayfada görünmez. [DOLDUR: ...] alanları doldurulmadan "uc" doldurulursa npm run validate hata verir. -->
# Kişisel verilerin işlenmesi hakkında aydınlatma metni

Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (KVKK) 10. maddesi uyarınca, Tilki oyununda (tilkigame.com) cevaplarının nadirlik hesabına gönderilmesiyle ilgili olarak hazırlanmıştır.

## Veri sorumlusu

[DOLDUR: veri sorumlusunun adı soyadı ya da unvanı ve adresi]

## Hangi veriler işlenir

Bir soruyu bitirdiğinde tarayıcın aşağıdaki bilgileri tek bir kayıt olarak gönderir:

- oynanan gün ve sorunun kimliği,
- oyun modu (günlük, arşiv, paket, sınırsız),
- yazdığın cevabın sadeleştirilmiş hâli (yalnızca küçük harf ve rakam; boşluk, noktalama ve Türkçe harfler sadeleştirilir) ve eşleştiği cevap,
- cevabın seviyesi ve cevaplama süren,
- tarayıcında rastgele üretilen cihaz kimliği.

Adın, e-posta adresin, konumun, tarayıcı bilgin gönderilmez ve oyunda hesap yoktur. IP adresin kayıtla birlikte saklanmaz; bağlantının kurulabilmesi için barındırma hizmeti tarafından teknik olarak işlenir.

<!-- Hukuk incelemesi: rastgele cihaz kimliği takma adlı (pseudonim) veri sayılabilir; bu yüzden metin kişisel veri işleniyormuş gibi yazıldı. -->

## Amaç

- Her cevabın oyuncular arasında ne kadar yaygın ya da nadir olduğunu hesaplamak ve oyundaki seviyeleri buna göre güncellemek,
- oyuncuların yazdığı ama listede olmayan cevapları bulup listeyi genişletmek,
- aynı cihazdan gelen tekrarlı ya da aşırı kayıtları ayıklayarak sayımları kötüye kullanıma karşı korumak.

## Hukuki sebep ve toplama yöntemi

Veriler, oyun sırasında tarayıcından otomatik yolla toplanır. Hukuki sebep, temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru menfaati için veri işlemenin zorunlu olmasıdır (KVKK m. 5/2-f). Gönderimi istediğin an Ayarlar ekranından kapatabilirsin; kapattığında oyun aynen çalışır.

<!-- Hukuk incelemesi: hukuki sebebin m. 5/2-f mi, yoksa açık rıza mı olması gerektiği değerlendirilmeli. Gönderim varsayılan olarak AÇIK (docs/nadirlik-sistemi.md §12.1); açık rıza gerekirse varsayılan KAPALI yapılmalı. -->

## Aktarım ve saklama yeri

Kayıtlar, Cloudflare, Inc. tarafından sağlanan sunucu ve veritabanı hizmetinde (Cloudflare Workers ve D1) saklanır. Veritabanı Batı Avrupa bölgesinde tutulur. Cloudflare bir yurt dışı hizmet sağlayıcısıdır; bu nedenle veriler yurt dışına aktarılmış olur.

[DOLDUR: KVKK m. 9 kapsamında yurt dışına aktarımın dayanağı]

<!-- Hukuk incelemesi: m. 9 (2024 değişikliği) uyarınca uygun güvence (ör. standart sözleşme ve Kurul'a bildirim) gerekip gerekmediği değerlendirilmeli. Oyun sayfası GitHub Pages'te barındırılır; sayfa bu hizmete kayıt göndermez. -->

## Saklama süresi

Tek tek kayıtlar 90 gün saklanır ve sonra silinir. Bu kayıtlardan üretilen toplu sayımlar (ör. "bu cevabı 512 oyuncu yazdı") kimseyle ilişkilendirilemez ve süresiz saklanabilir.

## Tarayıcında saklananlar

Sonuçların, ayarların ve cihaz kimliğin yalnızca tarayıcının yerel deposunda (localStorage) tutulur. Çerez kullanılmaz. Ayarlar ekranındaki "Kayıtları sil" düğmesi bunların hepsini siler; sonraki kayıtta yeni bir cihaz kimliği üretilir.

## Hakların

KVKK'nın 11. maddesi uyarınca; kişisel verinin işlenip işlenmediğini öğrenme, işlenmişse bilgi isteme, işlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme, aktarıldığı üçüncü kişileri bilme, eksik ya da yanlış işlenmişse düzeltilmesini, silinmesini ya da yok edilmesini isteme, bu işlemlerin aktarılan üçüncü kişilere bildirilmesini isteme, münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonucun ortaya çıkmasına itiraz etme ve kanuna aykırı işleme nedeniyle zarara uğrarsan zararın giderilmesini talep etme haklarına sahipsin.

## Başvuru

Haklarını kullanmak ya da kayıtlarının silinmesini istemek için [DOLDUR: başvuru e-posta adresi] adresine yazabilirsin. Kayıtlarını bulabilmemiz için Ayarlar ekranında gösterilen cihaz kimliğini iletmen yeterlidir; adını vermen gerekmez.

<!-- Hukuk incelemesi: Veri Sorumluları Sicili (VERBİS) kayıt yükümlülüğü ve istisnası değerlendirilmeli. Metnin yürürlük tarihi ve sürümü aşağıya yazılmalı. -->

Son güncelleme: [DOLDUR: hukuk onayının tarihi]
