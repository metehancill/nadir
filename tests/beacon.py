# Nadirlik kaydı tarayıcı testi (docs/nadirlik-sistemi.md §6.1, §12.1, §14 F1).
# Sayfa, page.route ile https://tilkigame.com ve başka bir alan adından sunulur; /api/c istekleri yakalanır.
import os, sys, json, re, subprocess, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
TMP = os.path.join(ROOT, 'tmp'); os.makedirs(TMP, exist_ok=True)
ON = os.path.join(TMP, 'beacon.html')
subprocess.run(['node', os.path.join(ROOT, 'scripts', 'build.js'), ON], check=True, env={**os.environ, 'NADIR_UC': 'https://tilkigame.com/api'})
OFF = os.path.join(ROOT, 'dist', 'index.html')
ALAN = ['v', 'gun', 'soru', 'mod', 'anahtar', 'cevap', 'seviye', 'sure', 'cihaz']
fails = []
def check(c, m):
    print(('ok  ' if c else 'HATA') + ' ' + m)
    if not c: fails.append(m)

def run(html, origin, steps, sent=None):
    """Sayfayı origin altında açar, steps(pg) çalıştırır; /api/c isteklerini sent listesine ekler."""
    sent = [] if sent is None else sent
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch(**LAUNCH)
        ctx = b.new_context(viewport={'width': 420, 'height': 900})
        body = pathlib.Path(html).read_bytes()
        def handle(route):
            r = route.request
            if r.url.endswith('/api/c'):
                sent.append({'url': r.url, 'method': r.method, 'body': r.post_data, 'origin': r.headers.get('origin')})
                return route.fulfill(status=204, body='')
            return route.fulfill(status=200, body=body, content_type='text/html; charset=utf-8')
        ctx.route(re.compile(r'^https://(tilkigame\.com|baska\.example)/.*'), handle)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(origin + '/'); pg.wait_for_timeout(300)
        steps(pg)
        pg.wait_for_timeout(300)
        b.close()
    check(not errs, f'{origin}: sayfa hatası yok {errs}')
    return sent

def play(pg, first='GALATASARAY'):
    pg.fill('#ans', first); pg.press('#ans', 'Enter'); pg.wait_for_timeout(80)
    for i in range(6):
        pg.click('#next'); pg.wait_for_timeout(60); pg.click('#skip'); pg.wait_for_timeout(60)
    pg.click('#next'); pg.wait_for_timeout(150)

def daily(pg):
    pg.click('#dGo'); pg.wait_for_timeout(150); play(pg)

# 1) uc boş: hiç istek yok, bilgi notu ve ayar yok
def s1(pg):
    check(pg.locator('#bilgi').count() == 0, 'uc boş: bilgi notu yok')
    check('yalnızca bu tarayıcıda' in pg.inner_text('#ayak'), 'uc boş: alt bilgi değişmedi')
    daily(pg)
    pg.evaluate("location.hash='ayarlar'"); pg.wait_for_timeout(100)
    check(pg.locator('#veri').count() == 0, 'uc boş: ayarlarda gönderim düğmesi yok')
check(len(run(OFF, 'https://tilkigame.com', s1)) == 0, 'uc boş: hiç kayıt gönderilmedi')

# 2) uc dolu ama sayfa başka alan adında: istek yok
check(len(run(ON, 'https://baska.example', daily)) == 0, 'başka alan adı: hiç kayıt gönderilmedi')

