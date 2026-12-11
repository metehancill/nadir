"""Ana sayfa (karşılama): YOLA ÇIK günlük/sonsuz seçimini açar, GERİ kapatır; gün numarası 10 Aralık 2026 = #1;
bugün oynandıysa not, sayaç ve SONUCU GÖR; nasıl oynanır ve nadirlik bölümü; yatay kaydırma yok."""
import os, sys, json, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
ADLAR = json.load(open(os.path.join(ROOT, 'content', 'nadirlik.json'), encoding='utf-8'))['adlar']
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
        pg.clock.install(time='2026-12-12T09:00:00+03:00')
        pg.goto(pathlib.Path(ROOT, 'dist', 'index.html').as_uri() + '#ana'); pg.clock.run_for(500)
        check(tag + ': YOLA ÇIK var, seçim gizli', pg.is_visible('#yola') and not pg.is_visible('#dGo'))
        check(tag + ': gün kalan rozeti', 'KALDI' in pg.inner_text('.hbadge'))
        check(tag + ': eski üç bağlantı yok', pg.locator('[data-go]').count() == 0)
        check(tag + ': yatay kaydırma yok', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        fold = pg.inner_text('#nasil')
        check(tag + ': nadirlik adları', all(ADLAR['seviye_%d' % i].replace('i', 'İ').upper() in fold for i in range(1, 5)), fold)
        check(tag + ': nadirlik 4 kart', pg.locator('.htier').count() == 4)
        pg.screenshot(path=os.path.join(ROOT, 'tmp', 'k-%s-giris.png' % vw))
        pg.click('#yola'); pg.clock.run_for(100)
        check(tag + ': seçim açıldı', pg.is_visible('#dGo') and pg.is_visible('#dUnl') and not pg.is_visible('#yola'))
        check(tag + ': GÜNLÜK YOLCULUK #3 (12 Aralık)', 'GÜNLÜK YOLCULUK #3' in pg.inner_text('#dGo'), pg.inner_text('#dGo'))
        check(tag + ': SONSUZ ve yakında notu', 'SONSUZ' in pg.inner_text('#dUnl') and 'yakında' in pg.inner_text('#hpick'))
        check(tag + ': odak günlükte', pg.evaluate("document.activeElement.id") == 'dGo')
        pg.screenshot(path=os.path.join(ROOT, 'tmp', 'k-%s-secim.png' % vw))
        pg.click('#hBack'); pg.clock.run_for(100)
        check(tag + ': GERİ seçimi kapatır', pg.is_visible('#yola') and not pg.is_visible('#dGo'))
        # bugün oynandı
        pg.evaluate("""() => { const k = 'nadir.v1'; const s = JSON.parse(localStorage.getItem(k) || '{}'); s.daily = s.daily || {};
          s.daily['2026-12-12'] = {score: 24, depth: 230, tiers: [1,2,1,3,0,1,4], ans: [] }; localStorage.setItem(k, JSON.stringify(s)); }""")
        pg.reload(); pg.clock.run_for(500)
        hero = pg.inner_text('.hero')
        check(tag + ': tamamladın notu', 'BUGÜNKÜ YOLCULUĞU TAMAMLADIN' in hero and '24 puan' in hero and '230 m' in hero, hero)
        check(tag + ': SONUCU GÖR, YOLA ÇIK yok', pg.is_visible('#dSee') and pg.locator('#yola').count() == 0)
        sec = lambda: sum(int(x) * m for x, m in zip(pg.inner_text('#hcd').split(':'), (3600, 60, 1)))
        t0 = sec()
        check(tag + ': sayaç gece yarısına ~15 sa', 14 * 3600 + 3590 <= t0 <= 15 * 3600, pg.inner_text('#hcd'))
        pg.clock.run_for(3000)
        check(tag + ': sayaç işler', t0 - sec() == 3, pg.inner_text('#hcd'))
        pg.screenshot(path=os.path.join(ROOT, 'tmp', 'k-%s-bitti.png' % vw))
        pg.close()
    b.close()
print('ERRS', errs, 'FAILS', fails)
sys.exit(1 if (errs or fails) else 0)
