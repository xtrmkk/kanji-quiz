'use strict';
// 答え.json は読み込まない。図の読み取りと計算の根拠を各関数に記す。
const eps=1e-7, close=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<eps*Math.max(1,Math.abs(b));
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function num(a,errors,path){
 if(typeof a==='number') return a;
 if(typeof a!=='string'){errors.push(path+': 数でない');return NaN;}
 const m=a.match(/^(-?\d+)(?: (\d+))?\/(\d+)$/);
 if(m){const n=+(m[2]||m[1]),d=+m[3];if(d<=1||gcd(n,d)!==1||m[2]&&n>=d) errors.push(path+': 分数が既約でない');return m[2]?(+m[1]+Math.sign(+m[1]||1)*n/d):n/d;}
 return Number(a);
}
function compare(w,a,e,p='答'){
 if(Array.isArray(w)){if(!Array.isArray(a)||a.length!==w.length){e.push(p+': 答えの形が違う');return;}w.forEach((x,i)=>compare(x,a[i],e,p+'['+i+']'));}
 else if(w===''){if(a!=='')e.push(p+': 空欄であるべき');}
 else if(!close(num(a,e,p),w))e.push(p+': 独立計算='+w+'、提示='+JSON.stringify(a));
}
function entry(solve,g){return {book:solve(g,[]),verify(g,a){const e=[];try{const w=solve(g,e);compare(w,a,e);}catch(x){e.push('条件を満たす解なし: '+x.message);}return e;}};}
function positive(g,keys,e){for(const k of keys)if(!(Number.isFinite(g[k])&&g[k]>0))e.push(k+': 正の数でない');}
function bisect(f,lo,hi){for(let i=0;i<90;i++){const m=(lo+hi)/2;if(f(m)>0)hi=m;else lo=m;}return (lo+hi)/2;}
function a31(g,e){positive(g,['d'],e);
 // 1/1980分ごとに位置を進める。1周=118800単位、1刻みでA=15,B=10,T=-12。
 let a=0,b=0,t=0,hits=0,start,finish;
 for(let tick=1;tick<100000;tick++){a=(a+15)%118800;b=(b+10)%118800;t=(t-12+118800)%118800;
 if(a===t){hits++;if(hits===4)start=tick;}
 if(start!==undefined&&tick>start&&b===t){finish=tick;break;}}
 if(!(finish>start))e.push('出会いの時刻の順序が不正');
 return [g.d/((finish-start)/9900)];
}
function a32(g,e){positive(g,['h'],e);
 // O=(0,0),A=(-2h,0),左の足=(-h,0)。円との交点を座標で求め、90度回転。
 const r=2*g.h,x=-g.h,y=Math.sqrt(r*r-x*x),rx=y,ry=-x;
 if(!( -r<x&&x<0&&0<rx&&rx<r))e.push('図の点の順序が不正');
 // 弧を多数の短い弦で測る。入試での円周率3.14に換算する。
 function arc(t0,t1){let s=0,px=r*Math.cos(t0),py=r*Math.sin(t0);const n=4096;for(let i=1;i<=n;i++){const t=t0+(t1-t0)*i/n,nx=r*Math.cos(t),ny=r*Math.sin(t);s+=Math.hypot(nx-px,ny-py);px=nx;py=ny;}return s*3.14/Math.PI;}
 const length=arc(Math.atan2(y,x),Math.PI)+y+(x+r)+arc(0,Math.atan2(ry,rx))+ry+(r-rx);
 return [Math.round(length*1e6)/1e6];
}
function b31(g,e){positive(g,['b','e','o'],e);
 // 折ると B=F,E=C。Fを原点、Dをx軸上に置く。FC=FD=FE=b。
 // AF⊥FD と AC=AD から、Aは底面FCDの垂線上（退化しない立体）。
 // 面積は全て座標の外積で測る。い:え=3:2、あ=うなので面積差から高さを復元。
 const b=g.b,y=4*g.e/b,H=(g.o+5*g.e)/b;
 if(!(y>0&&y<b&&H>0)){e.push('底面または高さが成立しない');return [NaN];}
 // 原本の面積は小数第1位までに丸めた値なので（80.4cm² → 図からは80.395cm²）、0.1%までの差を許す
 const candidates=[];
 for(const x of [Math.sqrt(b*b-y*y),-Math.sqrt(b*b-y*y)]){
 const F=[0,0,0],D=[b,0,0],C=[x,y,0],A=[0,0,H];
 const area=(P,Q,R)=>{const u=Q.map((v,i)=>v-P[i]),v=R.map((v,i)=>v-P[i]);return Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2;};
 const aa=area(A,F,C),ii=area(A,C,D),uu=area(A,D,F),ee=area(D,F,C);
 // 図のとおり C,D,E は D で少し折れる（Dまわりの三つの面角の和は180度より少し大きい）
 const angle=(P,Q)=>{const u=P.map((v,i)=>v-D[i]),v=Q.map((v,i)=>v-D[i]);return Math.acos(u.reduce((s,z,i)=>s+z*v[i],0)/Math.hypot(...u)/Math.hypot(...v));};
 const straight=angle(C,A)+angle(A,F)+angle(F,C);
 if(Math.abs(ii/ee-1.5)<1e-3&&Math.abs(aa+ii-uu-ee-g.e)<g.e*1e-3&&Math.abs(aa+uu-ii-ee-g.o)<g.o*1e-3&&straight>Math.PI&&straight<Math.PI*1.2)candidates.push(ee*H/3);
 }
 if(candidates.length!==1)e.push('図・面積条件を同時に満たす立体が'+candidates.length+'個');
 return [2*g.e*H/3];
}
function b32(g,e){positive(g,['N1','N','C1','C'],e);if(!Number.isInteger(g.N1)||!Number.isInteger(g.N))e.push('枚数が整数でない');
 const price=n=>n*(n<=10?50:n<=30?40:30),one=new Set(),people=new Set(),max=new Set();
 for(let a=1;a<g.N1;a++){let b=g.N1-a;if(price(a)+price(b)===g.C1)one.add(Math.max(a,b));}
 for(let a=1;a<=g.N-2;a++)for(let b=a;b<=g.N-a-1;b++){let c=g.N-a-b;if(c<b)continue;if(price(a)+price(b)+price(c)===g.C){people.add([a,b,c].filter(x=>x>=31).length);max.add(c);}}
 if(one.size!==1)e.push('(1) 解が'+one.size+'通り');if(people.size!==1)e.push('(2)① 人数が一意でない/解なし');if(max.size>4)e.push('解答欄4個に収まらない');
 const out=[...max].sort((a,b)=>a-b);while(out.length<4)out.push('');return [[...one][0],[...people][0],out];
}
function c31(g,e){positive(g,['f','e','l','p','d'],e);if(!(g.p<100))e.push('故障後の速度が減っていない');const p=g.p/100;
 // もとの速度を1km/分として、残距離を試し、予定との差を再現して決める。
 const remainder=bisect(r=>g.f+r/p-(g.f+r)-(g.e+g.l),0,1e7);
 // 実速度を試し、50km先で故障した走行時刻との差を再現する。
 const speed=bisect(v=>g.l-(g.d/(v*p)-g.d/v),1e-10,1e7);
 const distance=(g.f+remainder)*speed,fail=g.f*speed,fail2=fail+g.d;
 const planned=distance/speed,actual=g.f+(distance-fail)/(speed*p),later=fail2/speed+(distance-fail2)/(speed*p),concert=planned+g.e;
 if(!(0<fail&&fail<fail2&&fail2<distance))e.push('故障位置の順序が不正');if(!close(actual,concert+g.l)||!close(later,concert))e.push('到着時刻が再現できない');return [distance];
}
function ratio(a,b){ // 小数も整数に直して約分（投入量を整数には制限しない）
 for(let d=1;d<=1e7;d*=10){if(close(a*d,Math.round(a*d))&&close(b*d,Math.round(b*d))){let x=Math.round(a*d),y=Math.round(b*d),z=gcd(x,y);return [x/z,y/z];}}throw Error('比を整数化できない');
}
function c32(g,e){positive(g,['A','B','s','p','q'],e);if(!(g.p<100&&g.q<100))e.push('濃度の範囲が不正');
 // Aへ加える砂糖xを試す。各容器の最終濃度から、投入前の砂糖を実際に差し引く。
 const initial=x=>[(g.A+x)*g.p/100-x,(g.B+g.s-x)*g.q/100-(g.s-x)];
 const f=x=>{const [a,b]=initial(x);return a/g.A-b/g.B;};
 if(close(f(0),f(g.s))){e.push('初濃度を一意に決定できない');return [[0,0],[0,0],NaN];}
 let lo=0,hi=g.s;const sign=Math.sign(f(hi)-f(lo));if(f(lo)*f(hi)>eps)e.push('砂糖の分配が負になる');
 const x=bisect(v=>sign*f(v),lo,hi),[sa,sb]=initial(x),wa=g.A-sa,wb=g.B-sb;
 if(sa< -eps||sb< -eps||wa<=0||wb<=0||!close(sa/g.A,sb/g.B))e.push('初めの砂糖水が成立しない');
 return [ratio(wa,wb),ratio(g.A+x,g.B+g.s-x),100*sa/g.A];
}
const original={a31:{d:400},a32:{h:6},b31:{b:14,e:26.8,o:76},b32:{N1:26,C1:1110,N:60,C:2180},c31:{f:60,e:80,l:40,p:60,d:50},c32:{A:600,B:400,s:98,p:10,q:25}};
module.exports={};for(const [k,f] of Object.entries({a31,a32,b31,b32,c31,c32}))module.exports[k]=entry(f,original[k]);
// 比の正規形を、値の照合と別に検査する。
const base=module.exports.c32.verify;module.exports.c32.verify=function(g,a){const e=base(g,a);for(let i=0;i<2;i++)if(Array.isArray(a?.[i])){const [x,y]=a[i];if(!Number.isInteger(x)||!Number.isInteger(y)||x<=0||y<=0||gcd(x,y)!==1)e.push('('+ (i+1)+') 最も簡単な正の整数比でない');}return e;};
// 「すべて答える」の欄順には意味がない。重複・余計な欄は残して比較する。
const copyVerify=module.exports.b32.verify;
module.exports.b32.verify=function(g,a){
 if(Array.isArray(a)&&Array.isArray(a[2])){
 const values=a[2].filter(x=>x!=='').slice().sort((x,y)=>Number(x)-Number(y));
 while(values.length<4)values.push('');
 return copyVerify(g,[a[0],a[1],values,...a.slice(3)]);
 }
 return copyVerify(g,a);
};

// 解答冊子の答え（書き写し）
Object.entries({a31:[990],a32:[42.84],b31:[268],b32:[19,1,[31,32,41,'']],c31:[200],c32:null}).forEach(([k,b])=>{if(b)module.exports[k].book=b;});
