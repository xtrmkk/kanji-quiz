/* 夏期第2回。採寸・冊子の言葉は _pages/notes_spurt_kaki.md。全6題。 */
(function(f){if(typeof module!=='undefined'&&module.exports)module.exports=f;else(self.LS_ROUNDS=self.LS_ROUNDS||[]).push(f);})(function(H){
'use strict';
const {n,gcd,fr,cm2,U,txt,box,ans,raw,lead,svg,T,L,circ,arc,maru,disp}=H;
const TPL={};
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0], sub=(a,b)=>a.map((v,i)=>v-b[i]);
const ix=(a,b,c,d)=>{const t=cross(sub(c,a),sub(d,c))/cross(sub(b,a),sub(d,c));return a.map((v,i)=>v+t*(b[i]-v));};
const area=p=>Math.abs(p.reduce((s,v,i)=>s+cross(v,p[(i+1)%p.length]),0))/2;
const poly=(p,style='')=>`<path d="M${p.join('L')}Z" ${style}/>`;
const seg=(a,b,c='')=>L(...a,...b,c);
const mid=p=>p[0].map((_,i)=>p.reduce((s,v)=>s+v[i],0)/p.length);
const frac=(a,b=1)=>{const k=gcd(Math.round(a),Math.round(b));return b/k===1?n(a/b):fr(a/k,b/k);};
// EはADの2/5。Fは面積条件を満たす位置を二分法で求める。
function starPoints(f){
 const A=[0,0],B=[0,1],C=[1,1],D=[1,0],E=[.4,0],F=[1,f];
 return {A,B,C,D,E,F,P:ix(B,E,A,F),Q:ix(B,E,A,C),R:ix(A,C,B,F),S:ix(C,E,B,F),T:ix(C,E,A,F)};
}
function starGeometry(M,Z){
 let lo=.4,hi=.72;
 for(let i=0;i<65;i++){const f=(lo+hi)/2,p=starPoints(f),z=area([p.P,p.Q,p.R,p.S,p.T]);if(z>Z/M)lo=f;else hi=f;}
 return starPoints((lo+hi)/2);
}
function starFig(M,Z,solution=false){
 const p=starGeometry(M,Z),at=v=>[5+68*(v[0]+.22*(1-v[1])),6+43*v[1]];
 const q=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,at(v)]));
 let b=poly('AQBRCSFTEP'.split('').map(k=>q[k]),'style="fill:currentColor;fill-opacity:.10;stroke:none"')
  +poly([q.A,q.B,q.C,q.D],'class="b"');
 for(const [a,c] of ['AC','BE','CE','AF','BF'])b+=seg(q[a],q[c]);
 const offsets={A:[-1.5,-1.5],B:[-2,2.8],C:[1.5,3.5],D:[2,-1.2],E:[0,-2.2],F:[3,1.4],P:[-3.5,-3],Q:[-4.5,1],R:[-5,7],S:[6,4],T:[4,-2.5]};
 if(solution)Object.assign(offsets,{P:[-1,-1.3],S:[4.2,2.8]});
 for(const [k,v] of Object.entries(q)){const [dx,dy]=offsets[k];b+=T(v[0]+dx,v[1]+dy,k,'middle',3.1);}
 if(solution){
  for(const [s,ks] of [['ア','APQ'],['イ','BQR'],['ウ','CRS'],['エ','FST'],['オ','ETP'],['○','AEP'],['△','ABQ'],['□','BCR'],['●','CFS'],['▲','EDFT']]){const m=mid(ks.split('').map(k=>q[k])),[dx,dy]={'○':[-2.2,1],'●':[2.6,1.6]}[s]||[0,s==='ア'?1.2:0];b+=T(m[0]+dx,m[1]+dy,s,'middle',3.2);}
  const c=mid('PQRST'.split('').map(k=>q[k]));b+=T(c[0],c[1]+1,Z+'cm²','middle',3.1);
  // 冊子の小さな囲みは図の下に並べ、点名・領域の記号との衝突を避ける。
  b+=`<rect x="3" y="55" width="37" height="6"/><rect x="45" y="55" width="37" height="6"/>`
   +T(21.5,59.2,`△：${Z}cm²，オ，ウ`,'middle',3.1)+T(63.5,59.2,`□：${Z}cm²，ア，エ`,'middle',3.1);
 }
 const h=solution?63:54,w=solution?76:83.5;
 return svg(w,h*w/90,`<g transform="scale(${w/90})">${b}</g>`);
}
function fanFig(r){
 const O=[4,23],B=[36,23],A=[4+32*Math.cos(Math.PI/6),7],F=[A[0],23];
 return svg(40,27,'<g transform="scale(.92)">'+seg(O,A)+seg(A,B)+seg(B,O)+seg(A,F)
  +`<path d="M12 23A8 8 0 0 0 ${4+8*Math.cos(Math.PI/6)} 19"/>`
  +T(16,22,'30°','middle',2.7)+arc(...O,...A,-3,r+'cm',2.8)
  +arc(...O,...B,3,r+'cm',2.8)+arc(...A,...F,-7,n(r/2)+'cm',2.8)+'</g>');
}
TPL.k2w0={
 round:12,level:'A',no:0,field:'平面図形',name:'正多角形と重なり',src:'夏期第2回 ウォーミングアップ [0]',subs:2,
 book:{r:6,M:100,Z:9},bookAns:[108,41],
 pool(){const out=[];for(const r of [3,4,5,7,8,9])for(const [M,Z] of [[80,7],[120,11],[140,12],[160,14],[180,16],[200,18]])out.push({r,M,Z});return out;},
 ans({r,M,Z}){return [3*r*r,M/2-Z];},
 make(g){const {r,M,Z}=g,[a,b]=this.ans(g);
  return [[
   lead(30,130,0,'以下の問いに答えなさい．（本問は，誘導問題ではありません．）'),
   txt(14,39,130,`(1) 半径 <b>${r}cm</b> の円に内接する（ぴったり入る）正十二角形の面積は何 <b>${cm2}</b> ですか．`),
   box(14,57.5,130,30.5,`<div class="rt">${fanFig(r)}</div>正十二角形は，右のような二等辺三角形が12個に分割できます。<br>したがって，面積は<br>${r}×${n(r/2)}÷2×12＝${U(a+cm2)}です。`),
   ans(98.5,88.5,33.5,14,'',cm2,a),
   txt(14,106.5,130,`(2) 下の図のような平行四辺形 <b>ABCD</b> の面積が <b>${M}${cm2}</b>，五角形 <b>PQRST</b> の面積が <b>${Z}${cm2}</b> のとき，色のついた部分（十角形 <b>AQBRCSFTEP</b>）の面積は何 <b>${cm2}</b> ですか．`),
   raw(36,132.5,83.5,50.1,starFig(M,Z)),
   box(14,185,130,80.5,`<div class="rt">${starFig(M,Z,true)}</div>右の図のように，面積のわかっている五角形の部分以外の平行四辺形の内部に記号をつけます。求めたい面積は，ア，イ，ウ，エ，オと${Z}${cm2}の和です。<br>このとき，<br>△＝${Z}${cm2}＋オ＋ウ<br>□＝${Z}${cm2}＋ア＋エ<br>です。<div style="clear:both"></div>三角形ABC＝${M}÷2＝${M/2}${cm2}で，<br>${M/2}${cm2}＝${Z}${cm2}＋<span style="border:.25mm solid currentColor;padding:.3mm">${Z}${cm2}＋ア＋イ＋ウ＋エ＋オ</span> となるので，<br>求める面積は，${M/2}−${Z}＝${U(b+cm2)}です。`),
   ans(98.5,266.5,33.5,14.5,'',cm2,b),
  ]];
 }
};
// 3正方形。小正方形の辺a、中の頂点は(a,0),(a+b,a),(b,a+b),(0,b)。
function squares(p,q,kind='question'){
 const W=40.5,a=W*p/(p+q),b=W-a,x=2,y=6;
 const at=(u,v)=>[x+u,y+v];let s='';
 if(kind!=='marks')s=poly([at(0,0),at(W,0),at(W,W),at(0,W)],'class="b"')
  +seg(at(a,0),at(a,a))+seg(at(a,a),at(0,a))
  +poly([at(a,0),at(W,a),at(b,W),at(0,b)]);
 if(kind!=='inner'){
  const left=kind==='question'?'あ':circ(p),right=kind==='question'?'い':circ(q);
  s+=arc(...at(0,0),...at(a,0),-3,left,3)+arc(...at(a,0),...at(W,0),-3,right,3);
  if(kind==='question')for(const u of [a/2,(a+W)/2])s+=`<circle cx="${x+u}" cy="${y-3}" r="1.9"/>`;
  if(kind!=='question')s+=arc(...at(W,0),...at(W,a),-3,circ(p),3)+arc(...at(W,a),...at(W,W),-3,circ(q),3);
 }
 return svg(kind==='inner'?45:49,49,s);
}
function rightAngle(P,A,B,size=1.5){
 const unit=Q=>{const v=sub(Q,P),d=Math.hypot(...v);return v.map(z=>z/d*size);},u=unit(A),v=unit(B),a=P.map((z,i)=>z+u[i]),c=P.map((z,i)=>z+v[i]),b=a.map((z,i)=>z+v[i]);
 return seg(a,b)+seg(b,c);
}
function trianglePoints(s,h){
 const A=[0,0],D=[s,0],C=[s,h],E=[0,(s*s+h*h)/(s+h)],v=sub(C,A),t=(E[0]*v[0]+E[1]*v[1])/(s*s+h*h),G=v.map(z=>z*t);
 return {A,D,C,E,G};
}
function triangleFig(s,h,kind='question'){
 const W=46.5,k=W/s,p=trianglePoints(s,h),at=P=>[3+P[0]*k,3+P[1]*k],q=Object.fromEntries(Object.entries(p).map(([key,v])=>[key,at(v)]));
 let b=poly([[3,3],[3+W,3],[3+W,3+W],[3,3+W]],'class="b"')+seg(q.A,q.C)+seg(q.C,q.E)+seg(q.E,q.G)+rightAngle(q.G,q.A,q.E);
 if(kind==='question'){
  b=poly([q.C,q.E,q.G],'style="fill:url(#k2a1hatch);stroke:none"')+b;
  b=`<defs><pattern id="k2a1hatch" width="1.1" height="1.1" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V1.1" style="stroke-width:.23"/></pattern></defs>`+b;
  b+=arc(...q.D,...q.C,-4,'',3)+T(q.D[0]+6,(q.D[1]+q.C[1])/2+1,n(h)+'cm','start',3);
  const u=sub(q.A,q.C),v=sub(q.E,q.C),ru=Math.hypot(...u),rv=Math.hypot(...v),a=q.C.map((z,i)=>z+u[i]/ru*5),c=q.C.map((z,i)=>z+v[i]/rv*5);
  b+=`<path d="M${a}A5 5 0 0 0 ${c}"/>`;
  // 引出し線は角の下側から外へ。45°の数字を斜線上に置かない。
  const target=q.C.map((z,i)=>z+(i===0?-4:1.3));
  b+=seg(target,[q.C[0]-9,q.C[1]+9])+T(q.C[0]-10,q.C[1]+13,'45°','middle',3);
 }
 return svg(kind==='question'?60:53,53,b);
}
function extendedFig(p,q,s,h){
 const W=39,k=W/(s+h),A=[0,0],D=[s+h,0],F=[h,0],C=[s+h,h],B=[0,s],J=[s,s+h],K=[h,s],N=[s+h,s],E=[h,(s*s+h*h)/(s+h)];
 const v=sub(C,F),u=sub(E,F),t=(u[0]*v[0]+u[1]*v[1])/(v[0]*v[0]+v[1]*v[1]),G=F.map((z,i)=>z+t*v[i]);
 const at=P=>[7+P[0]*k,8+P[1]*k],a=Object.fromEntries(Object.entries({A,D,F,C,B,E,G}).map(([n,v])=>[n,at(v)]));
 let b=`<defs><pattern id="k2a1solhatch" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V1" style="stroke-width:.2"/></pattern></defs>`
  +poly([at(A),at(D),at([s+h,s+h]),at([0,s+h])])
  +poly([at(F),at(D),at(N),at(K)],'style="stroke-width:.55"')
  +seg(at([0,h]),at([h,h]))+seg(at([h,h]),at(F))
  +poly([at(F),at(C),at(J),at(B)])+seg(at(B),at(C))+seg(at(E),at(G))
  +poly([at(C),at(G),at(E)],'style="fill:url(#k2a1solhatch);stroke:none"')+rightAngle(at(G),at(F),at(E),1);
 for(const [name,dx,dy] of [['A',-1.5,-1],['D',1.3,-1],['F',0,-1],['C',2,1],['B',-1.9,1],['E',-3.5,-.8],['G',1.7,-.7]])b+=T(a[name][0]+dx,a[name][1]+dy,name,'middle',2.8);
 // 寸法の弧は点の名前の外側に置く
 const up=P=>[at(P)[0],at(P)[1]-3.6],lf=P=>[at(P)[0]-3.6,at(P)[1]],rt=P=>[at(P)[0]+3.8,at(P)[1]],LB=[0,s+h],RB=[s+h,s+h];
 b+=arc(...up(A),...up(F),-2.4,circ(p),2.8)+arc(...up(F),...up(D),-2.4,circ(q),2.8)
  +arc(...lf(A),...lf(B),2.4,circ(q),2.8)+arc(...lf(B),...lf(LB),2.4,circ(p),2.8)
  +arc(...rt(D),...rt(C),-2.4,circ(p),2.8)+arc(...rt(C),...rt(N),-2.4,circ(q-p),2.8)+arc(...rt(N),...rt(RB),-2.4,circ(p),2.8);
 return svg(55,49,b);
}
TPL.k2a1={
 round:12,level:'A',no:1,field:'平面図形',name:'重なる正方形',src:'夏期第2回 レベルA [1]',subs:2,
 book:{p:1,q:2,s:9,h:4.5},bookAns:[[5,1],22.5],
 pool(){const out=[];for(const [p,q] of [[1,3],[2,3],[3,4],[2,5],[3,5]])for(let k=1;k<=4;k++){const h=p*(p+q)*k/2,s=q*(p+q)*k/2;if(s<=42)out.push({p,q,s,h});}return out;},
 ans({p,q,s,h}){return [[p*p+q*q,p*p],+n((h*h+s*s)/2*(q/(p+q))**2)];},
 make(g){
  const {p,q,s,h}=g,[[m,z],v]=this.ans(g),den=(p+q)**2;
  const small=h*h,medium=small*m/z,tri=medium/2;
  const exact=x=>{for(const d of [1,2,4,8,16,32])if(Math.abs(x*d-Math.round(x*d))<1e-8)return frac(Math.round(x*d),d);return n(x);};
  return [[
   lead(30,130,1,'以下の問いに答えなさい．'),
   txt(14,38,86,`(1) 図のように大中小 <b>3</b> つの正方形が重なっており，${maru('あ')}の長さと${maru('い')}の長さの比は <b>${p}：${q}</b> です．中小 <b>2</b> つの正方形の面積比を求めなさい．`),
   raw(101,32,49,49,squares(p,q)),
   box(14,86.5,130,96,`<div style="position:absolute;left:79.5mm;top:0mm">${squares(p,q,'marks')}</div><div style="width:74mm">右の図で，<br>${circ(p)}×${circ(p)}＝${circ(z)}…小正方形の面積<br>（${circ(p)}＋${circ(q)}）×（${circ(p)}＋${circ(q)}）<br>−${circ(p)}×${circ(q)}×${fr(1,2)}×4＝${circ(m)}<br>…中正方形の面積<br>以上より，求める答えは，<br>${circ(m)}：${circ(z)}＝${U(m+'：'+z)}</div>`,
    `<div style="position:absolute;left:79.5mm;top:0mm">${squares(p,q,'inner')}</div>`),
   ans(96.5,184,19.5,14,'答','',m),raw(117.5,184,5,14,'<div style="height:14mm;display:flex;align-items:center;justify-content:center;font-size:13pt">：</div>'),ans(124,184,20,14,'','',z),
  ],[
   txt(14,22,67,`(2) <b>1</b> 辺が <b>${s}cm</b> の正方形があります．斜線部分の面積を求めなさい．`),
   raw(81,17,60,53,triangleFig(s,h)),
   box(14,74,130,106,`<div style="position:absolute;left:75mm;top:56mm">${extendedFig(p,q,s,h)}</div><div style="width:73mm">右の図で，平行線や相似を利用すると<br>FG：GC＝BE：EC<br>＝AF：FD＝${p}：${q}<br>${circ(p)}＝${n(h)}cmなので，<br>${exact(h)}×${exact(h)}＝${exact(small)}${cm2}<br>…小正方形の面積<br>(1)の結果を利用して，<br>${exact(small)}×${fr(m,z)}＝${exact(medium)}${cm2}<br>…中正方形の面積<br>${exact(medium)}×${fr(1,2)}＝${exact(tri)}${cm2}<br>…三角形CFBの面積<br>三角形CGEと三角形CFBは相似で，<br>その相似比は${q}：${p+q}ですから<br>面積比は${q*q}：${den}です。<br>よって，求める三角形CGEの面積は<br>${exact(tri)}×${fr(q*q,den)}＝${U(v+cm2)}</div>`,
    `<div style="position:absolute;left:74mm;top:3.5mm">${triangleFig(s,h,'inner')}</div>`),
   ans(19.5,181.5,33,14.5,'答',cm2,v),
  ]];
 }
};
const mixed=(a,b=1)=>{const d=gcd(Math.round(a),Math.round(b));a/=d;b/=d;return b===1?a:a>b?`${Math.floor(a/b)} ${a%b}/${b}`:`${a}/${b}`;};
const dec=x=>+n(x);
const caption=(s)=>`<div style="text-align:center">${s}</div>`;
function arcAt(O,A,B){const r=Math.hypot(...sub(A,O));return `<path d="M${A}A${r} ${r} 0 0 1 ${B}"/>`;}
function bPoints(){const P=[0,0],Q=[-1,Math.sqrt(3)],R=[1,Math.sqrt(3)],r=Math.SQRT2;
 const U=ix(P,[Math.sin(Math.PI/12),Math.cos(Math.PI/12)],Q,[Q[0]+Math.cos(Math.PI/12),Q[1]-Math.sin(Math.PI/12)]),T0=[-U[0],U[1]],S=[0,Math.sqrt(3)-1];return {P,Q,R,U,T:T0,S,r};}
