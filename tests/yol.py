"""Yol ve soru ekranı düzeni (sahte saat): sayfa kaymaz; soru kartı patikanın üstünde, cevap kutusu altında, yol ölçeri en altta;
"bunu mu demek istedin" balonu cevap kutusunun üstünde; tilki yürürken yol artar, eski kart sola akar, yeni kart ortaya gelir."""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
TOP = 700   # 7 soru x en nadir cevabın metresi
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
        pg.evaluate("location.hash='paket-genel'"); pg.clock.run_for(300)
        pg.click('[data-sec="0"]'); pg.wait_for_selector('#rkm'); pg.clock.run_for(500)
        py = pg.evaluate("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--py'))")
        check(tag + ': ipucu kutusu yok', pg.locator('.tip').count() == 0)
        check(tag + ': uyuyan tilki yok', pg.locator('.b-sleep').count() == 0)
        check(tag + ': yol 0 m, GECE', pg.inner_text('#hDist').strip() == '0 m' and pg.inner_text('#hZone').strip() == 'GECE', pg.inner_text('#hDist'))
        check(tag + ': ölçer boş', abs(frac(pg)) < .001, str(frac(pg)))
        check(tag + ': sayfa kaymaz', pg.evaluate("document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth"))
        q = pg.locator('.qc').bounding_box(); a = pg.locator('.apan').bounding_box(); m = pg.locator('#rkm').bounding_box(); hud = pg.locator('.gsub').bounding_box()
        check(tag + ': soru kartı patikanın üstünde', q['y'] + q['height'] <= py, f"{q} py={py}")
        check(tag + ': soru kartı HUD ile çakışmaz', q['y'] >= hud['y'] + hud['height'], f"{q} {hud}")
        check(tag + ': cevap kutusu patikanın altında', a['y'] >= py, f"{a} py={py}")
        check(tag + ': yol ölçeri en altta, cevap kutusunun altında', m['y'] >= a['y'] + a['height'] and m['y'] + m['height'] <= vh and m['width'] > vw * .8, f"{m} {a}")
        check(tag + ': kart ortada', abs(q['x'] + q['width'] / 2 - vw / 2) < 3, str(q))
        t = pg.locator('.tm').bounding_box(); i = pg.locator('#ans').bounding_box()
        check(tag + ': süre çubuğu cevap kutusunun hemen üstünde', 0 <= i['y'] - (t['y'] + t['height']) <= 14, f"{t} {i}")
        pg.fill('#ans', 'fransaa'); d = pg.locator('#dym').bounding_box()
        check(tag + ': öneri balonu cevap kutusunun üstünde', d is not None and d['y'] + d['height'] <= i['y'] and pg.locator('.apan').bounding_box()['height'] == a['height'], str(d))
        pg.fill('#ans', 'fransa'); pg.press('#ans', 'Enter'); pg.clock.run_for(1000)   # bölüm 0, soru 1: çok nadir cevap, +100 m
        check(tag + ': cevapta kart döner, yol henüz artmaz', pg.locator('.qc .flipped').count() == 1 and pg.inner_text('#hDist').strip() == '0 m', pg.inner_text('#hDist'))
        pg.click('#next'); pg.clock.run_for(300)
        old = pg.locator('.qc[data-i="0"]').bounding_box(); new = pg.locator('.qc[data-i="1"]').bounding_box()
        check(tag + ': tilki koşuyor', 'b-sprint' in pg.get_attribute('#fox', 'class'), pg.get_attribute('#fox', 'class'))
        check(tag + ': eski kart sola, yeni kart sağdan', old['x'] < q['x'] - 5 and new['x'] > q['x'] + 5, f"{old['x']} {new['x']} {q['x']}")
        pg.clock.run_for(4000)
        new = pg.locator('.qc[data-i="1"]').bounding_box()
        check(tag + ': yol 100 m', pg.inner_text('#hDist').strip() == '100 m', pg.inner_text('#hDist'))
        check(tag + ': 100 m şafak (manzara eğrisi: ~78 m şafak, ~249 m sabah, 490 m öğle)', pg.inner_text('#hZone').strip() == 'ŞAFAK', pg.inner_text('#hZone'))
        check(tag + ': tilkinin durduğu yerde 100 m tabelası', '100 m' in pg.locator('.tabela').all_inner_texts(), pg.locator('.tabela').all_inner_texts())
        ticks = pg.evaluate("[...document.querySelectorAll('.rkm-t s')].map(e => parseFloat(e.style.left))")
        check(tag + ': ölçerde şafak/sabah/öğle çentikleri', len(ticks) == 3 and abs(ticks[0] - 11.1) < 1 and abs(ticks[1] - 35.6) < 1 and abs(ticks[2] - 70) < 1, str(ticks))
        check(tag + ': ölçer 100/700', abs(frac(pg) - 100 / TOP) < .01, str(frac(pg)))
        check(tag + ': yeni kart ortaya gelir, eski kart gider', abs(new['x'] + new['width'] / 2 - vw / 2) < 3 and pg.locator('.qc[data-i="0"]').count() == 0, str(new))
        check(tag + ': tilki ortada durur', 'b-rest' in pg.get_attribute('#fox', 'class') and abs(pg.locator('#fox').bounding_box()['x'] - vw / 2) < 3)
        fw = pg.evaluate("(() => { const f = document.querySelector('#fox .fw'), k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')); return [f.offsetWidth / k, f.offsetHeight / k, getComputedStyle(f.firstElementChild).animationName]; })()")
        check(tag + ': tilki tek kare penceresi (88x48), bekleme kareleri döner', round(fw[0]) == 88 and round(fw[1]) == 48 and fw[2] == 'fr-rest', str(fw))
        check(tag + ': sayfa hâlâ kaymaz', pg.evaluate("document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth"))
        pg.close()
    b.close()
print('ERRS', errs)
sys.exit(1 if (errs or fails) else 0)
