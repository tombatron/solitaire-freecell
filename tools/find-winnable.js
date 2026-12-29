// Finds solitaire deals that can be won with draw three, and replays each win through the rules in index.html.
// Usage: node tools/find-winnable.js FROM TO MAX_POSITIONS OUT.json   (the page uses 1 8000 3000)
// WINBITS in index.html is the resulting list as a base64 bitmap: bit n is deal n, lowest bit first in each byte.
const fs=require('fs'),cp=require('child_process'),os=require('os');
const [,,A,Z,CAP,OUT,child]=process.argv;
if(!child){const n=os.cpus().length;const kids=[];const t=Date.now();let rs=[];for(let i=0;i<n;i++)kids.push(new Promise(r=>{const k=cp.spawn(process.execPath,[__filename,A,Z,CAP,OUT,i+'/'+n]);let o='';k.stdout.on('data',d=>o+=d);k.stderr.pipe(process.stderr);k.on('close',()=>{rs.push(JSON.parse(o));r()})}));
 Promise.all(kids).then(()=>{const win=rs.flatMap(r=>r.win).sort((a,b)=>a-b),none=rs.reduce((t,r)=>t+r.none,0),bad=rs.flatMap(r=>r.bad);fs.writeFileSync(OUT,JSON.stringify(win));console.log({cpus:n,deals:Z-A+1,win:win.length,provenLost:none,bad:bad.length,secs:(Date.now()-t)/1000})})}
else{
const src=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8'),rules=src.slice(src.indexOf('/* ---------- rules'),src.indexOf('/* ---------- layout'));
const page=new Function('store',"const rk=c=>c>>2,su=c=>c&3,red=c=>su(c)==1||su(c)==2;"+rules+";return{fresh,clone,shift,can,pickable,dealTo,done}")({get:()=>null,set(){}});
const red=c=>((c&3)==1||(c&3)==2),fit=(c,o)=>red(c)!=red(o)&&(c>>2)+1==(o>>2);
function solve(s0,cap){
 const Q=[],seen=new Set();let lo=1e9,cnt=0;
 const key=n=>n.f.join()+'|'+n.w+'|'+n.t.map((a,i)=>n.d[i]+String.fromCharCode(...a.map(c=>c+48))).sort().join(' ');
 const score=n=>{let h=(52-n.f[0]-n.f[1]-n.f[2]-n.f[3])*2+n.k.length;for(let i=0;i<7;i++){h+=n.d[i]*5;const a=n.t[i];let m=99;for(let j=0;j<a.length;j++){const r=a[j]>>2;if(r>m)h++;else m=r}}return h};
 const push=n=>{const k=key(n);if(seen.has(k))return;seen.add(k);const h=score(n);(Q[h]??=[]).push(n);if(h<lo)lo=h};
 const mk=(n,mv)=>({t:[...n.t],d:[...n.d],f:[...n.f],k:n.k,w:n.w,up:n,mv});
 const flip=(m,i)=>{if(m.t[i].length&&m.d[i]>=m.t[i].length)m.d[i]=m.t[i].length-1};
 push({t:s0.p.slice(6),d:s0.p.slice(6).map(a=>a.length-1),f:[0,0,0,0],k:[...s0.p[0]].reverse(),w:0});
 while(true){while(lo<Q.length&&!Q[lo]?.length)lo++;if(lo>=Q.length)return 'none';if(++cnt>cap)return null;
  const n=Q[lo].pop();if(n.f.every(x=>x==13)){const p=[];for(let q=n;q.up;q=q.up)p.unshift(q.mv);return p}
  let safe=false;for(let i=0;i<7;i++){const a=n.t[i];if(!a.length)continue;const c=a[a.length-1],s=c&3,r=c>>2;if(n.f[s]!=r)continue;const o=red(c)?[0,3]:[1,2];if(r<2||(n.f[o[0]]>=r&&n.f[o[1]]>=r)){const m=mk(n,[0,6+i,1,2+s]);m.t[i]=a.slice(0,-1);m.f[s]++;flip(m,i);push(m);safe=true;break}}
  if(safe)continue;
  // stock: every waste length reachable by dealing
  const L=n.k.length;if(L){const S=new Set();let w=n.w,g=0;for(;g<40;g++){if(!S.has(w)){S.add(w);if(w){const c=n.k[w-1],s=c&3;const take=(to)=>{const m=mk(n,[g,1,1,to]);m.k=n.k.slice(0,w-1).concat(n.k.slice(w));m.w=w-1;return m};
     let e=false;for(let j=0;j<7;j++){const b=n.t[j];if(b.length?fit(c,b[b.length-1]):(c>>2)==12&&!e){if(!b.length)e=true;const m=take(6+j);m.t[j]=[...b,c];push(m)}}
     if(n.f[s]==c>>2){const m=take(2+s);m.f[s]++;push(m)}}}else if(w==0||g>25)break;
     w=w>=L?0:Math.min(L,w+3)}}
  for(let i=0;i<7;i++){const a=n.t[i];if(!a.length)continue;for(let q=a.length-1;q>=n.d[i];q--){const c=a[q];if(q<a.length-1&&!fit(a[q+1],c))break;let e=false;
    for(let j=0;j<7;j++){if(j==i)continue;const b=n.t[j];if(b.length?fit(c,b[b.length-1]):(c>>2)==12&&q>0&&!e){if(!b.length)e=true;const m=mk(n,[0,6+i,a.length-q,6+j]);m.t[i]=a.slice(0,q);m.t[j]=b.concat(a.slice(q));flip(m,i);push(m)}}}
   const c=a[a.length-1],s=c&3;if(n.f[s]==c>>2){const m=mk(n,[0,6+i,1,2+s]);m.t[i]=a.slice(0,-1);m.f[s]++;flip(m,i);push(m)}}
  // bring a card back down from an ace pile
  for(let s=0;s<4;s++)if(n.f[s]>2){const c=(n.f[s]-1)*4+s;for(let j=0;j<7;j++){const b=n.t[j];if(b.length&&fit(c,b[b.length-1])){const m=mk(n,[0,2+s,1,6+j]);m.f[s]--;m.t[j]=[...b,c];push(m)}}}
 }}
function replay(no,path,draw){const s=page.clone(page.fresh('sol',no).s);for(const[g,f,n,t]of path){
  if(draw==3)for(let i=0;i<g;i++)page.dealTo(s,3);
  if(!page.pickable(s,f,s.p[f].length-n)||!page.can(s,f,n,t))return false;page.shift(s,f,n,t)}return page.done(s)}
const[i,n]=child.split('/').map(Number),r={win:[],none:0,bad:[]};
for(let d=+A+i;d<=+Z;d+=n){const p=solve(page.fresh('sol',d).s,+CAP);if(p=='none')r.none++;else if(p){if(replay(d,p,3))r.win.push(d);else r.bad.push(d)}}
process.stdout.write(JSON.stringify(r))}
