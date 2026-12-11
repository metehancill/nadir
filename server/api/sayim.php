<?php
// GET /api/sayim?pencere=90  (Authorization: Bearer <token>): soru başına sayımlar, salt okunur.
// n ve cevap: yalnızca günlük mod, her cihazın o sorudaki en eski kaydı.
// eslesmeyen: tüm modlar, listede olmayan girdiler (kayıt ve farklı cihaz sayısı).
require __DIR__ . '/ortak.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') bitir(405);
$token = ayar()['token'];
$yetki = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
if ($token === '' || !hash_equals('Bearer ' . $token, $yetki)) bitir(401);
$pencere = (int)($_GET['pencere'] ?? 90);
if ($pencere < 7 || $pencere > 365) bitir(400);

$db = db();
$bas = gmdate('Y-m-d', time() - $pencere * 86400);
$out = [];
$soru = function (string $id) use (&$out) {
  return $out[$id] ??= ['n' => 0, 'cevap' => (object)[], 'eslesmeyen' => (object)[], 'eslesmeyenCihaz' => (object)[]];
};

$s = $db->prepare("SELECT k.soru, k.cevap, COUNT(*) c FROM kayit k
  JOIN (SELECT soru, cihaz, MIN(gun) g FROM kayit WHERE `mod` = 'gunluk' AND gun >= ? GROUP BY soru, cihaz) f
    ON k.soru = f.soru AND k.cihaz = f.cihaz AND k.gun = f.g
  WHERE k.`mod` = 'gunluk' GROUP BY k.soru, k.cevap");
$s->execute([$bas]);
foreach ($s as $r) {
  $soru($r['soru']);
  $out[$r['soru']]['n'] += (int)$r['c'];
  if ($r['cevap'] !== '') $out[$r['soru']]['cevap']->{$r['cevap']} = (int)$r['c'];
}

$s = $db->prepare("SELECT soru, anahtar, COUNT(*) c, COUNT(DISTINCT cihaz) d FROM kayit
  WHERE cevap = '' AND anahtar <> '' AND gun >= ? GROUP BY soru, anahtar");
$s->execute([$bas]);
foreach ($s as $r) {
  $soru($r['soru']);
  $out[$r['soru']]['eslesmeyen']->{$r['anahtar']} = (int)$r['c'];
  $out[$r['soru']]['eslesmeyenCihaz']->{$r['anahtar']} = (int)$r['d'];
}

bitir(200, ['uretim' => gmdate('Y-m-d\TH:i:s\Z'), 'pencere' => $pencere, 'sorular' => (object)$out]);
