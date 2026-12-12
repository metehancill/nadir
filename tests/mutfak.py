"""Mutfak (YEMEK teması): yolculuk yok, tilki tencereyi karıştırır (sprite gizli, #fox içinde .kit tuvali); kart, tencere ve cevap kutusu üst üste binmez;
doğru cevap açılınca tencerenin çevresinde malzemeler belirir, sırayla tencereye girer ve her biri baloncuk sesi çıkarır (çok nadir: 4);
pas geçince malzeme ve ses yok; alt ölçer TENCERE yüzdesi; sonraki soruda kart yerinde değişir; günlüğe dönünce orman tilkisi."""
import os, sys, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
URL = pathlib.Path(ROOT, 'dist', 'index.html').as_uri()
errs, fails = [], []
Y = json.load(open(os.path.join(ROOT, 'content', 'packs', 'yemek.json'), encoding='utf-8'))
NADIR = {q['q']: max(q['a'], key=lambda x: int(x.split(':')[0].rstrip('!'))).split(':', 1)[1].split('|')[0] for s_ in Y['sections'] for q in s_['prompts']}
# ses yerine sayaç: sfxPop sinüs osilatörü açar (diğer sesler kare/testere)
SPY = "window.__osc = []; const _c = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function(){ const o = _c.call(this); window.__osc.push(o); return o; };"
def pops(pg): return pg.evaluate("window.__osc.filter(o => o.type === 'sine').length")
# tuvalin sol kenarında (malzeme yuvası, tencere ve kuyruktan uzak) boyalı piksel var mı
LEFT = "(() => { const c = document.querySelector('#fox .kit'), d = c.getContext('2d').getImageData(0, 0, 40, c.height).data; let n = 0; for(let i = 3; i < d.length; i += 4) if(d[i]) n++; return n; })()"

def check(name, cond, info=''):
    print(('ok    ' if cond else 'HATA  ') + name, info if not cond else '')
    if not cond: fails.append(name)
