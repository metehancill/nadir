/*
 * Nadirlik toplayıcısı: Cloudflare Worker + D1. Tanım: docs/nadirlik-sistemi.md §6.
 *   POST /api/c       tek kayıt (sayfa navigator.sendBeacon ile gönderir)
 *   GET  /api/sayim   sayım (Authorization: Bearer NADIR_SAYIM_TOKEN), §6.5
 *   cron 03:00 UTC    hamKayitGun günden eski ham kayıtları siler
 * IP adresi okunmaz ve saklanmaz.
 */
export const ALANLAR = ['v', 'gun', 'soru', 'mod', 'anahtar', 'cevap', 'seviye', 'sure', 'cihaz'];
const MODLAR = ['gunluk', 'arsiv', 'paket', 'sinirsiz'];
const HIZ_SINIRI = 30; // aynı cihaz, dakikada

export function istTarih(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date());
}
export function gunEkle(ds, n) {
  const p = ds.split('-').map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10);
}
function gecerliTarih(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return gunEkle(s, 0) === s;
}

/* Kayıt kurallara uyuyorsa null, uymuyorsa hata metni döndürür. */
export function dogrula(o, bugun) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return 'nesne değil';
  for (const k of Object.keys(o)) if (!ALANLAR.includes(k)) return 'bilinmeyen alan: ' + k;
  for (const k of ALANLAR) if (!(k in o)) return 'eksik alan: ' + k;
  if (o.v !== 1) return 'v';
  if (!gecerliTarih(o.gun) || o.gun > gunEkle(bugun, 1)) return 'gun';
  if (typeof o.soru !== 'string' || o.soru.length > 40 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.soru)) return 'soru';
  if (!MODLAR.includes(o.mod)) return 'mod';
  if (typeof o.anahtar !== 'string' || !/^[a-z0-9]{0,60}$/.test(o.anahtar)) return 'anahtar';
  if (typeof o.cevap !== 'string' || !/^[a-z0-9]{0,60}$/.test(o.cevap)) return 'cevap';
  if (!Number.isInteger(o.seviye) || o.seviye < 0 || o.seviye > 4) return 'seviye';
  if ((o.seviye === 0) !== (o.cevap === '')) return 'seviye/cevap uyumsuz';
  if (typeof o.sure !== 'number' || !isFinite(o.sure) || o.sure < 0 || o.sure > 600) return 'sure';
  if (typeof o.cihaz !== 'string' || !/^[0-9a-f]{32}$/.test(o.cihaz)) return 'cihaz';
  return null;
}

const yanit = (durum, govde) => new Response(govde === undefined ? null : JSON.stringify(govde), {
  status: durum, headers: govde === undefined ? {} : { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

function esitMi(a, b) { // sabit süreli karşılaştırma
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let f = 0;
  for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return f === 0;
}

async function kayitAl(req, env, simdi) {
  if (req.headers.get('origin') !== env.KOKEN) return yanit(403);
  const metin = await req.text();
  if (new TextEncoder().encode(metin).length > 1024) return yanit(400);
  let o;
  try { o = JSON.parse(metin); } catch (e) { return yanit(400); }
  if (dogrula(o, istTarih(simdi))) return yanit(400);
  const alindi = simdi.toISOString();
  const once = new Date(simdi.getTime() - 60000).toISOString();
  const say = await env.DB.prepare('SELECT COUNT(*) AS n FROM kayit WHERE cihaz = ?1 AND alindi > ?2').bind(o.cihaz, once).first();
  if (say && say.n >= HIZ_SINIRI) return yanit(429);
  // gunluk kayıtlarda (gun, soru, cihaz) tekil: sonrakiler sessizce atılır
  await env.DB.prepare('INSERT OR IGNORE INTO kayit (gun, soru, mod, anahtar, cevap, seviye, sure, cihaz, alindi) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)')
    .bind(o.gun, o.soru, o.mod, o.anahtar, o.cevap, o.seviye, Math.round(o.sure * 10) / 10, o.cihaz, alindi).run();
  return yanit(204);
}

export async function sayimUret(db, pencere, simdi) {
  const bas = gunEkle(istTarih(simdi), -(pencere - 1));
  const sorular = {};
  const soru = k => sorular[k] || (sorular[k] = { n: 0, cevap: {}, eslesmeyen: {}, eslesmeyenCihaz: {} });
  // n ve cevap: gunluk kayıtlar, her (soru, cihaz) için yalnızca en eski kayıt
  const g = await db.prepare(
    `WITH ilk AS (SELECT soru, cevap, ROW_NUMBER() OVER (PARTITION BY soru, cihaz ORDER BY gun, alindi) AS sira
                  FROM kayit WHERE mod = 'gunluk' AND gun >= ?1)
     SELECT soru, cevap, COUNT(*) AS c FROM ilk WHERE sira = 1 GROUP BY soru, cevap`).bind(bas).all();
  for (const r of g.results) { const s = soru(r.soru); s.n += r.c; if (r.cevap) s.cevap[r.cevap] = r.c; }
  // eşleşmeyen: tüm modlar
  const e = await db.prepare(
    `SELECT soru, anahtar, COUNT(*) AS k, COUNT(DISTINCT cihaz) AS d FROM kayit
     WHERE cevap = '' AND anahtar <> '' AND gun >= ?1 GROUP BY soru, anahtar`).bind(bas).all();
  for (const r of e.results) { const s = soru(r.soru); s.eslesmeyen[r.anahtar] = r.k; s.eslesmeyenCihaz[r.anahtar] = r.d; }
  return { uretim: simdi.toISOString().replace(/\.\d{3}Z$/, 'Z'), pencere, sorular };
}

async function sayim(req, env, url, simdi) {
  const yetki = req.headers.get('authorization') || '';
  if (!env.NADIR_SAYIM_TOKEN || !esitMi(yetki, 'Bearer ' + env.NADIR_SAYIM_TOKEN)) return yanit(401);
  const pencere = Number(url.searchParams.get('pencere'));
  if (!Number.isInteger(pencere) || pencere < 1 || pencere > 365) return yanit(400);
  return yanit(200, await sayimUret(env.DB, pencere, simdi));
}

export async function temizle(db, hamKayitGun, simdi) {
  const sinir = gunEkle(istTarih(simdi), -hamKayitGun);
  await db.prepare('DELETE FROM kayit WHERE gun < ?1').bind(sinir).run();
}

export default {
  async fetch(req, env, ctx, simdi = new Date()) {
    const url = new URL(req.url);
    const yol = url.pathname.replace(/^\/api/, '');
    try {
      if (yol === '/c' && req.method === 'POST') return await kayitAl(req, env, simdi);
      if (yol === '/sayim' && req.method === 'GET') return await sayim(req, env, url, simdi);
      return yanit(404);
    } catch (e) {
      return yanit(500);
    }
  },
  async scheduled(evt, env, ctx) {
    await temizle(env.DB, Number(env.HAM_KAYIT_GUN), new Date(evt.scheduledTime || Date.now()));
  }
};