function bFig(mode=0){const p=bPoints(),k=21,at=v=>[27+v[0]*k,5+v[1]*k],{P,Q,R,T:V,U,S}=Object.fromEntries(Object.entries(p).filter(([k])=>k!=='r').map(([k,v])=>[k,at(v)]));
 const rr=p.r*k;let s=poly([P,Q,R],'class="b"');
 if(mode!==0){
  // 各中心から辺方向へ描く、半径の等しい3つの円弧。
  const end=(O,A)=>{const d=sub(A,O),l=Math.hypot(...d);return O.map((v,i)=>v+d[i]/l*rr);};
  s+=arcAt(P,end(P,R),end(P,Q))+arcAt(Q,end(Q,P),end(Q,R))+arcAt(R,end(R,Q),end(R,P));
  s+=seg(P,V)+seg(P,U)+seg(Q,U)+seg(R,V);
  if(mode===2){
   const f=`M${P}L${Q}L${R}Z M${V}A${rr} ${rr} 0 0 0 ${U}A${rr} ${rr} 0 0 0 ${S}A${rr} ${rr} 0 0 0 ${V}Z`;
   s=`<path d="${f}" style="fill:currentColor;fill-opacity:.16;fill-rule:evenodd;stroke:none"/>`+s;
  }
  if(mode>=3){if(mode!==4)s+=`<path d="M${P}L${Q}L${U}Z" style="stroke-width:.6"/>`+rightAngle(U,P,Q,1.5);
   if(mode===3)s+=`<path d="M${P}L${V}A${rr} ${rr} 0 0 0 ${U}Z" style="fill:currentColor;fill-opacity:.12"/>`;
   if(mode===4||mode===5){s+=`<defs><pattern id="b2${mode}lines" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 1H2"/></pattern><pattern id="b2${mode}dots" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".32" style="fill:currentColor;stroke:none"/></pattern><pattern id="b2${mode}grid" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0H1V1H0Z M1 1H2V2H1Z" style="fill:currentColor;stroke:none"/></pattern></defs>`;for(let i=0;i<(mode===5?1:3);i++)s+=`<g transform="rotate(${120*i},27,${5+Math.sqrt(3)*k*2/3})"><path d="M${P}L${Q}L${U}A${rr} ${rr} 0 0 1 ${V}Z" style="fill:url(#b2${mode}${['lines','dots','grid'][i]});stroke:none"/></g>`;}
  }
  for(const [N,label,dx,dy] of [[V,'T',4,-1],[U,'U',-4,-1],[S,'S',0,5]])s+=T(N[0]+dx,N[1]+dy,label,'middle',mode>=3?3.9:3);
  if(mode===1)s+=T(14,9,'15°','middle',3)+seg([17,10],[P[0]-1.5,P[1]+7]);
 }
 for(const [N,label,dx,dy] of [[P,'P',0,-1.5],[Q,'Q',-2,3],[R,'R',2,3]])s+=T(N[0]+dx,N[1]+dy,label,'middle',mode>=3?4.1:3.3);
 return svg(55,48,s);
}
function diagonalFig(){const P=[14,4],Q=[14,32],R=[42,32],S=[42,4],O=[28,18],W=[0,18];let s=poly([P,Q,R,S])+seg(P,R)+seg(Q,S)+poly([P,O,Q,W],'style="fill:currentColor;fill-opacity:.12"');for(const pt of [[28,9],[35,18],[28,27],[21,18],[7,18]])s+=T(...pt,'○','middle',3);return svg(46,38,s+T(14,3,'P')+T(14,36,'Q'));}
TPL.k2b2={round:12,level:'B',no:2,field:'平面図形',name:'正三角形と円弧',src:'夏期第2回 レベルB [2]',subs:4,book:{M:648},bookAns:[324,90,84.78,231.66],
 pool(){return [6,9,12,15,21,24,27,30,33,36,39,42].map(r=>({M:2*r*r}));},
 ans({M}){return [M/2,90,dec(M/2*3.14/12),dec((M/4-M/2*3.14/12)*3)];},
 make(g){const {M}=g,[a,b,c,d]=this.ans(g),r=Math.sqrt(a);return [[
 lead(30,130,2,'次の各問いに答えなさい．'),raw(99,31,40,7,svg(40,7,L(2,3,38,3)+T(1,2,'P')+T(39,2,'Q'))),
 txt(14,40,130,`(1) 右図のような直線PQがあります．直線PQを1辺とする正方形の面積が <b>${M}${cm2}</b> のとき，PQを対角線とする正方形の面積は何${cm2}ですか．`),
 box(14,66,130,48,`<div class="rt">${diagonalFig()}</div>PQを1辺とする正方形は○4個分の面積，PQを対角線とするぬりつぶした正方形は○2個分の面積とわかります。<br>したがって，${M}×${fr(2,4)}＝${U(a+cm2)}`),ans(102,115,30,14,'答',cm2,a),
 txt(14,132,130,'直線PQと同じ長さの直線を3本使って，図1のような正三角形PQRをつくりました．図2は3つの頂点を中心として同じ半径の弧を描いた図で，弧は3点S，T，Uで交わり，角QPTが15度になりました．'),
 raw(24,174,55,48,caption('図1')+bFig()),raw(85,174,55,48,caption('図2')+bFig(1)),
 txt(14,230,130,'(2) 角QUPの大きさは何度ですか．'),box(14,240,130,24,`対称性から角RPUも15度です。角QPT＝角RPU，角PQU＝角QPUです。角TPUは60−15×2＝30度なので，角QUPは，<br>180−（15＋30）×2＝${U(b+'度')}`),ans(106,265,30,14,'答','度',b),
 ],[
 txt(14,22,130,`(3) おうぎ形PTUの面積は何${cm2}ですか．`),box(14,32,130,49,`(2)より角TPUは30度，角QUPは直角です。三角形QUPは，(1)の「PQを対角線とする正方形」の半分の直角二等辺三角形です。<br>${a}＝${r}×${r}より，PU（QU）は${r}cmです。<br>${r}×${r}×3.14×${fr(30,360)}＝${U(c+cm2)}`),ans(21,82,31,14,'答',cm2,c),
 txt(14,100,70,`(4) 右の図3において，ぬりつぶした部分の面積は何${cm2}ですか．`),raw(89,100,55,48,caption('図3')+bFig(2)),
 box(14,156,130,96,`<div class="rt">${[3,5,4].map(m=>bFig(m).replace('viewBox="0 0 55 48" style="width:55mm;height:48mm','viewBox="2 0 50 46" style="width:33.4mm;height:30.7mm')).join('')}</div>(1)(2)で面積がわかる三角形QUPと，(3)で求めたおうぎ形PTUを描き写します。その差の斜線部分の面積がわかります。<br>対称性を使って合同な3か所に分けると，問われている面積になります。<br>（${a}÷2−${c}）×3<br>＝${U(d+cm2)}`),ans(21,253,31,14,'答',cm2,d),
 ]];}
};
const fanVertices=()=>Array.from({length:6},(_,i)=>[Math.cos(-i*Math.PI/3),Math.sin(-i*Math.PI/3)]);
function fanShape(kind,scale=18){const v=fanVertices(),O=[0,0],ids=kind===0?[0,1,2,3,4,5]:kind===1?[1,2,3,4,5]:[1,2,3,4,5,0];return {v,O,points:ids.map(i=>v[i]).concat(kind===0?[]:[O]),ids};}
const heavy=(a,b,dashed=false)=>{
 const d=sub(b,a),len=Math.hypot(...d),piece=(u,v)=>`<line x1="${a[0]+d[0]*u/len}" y1="${a[1]+d[1]*u/len}" x2="${a[0]+d[0]*v/len}" y2="${a[1]+d[1]*v/len}" style="stroke-width:.8"/>`;
 if(!dashed)return piece(0,len);
 let out='';for(let u=0;u<len;u+=3.3)out+=piece(u,Math.min(u+2,len));return out;
};
const dotted=(a,b)=>{const d=sub(b,a),len=Math.hypot(...d);let out='';for(let u=.3;u<len;u+=.7)out+=`<circle cx="${a[0]+d[0]*u/len}" cy="${a[1]+d[1]*u/len}" r=".08" style="fill:currentColor;stroke:none"/>`;return out;};
const squareNum=(x,y,v)=>`<rect x="${x-1.7}" y="${y-2.7}" width="3.4" height="3.4"/>`+T(x,y,v,'middle',2.7);
function rollFig(kind,solution=false,side=10,difference=1.5){
 const {v,points,ids}=fanShape(kind),at=p=>[24+18*p[0],25+18*p[1]],O=at([0,0]);
 let s=poly(points.map(at),'style="fill:currentColor;fill-opacity:.05;stroke-width:.25"');
 for(const i of ids)if(!solution||!(kind===1?[1,5]:[0,1]).includes(i))s+=solution?dotted(O,at(v[i])):seg(O,at(v[i]));
 if(solution&&kind){
  // 接点は円中心からくぼみの二辺への垂足。冊子同様、円を拡大して示す。
  const realRadius=18/side*difference*Math.sqrt(3)/2,r=realRadius*((kind===1?12:9)/realRadius),angle=kind===1?Math.PI*2/3:Math.PI/3,bis=kind===1?0:-Math.PI/6;
  const C=[r/Math.sin(angle/2)*Math.cos(bis),r/Math.sin(angle/2)*Math.sin(bis)],cc=[O[0]+C[0],O[1]+C[1]],rays=kind===1?[v[1],v[5]]:[v[1],v[0]];
  const feet=rays.map(u=>{const t=C[0]*u[0]+C[1]*u[1];return [O[0]+t*u[0],O[1]+t*u[1]];});
  if(kind===2){
   // 接点までの二辺には細い実線を残さず、太い破線だけを描く。
   s=poly(points.map(at),'style="fill:currentColor;fill-opacity:.05;stroke:none"')+`<path d="M${v.slice(1).concat([v[0]]).map(at).join('L')}"/>`+seg(feet[0],at(v[1]))+seg(feet[1],at(v[0]));
   for(const i of [2,3,4,5])s+=dotted(O,at(v[i]));
   s+=poly([O,cc,feet[1]],'style="fill:url(#rollDots);stroke:none"');
  }
  s+=`<circle cx="${cc[0]}" cy="${cc[1]}" r="${r}"/>`+dotted(O,cc);
  feet.forEach(f=>{s+=seg(cc,f)+rightAngle(f,O,cc,1)+heavy(O,f,kind===2)+`<circle cx="${f[0]}" cy="${f[1]}" r=".55" style="fill:currentColor"/>`;});
  s+=`<circle cx="${cc[0]}" cy="${cc[1]}" r=".55" style="fill:currentColor"/>`+T(cc[0]+1,cc[1]-2,'P','start',3);
  if(kind===1){
   feet.forEach((f,i)=>s+=T((O[0]+f[0])/2-2.5,(O[1]+f[1])/2+(i?3:-1),'①','middle',3));
   s+=T((O[0]+cc[0])/2, O[1]-1,'②','middle',2.6);
  }else{
   feet.forEach((f,i)=>s+=squareNum((cc[0]+f[0])/2+(i?3:1.7),(cc[1]+f[1])/2+(i?0:-1.7),'1'));
   s+=squareNum(O[0]+(cc[0]-O[0])*.66-1.4,O[1]+(cc[1]-O[1])*.66-1.4,'2');
  }
  s=T(3,5,'図'+kind,'start',3)+s;
 }
 return svg(57,49,(solution?'<rect x="0" y="0" width="53" height="49" style="fill:white;stroke:none"/>':'')+`<defs><pattern id="rollDots" width="1.5" height="1.5" patternUnits="userSpaceOnUse"><circle cx=".7" cy=".7" r=".15" style="fill:currentColor;stroke:none"/></pattern></defs>`+s);
}
function angleMark(O,A,B,r){
 const point=P=>{const d=sub(P,O),h=Math.hypot(...d);return O.map((v,i)=>v+r*d[i]/h);},a=point(A),b=point(B),turn=cross(sub(A,O),sub(B,O))>0?1:0;
 return `<path d="M${a}A${r} ${r} 0 0 ${turn} ${b}"/>`;
}
function overlapRoll(){
 // 二つの30°・60°・90°三角形。BD=1、AD=2、BC=√3とした実座標。
 const A=[4,35],B=[49,35],C=[49,35-15*Math.sqrt(3)],D=[34,35];
 return svg(57,41,T(3,4,'図3','start',3)+seg(A,C)+seg(C,B)+seg(D,C)
  +heavy(A,B,true)+heavy(D,B)+rightAngle(B,A,C,1.5)+angleMark(A,B,C,4)+angleMark(C,A,D,5)+angleMark(C,D,B,8)+angleMark(D,B,C,4)
  +T(24,33,'ア＝②','middle',3)+T(46.2,33,'①','middle',3)
  +squareNum(53,23,'1')+squareNum(24,18,'2')+T(39,23,'②','middle',3)
  +T(12,33,'30°','middle',2.7)+T(42.5,17.5,'30°','middle',2.7)+T(46,23.5,'30°','middle',2.7)+T(41.2,31,'60°','middle',2.7));
}
TPL.k2c3={round:12,level:'C',no:3,field:'平面図形',name:'図形に沿って動く円',src:'夏期第2回 レベルC [3]',subs:1,book:{s:10,d:1.5},bookAns:[65.5],pool(){const out=[];for(const s of [6,12,18,24])for(const d of [s/6,s/4])out.push({s,d});return out;},ans({s,d}){return [7*s-3*d];},
 make(g){const {s,d}=g,[a]=this.ans(g);return [[
 lead(30,130,3,`図形${maru('ア')}，図形${maru('イ')}，図形${maru('ウ')}は1辺の長さが${s}cmの正三角形をそれぞれ6個，4個，5個合わせてできた図形です．これら3つの図形と，円Pがあります．円Pを図形${maru('ア')}の周にそって離れることなくその外側を一周させたとき，中心が動いてできる線のうちの直線部分の長さと，円Pを図形${maru('イ')}の周にそって離れることなくその外側を一周させたとき，中心が動いてできる線のうちの直線部分の長さとの差は${d}cmでした．円Pを図形${maru('ウ')}の周にそって離れることなくその外側を一周させたとき，中心が動いてできる線のうち，直線部分の長さは何cmですか．`),
 ...[0,1,2].map((v,i)=>raw(10+i*44,116,44,43,caption(maru('アイウ'[i]))+rollFig(v).replace('width:57mm;height:49mm','width:44mm;height:37.82mm'))),
 ],[
 box(14,22,130,219,`<div style="margin-left:55mm;width:68mm">図形${maru('ア')}の直線部分は<br>${s}×6＝${s*6}cmです。<br>図形${maru('イ')}は${s}×6から，図1のくぼみの太い実線部分を引きます。<br>この部分が①×2＝②＝${d}cmです。<br><br>図形${maru('ウ')}は${s}×7から，図2の太い破線の部分を引きます。<br>接する部分を拡大して考えます。<br>直角三角形はいずれも正三角形を二等分した30°，60°，90°の三角形です。辺の比は1：2です。<br>2つを重ねて描くと右下の図になります。<br>アの部分が②なので，太い破線の部分は2＋1＝③です。<br>②＝${d}cmより，<br>③＝${d}×${fr(3,2)}＝${dec(d*1.5)}cm<br>求める答えは，<br>${s}×7−${dec(d*1.5)}×2<br>＝${U(a+'cm')}<br>${overlapRoll()}</div>`,
 [0,1,2].map((v,i)=>`<div style="position:absolute;left:2mm;top:${10+i*66}mm">${rollFig(v)}</div>`).join('')+`<div class="sol" style="position:absolute;left:2mm;top:76mm;padding:0">${rollFig(1,true,s,d)}<!--sol--></div><div class="sol" style="position:absolute;left:2mm;top:142mm;padding:0">${rollFig(2,true,s,d)}<!--sol--></div>`),ans(21,242,31,14,'答','cm',a),
 ]];}
};
function hexData(a,b){const z=Math.sqrt(3)/2,A=[-.5,-z],B=[-1,0],C=[-.5,z],D=[.5,z],E=[1,0],F=[.5,-z],part=(u,v)=>u.map((x,i)=>(b*x+a*v[i])/(a+b)),K=part(A,F),J=part(F,E),I=part(D,C),H0=part(C,B),G=part(B,A),S=part(E,D);return {A,B,C,D,E,F,K,J,I,H:H0,G,S,P:ix(G,I,H0,K),Q:ix(G,J,H0,K),R:[0,-2*z]};}
function hexFig(a,b,mode=0){const p=hexData(a,b),at=v=>[37+31*v[0],mode===1?58+31*v[1]:33+31*v[1]],q=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,at(v)]));let s=poly('ABCDEF'.split('').map(k=>q[k]),'class="b"')+seg(q.G,q.I)+seg(q.G,q.J)+seg(q.H,q.K);
 if(mode===1)s+=seg(q.R,q.G,'d')+seg(q.R,q.J,'d');if(mode===2)s+=poly([q.G,q.I,q.J])+poly([q.K,q.H,q.S]);
 const off={A:[-1,-2],B:[-3,1],C:[-1,4],D:[1,4],E:[3,1],F:[1,-2],G:[-3,-1],H:[-3,3],I:[0,4],J:[3,1],K:[0,-3],P:[3,4],Q:[-3,-4],R:[0,-2],S:[4,2]};
 for(const name of [...'ABCDEFGHIJKPQ'.replace('L',''),...(mode===1?['R']:[]),...(mode===2?['S']:[])])if(q[name]){const v=q[name],o=off[name];s+=T(v[0]+o[0],v[1]+o[1],name,'middle',mode?3.9:3);}
 if(mode===1)for(const [u,v,dx,t] of [['R','A',-2.8,a+b],['R','F',2.8,a+b],['A','G',2.4,b],['F','J',-2.4,a]])s+=T((q[u][0]+q[v][0])/2+dx,(q[u][1]+q[v][1])/2+1.2,t,'middle',3.6);
 return svg(75,mode===1?91:65,s);
}
TPL.k2t1={round:12,level:'C',no:1,field:'平面図形',name:'六角形の中の交点',src:'夏期第2回 チャレンジテストⅡ [1]',subs:2,book:{a:2,b:1},bookAns:['11/54','7/162'],pool(){return [[1,1],[3,1],[4,1],[3,2],[4,3],[5,3],[5,2],[5,4]].map(([a,b])=>({a,b}));},ans({a,b}){const A=a*a+3*a*b+b*b,D=6*(a+b)**2;return [mixed(A,D),mixed(D-3*A,9*D)];},
 make(g){const {a,b}=g,[v,w]=this.ans(g),u=a+b,N=u*u,D=(a+2*b)*(2*a+b),diff=D-N,full=6*N;return [[
 lead(30,58,1,`右図のような正六角形ABCDEFがあります．各辺上に，<br>AK：KF＝FJ：JE<br>＝DI：IC＝CH：HB<br>＝BG：GA＝${a}：${b}<br>となる点があり，直線GIとHKの交点をP，直線GJとHKの交点をQとします．次の問いに答えなさい．`),raw(75,30,75,65,hexFig(a,b)),
 txt(14,124,130,'(1) 四角形AGJFの面積は正六角形ABCDEFの面積の何倍ですか．'),
 box(14,142,130,72,`<div class="rt">${hexFig(a,b,1).replace('width:75mm;height:91mm','width:54mm;height:65.52mm')}</div>右のように角出しをして正三角形を作り，三角形RAFと三角形RGJの面積の比を求めます。<br>RAF＝RGJ×${fr(u,a+2*b)}×${fr(u,2*a+b)}<br>＝RGJ×${fr(N,D)}<br>RAF：AGJF＝${N}：${D}−${N}<br>＝${N}：${diff}<br>正六角形はRAFの6倍なので，<br>${diff}÷（${N}×6）＝${U(disp(v)+'倍')}`),ans(105,215,31,14,'答','倍',v),
 ],[
 txt(14,22,130,'(2) 三角形GPQの面積は正六角形ABCDEFの面積の何倍ですか．'),box(14,40,130,127,`<div class="rt">${hexFig(a,b,2).replace('width:75mm;height:65mm','width:52mm;height:45.07mm')}</div>辺を${a}：${b}に分けるもう1点Sを付け加え，1点おきに直線で結ぶと，合同な正三角形が2つ現れます。<br>これから，三角形GPQの面積は正三角形GIJ（＝正三角形KHS）の${fr(1,9)}とわかります。<div style="clear:both"></div>また，正六角形と正三角形GIJの面積の比は，(1)より，<br>${full}：（${full}−${diff}×3）＝${full}：${full-3*diff}<br>以上より，三角形GPQは正六角形の<br>${fr(full-3*diff,full)}×${fr(1,9)}＝${U(disp(w)+'倍')}`),ans(19,168,32,15,'答','倍',w),
 ]];}
};
function circlePanel(type,size=40,id='k2panel'){
 const k=size,at=(x,y)=>[x*k,y*k],circle=(x,y,r)=>`<circle cx="${x*k}" cy="${y*k}" r="${r*k}"/>`,disk=(x,y,r)=>`M${(x-r)*k} ${y*k}a${r*k} ${r*k} 0 1 0 ${2*r*k} 0a${r*k} ${r*k} 0 1 0 ${-2*r*k} 0Z`,square=`M0 0H${k}V${k}H0Z`,small=[.25,.75].flatMap(x=>[.25,.75].map(y=>disk(x,y,.25))).join(' '),corner=`M0 0H${k/4}A${k/4} ${k/4} 0 0 0 0 ${k/4}Z`;
 let s='';
 if(type==='one'||type==='four')s+=`<path d="${square} ${type==='one'?disk(.5,.5,.5):small}" style="fill:currentColor;fill-rule:evenodd;stroke:none"/>`;
 if(type==='crescent')s+=`<path d="M${k/4} 0H${k/2}A${k/2} ${k/2} 0 0 0 0 ${k/2}V${k/4}A${k/4} ${k/4} 0 0 1 ${k/4} 0Z" style="fill:currentColor;stroke:none"/>`;
 if(type==='corner')s+=`<path d="${corner}" style="fill:currentColor;stroke:none"/>`;
 if(type==='three')s+=`<path d="M0 0H${k/2}V${k/2}H0Z ${disk(.25,.25,.25)} ${corner}" style="fill:currentColor;fill-rule:evenodd;stroke:none"/>`;
 if(type==='middle')s+=`<defs><clipPath id="${id}"><rect x="${k/4}" y="${k/4}" width="${k/2}" height="${k/2}"/></clipPath></defs><path clip-path="url(#${id})" d="${square} ${small}" style="fill:currentColor;fill-rule:evenodd;stroke:none"/>`;
 s+=poly([at(0,0),at(1,0),at(1,1),at(0,1)]);
 if(type==='one')s+=circle(.5,.5,.5);else{for(const x of [.25,.75])for(const y of [.25,.75])s+=circle(x,y,.25);if(type!=='four'&&type!=='middle')s+=circle(.5,.5,.5);if(type!=='crescent'&&type!=='four')s+=L(k/2,0,k/2,k)+L(0,k/2,k,k/2);}
 return svg(size,size,s);
}
TPL.k2t2={round:12,level:'B',no:2,field:'平面図形',name:'円とぬりつぶした部分',src:'夏期第2回 チャレンジテストⅡ [2]',subs:3,hide:['order'],book:{s:4,order:0},bookAns:[3.44,3.44,'ウ'],pool(){const out=[];for(const s of [6,8,10,12])for(const order of [0,1,2])out.push({s,order});return out;},ans({s,order}){return [dec(s*s-(s/2)**2*3.14),dec(s*s-4*(s/4)**2*3.14),'アイウ'[(5-order)%3]];},
 make(g){const {s,order}=g,[a,b,c]=this.ans(g),types=['corner','middle','three'],correct=(5-order)%3,corner=(3-order)%3;return [[
 lead(30,130,2,'次の問いに答えなさい．'),
 txt(14,40,103,`(1) 図1のように，1辺の長さが${s}cmである正方形の中に半径${s/2}cmの円が1つあります．このとき，ぬりつぶした図形の面積は何${cm2}ですか．`),raw(121,38,28,34,caption('図1')+circlePanel('one',28)),
 box(14,74,130,42,`${s}×${s}−${s/2}×${s/2}×3.14＝${U(a+cm2)}`),ans(95,117,38,14,'答',cm2,a),
 txt(14,140,103,`(2) 図2のように，1辺の長さが${s}cmである正方形の中に半径${s/4}cmの円が4つあります．このとき，ぬりつぶした図形の面積は何${cm2}ですか．`),raw(121,142,28,34,caption('図2')+circlePanel('four',28)),
 box(14,181,130,48,`${s}×${s}−${s/4}×${s/4}×3.14×4＝${U(b+cm2)}`),ans(95,230,38,14,'答',cm2,b),
 ],[
 txt(14,22,130,'(3) ぬりつぶした図形の面積が図3と等しいものを，次の図アから図ウの中から1つ選びなさい．また，選んだ図形の面積が図3と等しくなる理由を説明しなさい．'),
 raw(32,58,43,49,caption('図3')+circlePanel('crescent',43)),raw(87,58,43,49,caption('図ア')+circlePanel(types[order%3],43,'k2ta')),
 raw(32,116,43,49,caption('図イ')+circlePanel(types[(1+order)%3],43,'k2ti')),raw(87,116,43,49,caption('図ウ')+circlePanel(types[(2+order)%3],43,'k2tu')),
 ans(35,170,20,14,'答 図形','',c),box(14,188,130,93,`<div style="padding-top:8mm">「和と差」という観点と，(1)(2)からの誘導を使います。<br>図3と図${'アイウ'[corner]}のぬりつぶした図形を重ねる（和）と，図1の${fr(1,4)}の面積になります。<br>図${'アイウ'[correct]}と図${'アイウ'[corner]}のぬりつぶした図形を重ねる（和）と，図2の${fr(1,4)}の面積になります。<br>(1)(2)の答えはいずれも${a}${cm2}なので，図1の${fr(1,4)}と図2の${fr(1,4)}も等しい（差が0）とわかります。<br>共通の図${'アイウ'[corner]}を除くと，図3と${U('図'+c)}の面積は等しくなります。</div>`,'<div style="position:absolute;left:2.4mm;top:1.6mm;font-size:10.5pt">理由</div>'),
 ]];}
};

