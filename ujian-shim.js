/* Dimuat SEBELUM app. Asingkan simpanan daripada imbasan sebenar dan pasang alat ukur. */
window.UJ={msgs:[],files:[],errs:[],urls:new Map,workers:0,ended:0,canv:[],peak:0,failStore:false};
{
const U=window.UJ;
// 1. Pangkalan data dan tetapan lain daripada app sebenar
const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n,v){return v===undefined?open.call(this,n+'-ujian'):open.call(this,n+'-ujian',v)};
for(const k of['getItem','setItem','removeItem']){const f=Storage.prototype[k];Storage.prototype[k]=function(a,...r){return f.call(this,String(a).startsWith('imbas.')?'ujian-'+a:a,...r)}}
// 2. Fail yang "dimuat turun" ditangkap, tidak masuk ke folder Downloads
const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download)U.files.push({name:this.download,blob:U.urls.get(this.href)});else click.call(this)};
try{Object.defineProperty(window,'claude',{value:undefined,configurable:true})}catch{}
try{Object.defineProperty(navigator,'canShare',{value:undefined,configurable:true})}catch{}
// 3. Alat ukur kebocoran
const mk=URL.createObjectURL,rv=URL.revokeObjectURL;URL.createObjectURL=b=>{const u=mk.call(URL,b);U.urls.set(u,b);return u};URL.revokeObjectURL=u=>{U.urls.delete(u);rv.call(URL,u)};
const W=window.Worker;if(W)window.Worker=class extends W{constructor(...a){super(...a);U.workers++}terminate(){U.ended++;super.terminate()}};
const ce=Document.prototype.createElement;Document.prototype.createElement=function(t,...r){const e=ce.call(this,t,...r);if(t==='canvas')U.canv.push(new WeakRef(e));return e};
U.canvasMB=()=>{let s=0;U.canv=U.canv.filter(r=>{const c=r.deref();if(c)s+=c.width*c.height*4;return c});return s/1048576};
addEventListener('error',e=>U.errs.push(String(e.message)));addEventListener('unhandledrejection',e=>U.errs.push(String(e.reason?.message||e.reason)));
const ce2=console.error;console.error=(...a)=>{U.errs.push(a.map(x=>x?.message||String(x)).join(' '));ce2.apply(console,a)};
// 4. Storan penuh tiruan: transaksi digugurkan semasa commit, seperti had storan sebenar
const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){const q=put.apply(this,a);if(U.failStore){const t=this.transaction;q.addEventListener('success',()=>{queueMicrotask(()=>{try{t.abort()}catch{}})})}return q};
}
