"""Cevap toplama: UC boşken ya da sayfa başka alan adındayken hiç kayıt gitmez;
tilkigame.com'da her soru sonunda tek kayıt gider; VERİ PAYLAŞIMI kapalıyken gitmez.
Nadirlik: seviye.json yalnızca tilkigame.com'da okunur ve cevap seviyesini değiştirir.
Ağa çıkılmaz: sayfa route ile sunulur, navigator.sendBeacon sahte işlevle yakalanır."""
import os, sys, json, glob, re, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
HTML = pathlib.Path(ROOT, 'dist', 'index.html').read_text(encoding='utf-8')
assert HTML.count("var UC = '';") == 1, 'UC satırı bulunamadı ya da boş değil'
HTML_UC = HTML.replace("var UC = '';", "var UC = 'https://tilkigame.com/api';")
# soru metni -> (kimlik, ilk cevabın görünen adı)
Q = {}
for f in glob.glob(os.path.join(ROOT, 'content', 'packs', '*.json')):
    for s in json.load(open(f, encoding='utf-8-sig'))['sections']:
        for p in s['prompts']: Q[p['q']] = (p['kimlik'], p['a'][0].split(':', 1)[1].split('|')[0])
# sahte seviye.json: kilitsiz her cevap 4 (çok nadir)
CEVAPLAR = json.loads(pathlib.Path(ROOT, 'dist', 'api', 'cevaplar.json').read_text(encoding='utf-8'))
SEVIYE = json.dumps({'gun': '2027-01-01', 'sorular': {k: {c: 4 for c, (t, kilit) in v.items() if not kilit} for k, v in CEVAPLAR.items()}})
SPY = "window.__rec=[]; navigator.sendBeacon=function(u,d){ window.__rec.push({u:u,d:JSON.parse(d)}); return true; };"
errs = []; fails = []
def ok(c, m):
    print(('ok    ' if c else 'FAIL  ') + m)
    if not c: fails.append(m)