# 3) uc dolu, tilkigame.com: günlük 7 kayıt; izin kapalıyken 0; açınca sınırsız 7
state = {}
def s3(pg):
    check(pg.locator('#bilgi').is_visible(), 'bilgi notu görünüyor')
    check('nadirlik hesabına' in pg.inner_text('#ayak'), 'alt bilgi gönderimi belirtiyor')
    pg.screenshot(path=os.path.join(TMP, 'b_bilgi.png'))
    check(pg.evaluate('document.documentElement.scrollWidth') <= 420, 'yatay kaydırma yok (420 px)')
    pg.click('#bTamam'); pg.wait_for_timeout(100)
    check(pg.locator('#bilgi').count() == 0, 'TAMAM bilgi notunu kapatır')
    daily(pg)
    state['gunluk'] = pg.evaluate("JSON.parse(localStorage.getItem('nadir.v1'))")
    pg.evaluate("location.hash='ayarlar'"); pg.wait_for_timeout(100)
    check(pg.inner_text('#veri') == 'GÖNDERİM: AÇIK', 'ayar varsayılan açık')
    check(re.fullmatch(r'[0-9a-f]{32}', pg.inner_text('#cid')) is not None, 'ayarlarda cihaz kimliği görünüyor')
    pg.screenshot(path=os.path.join(TMP, 'b_ayarlar.png'), full_page=True)
    pg.click('#veri'); pg.wait_for_timeout(50)
    check(pg.inner_text('#veri') == 'GÖNDERİM: KAPALI', 'ayar kapatılabiliyor')
    state['once'] = len(sent3)
    pg.click('#menuBtn'); pg.wait_for_timeout(80); pg.click('.mi[data-i="1"]'); pg.wait_for_timeout(150); play(pg)
    pg.wait_for_timeout(200); state['kapali'] = len(sent3) - state['once']
    pg.evaluate("location.hash='ayarlar'"); pg.wait_for_timeout(100); pg.click('#veri')
    pg.click('#menuBtn'); pg.wait_for_timeout(80); pg.click('.mi[data-i="1"]'); pg.wait_for_timeout(150); play(pg, 'zzqqxx')
    pg.evaluate("location.hash='gizlilik'"); pg.wait_for_timeout(100)
    check('aydınlatma' in pg.inner_text('.yasal h2').lower(), '#gizlilik aydınlatma metnini gösteriyor')
    check(pg.evaluate('document.documentElement.scrollWidth') <= 420, 'gizlilik: yatay kaydırma yok')
    pg.screenshot(path=os.path.join(TMP, 'b_gizlilik.png'), full_page=True)
sent3 = []
sent = run(ON, 'https://tilkigame.com', s3, sent3)
recs = [json.loads(x['body']) for x in sent]
g = recs[:7]
check(len(g) == 7, f'günlük: 7 kayıt (gelen {len(g)})')
check(all(x['method'] == 'POST' and x['url'] == 'https://tilkigame.com/api/c' and x['origin'] == 'https://tilkigame.com' for x in sent), 'POST https://tilkigame.com/api/c, köken tilkigame.com')
check(all(list(r.keys()) == ALAN for r in recs), 'kayıt alanları tam ve fazlası yok')
check(all(r['mod'] == 'gunluk' and r['v'] == 1 for r in g), 'günlük kayıtlar mod=gunluk')
check(len({r['soru'] for r in g}) == 7 and all(re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', r['soru']) for r in g), 'soru = kalıcı kimlik, 7 farklı')
check(len({r['cihaz'] for r in recs}) == 1 and re.fullmatch(r'[0-9a-f]{32}', recs[0]['cihaz']), 'tek cihaz kimliği, 32 onaltılık')
check(g[0]['anahtar'] == 'galatasaray', 'ilk cevap anahtarı nKey hâlinde')
check(all(r['anahtar'] == '' and r['cevap'] == '' and r['seviye'] == 0 for r in g[1:]), 'pas: boş anahtar, seviye 0')
check(all(0 <= r['sure'] <= 600 for r in recs), 'süre 0-600')
check(state['gunluk']['cihaz'] == recs[0]['cihaz'], 'cihaz kimliği localStorage nadir.v1 içinde')
check(state['kapali'] == 0, 'izin kapalıyken kayıt yok')
u = recs[7:]
check(len(u) == 7 and all(r['mod'] == 'sinirsiz' for r in u), f'izin yeniden açılınca sınırsız 7 kayıt (gelen {len(u)})')
check(u[0]['anahtar'] == 'zzqqxx' and u[0]['cevap'] == '' and u[0]['seviye'] == 0, 'listede olmayan cevap: anahtar dolu, cevap boş')

# 4) eski kayıt (yeni alanlar olmadan) yüklenir, varsayılanlar geçerli
def s4(pg):
    pg.evaluate("localStorage.setItem('nadir.v1', JSON.stringify({sound:false,daily:{},best:{},games:[],found:{},nGames:3})); location.reload()")
    pg.wait_for_timeout(300)
    check(pg.locator('#bilgi').is_visible(), 'eski kayıt: bilgi notu görünüyor')
    pg.evaluate("location.hash='ayarlar'"); pg.wait_for_timeout(100)
    check(pg.inner_text('#veri') == 'GÖNDERİM: AÇIK' and pg.inner_text('#snd') == 'SES: KAPALI', 'eski kayıt: ayarlar korunur, gönderim açık')
run(ON, 'https://tilkigame.com', s4)

print('\nBEACON', 'HATA' if fails else 'TAMAM', len(fails))
sys.exit(1 if fails else 0)
