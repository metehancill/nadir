"""Rakım ölçer: kazanılan metre HUD'a, ölçere ve bölge adına yansır; ilk soruda ipucu cümlesi görünür (sahte saat)."""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
errs, fails = [], []

def check(name, cond, info=''):
    print(('ok    ' if cond else 'HATA  ') + name, info if not cond else '')
    if not cond: fails.append(name)

def frac(pg):
    return float(pg.evaluate("getComputedStyle(document.getElementById('rkm')).getPropertyValue('--a')") or -1)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    for vw, vh, tag in ((1280, 800, 'masaüstü'), (420, 850, 'mobil')):
        pg = b.new_page(viewport={'width': vw, 'height': vh})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.clock.install()
        pg.goto(pathlib.Path(ROOT, 'dist', 'index.html').as_uri())
        pg.evaluate("location.hash='paket-futbol'"); pg.clock.run_for(300)
        pg.click('[data-sec="0"]'); pg.wait_for_selector('#rkm'); pg.clock.run_for(300)
        check(tag + ': ilk soruda ipucu cümlesi', pg.locator('.tip').count() == 1 and 'NADİR' in pg.inner_text('.tip b'))
        check(tag + ': rakım ölçer var, 0 m', pg.locator('#rkm').count() == 1 and pg.inner_text('#hDist').startswith('0'))
        check(tag + ': ölçer boş', abs(frac(pg)) < .001, str(frac(pg)))
        check(tag + ': bölge GECE', pg.inner_text('#hZone').strip() == 'GECE')
        box = pg.locator('#rkm').bounding_box()
        check(tag + ': ölçer ekran içinde', box and box['x'] >= 0 and box['x'] + box['width'] <= vw + 1, str(box))
        pg.fill('#ans', 'orduspor'); pg.press('#ans', 'Enter'); pg.clock.run_for(2500)   # bölüm 0, soru 1: çok nadir cevap, +100 m
        check(tag + ': rakım 100 m', pg.inner_text('#hDist').strip() == '100 m', pg.inner_text('#hDist'))
        check(tag + ': ölçer 100/450', abs(frac(pg) - 100 / 450) < .01, str(frac(pg)))
        pg.clock.run_for(600); pg.click('#next'); pg.clock.run_for(2500)
        check(tag + ': ikinci soruda ipucu yok', pg.locator('.tip').count() == 0)
        check(tag + ': ikinci soruda rakım korunur', pg.inner_text('#hDist').strip() == '100 m' and abs(frac(pg) - 100 / 450) < .01)
        check(tag + ': yatay kaydırma yok', pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"))
        pg.close()
    b.close()
print('ERRS', errs)
sys.exit(1 if (errs or fails) else 0)


