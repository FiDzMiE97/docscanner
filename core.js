/* ---- Teras: kesan tepi, luruskan, penapis, PDF ---- */
function detectQuad(img,ratio){ // img: ImageData kecil. Pulang {q:[4 titik 0..1], score}
  const {width:W,height:H,data:d}=img,N=W*H,ch=[0,1,2].map(c=>{const a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=d[i*4+c];return blur(blur(a))});
  function blur(a){const b=new Float32Array(N),o=new Float32Array(N);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;b[i]=(a[x?i-1:i]+2*a[i]+a[x<W-1?i+1:i])/4}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;o[i]=(b[y?i-W:i]+2*b[i]+b[y<H-1?i+W:i])/4}return o}
  const M=new Float32Array(N),A=new Float32Array(N);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;let best=0,an=0;for(const a of ch){
    const gx=a[i-W+1]+2*a[i+1]+a[i+W+1]-a[i-W-1]-2*a[i-1]-a[i+W-1],gy=a[i+W-1]+2*a[i+W]+a[i+W+1]-a[i-W-1]-2*a[i-W]-a[i-W+1],m=Math.hypot(gx,gy);if(m>best){best=m;an=Math.atan2(gy,gx)}}M[i]=best;A[i]=an<0?an+Math.PI:an}
  const s=Float32Array.from(M).sort(),T=Math.max(14,Math.min(70,s[(N*.86)|0]));
  // hanya puncak kecerunan
  const E=new Uint8Array(N);
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x;if(M[i]<T)continue;const dx=Math.round(Math.cos(A[i])),dy=Math.round(Math.sin(A[i])),k=dy*W+dx;if(M[i]>=M[i+k]&&M[i]>=M[i-k])E[i]=1}
  const TH=180,R=Math.ceil(Math.hypot(W,H)),acc=new Float32Array(TH*(2*R+1)),cs=[],sn=[];
  for(let t=0;t<TH;t++){cs[t]=Math.cos(t*Math.PI/TH);sn[t]=Math.sin(t*Math.PI/TH)}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!E[i])continue;const c=Math.round(A[i]*TH/Math.PI),w=Math.min(1.6,.6+M[i]/200);
    for(let k=-4;k<=4;k++){const t=(c+k+TH)%TH;acc[t*(2*R+1)+Math.round(x*cs[t]+y*sn[t])+R]+=w}}
  const hs=[],vs=[];
  for(const [set,ok] of [[vs,t=>t<=42||t>=138],[hs,t=>t>=48&&t<=132]]){
    const c=[];for(let t=0;t<TH;t++)if(ok(t))for(let r=0;r<2*R+1;r++){const v=acc[t*(2*R+1)+r];if(v>Math.min(W,H)*.13)c.push([v,t,r-R])}
    c.sort((a,b)=>b[0]-a[0]);
    for(const [v,t,r] of c){if(set.length>=16)break;
      if(!set.some(l=>{let dt=Math.abs(l.t-t),rr=r;if(dt>90){dt=180-dt;rr=-r}return dt<7&&Math.abs(l.r-rr)<7}))set.push({t,r,a:cs[t],b:sn[t],c:r})}}
  vs.push({a:1,b:0,c:1,e:1},{a:1,b:0,c:W-2,e:1});hs.push({a:0,b:1,c:1,e:1},{a:0,b:1,c:H-2,e:1});
  const X=(p,q)=>{const D=p.a*q.b-q.a*p.b;return Math.abs(D)<1e-6?null:[(p.c*q.b-q.c*p.b)/D,(p.a*q.c-q.a*p.c)/D]};
  const xy=hs.map(h=>vs.map(v=>X(h,v)));
  function sup(p,q,l){if(l.e)return .3;const n=36,nx=l.a,ny=l.b;let h=0;const la=Math.atan2(ny,nx);
    for(let k=0;k<n;k++){const f=(k+.5)/n,x=p[0]+(q[0]-p[0])*f,y=p[1]+(q[1]-p[1])*f;let g=0;
      for(let o=-2;o<=2&&!g;o++){const i=Math.round(y+ny*o)*W+Math.round(x+nx*o);if(M[i]>T&&Math.abs(Math.cos(A[i]-la))>.9)g=1}h+=g}return h/n}
  let best=null,bs=0;const mg=W*.04;
  const ins=p=>p&&p[0]>=-mg&&p[0]<=W+mg&&p[1]>=-mg&&p[1]<=H+mg;
  for(let i=0;i<hs.length;i++)for(let j=0;j<hs.length;j++){if(i===j)continue;
    for(let k=0;k<vs.length;k++)for(let l=0;l<vs.length;l++){if(k===l)continue;
      const a=xy[i][k],b=xy[i][l];if(!ins(a)||!ins(b)||b[0]-a[0]<W*.15)continue;
      const c=xy[j][l],e=xy[j][k];if(!ins(c)||!ins(e)||e[1]-a[1]<H*.12||c[1]-b[1]<H*.12||c[0]-e[0]<W*.15)continue;
      if(hs[i].e&&hs[j].e&&vs[k].e&&vs[l].e)continue;
      const ar=Math.abs((a[0]*b[1]-b[0]*a[1])+(b[0]*c[1]-c[0]*b[1])+(c[0]*e[1]-e[0]*c[1])+(e[0]*a[1]-a[0]*e[1]))/2/N;if(ar<.06)continue;
      const D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),t=D(a,b),bo=D(e,c),le=D(a,e),ri=D(b,c);
      let pr=Math.min(t,bo)/Math.max(t,bo)*Math.min(le,ri)/Math.max(le,ri);if(pr<.3)continue;
      let sc=(.55+.45*Math.sqrt(ar))*(.75+.25*pr);
      if(ratio){let q=(t+bo)/(le+ri);if(q<1)q=1/q;sc*=Math.exp(-1.6*Math.abs(Math.log(q/ratio)))}
      if(sc<=bs)continue;
      const u=[sup(a,b,hs[i]),sup(b,c,vs[l]),sup(c,e,hs[j]),sup(e,a,vs[k])];
      sc*=.55*(u[0]+u[1]+u[2]+u[3])/4+.45*Math.min(...u);
      if(sc>bs){bs=sc;best=[a,b,c,e]}}}
  if(!best||bs<.55)return{q:[[.05,.05],[.95,.05],[.95,.95],[.05,.95]],score:0};
  const mx=best.reduce((s,p)=>s+p[0]/4,0),my=best.reduce((s,p)=>s+p[1]/4,0);best=best.map(p=>[p[0]+(mx-p[0])*.009,p[1]+(my-p[1])*.009]); // buang garis meja di tepi
  return{q:best.map(p=>[Math.min(1,Math.max(0,(p[0]+.5)/W)),Math.min(1,Math.max(0,(p[1]+.5)/H))]),score:bs}}

