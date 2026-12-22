'use strict';
// 答え.json は参照しない。図からの座標測定と、数表の逐次生成。
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function fmt(x){for(let d=1;d<=100000;d++){const n=Math.round(x*d);if(Math.abs(n/d-x)<1e-9){const k=gcd(n,d),p=n/k,q=d/k;if(q===1)return p;return p>=q?`${Math.floor(p/q)} ${p%q}/${q}`:`${p}/${q}`;}}throw Error('分数化不能');}
function compare(w,a,path='答え',out=[]){
 if(Array.isArray(w)){if(!Array.isArray(a)||a.length!==w.length){out.push(path+'の個数不一致');return out;}w.forEach((v,i)=>compare(v,a[i],path+'['+i+']',out));return out;}
 let v=a;if(typeof a==='string'){const m=a.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);if(!m){out.push(path+'の分数表記が不正');return out;}const whole=Number(m[1]||0),n=Number(m[2]),d=Number(m[3]);if(!d||gcd(n,d)!==1||n>=d||n===0)out.push(path+'が約分済みの真分数・帯分数でない');v=whole+n/d;}
 let target=w;if(typeof w==='string'){const m=w.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);target=Number(m[1]||0)+Number(m[2])/Number(m[3]);}
 if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v-target)>1e-8)out.push(path+': 独立計算 '+w+' / 元 '+JSON.stringify(a));return out;
}
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>a.map((x,i)=>x-b[i]);
function area(p){return Math.abs(p.reduce((s,v,i)=>s+cross(v,p[(i+1)%p.length]),0))/2;}
function intersect(a,b,c,d){const u=sub(b,a),v=sub(d,c),den=cross(u,v);if(Math.abs(den)<1e-12)throw Error('交点が一意でない');const t=cross(sub(c,a),v)/den,r=cross(sub(c,a),u)/den;if(t<0||t>1||r<0||r>1)throw Error('交点が線分外');return a.map((x,i)=>x+t*u[i]);}
function clip(p,a,b){const side=v=>cross(sub(b,a),sub(v,a));let q=[];for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],su=side(u),sv=side(v);if(su>=-1e-10)q.push(u);if((su>0&&sv<0)||(su<0&&sv>0)){const t=su/(su-sv);q.push(u.map((x,j)=>x+t*(v[j]-x)));}}return q;}
function b12(g){const s=g.S;if(!Number.isFinite(s)||s<=0)throw Error('辺長が正でない');const A=[0,0],B=[s,0],C=[s,s],D=[0,s],K=[s/2,0],L=[s,s/2],M=[s/2,s],N=[0,s/2];const P=intersect(B,M,C,K),Q=intersect(A,L,C,K);if(!(P[1]>Q[1]&&Q[1]>0&&P[1]<s))throw Error('図のP,Qの順が不整合');let poly=[A,B,C,D];for(const [a,b] of [[A,L],[L,D],[D,K],[K,C],[C,N],[N,B],[B,M],[M,A]])poly=clip(poly,a,b);if(poly.length!==8||area(poly)<=0)throw Error('斜線八角形が成立しない');return [area([P,K,B]),area([Q,A,K]),area(poly)].map(fmt);}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),c3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function a12(g){if(!Number.isFinite(g.h)||g.h<=0)throw Error('hが正でない');
 // 一辺2の立方体の辺の中点。中心面 x+y+z=3 の手前側を残す。
 const p=[];for(let axis=0;axis<3;axis++)for(const u of [0,2])for(const v of [0,2]){let a=[0,0,0];a[axis]=1;a[(axis+1)%3]=u;a[(axis+2)%3]=v;if(a.reduce((s,x)=>s+x,0)<=3)p.push(a);}
 const center=p[0].map((_,i)=>p.reduce((s,v)=>s+v[i],0)/p.length),faces=new Map();
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)for(let k=j+1;k<p.length;k++){let n=c3(sub(p[j],p[i]),sub(p[k],p[i]));if(dot(n,n)<1e-10)continue;const ds=p.map(v=>dot(n,sub(v,p[i])));if(ds.some(x=>x>1e-9)&&ds.some(x=>x< -1e-9))continue;const ids=ds.map((x,l)=>Math.abs(x)<1e-9?l:-1).filter(x=>x>=0);faces.set(ids.join(','),ids);}
 let vol=0,counts={};for(const ids of faces.values()){counts[ids.length]=(counts[ids.length]||0)+1;const cen=[0,1,2].map(i=>ids.reduce((s,j)=>s+p[j][i],0)/ids.length),u=sub(p[ids[0]],cen),n=ids.map(j=>c3(sub(p[j],cen),u)).find(n=>dot(n,n)>1e-10),v=c3(n,u);ids.sort((i,j)=>Math.atan2(dot(sub(p[i],cen),v),dot(sub(p[i],cen),u))-Math.atan2(dot(sub(p[j],cen),v),dot(sub(p[j],cen),u)));for(let i=1;i<ids.length-1;i++)vol+=Math.abs(dot(sub(p[ids[0]],center),c3(sub(p[ids[i]],center),sub(p[ids[i+1]],center))))/6;}
 // 各面の辺長がすべて√2、四角形の隣辺が直交することも確認。
 for(const ids of faces.values()){for(let i=0;i<ids.length;i++){const edge=sub(p[ids[(i+1)%ids.length]],p[ids[i]]);if(Math.abs(dot(edge,edge)-2)>1e-8)throw Error('正多角形の辺長が不整合');if(ids.length===4){const next=sub(p[ids[(i+2)%4]],p[ids[(i+1)%4]]);if(Math.abs(dot(edge,next))>1e-8)throw Error('正方形でない');}}}
 if(counts[3]!==4||counts[4]!==3||counts[6]!==1)throw Error('展開図の面数と不一致');return [fmt(vol*g.h**3)];}
