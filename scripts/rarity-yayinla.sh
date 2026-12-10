#!/usr/bin/env bash
# rarity.yml'nin son adımı (docs/nadirlik-sistemi.md §10.1 adım 6-8, §10.4).
# Girdi: content/rarity.json (değişmiş), tmp/nadirlik/{pr.md, rapor.md, karar.json}. Ortam: GH_TOKEN (bot), APP_SLUG, GITHUB_REPOSITORY.
set -euo pipefail
REPO="$GITHUB_REPOSITORY"; OWNER="${REPO%%/*}"
YURURLUK=$(node -p "const a=require('./content/rarity.json').anliklar; a[a.length-1].yururluk")
ETIKET=$(node -p "require('./tmp/nadirlik/karar.json').etiket")
OTO=$(node -p "require('./tmp/nadirlik/karar.json').oto")

BOT_ID=$(gh api "users/${APP_SLUG}%5Bbot%5D" --jq .id)
git config user.name "${APP_SLUG}[bot]"
git config user.email "${BOT_ID}+${APP_SLUG}[bot]@users.noreply.github.com"
git remote set-url origin "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git"

# etiketler (varsa hata yok sayılır)
for L in nadirlik-raporu oto-birlesme editor-onayi; do gh api "repos/$REPO/labels" -f name="$L" -f color=0e8a16 >/dev/null 2>&1 || true; done

# 1) eksik cevap raporu: tek açık issue
NUM=$(gh api "repos/$REPO/issues?labels=nadirlik-raporu&state=open&per_page=1" --jq '.[0].number // empty')
if [ -z "$NUM" ]; then
  NUM=$(gh api "repos/$REPO/issues" -f title="Nadirlik: eksik cevap raporu" -F body=@tmp/nadirlik/rapor.md -f "labels[]=nadirlik-raporu" --jq .number)
else
  gh api -X PATCH "repos/$REPO/issues/$NUM" -F body=@tmp/nadirlik/rapor.md >/dev/null
fi
printf '\nRapor: #%s\n' "$NUM" >> tmp/nadirlik/pr.md

# 2) bot/nadirlik dalı: main + yeni rarity.json (her turda yeniden kurulur)
git checkout -B bot/nadirlik
git add content/rarity.json
git commit -q -m "icerik(nadirlik): anlık görüntü, yürürlük $YURURLUK"
git push -f -q origin bot/nadirlik

# 3) PR: varsa güncelle, yoksa aç
TITLE="icerik(nadirlik): anlık görüntü, yürürlük $YURURLUK"
PR=$(gh api "repos/$REPO/pulls?head=${OWNER}:bot/nadirlik&state=open" --jq '.[0].number // empty')
if [ -z "$PR" ]; then
  PR=$(gh api "repos/$REPO/pulls" -f title="$TITLE" -f head=bot/nadirlik -f base=main -F body=@tmp/nadirlik/pr.md --jq .number)
else
  gh api -X PATCH "repos/$REPO/pulls/$PR" -f title="$TITLE" -F body=@tmp/nadirlik/pr.md >/dev/null
fi
gh api -X PUT "repos/$REPO/issues/$PR/labels" -f "labels[]=$ETIKET" >/dev/null

# 4) §10.4: koşullar sağlanıyorsa GitHub otomatik birleştirmesi (zorunlu CI yeşil olunca squash); değilse kapalı
if [ "$OTO" = "true" ]; then
  gh pr merge "$PR" -R "$REPO" --auto --squash
else
  gh pr merge "$PR" -R "$REPO" --disable-auto >/dev/null 2>&1 || true
fi
echo "PR #$PR ($ETIKET), rapor #$NUM"
