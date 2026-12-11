# Sunucu: cevap toplama + nadirlik (Turhost)

Kurallar ve algoritma: `CLAUDE.md` > Nadirlik. Bu dosya yalnızca kurulum ve bakım.

## Dosyalar

| Dosya | Görev |
|---|---|
| `api/c.php` | Oyundan gelen kayıt (`POST /api/c`); doğru cevapsa `oy` tablosuna cihazın ilk oyunu yazar |
| `api/nadirlik.php` | Algoritma (saf fonksiyonlar, veritabanı yok) |
| `api/gece.php` | Gece işi (yalnızca cron / komut satırı): seviyeleri günceller, `seviye.json` yazar |
| `api/sayim.php` | Sayım raporu (`GET /api/sayim`, token ile) |
| `api/ortak.php` | Ayar, veritabanı, kayıt doğrulama |
| `api/.htaccess` | Adresler, yasaklı dosyalar, `seviye.json` önbellek ayarı |
| `schema.sql` | Tablolar: `kayit` (ham), `oy`, `seviye`, `calisma` |
| `test.php` | `php server/test.php` (CI'da da çalışır) |

Derlemeden gelenler (`npm run build` > `dist/`): `index.html` (oyun), `api/nadirlik.json` (ayarlar), `api/cevaplar.json` (cevap listesi).

## İlk kurulum

1. **cPanel'e gir:** Turhost paneli > Connect to cPanel.
2. **Veritabanı:** cPanel > MySQL Databases. Bir veritabanı (ör. `KULLANICI_tilki`) ve bir kullanıcı aç, kullanıcıya veritabanında ALL PRIVILEGES ver.
3. **Tablolar:** cPanel > phpMyAdmin > veritabanını seç > İçe Aktar > `server/schema.sql`.
4. **Derle:** yerelde `npm run build`.
5. **Yükle** (cPanel > File Manager ya da FTP), `public_html/` altına:
   - `dist/index.html` > `public_html/index.html`
   - `server/api/*` (`.htaccess` dahil; File Manager'da gizli dosyaları göster) > `public_html/api/`
   - `dist/api/nadirlik.json` ve `dist/api/cevaplar.json` > `public_html/api/`
6. **Ayar:** `public_html/api/config.example.php` dosyasını `config.php` adıyla kopyala; veritabanı adı, kullanıcı, şifre ve uzun rastgele bir `token` yaz.
7. **Gece işi:** cPanel > Cron Jobs. Komut:
   ```
   /usr/local/bin/php /home/KULLANICI/public_html/api/gece.php
   ```
   Zaman: her gün 00:00 İstanbul (günlük patika değiştiği an; oyun bugünün patikası başlarken `seviye.json` eskiyse yeniden okur). Sunucu saati İstanbul değilse farkı ekle (cron sunucu saatiyle çalışır; betik günü yine İstanbul'a göre hesaplar). PHP yolu farklıysa cPanel > Cron Jobs sayfasındaki örnekten al.
8. **Dene:** Cron Jobs'ta geçici olarak "her dakika" kur ya da cPanel > Terminal'de komutu elle çalıştır. Beklenen çıktı: `2027-01-02: 0 cevabın seviyesi değişti`. İkinci çalıştırma: `bugün zaten çalıştı`. `https://tilkigame.com/api/seviye.json` açılmalı.

`UC` (oyundaki toplama adresi) bu adımlardan sonra bile **boş kalır**: önce gerçek SSL, hukukçu onaylı KVKK metni ve oyunda bilgi notu (bkz. `CLAUDE.md` > Yayın).

## İçerik değişince

Soru ya da cevap eklendi/değişti, kilit kondu, `content/nadirlik.json` değişti: `npm run build`, sonra `dist/index.html` ve `dist/api/*.json` dosyalarını yeniden yükle. Gece işi bir sonraki çalışmada yeni listeyi kullanır.

## Sorun çıkarsa

- Gece işi hata verirse hiçbir seviye değişmez (tek transaction); hata mesajı cron e-postasına gelir. O günün satırı da yazılmaz, cron yarın yeniden dener. Aynı gün elle yeniden çalıştırmak güvenlidir.
- Bir günü yeniden hesaplatmak için (dikkat, o gün için ikinci adım olur): phpMyAdmin > `calisma` tablosundan o günün satırını sil, `gece.php`'yi çalıştır.
- Tüm algoritma geçmişini sıfırlamak: `seviye` ve `calisma` tablolarını boşalt (oylar kalır). Oyun yeniden içerik seviyelerine döner.
