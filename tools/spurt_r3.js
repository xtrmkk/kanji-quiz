/* 算数ラストスパート 第3回「事象を「和と差」と「比」で捉える」 */
(function(f){ if(typeof module !== 'undefined' && module.exports) module.exports = f; else (self.LS_ROUNDS = self.LS_ROUNDS || []).push(f); })(function(H){
'use strict';
const { n, near, ratio, fr, cm2, U, disp, txt, box, ans, raw, lead, svg, T, L, circ, maru, shikaku, Tc, arc } = H;
const TPL = {}, cm3 = 'cm<sup>3</sup>';
// 条件を満たす候補全体から，偏りなく100通り以内にする。
const sample = a => a.length <= 100 ? a : Array.from({length:100}, (_,i) => a[Math.floor(i * a.length / 100)]);
const dot = (x,y) => `<circle cx="${x}" cy="${y}" r=".7" class="f"/>`;
const arrow = (x,y,dir=1) => `<path d="M${x} ${y}l${-1.8*dir} -1v2z" class="f"/>`;
const table = (rows, line=0) => `<table style="border-collapse:collapse;text-align:center;width:100%;font:inherit">${rows.map((r,i)=>`<tr>${r.map(c=>`<td style="padding:1mm 1.5mm;border-bottom:${i===line?'.25mm':'0'} solid currentColor">${c}</td>`).join('')}</tr>`).join('')}</table>`;

/* ───── 第3回 レベルA [1] マラソンコース ───── */
TPL.a31 = {
  round:3, level:'A', no:1, field:'速さ', name:'マラソンコース', src:'第3回 レベルA [1]', subs:1, lab:['答'],
  book:{d:400}, bookAns:[990],
  pool(){ const o=[]; for(let d=80;d<=800;d+=40) if(d!==400) o.push({d}); return o; },
  ans({d}){ return [+n(d/4*11/6*27/5)]; },
  make(g){ const {d}=g, [D]=this.ans(g), u=d/4;
    const fig=svg(100,53,
      L(10,9,90,9)+L(10,8,10,51)+L(90,8,90,51)
      +T(50,5,`${circ(15)}＋${circ(12)}＝${circ(27)}`,'middle',3.2)
      +L(10,22,54.444,22)+arrow(54.444,22)+dot(10,22)+T(6,23,'A','end',3.2)+T(31,19,circ(15),'middle',3.2)
      +L(10,35,39.63,35)+arrow(39.63,35)+dot(10,35)+T(6,36,'B','end',3.2)+T(24,32,circ(10),'middle',3.2)
      +L(39.63,35,49.506,35)+arrow(49.506,35)+T(44.5,32,circ(5),'middle',3.2)
      +L(90,47,54.444,47)+arrow(54.444,47,-1)+dot(90,47)+T(94,48,'T','start',3.2)+T(74,44,circ(12),'middle',3.2)
      +L(54.444,22,54.444,48,'d')+L(49.506,35,49.506,48,'d')+L(54.444,47,49.506,47)+arrow(49.506,47,-1)
      +T(51,52,u+'m','middle',2.8)
      +`<rect x="50" y="40" width="4.4" height="4.4"/><rect x="42" y="36" width="4.4" height="4.4"/>`+T(52.2,43.5,'6','middle',3)+T(44.2,39.5,'5','middle',3)
      +[ [54.444,22],[39.63,35],[54.444,47] ].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".9" fill="white"/>`).join('')
      +[35,47].map(y=>`<rect x="48.606" y="${y-.9}" width="1.8" height="1.8" fill="white"/>`).join(''));
    return [[
      lead(30,140,1,`あるマラソンコースを <b>A</b> くんは <b>1</b> 周 <b>4</b> 分，<b>B</b> くんは <b>1</b> 周 <b>6</b> 分，<b>T</b> 先生は <b>1</b> 周 <b>5</b> 分で走ります．ある日，<b>3</b> 人は同じ場所から <b>A</b> くん，<b>B</b> くんは同じ向きに，<b>T</b> 先生は逆向きに走り始めました．<b>T</b> 先生は，<b>A</b> くんと <b>4</b> 回目に出会ってから次に <b>B</b> くんと出会うまでに <b>${d}m</b> 走りました．このマラソンコースの <b>1</b> 周の道のりは何 <b>m</b> ですか．`),
      box(14,80,130,146,`3人の速さの比は，${fr(1,4)}：${fr(1,6)}：${fr(1,5)}＝15：10：12 です。<br>「T先生は，Aくんと4回目に出会ってから次にBくんと出会うまでに${d}m走りました」という条件から，T先生とAくんが1回目に出会ってから次にBくんと出会うまでに ${d}÷4＝${u}m 走ることがわかります。このことを図に表すと，下のようになります。<br>${fig}<br>${circ(5)}＝${u}m×${fr('5＋6',6)} より，マラソンコース1周の道のりは，<br>${circ(27)}＝${u}×${fr('5＋6',6)}×${fr(27,5)}＝${U(D+'m')} です。`),
      ans(108,228,29.5,13.3,'答','m',D),
    ]];
  },
};

/* 半円：原本の線はすべて実線。アは点々，イは横じま。 */
function semi(h, labels=false, id='q'){
  const r=39, x=43, y=43, p=x-r/2, qy=y-r*Math.sqrt(3)/2, s=x+r*Math.sqrt(3)/2, ry=y-r/2;
  const dots=`r3dots${id}`, stripes=`r3stripes${id}`;
  return svg(88,51,`<defs><pattern id="${dots}" width="2.3" height="2.3" patternUnits="userSpaceOnUse"><circle cx=".7" cy=".7" r=".16" fill="currentColor"/></pattern><pattern id="${stripes}" width="2" height="1.4" patternUnits="userSpaceOnUse"><path d="M0 .7H2"/></pattern></defs>`
    +`<path d="M4 43A39 39 0 0 1 ${p} ${qy}V43Z" style="fill:url(#${dots})"/>`
    +`<path d="M${s} ${ry}A39 39 0 0 1 82 43H${s}Z" style="fill:url(#${stripes})"/>`
    +`<path d="M4 43A39 39 0 0 1 82 43H4M${p} 43V${qy}L43 43L${s} ${ry}V43M${p} 40.8h2.2V43M${s} 40.8h-2.2V43M41.9 41.1l1.9 -1.1 1.1 1.9"/>`
    +T(1,44,'A','middle',3.4)+T(85,44,'B','middle',3.4)+T(44,47,'O','middle',3.4)+T(15,31,'ア')+T(79,38,'イ')
    +arc(4,44,p-.9,44,4,h+'cm',3)+arc(p+.9,44,41,44,4,h+'cm',3)
    +(labels?T(p-2,qy-1,'Q','middle',3)+T(p-2,46.6-4.4,'P','middle',3)+T(s+2,ry-1,'R','middle',3)+T(s,47,'S','middle',3)+arc(p,qy,43,43,-5,2*h+'cm',3)+arc(43,43,s,ry,-5,2*h+'cm',3)+arc(p,qy,p,43,-3,'○',3)+arc(43,44,s,44,4,'○',3):''));
}
TPL.a32 = {
  round:3, level:'A', no:2, field:'平面図形', name:'半円とまわりの長さ', src:'第3回 レベルA [2]', subs:1, lab:['答'],
  book:{h:6}, bookAns:[42.84],
  pool(){const o=[];for(let h=2;h<=15;h++)if(h!==6)o.push({h});return o;},
  ans({h}){return [+n(h*7.14)];},
  make({h}){const [v]=this.ans({h}),r=2*h;return [[
    lead(30,140,2,`下の図において，<b>O</b> は半円の中心，<b>AB</b> は円の直径です．アの部分の周りの長さとイの部分の周りの長さの和は何 <b>cm</b> ですか．`),
    raw(38,56,88,51,semi(h,false,'question')),
    box(14,110,130,143,`<div style="margin-top:64mm">上の図で，三角形OPQと三角形RSOは相似で，かつ OQ＝RO＝半径＝${r}cm なので，合同です。また，これら2つの直角三角形は，正三角形の半分の三角定規（30°・60°・90°）の形です。<br>QP＝OS＝○ と表すと，<br>アの周りの長さは，弧AQ＋${h}cm＋○<br>イの周りの長さは，弧BR＋${h}cm＋（${r}cm−○）<br>となります。この和を考えると，○が相殺されて 弧AQ＋弧BR＋${4*h}cm となり，弧AQ＋弧BRは半径${r}cm，中心角が30＋60＝90°となります。<br>したがって，求める長さは ${r}×2×3.14×${fr(90,360)}＋${4*h}＝${U(v+'cm')} です。</div>`,
      `<div class="tx" style="position:absolute;left:2mm;top:1mm;width:125mm">必要ならば，下の図は自由に用いてかまいません．</div><div style="position:absolute;left:6mm;top:14mm">${semi(h,false,'inner')}</div>`),
    // 解説図の点名は，問題用の図と同じ位置に重ねる。
    raw(20,124,88,51,`<div class="sol" style="padding:0;background:white">${semi(h,true,'solution')}</div>`),
    ans(108,255,29.5,13.3,'答','cm',v),
  ]];},
};

/* ───── 第3回 レベルB [1] 三角すいの展開図 ───── */
// 原本のとおり C・D・E は一直線でなく D で少し折れる（面積の条件から決まる本当の形。BC14・AB15・CD約8・AC約20.5 の比）
function net(b){
  const k=2.15,rot=(p,c,t)=>[c[0]+(p[0]-c[0])*Math.cos(t)-(p[1]-c[1])*Math.sin(t),c[1]+(p[0]-c[0])*Math.sin(t)+(p[1]-c[1])*Math.cos(t)];
  const c=14,h=15,y=2*53.6/c,cd=Math.hypot(c-Math.sqrt(c*c-y*y),y),ac=Math.hypot(c,h),al=Math.asin(cd/2/ac)*2,be=Math.atan2(c,h);
  const A=[25,4.5],at=(t,l)=>[A[0]+l*k*Math.sin(t),A[1]+l*k*Math.cos(t)],t0=.08; // t＝真下からの角（右が＋）
  const C=at(t0-al/2,ac),D=at(t0+al/2,ac),B=at(t0-al/2-be,h),F=at(t0+al/2+be,h);
  const ga=2*Math.asin(cd/2/c),E=rot(D,F,-ga),P=q=>q[0].toFixed(2)+' '+q[1].toFixed(2),mid=(...q)=>[q.reduce((a,x)=>a+x[0],0)/q.length,q.reduce((a,x)=>a+x[1],0)/q.length];
  const u=(p,q,l)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/d*l,(q[1]-p[1])/d*l];},f1=u(F,A,2),f2=u(F,D,2);
  const m=(q,s)=>Tc(q[0],q[1]+1.2,s,3.3);
  return svg(65,54,`<path d="M${P(A)}L${P(B)}L${P(C)}L${P(D)}L${P(E)}L${P(F)}ZM${P(A)}L${P(C)}M${P(A)}L${P(D)}L${P(F)}M${P([F[0]+f1[0],F[1]+f1[1]])}l${P(f2)}L${P([F[0]+f2[0],F[1]+f2[1]])}"/>`
  +T(A[0],A[1]-1.5,'A')+T(B[0]-2.5,B[1]+1,'B')+T(C[0]-1,C[1]+4.2,'C')+T(D[0],D[1]+4.2,'D')+T(E[0]+1.8,E[1]+3,'E')+T(F[0]+2.6,F[1]+.6,'F')
  +m(mid(A,B,C),'あ')+m(mid(A,C,D,D,C),'い')+m(mid(A,D,F),'う')+m(mid(D,E,F),'え')
  +arc(...B,...C,4.5,b+'cm',3));}
function pyramid(b,height){return svg(53,57,
  `<defs><pattern id="r3base" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".15" fill="currentColor"/></pattern></defs><path d="M6 35L15 49L44 35Z" style="fill:url(#r3base)"/><path d="M37 5L6 35L15 49L44 35L37 5L15 49M42 35v-2h2"/>`
  +L(6,35,44,35,'d')+T(37,3,'A','middle',3)+T(3,35,'D','middle',3)+T(13,53,'C，E','middle',3)+T(47,39,'B，F','middle',3)+arc(37,5,44,35,-5,height+'cm',3)+arc(15,49,44,35,5,b+'cm',3));}
TPL.b31 = {
  round:3, level:'B', no:1, field:'立体図形', name:'三角すいの展開図', src:'第3回 レベルB [1]', subs:1, lab:['答'],
  book:{b:14,e:26.8,o:76}, bookAns:[268],
  // 形状と面積比を保つ相似拡大・縮小。倍率は隠れた入力にせず，長さと面積を直接渡す。
  pool(){const out=[];for(let k=1;k<=10;k++){const s=k/2;if(s!==1)out.push({b:14*s,e:+n(26.8*s*s),o:76*s*s});}return out;},
  ans({b,e,o}){const a=(5*e+o)/2,h=a*2/b;return [+n(2*e*h/3)];},
  make(g){const {b,e,o}=g,[v]=this.ans(g),i=+n(3*e),z=+n(2*e),sum=+n(i+z+o),a=+n(sum/2),height=+n(a*2/b);return [[
    lead(30,77,1,'右の図は，三角すいの展開図です．次のアからオのことがわかっています．'),
    raw(95,30,65,54,net(b)),
    txt(14,57,140,`ア　直線 <b>AC</b> と直線 <b>AD</b> の長さが等しい．<br>イ　直線 <b>FD</b> と直線 <b>FE</b> の長さが等しい．<br>ウ　${maru('い')}と${maru('え')}の面積の比は <b>3：2</b>．<br>エ　${maru('あ')}と${maru('い')}の面積の合計は，${maru('う')}と${maru('え')}の面積の合計より <b>${e}${cm2}</b> 大きい．<br>オ　${maru('あ')}と${maru('う')}の面積の合計は，${maru('い')}と${maru('え')}の面積の合計より <b>${o}${cm2}</b> 大きい．`),
    txt(14,115,140,`この展開図を組み立てたときにできる三角すいの体積は何 <b>${cm3}</b> ですか．`),
    box(14,125,130,137,`展開図を組み立てると，ABとAFが重なり，CDとEDが重なり，BCとFEが重なることがわかるので，それぞれの辺は等しいことになります。さらにア，イの条件から，${maru('あ')}と${maru('う')}は合同であることがわかります。つまり，${maru('あ')}：${maru('う')}の面積比は1：1です。<br>ウの条件と合わせ考えると，下のようになります。<br>${table([[maru('あ'),maru('い'),maru('う'),maru('え')],[shikaku('1'),'③',shikaku('1'),'②']])}<br>エから，${e}${cm2} は①となり，③＝${i}${cm2}，②＝${z}${cm2} とわかります。さらにオより，${shikaku('2')}＝${i}＋${z}＋${o}＝${sum}${cm2} となるので，${shikaku('1')}＝${a}${cm2} です。<br>以上より，ABの長さは ${a}×2÷${b}＝${height}cm です。<br>ここで，${maru('え')}を底面として見取り図を描くと右のようになり，求める体積は<br>${z}×${height}×${fr(1,3)}＝${U(v+cm3)} となります。`),
    raw(147,169,53,57,`<div class="sol" style="padding:0">${pyramid(b,height)}</div>`),
    ans(108,264,29.5,13.3,'答',cm3,v),
  ]];},
};

/* ───── 第3回 レベルB [2] コピーの料金 ───── */
function copyCases({N,C}){
  const high=(50*N-C)/20, mid=(40*N-C)/10, rem=C/10-3*N, rows=[];
  for(let a=10;a>=1;a--){const b=rem-2*a,c=N-a-b;if(b>=11&&b<=30)rows.push([a,b,c]);}
  return {high,mid,rem,rows};
}
TPL.b32 = {
  round:3, level:'B', no:2, field:'場合の数', name:'コピーの料金', src:'第3回 レベルB [2]', subs:3,
  lab:['(1)','(2)①','(2)②'], sep:['','','，'],
  book:{N1:26,C1:1110,N:60,C:2180}, bookAns:[19,1,[31,32,41,'']],
  pool(){const out=[];for(let N1=24;N1<=30;N1++)for(let low=4;low<=9;low++)for(let N=56;N<=60;N++)for(let C=2000;C<=2300;C+=20){
    const C1=40*N1+10*low,g={N1,C1,N,C},q=copyCases(g),valid=q.rows.filter(r=>r[2]>=31);
    if(N1-low<=10||C>=40*N||!Number.isInteger(q.high)||N-q.high<2||N-q.high>20||q.high<31||q.mid>=31||valid.length<1||valid.length>3)continue;
    if(N1===26&&C1===1110&&N===60&&C===2180)continue;
    const vals=[...new Set([q.high,...valid.map(r=>r[2])])];if(vals.length<=4)out.push(g);
  }return sample(out);},
  ans(g){const low=(g.C1-40*g.N1)/10,q=copyCases(g),v=[...new Set([q.high,...q.rows.filter(r=>r[2]>=31).map(r=>r[2])])].sort((a,b)=>a-b);while(v.length<4)v.push('');return [g.N1-low,1,v];},
  make(g){const {N1,C1,N,C}=g,[one,num,values]=this.ans(g),low=N1-one,q=copyCases(g),valid=q.rows.filter(r=>r[2]>=31), bad=q.rows.find(r=>r[2]===30), rows=valid.concat(bad?[bad]:[]), maxLow=Math.min(10,N-q.high-1),otherLow=N-q.high-maxLow;
    const bars=svg(48,48,`<defs><pattern id="r3copydots" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".15" fill="currentColor"/></pattern></defs>`
      +`<path d="M7 4H19V14H31V24H43V34H7Z M19 4V34M31 14V34M7 24H43"/><path d="M7 24H43V34H7Z" style="fill:url(#r3copydots)"/>`
      +T(3,18,'5','middle',3.4)+arc(19,14,19,34,3,'4',3.4)+T(22,10,'2','middle',3.4)+T(34,20,'1','middle',3.4)+T(46,30,'3','middle',3.4)
      +T(13,39,'○','middle',3.4)+T(25,39,'△','middle',3.4)+T(37,39,'□','middle',3.4)+arc(7,34,43,34,11,N+'枚',3.4));
    return [[
      lead(30,140,2,'ある文具店でコピーをすると，<b>10</b> 枚以下なら単価が <b>50</b> 円，<b>11</b> 枚以上 <b>30</b> 枚以下なら単価が <b>40</b> 円，<b>31</b> 枚以上なら単価が <b>30</b> 円になります．'),
      txt(14,58,140,`(1) 昨日コピーした人は <b>2</b> 人で，合わせて <b>${N1}</b> 枚，合計金額は <b>${C1}</b> 円でした．多くコピーした人の枚数は何枚ですか．`),
      box(14,76,130,74,`多くコピーした人は ${N1}÷2 より多く，少ない方の人は ${N1}÷2 より少ない枚数です。<br>● 2人とも単価40円でコピーした場合<br>40×${N1}＝${40*N1}円＜${C1}円ですので，条件に合いません。<br>● 多くコピーした人が単価40円，少ない方の人が単価50円でコピーした場合<br>（${C1}−40×${N1}）÷（50−40）＝${low}枚となり，条件に合います。<br>したがって，求める答えは ${N1}−${low}＝${U(one+'枚')} です。`),
      ans(108,152,29.5,13.3,'答','枚',one),
      txt(14,170,140,`(2) 今日コピーした人は <b>3</b> 人で，合わせて <b>${N}</b> 枚，合計金額は <b>${C}</b> 円でした．<br>① 単価 <b>30</b> 円でコピーした人は何人いましたか．`),
      box(14,188,130,69,`2人の場合ですでに31枚×2＝62枚以上コピーすることになるので，単価30円でコピーした人の人数は2人よりも少ないことがわかります。<br>また，0人の場合，最低でも40円×${N}枚＝${40*N}円（＞${C}円）必要となるため，単価30円でコピーした人の人数は0人よりも多いことがわかります。<br>したがって，0人＜30円でコピーした人の数＜2人 となるので，${U('1人')} とわかります。`),
      ans(108,259,29.5,13.3,'答','人',num),
    ],[
      txt(14,18,140,'② <b>3</b> 人のうち，最も多くコピーした人の枚数は何枚ですか．考えられる枚数をすべて答えなさい．答の欄は，すべて使うとは限りません．'),
      box(14,35,130,166,`30円の人が1人となることから，下のように分類して調べます。<br>${table([['','50円<br>10枚以下','40円<br>11〜30枚','30円<br>31枚〜'],['オ','2人','','1人'],['カ','','2人','1人'],['キ','1人','1人','1人']])}<br>● オの場合<br>（50×${N}−${C}）÷（50−30）＝${q.high}枚，${N}−${q.high}＝${N-q.high}枚＝${maxLow}枚＋${otherLow}枚 となり，50円の2人が${maxLow}枚，${otherLow}枚であれば適することがわかります。<br>● カの場合<br>30円の人が（40×${N}−${C}）÷（40−30）＝${q.mid}枚となります。30円の人は31枚以上でなければならないので適しません。<br>● キの場合<br>50×○枚＋40×△枚＋30×□枚＝${C}円 より，<br>5×○＋4×△＋3×□＝${C/10} です。<br>右の図から，${C/10}−3×${N}＝${q.rem} となり，<br>2×○＋1×△＝${q.rem} となります。<br>ここで，○は10枚以下なので，○，△は次の表のように求められ，合計${N}枚であることから□も求められます。<br><div style="clear:both">${table([['○',...rows.map(r=>r[0])],['△',...rows.map(r=>r[1])],['□',...rows.map(r=>r[2]>=31?r[2]:`<s>${r[2]}</s>`)],['計',...rows.map(()=>N)]])}</div>${bad?'□＝30は31以上でないので不適です。<br>':''}以上からキの場合，${valid.map(r=>r[2]+'枚').join('，')} が答えとなります。したがって答えは，${U(values.filter(v=>v!=='').join('枚，')+'枚')} です。`),
      raw(152,117,48,48,`<div class="sol" style="padding:0">${bars}</div>`),
      ...values.map((v,i)=>ans(24+(i%2)*44,204+Math.floor(i/2)*16,29.5,13.3,i===0?'答':'','枚',v)),
    ]];
  },
};

/* ───── 第3回 レベルC [1] 車の故障 ───── */
// 計算用は分で保持し，表示は原本どおり時間・分にする。
const hours = m => m%60 === 0 ? m/60 : fr(...ratio(m,60));
const time = m => (m >= 60 ? Math.floor(m/60)+'時間' : '') + (m%60 || m===0 ? m%60+'分' : '');
TPL.c31 = {
  round:3, level:'C', no:1, field:'速さ', name:'車の故障', src:'第3回 レベルC [1]', subs:1, lab:['答'], hide:['f','e','l'],
  book:{f:60,e:80,l:40,p:60,d:50}, bookAns:[200],
  pool(){const out=[];for(const f of [60,90,120])for(const e of [40,60,80,100])for(const l of [20,30,40,50,60])for(const p of [50,60,75])for(let d=20;d<=80;d+=10){
    const cd=l*p/(100-p),cb=(e+l)*p/(100-p),v=d*60/cd,D=v*(f+cb)/60;
    if(![cd,cb,v,D].every(Number.isInteger)||v<30||v>90||cb>300||f+cd>=f+cb||D===200)continue;
    out.push({f,e,l,p,d});
  }return sample(out);},
  ans({f,e,l,p,d}){const cd=l*p/(100-p),cb=(e+l)*p/(100-p);return [+n(d/cd*(f+cb))];},
  make(g){const {f,e,l,p,d}=g,[D]=this.ans(g),[fast,slow]=ratio(100,p),cd=+n(l/(fast-slow)*slow),cb=+n((e+l)/(fast-slow)*slow),v=+n(d*60/cd);
    const x=10,W=99,C=x+W*f/(f+cb),J=x+W*(f+cd)/(f+cb),end=x+W;
    const row=(y,label,delayAt)=>T(5,y+1,label,'middle',3)+L(x,y,delayAt,y)+arrow(delayAt,y)+L(delayAt,y,end,y,'d')+arrow(end,y);
    const fig=svg(127,64,
      L(x,8,x,61)+L(C,8,C,61)+L(end,8,end,61)+L(J,29,J,61,'d')+T(x,5,'A','middle',3)+T(C,5,'C','middle',3)+T(J,27,'D','middle',3)+T(end,5,'B','middle',3)
      +row(16,'ア',end)+row(36,'イ',C)+row(56,'ウ',J)+L(C,36,J,36,'d')+arrow(J,36)
      +T((x+C)/2,12,time(f),'middle',3)+T(end-1.5,23,time(e)+'前','end',2.8)+T(end-1.5,43,time(l)+'遅れ','end',2.8)+T(end+2,57,'ちょうど','start',2.8)
      +T((C+J)/2,52,d+'km','middle',3));
    return [[
      lead(30,140,1,`<b>A</b> 町にいる人が <b>B</b> 町のコンサートを見に行くために車で出発しました．車の速度は一定で，開演の <b>${time(e)}</b>前に着く予定でしたが，出発して <b>${time(f)}</b>後，故障のため速度を <b>${p}％</b> にしなければならなくなり，開演の時刻に <b>${time(l)}</b>遅れてしまいました．故障するのがもう <b>${d}km</b> だけ <b>B</b> 町に近ければ開演の時刻にちょうど間に合うところでした．<b>A</b> 町と <b>B</b> 町の間の距離は何 <b>km</b> ですか．`),
      box(14,80,130,175,`${fig}<br>アとイを比べると，<br>${time(e)}＋${time(l)}＝${time(e+l)} → CB間で生まれる差<br>1：${n(p/100)}＝${fast}：${slow}，時間の比は ${slow}：${fast}<br>${time(e+l)}÷${fast-slow}×${slow}＝${time(cb)} … CB間を進むのにかかる時間<br><br>イとウを比べると，<br>${time(l)}の差はCD間で生まれる。時間の比は ${fast}：${slow}<br>${time(l)}÷${fast-slow}×${slow}＝${time(cd)} … CD間を進むのにかかる時間<br>となります。<br>はじめの速さは ${d}÷${hours(cd)}＝${v}km/時 なので，<br>${v}×（${hours(f)}＋${hours(cb)}）＝${U(D+'km')} です。<br><span class="hs">※ CB間とCD間の「かかる時間」は，故障する前の速さで進むときの時間です。</span>`),
      ans(108,257,29.5,13.3,'答','km',D),
    ]];
  },
};

/* ───── 第3回 レベルC [2] 砂糖水 ───── */
function sugar(g){const {A,B,s,p,q}=g,[a,b]=ratio(A,B),[c,d]=ratio(A*(100-q),B*(100-p)),total=A+B+s,after=total*c/(c+d),water=after*(100-p)/100,first=A-water;return {a,b,c,d,total,after:+n(after),water:+n(water),first:+n(first),pct:+n(first/A*100)};}
TPL.c32 = {
  round:3, level:'C', no:2, field:'割合と比', name:'砂糖水', src:'第3回 レベルC [2]', subs:3, sep:['：','：'],
  book:{A:600,B:400,s:98,p:10,q:25}, bookAns:[[3,2],[5,4],8.5],
  pool(){const out=[];for(let A=300;A<=900;A+=100)for(let B=200;B<=700;B+=100)for(const p of [10,20,25])for(const q of [20,25,30,40])for(let c=2;c<p;c++){
    if(q<=p)continue;const sa=A*(p-c)/(100-p),sb=B*(q-c)/(100-q),s=sa+sb,g={A,B,s:+n(s),p,q},z=sugar(g);
    if(![sa,sb,s,z.after,z.water,z.first].every(v=>near(v,1))||s>400||Math.max(z.c,z.d)>12||z.pct===8.5)continue;
    out.push(g);
  }return sample(out);},
  ans(g){const z=sugar(g);return [[z.a,z.b],[z.c,z.d],z.pct];},
  make(g){const {A,B,s,p,q}=g,z=sugar(g);return [[
    lead(30,140,2,`等しい濃さの砂糖水が，容器 <b>A</b> には <b>${A}g</b>，容器 <b>B</b> には <b>${B}g</b> 入っています．それぞれの容器にあわせて <b>${s}g</b> の砂糖を分けて入れ，よくかき混ぜたところ，容器 <b>A</b> の砂糖水の濃さは <b>${p}％</b> に，容器 <b>B</b> の砂糖水の濃さは <b>${q}％</b> になりました．ただし，砂糖水の濃さとは，砂糖水の重さに対する砂糖の重さの割合のことです．`),
    txt(14,80,140,'(1) はじめに容器 <b>A</b> に含まれていた水の量と容器 <b>B</b> に含まれていた水の量の比を，最も簡単な整数の比で表しなさい．'),
    box(14,98,130,40,`AとBの濃さは等しいので，砂糖水の量の比と水の量の比は等しくなります。<br>したがって，A：B＝${A}：${B}＝${U(z.a+'：'+z.b)} です。`),
    ans(73,140,29.5,13.3,'答 A：B＝','：',z.a),ans(113,140,29.5,13.3,'','',z.b),
    txt(14,160,140,'(2) 砂糖を分けて入れた後にできた容器 <b>A</b> の砂糖水の量と容器 <b>B</b> の砂糖水の量の比を，最も簡単な整数の比で表しなさい．'),
    box(14,179,130,76,`(1)より，水の量と水の割合に着目するとよさそうです。<br><div style="display:flex;gap:6mm"><div style="width:59mm">${table([['A：水の割合','砂糖水','水'],['□％',A+'g',circ(z.a)+'g'],['＋ 0％','','0g'],[(100-p)+'％','',circ(z.a)+'g']],2)}</div><div style="width:59mm">${table([['B：水の割合','砂糖水','水'],['□％',B+'g',circ(z.b)+'g'],['＋ 0％','','0g'],[(100-q)+'％','',circ(z.b)+'g']],2)}</div></div><br>上の表より，砂糖を分けて入れた後にできた砂糖水の量の比は，A：B＝${fr(circ(z.a),100-p)}：${fr(circ(z.b),100-q)}＝<span style="white-space:nowrap">${U(z.c+'：'+z.d)}</span> となります。`),
    ans(73,257,29.5,13.3,'答 A：B＝','：',z.c),ans(113,257,29.5,13.3,'','',z.d),
  ],[
    txt(14,18,140,'(3) はじめの砂糖水の濃さを求めなさい．'),
    box(14,29,130,92,`砂糖を分けて入れた後にできた砂糖水の量の合計は，${A}＋${B}＋${s}＝${z.total}g で，(2)より，A：B＝${z.c}：${z.d} になるので，Aの砂糖水は，${z.total}×${fr(z.c,`${z.c}＋${z.d}`)}＝${z.after}g になることがわかります。<br>水の量は，${z.after}×${n((100-p)/100)}＝${z.water}g ですから，はじめにAに含まれていた砂糖の量は，${A}−${z.water}＝${z.first}g となります。<br>したがって，はじめにあった砂糖水の濃さは，${fr(z.first,A)}×100＝${U(z.pct+'％')} となります。`),
    ans(24,123,29.5,13.3,'答','％',z.pct),
  ]];},
};
return TPL;
});
