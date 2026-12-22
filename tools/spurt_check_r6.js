'use strict';
// 問題文と用紙だけから作成。答え.json は読み込まない。
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const near=(a,b)=>Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b));
function compare(w,a,p='',out=[]){
 if(Array.isArray(w)){if(!Array.isArray(a)||a.length!==w.length){out.push(p+' 答えの個数・形が違う');return out;}w.forEach((v,i)=>compare(v,a[i],p+'['+(i+1)+']',out));}
 else if(typeof w==='number'){
 let n=a;if(typeof a==='string'){
 const m=a.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
 if(m){const z=+(m[1]||0),u=+m[2],d=+m[3];if(!d||gcd(u,d)!==1||u>=d||!u)out.push(p+' 分数が既約の真分数でない');n=z+u/d;}
 else n=Number(a);
 }if(!Number.isFinite(n)||!near(w,n))out.push(p+' 独立計算='+w+' 提示='+JSON.stringify(a));
 }else if(w!==a)out.push(p+' 独立計算='+w+' 提示='+JSON.stringify(a));return out;
}
function entry(base,solve){return {book:solve(base),verify(g,ans){try{const expected=solve(g),out=compare(expected,ans);if(solve===b62&&Array.isArray(ans)){for(let i=0;i<2;i++){let r=ans[i];if(!Array.isArray(r)||r.length!==2||!r.every(x=>Number.isSafeInteger(x)&&x>0)||gcd(r[0],r[1])!==1)out.push('['+(i+1)+'] 比が最簡整数比でない');}}return out;}catch(e){return ['条件不成立: '+e.message];}}};}
function positive(...v){if(v.some(x=>!Number.isFinite(x)||x<=0))throw Error('長さ・面積は正でなければならない');}
function ratio(x,y){positive(x,y);for(let d=1;d<=100000;d++){let n=Math.round(x/y*d);if(n>0&&near(n/d,x/y)){let k=gcd(n,d);return[n/k,d/k];}}throw Error('整数比を確定できない');}
function area(p){let s=0;for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-a[1]*b[0];}return Math.abs(s)/2;}
function a61(g){positive(g.S);let count=0,max=0;for(let x=0;x<=8;x++)for(let y=0;y<=5;y++){
 let ds=new Set(),bound=Math.min(x,8-x,y,5-y)**2;
 for(let u=0;u<=8;u++)for(let v=0;v<=5;v++){let d=(x-u)**2+(y-v)**2;if(d>0&&d<=bound)ds.add(d);}
 count+=ds.size;for(const d of ds)max=Math.max(max,d);
 }return [Math.round(max*g.S*314)/100,count];}
// 円弧を微小な弦に分けて座標の外積で測定。
// 3.14 指定による円弧面積の補正は円弧の総回転角にのみ施す。
function b61(g){positive(g.r);const r=g.r,d=2*r*Math.cos(75*Math.PI/180),B=[d,0];
 if(!(d>0&&d<2*r))throw Error('二円の交点が2つでない');
 const lens=[];for(let i=0;i<=3000;i++){let t=(-75+150*i/3000)*Math.PI/180;lens.push([r*Math.cos(t),r*Math.sin(t)]);}
 for(let i=0;i<=3000;i++){let t=(105+150*i/3000)*Math.PI/180;lens.push([B[0]+r*Math.cos(t),r*Math.sin(t)]);}
 const delta=150*Math.PI/180/3000;
 const measured=area(lens)+3000*r*r*(delta-Math.sin(delta)), arcCorrection=r*r*(3.14-Math.PI)*300/360;
 const overlap=measured+arcCorrection;
 return [Math.round((2*3.14*r*r-2*overlap)*1e8)/1e8];}
function b62(g){positive(g.e,g.f);if(g.f<=g.e)throw Error('Fが辺ABの内部に置けない（f>eが必要）');
 // ECをe、BEをf-eと仮置き。45度とEの直角印から高さEC、BF=BE。
 const t=g.f-g.e,h=g.e,w=t+h,G=[t*w/(w+h),t*h/(w+h)];
 if(!near(G[1],t-G[0])||!near(G[1]*w,G[0]*h))throw Error('GがBDとEFの交点でない');
 const k=Math.sqrt(g.e/area([[0,0],[t,0],G]));
 const A=[0,h*k],F=[0,t*k],D=[w*k,h*k],X=G.map(z=>z*k);
 if(!(t<h&&G[0]>0&&G[0]<t&&G[1]>0&&G[1]<t))throw Error('図の点の順 A,F,B / B,H,E,C が成立しない');
 if(!near(area([[0,0],X,F]),g.f))throw Error('座標再現でBGFの面積不一致');
 return [ratio(G[0],t-G[0]),ratio(t,h),Math.round(area([A,F,X,D])*1e9)/1e9];}
