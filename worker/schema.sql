-- Nadirlik toplayıcısı D1 şeması (docs/nadirlik-sistemi.md §6.4)
CREATE TABLE IF NOT EXISTS kayit (
  gun TEXT NOT NULL, soru TEXT NOT NULL, mod TEXT NOT NULL,
  anahtar TEXT NOT NULL, cevap TEXT NOT NULL, seviye INTEGER NOT NULL,
  sure REAL NOT NULL, cihaz TEXT NOT NULL, alindi TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS kayit_gunluk_tekil ON kayit(gun, soru, cihaz) WHERE mod = 'gunluk';
CREATE INDEX IF NOT EXISTS kayit_soru ON kayit(soru, gun);
CREATE INDEX IF NOT EXISTS kayit_cihaz ON kayit(cihaz, alindi);
