/* 算数ラストスパート 第4回「麻布の『誘導性』を楽しむ②」 */
(function(f){if(typeof module!=='undefined'&&module.exports)module.exports=f;else(self.LS_ROUNDS=self.LS_ROUNDS||[]).push(f);})(function(H){
'use strict';
const {n,fr,cm2,U,disp,txt,box,ans,kotae,raw,lead,svg,T,L,circ,arc}=H,TPL={};
const table=rows=>`<table style="border-collapse:collapse;width:100%;text-align:center;font:inherit">${rows.map(r=>`<tr>${r.map(c=>`<td style="border:.2mm solid currentColor;padding:1mm">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const sol=(x,y,w,h,s)=>raw(x,y,w,h,`<div class="sol">${s}<!--sol--></div>`);
const dots='<defs><pattern id="r4dots" width="1.4" height="1.4" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".13" style="fill:currentColor;stroke:none"/></pattern></defs>';
function circleFig(k,solution=false){
 const r=k===3?Math.sqrt(10)*6:19,s=k===3?12:Math.sqrt(2)*r,x=24,y=24,a=x-s/2,b=y-s/2;
 let q=dots+`<circle cx="${x}" cy="${y}" r="${r}"/>`;
 if(k<3){q+=`<path d="M${a} ${b}h${s}v${s}H${a}Z"/>`;if(k===2)q+=`<path d="M${a} ${b}H${a+s}V${y}ZM${a+s} ${y}L${a+2*s} ${b+s}H${a+s}Z" style="fill:url(#r4dots)"/>`+L(a,b,a+2*s,b+s);if(solution&&k===1)q+=L(a,b,a+s,b+s,'d')+L(a+s,b,a,b+s,'d')+T(16,20,'○','middle',3.2)+`<path d="M24 22l2 2-2 2"/>`;}
 else{q+=`<path d="M6 18H42V30H6ZM18 6H30V42H18Z"/>`;if(solution)q+=`<path style="stroke-width:.8" d="M18 6L42 18L30 42L6 30Z"/>`+Array.from({length:4},(_,i)=>`<g transform="rotate(${90*i} 24 24)"><circle class="f" cx="26" cy="9" r=".8"/><path d="M30 11C36 12 38 17 34 21"/><path class="f" d="M34 21l.3-3 1.8 1.2Z"/></g>`).join('');}
 return svg(k===2?72:49,49,q);
}
TPL.a41={round:4,level:'A',no:1,field:'平面図形',name:'円と正方形',src:'第4回 レベルA [1]',subs:3,
 book:{s:10,t:15,u:2},bookAns:[157,94.2,31.4],
 pool(){const o=[];for(let s=6;s<=16;s+=2)for(let t=10;t<=25;t+=5)for(let u=2;u<=5;u++)if(!(s===10&&t===15&&u===2))o.push({s,t,u});return o.filter((_,i)=>i%2===0);},
 ans({s,t,u}){return [+(s*s*1.57).toFixed(2),+(t*6.28).toFixed(2),+(u*u*7.85).toFixed(2)];},
 make(g){const {s,t,u}=g,[a,b,c]=this.ans(g);return [[lead(30,140,1,'円の中に正方形が入っている図 <b>1</b> から図 <b>3</b> について，次の問いに答えなさい．'),raw(26,56,49,49,circleFig(1)),txt(26,49,30,'図 <b>1</b>'),raw(82,56,72,49,circleFig(2)),txt(82,49,30,'図 <b>2</b>'),raw(26,114,49,49,circleFig(3)),txt(26,107,30,'図 <b>3</b>'),txt(14,178,140,`(1) 図 <b>1</b> では，<b>1</b> 辺の長さが <b>${s}cm</b> の正方形が円にぴったり入っています．この円の面積は何 <b>${cm2}</b> ですか．`),box(14,195,130,49,`<div style="width:78mm">円の半径を○とすると，右の図から<br>○×○÷2＝${s}×${s}÷4<br>となり，○×○＝${s*s/2} となります。<br>つまり，半径×半径の値が${s*s/2}とわかるので，この円の面積は<br>${s*s/2}×3.14＝${U(a+cm2)}です。</div>`,''),raw(95,195,49,49,`<div class="sol" style="padding:0">${circleFig(1,true)}<!--sol--></div>`),ans(108,246,29.5,13.3,'答',cm2,a),txt(14,264,140,`(2) 図 <b>2</b> では，円に正方形がぴったり入っています．影のついた <b>2</b> つの三角形は合同です．この三角形 <b>1</b> つの面積が <b>${t}${cm2}</b> のとき，この円の面積は何 <b>${cm2}</b> ですか．`)], [box(14,18,130,82,`(1)からわかったことは，「円とその円に内接する正方形の面積の比は，157：100である」ということです。<br>つまり，(2)も与えられた図をうまく利用して，円に内接している正方形の面積がわかればよいということです。<br>条件から，正方形の面積は三角形4つ分に等しいことがわかるので，${t}×4＝${t*4}${cm2}です。<br>したがって，この円の面積は，<br>${t*4}×${fr(157,100)}＝${U(b+cm2)}となります。`),ans(91,102,29.5,13.3,'答',cm2,b),txt(14,122,140,`(3) 図 <b>3</b> では，<b>1</b> 辺の長さが <b>${u}cm</b> の正方形が <b>5</b> 個，円にぴったり入っています．この円の面積は何 <b>${cm2}</b> ですか．`),box(14,140,130,106,`<div style="margin-top:53mm">図2を図3でうまく利用することによって，正方形5個の面積は上の図のように円に内接する太線の正方形の面積と等しいことがわかります。<br>したがってこの円の面積は，<br>${u}×${u}×5×${fr(157,100)}＝${U(c+cm2)}となります。</div>`),raw(26,141,49,49,`<div class="sol" style="padding:0">${circleFig(3,true)}<!--sol--></div>`),ans(91,248,29.5,13.3,'答',cm2,c)]];}
};
TPL.a42={round:4,level:'A',no:2,field:'数の性質',name:'7枚のカード',src:'第4回 レベルA [2]',subs:4,sep:['','','，'],
 book:{a:1,sum:13},bookAns:[5,6,[4,9],1836725],pool(){
 // 各段階で先の条件に頼らず一意になる組だけを残す。
 const out=[];
 for(let count=7;count<=9;count++)for(let a=1;a<=count;a++)
 for(let m=2;m<=9;m++)for(let fdiv=2;fdiv<=9;fdiv++)
 for(let ddiv=2;ddiv<=9;ddiv++)for(let cdiv=2;cdiv<=9;cdiv++){
  // 7けた・残り2枚，末尾0か5，3の倍数かつ偶数，という理由を保つ。
  if(count!==9||m!==5||fdiv!==4||ddiv!==6||cdiv!==3||a===5||a===6)continue;
  const rem=Array.from({length:count},(_,i)=>i+1).filter(v=>![a,5,6].includes(v));
  for(let sum=3;sum<=17;sum++){
   const pairs=[];for(const x of rem)for(const y of rem)if(x<y&&x+y===sum)pairs.push([x,y]);
   if(pairs.length!==1)continue;
   let left=rem.filter(v=>!pairs[0].includes(v)),cs=left.filter(v=>v%3===0);if(cs.length!==1)continue;
   const c=cs[0];left=left.filter(v=>v!==c);const es=left.filter(v=>v%2===1);if(es.length!==1)continue;
   const e=es[0];left=left.filter(v=>v!==e);const fs=left.filter(v=>(10*e+v)%4===0);if(fs.length!==1)continue;
   const f=fs[0],b=left.find(v=>v!==f);if((10*a+b)%3!==0)continue;
   if(a!==1||sum!==13)out.push({a,sum});
  }
 }return out;
 },ans({a,sum}){
 const rem=Array.from({length:9},(_,i)=>i+1).filter(v=>![a,5,6].includes(v));
 const pair=[];for(const x of rem)for(const y of rem)if(x<y&&x+y===sum)pair.push(x,y);
 let left=rem.filter(v=>!pair.includes(v));const c=left.find(v=>v%3===0);left=left.filter(v=>v!==c);
 const e=left.find(v=>v%2===1);left=left.filter(v=>v!==e);const f=left.find(v=>(10*e+v)%4===0),b=left.find(v=>v!==f);
 return [5,6,pair,+`${a}${b}${c}6${e}${f}5`];
 },
 make(g){const {a,sum}=g,[G,D,pair,N]=this.ans(g),digits=String(N).split(''),C=+digits[2],E=+digits[4],F=+digits[5],B=+digits[1],remaining=removed=>Array.from({length:9},(_,i)=>i+1).filter(v=>!removed.includes(v)).join('，');return [[lead(30,140,2,'<b>1</b> から <b>9</b> までの異なる整数が <b>1</b> つずつ書かれた <b>9</b> 枚のカードがあります．この <b>9</b> 枚のカードから <b>7</b> 枚を取り出し，横 <b>1</b> 列に並べた列 <b>ABCDEFG</b> を作ったところ，次のことがわかりました．'),txt(14,63,140,`（ア） <b>A</b> は <b>${a}</b><br>（イ） <b>7</b> 桁の数 <b>ABCDEFG</b> は <b>5</b> の倍数<br>（ウ） <b>6</b> 桁の数 <b>ABCDEF</b> は <b>4</b> の倍数<br>（エ） <b>5</b> 桁の数 <b>ABCDE</b> は奇数<br>（オ） <b>4</b> 桁の数 <b>ABCD</b> は <b>6</b> の倍数<br>（カ） <b>3</b> けたの数 <b>ABC</b> と <b>2</b> けたの数 <b>AB</b> は <b>3</b> の倍数<br>（キ） 使わなかった <b>2</b> 枚のカードに書かれた数の和は <b>${sum}</b><br>このとき，次の問いに答えなさい．`),txt(14,136,140,'(1) 数 <b>G</b> は何ですか．'),box(14,145,130,29,`（ア）〜（キ）の条件をまとめると，右の表のようになります。<br>5の倍数の末尾は0か5で，0のカードはないので，答えは${U('5')}です。<br>残る数は，${remaining([a,5])}です。`),ans(108,176,29.5,13.3,'答','',5),txt(14,191,140,'(2) 数 <b>D</b> は何ですか．'),box(14,200,130,24,`（オ）と（カ）から，Dは「3の倍数かつ偶数」とわかるので，Dは${U('6')}です。残る数は，${remaining([a,5,6])}です。`),ans(108,226,29.5,13.3,'答','',6),txt(14,242,140,'(3) 使わなかったカードに書かれた数 <b>2</b> つは何ですか．'),box(14,249,130,17,`残る数のうち和が${sum}になるのは，${pair.join("＋")}のみです。答えは${U(pair.join('，'))}です。`),multi(91,268,53,pair),sol(151,48,49,100,table([['条件','わかること'],['ア',`A＝${a}`],['イ','G＝5'],['ウ','EFが4の倍数'],['エ','Eは奇数'],['オ','ABCDが6の倍数'],['カ','ABC，ABが3の倍数'],['キ',`残る2枚の和${sum}`]]))],[txt(14,18,140,'(4) <b>7</b> 桁の数 <b>ABCDEFG</b> は何ですか．'),box(14,27,130,84,`（カ）から，Cは「3の倍数」とわかります。残る数の中で「3の倍数」は，${C}のみですからC＝${C}です。<br>したがって，（エ）から，E＝${E}となり，ここまで<br>${table([[a,'B',C,6,E,'F',5]])}<br>になります。残る数は，${[B,F].sort((x,y)=>x-y).join("，")}です。<br>最後に（ウ）の条件にあうのは，${E}Fが「4の倍数」となるときで，F＝${F}になります。<br>Bに残る${B}を入れても（カ）の条件を満たすので，答えは${U(N)}です。`),ans(91,113,53,16,'答','',N)]];}
};
function suffixes(N){return Array.from({length:8},(_,i)=>N%10**(i+1));}
function parts(N){const s=String(N),v=[];for(let i=0;i<8;i++)for(let j=i+2;j<=8;j++){const z=+s.slice(i,j);if(z%7===0)v.push(z);}return [...new Set(v)].sort((a,b)=>a-b);}
TPL.b41={round:4,level:'B',no:1,field:'数の性質',name:'連続するけたと7の倍数',src:'第4回 レベルB [1]',subs:3,sep:['，','，','，'],book:{N:59978639},bookAns:[[2,4,2,1,1,4,6,0],[0,4],[63,9786,59978639,'']],
 pool(){const o=[];for(let k=100;k<=199;k++){const N=59978639+70000*k;if(N>=1e8||String(N).includes('0'))continue;const p=parts(N);if(p.length>=2&&p.length<=4)o.push({N});}return o;},
 ans({N}){const s=suffixes(N),p=parts(N);while(p.length<4)p.push('');return [s.map(x=>x%7),[(s[4]-s[3])%7,(s[6]-s[2])%7],p];},
 make(g){const {N}=g,s=suffixes(N),[r,rr,p]=this.ans(g);let rows='';for(let i=0;i<8;i+=2)rows+=`<tr><td>式</td><td>余り</td><td>式</td><td>余り</td></tr><tr style="height:18mm"><td>${s[i]}÷7</td><td><b class="av">${r[i]}</b></td><td>${s[i+1]}÷7</td><td><b class="av">${r[i+1]}</b></td></tr>`;
 const pairs=[];for(let i=0;i<8;i++)for(let j=0;j<i;j++)if(r[i]===r[j])pairs.push(`${s[i]}−${s[j]}＝${s[i]-s[j]}`);
 return [[lead(30,140,1,'次の問いに答えなさい．'),txt(14,39,140,`(1) <b>8</b> けたの整数 <b>${N}</b> について，下（右）から <b>1</b> けた，<b>2</b> けた，<b>3</b> けた，…，<b>8</b> けたまでをとり，それぞれを <b>7</b> で割ったときの余りを書きなさい．`),kotae(35.8,63,99)+raw(38,63,106,99,`<table style="border-collapse:collapse;width:100%;text-align:center;font-size:10.5pt" border="1">${rows}</table>`),sol(151,64,49,100,'<div style="font-size:8pt;white-space:nowrap">'+s.map((v,i)=>`${v}÷7＝${Math.floor(v/7)} 余り${r[i]}`).join('<br>')+'</div>'),txt(14,167,140,`(2) 次の <b>2</b> 数の差を <b>7</b> で割ったときの余りをそれぞれ答えなさい．<br>（ア） <b>${s[4]}</b> と <b>${s[3]}</b><br>（イ） <b>${s[6]}</b> と <b>${s[2]}</b>`),box(14,193,130,62,`（ア） （${s[4]}−${s[3]}）÷7＝${s[4]-s[3]}÷7＝${Math.floor((s[4]-s[3])/7)} 余り${U(rr[0])}<br>（イ） （${s[6]}−${s[2]}）÷7＝${s[6]-s[2]}÷7＝${Math.floor((s[6]-s[2])/7)} 余り${U(rr[1])}`),kotae(76.8,257,23)+raw(79,257,65,23,`<table style="border-collapse:collapse;width:100%;text-align:center" border="1"><tr><td>（ア）</td><td>（イ）</td></tr><tr style="height:13.3mm"><td><b class="av">${rr[0]}</b></td><td><b class="av">${rr[1]}</b></td></tr></table>`)],[txt(14,18,140,`(3) 下の（例）のように <b>24682468</b> は <b>7</b> で割り切れませんが，各位の数のうち，<u><b>2</b> 数以上が連続している部分</u>である <b>8246</b> や <b>24682</b> は <b>7</b> で割り切れます．<br><b>8</b> けたの整数 <b>${N}</b> の <u><b>2</b> 数以上が連続している部分</u>を <b>7</b> で割ったとき，割り切れる部分をすべて書きなさい．ただし，答のらんをすべて使うとは限りません．<br>（例） <b>24682468÷7＝3526066</b> 余り <b>6</b><br>　　　 <b>8246÷7＝1178</b> 余り <b>0</b><br>　　　 <b>24682÷7＝3526</b> 余り <b>0</b>`),box(14,89,130,119,`(1)から同じ余りの組み合わせを見つけ出し，その差をとります。<br>これにあてはまるのは，<br>${pairs.join('<br>')}です。<br>末尾の0を取り除いても7で割り切れます。1けただけの部分はあてはまりません。<br>最後に8けた全体も調べて，答えは${U(p.filter(x=>x!=='').join('，'))}となります。`),...p.map((v,i)=>ans(48+i%2*49,210+Math.floor(i/2)*16,47,13.3,i===0?'答':'','',v)),sol(151,94,49,65,svg(46,66,arc(3,12,43,12,-5,'82468')+L(3,12,43,12)+L(3,12,3,36)+L(43,12,43,36,'d')+L(3,36,15,36)+L(15,36,43,36,'d')+arc(3,36,15,36,5,'8')+T(23,19,'余り1','middle',3)+T(4,48,'余り1','start',3)+T(23,56,'82468−8＝82460','middle',3)+T(23,63,'7で割り切れる','middle',3))+ '同じ余りの数の差は7で割り切れます。')]];}
};
// Pは等辺台形（斜辺＝上底），Qは頂角30度の二等辺三角形。
function pq(cut=false,labels=false,overlay=false){const h=10,s=20,a=s*Math.sqrt(3)/2,b=a+s,c=2*a+s;
 let z=(overlay?'':T(6,5,'図形P','start',3.5))+`<path d="M6 30L${6+a} 20H${6+b}L${6+c} 30Z"/>`+(overlay?'':T(99,5,'図形Q','middle',3.5));
 const qx=100,qy=8,side=s*Math.sqrt(2+Math.sqrt(3)),bx=side*Math.sin(Math.PI/12),by=qy+side*Math.cos(Math.PI/12);
 z+=`<path d="M${qx} ${qy}L${qx-bx} ${by}H${qx+bx}Z"/>`;
 if(cut)z+=L(6,30,6+b,20)+L(6+b,20,6+b,30)+`<path d="M${6+b-2} 30v-2h2"/>`+L(qx,qy,qx,by)+L(qx,qy+s, qx+bx,by)+T(qx,qy+10,'●','middle',3.3)+T(qx+bx/2,(qy+s+by)/2,'●','middle',3.3);
 if(!overlay&&!labels)z+=T(6+a/2,25,'●','middle',3)+T(6+(a+b)/2,20,'●','middle',3)+T(6+(b+c)/2,25,'●','middle',3);
 if(labels)z+=T(6+a,18,'A','middle',3)+T(6+b,18,'D','middle',3)+T(4,35,'B','middle',3)+T(8+c,35,'C','middle',3)+T(16,29,'30°','middle',3)+T(c-4,29,'30°','middle',3)+T(6+a/2,25,'●','middle',3)+T(6+(a+b)/2,20,'●','middle',3)+T(6+(b+c)/2,25,'●','middle',3)+T(qx,qy+12,'30°','middle',3)+T(qx-bx/2-1,(qy+by)/2,'▲','middle',3)+T(qx+bx/2+1,(qy+by)/2,'▲','middle',3);
 if(overlay)z=z.replace(/<path d="M6 30[^"]*"\/>/,'').replace(new RegExp(`<path d="M${qx} ${qy}[^"]*"/>`),'');
 return svg(124,61,z);
}
function Rfig(shade=false,diagonal=false,overlay=false){const s=22,a=s*Math.sqrt(3)/2,F=[5,22],E=[5+a,11],G=[5+a,33],J=[5+a+s,11],HH=[5+a+s,33],I=[5+2*a+s,22];
 let z='<defs><pattern id="r4hatch" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M-1 0L1 2M1 0L3 2"/></pattern></defs>';
 if(shade)z+=`<path d="M${F}L${E}L${J}L${I}Z" style="fill:url(#r4hatch)"/>`;
 if(!overlay)z+=`<path d="M${F}L${E}L${J}L${I}L${HH}L${G}ZM${E}L${G}M${J}L${HH}"/>`;
 if(shade||diagonal)z+=L(...F,...I);if(diagonal)z+=L(...F,...J)+L(...F,...HH)+L(...J,...HH);
 if(!overlay)[[F,'F',-3,1],[E,'E',0,-2],[G,'G',0,5],[J,'J',0,-2],[HH,'H',0,5],[I,'I',3,1]].forEach(([p,t,x,y])=>z+=T(p[0]+x,p[1]+y,t,'middle',3.3));return svg(73,41,z);
}
TPL.b42={round:4,level:'B',no:2,field:'平面図形',name:'切り分けてはりかえる',src:'第4回 レベルB [2]',subs:2,book:{d:10},bookAns:['図',50],
 pool(){return Array.from({length:12},(_,i)=>({d:4+2*i})).filter(g=>g.d!==10);},ans({d}){return ['図',d*d/2];},
 make(g){const {d}=g,[a,b]=this.ans(g);return [[lead(30,140,2,'以下の問いに答えなさい．'),txt(14,40,140,'下の図のような図形 <b>P</b> をまっすぐに <b>2</b> 回切って <b>3</b> つの部分に分けてから，はりかえることによって図形 <b>Q</b> にすることを考えます．●や▲の同じ記号のついた辺は，長さが等しいことを表しています．「まっすぐに <b>2</b> 回切ってはりかえる」とは，下の左の図形 <b>S</b> を右の図形 <b>T</b> にするようなことをいいます．'),raw(18,98,124,61,pq(false,true)),raw(18,160,80,34,svg(80,34,T(10,4,'図形S','middle',3.3)+T(60,4,'図形T','middle',3.3)+'<path d="M2 10H22V30H2ZM40 30L60 10L80 30ZM60 10V30L50 20"/>'+T(33,23,'⇒','middle',5))),txt(14,197,140,'(1) 図形 <b>P</b> を図形 <b>Q</b> にするにはどうすればよいですか．図形 <b>P</b>，図形 <b>Q</b> に切り分け方をかきこみなさい．かきこみ方は図形 <b>S</b> と図形 <b>T</b> を参考にしなさい．'),kotae(12,219,61),box(14,219,130,61,'<div style="margin-top:50mm">上の図のようになります。</div>',`<div style="position:absolute;left:2mm;top:0mm">${pq(false)}</div><div class="sol" style="padding:0;position:absolute;left:2mm;top:0mm">${pq(true,false,true)}<!--sol--></div>`),raw(139,278,4,4,'<b class="av" style="font-size:8pt">図</b>')],[txt(14,18,78,`(2) 右の図形 <b>R</b> は，正三角形 <b>2</b> つと正方形を並べてできる六角形です．<b>JF</b> の長さが <b>${d}cm</b> のとき，図形 <b>R</b> の面積は何 <b>${cm2}</b> ですか．`),raw(95,24,73,41,Rfig()),box(14,68,130,126,`<div style="margin-top:57mm">上の図の斜線部分の図形は図形Pと同じです。<br>JF＝${d}cmということは，図形Qの▲が${d}cmということになります。<br>${d}cm÷2＝${d/2}cm … ${d}cmを底辺と見たときの高さ<br>${d}×${d/2}÷2×2＝${U(b+cm2)}</div>`,`<div class="tx" style="position:absolute;left:2mm;top:1mm">（必要であれば，下の図は自由に用いてかまいません．）</div><div style="position:absolute;left:3mm;top:13mm">${Rfig()}</div><div class="sol" style="padding:0;position:absolute;left:3mm;top:13mm">${Rfig(true,false,true)}<!--sol--></div>`),ans(108,196,29.5,13.3,'答',cm2,b),sol(151,76,49,90,svg(46,75,`<path d="M23 4L9.024 56.16L36.976 56.16ZM9.024 56.16L35.104 49.172M34.586 47.24l-1.932 .518 .518 1.932"/>`+T(23,19,'30°','middle',3.2)+T(7,31,d+'cm','middle',3.2)+T(39,31,d+'cm','middle',3.2)+arc(9.024,56.16,35.104,49.172,-3,d/2+'cm')))]];}
};
// 図3は左下1マス欠け。図4はさらに右上の横線3本分が無い。
function grid(w,h,type=1,solution=false){const z=Math.min(solution?5:8,(solution?40:62)/w),x=5,y=4,W=w*z,Hh=h*z;let s='';
 for(let i=0;i<=w;i++){let end=Hh;if(!solution&&type>=3&&i===0)end-=z;s+=L(x+i*z,y+(!solution&&type===4&&i>w-3?z:0),x+i*z,y+end);}
 for(let j=0;j<=h;j++){let lo=!solution&&type>=3&&j===h?z:0,hi=!solution&&type===4&&j===0?W-3*z:W;s+=L(x+lo,y+j*z,x+hi,y+j*z);}
 if(type===2)s+=`<path d="M${x} ${y+(h-2)*z}h${3*z}v${2*z}H${x}Z" style="fill:url(#r4dots)"/>`+T(x-3,y+Hh+4,'A','middle',3.2);
 if(solution&&type<3){
  const xx=type===1?x+2*z:x,yy=type===1?y+z:y+Hh;
  s+=L(xx,y,xx,y+Hh)+L(x,yy,x+W,yy);
  s+=`<path d="M${xx} ${y}V${y+Hh}M${x} ${yy}H${x+W}" style="stroke-width:.8"/>`;
  s+=T(xx,y-1,'↓','middle',3.2)+T(x+W+2,yy+1,'←','middle',3.2);
 }

 return solution?svg(49,Hh+12,dots+s).replace('width:49mm;height:'+(Hh+12)+'mm','width:46mm;height:'+n((Hh+12)*46/49)+'mm'):svg(72,Hh+12,dots+s);
}
const choose2=v=>v*(v-1)/2;
TPL.c41={round:4,level:'C',no:1,field:'場合の数',name:'格子の長方形',src:'第4回 レベルC [1]',subs:4,hide:['w','h'],book:{w:7,h:5},bookAns:[420,35,385,298],
 pool(){const o=[];for(let w=6;w<=10;w++)for(let h=4;h<=5;h++)if(w!==7||h!==5)o.push({w,h});return o;},ans({w,h}){const a=choose2(w+1)*choose2(h+1),b=w*h;return [a,b,a-b,a-b-(w+w-1+w-2)*h+3];},
 make(g){const {w,h}=g,[a,b,c,d]=this.ans(g),fig=(type)=>grid(w,h,type);return [[lead(30,140,1,'図 <b>1</b> から図 <b>4</b> は，<b>1</b> 辺 <b>1cm</b> の正方形の辺と辺をぴったりくっつけてならべた図形です．これらの図において，<b>1</b> つまたはいくつかの正方形でできる長方形を考えます．ただし，正方形は長方形に含まれると考えます．次の問いに答えなさい．'),txt(14,65,65,'(1) 図 <b>1</b> の中に長方形は全部でいくつありますか．'),raw(81,64,72,76,fig(1)),txt(111,112,30,'図 <b>1</b>'),box(14,121,130,33,`（縦の辺の選び方）×（横の辺の選び方）<br>＝${fr((w+1)+'×'+w,'2×1')}×${fr((h+1)+'×'+h,'2×1')}＝${U(a+'個')}が答えです。`),raw(152,121,47,42,`<div class="sol" style="padding:0">${grid(w,h,1,true)}<!--sol--></div>`),ans(108,156,29.5,13.3,'答','個',a),txt(14,175,65,'(2) 図 <b>2</b> の中に点 <b>A</b> を <b>1</b> つの頂点とする長方形は全部でいくつありますか．例えば，図 <b>2</b> においてぬりつぶされた部分は，点 <b>A</b> を <b>1</b> つの頂点とするたて <b>2cm</b>，横 <b>3cm</b> の長方形です．'),raw(81,174,72,76,fig(2)),txt(111,222,30,'図 <b>2</b>'),box(14,229,130,37,`「点Aを1つの頂点とする」となっていますので，左下の2本（縦1本と横1本）は必ず選ばなければならないため，残る縦線${w}本と横線${h}本の中からそれぞれ1本を選ぶことになります。したがって，${w}×${h}＝${U(b+'個')}です。`),raw(152,231,47,42,`<div class="sol" style="padding:0">${grid(w,h,2,true)}<!--sol--></div>`),ans(108,268,29.5,13.3,'答','個',b)],[txt(14,18,72,'(3) 図 <b>3</b> の中に長方形はいくつありますか．'),raw(88,19,72,76,fig(3)),txt(118,67,30,'図 <b>3</b>'),box(14,76,130,49,`(1)から(2)を引くことで求められます。<br>${a}−${b}＝${U(c+'個')}が答えとなります。`),ans(91,127,29.5,13.3,'答','個',c),txt(14,148,72,'(4) 図 <b>4</b> の中に長方形はいくつありますか．'),raw(88,148,72,76,fig(4)),txt(118,196,30,'図 <b>4</b>'),box(14,204,130,62,`Ⅰ：${a}通りから，点A，B，C，Dを1つの頂点とする長方形の個数を引きます。<br>点B：対称性から${b}個。点C：${w-1}×${h}＝${(w-1)*h}個。<br>点D：${w-2}×${h}＝${(w-2)*h}個。<br>${a}−（${b}＋${b}＋${(w-1)*h}＋${(w-2)*h}）＝${d-3}個<br>Ⅱ：ダブりを解消します。ダブりは点AとB，AとC，AとDを対角の頂点とする3つの長方形です。<br>したがって求める答えは，${d-3}＋3＝${U(d+'個')}です。`),ans(91,268,29.5,13.3,'答','個',d),raw(152,169,47,111,'<div class="sol" style="padding:0">'+[0,1,2].map(i=>grid(w,h,4,true).replace('</svg>',`<path style="stroke-width:.8" d="M5 4H${n(5+(w-i)*Math.min(5,40/w))}V${n(4+h*Math.min(5,40/w))}H5Z"/>${T(2,n(4+h*Math.min(5,40/w)+3),'A','middle',3)}${T(n(5+(w-i)*Math.min(5,40/w)),3,['B','C','D'][i],'middle',3)}</svg>`)).join('')+'<!--sol--></div>')]];}
};
// 積そのものは作らず，各数に含まれる素数の個数を足す。
function valuation(a,p){let v=0;for(let x=a;x<a+10;x++){let z=x;while(z%p===0){v++;z/=p;}}return v;}
const multi=(x,y,w,values,unit='')=>kotae(x-2.2,y,13.3)+raw(x,y,w,13.3,`<div class="ab" style="width:${w}mm;height:13.3mm">${values.map(v=>`<b class="av">${disp(v)}</b>`).join('<span>，</span>')}</div>`)+(unit?`<div class="un" style="left:${x+w+2.6}mm;top:${y}mm;height:13.3mm">${unit}</div>`:'');
const notation=(a,b)=>`〔${a}※${b}〕`;
TPL.c42={round:4,level:'C',no:2,field:'数の性質',name:'連続する10個の整数の積',src:'第4回 レベルC [2]',subs:4,lab:['(1)','(2)①','(2)②','(3)'],sep:['','，','，','，'],book:{limit:50,a:5},bookAns:[4,[3,4],[42,47,49],[9,21,24,36,48]],
 pool(){const o=[];for(let limit=49;limit<=52;limit++)for(let a=4;a<=14;a++)if(a!==5&&valuation(a,3)===4)o.push({limit,a});return o;},
 ans({limit,a}){const x=[],y=[];for(let k=1;k<=limit;k++){if(valuation(k,3)*valuation(k,7)===15)x.push(k);if(valuation(k,3)===6)y.push(k);}return [valuation(a,3),[3,4],x,y];},
 make(g){const {limit,a}=g,[v,t,x,y]=this.ans(g),ms=Array.from({length:10},(_,i)=>a+i).filter(k=>k%3===0),candidates=[40,41,42,47,48,49].filter(k=>k<=limit),row=(start)=>Array.from({length:10},(_,i)=>start+i);
 const dotTable=table([Array.from({length:10},(_,i)=>circ(i+1)).concat('個数'),...Array.from({length:3},(_,j)=>Array.from({length:10},(_,i)=>i%3===j?'●':'').concat(j===0?4:3))]);
 const cases1=[9,18,27,36,45].filter(k=>k<=limit),cases2=[27,24,51,21,48,18,45].filter(k=>k<=limit);
 const caseTable=starts=>table([Array.from({length:10},(_,i)=>circ(i+1)).concat(''),...starts.map(k=>row(k).map(v=>v%27===0?`<span style="border-bottom:double">${v}</span>`:v%9===0?`<u>${v}</u>`:v).concat(valuation(k,3)===6?'○':'×'))]).replaceAll('padding:1mm','padding:.35mm').replace('font:inherit','font-size:7.5pt;line-height:4mm');
 return [[lead(30,140,2,`<b>${limit}</b> 以下のある整数 <b>A</b> から連続する <b>10</b> 個の整数の積を，整数 <b>B</b> でくり返し割っていくとき，商が整数の範囲内で割り切れる回数を <b>〔A※B〕</b> と表します．`),txt(14,56,140,'例えば，<b>A＝3</b> のとき，連続する <b>10</b> 個の整数の積は，<br>　　　 <b>3×4×5×6×7×8×9×10×11×12</b><br>となり，これを <b>3</b> で割ると <b>5</b> 回まで割り切れるので <b>〔3※3〕＝5</b>，<b>5</b> で割ると <b>2</b> 回まで割り切れるので <b>〔3※5〕＝2</b> となります．'),txt(14,91,140,`(1) <b>${notation(a,3)}</b> の値を求めなさい．`),box(14,100,130,56,`${notation(a,3)}について，積は<br>${row(a).map(v=>v%3===0?`<u>${v}</u>`:v).join('×')}<br>このうち，3で割れる数は，下線をつけた3つの数で，さらにこのうち${ms.find(k=>k%9===0)}は2回割れるので，全部で<br>${ms.map(k=>{let z=k,c=0;while(z%3===0){c++;z/=3;}return c;}).join('＋')}＝4回割れることになります。<br>したがって，${notation(a,3)}＝${U(v)}。`),ans(108,158,29.5,13.3,'答','',v),txt(14,179,140,'(2) ①「連続する <b>10</b> 個の整数」の中に，<b>3</b> の倍数は何個含まれますか．考えられる個数をすべてかきなさい．'),box(14,197,130,62,`「連続する10個の整数」をならべたとき，3の倍数がある位置は下の3通りです。<br>${dotTable}<br>したがって，${U('3個，4個')}。`),multi(91,261,53,t,'個')],[txt(14,18,140,`② <b>〔A※3〕×〔A※7〕＝15</b> となる整数 <b>A</b> をすべて答えなさい．`),box(14,27,130,88,`15＝1×15＝3×5<br>${table([['〔A※3〕','〔A※7〕',''],[1,15,`Aが${limit}以下にあてはまらない`],[15,1,`Aが${limit}以下にあてはまらない`],[3,5,`〔A※7〕＝5が不適`],[5,3,'あてはまる']])}<br>〔A※7〕＝3のとき，連続する10個の整数に7は最大2個あるので，49とあと1つ7の倍数が含まれているときです。<br>${candidates.map(k=>`${k}〜${k+9}`).join('，')}<br>〔A※3〕＝5は，① 3の倍数が3個でうち1個が27の倍数，② 3の倍数が4個でうち1個が9の倍数のときです。<br>①は47，49，②は42があてはまり，答えは${U(x.join('，'))}。`),multi(80,117,64,x),txt(14,138,140,'(3) <b>〔A※3〕＝6</b> となる整数 <b>A</b> をすべて答えなさい．'),box(14,147,130,120,`〔A※3〕＝6となるのは，<br>Ⅰ：3の倍数が4個含まれていてうち2つが9の倍数のとき<br>Ⅱ：3の倍数が4個含まれていてうち1つが27の倍数のとき<br>各表の○をつけたものがあてはまります。<br><div style="margin-top:2mm"><div style="width:124mm">Ⅰの場合（下線：9の倍数，二重線：27の倍数）${caseTable(cases1)}</div><div style="width:124mm">Ⅱの場合（下線：9の倍数，二重線：27の倍数）${caseTable(cases2)}</div></div><br>したがって，Aにあてはまるのは，${U(y.join('，'))}。`),multi(70,269,74,y)]];}
};
return TPL;
});
