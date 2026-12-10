# Nadirlik F3 tarayıcı testi (docs/nadirlik-sistemi.md §9, §12.2).
# İki anlık görüntülü sahte bir rarity.json ile derler: bugün yürürlükte olan görüntüde her cevap 4. seviye,
# yarın yürürlüğe girecek (en yeni) görüntüde her cevap 1. seviye. Günlük Patika bugünküyü, paket en yeniyi kullanmalı.
import os, sys, json, subprocess, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
TMP = os.path.join(ROOT, 'tmp'); os.makedirs(TMP, exist_ok=True)
GEN = r'''
const {loadContent}=require('./scripts/content.js'),M=require('./src/match.js');
const ist=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul'}).format(d);
const bugun=ist(new Date()),yarin=ist(new Date(Date.now()+86400000));
const c=loadContent(),snap=(y,s,p)=>({yururluk:y,uretim:'2027-01-01T00:00:00Z',ayarOzeti:'sha256:'+'0'.repeat(64),sorular:{}});
const A=snap(bugun),B=snap(yarin),ilk={};
for(const pk of c.packs)for(const sec of pk.sections)for(const p of sec.prompts){
  const bp=M.buildPrompt(p);ilk[p.q]=bp.entries[0].name;
  A.sorular[p.kimlik]={n:500,cevap:{}};B.sorular[p.kimlik]={n:500,cevap:{}};
  for(const e of bp.entries){const k=M.nKey(e.name);A.sorular[p.kimlik].cevap[k]={s:4,p:0.003};B.sorular[p.kimlik].cevap[k]={s:1,p:0.2783};}
}
require('fs').writeFileSync('tmp/rarity-fixture.json',JSON.stringify({v:1,anliklar:[A,B]}));
console.log(JSON.stringify(ilk));
'''
ilk = json.loads(subprocess.run(['node', '-e', GEN], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
OUT = os.path.join(TMP, 'rarity.html')
subprocess.run(['node', 'scripts/build.js', OUT], cwd=ROOT, check=True, env={**os.environ, 'NADIR_RARITY': os.path.join(TMP, 'rarity-fixture.json')})
fails = []
def check(c, m):
    print(('ok  ' if c else 'HATA') + ' ' + m)
    if not c: fails.append(m)
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    pg = b.new_page(viewport={'width': 420, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(pathlib.Path(OUT).as_uri()); pg.wait_for_timeout(300)
    # Günlük Patika: bugünkü görüntü (her cevap 4)
    pg.click('#dGo'); pg.wait_for_timeout(150)
    q = pg.inner_text('.qtxt')
    pg.fill('#ans', ilk[q]); pg.press('#ans', 'Enter'); pg.wait_for_timeout(100)
    rev = pg.inner_text('.rev')
    check('ÇOK NADİR' in rev, 'günlük: yürürlükteki görüntü kullanıldı (4. seviye)')
    check("oyuncuların %1'inden azı bunu yazdı" in rev, 'günlük: oran metni')
    pg.screenshot(path=os.path.join(TMP, 'r_gunluk.png'))
    for i in range(6):
        pg.click('#next'); pg.wait_for_timeout(60); pg.click('#skip'); pg.wait_for_timeout(60)
    pg.click('#next'); pg.wait_for_timeout(150)
    check("%1'inden azı" in pg.inner_text('#app') and '10 puan' in pg.inner_text('#app'), 'sonuç ekranında seviye ve oran')
    # paket: en yeni görüntü (her cevap 1)
    pg.evaluate("location.hash='paket-futbol'"); pg.wait_for_timeout(150)
    pg.click('[data-sec="0"]'); pg.wait_for_timeout(150)
    q = pg.inner_text('.qtxt')
    pg.fill('#ans', ilk[q]); pg.press('#ans', 'Enter'); pg.wait_for_timeout(100)
    rev = pg.inner_text('.rev')
    check('YAYGIN' in rev and "oyuncuların %28'i bunu yazdı" in rev, 'paket: en yeni görüntü ve oran')
    check(pg.evaluate('document.documentElement.scrollWidth') <= 420, 'yatay kaydırma yok')
    pg.evaluate("location.hash='sss'"); pg.wait_for_timeout(100)
    check('oyuncuların gerçekte ne yazdığına' in pg.inner_text('#app'), 'SSS: seviyeler oyuncu verisiyle güncelleniyor')
    b.close()
check(not errs, f'sayfa hatası yok {errs}')
print('\nRARITY', 'HATA' if fails else 'TAMAM', len(fails))
sys.exit(1 if fails else 0)