function c61(g){positive(g.h,g.c,g.s);const h=g.h,w=2*g.c+g.s/2,p=w-g.c;
 // y=hでP、y=3hでSとなる展開座標を折り戻すと2w-3p=p-s。
 if(!(0<p-g.s&&p<w&&2*p>w&&2*p<2*w))throw Error('図のS,Pの順が不成立');
 let x=0,y=0,dx=p,dy=h,ref=0,hits=[],stop;
 for(let i=0;i<100000;i++){
 const tx=dx>0?(w-x)/dx:-x/dx,ty=dy>0?(h-y)/dy:-y/dy,dt=Math.min(tx,ty);
 x+=dx*dt;y+=dy*dt;
 if(near(tx,ty)){stop=(near(y,0)?(near(x,0)?'A':'B'):(near(x,0)?'D':'C'));break;}
 hits.push([x,y]);ref++;
 if(tx<ty)dx=-dx;else dy=-dy;
 }if(!stop)throw Error('頂点到達を確認できない');
 if(hits.length<5||!near(hits[0][0],p)||!near(hits[1][0],w)||!near(hits[2][1],0)||!near(hits[3][0],p-g.s)||!near(hits[4][0],0))throw Error('P,Q,R,S,Tの順に反射しない');
 return [w,h-hits[1][1],[stop,ref]];
}
// 正六角形の中心を軸座標で表す。回転・反転・平行移動を正規化。
const dirs=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const key=p=>p.join(',');
function canon(s){let forms=[];for(let flip=0;flip<2;flip++)for(let rot=0;rot<6;rot++){
 let a=s.map(([x,y])=>{if(flip)[x,y]=[y,x];for(let i=0;i<rot;i++)[x,y]=[-y,x+y];return[x,y];});
 let mx=Math.min(...a.map(p=>p[0])),my=Math.min(...a.map(p=>p[1]));forms.push(a.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(key).join(';'));
 }return forms.sort()[0];}
let shapes=[[[0,0]]];for(let n=2;n<=4;n++){const next=new Map();for(const s of shapes)for(const p of s)for(const d of dirs){let q=[p[0]+d[0],p[1]+d[1]];if(s.some(a=>key(a)===key(q)))continue;let t=s.concat([q]);next.set(canon(t),t);}shapes=[...next.values()];}
// 存在する各個数には、中心の回りに3点ずつ増やす具体的な連結図形を作る。
// 中心は1枚の中心、または3枚が集まる頂点。固定されない六角形は必ず3枚組。
function achievable(N){const ok=new Uint8Array(N+1);for(const vertex of [false,true]){
 const set=new Set(vertex?['0,0','1,0','0,1']:['0,0']);let queue=[...set].map(s=>s.split(',').map(Number)),qi=0;
 if(set.size<=N)ok[set.size]=1;
 while(qi<queue.length&&set.size+3<=N){let p=queue[qi++];for(const d of dirs){let q=[p[0]+d[0],p[1]+d[1]],orb=[];for(let j=0;j<3;j++){orb.push(q);q=[(vertex?1:0)-q[0]-q[1],q[0]];}
 let fresh=orb.filter(a=>!set.has(key(a)));if(!fresh.length)continue;if(fresh.length!==3)throw Error('回転軌道が3枚でない');
 if(set.size+3>N)break;for(const a of fresh){set.add(key(a));queue.push(a);}ok[set.size]=1;
 }}
 }return ok;}
