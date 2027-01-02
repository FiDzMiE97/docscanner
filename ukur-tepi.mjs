// Ukur kesan tepi dan nisbah kertas tanpa pelayar: node ukur-tepi.mjs [core.js] [benih mula] [bilangan]
// Semua gambar tiruan, dilukis dengan kamera lubang jarum, jadi bucu dan nisbah sebenar diketahui.
import fs from'fs';import vm from'vm';
const [,,core='core.js',from='1',count='20']=process.argv;
class ImageData{constructor(a,b,c){if(typeof a==='number'){this.width=a;this.height=b;this.data=new Uint8ClampedArray(a*b*4)}else{this.data=a;this.width=b;this.height=c}}}
const box={ImageData,console,crypto:globalThis.crypto,performance,TextEncoder};vm.createContext(box);vm.runInContext(fs.readFileSync(core,'utf8')+';this.T={detectQuad,outSize,homography}',box);const T=box.T;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cross=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],k=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/(r[0]*s[1]-r[1]*s[0]);return[a[0]+r[0]*k,a[1]+r[1]*k]};
function scene(type,seed,W=255,H=340,kosong=false){const r=rng(seed*7919+type.length*131+type.charCodeAt(0)),ic=type==='ic',ratio=ic?1.5852:type==='resit'?2+r()*.8:type==='nisbah'?[1,1.2,1.6,1.9][seed%4]:1.4142;
  // kertas dalam ruang 3D, kemudian diunjur
  const F=H*(.7+r()*.14),pw=ic?1.5852:1,ph=ic?1:ratio,tilt=(type==='nisbah'?.3+r()*.35:r()*.5),ax=r()*6.283,rot=(r()-.5)*.35,fill=ic?.62+r()*.2:.66+r()*.18;
  const k=[Math.cos(ax),Math.sin(ax),0],rodr=(p)=>{const c=Math.cos(tilt),s=Math.sin(tilt),d=k[0]*p[0]+k[1]*p[1];return[p[0]*c+k[1]*p[2]*s+k[0]*d*(1-c),p[1]*c-k[0]*p[2]*s+k[1]*d*(1-c),(k[0]*p[1]-k[1]*p[0])*s]};
  let Z=F*Math.max(pw/(W*fill),ph/(H*fill)),ox=(r()-.5)*W*.05,oy=(r()-.5)*H*.05;
  const proj=(u,v)=>{let x=(u-.5)*pw,y=(v-.5)*ph;[x,y]=[x*Math.cos(rot)-y*Math.sin(rot),x*Math.sin(rot)+y*Math.cos(rot)];const q=rodr([x,y,0]);return[W/2+ox+F*q[0]/(Z+q[2]),H/2+oy+F*q[1]/(Z+q[2])]};
  let q=[proj(0,0),proj(1,0),proj(1,1),proj(0,1)];
  if(type==='potong'){const dy=H-1-Math.min(q[2][1],q[3][1])+H*.1;oy+=dy;q=[proj(0,0),proj(1,0),proj(1,1),proj(0,1)]}
  const m=T.homography(1,1,q),[A,B,C,D,E,G,I,J]=m,inv=[E-G*J,C*J-B,B*G-C*E,G*I-D,A-C*I,C*D-A*G,D*J-E*I,B*I-A*J,A*E-B*D];
  const truth=type==='potong'?[q[0],q[1],cross(q[1],q[2],[0,H-1],[W,H-1]),cross(q[0],q[3],[0,H-1],[W,H-1])]:q;
  const bend=type==='lengkung'?(r()>.5?1:-1)*(.012+r()*.02):0,bend2=type==='lengkung'?(r()-.5)*.03:0;
  const bgs={gelap:[74,64,56],kayu:[150,104,62],sepah:[108,114,120],cerah:[205,198,186],putih:[233,231,226],jubin:[176,170,160],ic:[60,74,86],header:[86,92,98],potong:[104,84,66],lengkung:[96,80,66]};
  const bg=bgs[type]||[[74,64,56],[150,104,62],[120,126,132],[60,80,72]][seed%4],paper=ic?[188,214,230]:[246,244,238],ink=[45,45,50],hd=[[12,80,140],[150,30,30],[20,100,80]][seed%3];
  const junk=type==='sepah'?Array.from({length:9},()=>({x:r()*W,y:r()*H,a:r()*3,w:20+r()*40,h:14+r()*30,c:[r()*220,r()*220,r()*220]})):[];
  const nlines=24+Math.floor(r()*18),lw=Array.from({length:60},()=>.45+r()*.4),shade=type==='bayang'?.5:.14,sa=r()*6.28,photo=r()>.5,rule=r()>.6,grain=Array.from({length:400},()=>r());
  const page=(u,v)=>{if(ic){if(v<.15)return[43,74,122];if(u>.68&&u<.92&&v>.28&&v<.75)return[215,195,165];if(u>.06&&u<.55&&v>.24&&v<.88&&(v*12%1)<.4)return ink;return paper}
    if(type==='header'&&v<.13)return hd;if(photo&&type!=='teks'&&u>.14&&u<.86&&v>.5&&v<.72)return[120+60*Math.sin(u*9),150,110+50*Math.cos(v*20)];if(rule&&u>.07&&u<.93&&Math.abs((v*9)%1-.5)<.018)return ink;
    const y=(v-.06)/.88*nlines,n=Math.floor(y);if(y>0&&n<nlines&&y%1<.42&&u>.1&&u<.1+lw[n]&&(type==='teks'||(u*55+n*7)%5<4.1))return ink;return paper};
  const back=(x,y)=>{let c=bg;if(type==='kayu'||type==='teks'&&seed%2){const g=grain[Math.floor(x/3+Math.sin(y/50)*2+200)%400];c=c.map(v=>v*(.78+g*.4))}
    if(type==='jubin'&&((x+y*.06)%85<2.5||(y-x*.05+400)%95<2.5))c=[110,104,96];for(const j of junk){const dx=x-j.x,dy=y-j.y,X=dx*Math.cos(j.a)+dy*Math.sin(j.a),Y=-dx*Math.sin(j.a)+dy*Math.cos(j.a);if(Math.abs(X)<j.w/2&&Math.abs(Y)<j.h/2)c=j.c}return c};
  const im=new ImageData(W,H),d=im.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=[0,0,0];for(const[a,b]of[[.17,.17],[.5,.17],[.83,.17],[.17,.5],[.5,.5],[.83,.5],[.17,.83],[.5,.83],[.83,.83]]){const X=x+a-.5,Y=y+b-.5,w=inv[6]*X+inv[7]*Y+inv[8];let u=(inv[0]*X+inv[1]*Y+inv[2])/w,v=(inv[3]*X+inv[4]*Y+inv[5])/w;const u0=u;u-=bend2*4*v*(1-v);v-=bend*4*u0*(1-u0);const c=u>=0&&v>=0&&u<1&&v<1&&!kosong?page(u,v):back(X,Y);for(let n=0;n<3;n++)s[n]+=c[n]/9}
    const l=((x/W-.5)*Math.cos(sa)+(y/H-.5)*Math.sin(sa)),f=type==='bayang'?(l>.08?1-shade*Math.min(1,(l-.08)/.05):1):1-shade*(l+.5),n=(r()-.5)*9,i=(y*W+x)*4;for(let c=0;c<3;c++)d[i+c]=s[c]*f+n;d[i+3]=255}
  return{im,q:truth,ratio:Math.max(pw,ph)/Math.min(pw,ph),full:q}}
