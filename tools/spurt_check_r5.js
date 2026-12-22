'use strict';
// 独立検算。答えファイルは読まない。図の座標は用紙から転記したもの。
const eps=1e-7, near=(a,b)=>Math.abs(a-b)<eps*Math.max(1,Math.abs(a),Math.abs(b));
const gcd=(a,b)=>b?gcd(b,a%b):a;
function compare(w,a,p='',e=[]){
 if(Array.isArray(w)){if(!Array.isArray(a)||a.length!==w.length){e.push(p+' 個数・形が違う: '+JSON.stringify(w));return e;}w.forEach((v,i)=>compare(v,a[i],p+'['+i+']',e));}
 else if(typeof w==='number'){
 let v=a;if(typeof a==='string') {const m=a.match(/^(?:(-?\d+) )?(\d+)\/(\d+)$/);if(m){const n=+m[2],d=+m[3];if(d<=1||gcd(n,d)!==1||(m[1]!==undefined&&n>=d))e.push(p+' 分数が既約でない');v=(+(m[1]||0))+n/d;}else v=Number(a);}
 if(!Number.isFinite(v)||!near(w,v))e.push(p+' 期待値 '+w+' / 答え '+a);
 }else if(w!==a)e.push(p+' 期待値 '+w);return e;
}
const positive=(g,keys)=>keys.forEach(k=>{if(!(Number.isFinite(g[k])&&g[k]>0))throw Error(k+' は正数である必要がある');});
function tidy(x){return Array.isArray(x)?x.map(tidy):typeof x==='number'?Math.round(x*1e10)/1e10:x;}
function entry(g0,solve){return {book:tidy(solve(g0)),verify(g,ans){try{return compare(solve(g),ans);}catch(x){return ['条件不成立: '+x.message];}}};}
function walks(n){const out=[];for(let s=1;s<=n/2;s++){let v=0,seen=new Set();while(!seen.has(v)){seen.add(v);v=(v+s)%n;}if(seen.size===n&&v===0)out.push(s);}return out;}
function a51(g){positive(g,['N','M']);if(!Number.isInteger(g.N)||!Number.isInteger(g.M)||g.N<3||g.M<3)throw Error('頂点数・上限');let ns=[];for(let n=3;n<=g.M;n++)if(walks(n).length===3)ns.push(n);return ['図',walks(g.N).length,ns];}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function area(p){let s=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];s+=a[0]*b[1]-a[1]*b[0];});return Math.abs(s)/2;}
function clip(p,A,B,C){let o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],fa=A*a[0]+B*a[1]-C,fb=A*b[0]+B*b[1]-C;if(fa<=eps)o.push(a);if((fa< -eps&&fb>eps)||(fa>eps&&fb< -eps)){let t=fa/(fa-fb);o.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}return o;}
function triangles(poly){let p=poly.slice(),out=[];let signed=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];signed+=a[0]*b[1]-a[1]*b[0];});if(signed<0)p.reverse();while(p.length>3){let found=false;for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];if(cross(a,b,c)<=eps)continue;if(p.some(v=>v!==a&&v!==b&&v!==c&&cross(a,b,v)>=-eps&&cross(b,c,v)>=-eps&&cross(c,a,v)>=-eps))continue;out.push([a,b,c]);p.splice(i,1);found=true;break;}if(!found)throw Error('頂点順が不正');}out.push(p);return out;}
function territories(p){let ts=triangles(p);const ans=p.map(a=>ts.reduce((sum,t)=>{let q=t;for(const b of p)if(b!==a)q=clip(q,2*(b[0]-a[0]),2*(b[1]-a[1]),b[0]**2+b[1]**2-a[0]**2-a[1]**2);return sum+area(q);},0));if(!near(ans.reduce((a,b)=>a+b,0),area(p)))throw Error('領域が全体を分割しない');return ans;}
function nearest(p,x){const ds=p.map(v=>(v[0]-x[0])**2+(v[1]-x[1])**2),m=Math.min(...ds),ids=ds.map((v,i)=>near(v,m)?i:-1).filter(i=>i>=0);if(ids.length!==1)throw Error('置いた地点から最寄りの頂点が一意でない');return ids[0];}
function a52(g){positive(g,['S','d','V']);const tri=[[0,Math.sqrt(3)],[ -1,0],[1,0]], l=[[0,0],[0,1],[1,1],[1,2],[2,2],[2,0]];const star=[[0,0],[-1,-1],[-2,0],[-1,1],[-1,3],[0,2],[1,3],[1,1],[2,0],[1,-1]].map(([x,y])=>[x*Math.sqrt(3),y]);const nest1=nearest(tri,[-.45,.47]),nest2=nearest(l,[1.25,.6]);return [['EFG'[nest1],territories(tri)[nest1]*g.S/area(tri)],territories(l)[nest2]*g.d*g.d,territories(star).map(v=>v*g.V/area(star))];}
function b51(g){positive(g,['A','B']);if(g.A<=g.B)throw Error('大小の順');const sum=g.A+g.B, sq=g.A*g.A+g.B*g.B;
// 与えられた和と面積から、候補を連続区間で二分探索する（大小を入れ替えた解は除く）。
let lo=sum/2,hi=sum;for(let i=0;i<70;i++){let a=(lo+hi)/2;if(a*a+(sum-a)**2<sq)lo=a;else hi=a;}let a=(lo+hi)/2,b=sum-a;
// 大対角線 y=x、小対角線 y=-x+a+b の交点。長方形どうしの交差を実測。
let P=[sum/2,sum/2],rs=[[0,0,a,a],[a,0,a+b,b]],rot=rs.map(([x,y,X,Y])=>[2*P[0]-X,2*P[1]-Y,2*P[0]-x,2*P[1]-y]);let ar=0;for(const r of rs)for(const s of rot)ar+=Math.max(0,Math.min(r[2],s[2])-Math.max(r[0],s[0]))*Math.max(0,Math.min(r[3],s[3])-Math.max(r[1],s[1]));return ['図',ar,[a,b]];}
function expressions(l,r){if(l===r)return [''+l];let o=[];for(let k=l;k<r;k++)for(const a of expressions(l,k))for(const b of expressions(k+1,r))o.push('('+a+'+'+b+')');return o;}
function b52(){let five=expressions(1,5),six=expressions(1,6).map(x=>x.slice(1,-1)),seven=expressions(1,7).map(x=>x.slice(1,-1));return [new Set(five).size,six.filter(s=>s.startsWith('1+')).length,seven.filter(s=>{let depth=0;for(let i=0;i<s.length;i++){if(s[i]==='(')depth++;if(s[i]===')')depth--;if(s[i]==='+'&&depth===0)return s.slice(0,i).replace(/\D/g,'')==='123';}return false;}).length,six.length];}
function c51(g){positive(g,['D','t','h','r']);let {D,t,h,r}=g;
// 二度の出会いの間、Pの上った距離とQの流れた距離は等しい。したがって上りの対地速=u=流速f。
// fの候補でPの全行程を再現し、最後のC通過時刻を二分探索する。
// event(f)=3D/(2f)+r-t/2 は正のfで厳密に減少するので解は高々一つ。
function event(f){const up=D/f,down=2*f;return up+r+(D-f*t)/down;}
let lo=1e-12,hi=D/t;for(let i=0;i<90;i++){const f=(lo+hi)/2;if(event(f)>t+2*h)lo=f;else hi=f;}const f=(lo+hi)/2,u=f,C=u*t,meet=t+h,end=t+2*h,PB=D/u;
const driftStart=end-(D-C)/f,QB=driftStart-r,q=(D-C)/(QB-t),Qstart=t-C/q;
if(!(0<C&&C<D&&t<QB&&QB<driftStart&&driftStart<meet&&meet<PB&&PB+r<end&&Qstart>0&&Qstart<t&&q>u))throw Error('出発・休憩・追い越しの時刻順が成立しない');
if(!near(D-f*(meet-driftStart),u*meet)||!near(event(f),end))throw Error('出会い位置が不一致');
const total=PB+r+D/(2*f);return [[(u+f)/f,(q+f)/f],f*60,[Math.floor((total+eps)/60),total-60*Math.floor((total+eps)/60)]];}
// 六角形中心。x単位は半横幅、y単位は縦の中心間隔。
function patterns(points){const p=points.map(([x,y])=>[x,y*Math.sqrt(3)]),cx=p.reduce((s,v)=>s+v[0],0)/p.length,cy=p.reduce((s,v)=>s+v[1],0)/p.length;let perms=[];for(let k=0;k<6;k++){const a=k*Math.PI/3,c=Math.cos(a),s=Math.sin(a);let perm=p.map(([x,y])=>p.findIndex(v=>near(v[0],cx+c*(x-cx)-s*(y-cy))&&near(v[1],cy+s*(x-cx)+c*(y-cy))));if(perm.every(i=>i>=0)&&new Set(perm).size===p.length)perms.push(perm);}let reps=new Set();for(let m=0;m<2**p.length;m++){let variants=perms.map(perm=>perm.reduce((v,j,i)=>v|(((m>>i)&1)<<j),0));reps.add(Math.min(...variants));}return reps.size;}
function c52(){return [patterns([[0,0],[-1,1],[0,2]]),patterns([[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2]]),patterns([[0,0],[-1,1],[1,1],[3,1],[0,2],[2,2],[4,2],[-1,3],[1,3]])];}
module.exports={a51:entry({N:28,M:15},a51),a52:entry({S:120,d:6,V:720},a52),b51:entry({A:10,B:6.5},b51),b52:entry({},b52),c51:entry({D:3,t:20,h:32.5,r:5},c51),c52:entry({},c52)};

// 解答冊子の答え（書き写し）
Object.entries({a51:['図',6,[7,9,14]],a52:[['F',40],45,[120,60,30,120,30,120,30,120,30,60]],b51:['図',12.25,[10,6.5]],b52:[14,14,10,42],c51:[[2,3],3,[1,35]],c52:[8,24,176]}).forEach(([k,b])=>{module.exports[k].book=b;});