function rows(n){let a=Array.from({length:n},(_,i)=>BigInt(i+1)),r=[a];while(a.length>1){a=a.slice(0,-1).map((x,i)=>x+r[r.length-1][i+1]);r.push(a);}return r;}
function c11(g){if(![g.N,g.d,g.e].every(x=>Number.isSafeInteger(x)&&x>0)||g.N<5||g.N>1000)throw Error('整数条件または行数が不適切');const small=rows(10),large=rows(g.N),count=(r,d)=>r.flat().filter(x=>x%BigInt(d)===0n).length;return [[small[2][2],small[4][1],small[3][4],small[7][2],small[9][0]].map(Number),count(small,2),count(small,g.d),count(large,g.N+1),count(large,g.e)];}
function c12(g){if(!Number.isFinite(g.S)||g.S<=0)throw Error('六角形面積が正でない');
 // x方向の単位=正六角形の半幅、y方向の単位=半辺長。共通の面積尺度は相殺。
 const hex=[[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1]],A=[1,4],B=[-2,-1],C=[-1,-4],D=[1,-4],P=[0,4],Q=[-3,-1],R=[2,-4];
 const centers4=[[0,3],[-1,0],[1,0],[0,-3]],centers7=[[0,0],[-2,0],[2,0],[-1,3],[1,3],[-1,-3],[1,-3]];
 for(const [pts,centers] of [[[A,B,C,D],centers4],[[P,Q,R],centers7]])for(const p of pts)if(!centers.some(c=>hex.some(v=>v.every((x,i)=>x+c[i]===p[i]))))throw Error('指定点が六角形の頂点でない');
 return [[A,C,D],[A,B,D],[P,Q,R]].map(t=>fmt(area(t)*g.S/area(hex)));}
const solvers={a12,b12,c11,c12},original={a12:{h:2},b12:{S:8},c11:{d:13,N:100,e:91},c12:{S:6}};
module.exports=Object.fromEntries(Object.entries(solvers).map(([name,solve])=>[name,{book:solve(original[name]),verify(g,ans){try{return compare(solve(g),ans);}catch(e){return ['問題条件: '+e.message];}}}]));

// 解答冊子の答え（書き写し）
Object.entries({a12:['26 2/3'],b12:[8,'5 1/3','10 2/3'],c11:[[16,64,52,832,2816],41,4,50,55],c12:[8,12,17]}).forEach(([k,b])=>{module.exports[k].book=b;});
