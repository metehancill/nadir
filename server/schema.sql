-- Tilki cevap toplama: MySQL / MariaDB şeması (cPanel > phpMyAdmin > İçe aktar ile bir kez çalıştır)
CREATE TABLE IF NOT EXISTS kayit (
  id      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  gun     DATE         NOT NULL,
  soru    VARCHAR(40)  NOT NULL,
  `mod`   VARCHAR(8)   NOT NULL,
  anahtar VARCHAR(60)  NOT NULL,
  cevap   VARCHAR(120) NOT NULL,
  seviye  TINYINT      NOT NULL,
  sure    DECIMAL(4,1) NOT NULL,
  cihaz   CHAR(32)     NOT NULL,
  alindi  DATETIME     NOT NULL,
  -- günlük modda (gun, soru, cihaz) tekil: diğer modlarda gunluk NULL olur, UNIQUE NULL'ları saymaz
  -- (tarihi metne çeviren ifade MariaDB'de üretilmiş sütunda yasak: hata 1901)
  gunluk  TINYINT AS (IF(`mod` = 'gunluk', 1, NULL)) STORED,
  UNIQUE KEY kayit_gunluk_tekil (gun, soru, cihaz, gunluk),
  KEY kayit_soru (soru, gun),
  KEY kayit_cihaz (cihaz, alindi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Nadirlik (CLAUDE.md > Nadirlik). oy: cihaz başına soru başına tek oy, ilk DOĞRU cevap; tüm modlar. Temizlik bu tabloya dokunmaz.
CREATE TABLE IF NOT EXISTS oy (
  soru   VARCHAR(40)  NOT NULL,
  cihaz  CHAR(32)     NOT NULL,
  cevap  VARCHAR(120) NOT NULL,
  alindi DATETIME     NOT NULL,
  PRIMARY KEY (soru, cihaz),
  KEY oy_cevap (soru, cevap)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Güncel seviyeler: yalnızca gece işinin en az bir kez değiştirdiği cevaplar; olmayan cevap içerik seviyesindedir.
CREATE TABLE IF NOT EXISTS seviye (
  soru   VARCHAR(40)  NOT NULL,
  cevap  VARCHAR(120) NOT NULL,
  seviye TINYINT      NOT NULL,
  gun    DATE         NOT NULL,
  PRIMARY KEY (soru, cevap)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- Gece işi günlüğü: İstanbul günü başına tek satır (günde bir kez kuralı). degisen: o gece değişen cevap sayısı.
CREATE TABLE IF NOT EXISTS calisma (
  gun     DATE     NOT NULL PRIMARY KEY,
  degisen INT      NOT NULL,
  bitti   DATETIME NOT NULL
) ENGINE=InnoDB;
