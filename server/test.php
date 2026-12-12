<?php
// Kayıt doğrulayıcı testi: php server/test.php (CI'da çalışır; veritabanı gerekmez)
require __DIR__ . '/api/ortak.php';
require __DIR__ . '/api/nadirlik.php';
$iyi = ['v' => 1, 'gun' => '2027-01-15', 'soru' => 'turk-dizisi', 'mod' => 'gunluk', 'anahtar' => 'superbaba',
        'cevap' => 'superbaba', 'seviye' => 4, 'sure' => 11.2, 'cihaz' => str_repeat('a1', 16)];
$hata = 0;
function bak(bool $c, string $m) { global $hata; echo ($c ? 'ok    ' : 'FAIL  ') . $m . "\n"; if (!$c) $hata++; }
function ile(array $d) { global $iyi; return kayitDogrula(array_merge($iyi, $d)); }

bak(kayitDogrula($iyi) !== null, 'geçerli kayıt');
bak(ile(['sure' => 25]) !== null, 'tam sayı süre');
bak(ile(['anahtar' => '', 'cevap' => '', 'seviye' => 0]) !== null, 'pas geçilen soru');
bak(ile(['anahtar' => 'gulpare', 'cevap' => '', 'seviye' => 0]) !== null, 'listede olmayan cevap');
bak(ile(['seviye' => 5]) !== null, 'editörün seçimi (seviye 5)');
bak(kayitDogrula(json_decode(json_encode($iyi), true)) !== null, 'JSON gidiş-dönüş');
$fazla = $iyi; $fazla['ip'] = '1.2.3.4'; bak(kayitDogrula($fazla) === null, 'bilinmeyen alan reddedilir');
$eksik = $iyi; unset($eksik['cihaz']); bak(kayitDogrula($eksik) === null, 'eksik alan reddedilir');
bak(kayitDogrula('x') === null, 'dizi olmayan gövde');
foreach ([
  ['v' => 2], ['v' => '1'], ['gun' => '2027-02-30'], ['gun' => '15.01.2027'], ['soru' => 'Turk Dizisi'], ['soru' => 'a--b'],
  ['soru' => str_repeat('a', 41)], ['mod' => 'x'], ['anahtar' => 'Süper'], ['anahtar' => str_repeat('a', 61)],
  ['cevap' => '<b>'], ['seviye' => 6], ['seviye' => '4'], ['seviye' => 0], ['cevap' => '', 'seviye' => 2],
  ['sure' => -1], ['sure' => 601], ['sure' => '3'], ['cihaz' => 'ABC'], ['cihaz' => str_repeat('g', 32)],
] as $d) bak(ile($d) === null, 'reddedilir: ' . json_encode($d, JSON_UNESCAPED_UNICODE));
bak(ile(['sure' => 3.14159])['sure'] === 3.1, 'süre bir ondalığa yuvarlanır');

// --- nadirlik algoritması ---
$E = [0.10, 0.03, 0.005];
bak(hedefSeviye(0.10, $E) === 1 && hedefSeviye(0.0999, $E) === 2 && hedefSeviye(0.03, $E) === 2, 'eşik sınırları (1/2)');
bak(hedefSeviye(0.005, $E) === 3 && hedefSeviye(0.0049, $E) === 4 && hedefSeviye(0.0, $E) === 4, 'eşik sınırları (3/4)');
bak(adimAt(1, 4, 1) === 2 && adimAt(4, 1, 1) === 3 && adimAt(2, 2, 1) === 2 && adimAt(1, 4, 2) === 3, 'en çok bir basamak');
$A = ['esikler' => $E, 'minCihaz' => 100, 'adim' => 1];
$L = ['s1' => ['gs' => [1, 1], 'fb' => [1, 0], 'goz' => [3, 0], 'ordu' => [2, 0]], 's2' => ['gs' => [4, 0]]];
$O = ['s1' => ['gs' => 2, 'fb' => 60, 'goz' => 40, 'yok' => 999], 's2' => ['gs' => 50]];
$d = gunlukHesap($L, $O, [], $A);
bak(!isset($d['s1']['gs']), 'kilitli cevap az yazılsa da yerinde kalır');
bak(!isset($d['s1']['fb']), 'yaygın cevap yaygın kalır (60/102)');
bak(($d['s1']['goz'] ?? 0) === 2, 'çok yazılan nadir cevap bir basamak yükselir (3 -> 2, hedef 1)');
bak(($d['s1']['ordu'] ?? 0) === 3, 'kimsenin yazmadığı cevap bir basamak düşer (2 -> 3)');
bak(!isset($d['s2']), 'eşik altı soru (50 < 100) değişmez');
bak(!isset($d['s1']['yok']), 'listede olmayan cevap yok sayılır');
$O2 = ['s1' => ['gs' => 98, 'fb' => 1, 'goz' => 1], 's2' => ['gs' => 500]];
$d2 = gunlukHesap($L, $O2, [], $A);
bak(($d2['s1']['fb'] ?? 0) === 2, 'payda listedeki doğru cevaplar, kilitliler dahil (1/100 -> 2)');
bak(($d2['s2']['gs'] ?? 0) === 3, 'yalıtım: aynı cevap başka soruda kendi oyuyla (s2: 4 -> 3)');
bak(gunlukHesap($L, $O, ['s1' => ['goz' => 2]], $A)['s1']['goz'] === 1, 'mevcut seviye tablodan okunur (2 -> 1)');
bak(gunlukHesap($L, $O, ['s1' => ['goz' => 1]], $A) === ['s1' => ['ordu' => 3]], 'hedefe varmış cevap değişmez');
$f = seviyeDosyasi('2027-01-02', $L, ['s1' => ['fb' => 1, 'goz' => 2, 'gs' => 3], 's2' => ['gs' => 3]]);
bak(json_encode($f) === '{"gun":"2027-01-02","sorular":{"s1":{"goz":2},"s2":{"gs":3}}}', 'seviye.json: yalnızca içerikten farklı ve kilitsiz');
bak(istanbulGun(gmmktime(21, 30, 0, 1, 1, 2027)) === '2027-01-02' && istanbulGun(gmmktime(20, 59, 0, 1, 1, 2027)) === '2027-01-01', 'İstanbul günü (UTC+3)');
$ayarDosya = json_decode(file_get_contents(__DIR__ . '/../content/nadirlik.json'), true);
bak(is_array($ayarDosya['esikler'] ?? null) && is_int($ayarDosya['minCihaz'] ?? null) && is_int($ayarDosya['adim'] ?? null), 'content/nadirlik.json PHP ile okunur');
exit($hata ? 1 : 0);
