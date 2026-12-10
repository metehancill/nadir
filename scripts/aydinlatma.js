/*
 * content/aydinlatma.md -> güvenli HTML (sayfadaki #gizlilik görünümü için; build.js gömer).
 * Desteklenen biçim: "# " ve "## " başlık, "- " liste, boş satırla ayrılmış paragraf, **kalın**.
 * "<!--" ile başlayan satırlar (hukuk incelemesi notları) atlanır. Tüm metin önce kaçırılır.
 */
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'content', 'aydinlatma.md');
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
function read() { return fs.readFileSync(FILE, 'utf8').replace(/^﻿/, ''); }
function toHtml(md) {
  const out = []; let para = [], list = [];
  const flush = () => {
    if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
    if (list.length) { out.push('<ul>' + list.map(x => '<li>' + inline(x) + '</li>').join('') + '</ul>'); list = []; }
  };
  for (const raw of md.split(/\r?\n/)) {
    const l = raw.trim();
    if (l.startsWith('<!--')) continue;
    if (!l) { flush(); continue; }
    let m;
    if ((m = l.match(/^(#{1,2}) (.+)$/))) { flush(); out.push(m[1].length === 1 ? '<h2>' + inline(m[2]) + '</h2>' : '<h3>' + inline(m[2]) + '</h3>'); continue; }
    if ((m = l.match(/^- (.+)$/))) { if (para.length) flush(); list.push(m[1]); continue; }
    if (list.length) flush();
    para.push(l);
  }
  flush();
  return out.join('\n');
}
/* Doldurulmamış yer tutucular ([DOLDUR: ...]) */
function eksikler(md) { return (md.match(/\[DOLDUR:[^\]]*\]/g) || []); }
module.exports = { FILE, read, toHtml, eksikler };
