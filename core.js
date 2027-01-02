/* ---- Teras: kesan tepi, luruskan, penapis, PDF ---- */
function detectQuad(img,ratio){ // img: ImageData kecil. Pulang {q:[4 titik 0..1], score}
  const {width:W,height:H,data:d}=img,N=W*H,blur=a=>{const b=new Float32Array(N),o=new Float32Array(N);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;b[i]=(a[x?i-1:i]+2*a[i]+a[x<W-1?i+1:i])/4}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;o[i]=(b[y?i-W:i]+2*b[i]+b[y<H-1?i+W:i])/4}return o};
  // Tutup tulisan dahulu (terang dikembangkan, kemudian dikecilkan), supaya baris teks tidak disangka tepi kertas
  const run=(a,t,up)=>{const o=new Float32Array(N);for(let i=0;i<N;i++){const p=a[i],q=i>=t?a[i-t]:p,r=i+t<N?a[i+t]:p;o[i]=up?(p>q?(p>r?p:r):(q>r?q:r)):(p<q?(p<r?p:r):(q<r?q:r))}return o};
  const tutup=a=>{for(const up of[true,false])for(const t of[1,3,W,3*W])a=run(a,t,up);return a}; // tetingkap 9 x 9
  const ch=[0,1,2].map(c=>{let a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=d[i*4+c];a=blur(a);return blur(tutup(a))});
  const M=new Float32Array(N),A=new Float32Array(N),GX=new Float32Array(N),GY=new Float32Array(N);
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;let best=0,bx=0,by=0;for(const a of ch){
    const gx=a[i-W+1]+2*a[i+1]+a[i+W+1]-a[i-W-1]-2*a[i-1]-a[i+W-1],gy=a[i+W-1]+2*a[i+W]+a[i+W+1]-a[i-W-1]-2*a[i-W]-a[i-W+1],m=gx*gx+gy*gy;if(m>best){best=m;bx=gx;by=gy}}
    const mm=M[i]=Math.sqrt(best);if(mm){GX[i]=bx/mm;GY[i]=by/mm}const an=Math.atan2(by,bx);A[i]=an<0?an+Math.PI:an}
  const hg=new Uint32Array(61);for(let i=0;i<N;i++)hg[Math.min(60,M[i]|0)]++;let T=0,sm=0;while(T<60&&(sm+=hg[T])<N*.9)T++;T=Math.max(10,T);
  const E=new Uint8Array(N); // hanya puncak kecerunan
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x;if(M[i]<T)continue;const k=Math.round(Math.sin(A[i]))*W+Math.round(Math.cos(A[i]));if(M[i]>=M[i+k]&&M[i]>=M[i-k])E[i]=1}
  const TH=180,R=Math.ceil(Math.hypot(W,H)),acc=new Float32Array(TH*(2*R+1)),cs=[],sn=[];
  for(let t=0;t<TH;t++){cs[t]=Math.cos(t*Math.PI/TH);sn[t]=Math.sin(t*Math.PI/TH)}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!E[i])continue;const c=Math.round(A[i]*TH/Math.PI),w=Math.min(1.6,.6+M[i]/200);
    for(let k=-4;k<=4;k++){const t=(c+k+TH)%TH;acc[t*(2*R+1)+Math.round(x*cs[t]+y*sn[t])+R]+=w}}
  const hs=[],vs=[];
  for(const [set,ok] of [[vs,t=>t<=42||t>=138],[hs,t=>t>=48&&t<=132]]){
    const c=[];for(let t=0;t<TH;t++)if(ok(t))for(let r=0;r<2*R+1;r++){const v=acc[t*(2*R+1)+r];if(v>Math.min(W,H)*.1)c.push([v,t,r-R])}
    c.sort((a,b)=>b[0]-a[0]);
    for(const [,t,r] of c){if(set.length>=16)break;
      if(!set.some(l=>{let dt=Math.abs(l.t-t),rr=r;if(dt>90){dt=180-dt;rr=-r}return dt<7&&Math.abs(l.r-rr)<7}))set.push({t,r,a:cs[t],b:sn[t],c:r})}}
  vs.push({a:1,b:0,c:1,e:1},{a:1,b:0,c:W-2,e:1});hs.push({a:0,b:1,c:1,e:1},{a:0,b:1,c:H-2,e:1});
  const X=(p,q)=>{const D=p.a*q.b-q.a*p.b;return Math.abs(D)<1e-6?null:[(p.c*q.b-q.c*p.b)/D,(p.a*q.c-q.a*p.c)/D]};
  const xy=hs.map(h=>vs.map(v=>X(h,v)));
  // Bahagian sisi yang benar-benar terletak atas tepi searah. Kertas jarang rata, jadi sisi boleh melengkung sedikit.
  function kira(p,q,nx,ny,z0){const n=30,X=q[0]-p[0],Y=q[1]-p[1];let h=0;for(let k=0;k<n;k++){const f=(k+.5)/n,z=z0*4*f*(1-f),x=p[0]+X*f+nx*z,y=p[1]+Y*f+ny*z;
      if(x<2||y<2||x>W-3||y>H-3){h+=.5;continue}
      for(let o=-2;o<=2;o++){const i=Math.round(y+ny*o)*W+Math.round(x+nx*o);if(M[i]>T&&Math.abs(GX[i]*nx+GY[i]*ny)>.9){h++;break}}}return h/n}
  function sup(p,q,l){if(l.e)return .5;const len=Math.hypot(q[0]-p[0],q[1]-p[1]);let top=kira(p,q,l.a,l.b,0);if(top<.9&&top>.25)for(const b of [-.015,.015,-.03,.03])top=Math.max(top,kira(p,q,l.a,l.b,b*len)-Math.abs(b)*3);return top}
  // Beza purata warna di dalam dan di luar sisi p-q
  function beza(p,q){const len=D(p,q)||1;let nx=-(q[1]-p[1])/len,ny=(q[0]-p[0])/len;const mx=(best[0][0]+best[1][0]+best[2][0]+best[3][0])/4,my=(best[0][1]+best[1][1]+best[2][1]+best[3][1])/4;if((mx-p[0])*nx+(my-p[1])*ny<0){nx=-nx;ny=-ny}
    const v=[0,0,0];let n=0;for(let k=0;k<16;k++){const f=(k+.5)/16,x=p[0]+(q[0]-p[0])*f,y=p[1]+(q[1]-p[1])*f;for(const o of[4,7,10]){const X1=Math.round(x+nx*o),Y1=Math.round(y+ny*o),X2=Math.round(x-nx*o),Y2=Math.round(y-ny*o);if(Math.min(X1,Y1,X2,Y2)<0||Math.max(X1,X2)>=W||Math.max(Y1,Y2)>=H)continue;n++;for(let g=0;g<3;g++)v[g]+=ch[g][Y1*W+X1]-ch[g][Y2*W+X2]}}
    return n?Math.hypot(...v)/n:0}
  const memo=new Map,sp=(key,p,q,l)=>{let v=memo.get(key);if(v===undefined)memo.set(key,v=sup(p,q,l));return v};
  let best=null,bs=0,L;const mg=Math.max(W,H)*.05;
  const ins=p=>p&&p[0]>=-mg&&p[0]<=W+mg&&p[1]>=-mg&&p[1]<=H+mg,D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),nh=hs.length,nv=vs.length;
  for(let i=0;i<nh;i++)for(let j=0;j<nh;j++){if(i===j)continue;
    for(let k=0;k<nv;k++){const a=xy[i][k],e=xy[j][k];if(!ins(a)||!ins(e)||e[1]-a[1]<H*.12)continue;
      for(let l=0;l<nv;l++){if(k===l)continue;const b=xy[i][l],c=xy[j][l];if(!ins(b)||!ins(c)||b[0]-a[0]<W*.15||c[1]-b[1]<H*.12||c[0]-e[0]<W*.15)continue;
      if((hs[i].e|0)+(hs[j].e|0)+(vs[k].e|0)+(vs[l].e|0)>2)continue;
      const ar=Math.abs((a[0]*b[1]-b[0]*a[1])+(b[0]*c[1]-c[0]*b[1])+(c[0]*e[1]-e[0]*c[1])+(e[0]*a[1]-a[0]*e[1]))/2/N;if(ar<.06)continue;
      const t=D(a,b),bo=D(e,c),le=D(a,e),ri=D(b,c),pr=Math.min(t,bo)/Math.max(t,bo)*Math.min(le,ri)/Math.max(le,ri);if(pr<.3)continue;
      let sc=(.4+.6*Math.sqrt(Math.min(1,ar)))*(.75+.25*pr);
      if(ratio){let q=(t+bo)/(le+ri);if(q<1)q=1/q;sc*=Math.exp(-1.6*Math.abs(Math.log(q/ratio)))}
      if(sc<=bs)continue;
      const u=[sp('h'+i+','+k+','+l,a,b,hs[i]),sp('v'+l+','+i+','+j,b,c,vs[l]),sp('h'+j+','+k+','+l,e,c,hs[j]),sp('v'+k+','+i+','+j,a,e,vs[k])];
      sc*=.55*(u[0]+u[1]+u[2]+u[3])/4+.45*Math.min(...u);
      if(sc>bs){bs=sc;best=[a,b,c,e];L=[hs[i],vs[l],hs[j],vs[k]]}}}}
  if(!best||bs<.5)return{q:[[.05,.05],[.95,.05],[.95,.95],[.05,.95]],score:0};
  // Header berwarna atau garisan dalam kertas boleh disangka hujung kertas. Kalau kedua-dua sisi jiran bersambung keluar, kertas belum habis.
  for(let n=0;n<3;n++){let top=0,nb,nL;for(let s=0;s<4;s++){const P1=L[(s+3)%4],P2=L[(s+1)%4],a=best[s],b=best[(s+1)%4],oa=best[(s+3)%4],ob=best[(s+2)%4];
      if(P1.e||P2.e)continue;
      for(const l of s%2?vs:hs){if(l===L[s])continue;const na=X(l,P1),nc=X(l,P2);if(!ins(na)||!ins(nc))continue;
        const d1=D(na,oa)-D(a,oa),d2=D(nc,ob)-D(b,ob),m=.025*Math.max(W,H);if(l.e?Math.min(d1,d2)<-1.5||Math.max(d1,d2)<4:Math.min(d1,d2)<m)continue;
        const u1=d1<4?1:sup(a,na,P1),u2=d2<4?1:sup(b,nc,P2);if(Math.min(u1,u2)<.6)continue;
        // Jalur baru mesti berbeza daripada meja, supaya urat kayu tidak disangka sisi kertas
        const z1=d1<4?1:beza(a,na)/(beza(a,oa)||1),z2=d2<4?1:beza(b,nc)/(beza(b,ob)||1);if(Math.min(z1,z2)<(l.e?.6:ratio?.1:.2))continue;const u=l.e?.5:sup(na,nc,l);if(u<(l.e?0:.6))continue;
        const q=best.map(p=>p);q[s]=na;q[(s+1)%4]=nc;const v=u1+u2+u+(l.e?0:.3);if(ratio){let g=(D(q[0],q[1])+D(q[3],q[2]))/(D(q[0],q[3])+D(q[1],q[2]));if(g<1)g=1/g;if(g<ratio*.72||g>ratio*1.4)continue}
        if(v>top){top=v;nb=q;nL=L.map((x,i)=>i===s?l:x)}}}
    if(!nb)break;best=nb;L=nL}
  // Halusi: ikut tepi sebenar sepanjang setiap sisi (boleh melengkung), kemudian cari semula bucu
  {const R2=.03*Math.max(W,H),F=L.map((l,s)=>{const a=best[s],b=best[(s+1)%4],len=D(a,b);if(l.e||len<20)return null;let nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;const pts=[];
      for(let k=0;k<32;k++){const f=(k+.5)/32,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;let bo=0,bv=0;
        for(let o=-R2;o<=R2;o+=.5){const u=Math.round(x+nx*o),v=Math.round(y+ny*o);if(u<2||v<2||u>W-3||v>H-3)continue;const i=v*W+u;if(M[i]<T||Math.abs(GX[i]*nx+GY[i]*ny)<.9)continue;const w=M[i]*(1-.5*Math.abs(o)/R2);if(w>bv){bv=w;bo=o}}
        if(bv)pts.push([f,bo])}
      if(pts.length<16)return null;let use=pts,c;
      for(let it=0;it<3;it++){const S=[0,0,0,0,0],Z=[0,0,0];for(const[f,o]of use){const g=[1,f,f*f];for(let i=0;i<5;i++)S[i]+=f**i;for(let i=0;i<3;i++)Z[i]+=g[i]*o}
        const m=[[S[0],S[1],S[2],Z[0]],[S[1],S[2],S[3],Z[1]],[S[2],S[3],S[4],Z[2]]];for(let i=0;i<3;i++){for(let j=0;j<3;j++)if(j!==i){const q=m[j][i]/m[i][i];for(let k=i;k<4;k++)m[j][k]-=q*m[i][k]}}
        c=m.map((r,i)=>r[3]/r[i]);const res=pts.map(([f,o])=>Math.abs(c[0]+c[1]*f+c[2]*f*f-o));const lim=Math.max(1,2.5*[...res].sort((a,b)=>a-b)[pts.length>>1]);use=pts.filter((_,i)=>res[i]<=lim);if(use.length<14)return null}
      if(c.some(v=>!isFinite(v)))return null;return f=>{const o=c[0]+c[1]*f+c[2]*f*f;return[a[0]+(b[0]-a[0])*f+nx*o,a[1]+(b[1]-a[1])*f+ny*o]}});
    const seg=(s,end)=>{const g=F[s];if(!g)return[best[s],best[(s+1)%4]];return end?[g(.88),g(1)]:[g(0),g(.12)]};
    best=best.map((p,s)=>{const[a,b]=seg(s,false),[c,d]=seg((s+3)%4,true),D1=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(Math.abs(D1)<1e-6)return p;const t=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/D1,n=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];return D(n,p)<R2*1.6?n:p})}
  const mx=best.reduce((s,p)=>s+p[0]/4,0),my=best.reduce((s,p)=>s+p[1]/4,0);best=best.map(p=>[p[0]+(mx-p[0])*.006,p[1]+(my-p[1])*.006]); // buang garis meja di tepi
  return{q:best.map(p=>[Math.min(1,Math.max(0,(p[0]+.5)/W)),Math.min(1,Math.max(0,(p[1]+.5)/H))]),score:bs}}
