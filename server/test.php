<?php
// Kayıt doğrulayıcı testi: php server/test.php (CI'da çalışır; veritabanı gerekmez)
require __DIR__ . '/api/ortak.php';
$iyi = ['v' => 1, 'gun' => '2027-01-15', 'soru' => 'turk-dizisi', 'mod' => 'gunluk', 'anahtar' => 'superbaba',
        'cevap' => 'superbaba', 'seviye' => 4, 'sure' => 11.2, 'cihaz' => str_repeat('a1', 16)];
$hata = 0;
function bak(bool $c, string $m) { global $hata; echo ($c ? 'ok    ' : 'FAIL  ') . $m . "\n"; if (!$c) $hata++; }
function ile(array $d) { global $iyi; return kayitDogrula(array_merge($iyi, $d)); }

bak(kayitDogrula($iyi) !== null, 'geçerli kayıt');
bak(ile(['sure' => 25]) !== null, 'tam sayı süre');
bak(ile(['anahtar' => '', 'cevap' => '', 'seviye' => 0]) !== null, 'pas geçilen soru');
bak(ile(['anahtar' => 'gulpare', 'cevap' => '', 'seviye' => 0]) !== null, 'listede olmayan cevap');
bak(kayitDogrula(json_decode(json_encode($iyi), true)) !== null, 'JSON gidiş-dönüş');
$fazla = $iyi; $fazla['ip'] = '1.2.3.4'; bak(kayitDogrula($fazla) === null, 'bilinmeyen alan reddedilir');
$eksik = $iyi; unset($eksik['cihaz']); bak(kayitDogrula($eksik) === null, 'eksik alan reddedilir');
bak(kayitDogrula('x') === null, 'dizi olmayan gövde');
foreach ([
  ['v' => 2], ['v' => '1'], ['gun' => '2027-02-30'], ['gun' => '15.01.2027'], ['soru' => 'Turk Dizisi'], ['soru' => 'a--b'],
  ['soru' => str_repeat('a', 41)], ['mod' => 'x'], ['anahtar' => 'Süper'], ['anahtar' => str_repeat('a', 61)],
  ['cevap' => '<b>'], ['seviye' => 5], ['seviye' => '4'], ['seviye' => 0], ['cevap' => '', 'seviye' => 2],
  ['sure' => -1], ['sure' => 601], ['sure' => '3'], ['cihaz' => 'ABC'], ['cihaz' => str_repeat('g', 32)],
] as $d) bak(ile($d) === null, 'reddedilir: ' . json_encode($d, JSON_UNESCAPED_UNICODE));
bak(ile(['sure' => 3.14159])['sure'] === 3.1, 'süre bir ondalığa yuvarlanır');
exit($hata ? 1 : 0);
