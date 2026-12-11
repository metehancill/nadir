"""Cevap eşleştirme: genel paketi, bölüm 1'in 7 sorusuna farklı yazımlarla cevap verir.
Her cevap için beklenen ad ve seviye rozetini, sonuç ekranındaki toplam puanı doğrular."""
import os, sys, json, pathlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
# CHROME=/yol/chrome ile sistem Chrome'u kullanılabilir; yoksa playwright'ın kendi Chromium'u
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
# rozet adları content/nadirlik.json'dan (seviye_1 vb.); tr-TR büyük harf: i -> İ
AD = {i: json.load(open(os.path.join(ROOT, 'content', 'nadirlik.json'), encoding='utf-8-sig'))['adlar'][f'seviye_{i}'].replace('i', 'İ').upper() for i in range(5)}
# (yazılan, beklenen ad, beklenen rozet başlangıcı)
CASES = [
    ('ARJANTIN', 'Arjantin', AD[1]),
    ('ANKARA', 'Ankara', AD[1]),
    ('endonezia', 'Endonezya', AD[2]),   # bulanık eşleşme
    ('KIBRIS', 'Kıbrıs', AD[1]),
    ('buyukada', 'Büyükada', AD[1]),
    ('van golu', 'Van Gölü', AD[1]),
    ('CANBERRA', 'Canberra', AD[1]),
]
errs, fails = [], []
with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    pg = b.new_page(viewport={'width': 420, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(pathlib.Path(ROOT, 'dist', 'index.html').as_uri()); pg.wait_for_timeout(300)
    pg.evaluate("location.hash='paket-genel'"); pg.wait_for_timeout(200)
    pg.click('[data-sec="0"]'); pg.wait_for_timeout(200)
    for typed, name, badge in CASES:
        pg.fill('#ans', typed); pg.press('#ans', 'Enter'); pg.wait_for_timeout(120)
        if pg.query_selector('#ans'): pg.press('#ans', 'Enter'); pg.wait_for_timeout(120)   # yazım hatasında 1. Enter öneriyi kutuya yazar, 2. Enter gönderir
        got_badge, got_name = pg.inner_text('.qc:last-child .rbadge'), pg.inner_text('.qc:last-child .rname')
        good = got_name == name and got_badge.startswith(badge)
        print(('ok    ' if good else 'HATA  ') + f'{typed} -> {got_badge} | {got_name}')
        if not good: fails.append(typed)
        pg.click('#next'); pg.wait_for_timeout(100)
    result = pg.inner_text('.big')
    print(result)
    if '9 / 70 PUAN' not in result: fails.append('toplam puan 9 / 70 olmalı')
    print(pg.inner_text('#shr'))
    pg.screenshot(path=os.path.join(ROOT, 'tmp', 's_result2.png'), full_page=True)
    pg.evaluate("location.hash='ana'"); pg.wait_for_timeout(200)
    print(pg.inner_text('.hero')[:150])
    b.close()
print('ERRS', errs, 'FAILS', fails)
sys.exit(1 if (errs or fails) else 0)
