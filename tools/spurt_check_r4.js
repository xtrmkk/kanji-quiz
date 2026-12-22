'use strict';
// 答え.json は読み込まない。図の座標・カード・格子・整数の積から独立に再現。
const PI=3.14;
function need(ok,msg){if(!ok)throw Error(msg);}
function gcd(a,b){while(b){[a,b]=[b,a%b];}return Math.abs(a);}
function numeric(a,e,path,out){
 let v=a;
 if(typeof a==='string'){
  const m=a.match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
  if(m){const n=+m[2],d=+m[3];if(!d||gcd(n,d)!==1||(m[1]&&n>=d))out.push(path+' 分数が既約・正規形でない');v=+(m[1]||0)+n/d;}
  else v=Number(a);
 }
 if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v-e)>1e-7)out.push(path+' 独立計算='+e+' 提示='+JSON.stringify(a));
}
function compare(a,e,path,out){if(Array.isArray(e)){if(!Array.isArray(a)||a.length!==e.length){out.push(path+' 配列の形が違う（独立計算 '+JSON.stringify(e)+'）');return;}e.forEach((v,i)=>compare(a[i],v,path+'['+i+']',out));}else if(typeof e==='number')numeric(a,e,path,out);else if(a!==e)out.push(path+' 独立計算='+e);}
function setCompare(a,e,path,out){if(!Array.isArray(a)){out.push(path+' 配列でない');return;}const b=a.filter(x=>x!=='').slice().sort((x,y)=>Number(x)-Number(y));compare(b,e.slice().sort((x,y)=>x-y),path,out);}
function area(p){let s=0;for(let i=0;i<p.length;i++){let q=p[(i+1)%p.length];s+=p[i][0]*q[1]-p[i][1]*q[0];}return Math.abs(s)/2;}
function radius2(points){let r=0;for(const [x,y] of points)r=Math.max(r,x*x+y*y);return r;}
function a41(g){const {s,t,u}=g;need([s,t,u].every(x=>Number.isFinite(x)&&x>0),'辺・面積は正数が必要');
 const sq=[[-s/2,-s/2],[s/2,-s/2],[s/2,s/2],[-s/2,s/2]];
 // 図2：単位正方形の左上(0,1)から右下の延長上(2,0)へ線を引く。
 // 合同の直角三角形はそれぞれ (0,1),(1,1),(1,1/2) と (1,1/2),(1,0),(2,0)。
 const tri=area([[0,1],[1,1],[1,.5]]),scale=Math.sqrt(t/tri);
 const cross=[];for(const [x,y] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])for(const dx of [-.5,.5])for(const dy of [-.5,.5])cross.push([(x+dx)*u,(y+dy)*u]);
 return [PI*radius2(sq),PI*radius2([[-scale/2,-scale/2],[scale/2,scale/2]]),PI*radius2(cross)];}
function a42(g){need(Number.isInteger(g.a)&&g.a>=1&&g.a<=9&&Number.isInteger(g.sum),'カードの指定が不正');const solutions=[];
 function dfs(ds,mask,n){let k=ds.length;if(k===7){const rest=[];for(let i=1;i<=9;i++)if(!(mask>>i&1))rest.push(i);if(rest[0]+rest[1]===g.sum)solutions.push([ds[6],ds[3],rest,n]);return;}
 for(let d=1;d<=9;d++){if(mask>>d&1||k===0&&d!==g.a)continue;let v=10*n+d,len=k+1;if((len===2||len===3)&&v%3||len===4&&v%6||len===5&&v%2!==1||len===6&&v%4||len===7&&v%5)continue;dfs([...ds,d],mask|1<<d,v);}}
 dfs([],0,0);need(solutions.length===1,'カードの解が'+solutions.length+'通り（唯一でない）');return solutions[0];}
function b41(g){const s=String(g.N);need(Number.isSafeInteger(g.N)&&/^[1-9]\d{7}$/.test(s),'Nが8桁の正整数でない');let rem=[],found=new Set();for(let k=1;k<=8;k++)rem.push(Number(s.slice(-k))%7);for(let i=0;i<8;i++)for(let j=i+2;j<=8;j++){let n=Number(s.slice(i,j));if(n%7===0)found.add(n);}return [rem,[(Number(s.slice(-5))-Number(s.slice(-4)))%7,(Number(s.slice(-7))-Number(s.slice(-3)))%7],[...found].sort((a,b)=>a-b)];}
function b42(g){need(Number.isFinite(g.d)&&g.d>0,'JFが正でない');
 // 一辺1の正方形 EG HJ の左右に正三角形。JFの実測距離で拡大。
 const z=Math.sqrt(3)/2,F=[-z,0],E=[0,.5],G=[0,-.5],H=[1,-.5],J=[1,.5],I=[1+z,0];
 const dist=Math.hypot(J[0]-F[0],J[1]-F[1]);return ['図',area([F,E,J,I,H,G])*(g.d/dist)**2];}