function homography(w,h,q){ // segi empat w×h -> q (piksel sumber)
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,k=(dx1*sy-sx*dy1)/D;
  return[(x1-x0+g*x1)/w,(x3-x0+k*x3)/h,x0,(y1-y0+g*y1)/w,(y3-y0+k*y3)/h,y0,g/w,k/h]}
function warp(src,q,w,h){const S=src.data,W=src.width,H=src.height,o=new ImageData(w,h),O=o.data,m=homography(w,h,q);let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++,n+=4){const u=x+.5,v=y+.5,z=m[6]*u+m[7]*v+1;let X=(m[0]*u+m[1]*v+m[2])/z-.5,Y=(m[3]*u+m[4]*v+m[5])/z-.5;
    X=X<0?0:X>W-1.001?W-1.001:X;Y=Y<0?0:Y>H-1.001?H-1.001:Y;const a=X|0,b=Y|0,f=X-a,g=Y-b,i=(b*W+a)*4,j=i+W*4;
    for(let c=0;c<3;c++)O[n+c]=(S[i+c]*(1-f)+S[i+4+c]*f)*(1-g)+(S[j+c]*(1-f)+S[j+4+c]*f)*g+.5;O[n+3]=255}return o}
function outSize(q,ar,long){const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let w=(D(q[0],q[1])+D(q[3],q[2]))/2,h=(D(q[0],q[3])+D(q[1],q[2]))/2,land=w>h;
  if(ar){const L=Math.round(Math.min(long,1800));return land?[L,Math.round(L/ar)]:[Math.round(L/ar),L]}
  let r=Math.max(w,h)/Math.min(w,h);if(Math.abs(r/1.4142-1)<.12)r=1.4142;const L=Math.round(Math.min(long,Math.max(w,h)*1.1)),s=Math.round(L/r);return land?[L,s]:[s,L]}
