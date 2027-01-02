// Ukur penapis "Buang bayang": adakah gambar, cop dan jalur warna kekal, dan kertas jadi putih? node ukur-warna.mjs [core.js]
import fs from'fs';import vm from'vm';
class ImageData{constructor(a,b,c){if(typeof a==='number'){this.width=a;this.height=b;this.data=new Uint8ClampedArray(a*b*4)}else{this.data=a;this.width=b;this.height=c}}}
const box={ImageData,console,crypto:globalThis.crypto,TextEncoder};vm.createContext(box);vm.runInContext(fs.readFileSync(process.argv[2]||'core.js','utf8')+';this.f=applyFilter',box);
const W=850,H=1200,rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const inb=(x,y,a,b,c,d)=>x>=a&&x<c&&y>=b&&y<d;
// jenis kandungan: pulang [r,g,b,label]; k kertas, t teks, g gambar, c cop, j jalur
const isi={
 rumah:(x,y)=>inb(x,y,90,380,760,800)?(y<520?[150,190,225,'g']:y<640&&x>250&&x<600?[190,120,85,'g']:[85,125,65,'g']):null,
 gelap:(x,y)=>inb(x,y,90,380,760,800)?[60+30*Math.sin(x/40),55,50+20*Math.cos(y/30),'g']:null,
 dua:(x,y)=>inb(x,y,80,300,410,560)?[175,110,80,'g']:inb(x,y,440,300,770,560)?[80,120,165,'g']:inb(x,y,80,620,410,880)?[95,140,80,'g']:null,
 jalur:(x,y)=>inb(x,y,60,60,790,150)?[20,70,130,'j']:null,
 cop:(x,y)=>{const d=Math.hypot(x-620,y-900);return d<105&&d>88||d<60&&Math.abs(y-900)<14?[190,40,45,'c']:null},
 jadual:(x,y)=>inb(x,y,80,300,770,345)?[205,208,212,'s']:null,
 teks:()=>null};
const cahaya={rata:()=>1,condong:(x,y)=>1-.4*(x/W*.6+y/H*.4),keras:(x,y)=>x+y*.5>900?.55:1,lembut:(x,y)=>1-.5/(1+Math.exp(-(x-y*.4-250)/45)),telefon:(x,y)=>y>760&&x>180?.6:1};
const rows=[];
for(const k in isi)for(const c in cahaya){const r=rng(k.length*7+c.length),im=new ImageData(W,H),L=new Array(W*H),d=im.data,R=new Float32Array(W*H*3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let p=isi[k](x,y);if(!p){const ln=Math.floor((y-180)/26);p=y>180&&y<1120&&ln>=0&&(y-180)%26<9&&x>90&&x<560+(ln*71%200)&&(x+ln*13)%23<17&&!inb(x,y,60,280,790,900)?[40,40,45,'t']:[248,246,240,'k']}
    L[i]=p[3];const l=cahaya[c](x,y)*.86;for(let q=0;q<3;q++){R[i*3+q]=p[q];d[i*4+q]=p[q]*l*[1,.97,.9][q]+(r()-.5)*8}d[i*4+3]=255}
  const t=performance.now();box.f(im,'warna');const ms=performance.now()-t,S={};
  for(let i=0;i<W*H;i++){const s=S[L[i]]??={n:0,e:0,l:0};s.n++;let e=0,l=0;for(let q=0;q<3;q++){e+=(d[i*4+q]-R[i*3+q])**2;l+=d[i*4+q]/3}s.e+=Math.sqrt(e/3);s.l+=l}
  const g=S.g||S.c||S.j,o=S.g?'gambar':S.c?'cop':S.j?'jalur':'';rows.push({k,c,warna:g?Math.round(g.e/g.n):null,kertas:Math.round(S.k.l/S.k.n),gelap:null,teks:Math.round(S.t.l/S.t.n),ms})}
const A=Object.keys(cahaya);console.log('Ralat warna gambar/cop/jalur (0 = sama dengan asal) dan putih kertas (255 = putih)\n'+'kandungan'.padEnd(10)+A.map(a=>a.padStart(14)).join(''));
for(const k in isi)console.log(k.padEnd(10)+A.map(a=>{const r=rows.find(r=>r.k===k&&r.c===a);return`${r.warna??'-'} / ${r.kertas}`.padStart(14)}).join(''));
const g=rows.filter(r=>r.warna!=null);console.log(`PURATA ralat warna ${(g.reduce((s,r)=>s+r.warna,0)/g.length).toFixed(1)}, kertas ${(rows.reduce((s,r)=>s+r.kertas,0)/rows.length).toFixed(1)}, teks ${(rows.reduce((s,r)=>s+r.teks,0)/rows.length).toFixed(1)}, ${Math.round(rows.reduce((s,r)=>s+r.ms,0)/rows.length)} ms`);