def box(pg, sel): return pg.locator(sel).first.bounding_box()
def above(a, b): return a and b and a['y'] + a['height'] <= b['y'] + .5

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    for vw, vh, tag in ((1280, 800, 'masaüstü'), (420, 850, 'mobil'), (375, 667, 'küçük mobil')):
        pg = b.new_page(viewport={'width': vw, 'height': vh}); pg.add_init_script(SPY)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL + '#paket-yemek'); pg.wait_for_timeout(300); pg.click('[data-rnd]'); pg.wait_for_timeout(600)
        check(tag + ': mutfak açık, tilki sprite\'ı gizli', 'mutfak' in pg.get_attribute('body', 'class') and pg.locator('#fox .kit').is_visible() and not pg.locator('#fox .fw').is_visible())
        check(tag + ': bölge MUTFAK, ölçer TENCERE %0', pg.inner_text('#hZone') == 'MUTFAK' and pg.inner_text('#rkm').split() == ['TENCERE', '%0'], (pg.inner_text('#hZone'), pg.inner_text('#rkm')))
        kit, kart, cevap = box(pg, '#fox .kit'), box(pg, '.qc:last-child .fi'), box(pg, '.apan')
        check(tag + ': kart tencerenin üstünde, cevap kutusu altında', above(kart, kit) and above(kit, cevap), (kart, kit, cevap))
        check(tag + ': tencere ekrana sığar, yatay kaydırma yok', kit['x'] >= 0 and kit['x'] + kit['width'] <= vw and pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), kit)
        check(tag + ': soruda malzeme yok', pg.evaluate(LEFT) == 0)
        pg.click('#skip'); pg.wait_for_timeout(2500)
        check(tag + ': pas: malzeme ve baloncuk yok, tencere %0', pg.evaluate(LEFT) == 0 and pops(pg) == 0 and pg.inner_text('#hDist') == '%0', (pops(pg), pg.inner_text('#hDist')))
        pg.click('#next'); pg.wait_for_timeout(500)
        check(tag + ': sonraki soruda tek kart (yerinde değişir)', pg.locator('.qc').count() == 1 and pg.locator('.qc:last-child #ans').count() == 0 and pg.locator('#ans').count() == 1)
        q = pg.inner_text('.qc:last-child .qtxt'); pg.fill('#ans', NADIR[q]); pg.click('button[type=submit]'); pg.wait_for_timeout(600)
        check(tag + ': çok nadir: malzemeler havada belirdi', pg.evaluate(LEFT) > 0)
        pg.wait_for_timeout(3500)
        check(tag + ': 4 malzeme tencereye girdi, 4 baloncuk sesi', pops(pg) == 4, pops(pg))
        check(tag + ': açılan kart taşmaz', pg.evaluate("(() => { const e = document.querySelector('.qc:last-child .back'); return e.scrollHeight <= e.clientHeight; })()"))
        check(tag + ': tencere %14 (100 / 700)', pg.inner_text('#hDist') == '%14', pg.inner_text('#hDist'))
        check(tag + ': kartta yol yazmaz', ' m YOL' not in pg.inner_text('.qc:last-child .back'))
        # malzemeler düşerken çık, TARİH oyna, çık, yeniden YEMEK: eski malzeme yok, şapka --hat'ı kartı tencereye indirmez
        pg.click('#next'); pg.wait_for_timeout(300); pg.fill('#ans', NADIR[pg.inner_text('.qc:last-child .qtxt')]); pg.click('button[type=submit]'); pg.wait_for_timeout(500); n0 = pops(pg)
        pg.click('#quit'); pg.wait_for_timeout(300); pg.goto(URL + '#paketler'); pg.wait_for_timeout(300)
        pg.click('[data-pack="tarih"]'); pg.wait_for_timeout(600); pg.click('#quit'); pg.wait_for_timeout(300)
        pg.goto(URL + '#paket-yemek'); pg.wait_for_timeout(300); pg.click('[data-rnd]'); pg.wait_for_timeout(2500)
        check(tag + ': yarım kalan malzeme yeni oyuna taşmaz', pops(pg) == n0, (n0, pops(pg)))
        check(tag + ': TARİH sonrası kart yine tencerenin üstünde', above(box(pg, '.qc:last-child .fi'), box(pg, '#fox .kit')), (box(pg, '.qc:last-child .fi'), box(pg, '#fox .kit')))
        pg.goto(URL + '#ana'); pg.wait_for_timeout(300); pg.click('#dGo'); pg.wait_for_timeout(1200)
        check(tag + ': günlükte orman tilkisi', 'mutfak' not in (pg.get_attribute('body', 'class') or '') and pg.locator('#fox .fw').is_visible() and pg.locator('#fox .kit').count() == 0 and pg.inner_text('#hDist').endswith(' m'))
        pg.close()
    # gerçek oyunla rekor: 7 soru en nadir cevaplarla, sonra TEMALAR kartında REKOR ve paket sayfasında EN İYİ (bestKey kaydedilir)
    pg = b.new_page(viewport={'width': 1280, 'height': 800}); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#paket-yemek'); pg.wait_for_timeout(300); pg.click('[data-rnd]'); pg.wait_for_timeout(600)
    for i in range(7):
        pg.fill('#ans', NADIR[pg.inner_text('.qc:last-child .qtxt')]); pg.click('button[type=submit]'); pg.wait_for_timeout(900); pg.click('#next'); pg.wait_for_timeout(400)
    pg.wait_for_timeout(3500)
    best = pg.evaluate("JSON.parse(localStorage.getItem('nadir.v1')).best")
    check('rekor: oyun sonu paket kimliğiyle kaydedilir', best.get('yemek', {}).get('score') == 700 and 'undefined' not in best, best)
    pg.goto(URL + '#paketler'); pg.wait_for_timeout(300)
    check('rekor: YEMEK kartında REKOR: 700 PUAN', pg.locator('.pcard:has([data-pack="yemek"]) .rekor').all_inner_texts() == ['REKOR: 700 PUAN'], pg.locator('.rekor').all_inner_texts())
    check('YEMEK kartında aşçı tilki portresi, çağ listesi yok', (pg.locator('.pcard:has([data-pack="yemek"]) img.cban').get_attribute('src') or '').startswith('data:image/png') and pg.locator('.pcard:has([data-pack="yemek"]) .cags').count() == 0)
    pg.close()
    b.close()
check('konsolda hata yok', not errs, errs[:3])
sys.exit(1 if fails else 0)
