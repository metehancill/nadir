/*
 * src + content -> dist/index.html (tek dosya).
 * Kullanım: node scripts/build.js [çıktı yolu]
 * NADIR_UC ortam değişkeni verilirse rarity.config.json "uc" değerinin yerine o gömülür (yalnızca testler için).
 * NADIR_RARITY verilirse content/rarity.json yerine o dosya gömülür (yalnızca testler için).
 */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const dir=path.join(root,'node_modules/@fontsource')+'/';
const R={latin:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
 'latin-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'};
let css='';
for(const [fam,pkg] of [['Press Start 2P','press-start-2p'],['VT323','vt323']])
  for(const sub of ['latin','latin-ext']){
    const b=fs.readFileSync(`${dir}${pkg}/files/${pkg}-${sub}-400-normal.woff2`).toString('base64');
    css+=`@font-face{font-family:'${fam}';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${b}) format('woff2');unicode-range:${R[sub]}}\n`;
  }
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const A=require('./aydinlatma.js');
const rc=JSON.parse(fs.readFileSync(path.join(root,'content/rarity.config.json'),'utf8').replace(/^﻿/,''));
if(process.env.NADIR_UC!==undefined) rc.uc=process.env.NADIR_UC;
// sayfa yalnızca kendine gerekenleri alır (docs/nadirlik-sistemi.md §6.1)
const rjFile=process.env.NADIR_RARITY||path.join(root,'content/rarity.json'); // NADIR_RARITY: yalnızca testler için
const rj=fs.existsSync(rjFile)?JSON.parse(fs.readFileSync(rjFile,'utf8').replace(/^\uFEFF/,'')):{v:1,anliklar:[]};
const rarity={uc:rc.uc,hamKayitGun:rc.hamKayitGun,minOyuncu:rc.minOyuncu,anliklar:rj.anliklar,aydinlatma:A.toHtml(A.read())};
let t=fs.readFileSync(path.join(root,'src/template.html'),'utf8');
const data=json(require('./content.js').loadContent());
t=t.replace('/*@@FONTS@@*/',()=>css).replace('/*@@DATA@@*/null',()=>data).replace('/*@@RARITY@@*/null',()=>json(rarity))
  .replace('/*@@MATCH@@*/',()=>['src/match.js','src/rarity.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8').replace(/if \(typeof module[\s\S]*$/,'')).join('\n'));
const out=process.argv[2]?path.resolve(process.argv[2]):path.join(root,'dist/index.html');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,t);
console.log(path.relative(root,out),(t.length/1024).toFixed(0)+' KB');
