/* Worker birim testleri: D1 yerine node:sqlite ile aynı SQL çalışır. Çalıştır: node worker/test.mjs */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import W, { dogrula, temizle } from './src/index.js';

const kok = new URL('..', import.meta.url);
function d1() { // D1 API'sinin kullanılan alt kümesi
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('worker/schema.sql', kok), 'utf8'));
  return {
    raw: db,
    prepare(sql) {
      const st = db.prepare(sql); let args = [];
      const o = {
        bind(...a) { args = a; return o; },
        async first() { return st.get(...args) ?? null; },
        async all() { return { results: st.all(...args) }; },
        async run() { st.run(...args); return { success: true }; }
      };
      return o;
    }
  };
}
const KOKEN = 'https://tilkigame.com';
const env = () => ({ DB: d1(), KOKEN, NADIR_SAYIM_TOKEN: 'gizli', HAM_KAYIT_GUN: '90' });
const T0 = new Date('2027-01-15T10:00:00Z'); // İstanbul 2027-01-15 13:00
const cihaz = n => n.toString(16).padStart(32, '0');
const kayit = (o = {}) => ({ v: 1, gun: '2027-01-15', soru: 'turk-dizisi', mod: 'gunluk', anahtar: 'ezel', cevap: 'ezel', seviye: 1, sure: 4.2, cihaz: cihaz(1), ...o });
const post = (e, body, { origin = KOKEN, simdi = T0 } = {}) => W.fetch(new Request('https://tilkigame.com/api/c', {
  method: 'POST', headers: origin ? { origin } : {}, body: typeof body === 'string' ? body : JSON.stringify(body)
}), e, {}, simdi);
const sayim = (e, { token = 'gizli', pencere = 90, simdi = T0 } = {}) => W.fetch(new Request('https://tilkigame.com/api/sayim?pencere=' + pencere, {
  headers: token ? { authorization: 'Bearer ' + token } : {}
}), e, {}, simdi);
const satir = e => e.DB.raw.prepare('SELECT COUNT(*) AS n FROM kayit').get().n;
let n = 0; const test = async (ad, f) => { await f(); n++; console.log('ok', ad); };

