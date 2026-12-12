/* Tarayıcı testlerini (Python + Playwright) her işletim sisteminde çalıştırır.
 * Python komutu: PYTHON ortam değişkeni, yoksa Windows'ta "python", diğerlerinde "python3". */
const { spawnSync } = require('child_process'), path = require('path'), fs = require('fs');
const py = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
fs.mkdirSync(path.join(__dirname, '..', 'tmp'), { recursive: true });
for (const t of ['answers.py', 'smoke.py', 'timer.py', 'yol.py', 'settings.py', 'toplama.py', 'karsilama.py', 'cag.py', 'mutfak.py']) {
  console.log(`\n== ${t}`);
  const r = spawnSync(py, [path.join(__dirname, t)], { stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.error) { console.error(`"${py}" çalıştırılamadı: ${r.error.message} (PYTHON ortam değişkeniyle yol verebilirsin)`); process.exit(1); }
  if (r.status !== 0) { console.error(`${t} başarısız (çıkış kodu ${r.status})`); process.exit(r.status || 1); }
}
