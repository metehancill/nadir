<?php
// POST /api/c: oyundan tek cevap kaydı (navigator.sendBeacon, gövde JSON). Sayfa yanıtı okumaz.
require __DIR__ . '/ortak.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') bitir(405);
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== ayar()['origin']) bitir(403);
$ham = file_get_contents('php://input', false, null, 0, 1025);
if ($ham === false || strlen($ham) > 1024) bitir(400);
$k = kayitDogrula(json_decode($ham, true));
if ($k === null) bitir(400);

$db = db();
// hız sınırı: aynı cihaz dakikada en çok 30 kayıt
$s = $db->prepare('SELECT COUNT(*) FROM kayit WHERE cihaz = ? AND alindi > UTC_TIMESTAMP() - INTERVAL 1 MINUTE');
$s->execute([$k['cihaz']]);
if ((int)$s->fetchColumn() >= 30) bitir(429);

// günlük modda (gun, soru, cihaz) tekil: ilk kayıt kalır, sonrakiler sessizce atılır
$db->prepare('INSERT IGNORE INTO kayit (gun, soru, `mod`, anahtar, cevap, seviye, sure, cihaz, alindi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())')
   ->execute([$k['gun'], $k['soru'], $k['mod'], $k['anahtar'], $k['cevap'], $k['seviye'], $k['sure'], $k['cihaz']]);
// nadirlik oyu: cihazın bu sorudaki ilk doğru cevabı, tüm modlar (PRIMARY KEY soru+cihaz; sonrakiler sessizce atılır)
if ($k['cevap'] !== '') {
  $db->prepare('INSERT IGNORE INTO oy (soru, cihaz, cevap, alindi) VALUES (?, ?, ?, UTC_TIMESTAMP())')
     ->execute([$k['soru'], $k['cihaz'], $k['cevap']]);
}

// shortcut: eski ham kayıt temizliği (oy tablosuna dokunmaz) cron yerine ~her 500 kayıtta bir; trafik çok düşerse cPanel cron'a taşı
if (random_int(1, 500) === 1) {
  $db->prepare('DELETE FROM kayit WHERE alindi < UTC_TIMESTAMP() - INTERVAL ? DAY')->execute([(int)ayar()['ham_kayit_gun']]);
}
bitir(204);