// Ikut kertas dari satu bingkai kamera ke bingkai seterusnya. Satu bingkai yang terlepas atau melompat diabaikan, supaya muka yang sudah diambil tidak diambil lagi.
function jejak(s,q){
  if(!q){s.hold=0;s.ragu=false;s.miss=(s.miss||0)+1;if(s.miss>=4){s.last=null;s.wait=false}return}
  const mv=s.last?Math.max(...q.map((a,i)=>Math.hypot(a[0]-s.last[i][0],a[1]-s.last[i][1]))):1;s.miss=0;
  if(s.last&&mv>.06&&!s.ragu){s.ragu=true;s.hold=0;return}
  if(mv>.06)s.wait=false;s.ragu=false;s.hold=mv<.018?s.hold+1:0;s.last=q}

function homography(w,h,q){ // segi empat w×h -> q (piksel sumber)
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,k=(dx1*sy-sx*dy1)/D;
  return[(x1-x0+g*x1)/w,(x3-x0+k*x3)/h,x0,(y1-y0+g*y1)/w,(y3-y0+k*y3)/h,y0,g/w,k/h]}
function warp(src,q,w,h){const S=src.data,W=src.width,H=src.height,o=new ImageData(w,h),O=o.data,m=homography(w,h,q);let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++,n+=4){const u=x+.5,v=y+.5,z=m[6]*u+m[7]*v+1;let X=(m[0]*u+m[1]*v+m[2])/z-.5,Y=(m[3]*u+m[4]*v+m[5])/z-.5;
    X=X<0?0:X>W-1.001?W-1.001:X;Y=Y<0?0:Y>H-1.001?H-1.001:Y;const a=X|0,b=Y|0,f=X-a,g=Y-b,i=(b*W+a)*4,j=i+W*4;
    for(let c=0;c<3;c++)O[n+c]=(S[i+c]*(1-f)+S[i+4+c]*f)*(1-g)+(S[j+c]*(1-f)+S[j+4+c]*f)*g+.5;O[n+3]=255}return o}
