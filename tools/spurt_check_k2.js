'use strict';
// 冊子の答えは末尾に書き写す。生成側の答えの公式を使わず、座標と多角形から測る。
const eps=1e-7, near=(a,b)=>Math.abs(a-b)<eps;
const minus=(a,b)=>a.map((x,i)=>x-b[i]);
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function meet(a,b,c,d){const line=(p,q)=>cross3([...p,1],[...q,1]);const v=cross3(line(a,b),line(c,d));if(Math.abs(v[2])<eps)throw Error('交点が一意でない');return [v[0]/v[2],v[1]/v[2]];}
function signedArea(p){const [a,...v]=p;let s=0;for(let i=1;i<v.length;i++){const x=minus(v[i-1],a),y=minus(v[i],a);s+=(x[0]*y[1]-x[1]*y[0])/2;}return s;}
const area=p=>Math.abs(signedArea(p));
function along(p,a,b){const d=minus(b,a),v=minus(p,a),t=(v[0]*d[0]+v[1]*d[1])/(d[0]*d[0]+d[1]*d[1]);if(!(t>eps&&t<1-eps)||Math.abs(d[0]*v[1]-d[1]*v[0])>eps)throw Error('指定の点が辺の内側にない');return t;}
function checkSquare(v){const e=v.map((p,i)=>minus(v[(i+1)%4],p)),len=x=>x[0]**2+x[1]**2;for(let i=0;i<4;i++)if(!near(len(e[0]),len(e[i]))||!near(e[i][0]*e[(i+1)%4][0]+e[i][1]*e[(i+1)%4][1],0))throw Error('正方形が成立しない');}
function compare(expected,actual,path='答え',out=[]){if(Array.isArray(expected)){if(!Array.isArray(actual)||expected.length!==actual.length)return out.concat(path+'の個数不一致');expected.forEach((v,i)=>compare(v,actual[i],path+'['+i+']',out));}else if(typeof actual!=='number'||!Number.isFinite(actual)||!near(expected,actual))out.push(`${path}: 座標の再現値${expected} / 答え${actual}`);return out;}
function solveW({r,M,Z}){
 if(![r,M,Z].every(v=>Number.isFinite(v)&&v>0)||Z/M<.085||Z/M>.093)throw Error('長さ・面積条件が範囲外');
 const twelve=Array.from({length:12},(_,i)=>[r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6)]);
 // アフィン座標で外の平行四辺形を単位正方形に直す。
 function points(f){const A=[0,0],B=[0,1],C=[1,1],D=[1,0],E=[2/5,0],F=[1,f];return {A,B,C,D,E,F,P:meet(B,E,A,F),Q:meet(B,E,A,C),R:meet(A,C,B,F),S:meet(C,E,B,F),T:meet(C,E,A,F)};}
 const central=f=>{const p=points(f);return area([p.P,p.Q,p.R,p.S,p.T]);};
 // ニュートン法。目標の五角形ができるFを、図からの面積測定で探す。
 let f=.6;for(let i=0;i<25;i++){const d=(central(f+1e-5)-central(f-1e-5))/2e-5;f-=(central(f)-Z/M)/d;}
 if(!(f>.4&&f<.72)||!near(central(f)*M,Z))throw Error('中央の五角形の面積条件が成立しない');
 const p=points(f);along(p.E,p.A,p.D);along(p.F,p.D,p.C);
 for(const [a,b,keys] of [['A','C','QR'],['B','E','QP'],['A','F','PT'],['B','F','RS'],['E','C','TS']]){
  const ts=keys.split('').map(k=>along(p[k],p[a],p[b]));if(!(ts[0]<ts[1]))throw Error('交点の並びが原図と違う');
 }
 const shaded='AQBRCSFTEP'.split('').map(k=>p[k]);
 if(area(shaded)<=central(f))throw Error('十角形が成立しない');
 return [area(twelve),area(shaded)*M];
}
function solveA({p,q,s,h}){
 if(![p,q,s,h].every(v=>Number.isFinite(v)&&v>0)||!(h<s)||!near(p*s,q*h))throw Error('(1)と(2)の比がつながらない');
 let a=p,b=q;while(b)[a,b]=[b,a%b];if(a!==1)throw Error('辺の比が未約分');
 const W=p+q,outer=[[0,0],[W,0],[W,W],[0,W]],small=[[0,0],[p,0],[p,p],[0,p]],medium=[[p,0],[W,p],[q,W],[0,q]];
 [outer,small,medium].forEach(checkSquare);
 const A=[0,0],D=[s,0],C=[s,h];
 // CからCAを45度回転した半直線と、元の正方形の左辺との交点がE。
 const direction=[-(s+h),s-h],E=meet(C,C.map((x,i)=>x+direction[i]),[0,0],[0,s]);
 const u=minus(C,A),v=minus(E,A),t=(u[0]*v[0]+u[1]*v[1])/(u[0]**2+u[1]**2),G=A.map((x,i)=>x+t*u[i]);
 along(C,D,[s,s]);along(E,[0,0],[0,s]);along(G,A,C);
 const EG=minus(E,G),AC=minus(C,A);if(!near(EG[0]*AC[0]+EG[1]*AC[1],0))throw Error('垂線の足が不正');
 const cg=minus(G,C),ce=minus(E,C),dot=cg[0]*ce[0]+cg[1]*ce[1];if(!near(dot/Math.hypot(...cg)/Math.hypot(...ce),Math.SQRT1_2))throw Error('45度でない');
 // 冊子の補助図を復元し、元の正方形、大小中の正方形、相似の順序も確かめる。
 const F=[h,0],FC=[s+h,h],B=[0,s],EE=[h,E[1]],GG=[h+G[0],G[1]];
 checkSquare([F,[s+h,0],[s+h,s],[h,s]]);checkSquare([F,FC,[s,s+h],B]);
 const FG=along(GG,F,FC),BE=along(EE,B,FC);if(!near(FG,BE)||!near(FG/(1-FG),p/q))throw Error('冊子のFG：GC＝BE：ECと不一致');
 const big=area([FC,F,B]),little=area([FC,GG,EE]);if(!(big>little&&little>0))throw Error('相似な三角形の内外が逆');
 return [[area(medium),area(small)],area([C,G,E])];
}
module.exports={
 k2w0:{book:[108,41],verify(g,a){try{return compare(solveW(g),a);}catch(e){return [e.message];}}},
 k2a1:{book:[[5,1],22.5],verify(g,a){try{return compare(solveA(g),a);}catch(e){return [e.message];}}},
};

