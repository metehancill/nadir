import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
# CHROME=/yol/chrome ile sistem Chrome'u kullanılabilir; yoksa playwright'ın kendi Chromium'u
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH)
    pg=b.new_page(viewport={'width':420,'height':900})
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(pathlib.Path(ROOT,'dist','index.html').as_uri()); pg.wait_for_timeout(300)
    pg.evaluate("location.hash='paket-futbol'"); pg.wait_for_timeout(200)
    pg.click('[data-sec="0"]'); pg.wait_for_timeout(200)
    tests=['FENERBAHCE','beşiktas','TRABZONSPOR','Hakan sukur','kasimpasa','xyz']
    # Q1 of section 0 is kulüp
    for i,t in enumerate(['FENERBAHCE','HAKAN ŞÜKÜR','rovesata','Kaleci','Sarı kart','CİMBOM','ali sami yen']):
        pg.fill('#ans',t); pg.press('#ans','Enter'); pg.wait_for_timeout(120)
        if pg.query_selector('#fyes'): pg.click('#fyes'); pg.wait_for_timeout(120)   # cevap düzeltme onayı
        print(t,'->',pg.inner_text('.rbadge'),'|',pg.inner_text('.rname'))
        pg.click('#next'); pg.wait_for_timeout(100)
    print(pg.inner_text('.big'))
    print(pg.inner_text('#shr'))
    pg.screenshot(path=os.path.join(ROOT,'tmp','s_result2.png'),full_page=True)
    pg.evaluate("location.hash='ana'"); pg.wait_for_timeout(200)
    print(pg.inner_text('.hbox')[:150])
    b.close()
print('ERRS',errs)
sys.exit(1 if errs else 0)
