<?php
// Bu dosyayı sunucuda config.php adıyla kopyala ve doldur. config.php git'e girmez.
return [
  'db_dsn'  => 'mysql:host=localhost;dbname=KULLANICI_tilki;charset=utf8mb4',
  'db_user' => 'KULLANICI_tilki',
  'db_pass' => '',
  'origin'  => 'https://tilkigame.com',   // kayıtlar yalnızca bu kökenden kabul edilir
  'token'   => '',                        // sayım ucu için uzun rastgele metin (boşsa sayım kapalı)
  'ham_kayit_gun' => 90,                  // bundan eski ham kayıtlar silinir
];