function boldQuestion(html){
 let inBold=0;
 return html.split(/(<[^>]*>)/).map(t=>{
  if(t.startsWith('<')){if(/^<b(?:\s|>)/.test(t))inBold++;if(/^<\/b>/.test(t))inBold--;return t;}
  return inBold?t:t.replace(/\(\d\)|[A-Z]+|[0-9]+(?:\.[0-9]+)?(?:cm)?|cm/g,m=>m[0]==='('?m:'<b>'+m+'</b>');
 }).join('')
  // 英字・数字の前後は、第1〜6回と同じく少しあける（「図1」はつめる）
  .replace(/([ぁ-んァ-ヶ一-龠々])<b>/g,(m,c)=>c==='図'?m:c+' <b>').replace(/(図<b>\d<\/b>)|(<\/b>(?:<sup>(?:<b>)?2(?:<\/b>)?<\/sup>)?)(?=[ぁ-んァ-ヶ一-龠々])/g,(m,z)=>z?m:m+' ')
  .replace(/(<span class="no">)<b>(\d)<\/b>/,'$1$2');
}
for(const key of ['k2b2','k2c3','k2t1','k2t2']){
 const make=TPL[key].make;
 TPL[key].make=function(g){return make.call(this,g).map(page=>page.map(html=>html.replace(/(<div class="tx"[^>]*>)([\s\S]*?)(<\/div>)/g,(_,open,text,close)=>open+boldQuestion(text)+close)));};
}
return TPL;
});
