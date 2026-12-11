# İçerik kaynakları ve atıf

## GENEL KÜLTÜR paketi (`content/packs/genel.json`)

Bu paketin soru kalıpları ve nadirlik katmanlarının dayanağı şu açık veri setidir:

- **Krillion Daily Dive Dataset** (KrillionHQ), https://github.com/StruggleYang/krillion-dataset
- Lisans: [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)

**Yapılan değişiklikler:** Veri setindeki İngilizce soru metinleri doğrudan alınmadı. Türkçeye ve Türk oyuncuya uyarlandı (dile bağlı harf oyunları atlandı, yerel örnekler eklendi). Cevap listeleri baştan yazıldı ve tek tek doğrulandı. Veri setindeki nadirlik katmanları (Plankton, Schooler, Rare, Deep cut, One in a Krillion) Tilki'nin 4 seviyesine yaklaşık eşlendi: 1 yaygın, 2 tanıdık, 3 nadir, 4 çok nadir. İngilizce konuşan oyuncuların davranışı Türk oyuncudan farklıdır; seviyeler başlangıç tahminidir ve gerçek oyuncu verisiyle (`server/api/nadirlik.php`) düzelir.

**İkinci tur (154 soruya genişleme):** aynı veri setindeki soru kalıpları yine Türkçeye ve Türk oyuncuya uyarlandı: İngilizceye bağlı sorular (harf oyunları, ABD’ye özgü kurum ve markalar, güncel kişi ve listeler) alınmadı; Türkiye’ye özgü sorular (il, dağ, akarsu, gezilecek yer, Türk mutfağı) eklendi. Ülke ve başkent listeleri tek bir ülke tablosundan üretildi. Ad ve sözcük yazımı TDK Yazım Kılavuzu’na ve TDK sözlük listesine göre denetlendi; her cevap elle yazıldı ve soruya uygunluğu kontrol edildi.

Önceki günlerin soruları için kaynak veri setidir; günlük cevap sayfalarını yayımlayan siteler yalnızca karşılaştırma için okundu, içerikleri kopyalanmadı.

## Türkçe kelime listeleri (`content/sozluk/`)

"Sonu lık / sız ile biten kelime" soruları için geçerli kelimeler **TDK Güncel Türkçe Sözlük** madde başlarından süzülmüştür (https://sozluk.gov.tr, yalnızca kelime listesi; anlam ve örnek cümle alınmadı). Betik: `scripts/tdk-sozluk.js`. Liste yalnızca doğru cevap denetimi içindir; oyun içinde TDK içeriği gösterilmez.
