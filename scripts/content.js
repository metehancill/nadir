/*
 * İçerik yükleyici: content/packs.json (paket sırası) + content/packs/<id>.json (her biri tek paket).
 * build.js ve validate.js aynı yükleyiciyi kullanır. Dönüş: { packs: [...] } (eski data.json ile aynı biçim).
 * Paket sırası günlük soru seçimini belirler (GDD §6): packs.json'daki sırayı değiştirme.
 */
const fs = require('fs'), path = require('path');
// Windows editörlerinin eklediği BOM'u atla
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));

function loadContent(dir) {
  dir = dir || path.join(__dirname, '..', 'content');
  const indexFile = path.join(dir, 'packs.json');
  const index = readJson(indexFile);
  if (!Array.isArray(index.packs) || !index.packs.length) throw new Error('content/packs.json: "packs" bir id listesi olmalı');
  const seen = new Set();
  const packs = index.packs.map(id => {
    if (seen.has(id)) throw new Error(`content/packs.json: "${id}" iki kez yazılmış`);
    seen.add(id);
    const file = path.join(dir, 'packs', id + '.json');
    if (!fs.existsSync(file)) throw new Error(`content/packs.json "${id}" diyor ama content/packs/${id}.json yok`);
    let pack;
    try { pack = readJson(file); }
    catch (e) { throw new Error(`content/packs/${id}.json geçerli JSON değil: ${e.message}`); }
    if (pack.id !== id) throw new Error(`content/packs/${id}.json içindeki id "${pack.id}", dosya adıyla aynı olmalı`);
    return pack;
  });
  const extra = fs.readdirSync(path.join(dir, 'packs')).filter(f => f.endsWith('.json') && !seen.has(f.slice(0, -5)));
  if (extra.length) throw new Error(`content/packs.json listesinde olmayan paket dosyaları: ${extra.join(', ')} (sıraya ekle ya da sil)`);
  return { packs };
}

module.exports = { loadContent };