def page(b, url, html):
    pg = b.new_page(viewport={'width': 420, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(SPY)
    pg.istek = []
    pg.on('request', lambda r: pg.istek.append(r.url) if 'seviye.json' in r.url else None)
    if html is not None:
        pg.route(re.compile(r'^https://(tilkigame\.com|metehancill\.github\.io)/'), lambda r: r.fulfill(status=200, content_type='text/html; charset=utf-8', body=html))
        pg.route(re.compile(r'/api/seviye\.json$'), lambda r: r.fulfill(status=200, content_type='application/json', body=SEVIYE))
    pg.goto(url); pg.wait_for_timeout(400)
    return pg

def answer(pg, txt):
    if txt:
        pg.fill('#ans', txt); pg.press('#ans', 'Enter')
        if pg.query_selector('#ans'): pg.press('#ans', 'Enter')   # öneri çıktıysa 1. Enter yalnızca kutuyu doldurur
    else: pg.click('#skip')
    pg.wait_for_timeout(150)
    pg.click('#next'); pg.wait_for_timeout(200)

def recs(pg): return pg.evaluate('window.__rec')

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    # 1) gerçek derleme (UC boş): kayıt yok, ayar görünmez
    pg = page(b, pathlib.Path(ROOT, 'dist', 'index.html').as_uri(), None)
    pg.click('#menuBtn'); ok('VERİ PAYLAŞIMI' not in pg.inner_text('#optList'), 'UC boş: VERİ PAYLAŞIMI ayarı yok'); pg.click('#ovlX')
    pg.click('#yola'); pg.click('#dGo'); pg.wait_for_selector('.qc:last-child .qtxt'); answer(pg, 'zzzqqq'); answer(pg, '')
    ok(recs(pg) == [], 'UC boş: kayıt gönderilmez')
    pg.close()
    # 2) UC dolu ama sayfa başka alan adında (GitHub Pages): kayıt yok
    pg = page(b, 'https://metehancill.github.io/tilki/', HTML_UC)
    pg.click('#yola'); pg.click('#dGo'); pg.wait_for_selector('.qc:last-child .qtxt'); answer(pg, 'zzzqqq')
    ok(recs(pg) == [], 'başka alan adı: kayıt gönderilmez')
    ok(pg.istek == [], 'başka alan adı: seviye.json okunmaz')
    pg.close()
    # 3) tilkigame.com: her soru sonunda tek kayıt
    pg = page(b, 'https://tilkigame.com/', HTML_UC)
    pg.click('#menuBtn'); ok(pg.get_attribute('[data-opt="veri"]', 'aria-checked') == 'true', 'VERİ PAYLAŞIMI var, varsayılan açık'); pg.click('#ovlX')
    pg.click('#yola'); pg.click('#dGo'); pg.wait_for_selector('.qc:last-child .qtxt')
    kim, ad = Q[pg.inner_text('.qc:last-child .qtxt').strip()]
    answer(pg, ad)
    r = recs(pg)
    ok(len(r) == 1 and r[0]['u'] == 'https://tilkigame.com/api/c', 'eşleşen cevap: tek kayıt, doğru uç')
    d = r[0]['d'] if r else {}
    ok(sorted(d) == sorted(['v', 'gun', 'soru', 'mod', 'anahtar', 'cevap', 'seviye', 'sure', 'cihaz']), 'kayıt alanları: ' + str(sorted(d)))
    ok(d.get('soru') == kim and d.get('mod') == 'gunluk' and d.get('v') == 1, f'soru kimliği ve mod ({d.get("soru")}, {d.get("mod")})')
    ok(pg.istek and set(pg.istek) == {'https://tilkigame.com/api/seviye.json'}, 'seviye.json aynı alan adından okunur')
    kilitli = CEVAPLAR[kim].get(d.get('cevap'), [0, 0])[1]
    ok(d.get('seviye') == (CEVAPLAR[kim][d.get('cevap')][0] if kilitli else 4), f'seviye.json seviyeyi değiştirir (kilitli değilse 4): {d.get("seviye")}')
    ok(d.get('cevap') and d.get('seviye', 0) >= 1 and re.fullmatch(r'[a-z0-9]+', d.get('anahtar', '')), f'cevap/seviye/anahtar ({d.get("cevap")}, {d.get("seviye")})')
    ok(re.fullmatch(r'[0-9a-f]{32}', d.get('cihaz', '')) is not None and 0 <= d.get('sure', -1) <= 600, 'cihaz kimliği ve süre')
    answer(pg, '')
    r = recs(pg)
    ok(len(r) == 2 and r[1]['d']['anahtar'] == '' and r[1]['d']['cevap'] == '' and r[1]['d']['seviye'] == 0, 'pas: boş anahtarla kayıt')
    ok(len(r) == 2 and r[1]['d']['cihaz'] == d.get('cihaz'), 'cihaz kimliği aynı kalır')
    pg.click('#menuBtn'); pg.click('[data-opt="veri"]'); pg.click('#ovlX'); pg.wait_for_timeout(50)
    answer(pg, 'zzzqqq')
    ok(len(recs(pg)) == 2, 'VERİ PAYLAŞIMI kapalı: kayıt gönderilmez')
    pg.close()
    # 4) eski günün seviye.json'u: bugünün günlük patikası başlarken yeniden okunur
    pg = page(b, 'https://tilkigame.com/', HTML_UC)
    ok(len(pg.istek) == 1, 'açılışta bir okuma')
    pg.click('#yola'); pg.click('#dGo'); pg.wait_for_selector('.qc:last-child .qtxt'); pg.wait_for_timeout(200)
    ok(len(pg.istek) == 2, f'seviye.json eski günlü: günlük başlarken yeniden okunur ({len(pg.istek)})')
    pg.close()
    b.close()
print('ERRS', errs, 'FAILS', fails)
sys.exit(1 if (errs or fails) else 0)
