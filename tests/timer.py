"""3 saniyelik okuma payı, ardından 25 saniyelik soru süresi (rengi yeşilden kırmızıya gider), uyuyan tilki ve popup çıkışı (sahte saat ile hızlı).
Süre dolunca: cevap yoksa 0 puan (Süre doldu); yazılmış ama gönderilmemiş cevap gönderilir."""
import re
import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
errs, fails = [], []

def check(name, cond, info=''):
    print(('ok    ' if cond else 'HATA  ') + name, info if not cond else '')
    if not cond: fails.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    pg = b.new_page(viewport={'width': 420, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.clock.install()
    pg.goto(pathlib.Path(ROOT, 'dist', 'index.html').as_uri())
    pg.evaluate("location.hash='paket-futbol'"); pg.clock.run_for(300)
    pg.click('[data-sec="0"]'); pg.clock.run_for(300)

    def hue():
        m = re.search(r'hsl\((\d+)', pg.evaluate("document.getElementById('tf').style.getPropertyValue('--c1')") or '')
        return int(m.group(1)) if m else None

    # okuma payı: 3-2-1, çubuk dolu ve mavi (rd), 25 sn henüz işlemiyor
    check('okuma payı: 3 ya da 2 gösterir', pg.inner_text('#ts').strip() in ('3', '2'), pg.inner_text('#ts'))
    check('okuma payı: çubuk mavi (rd) ve dolu', pg.get_attribute('#tf', 'class') == 'rd' and pg.evaluate("document.getElementById('tf').style.width") == '100%')
    pg.clock.run_for(2000)
    check('okuma payı 3 sn sürer (2 sn sonra hâlâ okuma)', pg.get_attribute('#tf', 'class') == 'rd' and pg.inner_text('#ts').strip() in ('1', '2'), pg.inner_text('#ts'))
    check('okuma payında cevap yazılabilir', pg.locator('#ans').count() == 1 and pg.locator('#ans').is_enabled())
    pg.clock.run_for(1200)
    check('süre 25 ile başlar', pg.inner_text('#ts').strip() in ('25', '24'), pg.inner_text('#ts'))
    check('süre başlayınca çubuk yeşil: renk tonu 120+', (hue() or 0) >= 120, str(hue()))
    check('beklerken tilki uyur', 'b-sleep' in pg.get_attribute('#buddy', 'class'))
    pg.clock.run_for(10000)
    check('10 sn sonra süre azalır', 13 <= int(pg.inner_text('#ts')) <= 16, pg.inner_text('#ts'))
    h_orta = hue()
    check('ortada renk sarıya döner (ton 40-90)', h_orta is not None and 40 <= h_orta <= 90, str(h_orta))
    check('süre ortasında hâlâ soru ekranı', pg.locator('#ans').count() == 1)
    pg.clock.run_for(10000)   # kalan ~4 sn
    h_son = hue()
    check('süre azaldıkça kırmızıya gider (ton düşer, 25 altı)', h_son is not None and h_son < h_orta and h_son <= 30, f'{h_orta} > {h_son}')
    check('son saniyelerde yanıp söner (low)', pg.get_attribute('#tf', 'class') == 'low', pg.get_attribute('#tf', 'class'))

    # 1) hiç cevap yazılmadı: 25 sn sonra 0 puan
    pg.clock.run_for(8000)
    check('süre dolunca cevap ekranı', pg.locator('.rev').count() == 1)
    check('0 puan: Süre doldu', 'Süre doldu' in pg.inner_text('.rname'), pg.inner_text('.rname'))
    check('rozet SİS', pg.inner_text('.rbadge').startswith('SİS'), pg.inner_text('.rbadge'))
    check('tilki uyur (0 puan)', 'b-sleep' in pg.get_attribute('#buddy', 'class'))
    check('mesafe 0', pg.inner_text('#hDist').strip().startswith('0'), pg.inner_text('#hDist'))

    # 2) cevap verince tilki yürür; popup sağa çıkar, sonraki soruda tilki yine uyur
    pg.clock.run_for(1200)
    pg.click('#next'); pg.clock.run_for(100)
    check('sonraki soruda yine okuma payı (3-2-1) ile başlar', pg.get_attribute('#tf', 'class') == 'rd' and pg.inner_text('#ts').strip() in ('3', '2'), pg.inner_text('#ts'))
    pg.clock.run_for(100)
    pg.fill('#ans', 'HAKAN ŞÜKÜR'); pg.press('#ans', 'Enter'); pg.clock.run_for(100)   # bölüm 0, soru 2: yaygın cevap
    check('yaygın cevapta tilki yürür', 'b-walk' in pg.get_attribute('#buddy', 'class'), pg.get_attribute('#buddy', 'class'))
    pg.clock.run_for(1500)
    pg.click('#next'); pg.clock.run_for(100)
    check('popup sağa çıkıyor (exit)', pg.evaluate("document.getElementById('grp').classList.contains('exit')"))
    pg.clock.run_for(2000)
    check('çıkıştan sonra yeni soru, tilki uyur', pg.locator('#ans').count() == 1 and 'b-sleep' in pg.get_attribute('#buddy', 'class'))

    # 3) yazılmış ama gönderilmemiş cevap süre bitince gönderilir
    pg.fill('#ans', 'kaleci'); pg.clock.run_for(3000 + 26000)   # 3 sn okuma payı + 25 sn süre
    check('yazılan cevap süre bitince gönderilir', pg.locator('.rev').count() == 1 and 'kaleci' in pg.inner_text('.rev').lower(), pg.inner_text('.rev')[:80] if pg.locator('.rev').count() else '-')
    b.close()
print('ERRS', errs)
sys.exit(1 if (errs or fails) else 0)