function applyFilter(im,f){const d=im.data,W=im.width,H=im.height;if(f==='asli')return im;
  if(f==='cerah'||f==='kelabu'){const hi=new Uint32Array(256);for(let i=0;i<d.length;i+=4)hi[(d[i]*77+d[i+1]*150+d[i+2]*29)>>8]++;
    const n=W*H;let lo=0,up=255,s=0;while(lo<90&&(s+=hi[lo])<n*.01)lo++;s=0;while(up>120&&(s+=hi[up])<n*.01)up--;
    const L=new Uint8ClampedArray(256);for(let i=0;i<256;i++)L[i]=(i-lo*.8)*250/(up-lo*.8);
    for(let i=0;i<d.length;i+=4){if(f==='kelabu')d[i]=d[i+1]=d[i+2]=L[(d[i]*77+d[i+1]*150+d[i+2]*29)>>8];else{d[i]=L[d[i]];d[i+1]=L[d[i+1]];d[i+2]=L[d[i+2]]}}return im}
  // anggar cahaya latar bagi setiap petak, kemudian bahagi
  const B=Math.max(8,Math.round(Math.max(W,H)/80)),gw=Math.ceil(W/B),gh=Math.ceil(H/B),bg=[0,1,2].map(()=>new Float32Array(gw*gh));
  for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++)for(let c=0;c<3;c++){const v=[];for(let y=gy*B;y<Math.min(H,gy*B+B);y+=2)for(let x=gx*B;x<Math.min(W,gx*B+B);x+=2)v.push(d[(y*W+x)*4+c]);v.sort((a,b)=>a-b);bg[c][gy*gw+gx]=v[(v.length*.85)|0]}
  const pass=(a,r,fn)=>{const o=new Float32Array(a.length);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const v=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const Y=Math.min(gh-1,Math.max(0,y+j)),X=Math.min(gw-1,Math.max(0,x+i));v.push(a[Y*gw+X])}o[y*gw+x]=fn(v)}return o};
  const mx=v=>Math.max(...v),av=v=>v.reduce((a,b)=>a+b)/v.length;
  for(let c=0;c<3;c++)bg[c]=pass(pass(pass(bg[c],2,mx),2,av),1,av);
  for(let y=0;y<H;y++){const v=Math.min(gh-1.001,Math.max(0,(y+.5)/B-.5)),b=v|0,g=v-b,b2=Math.min(gh-1,b+1);
    for(let x=0;x<W;x++){const u=Math.min(gw-1.001,Math.max(0,(x+.5)/B-.5)),a=u|0,e=u-a,a2=Math.min(gw-1,a+1),n=(y*W+x)*4,r=[0,0,0];
      for(let c=0;c<3;c++){const p=bg[c],q=(p[b*gw+a]*(1-e)+p[b*gw+a2]*e)*(1-g)+(p[b2*gw+a]*(1-e)+p[b2*gw+a2]*e)*g;r[c]=d[n+c]/Math.max(40,q)}
      if(f==='hp'){const l=r[0]*.3+r[1]*.59+r[2]*.11;d[n]=d[n+1]=d[n+2]=(l-.62)/.18*255}
      else for(let c=0;c<3;c++)d[n+c]=(r[c]-.18)/.74*255}}
  return im}
function rotated(c,r){r=((r%4)+4)%4;if(!r)return c;const o=document.createElement('canvas');o.width=r%2?c.height:c.width;o.height=r%2?c.width:c.height;const g=o.getContext('2d');g.translate(o.width/2,o.height/2);g.rotate(r*Math.PI/2);g.drawImage(c,-c.width/2,-c.height/2);return o}