function c62(g){if(!Number.isSafeInteger(g.N)||g.N<10)throw Error('Nは10以上の整数が必要');if(shapes.length!==7)throw Error('4枚図形の列挙不整合');let ok=achievable(g.N),n=0;for(let i=1;i<=g.N;i++)n+=ok[i];return ['図',Array.from({length:7},(_,i)=>ok[i+4]?'○':'×'),n];}
// a62: 境界に接触する次の頂点まで実際に回し、通過した三角形の和集合を測る。
function sweep(){
 const inside=([x,y])=>{let cx=Math.max(0,Math.min(2,x));return (x-cx)**2+(y-1)**2<=1+1e-10;};
 const turn=(p,c,a)=>{let x=p[0]-c[0],y=p[1]-c[1];return[c[0]+x*Math.cos(a)+y*Math.sin(a),c[1]-x*Math.sin(a)+y*Math.cos(a)];};
 let tri=[[0,0],[1,0],[.5,Math.sqrt(3)/2]],pivot=1,total=0,polys=[],events=[];
 for(let step=0;step<30;step++){
 let c=tri[pivot],lo=0,hi=0;
 // 直後は内側へ入る。最初に外へ出る角度を二分探索。
 for(let j=1;j<=1441;j++){hi=j*Math.PI/720;if(tri.some((p,i)=>i!==pivot&&!inside(turn(p,c,hi))))break;lo=hi;}
 if(hi>=2*Math.PI)throw Error('回転接触が見つからない');
 for(let j=0;j<40;j++){let mid=(lo+hi)/2;if(tri.every((p,i)=>i===pivot||inside(turn(p,c,mid))))lo=mid;else hi=mid;}
 let angle=(lo+hi)/2;events.push(angle*180/Math.PI);
 let slices=Math.ceil(angle/(Math.PI/7200));for(let j=0;j<=slices;j++)polys.push(tri.map(p=>turn(p,c,angle*j/slices)));
 tri=tri.map(p=>turn(p,c,angle).map(z=>Math.round(z*1e9)/1e9));total+=angle;
 let candidates=tri.map((p,i)=>({p,i})).filter(({p,i})=>i!==pivot&& !inside(turn(p,c,1e-3)));
 // 接触頂点は、さらに同じ中心で回すと境界外になる頂点。
 if(candidates.length!==1)throw Error('回転の支点が一意でない '+JSON.stringify({step,tri,pivot,angle,candidates}));pivot=candidates[0].i;
 if(tri.some(p=>near(p[0],0)&&near(p[1],0))&&tri.some(p=>near(p[0],1)&&near(p[1],0)))break;
 }
 if(!near(total,14*Math.PI/3))throw Error('三角形が元の姿勢に戻らない '+JSON.stringify({total,events,tri}));
 // 各水平線で三角形との交わりを求め、区間を統合する（重複も除去）。
 const rows=2400;let sum=0;
 for(let row=0;row<rows;row++){let y=(row+.5)*2/rows,intervals=[];
 for(const p of polys){let xs=[];for(let i=0;i<3;i++){let a=p[i],b=p[(i+1)%3];if((a[1]<=y&&y<b[1])||(b[1]<=y&&y<a[1]))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));}if(xs.length===2)intervals.push(xs.sort((a,b)=>a-b));}
 intervals.sort((a,b)=>a[0]-b[0]);let l=0,r=-Infinity;for(const [a,b] of intervals){if(a>r){if(r>=l)sum+=r-l;l=a;r=b;}else r=Math.max(r,b);}if(r>=l)sum+=r-l;
 }
 const measured=sum*2/rows,sector=Math.PI/12,triangle=Math.sqrt(3)/4,solutions=[];
 for(let s=0;s<=40;s++)for(let t=0;t<=40;t++)if(Math.abs(s*sector+t*triangle-measured)<.0004)solutions.push([s,t]);
 if(solutions.length!==1)throw Error('通過面積の整数分解が一意でない: '+measured+' '+JSON.stringify(solutions));
 return {counts:solutions[0],measured,events};
}
const swept=sweep();
function a62(g){positive(g.r);return ['図',swept.counts.slice()];}
module.exports={a61:entry({S:2},a61),a62:entry({r:20},a62),b61:entry({r:6},b61),b62:entry({e:30,f:50},b62),c61:entry({h:36,c:22,s:4},c61),c62:entry({N:2027},c62)};
if(require.main===module)console.log(JSON.stringify({book:Object.fromEntries(Object.entries(module.exports).map(([k,v])=>[k,v.book])),sweep:swept,fourHexagons:shapes.map(canon)},null,2));

// 解答冊子の答え（書き写し）
Object.entries({a61:[25.12,48],a62:['図',[8,10]],b61:[73.68],b62:[[5,3],[2,3],250],c61:[46,33,['D',33]],c62:['図',['○','×','○','○','×','○','○'],1351]}).forEach(([k,b])=>{module.exports[k].book=b;});
