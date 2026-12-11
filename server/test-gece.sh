#!/usr/bin/env bash
# Gece işi uçtan uca testi (gerçek MySQL/MariaDB ile; CI'da "sunucu" işi çalıştırır).
# Gerekli: npm run build yapılmış olmalı; DB_HOST DB_USER DB_PASS DB_NAME ortam değişkenleri.
set -euo pipefail
D=$(mktemp -d)
cp server/api/*.php "$D"; cp dist/api/*.json "$D"
cat > "$D/config.php" <<PHP
<?php return ['db_dsn' => 'mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4', 'db_user' => '$DB_USER', 'db_pass' => '$DB_PASS',
  'origin' => 'https://tilkigame.com', 'token' => '', 'ham_kayit_gun' => 90];
PHP
M="mysql -h$DB_HOST -u$DB_USER -p$DB_PASS $DB_NAME"
$M < server/schema.sql
# ilk sorunun çok nadir (4) ve kilitsiz bir cevabına 100 oy: hedef 1, bir gecede yalnızca 3'e çıkmalı
read -r SORU CEVAP <<<"$(node -e "
const L=require('$D/cevaplar.json');
for (const [k,v] of Object.entries(L)) for (const [c,[t,kl]] of Object.entries(v)) if (t===4&&!kl) { console.log(k+' '+c); process.exit(0); }")"
node -e "let s='INSERT INTO oy (soru,cihaz,cevap,alindi) VALUES ';const r=[];for(let i=0;i<100;i++)r.push(\"('$SORU','\"+i.toString(16).padStart(32,'0')+\"','$CEVAP',UTC_TIMESTAMP())\");console.log(s+r.join(',')+';')" | $M
# beklenen: oylanan cevap (4>3) + aynı sorudaki oysuz, kilitsiz, 4 olmayan her cevap (pay 0, hedef 4: bir basamak iner)
BEK=$(node -e "const v=require('$D/cevaplar.json')['$SORU'];console.log(1+Object.values(v).filter(([t,k])=>!k&&t<4).length)")
php "$D/gece.php" | tee /dev/stderr | grep -q ": $BEK cevabın seviyesi değişti"
[ "$($M -N -e "SELECT seviye FROM seviye WHERE soru='$SORU' AND cevap='$CEVAP'")" = 3 ] || { echo 'FAIL seviye 3 olmalı'; exit 1; }
node -e "const d=require('$D/seviye.json'); if (d.sorular['$SORU']['$CEVAP']!==3) process.exit(1)" || { echo 'FAIL seviye.json'; exit 1; }
php "$D/gece.php" | tee /dev/stderr | grep -q 'zaten çalıştı'
[ "$($M -N -e "SELECT seviye FROM seviye WHERE soru='$SORU' AND cevap='$CEVAP'")" = 3 ] || { echo 'FAIL ikinci çalıştırma seviyeyi değiştirdi'; exit 1; }
[ "$($M -N -e "SELECT COUNT(*) FROM calisma")" = 1 ] || { echo 'FAIL calisma tek satır olmalı'; exit 1; }
echo 'gece işi: tamam'
