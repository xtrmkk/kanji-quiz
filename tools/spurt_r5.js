/* 算数ラストスパート 第5回「『対称性』という視点」 */
(function(f){ if(typeof module !== 'undefined' && module.exports) module.exports=f; else (self.LS_ROUNDS=self.LS_ROUNDS||[]).push(f); })(function(H){
'use strict';
const {n,gcd,fr,cm2,U,disp,txt,box,ans,kotae,raw,lead,svg,T,L,circ,shikaku,arc}=H;
const TPL={};
const path=(ps,c='')=>`<path class="${c}" d="M${ps.join('L')}Z"/>`;
const dot=p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".65" class="f"/>`;
const sol=s=>`<div class="sol">${s}<!--sol--></div>`;
const inner=s=>s.replace('style="','style="position:absolute;');
const table=rs=>`<table style="border-collapse:collapse;width:100%;text-align:center">${rs.map(r=>'<tr>'+r.map(s=>`<td style="border:.2mm solid;padding:.6mm">${s}</td>`).join('')+'</tr>').join('')}</table>`;
const listAns=(x,y,w,vs)=>kotae(x-2.2,y,13.3)+raw(x,y,w,13.3,`<div class="ab" style="width:${w}mm;height:13.3mm">${vs.map(v=>`<b class="av">${disp(v)}</b>`).join('，')}</div>`);
const steps=N=>Array.from({length:Math.floor(N/2)},(_,i)=>i+1).filter(k=>gcd(k,N)===1);
function polygon(N,k=0,w=43){const r=w*.39,c=w/2,ps=Array.from({length:N},(_,i)=>[c+r*Math.sin(2*Math.PI*i/N),c-r*Math.cos(2*Math.PI*i/N)]);let s=k>1?path(ps,'d'):'';if(k){let p=0;do{const j=(p+k)%N;s+=L(...ps[p],...ps[j]);p=j;}while(p);}s+=ps.map(dot).join('');return svg(w,w,s);}
/* [1] 描画の9角形は固定。後半の頂点数と探索範囲を変える。 */
TPL.a51={round:5,level:'A',no:1,field:'数の性質',name:'正多角形の頂点を結ぶ',src:'第5回 レベルA [1]',subs:3,sep:['','','，'],
 book:{N:28,M:15},bookAns:['図',6,[7,9,14]],
 pool(){const o=[];for(const N of [16,18,20,22,24,26,30,32,36,40])for(const M of [14,16,17,18,19,20])o.push({N,M});return o;},
 ans({N,M}){return ['図',steps(N).length,Array.from({length:M-2},(_,i)=>i+3).filter(k=>steps(k).length===3)];},
 make(g){const {N,M}=g,[a,b,c]=this.ans(g);let dots='',draw='';[1,2,3,4].forEach((k,i)=>{const x=8+i%2*60,y=3+Math.floor(i/2)*52;dots+=`<g transform="translate(${x},${y})">${polygon(9,0,48).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`;if(k!==3)draw+=`<g transform="translate(${x},${y})">${polygon(9,k,48).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`;});return [[
 lead(30,140,1,'正 <b>n</b> 角形の <b>n</b> 個の頂点を，次の①，②のきまりにしたがって次々に結んで図形を作ります．'),
 txt(24,47,130,'① 頂点と頂点を結んだまっすぐな線は，その長さがすべて同じになるようにする．<br>② すべての頂点を結んで，最後は初めの頂点にもどる．'),
 txt(14,73,140,'例えば，<b>n＝6</b> のとき，頂点 <b>A</b> から始めて，頂点を <b>1</b> 個ごとに結ぶと図形アが，<b>2</b> 個ごとでは図形イが，<b>3</b> 個ごとでは図形ウができますが，①，②の条件に合うものは図形アのみです．'),
 ...[1,2,3].map((k,i)=>raw(22+i*44,109,43,48,svg(43,48,T(21,4,'図形'+'アイウ'[i],'middle',3.4)+`<g transform="translate(0,6)">${polygon(6,0).replace(/^<svg[^>]*>|<\/svg>$/g,'').replace('</g>','')}</g>`+`<g transform="translate(0,6)">${polygon(6,k).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`+T(21,9,'A','middle',3.2)))),
 txt(14,159,140,'(1) <b>n＝9</b> のときにできる図形をかきなさい．解答欄は，すべて使うとは限りません．'),
 kotae(27.8,173,108)+box(30,173,130,108,'',inner(raw(0,0,130,108,svg(130,108,`${dots}`)))+`<div class="sol" style="padding:0;position:absolute;left:0;top:0;width:130mm;height:106mm">${svg(130,106,`${draw}`)}<!--sol--></div><b class="av" style="position:absolute;right:2mm;bottom:1mm;font-size:9pt">図</b>`),
 raw(162.5,174,37,104,`<div class="sol" style="padding:0">${polygon(9,3,36)}3個先では三角形になり，全部の頂点を通りません。<br>5個先は4個先，6個先は3個先と同じ図です。逆向きに結ぶと同じなので，1〜4個先だけ調べます。条件に合うのは1，2，4個先の3図です。<!--sol--></div>`),
 ],[
 txt(14,18,140,`(2) <b>n＝${N}</b> のとき，何種類の図形ができますか．`),
 box(14,27,130,91,`反対向きに結ぶと同じ図形になるので，1個先から${Math.floor(N/2)}個先までを調べます。<br>頂点の数と，結んでいく頂点の間かくが互いに素でなければ，途中で最初の頂点にもどり，すべての頂点を通りません。<br>${N}と互いに素になる間かくは，${steps(N).join('，')}の${U(b+'種類')}です。<br><span class="hs">※ 互いに素とは，公約数が1だけであることです。</span>`),ans(108,120,29.5,13.3,'答','種類',b),
 txt(14,140,140,`(3) <b>n</b> が <b>3</b> 以上 <b>${M}</b> 以下の中で，<b>3</b> 種類の図形ができる <b>n</b> の値をすべて求めなさい．`),
 box(14,157,130,104,`nと間かく（nの半分の数以下まで）を，n＝3から順に調べます。<br>${table(Array.from({length:Math.ceil((M-2)/2)},(_,i)=>[3+i,steps(3+i).join('，'),...(3+i+Math.ceil((M-2)/2)<=M?[3+i+Math.ceil((M-2)/2),steps(3+i+Math.ceil((M-2)/2)).join('，')]:['',''])]))}<br>間かくが3種類になるのは ${U(c.join('，'))} です。`),listAns(55,263,90,c)
 ]];}
};
/* 垂直二等分線で領域を切り出す。手書きの線は使わない。 */
function clip(poly,A,B){const dx=B[0]-A[0],dy=B[1]-A[1],d=(B[0]**2+B[1]**2-A[0]**2-A[1]**2)/2,f=p=>p[0]*dx+p[1]*dy-d;const out=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],u=f(p),v=f(q);if(u<=1e-8)out.push(p);if((u<0&&v>0)||(u>0&&v<0)){const t=u/(u-v);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}});return out;}
const tri=[[1,0],[0,Math.sqrt(3)],[2,Math.sqrt(3)]];
const ell=[[0,0],[0,1],[1,1],[1,2],[2,2],[2,0]];
const bran=[[0,1],[ -Math.sqrt(3)/2,.5],[-Math.sqrt(3),1],[-Math.sqrt(3)/2,1.5],[-Math.sqrt(3)/2,2.5],[0,2],[Math.sqrt(3)/2,2.5],[Math.sqrt(3)/2,1.5],[Math.sqrt(3),1],[Math.sqrt(3)/2,.5]];
function territory(ps,labels,w=60,solution=false,nest=-1,dims=0){const minx=Math.min(...ps.map(p=>p[0])),maxx=Math.max(...ps.map(p=>p[0])),maxy=Math.max(...ps.map(p=>p[1])),miny=Math.min(...ps.map(p=>p[1]));const k=(w-14)/(maxx-minx),p=ps.map(([x,y])=>[7+(x-minx)*k,7+(y-miny)*k]),height=(maxy-miny)*k+17;let s='<defs><pattern id="r5h" width="1.5" height="1.5" patternUnits="userSpaceOnUse"><path d="M-1 -1L3 3"/></pattern></defs>';
 if(solution)p.forEach((a,i)=>{let region=p;for(const b of p)if(b!==a)region=clip(region,a,b);s+=path(region).replace('/>',' style="fill:'+(nest===i?'url(#r5h)':'none')+'"/>');});
 s+=path(p,'b');
 const offsets=ps===bran?[[0,-3],[0,-2],[-3,1],[-3,3],[0,5],[0,5],[0,5],[3,3],[3,1],[0,-2]]:ps===ell?[[-2,-2],[-3,3],solution?[-3,4]:[3,-1],[0,5],[2,5],[2,-2]]:[[0,-2],[-2,4],[2,4]];
 p.forEach((a,i)=>s+=T(a[0]+offsets[i][0],a[1]+offsets[i][1],labels[i],'middle',3.2));
 if(ps===ell&&!solution)for(const i of [0,1,3,4,5]){const a=p[i],prev=p[(i+5)%6],next=p[(i+1)%6],u=[Math.sign(prev[0]-a[0])*2,Math.sign(prev[1]-a[1])*2],v=[Math.sign(next[0]-a[0])*2,Math.sign(next[1]-a[1])*2];s+=`<path d="M${a[0]+u[0]} ${a[1]+u[1]}l${v[0]} ${v[1]}l${-u[0]} ${-u[1]}"/>`;}
 if(solution&&ps===ell){for(const x of [.5,1,1.5])s+=L(7+x*k,7,7+x*k,7+(x<1?1:2)*k,'d');for(const y of [.5,1,1.5])s+=L(7+(y>1?1:0)*k,7+y*k,7+2*k,7+y*k,'d');}
 if(solution&&ps===bran){for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)for(let l=j+1;l<ps.length;l++){const ids=[i,j,l];if(ids.every((a,q)=>Math.abs(Math.hypot(ps[a][0]-ps[ids[(q+1)%3]][0],ps[a][1]-ps[ids[(q+1)%3]][1])-1)<1e-6)){const center=[(p[i][0]+p[j][0]+p[l][0])/3,(p[i][1]+p[j][1]+p[l][1])/3];for(let q=0;q<3;q++){const a=p[ids[q]],b=p[ids[(q+1)%3]];s+=L(...a,...b,'d')+L(...a,...center,'d')+L((a[0]+b[0])/2,(a[1]+b[1])/2,...center,'d');}}}}
 if(solution&&ps===tri){const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];for(let i=0;i<3;i++)s+=L(...p[i],...mid(p[(i+1)%3],p[(i+2)%3]));}

 if(solution&&ps===bran){
 // 各単位正三角形を6分割した小三角形の重心に原本の印を置く。
 for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)for(let l=j+1;l<ps.length;l++){
 const ids=[i,j,l];if(!ids.every((a,q)=>Math.abs(Math.hypot(ps[a][0]-ps[ids[(q+1)%3]][0],ps[a][1]-ps[ids[(q+1)%3]][1])-1)<1e-6))continue;
 const c=[(p[i][0]+p[j][0]+p[l][0])/3,(p[i][1]+p[j][1]+p[l][1])/3];
 for(let q=0;q<3;q++){const a=p[ids[q]],mark={0:'○',1:'△',2:'□'}[ids[q]];if(!mark)continue;
 for(const v of [p[ids[(q+1)%3]],p[ids[(q+2)%3]]])s+=T((a[0]+(a[0]+v[0])/2+c[0])/3,(a[1]+(a[1]+v[1])/2+c[1])/3+1,mark,'middle',2.8);
 }}
 }
 if(dims&&ps===ell)s+=arc(...p[0],...p[5],-4,2*dims+'cm')+arc(...p[0],...p[1],4,dims+'cm')+arc(...p[1],...p[2],-4,dims+'cm')+arc(...p[2],...p[3],4,dims+'cm');
 if(!solution&&ps===tri)s+=dot([p[1][0]+k*.55,p[1][1]-k*.47])+T(p[1][0]+k*.62,p[1][1]-k*.4,'イ','start',3.2);
 if(!solution&&ps===ell)s+=dot([7+1.25*k,7+.6*k])+T(9+1.25*k,9+.6*k,'ウ','start',3.2);
 return svg(w,height,s);}
// 原本の図ア〜エ：各辺を1辺とする正方形と，Jを頂点とする4分の1。
function territoryParts(){const J=[1,1],ends=[[1,2],[2,2],[0,0],[0,1]];
 return svg(46,67,ends.map((e,i)=>{const x=2+(i%2)*23,y=7+Math.floor(i/2)*36,k=7,pt=p=>[x+p[0]*k,y+p[1]*k],v=[e[0]-1,e[1]-1],u=i<2?[v[1],-v[0]]:[-v[1],v[0]],poly=[J,e,[e[0]+u[0],e[1]+u[1]],[1+u[0],1+u[1]]],small=poly.map(p=>[(p[0]+1)/2,(p[1]+1)/2]);return T(x+8,3+Math.floor(i/2)*31,'図'+'アイウエ'[i],'middle',3)+path(ell.map(pt))+path(poly.map(pt))+path(small.map(pt)).replace('/>',' style="fill:url(#r5parts)"/>')+T(pt(J)[0]-1,pt(J)[1]+3.4,'J','end',3);}).join('')+'<defs><pattern id="r5parts" width="1.2" height="1.2" patternUnits="userSpaceOnUse"><path d="M0 0L1.2 1.2"/></pattern></defs>');}
TPL.a52={round:5,level:'A',no:2,field:'平面図形',name:'虫のテリトリー',src:'第5回 レベルA [2]',subs:3,sep:['，','','，'],
 book:{S:120,d:6,V:720},bookAns:[['F',40],45,[120,60,30,120,30,120,30,120,30,60]],
 pool(){const o=[];for(const S of [90,150,180])for(const d of [4,8,10])for(const V of [480,960,1200])o.push({S,d,V});return o;},
 ans({S,d,V}){return [['F',S/3],d*d*5/4,[8,4,2,8,2,8,2,8,2,4].map(k=>V*k/48)];},
 make(g){const {S,d,V}=g,[a,b,c]=this.ans(g);return [[
 lead(30,140,2,'次のような習性をもつ飛ばない虫を何匹か捕まえました．'),
 txt(14,39,79,'【習性】<br>辺で囲まれた図形を底面とする水そうに入れられると，入れられた場所から最も近い頂点までまっすぐ歩き，そこに巣を作る．巣から歩き出したときは，その巣が常に最も近い頂点となる範囲だけを動きまわる．'),
 txt(102,40,40,'【図1】'),raw(102,47,48,51,svg(48,51,'<defs><pattern id="r5ex" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0L2 2"/></pattern></defs><path d="M7 7H43V43H7Z M7 25H25V43H7Z"/><path d="M7 25H25V43H7Z" style="fill:url(#r5ex)"/>'+T(6,5,'A')+T(44,5,'D')+T(5,47,'B')+T(44,47,'C')+T(16,31,'ア')+arc(7,7,7,43,5,'12cm')+arc(7,43,43,43,5,'12cm'))),
 txt(14,103,140,'例えば，図<b>1</b>の正方形 <b>ABCD</b> の地点アに置いた虫は頂点 <b>B</b> に巣を作り，動きまわる範囲は斜線部分になります．この範囲をテリトリーと呼びます．虫や巣の大きさは考えません．'),
 txt(14,128,78,`(1) 図<b>2</b>の面積が <b>${S}${cm2}</b> の正三角形 <b>EFG</b> を底面とする水そうの地点イに虫を置いたとき，どの頂点に巣を作りますか．また，その虫のテリトリーの面積は何 <b>${cm2}</b> ですか．`),txt(100,126,40,'【図2】'),raw(100,131,62,58,territory(tri,'EFG',62)),
 kotae(38,171,28.3)+ans(54,171,24,13.3,'頂点','',a[0]),ans(54,186,24,13.3,'面積',cm2,a[1]),

 raw(14,203,86,26,`<div class="tx" style="line-height:5.6mm">(2) 図<b>3</b>は <b>1</b> 辺 <b>${d}cm</b> の正方形を <b>3</b> つ組み合わせた，<b>H，I，J，K，L，M</b> の <b>6</b> 個の頂点をもつ水そうの底面です．地点ウに置いた虫のテリトリーの面積は何 <b>${cm2}</b> ですか．</div>`),txt(103,201,40,'【図3】'),raw(103,207,54,65,territory(ell,'HIJKLM',54,false,-1,d)),
 box(14,230,86,36,`巣を作るのは頂点Jです。次のページの図ア〜エは，JK，JL（JM），JH，JIを1辺とする正方形の4分の1です。4図を重ねると図オの斜線部分になり，等しい辺が${d/2}cmの直角二等辺三角形10個分です。<br>${d/2}×${d/2}÷2×10＝${U(b+cm2)}`),ans(54,268,29.5,13.3,'答',cm2,b),
 raw(152,112,47,86,`<div class="sol" style="padding:0">${territory(tri,'EFG',44,true,1)}辺の中点と向かいの頂点を結ぶと6等分されます。巣はF，面積は${S}×${fr(2,6)}＝${a[1]}${cm2}です。<!--sol--></div>`),
 ],[
 txt(14,18,140,`(3) 図<b>4</b>は <b>8</b> つの合同な正三角形をつなげた，<b>N，O，P，Q，R，S，T，U，V，W</b> の <b>10</b> 個の頂点をもつ水そうの底面で，面積は <b>${V}${cm2}</b> です．各頂点に <b>1</b> 匹ずつ虫を置きました．それぞれの虫のテリトリーの面積は何 <b>${cm2}</b> ですか．`),
 txt(29,57,40,'【図4】'),raw(29,63,95,66,territory(bran,'NOPQRSTUVW',95)),
 box(14,131,130,66,`(1)の結果を活用し，8つの正三角形をそれぞれ6等分すると，上の図のように全部で6×8＝48か所になります。<br>${V}÷48＝${V/48}${cm2}が1か所の面積です。<br>Oのテリトリー（△）は4か所分，P（□）は2か所分，N（○）は8か所分です。<br>図全体の対称性からOとW，PとVとRとT，QとSとUとNのテリトリーがそれぞれ等しいので，答えは下のようになります。`),
 kotae(22,200,73.3),...c.map((v,i)=>ans(42+i%2*66,200+Math.floor(i/2)*15,24,13.3,'頂点 '+'NOPQRSTUVW'[i],cm2,v)),
 raw(152,40,47,121,`<div class="sol" style="padding:0">${territoryParts()}図オ${territory(ell,'HIJKLM',44,true,2)}<!--sol--></div>`),
 raw(29,63,95,66,`<div class="sol" style="padding:0">${territory(bran,'NOPQRSTUVW',95,true)}<!--sol--></div>`),
 ]];}
};
/* 点対称の中心と各頂点は長さから計算する。 */
function squares(A,B,w=63,complete=false,reserve=complete){const k=(w-12)/(A+B),d=A-B,ps=[[0,0],[A,0],[A,A],[0,A],[A,d],[A+B,d],[A+B,A]],P=[(A+B)/2,d/2],pt=p=>[6+p[0]*k,6+(p[1]+(reserve?B:0))*k];let s=path([ps[0],ps[1],ps[2],ps[3]])+path([ps[4],ps[5],ps[6],ps[2]]);s='';s+=path([ps[0],ps[1],ps[2],ps[3]].map(pt))+path([ps[4],ps[5],ps[6],ps[2]].map(pt))+L(...pt(ps[3]),...pt(ps[1]))+L(...pt(ps[6]),...pt([B,0]));if(reserve&&!complete){const q=[[0,-B],[A+B,-B],[A+B,A],[0,A]].map(pt);s+=path(q)+L(...q[0],...q[2])+L(...q[1],...q[3]);}if(complete){s='';const flip=p=>[2*P[0]-p[0],2*P[1]-p[1]];s+=path([ps[0],ps[1],ps[2],ps[3]].map(flip).map(pt),'b')+path([ps[4],ps[5],ps[6],ps[2]].map(flip).map(pt),'b');for(const p of ps)s+=L(...pt(p),...pt(flip(p)),'d');}if(!complete)s+=dot(pt(P))+T(pt(P)[0]-3,pt(P)[1]+1,'P','middle',3.4);return svg(w,(reserve?A+B:A)*k+13,s);}
TPL.b51={round:5,level:'B',no:1,field:'平面図形',name:'2つの正方形と点対称',src:'第5回 レベルB [1]',subs:3,sep:['','','，'],hide:['A','B'],
 book:{A:10,B:6.5},bookAns:['図',12.25,[10,6.5]],
 pool(){const o=[];for(let A=6;A<=15;A++)for(let t=8;t<=22;t++){const B=t/2;if(B<A&&B>A*.5&&!(A===10&&B===6.5))o.push({A,B});}return o.slice(0,100);},
 ans({A,B}){return ['図',+n((A-B)**2),[A,B]];},
 make(g){const {A,B}=g,[a,b,c]=this.ans(g),sum=A+B,S=A*A+B*B,d=A-B;return [[
 lead(30,73,1,`大小 <b>2</b> つの正方形を図のように辺をそろえて並べたところ，一辺の長さの合計は <b>${sum}cm</b>，面積の合計は <b>${S}${cm2}</b> になりました．次の問いに答えなさい．`),raw(93,34,63,50,squares(A,B)),
 txt(14,85,140,'(1) 大きい正方形の <b>1</b> つの対角線と，小さい正方形の <b>1</b> つの対角線を延長した線が交わった点を <b>P</b> とします．点 <b>P</b> を中心として，もとの <b>2</b> つの正方形を <b>180°</b> 回転した図形を解答らんにかきこみなさい．作図の線は消さずに残しなさい．'),
 box(14,118,130,88,'',inner(raw(6,3,67,68,squares(A,B,67,false,true)))+`<div class="sol" style="position:absolute;left:6mm;top:3mm;padding:0">${squares(A,B,67,true)}<!--sol--></div><div class="sol" style="position:absolute;left:78mm;top:3mm;width:50mm">もとの図形の頂点から対称の中心Pへ線を延ばし，反対側に同じ距離だけ離れた点をとります。点を順に結びます。<!--sol--></div><b class="av" style="position:absolute;right:2mm;bottom:2mm;font-size:9pt">図</b>`),
 txt(14,212,140,`(2) もとの <b>2</b> つの正方形と，(1)で作図した <b>2</b> つの正方形との間で，重なっている部分の面積は何 <b>${cm2}</b> ですか．`),
 box(14,229,130,36,`合わせると，1辺${sum}cmの正方形になります。重なった部分も正方形なので，<br>${S}×2−${sum}×${sum}＝${U(b+cm2)}`),ans(108,267,29.5,13.3,'答',cm2,b),
 ],[
 txt(14,18,140,'(3) 大小 <b>2</b> つの正方形の一辺は，それぞれ何 <b>cm</b> ですか．'),
 box(14,27,130,47,`${b}＝${d}×${d}なので，重なっている正方形の一辺は${d}cmです。これは大小の正方形の一辺の差です。和差算を用いると，<br>（${sum}＋${d}）÷2＝${U(A+'cm')}（大）<br>（${sum}−${d}）÷2＝${U(B+'cm')}（小）`),ans(48,77,29.5,13.3,'答 大','cm',A),ans(110,77,29.5,13.3,'小','cm',B)
 ]];}
};
/* 完全式の個数と最後に足す位置は，原本の誘導そのものなので固定。 */
const cat=[1,1,2,5,14,42,132];
function exprs(a,b){if(a===b)return [String(a)];const o=[];for(let j=a;j<b;j++)for(const l of exprs(a,j))for(const r of exprs(j+1,b))o.push(`(${l}+${r})`);return o;}
const expressionList=(a,b)=>exprs(a,b).map(s=>s.slice(1,-1)).join('<br>');
function finalExpressions(){return [1,4,2,3].map(j=>{const rows=[];for(const l of exprs(1,j))for(const r of exprs(j+1,5))rows.push(l+shikaku('＋')+r);return `<div style="margin-bottom:1.5mm;white-space:nowrap;font-size:8pt;line-height:5.4mm">${rows.join('<br>')}<br><span style="display:block;text-align:right">${rows.length}通り</span></div>`;}).join('');}
TPL.b52={round:5,level:'B',no:2,field:'場合の数',name:'完全式とかっこ',src:'第5回 レベルB [2]',subs:4,fixed:true,
 book:{},bookAns:[14,14,10,42],pool(){return [];},ans(){return [cat[4],cat[4],cat[2]*cat[3],cat[5]];},
 make(){return [[
 lead(30,140,2,'足し算は <b>2</b> つの数から <b>1</b> つの数を求める計算で，<b>3</b> つ以上の数を足すときには，<b>2</b> つの数の足し算を繰り返します．例えば <b>1＋2＋3</b> や <b>1＋2＋3＋4</b> を，かっこを用いて <b>2</b> つの数の足し算で表す方法は，次のようにそれぞれ <b>2</b> 通り，<b>5</b> 通りあります．'),
 txt(14,64,140,'たくさんの数を足す場合も考えて，「｛ ｝」や「［ ］」を使わず，（ ）だけを用います．<b>1＋(3＋2)</b> のように，足す数を並べかえることは考えません．'),
 raw(26,90,125,45,`<div style="display:flex;font-size:10.5pt;line-height:7mm"><div style="width:43mm">${expressionList(1,3)}</div><div>${expressionList(1,4)}</div></div>`),
 txt(14,137,140,'このような式を完全式と呼びます．次の式などは完全式ではありません．<br><b>1＋2＋3</b>（三つを足している）<br><b>1＋2＋3＋4</b>（四つを足している）<br><b>1＋(2＋3)＋4</b>（三つを足している）<br><b>(1＋2＋3)＋4</b>（かっこ内で三つを足している）'),
 txt(14,179,140,'(1) <b>1＋2＋3＋4＋5</b> には何通りの完全式がありますか．'),
 box(14,189,130,75,`最後に行う足し算の＋の位置で場合分けします。<br>左から1番目か4番目なら，4個の数を足す場合と同じなので5×2＝10通り。<br>左から2番目か3番目なら，2個と3個の数を足すので1×2×2＝4通り。<br>以上より，10＋4＝${U('14通り')}です。<br><span class="hs">※ 右の14式を，最後に足す＋の場所ごとに分けても確かめられます。</span>`),ans(108,267,29.5,13.3,'答','通り',14),
 raw(152,156,47,125,sol(finalExpressions())),
 ],[
 txt(14,18,140,'(2) <b>1＋2＋3＋4＋5＋6</b> の完全式のうち，<b>1＋(2＋(3＋(4＋(5＋6))))</b> のように，<b>1</b> がかっこに囲まれないものは全部で何通りありますか．'),
 box(14,44,130,32,'最後の＋が左から1番目なので，5個の数を足す場合の数と同じです。よって(1)と同じ，'+U('14通り')+'です。'),ans(108,78,29.5,13.3,'答','通り',14),
 txt(14,98,140,'(3) <b>1＋2＋3＋4＋5＋6＋7</b> の完全式のうち，<b>(1＋(2＋3))＋(4＋(5＋(6＋7)))</b> のように，<b>3</b> と <b>4</b> の間の＋がかっこに囲まれないものは全部で何通りありますか．'),
 box(14,125,130,33,'最後の＋が左から3番目の場合です。1＋2＋3を足す場合が2通り，4＋5＋6＋7を足す場合が5通りなので，<br>2×5＝'+U('10通り')+'です。'),ans(108,160,29.5,13.3,'答','通り',10),
 txt(14,180,140,'(4) <b>1＋2＋3＋4＋5＋6</b> には何通りの完全式がありますか．'),
 box(14,190,130,73,'最後の＋が左から1番目か5番目なら，5個の数を足す場合なので14×2＝28通り。<br>2番目か4番目なら，2個と4個なので1×5×2＝10通り。<br>3番目なら，3個と3個なので2×2＝4通り。<br>以上より，28＋10＋4＝'+U('42通り')+'です。'),ans(108,265,29.5,13.3,'答','通り',42)
 ]];}
};
/* ダイヤグラムの左右対称性。時間・距離を独立に替える。 */
function riverFig(t,h,r){const full=t+(2*h-r)*2/3,end=full*1.5+r,X=u=>10+u/(full+(full+t)/2+r)*114,Y=v=>66-v*55/full,C=t,D=[t,t],J=[t+2*h,t];let s=L(10,66,126,66)+L(10,11,126,11)+L(10,Y(C),126,Y(C))+T(9,68,'A町','end',3)+T(9,12,'B町','end',3)+T(9,Y(C)+1,'C','end',3);const poly=ps=>`<path d="M${ps.map(([x,y])=>[X(x),Y(y)]).join('L')}"/>`;s+=poly([[0,0],[full,full],[full+r,full],[end,0]])+poly([[t/2,0],[(full+t)/2,full],[(full+t)/2+r,full],[full+(full+t)/2+r,0]]);for(const [p,l] of [[[0,0],'A'],[[t/2,0],'B'],[D,'D'],[[(full+t)/2,full],'E'],[[(full+t)/2+r,full],'F'],[[full,full],'H'],[[full+r,full],'I'],[J,'J'],[[end,0],'K']])s+=T(X(p[0])+(l==='A'?-1.5:l==='B'?4:l==='K'?-3:l==='D'?-3:l==='J'?4:0),Y(p[1])+(p[1]===0?(l==='A'?-2:-1.3):l==='D'?-3:l==='J'?-1:-2),l,'middle',3.2);s+=T(X((t+h))-5,Y(t+h)-1,'G','middle',3.2)+L(X(t+h),6,X(t+h),67,'d')+L(X(t),Y(t),X(t),66,'d')+L(X(t+2*h),Y(t),X(t+2*h),66,'d')+T(X((full+t)/2+r/2),6,r+'分','middle',3)+T(X(full+r/2),6,r+'分','middle',3)+T(X(t+h)+3,Y(t)+5,'L','middle',3.2);s+=T(X(t*.8)+10,Y(t*1.1)-5,'Q','middle',3.2)+L(X(t*.8)+8,Y(t*1.1)-4,X(t*.8),Y(t*.6))+T(X(t*1.6)-7,Y(t*1.6)-5,'P','middle',3.2)+L(X(t*1.6)-5,Y(t*1.6)-4,X(t*1.6),Y(t*1.6))+arc(X(0),66,X(t),66,5,t+'分')+arc(X(t),66,X(t+h),66,5,n(h)+'分')+arc(X(t+h),66,X(t+2*h),66,5,n(h)+'分')+arc(X(t+2*h),66,X(end),66,5,t+'分');return svg(123,77,`<g transform="translate(-1,0) scale(.95,1)">${s}</g>`);}
TPL.c51={round:5,level:'C',no:1,field:'速さ',name:'川を往復するモーターボート',src:'第5回 レベルC [1]',subs:3,hide:['h'],sep:['，','',''],
 book:{D:3,t:20,h:32.5,r:5},bookAns:[[2,3],3,[1,35]],
 pool(){const o=[];for(const t of [16,20,24,28])for(const r of [4,6,8])for(const D of [2.4,3.6,4.8]){const h=(3*t+r)/2,full=3*t,total=full*1.5+r;if(total%1===0&&D*60/full<=6&&Math.abs(D*60/full*10-Math.round(D*60/full*10))<1e-8)o.push({D,t,h,r});}return o;},
 ans({D,t,r}){const total=4.5*t+r;return [[2,3],+n(D*60/(3*t)),[Math.floor(total/60),total%60]];},
 make(g){const {D,t,h,r}=g,[a,b,c]=this.ans(g),full=3*t,down=full/2,hm=x=>Number.isInteger(x)?`${x}分`:`${Math.floor(x)}分30秒`;return [[
 lead(30,140,1,`ある川に沿った下流の <b>A</b> 町と上流の <b>B</b> 町の間を往復する <b>2</b> 台のモーターボート <b>P，Q</b> があります．<b>AB</b> 間は <b>${D}km</b> です．<b>P</b> が <b>A</b> 町から <b>B</b> 町へ出発して <b>${t}分</b> 後に，後から出発した <b>Q</b> に途中の <b>C</b> 地点で追い抜かれました．その <b>${hm(h)}</b> 後に川を下ってくる <b>Q</b> に出会いました．<b>Q</b> は <b>B</b> 町で <b>${r}分</b> 休んだ後，出発しようとした直後にエンジンが故障し，流れにまかせて下っていました．その後，<b>P</b> は <b>B</b> 町で <b>${r}分</b> 休み，静水時の速さを上りの半分に落として下ると，上りの途中で出会ってから <b>${hm(h)}</b> 後に，流される <b>Q</b> を先ほどの <b>C</b> 地点で追い抜きました．`),
 txt(14,119,140,'(1) <b>P</b> と <b>Q</b> が上っているときの静水時の速さは，それぞれ流れの速さの何倍ですか．'),
 box(14,137,130,124,`ダイヤグラムをかいて可視化します。<br>${riverFig(t,h,r)}<br>DL＝LJ＝${n(h)}分なので，三角形GDJは二等辺三角形です。Pの上りの速さと流速は等しくなります。PもQもB町で${r}分休むので，図は線対称です。<br>流速を①とすると，Pの上りの速さ＝Pの静水時の速さ−流速＝①なので，Pの静水時の速さは②です。Pの下りの速さは②÷2＋①＝②です。対称性からQの上りの速さも②なので，Qの静水時の速さは②＋①＝③です。`),ans(47,264,29.5,13.3,'答 P','倍',2),ans(110,264,29.5,13.3,'Q','倍',3),
 ],[
 txt(14,18,140,'(2) 川の流れの速さは時速何 <b>km</b> ですか．'),
 box(14,27,130,80,`PがB町からC地点の間を往復する時間は，${n(h)}×2−${r}＝${2*h-r}分です。<br>Pの上り：下りの速さ＝①：②なので，時間の比は距離一定の逆比で${shikaku(2)}：${shikaku(1)}です。${shikaku(3)}が${2*h-r}分なので，上りの${shikaku(2)}は${(2*h-r)*2/3}分です。<br>A町からC地点まで上る時間は${t}分なので，A町からB町は${t}＋${2*t}＝${full}分で進みます。<br>Pの上りの速さ＝${D}÷${fr(full,60)}＝${b}km/時。これが流速なので，答えは${U('時速'+b+'km')}です。`),ans(42,109,29.5,13.3,'答 時速','km',b),
 txt(14,132,140,'(3) <b>P</b> が <b>A</b> 町を出発してから <b>A</b> 町に帰り着くまでの時間は何時間何分ですか．'),
 box(14,149,130,83,`Pの下りの速さは②＝${b}×2＝${2*b}km/時なので，B町からA町までは${D}÷${2*b}時間＝${down}分かかります。<br>往復の時間に休憩時間${r}分も加えると，<br>${full}＋${r}＋${down}＝${full+r+down}分＝${U(c[0]+'時間'+c[1]+'分')}です。`),ans(29,234,29.5,13.3,'答','時間',c[0]),ans(86,234,29.5,13.3,'','分',c[1])
 ]];}
};
/* 六角形は正確な三角格子上。回転のみ同一視し，鏡映は別。 */
const rt=Math.sqrt(3);
const hexSets={ex:[[0,0],[0,-rt],[-1.5,rt/2],[1.5,rt/2]],one:[[0,0],[-1.5,-rt/2],[-3,0]],two:[[0,0],[-1.5,-rt/2],[-1.5,rt/2],[-3,-rt],[-3,0],[-3,rt]],three:[[0,0],[-1.5,-rt/2],[-1.5,rt/2],[-1.5,3*rt/2],[-3,0],[-3,rt],[-3,2*rt],[-4.5,-rt/2],[-4.5,rt/2]]};
// 原本の並びに合わせて座標と頂点を同じ角度だけ回す。
function hexes(kind,mask=0,w=32){const ps=(kind==='three'||kind==='two'||kind==='one')?hexSets[kind].map(([x,y])=>[y,-x]):hexSets[kind];const minx=Math.min(...ps.map(p=>p[0]))-1,maxx=Math.max(...ps.map(p=>p[0]))+1,miny=Math.min(...ps.map(p=>p[1]))-1,maxy=Math.max(...ps.map(p=>p[1]))+1,k=(w-3)/(maxx-minx),height=(maxy-miny)*k+3;let s='';ps.forEach(([x,y],i)=>{const vs=Array.from({length:6},(_,j)=>{const a=(60*j+(kind==='three'||kind==='two'||kind==='one'?90:0))*Math.PI/180;return [1.5+(x+Math.cos(a)-minx)*k,1.5+(y+Math.sin(a)-miny)*k];});s+=path(vs).replace('/>',` style="fill:${mask>>i&1?'currentColor':'white'}"/>`);});return svg(w,height,s);}
// 対称なぬり方を，実際の120度回転による頂点の置換から求める。
function symmetricMasks(kind){const ps=hexSets[kind],cx=ps.reduce((s,p)=>s+p[0],0)/ps.length,cy=ps.reduce((s,p)=>s+p[1],0)/ps.length;const perm=ps.map(([x,y])=>{x-=cx;y-=cy;return ps.findIndex(p=>Math.hypot(p[0]-(cx-x/2-y*rt/2),p[1]-(cy+x*rt/2-y/2))<1e-6);});if(perm.includes(-1))return [];return Array.from({length:2**ps.length},(_,i)=>i).filter(m=>perm.every((j,i)=>(m>>i&1)===(m>>j&1)));}
TPL.c52={round:5,level:'C',no:2,field:'場合の数',name:'正六角形のぬり分け',src:'第5回 レベルC [2]',subs:3,fixed:true,
 book:{},bookAns:[8,24,176],pool(){return [];},ans(){return [8,24,176];},
 make(){const exampleMasks=[0,1,14,15,2,8,4,3,9,5,6,12,10,11,13,7];const labels='アイウエオカキクケコサシスセソタ';return [[
 lead(30,140,2,'いくつかの正六角形を辺と辺がぴったり重なるようにつないだ図形があります．それぞれの正六角形を白と黒の <b>2</b> 色でぬって模様を作ります．となり合う正六角形を同じ色でぬっても，<b>1</b> 色しか使わなくてもかまいません．ただし，回転して同じになる模様は同じとします．'),
 txt(14,71,140,'例のような正六角形 <b>4</b> 個の図形について，ぬり方をすべてかき出すと下のようになります．オ・カ・キ，ク・ケ・コ，サ・シ・ス，セ・ソ・タはそれぞれ回転すると同じなので，全部で <b>8</b> 通りです．'),
 raw(16,106,25,30,hexes('ex',0,25)),txt(16,99,20,'（例）'),
 ...exampleMasks.map((m,i)=>{const row=i<4?0:1+Math.floor((i-4)/3),col=i<4?i:(i-4)%3;return raw(49+col*33,104+row*34,30,32,TPL.c52._figureLabel(labels[i],hexes('ex',m,27)));}),
 ],[
 txt(14,18,140,'次の(1)から(3)の図形をぬってできる模様は，それぞれ何通りありますか．'),
 txt(14,27,140,'(1) 正六角形 <b>3</b> 枚でできている図形'),
 box(14,36,130,30,'<div style="margin-left:30mm">この図形は回転しても同じ形にならないので，ぬり方だけを考えます。2×2×2＝'+U('8通り')+'</div>',inner(raw(3,2,22,26,hexes('one',0,14)))),ans(29,68,29.5,13.3,'答','通り',8),
 txt(14,87,140,'(2) 正六角形 <b>6</b> 枚でできている図形'),
 box(14,96,130,57,'<div style="margin-left:30mm">ぬり方は2×2×2×2×2×2＝64通りです。<br>120°回転しても同じになるAグループは，下の4通りです。その他のBグループは3通りずつ同じ模様なので，（64−4）÷3＝20通り。<br>4＋20＝'+U('24通り')+'</div>',inner(raw(3,4,25,27,hexes('two',0,25)))+`<div class="sol" style="position:absolute;left:3mm;top:35mm;padding:0"><div style="display:flex;gap:4mm">${symmetricMasks('two').map(m=>hexes('two',m,21)).join('')}</div><!--sol--></div>`),ans(29,155,29.5,13.3,'答','通り',24),
 txt(14,174,140,'(3) 正六角形 <b>9</b> 枚でできている図形'),
 box(14,183,130,80,'<div style="margin-left:34mm">ぬり方は2を9回かけて512通りです。<br>120°回転しても同じになるAグループは下の8通り。上下で白黒が反転しています。<br>Bグループは（512−8）÷3＝168通りなので，<br>8＋168＝'+U('176通り')+'です。</div>',inner(raw(3,3,29,37,hexes('three',0,29)))+`<div class="sol" style="position:absolute;left:3mm;top:37mm;padding:0"><div style="display:grid;grid-template-columns:repeat(4,24mm);gap:2mm 6mm">${(()=>{const ms=symmetricMasks('three').slice(0,4);return [...ms,...ms.map(m=>511-m)];})().map(m=>hexes('three',m,18)).join('')}</div><!--sol--></div>`),ans(29,265,29.5,13.3,'答','通り',176)
 ]];},
 _figureLabel(l,f){return `<div style="font-size:10pt">${l}</div>${f}`;}
};
return TPL;
});