// Lebar dibahagi tinggi kertas sebenar, dikira daripada perspektif. Panjang sisi dalam gambar sahaja menipu bila telefon senget.
// Jarak fokus dianggap 0.75 x sisi panjang gambar, iaitu kamera utama telefon biasa.
function nisbah(q,W,H){const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mudah=(D(q[0],q[1])+D(q[3],q[2]))/(D(q[0],q[3])+D(q[1],q[2]));if(!W)return mudah;
  const m=homography(1,1,q),f=.75*Math.max(W,H),L=(x,y,z)=>Math.hypot((x-W/2*z)/f,(y-H/2*z)/f,z),r=L(m[0],m[3],m[6])/L(m[1],m[4],m[7]);return r>mudah*.55&&r<mudah*1.8?r:mudah}
function outSize(q,ar,long,W,H){const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),n=nisbah(q,W,H),land=n>1;
  if(ar){const L=Math.round(Math.min(long,1800));return land?[L,Math.round(L/ar)]:[Math.round(L/ar),L]}
  let r=land?n:1/n;if(Math.abs(r/1.4142-1)<.05)r=1.4142;const px=Math.max((D(q[0],q[1])+D(q[3],q[2]))/2,(D(q[0],q[3])+D(q[1],q[2]))/2),L=Math.round(Math.min(long,px*1.1)),s=Math.round(L/r);return land?[L,s]:[s,L]}
