<?php
// Gece işi: günde bir kez seviyeleri günceller ve seviye.json yazar. Yalnızca komut satırından (cPanel cron), web'den açılamaz.
// cron: 0 0 * * *  (İstanbul 00:00, günlük patika değişirken; sunucu saati farklıysa ona göre)  php ~/public_html/api/gece.php
// Kurallar: CLAUDE.md > Nadirlik. Aynı İstanbul gününde ikinci çalıştırma seviyeleri değiştirmez, yalnızca seviye.json'ı yeniden yazar.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/ortak.php';
require __DIR__ . '/nadirlik.php';

function okuJson(string $ad): array {
  $j = json_decode((string)@file_get_contents(__DIR__ . '/' . $ad), true);
  if (!is_array($j)) { fwrite(STDERR, "$ad okunamadı (build çıktısı dist/api/$ad buraya yüklenmeli)\n"); exit(1); }
  return $j;
}
$ayar = okuJson('nadirlik.json');
$liste = okuJson('cevaplar.json');
$gun = istanbulGun();
$db = db();

try {
  $db->beginTransaction();
  // günde bir kez: bu günün satırı varsa (ya da başka bir çalıştırma şu an yazıyorsa, o bitince) hiçbir şey değişmez
  $s = $db->prepare('INSERT IGNORE INTO calisma (gun, degisen, bitti) VALUES (?, 0, UTC_TIMESTAMP())');
  $s->execute([$gun]);
  if ($s->rowCount() === 0) {
    $db->rollBack();
    echo "$gun: bugün zaten çalıştı, seviyeler değişmedi\n";
  } else {
    $oylar = [];
    foreach ($db->query('SELECT soru, cevap, COUNT(*) c FROM oy GROUP BY soru, cevap') as $r) $oylar[$r['soru']][$r['cevap']] = (int)$r['c'];
    $mevcut = [];
    foreach ($db->query('SELECT soru, cevap, seviye FROM seviye') as $r) $mevcut[$r['soru']][$r['cevap']] = (int)$r['seviye'];
    $degisen = gunlukHesap($liste, $oylar, $mevcut, $ayar);
    $yaz = $db->prepare('INSERT INTO seviye (soru, cevap, seviye, gun) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE seviye = VALUES(seviye), gun = VALUES(gun)');
    $say = 0;
    foreach ($degisen as $soru => $cevaplar) foreach ($cevaplar as $cevap => $sv) { $yaz->execute([$soru, $cevap, $sv, $gun]); $say++; }
    $db->prepare('UPDATE calisma SET degisen = ?, bitti = UTC_TIMESTAMP() WHERE gun = ?')->execute([$say, $gun]);
    $db->commit();   // ya hepsi ya hiçbiri
    echo "$gun: $say cevabın seviyesi değişti\n";
  }
} catch (Throwable $e) {
  if ($db->inTransaction()) $db->rollBack();
  fwrite(STDERR, "$gun: HATA, hiçbir seviye değişmedi: " . $e->getMessage() . "\n");
  exit(1);
}

// seviye.json her çalıştırmada veritabanından yeniden yazılır (yarım dosya görünmesin diye önce geçici dosya)
$mevcut = [];
foreach ($db->query('SELECT soru, cevap, seviye FROM seviye') as $r) $mevcut[$r['soru']][$r['cevap']] = (int)$r['seviye'];
$tmp = __DIR__ . '/seviye.json.tmp';
if (file_put_contents($tmp, json_encode(seviyeDosyasi($gun, $liste, $mevcut), JSON_UNESCAPED_UNICODE)) === false || !rename($tmp, __DIR__ . '/seviye.json')) {
  fwrite(STDERR, "seviye.json yazılamadı\n");
  exit(1);
}