await test('dogrula: geçerli kayıt', () => assert.equal(dogrula(kayit(), '2027-01-15'), null));
await test('dogrula: kurallar', () => {
  const b = '2027-01-15';
  for (const [o, beklenen] of [
    [{ ...kayit(), fazla: 1 }, 'bilinmeyen alan: fazla'], [{ v: 1 }, 'eksik alan: gun'], [kayit({ v: 2 }), 'v'],
    [kayit({ gun: '2027-02-30' }), 'gun'], [kayit({ gun: '2027-01-17' }), 'gun'], [kayit({ soru: 'Türk' }), 'soru'],
    [kayit({ mod: 'parti' }), 'mod'], [kayit({ anahtar: 'Ezel' }), 'anahtar'], [kayit({ anahtar: 'a'.repeat(61) }), 'anahtar'],
    [kayit({ seviye: 5 }), 'seviye'], [kayit({ seviye: 0 }), 'seviye/cevap uyumsuz'], [kayit({ cevap: '' }), 'seviye/cevap uyumsuz'],
    [kayit({ sure: 601 }), 'sure'], [kayit({ cihaz: 'abc' }), 'cihaz'], [[1], 'nesne değil']
  ]) assert.equal(dogrula(o, b), beklenen);
  assert.equal(dogrula(kayit({ gun: '2027-01-16' }), b), null); // saat farkı için +1 gün
  assert.equal(dogrula(kayit({ anahtar: '', cevap: '', seviye: 0 }), b), null); // pas
});
await test('POST: kabul, köken, boyut, bozuk JSON', async () => {
  const e = env();
  assert.equal((await post(e, kayit())).status, 204);
  assert.equal((await post(e, kayit(), { origin: 'https://baska.com' })).status, 403);
  assert.equal((await post(e, kayit(), { origin: null })).status, 403);
  assert.equal((await post(e, '{"v":1,' + ' '.repeat(1100) + '}')).status, 400);
  assert.equal((await post(e, '{bozuk')).status, 400);
  assert.equal((await post(e, kayit({ mod: 'x' }))).status, 400);
  assert.equal(satir(e), 1);
});
await test('POST: gunluk tekillik (gun, soru, cihaz)', async () => {
  const e = env();
  await post(e, kayit()); await post(e, kayit({ anahtar: 'cukur', cevap: 'cukur' }));
  await post(e, kayit({ mod: 'paket' })); await post(e, kayit({ mod: 'paket' }));
  const r = e.DB.raw.prepare("SELECT mod, cevap FROM kayit ORDER BY rowid").all();
  assert.deepEqual(r.map(x => x.mod + ':' + x.cevap), ['gunluk:ezel', 'paket:ezel', 'paket:ezel']);
});
await test('POST: hız sınırı dakikada 30', async () => {
  const e = env(); const kodlar = [];
  for (let i = 0; i < 32; i++) kodlar.push((await post(e, kayit({ mod: 'sinirsiz' }), { simdi: new Date(T0.getTime() + i * 1000) })).status);
  assert.equal(kodlar.filter(k => k === 204).length, 30);
  assert.equal(kodlar[31], 429);
  assert.equal((await post(e, kayit({ mod: 'sinirsiz' }), { simdi: new Date(T0.getTime() + 120000) })).status, 204);
});
await test('GET sayim: yetki ve pencere', async () => {
  const e = env();
  assert.equal((await sayim(e, { token: null })).status, 401);
  assert.equal((await sayim(e, { token: 'yanlis' })).status, 401);
  assert.equal((await sayim(e, { pencere: 0 })).status, 400);
  assert.equal((await sayim(e, { pencere: 'x' })).status, 400);
  assert.equal((await W.fetch(new Request('https://tilkigame.com/api/yok'), e, {}, T0)).status, 404);
});
await test('GET sayim: n, cevap, eşleşmeyen', async () => {
  const e = env();
  const ekle = async (c, o, gunOnce = 0) => {
    const s = new Date(T0.getTime() - gunOnce * 86400000);
    const r = await post(e, kayit({ cihaz: cihaz(c), gun: new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(s), ...o }), { simdi: s });
    assert.equal(r.status, 204);
  };
  await ekle(1, {}); await ekle(2, {}); await ekle(3, { anahtar: 'cukur', cevap: 'cukur', seviye: 2 });
  await ekle(4, { anahtar: 'gulpare', cevap: '', seviye: 0 });
  await ekle(5, { anahtar: '', cevap: '', seviye: 0 }); // pas: n'e girer
  await ekle(6, { anahtar: 'cukur', cevap: 'cukur', seviye: 2 }, 3); // eski gün: en eski kayıt sayılır
  await ekle(6, {}, 0);
  await ekle(7, { mod: 'paket', anahtar: 'gulpare', cevap: '', seviye: 0 }); // paket: n'e girmez, eşleşmeyene girer
  await ekle(7, { mod: 'paket', anahtar: 'gulpare', cevap: '', seviye: 0 });
  await ekle(8, {}, 100); // pencere dışı
  const r = await sayim(e);
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.pencere, 90); assert.equal(j.uretim, '2027-01-15T10:00:00Z');
  assert.deepEqual(j.sorular['turk-dizisi'], { n: 6, cevap: { ezel: 2, cukur: 2 }, eslesmeyen: { gulpare: 3 }, eslesmeyenCihaz: { gulpare: 2 } });
});
await test('temizlik: hamKayitGun günden eskiler silinir', async () => {
  const e = env();
  for (const [g, c] of [['2026-10-16', 1], ['2026-10-17', 2], ['2027-01-15', 3]])
    e.DB.raw.prepare("INSERT INTO kayit VALUES (?, 'a', 'gunluk', '', '', 0, 1, ?, 'x')").run(g, cihaz(c));
  await temizle(e.DB, 90, T0); // sınır 2026-10-17
  assert.deepEqual(e.DB.raw.prepare('SELECT gun FROM kayit ORDER BY gun').all().map(x => x.gun), ['2026-10-17', '2027-01-15']);
  await W.scheduled({ scheduledTime: T0.getTime() }, e, {});
});
await test('wrangler.toml HAM_KAYIT_GUN = rarity.config.json hamKayitGun', () => {
  const c = JSON.parse(readFileSync(new URL('content/rarity.config.json', kok), 'utf8'));
  const m = readFileSync(new URL('worker/wrangler.toml', kok), 'utf8').match(/HAM_KAYIT_GUN = "(\d+)"/);
  assert.equal(Number(m[1]), c.hamKayitGun);
});
console.log(`worker: ${n} test geçti`);
