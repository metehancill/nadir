import os, pathlib
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
# CHROME=/yol/chrome ile sistem Chrome'u kullanılabilir; yoksa playwright'ın kendi Chromium'u
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
import sys
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH)
    pg=b.new_page(viewport={'width':420,'height':900})
    pg.on('console',lambda m: errs.append(('console',m.type,m.text)) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: errs.append(('pageerror',str(e))))
    pg.goto(pathlib.Path(ROOT,'dist','index.html').as_uri()); pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_home.png'),full_page=False)
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_home_full.png'),full_page=True)
    pg.click('#dGo'); pg.wait_for_selector('.qc:last-child .qtxt'); pg.wait_for_timeout(300)
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_game.png'))
    # answer with a typo/caps test
    q=pg.inner_text('.qc:last-child .qtxt'); print('Q1:',q)
    pg.fill('#ans','GALATASARAY'); pg.press('#ans','Enter'); pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_review.png'))
    print('rev:',pg.inner_text('.qc:last-child .rev')[:200].replace('\n',' | '))
    for i in range(6):
        pg.click('#next'); pg.wait_for_timeout(100)
        print('Q:',pg.inner_text('.qc:last-child .qtxt'))
        pg.click('#skip'); pg.wait_for_timeout(100)
    pg.click('#next'); pg.wait_for_timeout(300)
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_result.png'),full_page=True)
    print(pg.inner_text('#shr'))
    # sonuç ekranı: patika haritası (7 basamak), seri (ilk gün 1), sonraki adım düğmesi
    if pg.locator('.pmap rect').count()!=7: errs.append(('sonuc','patika haritasında 7 basamak olmalı'))
    if 'SERİ: 1 GÜN' not in pg.inner_text('.seri'): errs.append(('sonuc','seri 1 gün olmalı: '+pg.inner_text('.seri')))
    if not pg.query_selector('#more'): errs.append(('sonuc','SINIRSIZ OYNA düğmesi yok'))
    if pg.evaluate('document.documentElement.scrollWidth')>420: errs.append(('sonuc','yatay kaydırma var'))
    # navigation
    for h in ['paketler','paket-genel','arsiv','gunluk','sss','ayarlar']:
        pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(150)
    # FARKLI PATİKALAR: gizli genel görünmez, tema paketleri görünür
    pg.evaluate("location.hash='paketler'"); pg.wait_for_timeout(150)
    if pg.locator('[data-pack="genel"]').count()!=0: errs.append(('paketler','genel paketi FARKLI PATİKALAR listesinde görünmemeli'))
    if pg.locator('[data-pack="tarih"]').count()!=1: errs.append(('paketler','tarih teması listede olmalı'))
    # tema paketi: bölüm yok, tek RASTGELE 7 SORU düğmesi; oyun yalnızca o paketten 7 soru çeker
    pg.evaluate("location.hash='paket-tarih'"); pg.wait_for_timeout(150)
    if pg.locator('[data-sec]').count()!=0 or pg.locator('[data-rnd]').count()!=1: errs.append(('tema','tema sayfasında bölüm yerine tek rastgele düğme olmalı'))
    import json
    tq = {q['q'] for s in json.load(open(os.path.join(ROOT,'content','packs','tarih.json'),encoding='utf-8'))['sections'] for q in s['prompts']}
    pg.click('[data-rnd]'); pg.wait_for_selector('.qc:last-child .qtxt'); pg.wait_for_timeout(300)
    seen = []
    for i in range(7):
        seen.append(pg.inner_text('.qc:last-child .qtxt').strip())
        pg.click('#skip'); pg.wait_for_timeout(100); pg.click('#next'); pg.wait_for_timeout(300)
    if len(set(seen)) != 7 or not set(seen) <= tq: errs.append(('tema','tema oyunu tarih paketinden 7 farklı soru çekmeli: '+str(seen)))
    try: pg.wait_for_selector('#shr', timeout=10000)
    except Exception: errs.append(('tema','7 sorudan sonra sonuç ekranı gelmeli'))
    pg.evaluate("location.hash='paket-genel'"); pg.wait_for_timeout(150)
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_pack.png'))
    pg.click('[data-sec="1"]'); pg.wait_for_timeout(200)
    print('PACK Q:',pg.inner_text('.qc:last-child .qtxt'))
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_pack_game.png'))
    pg.click('#menuBtn'); pg.wait_for_timeout(100); pg.screenshot(path=os.path.join(ROOT,'tmp','s_menu.png'))
    b.close()
print('ERRS',errs)
sys.exit(1 if errs else 0)
