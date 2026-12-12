"""Çağ yolculuğu (tema ekranı): FARKLI PATİKALAR'da TARİH kartı köşeden bakan kavuklu tilkiyle ve rekorla, düğmesi ara sayfa olmadan oyunu başlatır; tarih oyununda çağ YOLDAN seçilir
(0 m Antik Mısır, 550 m Osmanlı, aralar eşit; HUD bölge adı + tilkide şapka), pas çağı değiştirmez, kart ve arka plan alt pikselle akıcı kayar; ÇIK temalara döner; ana sayfaya ve günlüğe dönünce orman ve şapkasız tilki."""
import os, sys, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
URL = pathlib.Path(ROOT, 'dist', 'index.html').as_uri()
errs, fails = [], []
CAGLAR = ['ANTİK MISIR', 'PERS', 'ANTİK YUNAN', 'ROMA', 'VİKİNG', 'ORTA ÇAĞ AVRUPASI', 'JAPONYA · SAMURAY', 'OSMANLI · 16. YY']
T = json.load(open(os.path.join(ROOT, 'content', 'packs', 'tarih.json'), encoding='utf-8'))
EN_NADIR = {q['q']: max(q['a'], key=lambda x: int(x.split(':')[0].rstrip('!'))).split(':', 1)[1].split('|')[0] for s_ in T['sections'] for q in s_['prompts']}
def cag(m): return CAGLAR[min(7, int(m / (550 / 7) + 1e-9))]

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
        check(tag + ': oynanmamış temada rekor yok', pg.locator('.rekor').count() == 0)
        pg.evaluate("localStorage.setItem('nadir.v1', JSON.stringify({best: {tarih: {score: 45, depth: 450}}}))"); pg.reload(); pg.wait_for_timeout(300)
        rk = pg.locator('.pcard .rekor')
        check(tag + ': kartta REKOR, 400 m üstü kırmızı', rk.count() == 1 and rk.inner_text() == 'REKOR: 450 m' and rk.evaluate('e => getComputedStyle(e).color') == 'rgb(255, 74, 58)', rk.all_inner_texts())
        pg.evaluate("localStorage.removeItem('nadir.v1')"); pg.reload(); pg.wait_for_timeout(300)
        card = pg.locator('.pcard:has([data-pack="tarih"])')
        check(tag + ': TARİH kartında sol köşede kavuklu tilki', card.count() == 1 and card.locator('.pfox:not(.sag) img.pf-kavuk').count() == 1)
        check(tag + ': YEMEK kartında sağ köşede aşçı tilki', pg.locator('.pcard:has([data-pack="yemek"]) .pfox.sag img.pf-asci').count() == 1)
        check(tag + ': kartlarda teknik bilgi yok', all('soru' not in t and 'bölüm' not in t for t in pg.locator('.pcard').all_inner_texts()), pg.locator('.pcard').all_inner_texts())
        fb, cb = card.locator('.pfox').bounding_box(), card.bounding_box()
        check(tag + ': tilki kartın üstünden bakar, ekrandan taşmaz', fb['y'] < cb['y'] and fb['x'] >= 0 and fb['x'] + fb['width'] <= pg.viewport_size['width'], (fb, cb))
        check(tag + ': yatay kaydırma yok (temalar)', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        card.locator('[data-pack="tarih"]').click(); pg.wait_for_timeout(500)
        check(tag + ': ZAMANDA YÜRÜ doğrudan oyuna', pg.evaluate('location.hash') == '#oyun', pg.evaluate('location.hash'))
        check(tag + ': 0 m Antik Mısır', pg.inner_text('#hZone') == 'ANTİK MISIR', pg.inner_text('#hZone'))
        hat = pg.locator('#fox .hat')
        check(tag + ': tilkide nemes', hat.count() == 1 and hat.get_attribute('data-sapka') == 'nemes')
        hb, fb = hat.bounding_box(), pg.locator('#fox .fw').bounding_box()
        check(tag + ': şapka tilkinin başında', hb and fb and fb['x'] + fb['width'] * .6 < hb['x'] + hb['width'] / 2 < fb['x'] + fb['width'] and hb['y'] < fb['y'] + fb['height'] * .4, (hb, fb))
        pg.click('#skip'); pg.wait_for_timeout(900); pg.click('#next')
        # her karede kartın ve tuvalin konumu: yavaş kayışta da adım bir ekran pikselinden küçük olmalı (tam piksele yuvarlanmamalı)
        xs = pg.evaluate('''() => new Promise(res => { const o = []; const f = () => { const c = document.querySelector('.qc:first-child');
          o.push([c.getBoundingClientRect().left, getComputedStyle(document.getElementById('stageCv')).transform]); if(o.length < 150) requestAnimationFrame(f); else res(o); }; requestAnimationFrame(f); })''')
        steps = [a[0] - b[0] for a, b in zip(xs, xs[1:])]
        slow = [d for d in steps if 0 < d < 3]
        check(tag + ': kart yavaşken alt pikselle kayar', any(abs(d - round(d)) > .05 for d in slow), slow[-10:])
        check(tag + ': tuval kesirli kaydırılır', any(t != 'none' for _, t in xs), xs[:3])
        pg.wait_for_timeout(600)
        check(tag + ': pas çağı değiştirmez', pg.inner_text('#hZone') == 'ANTİK MISIR' and pg.locator('#fox .hat').get_attribute('data-sapka') == 'nemes', pg.inner_text('#hZone'))
        for k in range(2):   # en nadir cevaplarla ilerle: çağ yola göre değişir
            q = pg.inner_text('.qc:last-child .qtxt'); pg.fill('#ans', EN_NADIR[q]); pg.click('button[type=submit]'); pg.wait_for_timeout(900); pg.click('#next'); pg.wait_for_timeout(4500)
            m = int(pg.inner_text('#hDist').split()[0])
            check(tag + f': {m} m: {cag(m)}', pg.inner_text('#hZone') == cag(m), pg.inner_text('#hZone'))
        check(tag + ': çağ ilerledi, şapka değişti', m >= 79 and pg.locator('#fox .hat').get_attribute('data-sapka') != 'nemes', (m, pg.locator('#fox .hat').get_attribute('data-sapka')))
        check(tag + ': yatay kaydırma yok (oyun)', pg.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        pg.click('#quit'); pg.wait_for_timeout(300)
        check(tag + ': ÇIK temalara döner', pg.evaluate('location.hash') == '#paketler', pg.evaluate('location.hash'))
        pg.goto(URL + '#ana'); pg.wait_for_timeout(300); pg.click('#dGo'); pg.wait_for_timeout(1200)
        check(tag + ': günlükte orman, şapka yok', pg.locator('#fox .hat').count() == 0 and not pg.inner_text('#hZone').startswith(('ANTİK', 'OSMANLI')), pg.inner_text('#hZone'))
        pg.close()
    b.close()
check('sayfa hatası yok', not errs, errs)
sys.exit(1 if fails else 0)