/* Kata laluan PDF: AES-256 (standard PDF 2.0, R6) */
const rnd=n=>crypto.getRandomValues(new Uint8Array(n)),cat=(...a)=>{const o=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o},hex=a=>'<'+[...a].map(x=>x.toString(16).padStart(2,'0')).join('')+'>';
async function cbc(key,iv,data,pad){const k=await crypto.subtle.importKey('raw',key,'AES-CBC',false,['encrypt']),o=new Uint8Array(await crypto.subtle.encrypt({name:'AES-CBC',iv},k,data));return pad?o:o.slice(0,data.length)}
async function hash2B(pw,salt,u){const sha=async(n,d)=>new Uint8Array(await crypto.subtle.digest('SHA-'+n,d));let K=await sha(256,cat(pw,salt,u));
  for(let i=0;;i++){const one=cat(pw,K,u),K1=new Uint8Array(one.length*64);for(let j=0;j<64;j++)K1.set(one,j*one.length);const E=await cbc(K.slice(0,16),K.slice(16,32),K1);let m=0;for(let j=0;j<16;j++)m+=E[j];K=await sha([256,384,512][m%3],E);if(i>=63&&E[E.length-1]<=i-31)break}return K.slice(0,32)}
async function pdfLock(password){const pw=new TextEncoder().encode(password).slice(0,127),own=rnd(24),none=new Uint8Array(0),iv0=new Uint8Array(16),key=rnd(32),s=rnd(32);
  const U=cat(await hash2B(pw,s.slice(0,8),none),s.slice(0,16)),UE=await cbc(await hash2B(pw,s.slice(8,16),none),iv0,key),O=cat(await hash2B(own,s.slice(16,24),U),s.slice(16,32)),OE=await cbc(await hash2B(own,s.slice(24,32),U),iv0,key);
  const P=-4,pb=cat(new Uint8Array([252,255,255,255,255,255,255,255,84,97,100,98]),rnd(4)),Perms=await cbc(key,iv0,pb);
  return{dict:`<</Filter/Standard/V 5/R 6/Length 256/P ${P}/U${hex(U)}/O${hex(O)}/UE${hex(UE)}/OE${hex(OE)}/Perms${hex(Perms)}/EncryptMetadata true/CF<</StdCF<</CFM/AESV3/AuthEvent/DocOpen/Length 32>>>>/StmF/StdCF/StrF/StdCF>>`,
    stream:async d=>{const iv=rnd(16);return cat(iv,await cbc(key,iv,d,true))}}}
async function makePDF(sheets,password){ // sheets:[{w,h,items:[{jpg,iw,ih,x,y,w,h}]}] dalam point
  const en=new TextEncoder(),parts=[],off=[],lock=password?await pdfLock(password):null;let len=0,n=3;
  const add=x=>{if(typeof x==='string')x=en.encode(x);parts.push(x);len+=x.length},open=i=>{off[i]=len;add(i+' 0 obj\n')},shut=()=>add('\nendobj\n'),stream=async(d,x)=>{if(lock)x=await lock.stream(x);add(`<<${d}/Length ${x.length}>>stream\n`);add(x);add('\nendstream')},kids=[];
  add(`%PDF-${lock?'2.0':'1.4'}\n`);add(new Uint8Array([37,226,227,207,211,10]));
  for(const s of sheets){const pid=n++,cid=n++,ids=s.items.map(()=>n++);kids.push(pid);
    open(pid);add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${s.w.toFixed(2)} ${s.h.toFixed(2)}]/Contents ${cid} 0 R/Resources<</XObject<<${ids.map((d,i)=>`/I${i} ${d} 0 R`).join(' ')}>>>>>>`);shut();
    open(cid);await stream('',en.encode(s.items.map((t,i)=>`q ${t.w.toFixed(2)} 0 0 ${t.h.toFixed(2)} ${t.x.toFixed(2)} ${(s.h-t.y-t.h).toFixed(2)} cm /I${i} Do Q`).join('\n')));shut();
    for(let i=0;i<ids.length;i++){const t=s.items[i];open(ids[i]);await stream(`/Type/XObject/Subtype/Image/Width ${t.iw}/Height ${t.ih}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`,t.jpg);shut()}}
  open(1);add('<</Type/Catalog/Pages 2 0 R>>');shut();open(2);add(`<</Type/Pages/Count ${kids.length}/Kids[${kids.map(k=>k+' 0 R').join(' ')}]>>`);shut();
  let eid=0;if(lock){eid=n++;open(eid);add(lock.dict);shut()}
  const x=len,id=hex(rnd(16));add(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)add(String(off[i]).padStart(10,'0')+' 00000 n \n');add(`trailer<</Size ${n}/Root 1 0 R/ID[${id}${id}]${eid?`/Encrypt ${eid} 0 R`:''}>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'})}
