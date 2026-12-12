<?php
// Ortak: ayar, veritabanı ve kayıt doğrulama. Doğrudan açılamaz (.htaccess).

function ayar(): array {
  static $c = null;
  return $c ??= require __DIR__ . '/config.php';
}

function db(): PDO {
  $c = ayar();
  return new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
}

function bitir(int $kod, $govde = null): void {
  http_response_code($kod);
  header('Cache-Control: no-store');
  if ($govde !== null) { header('Content-Type: application/json; charset=utf-8'); echo json_encode($govde, JSON_UNESCAPED_UNICODE); }
  exit;
}

// Kayıt biçimi sürüm 1 (src/template.html sendRecord). Geçerliyse temiz dizi, değilse null.
function kayitDogrula($k): ?array {
  $alanlar = ['v', 'gun', 'soru', 'mod', 'anahtar', 'cevap', 'seviye', 'sure', 'cihaz'];
  if (!is_array($k)) return null;
  $anahtarlar = array_keys($k); sort($anahtarlar); $beklenen = $alanlar; sort($beklenen);
  if ($anahtarlar !== $beklenen) return null;
  if ($k['v'] !== 1) return null;
  if (!is_string($k['gun']) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $k['gun'])) return null;
  [$y, $a, $g] = array_map('intval', explode('-', $k['gun']));
  if (!checkdate($a, $g, $y)) return null;
  if (!is_string($k['soru']) || strlen($k['soru']) > 40 || !preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $k['soru'])) return null;
  if (!in_array($k['mod'], ['gunluk', 'arsiv', 'paket', 'sinirsiz'], true)) return null;
  if (!is_string($k['anahtar']) || !preg_match('/^[a-z0-9]{0,60}$/', $k['anahtar'])) return null;
  if (!is_string($k['cevap']) || !preg_match('/^[a-z0-9]{0,120}$/', $k['cevap'])) return null;
  if (!is_int($k['seviye']) || $k['seviye'] < 0 || $k['seviye'] > 5) return null;   // 5: editörün seçimi (Albino Tilki), günlük patikada
  if (($k['cevap'] === '') !== ($k['seviye'] === 0)) return null;
  if (!is_int($k['sure']) && !is_float($k['sure'])) return null;
  if ($k['sure'] < 0 || $k['sure'] > 600) return null;
  if (!is_string($k['cihaz']) || !preg_match('/^[0-9a-f]{32}$/', $k['cihaz'])) return null;
  $k['sure'] = round((float)$k['sure'], 1);
  return $k;
}