const types=['gelap','kayu','sepah','bayang','teks','header','lengkung','potong','resit','cerah','putih','jubin','ic','nisbah'];
let all=0,liars=0,n=0,ms=0,rows=[];const errs=[];
for(const t of types){let ok=0,liar=0,bad=[];for(let s=+from;s<+from+ +count;s++){let c,k=s;do{c=scene(t,k);k+=1000}while((t==='potong'?c.q.slice(0,2):c.q).some(p=>p[0]<3||p[1]<3||p[0]>252||p[1]>337)); // semua bucu mesti dalam gambar
    const a=performance.now(),r=T.detectQuad(c.im,t==='ic'?1.5852:0);ms+=performance.now()-a;n++;
    const e=Math.max(...r.q.map((p,k)=>Math.hypot(p[0]*255-c.q[k][0],p[1]*340-c.q[k][1])))/340;if(e<.03)ok++;else{if(r.score>0)liar++;bad.push(k-1000)}
    if(t!=='potong'&&t!=='ic'){const[w,h]=T.outSize(c.full.map(p=>[p[0]*8,p[1]*8]),0,2300,255*8,340*8);errs.push([t,Math.abs(Math.max(w,h)/Math.min(w,h)/c.ratio-1)])}}
  all+=ok;liars+=liar;rows.push(`${t.padEnd(9)} ${String(Math.round(ok/count*100)).padStart(3)}% tepat  ${liar} salah tanpa amaran${process.env.V?'  '+bad.join(','):''}`)}
console.log(rows.join('\n'));console.log(`JUMLAH ${(all/n*100).toFixed(1)}% tepat, ${liars}/${n} salah tanpa amaran, ${(ms/n).toFixed(0)} ms setiap satu`);
for(const[l,f]of[['bukan A4',t=>t==='nisbah'||t==='resit'],['A4',t=>t!=='nisbah'&&t!=='resit']]){const e=errs.filter(x=>f(x[0])).map(x=>x[1]).sort((a,b)=>a-b);console.log(`Ralat nisbah ${l}: median ${(e[e.length>>1]*100).toFixed(1)}%, p95 ${(e[e.length*.95|0]*100).toFixed(1)}%, paling teruk ${(e.at(-1)*100).toFixed(1)}%`)}
let palsu=0,m=0;for(const t of ['gelap','kayu','sepah','bayang','teks','cerah','putih','jubin'])for(let k=+from;k<+from+ +count;k++){m++;if(T.detectQuad(scene(t,k,255,340,true).im,0).score>0)palsu++}console.log(`Meja kosong: ${palsu}/${m} tersilap nampak kertas`);
export{scene,T};
