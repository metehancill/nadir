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
    for k in ['DÜŞÜK GÜÇ','PAYLAŞIM BAĞLANTISI']: ok(k in txt, 'ayar var: '+k)
    ok('RENK' not in txt and 'COLORBLIND' not in txt, 'renk körlüğü ayarı yok')
    ok('CEVAP DÜZELTME' not in txt and 'REDDEDİLEN' not in txt, 'eski cevap düzeltme ayarları kalktı')
    # düşük güç: tuval küçülür, animasyonlar (tilki) açık kalır
    pg.click('#ovlX'); pg.wait_for_timeout(50)
    pg.click('#yola'); pg.click('#dGo'); pg.wait_for_selector('.qc:last-child .qtxt'); pg.wait_for_timeout(900)
    w0=pg.evaluate("document.getElementById('stageCv').width")
    pg.click('#menuBtn'); pg.click('[data-opt="low"]'); pg.wait_for_timeout(150); pg.click('#ovlX')
    w1=pg.evaluate("document.getElementById('stageCv').width")
    ok(w1<w0, f'düşük güçte tuval daha küçük ({w0} > {w1})')
    pg.fill('#ans','x'); pg.press('#ans','Enter'); pg.click('#next'); pg.wait_for_timeout(100)
    ok(pg.evaluate("getComputedStyle(document.querySelector('#fox img')).animationName")!='none', 'düşük güçte tilki animasyonu açık (yürüyüş)')
    # yazım düzeltme: 'endonezia' (genel paketi, bölüm 1, soru 3: Endonezya). Yazarken öneri çıkar, Enter doğrudan kabul eder
    def q3(typ, enter=True):
        pg.evaluate("location.hash='paket-genel'"); pg.wait_for_timeout(200)
        pg.click('[data-sec="0"]'); pg.wait_for_timeout(300)
        for a in ['ARJANTIN','ANKARA']:
            pg.fill('#ans',a); pg.press('#ans','Enter'); pg.wait_for_timeout(120); pg.click('#next'); pg.wait_for_timeout(100)
        pg.fill('#ans',typ)
        if enter: pg.press('#ans','Enter'); pg.wait_for_timeout(150)
    q3('endonezia', enter=False)
    ok(pg.is_visible('#dym') and 'Endonezya' in pg.inner_text('#dym') and 'demek istedin' in pg.inner_text('#dym'), 'yazım hatasında "bunu mu demek istedin" önerisi çıkar: '+pg.inner_text('#dym'))
    pg.fill('#ans','endonezya'); ok(not pg.is_visible('#dym'), 'doğru yazımda öneri yok')
    pg.fill('#ans','xyzxyzxyz'); ok(not pg.is_visible('#dym'), 'alakasız yazıda öneri yok')
    pg.fill('#ans','endonzeya'); ok(pg.is_visible('#dym') and 'Endonezya' in pg.inner_text('#dym'), 'harf yer değiştirme (endonzeya) önerilir')
    pg.click('#dym'); ok(pg.input_value('#ans')=='Endonezya' and not pg.is_visible('#dym'), 'öneriye tıklayınca cevap kutusu doldurulur')
    ok(pg.evaluate("document.querySelector('.brow').firstElementChild.id")=='skip' and pg.evaluate("document.querySelector('.brow').lastElementChild.type")=='submit', 'PAS GEÇ solda, CEVAPLA sağda')
    q3('endonezia', enter=False)
    pg.press('#ans','Enter'); pg.wait_for_timeout(150)
    ok(pg.input_value('#ans')=='Endonezya' and pg.query_selector('.qc:last-child .rbadge') is None, '1. Enter öneriyi kutuya yazar, göndermez')
    pg.press('#ans','Enter'); pg.wait_for_timeout(150)
    ok(pg.query_selector('#fyes') is None and pg.query_selector('.qc:last-child .rbadge') is not None, '2. Enter cevabı onay sormadan gönderir')
    ok(pg.inner_text('.qc:last-child .rname')=='Endonezya', 'Endonezya olarak anlaşıldı')
    ok('BAŞKA CEVAPLAR' not in pg.inner_text('.qc:last-child .rev').upper(), 'sonuçta "Başka cevaplar" yok')
    # paylaşım bağlantısı
    pg.click('#menuBtn'); pg.click('[data-opt="link"]'); pg.click('#ovlX'); pg.wait_for_timeout(50)
    for n in range(4):
        pg.click('#next'); pg.wait_for_selector('#skip', timeout=5000); pg.click('#skip'); pg.wait_for_timeout(120)   # yeni soru gelince pas geç (süre dolmasını bekleme)
    pg.click('#next'); pg.wait_for_timeout(300)
    ok('metehancill.github.io/tilki' in pg.inner_text('#shr'), 'paylaşım bağlantısı sonuca eklenir')    # kayıt kalıcılığı
    pg.reload(); pg.wait_for_timeout(300)
    st=pg.evaluate("JSON.parse(localStorage.getItem('nadir.v1')).opt")
    ok(st['low'] is True and st['link'] is True, 'ayarlar kayıtlı: '+str(st))
    # eski kayıt (opt yok) yüklenir
    pg.evaluate("var o=JSON.parse(localStorage.getItem('nadir.v1')); delete o.opt; localStorage.setItem('nadir.v1',JSON.stringify(o))"); pg.reload(); pg.wait_for_timeout(300)
    pg.click('#menuBtn'); ok(pg.get_attribute('[data-opt="low"]','aria-checked')=='false' and pg.get_attribute('[data-opt="link"]','aria-checked')=='false', 'eski kayıt: varsayılan ayarlar gelir')
    b.close()
print('ERRS',errs, 'FAILS',fails)
sys.exit(1 if (errs or fails) else 0)