function number(x){if(typeof x==='number')return x;const m=/^(?:(\d+) )?(\d+)\/(\d+)$/.exec(x);if(!m)throw Error('分数表記不正');return +(m[1]||0)+m[2]/m[3];}
function result(w,a){if(!Array.isArray(a)||w.length!==a.length)return ['答えの個数不一致'];const out=[];w.forEach((v,i)=>{if(typeof v==='string'&&!v.includes('/')){if(v!==a[i])out.push('選択肢の不一致');}else if(Math.abs(number(v)-number(a[i]))>1e-6)out.push(`(${i+1}) 座標で${v} / 答え${a[i]}`);});return out;}
function bv(){const P=[0,0],Q=[-1,Math.sqrt(3)],R=[1,Math.sqrt(3)],U=meet(P,[Math.sin(Math.PI/12),Math.cos(Math.PI/12)],Q,[Q[0]+Math.cos(Math.PI/12),Q[1]-Math.sin(Math.PI/12)]),T=[-U[0],U[1]],S=meet(Q,[0,Math.sqrt(3)-1],R,[0,Math.sqrt(3)-1]);return {P,Q,R,U,T,S};}
function bsolve({M}){const {P,Q,R,U,T,S}=bv(),norm=v=>Math.hypot(...v),angle=(a,b)=>Math.acos((a[0]*b[0]+a[1]*b[1])/norm(a)/norm(b)),pu=minus(U,P),tu=angle(minus(T,P),pu),theta=angle(minus(Q,U),minus(P,U));
 const radius2=norm(pu)**2,scale=M/4,sector=radius2*tu/2*3.14/Math.PI;
 const segment=(o,a,b)=>{const u=minus(a,o),v=minus(b,o),t=angle(u,v);return norm(u)**2/2*(t*3.14/Math.PI-Math.sin(t));};
 const common=area([S,T,U])+segment(P,T,U)+segment(Q,S,U)+segment(R,T,S);
 return [area([[0,0],[1,1],[2,0],[1,-1]])*scale,theta*180/Math.PI,sector*scale,(area([P,Q,R])-common)*scale];}
