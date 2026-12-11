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
  -- günlük modda (gun, soru, cihaz) tekil: diğer modlarda NULL olur, UNIQUE NULL'ları saymaz
  tekil   VARCHAR(90) AS (IF(`mod` = 'gunluk', CONCAT(gun, soru, cihaz), NULL)) STORED,
  UNIQUE KEY kayit_gunluk_tekil (tekil),
  KEY kayit_soru (soru, gun),
  KEY kayit_cihaz (cihaz, alindi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
