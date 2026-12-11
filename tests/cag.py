"""Çağ yolculuğu (tema ekranı): TEMALAR'da TARİH kartı manzara şeridiyle; tarih oyununda her soru bir çağ (HUD bölge adı + tilkide şapka),
SONRAKİ SORU'da sonraki çağa geçilir; ana sayfaya ve günlüğe dönünce orman ve şapkasız tilki."""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
URL = pathlib.Path(ROOT, 'dist', 'index.html').as_uri()
errs, fails = [], []

def check(name, cond, info=''):
    print(('ok    ' if cond else 'HATA  ') + name, info if not cond else '')
    if not cond: fails.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    for vw, vh, tag in ((1280, 800, 'masaüstü'), (420, 850, 'mobil')):
        pg = b.new_page(viewport={'width': vw, 'height': vh})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL + '#paketler'); pg.wait_for_timeout(300)
        card = pg.locator('.pcard.cag')
        check(tag + ': TARİH kartı çağ şeridiyle', card.count() == 1 and card.locator('img.cban').get_attribute('src').startswith('data:image/png'))
        check(tag + ': kartta çağ adları', 'ANTİK MISIR' in card.inner_text() and 'OSMANLI' in card.inner_text(), card.inner_text())
        check(tag + ': yatay kaydırma yok (temalar)', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        card.locator('[data-pack="tarih"]').click(); pg.wait_for_timeout(200)
        pg.click('[data-rnd]'); pg.wait_for_timeout(500)
        check(tag + ': 1. soru Antik Mısır', pg.inner_text('#hZone') == 'ANTİK MISIR', pg.inner_text('#hZone'))
        hat = pg.locator('#fox .hat')
        check(tag + ': tilkide nemes', hat.count() == 1 and hat.get_attribute('data-sapka') == 'nemes')
        hb, fb = hat.bounding_box(), pg.locator('#fox img').bounding_box()
        check(tag + ': şapka tilkinin başında', hb and fb and fb['x'] + fb['width'] * .6 < hb['x'] + hb['width'] / 2 < fb['x'] + fb['width'] and hb['y'] < fb['y'] + fb['height'] * .4, (hb, fb))
        pg.click('#skip'); pg.wait_for_timeout(900); pg.click('#next'); pg.wait_for_timeout(2600)
        check(tag + ': 2. soru Osmanlı', pg.inner_text('#hZone').startswith('OSMANLI'), pg.inner_text('#hZone'))
        check(tag + ': tilkide kavuk', pg.locator('#fox .hat').get_attribute('data-sapka') == 'kavuk')
        check(tag + ': yatay kaydırma yok (oyun)', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        pg.click('#quit'); pg.wait_for_timeout(300)
        pg.goto(URL + '#ana'); pg.wait_for_timeout(300); pg.click('#dGo'); pg.wait_for_timeout(1200)
        check(tag + ': günlükte orman, şapka yok', pg.locator('#fox .hat').count() == 0 and not pg.inner_text('#hZone').startswith(('ANTİK', 'OSMANLI')), pg.inner_text('#hZone'))
        pg.close()
    b.close()
check('sayfa hatası yok', not errs, errs)
sys.exit(1 if fails else 0)
