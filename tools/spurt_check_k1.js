'use strict';
// 問題の操作を再現する独立検算。大きい整数はBigIntで正確に計算する。
const J=JSON.stringify;
function compare(w,a){return J(w)===J(a)?[]:[`再現した答え${J(w)} / 入力${J(a)}`];}
function decimal(n,d,count){let r=n%d,s='';for(let i=0;i<count;i++){r*=10;s+=Math.floor(r/d);r%=d;}return s;}
function solveW({d,k,pos,shift}){
 const seen=new Set();let r=1;while(!seen.has(r)&&r){seen.add(r);r=r*10%d;}
 if(r!==1||seen.size!==d-1)throw Error('分母−1桁の循環でない');
 for(let n=1;n<d;n++){let rem=n,period=0;do{rem=rem*10%d;period++;}while(rem!==n&&period<=d);if(period!==d-1)throw Error('分子を替えると周期が変わる');}
 const base=decimal(1,d,pos+shift+1),want=base.slice(pos+shift-1,pos+shift+1),candidates=[];
 for(let n=1;n<d;n++)if(decimal(n,d,pos+1).slice(pos-1,pos+1)===want)candidates.push(n);
 if(candidates.length!==1)throw Error('2桁の条件から分子が一意に決まらない');
 return [Number(decimal(1,d,k).at(-1)),candidates[0]];
}
function solveA({lo,hi}){
 const values=[];for(let v=lo;v<=hi;v++)values.push(v*v);
 let one=0,pairs=0;for(let i=0;i<values.length;i++){if([1,4].includes(values[i]%10))one++;for(let j=i+1;j<values.length;j++)if((values[i]+values[j])%10===5)pairs++;}
 return [one,pairs];
}
function solveB({N}){let product=1n,count=0;for(let v=1;v<=N;v++)if(v%10===3||v%10===7){product*=BigInt(v);count++;}return [count,Number(product%10n),Number(product/10n%10n)];}
const digitSum=v=>[...String(v)].reduce((s,c)=>s+Number(c),0);
function repeatedSum(digit,count){let term=0n,total=0n;for(let i=0;i<count;i++){term=term*10n+BigInt(digit);total+=term;}return total;}
function solveC({first,small,large}){
 const powers=[];let p=1n;for(let i=0;i<first;i++){p*=10n;powers.push(Number(p));}powers.push(1);
 const original=repeatedSum(9,first),rewrite=powers.slice(0,-1).reduce((s,v)=>s+BigInt(v),0n)-BigInt(first);
 if(original!==rewrite)throw Error('①の表を使った式が成立しない');
 return [powers,digitSum(repeatedSum(9,small)),digitSum(repeatedSum(3,small)),digitSum(repeatedSum(9,large)),digitSum(repeatedSum(3,large)),digitSum(repeatedSum(1,large))];
}
const graphs={};
function distances(n,target){const key=n+':'+target;if(graphs[key])return graphs[key];const dist=Array(1<<n).fill(-1),queue=[target];dist[target]=0;for(let j=0;j<queue.length;j++){const v=queue[j];for(let i=0;i<n-1;i++){const w=v^(3<<i);if(dist[w]===-1){dist[w]=dist[v]+1;queue.push(w);}}}return graphs[key]=dist;}
function solveT1({a,b,tail}){
 const d7=distances(7,127),d9=distances(9,0),minimum=s=>{const d=d7[parseInt(s,2)];return d<0?'できない':d;},rows=[];
 // 未知3枚の全8通りについて、実際に全白まで到達するかをグラフで調べる。
 for(let black=0;black<=3;black++)for(let m=0;m<8;m++){
  const unknown=[0,1,2].map(i=>(m>>i)&1);if(unknown.reduce((s,v)=>s+v,0)!==black)continue;
  const bits=[unknown[0],tail[0],tail[1],tail[2],unknown[1],tail[3],tail[4],unknown[2],tail[5]].join('');
  if(d9[parseInt(bits,2)]>=0)rows.push(...unknown.map(v=>v?'黒':'白'));
 }
 return [minimum(a),minimum(b),rows];
}
function solveT2({N,M,s,rank,add}){
 const candidates=[];let count=0;
 for(let v=1;v<=N;v++){const ds=digitSum(v);if(ds===s)candidates.unshift(v);if(digitSum(ds+add)===3)count++;}
 if(rank>candidates.length)throw Error('指定した順位の数がない');
 return [digitSum(digitSum(N)*digitSum(M)),candidates[rank-1],count];
}
function verifier(solve){return (g,a)=>{const start=performance.now();try{const errors=compare(solve(g),a);if(performance.now()-start>2000)errors.push('1題2秒を超過');return errors;}catch(e){return [e.message];}};}
module.exports={
 k1w0:{book:[4,12],verify:verifier(solveW)},
 k1a1:{book:[36,729],verify:verifier(solveA)},
 k1b2:{book:[406,1,6],verify:verifier(solveB)},
 k1c3:{book:[[10,100,1000,10000,100000,1],9,27,108,333,408],verify:verifier(solveC)},
 k1t1:{book:[4,'できない',['黒','白','白','白','黒','白','白','白','黒','黒','黒','黒']],verify:verifier(solveT1)},
 k1t2:{book:[6,1130,28],verify:verifier(solveT2)},
};
