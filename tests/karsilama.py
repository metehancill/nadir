"""Ana sayfa (karşılama): YOLA ÇIK tek tıkla günlüğü başlatır; altında YOLCULUK #n (10 Aralık 2026 = #1), ARŞİV, TEMALAR, SONSUZ;
bugün oynandıysa düğme ikiye bölünür: SONUCU GÖR + yeni güne sayaç | SONSUZ, alttaki SONSUZ kalkar; nasıl oynanır ve nadirlik; yatay kaydırma yok."""
import os, sys, json, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
ADLAR = json.load(open(os.path.join(ROOT, 'content', 'nadirlik.json'), encoding='utf-8'))['adlar']
errs, fails = [], []

def check(name, cond, info=''):
    print(('ok    ' if cond else 'HATA  ') + name, info if not cond else '')
    if not cond: fails.append(name)

def page(b, vw, vh):
    pg = b.new_page(viewport={'width': vw, 'height': vh})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.clock.install(time='2026-12-12T09:00:00+03:00')
    pg.goto(pathlib.Path(ROOT, 'dist', 'index.html').as_uri() + '#ana'); pg.clock.run_for(500)
    return pg

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    for vw, vh, tag in ((1280, 800, 'masaüstü'), (420, 850, 'mobil')):
        pg = page(b, vw, vh)
        hero = pg.inner_text('.hero')
        check(tag + ': sloganlar yok', 'ana yoldan' not in hero and 'aklına gelmeyen' not in hero, hero)
        check(tag + ': ana sayfa tilkisi bekleme karelerinde', 'b-rest' in pg.get_attribute('#buddy', 'class') and pg.evaluate("getComputedStyle(document.querySelector('#buddy img')).animationName") == 'fr-rest')
        check(tag + ': YOLA ÇIK var, SONUCU GÖR yok', 'YOLA ÇIK' in pg.inner_text('#dGo') and pg.locator('#dSee').count() == 0)
        check(tag + ': YOLCULUK #3 (12 Aralık)', pg.inner_text('.hno').strip() == 'YOLCULUK #3', pg.inner_text('.hno'))
        check(tag + ': ARŞİV, FARKLI PATİKALAR, SINIRSIZ PATİKA', [x.strip() for x in pg.locator('.hlk').all_inner_texts()] == ['ARŞİV', 'FARKLI PATİKALAR', 'SINIRSIZ PATİKA'], pg.locator('.hlk').all_inner_texts())
        check(tag + ': yatay kaydırma yok', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        fold = pg.inner_text('#nasil')
        check(tag + ': nadirlik adları', all(ADLAR['seviye_%d' % i].replace('i', 'İ').upper() in fold for i in range(1, 5)), fold)
        pg.screenshot(path=os.path.join(ROOT, 'tmp', 'k-%s-oynamadi.png' % vw))
        pg.click('[data-go="arsiv"]'); pg.clock.run_for(200)
        check(tag + ': ARŞİV eski patikalara gider', pg.evaluate('location.hash') == '#arsiv')
        pg.evaluate("location.hash='ana'"); pg.clock.run_for(300)
        pg.click('[data-go="paketler"]'); pg.clock.run_for(200)
        check(tag + ': TEMALAR farklı patikalara gider', pg.evaluate('location.hash') == '#paketler')
        pg.evaluate("location.hash='ana'"); pg.clock.run_for(300)
        pg.click('#dGo'); pg.clock.run_for(1500)
        check(tag + ': tek tıkla günlük başlar', pg.evaluate('location.hash') == '#oyun' and pg.locator('.qc:last-child .qtxt').count() == 1)
        pg.close()
        # bugün oynandı
        pg = page(b, vw, vh)
        pg.evaluate("""() => { const k = 'nadir.v1'; const s = JSON.parse(localStorage.getItem(k) || '{}'); s.daily = s.daily || {};
          s.daily['2026-12-12'] = {score: 24, depth: 230, tiers: [1,2,1,3,0,1,4], ans: [] }; localStorage.setItem(k, JSON.stringify(s)); }""")
        pg.reload(); pg.clock.run_for(500)
        check(tag + ': YOLA ÇIK yok, SONUCU GÖR + SONSUZ', pg.locator('#dGo').count() == 0 and pg.is_visible('#dSee') and 'SINIRSIZ PATİKA' in pg.inner_text('.hsplit #dUnl'))
        bg = lambda i: pg.evaluate("getComputedStyle(document.getElementById('%s')).backgroundColor" % i)
        check(tag + ': SONSUZ turuncu, SONUCU GÖR koyu', bg('dUnl') == 'rgb(255, 138, 61)' and bg('dUnl') != bg('dSee'), bg('dUnl'))
        check(tag + ': alttaki SONSUZ yok', [x.strip() for x in pg.locator('.hlk').all_inner_texts()] == ['ARŞİV', 'FARKLI PATİKALAR'], pg.locator('.hlk').all_inner_texts())
        check(tag + ': oynandıysa tilki uyur', 'b-sleep' in pg.get_attribute('#buddy', 'class') and pg.evaluate("getComputedStyle(document.querySelector('#buddy img')).animationName") == 'fr-sleep')
        check(tag + ': YOLCULUK #3 · TAMAMLANDI', pg.inner_text('.hno').strip() == 'YOLCULUK #3 · TAMAMLANDI', pg.inner_text('.hno'))
        sec = lambda: sum(int(x) * m for x, m in zip(pg.inner_text('#hcd').split(':'), (3600, 60, 1)))
        t0 = sec()
        check(tag + ': sayaç gece yarısına ~15 sa', 14 * 3600 + 3590 <= t0 <= 15 * 3600, pg.inner_text('#hcd'))
        pg.clock.run_for(3000)
        check(tag + ': sayaç işler', t0 - sec() == 3, pg.inner_text('#hcd'))
        check(tag + ': yatay kaydırma yok (oynadı)', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        pg.screenshot(path=os.path.join(ROOT, 'tmp', 'k-%s-oynadi.png' % vw))
        pg.close()
    b.close()
print('ERRS', errs, 'FAILS', fails)
sys.exit(1 if (errs or fails) else 0)
