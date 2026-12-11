import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
errs=[]; fails=[]
def ok(c,m):
    print(('ok    ' if c else 'FAIL  ')+m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH)
    pg=b.new_page(viewport={'width':420,'height':900})
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(pathlib.Path(ROOT,'dist','index.html').as_uri()); pg.wait_for_timeout(400)
    # çark: yalnız simge, yazı yok
    ok(pg.inner_text('#menuBtn').strip()=='', 'menü düğmesinde yazı yok')
    ok(pg.query_selector('#menuBtn svg') is not None, 'menü düğmesi çark simgesi')
    pg.click('#menuBtn'); pg.wait_for_timeout(100)
    txt=pg.inner_text('#optList').upper()
    for k in ['DÜŞÜK GÜÇ','CEVAP DÜZELTME','REDDEDİLEN','PAYLAŞIM BAĞLANTISI']: ok(k in txt, 'ayar var: '+k)
    ok('RENK' not in txt and 'COLORBLIND' not in txt, 'renk körlüğü ayarı yok')
    ok(pg.get_attribute('[data-opt="fix"]','aria-checked')=='true', 'cevap düzeltme varsayılan açık')
    # düşük güç: tuval küçülür, animasyonlar (tilki) açık kalır
    pg.click('#ovlX'); pg.wait_for_timeout(50)
    pg.click('#dGo'); pg.wait_for_selector('.qtxt'); pg.wait_for_timeout(900)
    w0=pg.evaluate("document.getElementById('stageCv').width")
    pg.click('#menuBtn'); pg.click('[data-opt="low"]'); pg.wait_for_timeout(150); pg.click('#ovlX')
    w1=pg.evaluate("document.getElementById('stageCv').width")
    ok(w1<w0, f'düşük güçte tuval daha küçük ({w0} > {w1})')
    ok(pg.evaluate("getComputedStyle(document.querySelector('.b-sleep img')).animationName")!='none', 'düşük güçte tilki animasyonu açık')
    # cevap düzeltme: 'endonezia' (genel paketi, bölüm 1, soru 3: Endonezya) bulanık eşleşir
    def q3(typ):
        pg.evaluate("location.hash='paket-genel'"); pg.wait_for_timeout(200)
        pg.click('[data-sec="0"]'); pg.wait_for_timeout(300)
        for a in ['ARJANTIN','ANKARA']:
            pg.fill('#ans',a); pg.press('#ans','Enter'); pg.wait_for_timeout(120); pg.click('#next'); pg.wait_for_timeout(100)
        pg.fill('#ans',typ); pg.press('#ans','Enter'); pg.wait_for_timeout(150)
    q3('endonezia')
    ok(pg.query_selector('#fyes') is not None, 'bulanık cevapta onay sorusu çıkar')
    ok(pg.query_selector('.rbadge') is None, 'onaydan önce puanlanmaz')
    pg.click('#fno'); pg.wait_for_timeout(100)
    ok(pg.input_value('#ans')=='endonezia', 'HAYIR: cevap kutusu korunur (temizleme kapalı)')
    pg.press('#ans','Enter'); pg.wait_for_timeout(100); pg.click('#fyes'); pg.wait_for_timeout(150)
    ok(pg.query_selector('.rbadge') is not None, 'EVET: cevap puanlanır')
    # temizleme açıkken HAYIR kutuyu boşaltır
    pg.click('#menuBtn'); pg.click('[data-opt="clr"]'); pg.click('#ovlX'); pg.wait_for_timeout(50)
    q3('endonezia'); pg.click('#fno'); pg.wait_for_timeout(100)
    ok(pg.input_value('#ans')=='', 'HAYIR + temizle açık: kutu boş')
    # düzeltme kapalıyken hemen puanlanır
    pg.click('#menuBtn'); pg.click('[data-opt="fix"]'); pg.click('#ovlX'); pg.wait_for_timeout(50)
    q3('endonezia')
    ok(pg.query_selector('#fyes') is None and pg.query_selector('.rbadge') is not None, 'düzeltme kapalı: onay sorulmaz, hemen puanlanır')
    # paylaşım bağlantısı
    pg.click('#menuBtn'); pg.click('[data-opt="link"]'); pg.click('#ovlX'); pg.wait_for_timeout(50)
    for n in range(4):
        pg.click('#next'); pg.wait_for_selector('#skip', timeout=5000); pg.click('#skip'); pg.wait_for_timeout(120)   # yeni soru gelince pas geç (süre dolmasını bekleme)
    pg.click('#next'); pg.wait_for_timeout(300)
    ok('metehancill.github.io/tilki' in pg.inner_text('#shr'), 'paylaşım bağlantısı sonuca eklenir')    # kayıt kalıcılığı
    pg.reload(); pg.wait_for_timeout(300)
    st=pg.evaluate("JSON.parse(localStorage.getItem('nadir.v1')).opt")
    ok(st['low'] is True and st['fix'] is False and st['clr'] is True, 'ayarlar kayıtlı: '+str(st))
    # eski kayıt (opt yok) yüklenir
    pg.evaluate("var o=JSON.parse(localStorage.getItem('nadir.v1')); delete o.opt; localStorage.setItem('nadir.v1',JSON.stringify(o))"); pg.reload(); pg.wait_for_timeout(300)
    pg.click('#menuBtn'); ok(pg.get_attribute('[data-opt="fix"]','aria-checked')=='true', 'eski kayıt: varsayılan ayarlar gelir')
    b.close()
print('ERRS',errs, 'FAILS',fails)
sys.exit(1 if (errs or fails) else 0)