function c41(g){const {w,h}=g;need(Number.isInteger(w)&&Number.isInteger(h)&&w>=4&&h>=2&&w<=100&&h<=100,'格子の寸法不正');
 function count(mode,atA){let total=0;for(let x=0;x<w;x++)for(let X=x+1;X<=w;X++)for(let y=0;y<h;y++)for(let Y=y+1;Y<=h;Y++){
 if(atA&&(x!==0||Y!==h))continue;let ok=true;for(let i=x;i<X&&ok;i++)for(let j=y;j<Y;j++)if((mode>=3&&j===h-1&&i===0)||(mode===4&&j===0&&i>=w-3)){ok=false;break;}if(ok)total++;}return total;}
 // 図4は、右上の3ますと左下の1ますが無い形（横の数を変えても、欠けるのは3ますのまま）。
 return [count(1,false),count(2,true),count(3,false),count(4,false)];}
function product(a){let p=1n;for(let i=0;i<10;i++)p*=BigInt(a+i);return p;}
function divisions(p,b){need(p!==0n,'積0では割れる回数が無限');let n=0;while(p%b===0n){p/=b;n++;}return n;}
function c42(g){need(Number.isInteger(g.limit)&&g.limit>=1&&g.limit<=10000&&Number.isInteger(g.a)&&g.a>=1&&g.a<=g.limit,'Aの範囲不正');let counts=new Set(),s=[],t=[];for(let a=1;a<=g.limit;a++){let p=product(a),n=divisions(p,3n),m=divisions(p,7n),c=0;for(let i=0;i<10;i++)if((a+i)%3===0)c++;counts.add(c);if(n*m===15)s.push(a);if(n===6)t.push(a);}return [divisions(product(g.a),3n),[...counts].sort(),s,t];}
const solvers={a41,a42,b41,b42,c41,c42};
const original={a41:{s:10,t:15,u:2},a42:{a:1,sum:13},b41:{N:59978639},b42:{d:10},c41:{w:7,h:5},c42:{limit:50,a:5}};
const result={};for(const name of Object.keys(solvers)){
 const solve=solvers[name];let book=solve(original[name]);if(name==='a41'||name==='b42')book=book.map(x=>typeof x==='number'?Math.round(x*1e10)/1e10:x);if(name==='b41'){book[2]=book[2].concat(Array(Math.max(0,4-book[2].length)).fill(''));}
 result[name]={book,verify(g,ans){let out=[];try{const e=solve(g);if(name==='b41'){if(!Array.isArray(ans)||ans.length!==3)out.push('答えの形が不正');else{compare(ans[0],e[0],'(1)',out);compare(ans[1],e[1],'(2)',out);setCompare(ans[2],e[2],'(3)全列挙',out);}}
 else if(name==='c42'){if(!Array.isArray(ans)||ans.length!==4)out.push('答えの形が不正');else{compare(ans[0],e[0],'(1)',out);for(let i=1;i<4;i++)setCompare(ans[i],e[i],'小問'+i,out);}}
 else if(name==='a42'){if(Array.isArray(ans)){compare(ans.slice(0,2),e.slice(0,2),'(1)(2)',out);setCompare(ans[2],e[2],'(3)',out);compare(ans[3],e[3],'(4)',out);}else out.push('配列でない');}
 else compare(ans,e,'答え',out);
 // b42(1) の切り分けは作図なので値では検算できない（面積と辺・角は手計算で一致を確認ずみ）
 }catch(err){out.push('問題条件：'+err.message);}return out;}};
}
// 解答冊子の答え（書き写し）
Object.entries({a41:[157,94.2,31.4],a42:[5,6,[4,9],1836725],b41:[[2,4,2,1,1,4,6,0],[0,4],[63,9786,59978639,'']],b42:['図',50],c41:[420,35,385,298],c42:[4,[3,4],[42,47,49],[9,21,24,36,48]]}).forEach(([k,b])=>{result[k].book=b;});
module.exports=result;
