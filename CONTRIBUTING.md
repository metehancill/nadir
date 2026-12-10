# Katkı rehberi — Nadir

Bu belge, Nadir'i birlikte nasıl geliştirdiğimizi anlatır: yerel kurulum, branch düzeni, commit mesajları ve içerik kuralları.

## Yerel kurulum

Gerekenler: Git, Node.js 20+ ve (tarayıcı testleri için) Python 3 ile Playwright.

```
git clone https://github.com/metehancill/tilki.git
cd nadir
npm install
npm run check        # doğrula + derle + günlük seçim testi
```

Oyunu denemek için `dist/index.html` dosyasını tarayıcıda aç. `dist/` git'e girmez; `npm run build` ile her zaman yeniden üretilir.

Tarayıcı testleri (isteğe bağlı, CI zaten çalıştırır):

```
pip install playwright
python -m playwright install chromium
npm test
```

Python komutun farklıysa `PYTHON` ortam değişkeniyle ver (ör. `PYTHON=python3 npm test`).

Claude Code kullanıyorsan proje klasöründe `claude` yaz; proje kurallarını `CLAUDE.md`'den okur.

## Branch düzeni

| Branch | Ne için | Nereden açılır | Nereye birleşir |
|---|---|---|---|
| `main` | Yayına hazır sürüm; her push GitHub Pages'e yayınlanır | — | — |
| `pack/<id>` | Bir paketin birleştirme branch'i (`futbol`, `cevrimici`, `mavi-ekran`, `nota-kutusu`) | `main` | `main` (PR, 1 onay) |
| `<ad>/<konu>` | Kısa ömürlü içerik işi, ör. `recep/futbol-lakaplar` | `pack/<id>` | `pack/<id>` (PR), birleşince silinir |
| `feat/<konu>`, `fix/<konu>` | Motor / arayüz / betik işleri | `main` | `main` (PR, 1 onay) |

Kişi başına kalıcı branch açmıyoruz: her iş kendi kısa ömürlü branch'inde yapılır ve birleşince silinir.

```
 main            ●────────────────●───────────────────────────●──────>  GitHub Pages
                 │                ▲  │                        ▲
                 │ feat/ses-ayari │  │ main'i al (PR)         │ PR (1 onay + CI)
                 ├───●───●────────┘  │                        │
                 │  PR (1 onay+CI)   ▼                        │
 pack/futbol     └───●───────────●───●────────────────────────┘
                     │           ▲
                     │           │ PR (CI)
 recep/futbol-...    └──●────●───┘   birleşince silinir

 Aynı düzen: pack/cevrimici, pack/mavi-ekran, pack/nota-kutusu
```

### Adım adım: içerik işi

```
git switch pack/futbol
git pull
git switch -c recep/futbol-lakaplar
# content/packs/futbol.json dosyasını düzenle
npm run check
git add content/packs/futbol.json
git commit -m "icerik(futbol): taraftar lakapları sorusu"
git push -u origin recep/futbol-lakaplar
```

Sonra GitHub'da **`pack/futbol`'a** PR aç (taban branch'i `main` değil, `pack/futbol` seç). Birleşince branch'ini sil.

### `pack/*` branch'lerini güncel tutmak

`main`'e motor değişikliği girdikçe paket branch'leri geride kalır. Düzenli olarak (en geç `main`'e PR açmadan önce) `main`'i paket branch'ine al: GitHub'da `main` → `pack/<id>` yönünde bir PR aç ya da PR sayfasındaki **Update branch** düğmesini kullan. `pack/*` korumalı olduğu için doğrudan push yerine PR kullan.

### Motor / arayüz işi

`main`'den `feat/<konu>` ya da `fix/<konu>` aç, doğrudan `main`'e PR gönder.

## Kurallar

- `main` ve `pack/*` korumalı: doğrudan push yok, her şey PR ile girer.
- `main`'e giren PR'lar 1 onay ve yeşil CI (`check`, `browser`) ister. `pack/*` PR'ları yeşil CI ister.
- `CODEOWNERS` gözden geçireni otomatik önerir: paket dosyaları ikimize, motor dosyaları metehancill'e.

## Commit mesajları

Biçim: `tür(kapsam): kısa özet` (Türkçe, küçük harfle başla, sonda nokta yok).

| Tür | Ne zaman |
|---|---|
| `icerik` | Soru/cevap ekleme, düzeltme (kapsam: paket id'si) |
| `feat` | Yeni özellik |
| `fix` | Hata düzeltme |
| `docs` | Belgeler |
| `test` | Testler |
| `ci` | GitHub Actions, depo ayarları |
| `chore` | Bakım, bağımlılıklar |

Örnekler: `icerik(nota-kutusu): Eurovision listesine 4 katılımcı`, `fix(eşleştirme): 5 harfli girişte bulanık eşleşme`.

## İçerik kuralları

Ayrıntılı kurallar [CLAUDE.md](CLAUDE.md) içinde, **"İçerik yazma kuralları"** bölümündedir. Özetle:

- Her cevap gerçekten doğru olmalı; emin değilsen ekleme, kaynakla doğrula.
- Kalıcı bilgi: güncel teknik direktör, sezon sonucu, transfer, trend yok.
- Şarkı sözü, şiir, alıntı yok; yalnızca eser adı. Küfür ve siyaset yok.
- Bir soruda en az ~8 cevap ve en az bir 1. seviye.
- Her değişiklikten sonra `npm run validate`: 0 hata.

### Günlük seçim kayması (önemli)

Günlük 7 soru, tüm havuz ve `content/packs.json` sırası üzerinden seçilir (GDD §6). Şunlar geçmiş ve gelecek günlerin sorularını **değiştirir**:

- `content/packs.json` sırasını değiştirmek,
- herhangi bir pakete soru ya da bölüm eklemek/çıkarmak, soruların sırasını değiştirmek.

Bunu `npm run check` içindeki `tests/daily.js` yakalar ve CI kırmızı olur. Bilerek yaptıysan `node tests/daily.js --write` ile `tests/fixtures/daily.json` dosyasını yeniden üret, PR'da belirt ve `PROGRESS.md`'ye yaz. Yalnızca var olan bir sorunun cevap listesini değiştirmek seçimi kaydırmaz.
