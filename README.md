# Nadir

Türkçe 8-bit günlük sözcük oyunu. Her gün yedi soru; herkesin yazacağı cevap az, az kişinin aklına gelen cevap çok puan ve daha fazla derinlik kazandırır.

**Oyna:** https://metehancill.github.io/nadir/

Paketler: Futbol Ağzı, Çevrimiçi (sosyal medya), Mavi Ekran (dizi/film), Nota Kutusu (müzik).

Krillion'dan esinlenen bağımsız ve resmi olmayan bir hayran yapımıdır.

## Hızlı başlangıç

```
npm install
npm run check      # doğrulama + derleme + günlük seçim testi
```

Çıktı `dist/index.html` dosyasıdır; tarayıcıda doğrudan açılır, sunucu gerekmez. `dist/` git'e girmez: `main`'e her push GitHub Actions ile derlenip GitHub Pages'e yayınlanır.

İçerik `content/packs/<paket>.json` dosyalarındadır; paket sırası `content/packs.json`'da.

## Belgeler

- `CONTRIBUTING.md`: branch düzeni, commit biçimi, yerel kurulum
- `docs/GDD.md`: oyun tasarımı
- `CLAUDE.md`: Claude Code için proje rehberi ve kurallar
- `PROGRESS.md`: ilerleme, son değişiklikler, yapılacaklar