// Gambar, cop dan jalur warna bukan bayang. Cari petak kertas dengan merebak dari petak paling terang, kemudian isi kawasan bercetak dengan cahaya kertas di sekelilingnya.
function kertasSahaja(bg,w,h){const n=w*h,[R,G,B]=bg,L=new Float32Array(n);for(let i=0;i<n;i++)L[i]=R[i]*.3+G[i]*.59+B[i]*.11+1;
  const ur=[...L].sort((a,b)=>a-b),hi=ur[n*.95|0],s0=[...Array(n).keys()].filter(i=>L[i]>hi*.9),med=f=>{const a=s0.map(f).sort((x,y)=>x-y);return a[a.length>>1]},rg=med(i=>R[i]/(G[i]+1)),bg0=med(i=>B[i]/(G[i]+1));
  const tint=i=>Math.abs(R[i]/(G[i]+1)-rg)+Math.abs(B[i]/(G[i]+1)-bg0),ok=new Uint8Array(n),q=s0.filter(i=>tint(i)<.12);for(const i of q)ok[i]=1;
  const jiran=(i,fn)=>{const x=i%w;if(x)fn(i-1);if(x<w-1)fn(i+1);if(i>=w)fn(i-w);if(i<n-w)fn(i+w)};
  while(q.length){const i=q.pop();jiran(i,j=>{if(!ok[j]&&Math.abs(Math.log(L[j]/L[i]))<.07&&tint(j)<.12){ok[j]=1;q.push(j)}})}
  // Kertas di bawah bayang bersempadan keras: kawasan rata, sewarna dengan kertas dan sampai ke tepi gambar
  {const lihat=new Uint8Array(n);for(let s=0;s<n;s++){if(ok[s]||lihat[s]||tint(s)>=.12)continue;const c=[s];lihat[s]=1;let tepi=0;for(let k=0;k<c.length;k++){const i=c[k],x=i%w;if(!x||x===w-1||i<w||i>=n-w)tepi++;jiran(i,j=>{if(!ok[j]&&!lihat[j]&&tint(j)<.12&&Math.abs(Math.log(L[j]/L[i]))<.07){lihat[j]=1;c.push(j)}})}
    if(tepi>3&&c.length>30&&L[s]>hi*.25)for(const i of c)ok[i]=1}}
  const isi=new Uint8Array(n),seen=new Uint8Array(n);let any=false;
  for(let s=0;s<n;s++){if(ok[s]||seen[s])continue;const c=[s];seen[s]=1;let tepi=0,l=0,l2=0,t=0,kl=0,kn=0;
    for(let k=0;k<c.length;k++){const i=c[k],x=i%w;if(!x||x===w-1||i<w||i>=n-w)tepi++;l+=L[i];l2+=L[i]*L[i];t+=tint(i);jiran(i,j=>{if(ok[j]){kl+=L[j];kn++}else if(!seen[j]){seen[j]=1;c.push(j)}})}
    const m=l/c.length,sd=Math.sqrt(Math.max(0,l2/c.length-m*m))/m,terang=kn?kl/kn:hi,warna=t/c.length>.16;
    // Bayang: warna sama dengan kertas, rata, dan biasanya masuk dari tepi gambar
    if(!warna&&(tepi||m>terang*.5&&sd<.12))continue;if(warna&&tepi>c.length*.5)continue;for(const i of c)isi[i]=1;any=true}
  if(!any)return;
  for(const a of bg){let v=Float32Array.from(a),k=new Float32Array(n);for(let i=0;i<n;i++)k[i]=isi[i]?0:1;
    // isi lapis demi lapis dari kertas berhampiran, kemudian licinkan
    for(let more=true;more;){more=false;const v2=v.slice(),k2=k.slice();for(let i=0;i<n;i++)if(!k[i]){let s=0,c=0;jiran(i,j=>{if(k[j]){s+=v[j];c++}});if(c){v2[i]=s/c;k2[i]=1}else more=true}let same=true;for(let i=0;i<n&&same;i++)same=k[i]===k2[i];v=v2;k=k2;if(same)break}
    for(let it=0;it<60;it++){const v2=v.slice();for(let i=0;i<n;i++)if(isi[i]){let s=0,c=0;jiran(i,j=>{s+=v[j];c++});v2[i]=s/c}v=v2}
    a.set(v)}}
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
  for(let c=0;c<3;c++)bg[c]=pass(bg[c],2,mx);if(f==='warna')kertasSahaja(bg,gw,gh);
  for(let c=0;c<3;c++)bg[c]=pass(pass(bg[c],2,av),1,av);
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
