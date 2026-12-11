/*
 * İçerik yükleyici: content/packs.json (paket sırası) + content/packs/<id>.json (her biri tek paket).
 * build.js ve validate.js aynı yükleyiciyi kullanır. Dönüş: { packs: [...] } (eski data.json ile aynı biçim).
 * Paket sırası günlük soru seçimini belirler: packs.json'daki sırayı değiştirme.
 */
const fs = require('fs'), path = require('path');
// Windows editörlerinin eklediği BOM'u atla
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));

function loadContent(dir) {
  dir = dir || path.join(__dirname, '..', 'content');
  const indexFile = path.join(dir, 'packs.json');
  const index = readJson(indexFile);
  if (!Array.isArray(index.packs) || !index.packs.length) throw new Error('content/packs.json: "packs" bir id listesi olmalı');
  const soon = new Set(index.soon || []);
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
    if (soon.has(id)) pack.soon = true;
    return pack;
  });
  soon.forEach(id => { if (!seen.has(id)) throw new Error(`content/packs.json "soon" listesinde bilinmeyen paket: ${id}`); });
  const extra = fs.readdirSync(path.join(dir, 'packs')).filter(f => f.endsWith('.json') && !seen.has(f.slice(0, -5)));
  if (extra.length) throw new Error(`content/packs.json listesinde olmayan paket dosyaları: ${extra.join(', ')} (sıraya ekle ya da sil)`);
  return { packs };
}

// Nadirlik ayarları (content/nadirlik.json): seviye adları, eşikler, minCihaz, adim
function loadNadirlik() { return readJson(path.join(__dirname, '..', 'content', 'nadirlik.json')); }

// Sunucunun gece işi için cevap listesi: { kimlik: { cevapAnahtari: [seviye, kilit 0/1] } }
function cevapListesi(data, nKey, buildPrompt) {
  const out = {};
  data.packs.forEach(pk => pk.sections.forEach(sec => sec.prompts.forEach(p => {
    const q = out[p.kimlik] = {};
    buildPrompt(p).entries.forEach(e => { q[nKey(e.name)] = [e.tier, e.kilit ? 1 : 0]; });
  })));
  return out;
}

module.exports = { loadContent, loadNadirlik, cevapListesi };
