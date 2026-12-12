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
let t=fs.readFileSync(path.join(root,'src/template.html'),'utf8');
// src/css ve src/js parçaları şablona sırayla gömülür (aynı kapsam: dosyalar birbirinin değişkenlerini görür)
t=t.replace(/\/\*@@INC:([\w\/.-]+)@@\*\//g,(m,f)=>fs.readFileSync(path.join(root,'src',f),'utf8').replace(/\r?\n$/,''));
const C=require('./content.js'),M=require('../src/match.js'),content=C.loadContent(),N=C.loadNadirlik();
const data=JSON.stringify(content).replace(/</g,'\\u003c');
t=t.replace('/*@@FONTS@@*/',()=>css).replace('/*@@DATA@@*/null',()=>data).replace('/*@@STAGE@@*/',()=>fs.readFileSync(path.join(root,'src/stage.js'),'utf8')).replace('/*@@MATCH@@*/',()=>fs.readFileSync(path.join(root,'src/match.js'),'utf8').replace(/if \(typeof module[\s\S]*$/,''));
const icon='data:image/png;base64,'+fs.readFileSync(path.join(root,'src/assets/tilki-icon.png')).toString('base64');
t=t.split('@@ICON@@').join(icon);
// tilki sprite'ları (bekleme, yürüme, koşma, depar, uyku): yatay kare şeridi, şeffaf PNG; her kare 88 px genişlik.
// base64 + tek kare boyutu (fw, fh) + kare sayısı (n), boyutlar PNG IHDR'dan
const fox={},FW=88;
for(const k of ['idle','walk','run','sprint','sleep']){
  const b=fs.readFileSync(path.join(root,`src/assets/fox-${k}.png`)),w=b.readUInt32BE(16);
  if(w%FW){console.error(`fox-${k}.png genişliği ${FW}'in katı değil: ${w}`);process.exit(1);}
  fox[k]={u:'data:image/png;base64,'+b.toString('base64'),fw:FW,fh:b.readUInt32BE(20),n:w/FW};
}
t=t.replace('/*@@FOXIMG@@*/null',()=>JSON.stringify(fox));
// nadirlik: seviye adları (content/nadirlik.json) sayfaya gömülür
t=t.replace('/*@@ADLAR@@*/null',()=>JSON.stringify([0,1,2,3,4,5].map(i=>N.adlar['seviye_'+i])).replace(/</g,'\\u003c'));
if(/@@[A-Z]+@@/.test(t)){console.error('Doldurulmamış yer tutucu kaldı:',t.match(/@@[A-Z]+@@/)[0]);process.exit(1);}
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
fs.writeFileSync(path.join(root,'dist/index.html'),t);
// sunucunun gece işi için: ayarlar + cevap listesi (public_html/api/ altına yüklenir; bkz. server/README.md)
fs.mkdirSync(path.join(root,'dist/api'),{recursive:true});
fs.writeFileSync(path.join(root,'dist/api/nadirlik.json'),JSON.stringify(N));
fs.writeFileSync(path.join(root,'dist/api/cevaplar.json'),JSON.stringify(C.cevapListesi(content,M.nKey,M.buildPrompt)));
console.log('dist/index.html',(t.length/1024).toFixed(0)+' KB');
