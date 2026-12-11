<?php
// Nadirlik algoritması: saf fonksiyonlar (veritabanı yok). Kurallar: CLAUDE.md > Nadirlik. Test: php server/test.php
// Ayarlar content/nadirlik.json'dan gelir (build dist/api/nadirlik.json olarak kopyalar).

// Pay -> hedef seviye (1 yaygın .. 4 çok nadir). esikler büyükten küçüğe, ör. [0.10, 0.03, 0.005].
function hedefSeviye(float $pay, array $esikler): int {
  foreach ($esikler as $i => $e) if ($pay >= $e) return $i + 1;
  return 4;
}

// Mevcut seviyeden hedefe en çok $adim basamak.
function adimAt(int $mevcut, int $hedef, int $adim): int {
  return $mevcut + max(-$adim, min($adim, $hedef - $mevcut));
}

// Bir gecelik hesap. Hiçbir şeye yazmaz; yalnızca değişecek seviyeleri döndürür.
//   $liste:  [kimlik => [cevap => [icerikSeviyesi, kilit 0/1]]]   (dist/api/cevaplar.json)
//   $oylar:  [kimlik => [cevap => oySayisi]]                      (oy tablosu; listede olmayan cevaplar yok sayılır)
//   $mevcut: [kimlik => [cevap => seviye]]                        (seviye tablosu; yoksa içerik seviyesi)
//   $ayar:   ['esikler' => [...], 'minCihaz' => 100, 'adim' => 1]
// Dönüş: [kimlik => [cevap => yeniSeviye]] yalnızca değişenler.
function gunlukHesap(array $liste, array $oylar, array $mevcut, array $ayar): array {
  $degisen = [];
  foreach ($liste as $kimlik => $cevaplar) {
    $oy = $oylar[$kimlik] ?? [];
    $n = 0;
    foreach ($cevaplar as $cevap => $_) $n += $oy[$cevap] ?? 0;   // payda: listedeki doğru cevaplar (kilitliler dahil)
    if ($n < $ayar['minCihaz']) continue;
    foreach ($cevaplar as $cevap => [$icerik, $kilit]) {
      if ($kilit) continue;
      $simdi = $mevcut[$kimlik][$cevap] ?? $icerik;
      $yeni = adimAt($simdi, hedefSeviye(($oy[$cevap] ?? 0) / $n, $ayar['esikler']), $ayar['adim']);
      if ($yeni !== $simdi) $degisen[$kimlik][$cevap] = $yeni;
    }
  }
  return $degisen;
}

// Oyunun okuduğu seviye.json: içerik seviyesinden farklı olan (ve kilitsiz) cevaplar.
function seviyeDosyasi(string $gun, array $liste, array $mevcut): array {
  $out = [];
  foreach ($mevcut as $kimlik => $cevaplar)
    foreach ($cevaplar as $cevap => $s) {
      $l = $liste[$kimlik][$cevap] ?? null;
      if ($l && !$l[1] && $l[0] !== $s) $out[$kimlik][$cevap] = $s;
    }
  return ['gun' => $gun, 'sorular' => (object)$out];
}

// İstanbul tarihi (sunucu saatine güvenme).
function istanbulGun(?int $zaman = null): string {
  return (new DateTimeImmutable('@' . ($zaman ?? time())))->setTimezone(new DateTimeZone('Europe/Istanbul'))->format('Y-m-d');
}
