# Nadirlik toplayıcısı (Cloudflare Worker + D1)

Tanım: `docs/nadirlik-sistemi.md` §5.1, §6. Kod: `src/index.js`. Testler: `node worker/test.mjs` (`npm run check` içinde).

Bu klasör yalnızca kod içerir; Cloudflare hesabında kurulum elle bir kez yapılır. Kurulum bitmeden ve `content/aydinlatma.md` hukuk uzmanınca onaylanıp `[DOLDUR]` alanları doldurulmadan `content/rarity.config.json` içindeki `uc` boş kalır (doğrulayıcı bunu zorlar).

## Kurulum sırası

Gerekenler: `tilkigame.com` alanının Cloudflare'e eklenmiş olması, Node 22, `npx wrangler login`.

1. **DNS (Cloudflare panosu > tilkigame.com > DNS):** GitHub Pages kayıtları eklenir: dört `A` kaydı `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; `CNAME` `www` → `metehancill.github.io`. İlk aşamada hepsi **DNS only** (gri bulut).
2. **GitHub (depo > Settings > Pages):** Custom domain `tilkigame.com`. Sertifika verilince "Enforce HTTPS" işaretlenir.
3. **Cloudflare:** kayıtlar **Proxied** (turuncu bulut) yapılır; SSL/TLS modu **Full (strict)**.
4. **Veritabanı:**
   ```
   cd worker
   npx wrangler d1 create tilki-nadirlik --location weur
   ```
   Çıktıdaki `database_id` değeri `wrangler.toml` içine yazılır (bu değer gizli değildir, commit edilir).
   ```
   npx wrangler d1 execute tilki-nadirlik --remote --file schema.sql
   ```
5. **Sayım anahtarı:** uzun rastgele bir değer üretilir (ör. `openssl rand -hex 32`) ve iki yere aynı girilir:
   - `npx wrangler secret put NADIR_SAYIM_TOKEN`
   - GitHub depo > Settings > Secrets and variables > Actions > `NADIR_SAYIM_TOKEN`
   Değer sohbete, koda ya da commit'e yazılmaz.
6. **Yayın:** `npx wrangler deploy`. Rota `tilkigame.com/api/*` ve günlük temizlik (03:00 UTC) `wrangler.toml`'dan gelir.
7. **Deneme:**
   ```
   curl -i -X POST https://tilkigame.com/api/c -H 'origin: https://tilkigame.com' --data '{"v":1,"gun":"2027-01-15","soru":"turk-dizisi","mod":"paket","anahtar":"deneme","cevap":"","seviye":0,"sure":1,"cihaz":"00000000000000000000000000000000"}'
   ```
   Beklenen: `204`. Sonra deneme kaydı silinir:
   ```
   npx wrangler d1 execute tilki-nadirlik --remote --command "DELETE FROM kayit WHERE cihaz = '00000000000000000000000000000000'"
   ```
8. **Açma:** hukuk onayı ve dolu aydınlatma metniyle birlikte `content/rarity.config.json` → `"uc": "https://tilkigame.com/api"` ayrı bir PR ile yazılır. Onay tarihi `docs/nadirlik-sistemi.md` §17'ye eklenir.

## Kayıt silme isteği

Oyuncu cihaz kimliğini gönderirse:
```
npx wrangler d1 execute tilki-nadirlik --remote --command "DELETE FROM kayit WHERE cihaz = '<32 haneli kimlik>'"
```

## Hesaplama botu (GitHub, F2)

`.github/workflows/rarity.yml` saat başı çalışır; `uc` boşken hiçbir şey yapmaz. Çalışması için bir kez:

1. **GitHub App** (depo sahibi; github.com > Settings > Developer settings > GitHub Apps > New): ad `tilki-nadirlik-bot`, webhook kapalı. Depo izinleri: Contents **Read and write**, Pull requests **Read and write**, Issues **Read and write**. Yalnızca `metehancill/nadir` deposuna kurulur.
2. App sayfasındaki **App ID** → depo gizli değişkeni `NADIR_BOT_APP_ID`; "Generate a private key" ile inen `.pem` dosyasının içeriği → `NADIR_BOT_KEY`. Dosya sohbete ya da depoya konmaz.
3. **Depo > Settings > General:** "Allow auto-merge" açılır.
4. **`main` kuralı (Settings > Rules > Rulesets):** "Require a pull request before merging" (1 onay) için Bypass list'e `tilki-nadirlik-bot` eklenir, mod **For pull requests only**. Zorunlu denetimler (`check`, `browser`) bypass dışında kalır.
5. Deneme: Actions > Nadirlik > Run workflow. `bot/nadirlik` PR'ı ve `nadirlik-raporu` etiketli issue açılmalı.

`content/rarity.config.json` içindeki `otoSinir` 0 olduğu sürece PR'lar editör onayı bekler (`editor-onayi` etiketi). İlk 3 PR elle incelendikten sonra `otoSinir` ayrı bir PR ile artırılabilir (docs/nadirlik-sistemi.md §14).