function hx({a,b}){const v=Array.from({length:6},(_,i)=>[Math.cos((4-i)*Math.PI/3),Math.sin((4-i)*Math.PI/3)]); // 別の向きでも面積比は不変。
 const [A,B,C,D,E,F]=v,part=(x,y)=>x.map((z,i)=>(b*z+a*y[i])/(a+b)),G=part(B,A),H=part(C,B),I=part(D,C),J=part(F,E),K=part(A,F),P=meet(G,I,H,K),Q=meet(G,J,H,K);
 for(const [p,x,y] of [[G,B,A],[H,C,B],[I,D,C],[J,F,E],[K,A,F]])along(p,x,y);along(P,G,I);along(Q,G,J);along(P,H,K);along(Q,H,K);
 const total=area(v);return [area([A,G,J,F])/total,area([G,P,Q])/total];}
function rolling(points,r){const N=points.length,sgn=Math.sign(signedArea(points)),edges=points.map((p,i)=>{const d=minus(points[(i+1)%N],p),len=Math.hypot(...d);return {u:d.map(x=>x/len),len};});let length=edges.reduce((s,e)=>s+e.len,0);
 for(let i=0;i<N;i++){const prev=edges[(i+N-1)%N].u,next=edges[i].u,cross=prev[0]*next[1]-prev[1]*next[0];if(cross*sgn>=-1e-8)continue;const O=points[i],off=u=>[O[0]+sgn*r*u[1],O[1]-sgn*r*u[0]],A=off(prev),B=off(next),X=meet(A,A.map((x,j)=>x+prev[j]),B,B.map((x,j)=>x+next[j]));length-=Math.hypot(...minus(X,A))+Math.hypot(...minus(X,B));}
 return length;}
function csolve({s,d}){const v=Array.from({length:6},(_,i)=>[s*Math.cos(i*Math.PI/3),s*Math.sin(i*Math.PI/3)]),shape1=[...v.slice(1),[0,0]],shape2=[...v.slice(1),v[0],[0,0]],cut=rolling(v,1)-rolling(shape1,1),r=d/cut;if(!(r>0))throw Error('円の半径不正');return [rolling(shape2,r)];}
function tsolve({s,order}){
 // 円の面積を極座標の小扇形として積算し、図1・図2をそれぞれ作る。
 const disk=r=>{let a=0;for(let i=0;i<1000;i++)a+=r*r*(2*3.14/1000)/2;return a;};
 // 図3の三日月は、縦切りで円の内外を数値積分して選択肢と比較。
 const N=40000;let crescent=0;for(let i=0;i<N;i++){const x=(i+.5)/N/2,lowerBig=.5-Math.sqrt(Math.max(0,.25-(x-.5)**2)),cornerCut=x<.25?.25-Math.sqrt(Math.max(0,1/16-(x-.25)**2)):0;crescent+=(lowerBig-cornerCut)/N/2;}
 const corner=.0625-Math.PI/64,options=[corner,4*corner,3*corner],rotated=options.map((_,i)=>options[(i+order)%3]),j=rotated.map(x=>Math.abs(x-crescent)).indexOf(Math.min(...rotated.map(x=>Math.abs(x-crescent))));if(Math.abs(rotated[j]-crescent)>1e-5)throw Error('円の内外から選択肢が確定しない');
 return [s*s-disk(s/2),s*s-4*disk(s/4),'アイウ'[j]];}
for(const [key,solve,book] of [['k2b2',bsolve,[324,90,84.78,231.66]],['k2c3',csolve,[65.5]],['k2t1',hx,['11/54','7/162']],['k2t2',tsolve,[3.44,3.44,'ウ']]])module.exports[key]={book,verify(g,a){try{return result(solve(g),a);}catch(e){return [e.message];}}};
