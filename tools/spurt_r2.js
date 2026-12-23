/* 算数ラストスパート 第2回「周期を探り、活用する」 */
(function(f){ if(typeof module !== 'undefined' && module.exports) module.exports = f; else (self.LS_ROUNDS = self.LS_ROUNDS || []).push(f); })(function(H){
'use strict';
const { n, gcd, ratio, fr, U, disp, txt, box, ans, raw, lead, svg, T, L, arc } = H;
const TPL = {};
const frac = (a,b) => { const d=gcd(a,b); a/=d; b/=d; return b===1 ? a : (a>b ? Math.floor(a/b)+' '+a%b+'/'+b : a+'/'+b); };
const table = rows => '<table style="border-collapse:collapse;width:100%;text-align:center;line-height:1.3">'+rows.map(r=>'<tr>'+r.map(c=>'<td style="border:.2mm solid currentColor;padding:.7mm">'+c+'</td>').join('')+'</tr>').join('')+'</table>';
const arrow = (x,y,dx,dy) => { const r=Math.hypot(dx,dy), a=dx/r,b=dy/r; return `<path class="f" d="M${x} ${y}l${-2*a+b*.8} ${-2*b-a*.8}l${-1.6*b} ${1.6*a}Z"/>`; };
const dot = (x,y) => `<circle class="f" cx="${x}" cy="${y}" r=".6"/>`;
// 同じ小問に複数の数をまとめて書く枠。av の順は ans().flat() と一致。
const listAnswer = (x,y,w,values) => raw(x,y,w,13.3,`<div class="ab" style="width:${w}mm;height:13.3mm">${values.map(v=>`<b class="av">${disp(v)}</b>`).join('<span style="padding:0 2mm">，</span>')}</div>`);
const pairAnswer = (x,y,values) => [ans(x,y,29.5,13.3,'答 〈','，',values[0]),ans(x+40,y,29.5,13.3,'','〉',values[1])];

/* ───── レベルA [1] 7の倍数 ───── */
function sevenEnds(m,k){
  const ok=v=>[...String(v)].every(c=>+c>=1&&+c<=m);
  let a=+('1'.repeat(k)),b=+(String(m).repeat(k));
  while(a%m||!ok(a))a++; while(b%m||!ok(b))b--;
  return [a,b];
}
TPL.a21 = {
  round:2,level:'A',no:1,field:'数の性質',name:'数字と倍数',src:'第2回 レベルA [1]',subs:3,sep:['','，'],
  book:{start:2025,m:7,k:4},bookAns:[2030,[1113,7777],343],
  pool(){const o=[];for(let m=6;m<=9;m++)for(let k=3;k<=5;k++)for(let start=2020;start<=2027;start++)if(!(m===7&&k===4&&start===2025))o.push({start,m,k});return o;},
  ans({start,m,k}){return [Math.ceil(start/m)*m,sevenEnds(m,k),m**(k-1)];},
  make(g){const {start,m,k}=g,[v,[a,b],count]=this.ans(g),lower=+('1'.repeat(k)),upper=+(String(m).repeat(k));return [[
    lead(30,138,1,'以下の問いに答えなさい．'),
    txt(14,42,140,`(1) <b>${Array.from({length:m},(_,i)=>start+i).join('，')}</b> のうちから <b>${m}</b> の倍数をすべて選びなさい．`),
    box(14,58,130,44,`${start}から順に${m}で割って調べると，${v}÷${m}＝${v/m}となります。連続する${m}個の整数には${m}の倍数がかならず1個あります。答えは${U(v)}です。`),ans(80,104,60,13.3,'答','',v),
    txt(14,129,140,`<b>1</b> から <b>${m}</b> までの <b>${m}</b> 個の数字のうち，<b>${k}</b> 個の数字を使って <b>${k}</b> けたの <b>${m}</b> の倍数をつくります．ただし，同じ数字を何回も使ってよいものとします．`),
    txt(14,147,140,`(2) このような <b>${k}</b> けたの <b>${m}</b> の倍数の中で，最も小さい数と最も大きい数を求めなさい．`),
    box(14,164,130,64,`${lower}から順に調べて，${a}÷${m}＝${a/m}より，最小は${U(a)}です。${upper}から逆に調べて，${b}÷${m}＝${b/m}より，最大は${U(b)}です。`),ans(108,230,32,13.3,'答 最も小さい数','',a),ans(108,252,32,13.3,'最も大きい数','',b)
  ],[txt(14,18,140,`(3) このような <b>${k}</b> けたの <b>${m}</b> の倍数は全部で何個つくることができますか．`),
    box(14,29,130,166,`${lower}から${lower+m-1}までの連続する${m}個の整数には，${m}の倍数がかならず1個あります。上の${k-1}けたを決めると，一の位が1から${m}までの連続する${m}個の整数になります（このことに気付いてもらうための(1)です）。<br>したがって，上から${k-1}けたの組み合わせごとに，${m}の倍数が1個ずつあります。<br>${Array(k-1).fill(m).join('×')}＝${U(count+'個')}です。`),ans(30,197,29.5,13.3,'答','個',count)]];}
};

/* ───── レベルA [2] 円の中の玉 ───── */
// 円周上の進む向きは A→最下点→右下。半径は点線，玉の道筋は実線。
function ballFigure(kind,alpha=60,solution=false){
  const cx=23,cy=24,r=18, at=deg=>[cx+r*Math.cos(deg*Math.PI/180),cy+r*Math.sin(deg*Math.PI/180)];
  const start=150,step=180-2*alpha,A=at(start),B=at(start-step),C=at(start-2*step);
  const line=(a,b,c='')=>L(...a,...b,c);
  let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width=".25"/>`;
  s+=dot(cx,cy)+T(cx+1,cy-2,kind===1?'O（中心）':'O','start',3.1);
  if(kind===2){ const P=at(-35),prev=at(25),next=at(-95); s+=line([cx,cy],P,'d')+line(prev,P)+arrow(P[0]+(prev[0]-P[0])*.4,P[1]+(prev[1]-P[1])*.4,P[0]-prev[0],P[1]-prev[1])+line(P,next)+arrow(...next,next[0]-P[0],next[1]-P[1])+T(P[0]-2,P[1]+1,'○','end',2.7)+T(P[0]-3,P[1]-2,'○','end',2.7); }
  else {
    s+=line(A,[cx,cy],'d')+T(A[0]-1,A[1]+4,'A','end',3.3);
    if(kind===1){ const E=[A[0]+14,A[1]+4];s+=line(A,E)+arrow(...E,14,4)+`<path d="M${A[0]+5} ${A[1]-2.9}Q${A[0]+7} ${A[1]-1} ${A[0]+5.8} ${A[1]+1.7}"/>`+T(A[0]+8,A[1]-.5,'ア','start',3); }
    else {
      s+=line(A,B)+line(B,C)+arrow(...C,C[0]-B[0],C[1]-B[1])+T(B[0],B[1]+4,solution?'B':'1回目','middle',solution?3.6:3)+T(C[0]+1,C[1]+4,solution?'C':'2回目','start',solution?3.6:3)+T(A[0]+7,A[1]-.4,solution?'ア':alpha+'°','start',solution?3.6:3);
      s+=`<path d="M${A[0]+5.196} ${A[1]-3}A6 6 0 0 1 ${A[0]+5.196} ${A[1]+3}"/>`;
      if(!solution){const D=at(start-3*step),E=[C[0]+(D[0]-C[0])*.7,C[1]+(D[1]-C[1])*.7];s+=line(C,E)+arrow(...E,E[0]-C[0],E[1]-C[1]);}
      if(solution){ let old=A; const count=360/gcd(360,step); for(let k=1;k<=Math.min(count,36);k++){const p=at(start-k*step);s+=line(old,p)+line([cx,cy],p,'d');if(k>=3&&k<=5)s+=T(p[0]+(k===3?2:k===5?-2:0),p[1]+(k===4?-2:0),'ABCDEF'[k],'middle',3.6);old=p;} s+=T(cx-3,cy+5,'イ','middle',3.6); }
    }
  }
  const result=svg(48,49,s,'geo');
  return solution ? result.replace('width:48mm;height:49mm','width:35mm;height:36mm') : result;
}
TPL.a22 = {
  round:2,level:'A',no:2,field:'平面図形',name:'円の中の玉',src:'第2回 レベルA [2]',subs:2,
  book:{angle:65},bookAns:[6,36],
  pool(){const o=[];for(let angle=46;angle<=78;angle++)if(angle!==60&&angle!==65&&360/gcd(360,180-2*angle)<=60)o.push({angle});return o;},
  ans({angle}){return [6,360/gcd(360,180-2*angle)];},
  make(g){const {angle}=g,[a,b]=this.ans(g),step=180-2*angle,lcm=360*step/gcd(360,step);
    return [[
      lead(30,138,2,'円の中で玉を飛ばすゲームがあります．はじめに図 <b>1</b> のように <b>A</b> の位置からアの角度を決めて玉を飛ばします．玉はまっすぐに進み，円の内側の壁に当たると図 <b>2</b> のように，同じ印のついている角の大きさが等しくなるようにはね返ります．'),
      ...[1,2,3].map((k,i)=>raw(14+47*i,65,48,49,ballFigure(k))),
      ...[1,2,3].map((k,i)=>txt(14+47*i,63,15,'図 <b>'+k+'</b>')),
      txt(14,115,140,'(1) 図 <b>3</b> のように，<b>A</b> の位置からアの角度が <b>60°</b> になるように玉を飛ばしました．玉が初めて <b>A</b> の位置ではね返るのは何回目に壁に当たるときですか．'),
      box(14,140,130,43,`<div class="rt">${ballFigure(3,60,true)}</div>アの角度が60度のとき，三角形OABは正三角形になります。<br>玉が進む線は正六角形を描くので，はね返る回数は<br>360÷60＝${U(a+'回目')}`),
      ans(108,185,29.5,13.3,'答','回目',a),
      txt(14,204,140,`(2) 次に，<b>A</b> の位置からアの角度が <b>${angle}°</b> になるように玉を飛ばしました．玉が初めて <b>A</b> の位置ではね返るのは，何回目に壁に当たるときですか．`),
      box(14,229,130,36,`図のアが${angle}度のとき，イの角度は180−${angle}×2＝${step}°。玉が初めてAの位置に戻るのは，イの角度の合計が360の倍数になるときです。360と${step}の最小公倍数は${lcm}なので，${lcm}÷${step}＝${U(b+'回目')}`),
      ans(108,267,29.5,13.3,'答','回目',b),
    ]];
  },
};

/* ───── レベルB [1] 正六角形の辺上の2点 ───── */
function hexFigure(){
  const p=[[31,5],[7,19],[7,47],[31,61],[55,47],[55,19]];
  let s=`<path class="b" d="M${p.join('L')}Z"/>`;
  p.forEach((v,i)=>s+=T(v[0]+(i===1||i===2?-3:i===4||i===5?3:0),v[1]+(i===0?-2:i===3?5:1),'ABCDEF'[i]));
  s+=dot(23,9.67)+dot(39,9.67)+T(20,9.6,"P")+T(42,9.6,"Q")+L(26,1,20,4)+arrow(20,4,-6,3)+L(36,1,42,4)+arrow(42,4,6,3);
  return svg(63,69,s,'geo');
}
// 1秒区間の端点を共通分母で表す．区間内の出会いも整数の比として求める．
const improper=(a,b)=>{const d=gcd(a,b);return disp(b/d===1?a/d:(a/d)+'/'+(b/d));};
function hexScan(p,q,h,seconds){
  const D=p*q/gcd(p,q),pos=(t,v,stop)=>{const block=v+stop,k=Math.floor(t/block),r=t%block;return k*D+Math.min(r,v)*(D/v);};
  let target=6*D,events=[];
  for(let t=0;t<seconds;t++){
    const a=pos(t,p,h)+pos(t,q,2*h),b=pos(t+1,p,h)+pos(t+1,q,2*h);
    while(target<=b){if(target<=a)throw Error('停止中の出会い');const den=b-a,num=t*den+target-a,d=gcd(num,den);events.push([num/d,den/d]);target+=6*D;}
  }
  return {events,D,P:pos(seconds,p,h),Q:pos(seconds,q,2*h)};
}
function hexData(g){const {S,p=3,q=5,h=1,minutes}=g,scan=hexScan(p,q,h,minutes*60),[u,v]=scan.events;
  const progress=(f,t,stop)=>{const [a,b]=f,k=Math.floor(a/(b*(t+stop))),r=a-k*b*(t+stop);return k+Math.min(r,b*t)/(b*t);};
  const A=progress(u,p,h),B=progress(v,p,h),x=S*(4-A),y=S*(8-B),r=ratio(S*(B-A),S*(12-B-(6-A)));
  return {p,q,h,scan,u,v,x,y,dp:S*A,dq:S*(6-A),r};
}
let hexPool;
TPL.b21 = {
  round:2,level:'B',no:1,field:'速さ',name:'正六角形の辺上の2点',src:'第2回 レベルB [1]',subs:3,hide:['p','q'],
  book:{S:4,p:3,q:5,h:1,minutes:15},bookAns:[[5,3],'14 5/8',58],
  pool(){if(hexPool)return hexPool;const o=[];
    for(let h=1;h<=3;h++)for(let p=2;p<=8;p++)for(let q=p+1;q<=12;q++){
      const g={S:4,p,q,h,minutes:10+(p+q+h)%7},d=hexData(g);
      if(!d.v||d.u[1]>12||d.v[1]>24||d.x<=0||d.x>=4||d.y<=0||d.y>=4)continue;
      // Pは3→7，Qは2→4個の頂点を通る．停止時間は4h＝2×2h．
      for(let S=2;S<=12;S+=2){const z=hexData({...g,S});if(![z.x,z.y,z.dp,z.dq].every(v=>Math.abs(v*8-Math.round(v*8))<1e-8))continue;
        if(p===3&&q===5&&h===1)continue;o.push({...g,S});}
    }
    // 条件の全探索後に，全範囲から均等に100通りまで選ぶ．
    hexPool=o.filter((_,i)=>o.length<=100||Math.floor(i*100/o.length)!==Math.floor((i-1)*100/o.length));return hexPool;
  },
  ans(g){const d=hexData(g);return [d.r,frac(...d.u),d.scan.events.length];},
  make(g){const {S,minutes}=g,d=hexData(g),{p,q,h,x,y,dp,dq,r,u,scan}=d,[rr,t,count]=this.ans(g),sec=minutes*60,pc=6*(p+h),qc=6*(q+2*h),pl=Math.floor(sec/pc),ql=Math.floor(sec/qc),pr=sec%pc,qr=sec%qc,extra=count-pl-ql;
    const tr=ratio(dp*r[1],dq*r[0]),delta=tr[0]-tr[1],moving=u[0]-3*h*u[1];
    const where=(rem,travel,stop,labels)=>{const k=Math.floor(rem/(travel+stop)),a=rem%(travel+stop);return a===0?`${labels[k]}を出発するところ`:a>=travel?`${labels[k+1]}で停止しているところ`:`${labels[k+1]}の少し手前`;};
    return [[
      lead(30,79,1,`一辺 <b>${S}cm</b> の正六角形 <b>ABCDEF</b> の辺上を，矢印の方向に一定の速さで進む <b>2</b> 点 <b>P，Q</b> があります．点 <b>P</b> は各頂点で <b>${h}</b> 秒ずつ，点 <b>Q</b> は各頂点で <b>${2*h}</b> 秒ずつ停止します．いま，頂点 <b>A</b> を同時に出発したところ，辺 <b>DE</b> 上の <b>E</b> から <b>${n(x)}cm</b> のところではじめて出会い，次に辺 <b>BC</b> 上の <b>C</b> から <b>${n(y)}cm</b> のところで二度目に出会いました．`),raw(101,39,63,69,hexFigure()),
      txt(14,110,140,'(1) <b>P</b> と <b>Q</b> の速さの比をできるだけ簡単な整数の比で表しなさい．'),
      box(14,120,130,54,`PとQの動きについて整理します。<br>〈出発〜1回目の出会いまで〉<br>P：${S}×3＋（${S}−${n(x)}）＝${n(dp)}cm（${3*h}秒停止）<br>Q：${S}×2＋${n(x)}＝${n(dq)}cm（${4*h}秒停止）<br>〈1回目の出会い〜2回目の出会いまで〉<br>P：${S}×3＋${n(x)}＋${n(S-y)}＝${n(4*S+x-y)}cm（${4*h}秒停止）<br>Q：${n(S-x)}＋${S}＋${n(y)}＝${n(2*S-x+y)}cm（${4*h}秒停止）<br>停止時間が同じなので，速さの比は${n(4*S+x-y)}：${n(2*S-x+y)}＝${U(r.join('：'))}です。`),ans(78,176,29.5,13.3,'答','：',rr[0]),ans(118,176,29.5,13.3,'','',rr[1]),
      txt(14,197,140,'(2) 最初に出会ったのは出発してから何秒後ですか．'),
      box(14,207,130,58,`〈出発〜1回目の出会いまで〉の速さの3要素をまとめます。<br>${table([['','P','Q'],['速さ',r[0],r[1]],['時間','',''],['道のり',n(dp)+'cm',n(dq)+'cm']])}<br>時間の比は${fr(n(dp),r[0])}：${fr(n(dq),r[1])}＝${tr.join('：')}。この差${tr[0]}−${tr[1]}＝${delta}が，${4*h}秒−${3*h}秒＝${h}秒にあたります。<br>${h}×${fr(tr[0],delta)}＋${3*h}＝${U(disp(t)+'秒後')}です。`),ans(108,267,29.5,13.3,'答','秒後',t)
    ],[txt(14,18,140,`(3) 出発してから <b>${minutes}</b> 分間に，<b>P</b> と <b>Q</b> は何回出会いますか．`),
      box(14,29,130,140,`PとQの情報をまとめます。<br>${table([['','速さ（cm/秒）','1辺を進むのにかかる時間','Aを出発する時間周期'],['P',`${n(dp)}÷${improper(moving,u[1])}＝${improper(S,p)}`,`${S}÷${improper(S,p)}＝${p}秒`,`(${p}＋${h})×6＝${pc}秒`],['Q',`${n(dq)}÷${improper(u[0]-4*h*u[1],u[1])}＝${improper(S,q)}`,`${S}÷${improper(S,q)}＝${q}秒`,`(${q}＋${2*h})×6＝${qc}秒`]])}<br>${minutes}分後のPについては，${minutes}×60÷${pc}＝${pl}周あまり${pr}秒より，${pl}周して${where(pr,p,h,'ABCDEFA')}です。Qについては，${minutes}×60÷${qc}＝${ql}周あまり${qr}秒より，${ql}周して${where(qr,q,2*h,'AFEDCBA')}です。<br>余りに進んだ距離の合計は，${improper(scan.P-pl*6*scan.D,scan.D)}辺分＋${improper(scan.Q-ql*6*scan.D,scan.D)}辺分で，${extra?'6辺分以上，12辺分未満':'6辺分未満'}です。つまり，最後の余りの時間で${extra?'1回出会っています':'は出会っていません'}。<br>P，Qは2点の進んだきょりの合計が正六角形1周分になるたびに1回出会います。2点の合計で${pl}＋${ql}＝${pl+ql}周しているので，全部で${pl+ql}＋${extra}＝${U(count+'回')}出会います。`),ans(16,171,29.5,13.3,'答','回',count)]];
  }
};

/* ───── レベルB [2] 長方形の辺上の2点 ───── */
function rectFigure(s,v){
  return svg(137,36,T(3,3,'図1','start',3)+T(43,3,'図2','start',3)
    +'<path class="b" d="M5 10H23V28H5ZM48 10H120V28H48Z"/>'
    +L(5,10,23,28,'d')+arc(5,10,23,10,-4,s+'cm',3)+arc(23,10,23,28,-4,s+'cm',3)+arc(5,10,23,28,6,'アcm',3)
    +arc(48,10,120,10,-6,4*s+'cm',3)+arc(48,10,48,28,5,s+'cm',3)
    +T(46,9,'A')+T(46,33,'B')+T(122,33,'C')+T(122,9,'D')
    +L(48,10,73,10)+arrow(73,10,1,0)+T(71,8,'P','middle',3)+L(120,28,98,28)+arrow(98,28,-1,0)+T(100,33,'Q','middle',3),'geo');
}
function diagram(s,u){
  const x=t=>9+t*13, y=d=>49-d*10;
  let body=L(9,49,119,49)+L(9,49,9,5)+L(9,9,119,9)+T(6,8,4*s,'end',3)+T(5,49,'0','end',3)+T(1,3,'(cm)','start',3)+T(121,51,'(秒)','start',3);
  body+=`<path d="M${x(0)} ${y(0)}L${x(2)} ${y(4)}L${x(4)} ${y(0)}L${x(6)} ${y(4)}L${x(8)} ${y(0)}M${x(0)} ${y(4)}L${x(4)} ${y(0)}L${x(8)} ${y(4)}"/>`;
  [2,4,6,8].forEach(t=>body+=L(x(t),9,x(t),49,'d')+T(x(t),54,t*u,'middle',3));
  [1,4/3,5/3].forEach(t=>body+=L(x(t),9,x(t),49,'d'));
  body+=T(9,54,'0','middle',3)+T(12,38,'P','middle',3)+L(13,36,16,32)+arrow(16,32,3,-4)+T(12,20,'Q','middle',3)+L(13,16,17,20)+arrow(17,20,4,4);
  [1,5/3,3,5,19/3,7].forEach(t=>{const p=(t<=2?2*t:t<=4?8-2*t:t<=6?2*t-8:16-2*t),q=t<=4?4-t:t-4;body+=L(x(t),y(p),x(t),y(q),'b')+arrow(x(t),y(p),0,p>q?-1:1)+arrow(x(t),y(q),0,p>q?1:-1);});
  body+=T(x(1)-4.8,25,s+'cm','end',2.7)+arc(x(2),y(2),x(2),y(0),4,2*s+'cm',3);
  const mark=(x,y,label,square)=> (square?`<rect x="${x-1.6}" y="${y-2.5}" width="3.2" height="3.2"/>`:`<circle cx="${x}" cy="${y-1}" r="1.8"/>`)+T(x,y,label,'middle',2.6);
  body+=mark(19,12,'4',true)+mark(x(1)-2.6,25,'1',true)+mark(x(1.5),33.6,'2',false)+mark(x(5/3)+2.2,21.6,'1',false);
  return svg(124,58,body);
}
TPL.b22 = {
  round:2,level:'B',no:2,field:'速さ',name:'長方形の辺上の2点',src:'第2回 レベルB [2]',subs:3,
  book:{s:1,v:1,N:2026},bookAns:[1,3,2701],
  pool(){const o=[];for(let s=2;s<=9;s++)for(let v=1;v<=3;v++)if(s%v===0)for(let k=331;k<=336;k++)o.push({s,v,N:6*k+4});return o;},
  ans({s,v,N}){const u=s/v;return [u,3*u,(8*Math.floor(N/6)+5)*u];},
  make(g){const {s,v,N}=g,u=s/v,[a,b,c]=this.ans(g),q=Math.floor(N/6);
    return [[
      lead(30,138,2,`図 <b>1</b> のように，辺の長さが <b>${s}cm</b> の正方形の対角線の長さをア <b>cm</b> とします．また，図 <b>2</b> のようにたての長さが <b>${s}cm</b>，横の長さが <b>${4*s}cm</b> の長方形 <b>ABCD</b> があり，点 <b>P</b> は頂点 <b>A</b> を出発し，辺 <b>AD</b> 上を毎秒 <b>${2*v}cm</b> の速さ，点 <b>Q</b> は頂点 <b>C</b> を出発し，辺 <b>CB</b> 上を毎秒 <b>${v}cm</b> の速さで往復します．点 <b>P</b> と点 <b>Q</b> は同時に出発し，くり返し往復するものとします．`),
      raw(14,83,137,36,rectFigure(s,v)),
      txt(14,121,140,'(1) <b>PQ</b> の長さが <b>1</b> 回目にア <b>cm</b> となるのは出発してから何秒後ですか．'),
      raw(14,139,84,15,`<div class="sol">PQがアcmとなるのは横に${s}cmはなれるときです。<br>（${4*s}−${s}）÷（${2*v}＋${v}）＝${U(a+'秒後')}</div>`),
      ans(108,139,29.5,13.3,'答','秒後',a),
      txt(14,157,140,'(2) <b>PQ</b> の長さが <b>3</b> 回目にア <b>cm</b> となるのは出発してから何秒後ですか．'),
      box(14,174,130,90,`PとQが同じ直線上を動いていると仮定して，動きをダイヤグラムで表します。Pは${4*s}×2÷${2*v}＝${4*u}秒ごと，Qは${4*s}×2÷${v}＝${8*u}秒ごとに出発点に戻るので，${8*u}秒を周期としてかきます。<br>${diagram(s,u)}横に${s}cmはなれるところは1周期で6回です。<br>したがって，3回目は${2*u}＋${u}＝${U(b+'秒後')}です。`),
      raw(152,218,48,42,`<div class="sol"><span class="hs">※ ${2*u}秒後の横の差は${2*s}cmです。横の差が${2*s}cmから${s}cmへ，毎秒${v}cmずつ縮むので，${s}÷${v}＝${u}秒かかります。</span><!--sol--></div>`),
      ans(108,266,29.5,13.3,'答','秒後',b),
    ],[
      txt(14,18,140,`(3) <b>PQ</b> の長さが <b>${N}</b> 回目にア <b>cm</b> となるのは出発してから何秒後ですか．`),
      box(14,29,130,44,`${N}÷6＝${q}周期あまり4となるので，最後の4回目は${q+1}周期目の${5*u}秒後とわかります。<br>求める答えは${8*u}×${q}＋${5*u}＝${U(c+'秒後')}です。`),
      ans(16,75,29.5,13.3,'答','秒後',c),
    ]];
  },
};

/* ───── レベルC [1] 5けたの数の列 ───── */
// 10ずつ進む数列の中の d の倍数（10と互いに素）。
function multiples(a,b,d){const first=10000*a+b,last=first+9990;let lo=first,hi=last;while(lo%d)lo+=10;while(hi%d)hi-=10;return {lo,hi,count:(hi-lo)/(10*d)+1};}
TPL.c21 = {
  round:2,level:'C',no:1,field:'数の性質',name:'5けたの数の列',src:'第2回 レベルC [1]',subs:4,sep:['','，'],
  book:{a:2,b:3,d:7},bookAns:[1000,[20013,20043,20073],333,572],
  // 最初の3の倍数が d の倍数でもある，という原本の誘導を保つ。
  pool(){const o=[];for(const d of [7,11,13])for(let a=1;a<=9;a++)for(let b=0;b<=9;b++)if(!(a===2&&b===3&&d===7)&&multiples(a,b,3).lo===multiples(a,b,d).lo)o.push({a,b,d});return o;},
  ans({a,b,d=7}){const x=multiples(a,b,3),y=multiples(a,b,d),z=multiples(a,b,3*d);return [1000,[x.lo,x.lo+30,x.lo+60],x.count,1000-x.count-y.count+z.count];},
  make(g){const {a,b,d=7}=g,first=a*10000+b,last=first+9990,[total,three,c3,neither]=this.ans(g),x=multiples(a,b,3),y=multiples(a,b,d),z=multiples(a,b,3*d),pad=k=>String(k).padStart(3,'0'),mid=v=>(v-first)/10;
    return [[
      lead(30,138,1,`下のように，<b>${first}</b> からはじまり，一万の位が <b>${a}</b> で一の位が <b>${b}</b> になる <b>5</b> けたの数を小さい順に並べました．`),
      txt(14,55,145,`<b>${first}，${first+10}，${first+20}，${first+30}，……，${last-30}，${last-20}，${last-10}，${last}</b>`),
      txt(14,68,140,'(1) 全部で何個の数が並んでいますか．'),
      box(14,77,130,23,`まん中の3けた（十の位，百の位，千の位）に注目しましょう。<br>000，001，002，003，…，997，998，999 なので，999＋1＝${U(total+'個')}です。`),
      ans(108,102,29.5,13.3,'答','個',total),
      txt(14,121,140,'(2) <b>3</b> の倍数を小さい方から順に <b>3</b> つ答えなさい．'),
      box(14,130,130,32,`問題本文に並んでいるものから${three[0]}がすぐに見つかります。その次は十の位に3ずつ加えていけばよいことになります。<br>${U(three.join('，'))} が答えです。`),
      txt(42,167,8,'答'),listAnswer(51,164,93,three),
      txt(14,189,140,'(3) <b>3</b> の倍数は全部で何個ありますか．'),
      box(14,198,130,65,`最大の3の倍数は${x.hi}ですから，(1)と同じようにまん中の3けたに注目して<br>${[mid(x.lo),mid(x.lo)+3,mid(x.lo)+6,mid(x.lo)+9].map(pad).join('，')}，…，${pad(mid(x.hi)-3)}，${pad(mid(x.hi))}<br>となります。<br>（${mid(x.hi)}−${mid(x.lo)}）÷3＋1＝${U(c3+'個')}です。`),
      ans(108,265,29.5,13.3,'答','個',c3),
    ],[
      txt(14,18,140,`(4) <b>3</b> でも <b>${d}</b> でも割り切れない数は全部で何個ありますか．`),
      box(14,29,130,136,`最小の${d}の倍数は${y.lo}，最大の${d}の倍数は${y.hi}です。${d}の倍数は，${d}と10の最小公倍数である${10*d}ずつ数値が増えるので，<br>（${y.hi}−${y.lo}）÷${10*d}＋1＝${y.count}個あります。<br>また，(2)から${y.lo}が3の倍数であることがわかっており，かつ${d}の倍数なので，${y.lo}は${3*d}の倍数です。最大の${3*d}の倍数は${z.hi}です。<br>${3*d}と10の最小公倍数である${30*d}ずつ数値が増えるので，<br>（${z.hi}−${z.lo}）÷${30*d}＋1＝${z.count}個あります。<br>したがって，求める答えは<br>1000−（${c3}＋${y.count}−${z.count}）＝${U(neither+'個')} とわかります。<br><span class="hs">※ 3の倍数と${d}の倍数を足すと，両方の倍数である${3*d}の倍数を2回数えます。その分を1回引いてから，全体から除きます。</span>`),
      ans(16,167,29.5,13.3,'答','個',neither),
    ]];
  },
};

/* ───── レベルC [2] 記号〈A，B〉 ───── */
const rep=(a,b)=>`〈${a}，${b}〉`;
// 各位が同じ数の余りを，巨大な整数を作らずに調べる．
function repRemainder(a,b,d){let r=0;for(let i=0;i<b;i++)r=(10*r+a)%d;return r;}
function repPattern(d){const periods=[];for(let a=1;a<=9;a++){let b=1;while(b<=18&&repRemainder(a,b,d))b++;if(b<=18)periods.push([a,b]);}const cycle=periods.reduce((v,[a,b])=>v*b/gcd(v,b),1),group=[];for(let b=1;b<=cycle;b++)for(const [a,t] of periods)if(b%t===0)group.push([a,b]);return {periods,cycle,group};}
function repNth(d,nth){const {cycle,group}=repPattern(d),q=Math.floor((nth-1)/group.length),[a,b]=group[(nth-1)%group.length];return [a,b+q*cycle];}
TPL.c22 = {
  round:2,level:'C',no:2,field:'数の性質',name:'記号〈A，B〉',src:'第2回 レベルC [2]',subs:5,
  lab:['(1)①','(1)②','(2)','(3)①','(3)②'],sep:['','，','，','，','，'],
  book:{m:100,k:100,d1:15,d2:101,d3:18},bookAns:[5,[5,3],[1,48],[6,3],[4,153]],
  pool(){const o=[];for(const d1 of [15,45])for(const d2 of [11,101,111])for(const d3 of [12,18,36,45,72])for(const m of [92,100])for(const k of [95,100])if(!(d1===15&&d2===101&&d3===18&&m===100&&k===100))o.push({m,k,d1,d2,d3});return o.filter((_,i)=>i%2===0);},
  ans({m,k,d1=15,d2=101,d3=18}){return [5,repNth(d1,1),repNth(d2,m),repNth(d3,1),repNth(d3,k)];},
  make(g){const {m,k,d1=15,d2=101,d3=18}=g,[a,b,c,d,e]=this.ans(g),len=repNth(d2,1)[1],pat=repPattern(d3),size=pat.group.length,mq=Math.floor((m-1)/9),mr=(m-1)%9+1,kq=Math.floor((k-1)/size),kr=(k-1)%size+1,tail=d3===6?2:d3===12||d3===36?4:d3===72?8:d3===45?5:2,sum=d3/tail;
    const lengths=[...new Set(pat.group.map(v=>v[1]))];
    const group=svg(120,34,[0,1].map(j=>pat.group.map(([a,b])=>T(2+lengths.indexOf(b)*19+j*62,5+pat.group.filter(v=>v[1]===b).findIndex(v=>v[0]===a)*6,rep(a,b+j*pat.cycle),'start',2.8)).join('')+T(27+j*62,32,(j+1)+'グループ','middle',3)).join('')+L(59,0,59,34));
    return [[
      lead(30,138,2,'各位の数がすべて同じである整数を，記号 <b>〈A，B〉</b> を用いて，'),
      raw(42,45,78,15,svg(78,15,T(0,5,'〈A，B〉＝','start',3.7)+T(29,5,'AA……A','start',3.7)+'<path d="M29 7q0 2 2 2h9q2 0 2 2q0 -2 2 -2h9q2 0 2 -2"/>'+T(42,14,'B個','middle',3.5))),
      txt(14,62,140,`と表すことにします．例えば，<b>〈1，4〉＝1111，〈2，6〉＝222222</b> となります．また，<b>${rep(1,len)}</b> は <b>${d2}</b> の倍数で各位の数がすべて同じである最小の整数です．`),
      txt(14,96,140,`(1) <b>${d1}</b> の倍数で各位の数がすべて同じである整数を，記号 <b>〈A，B〉</b> を用いて表します．`),
      txt(14,113,140,`① <b>${d1}＝5×${d1/5}</b> より，<b>〈A，B〉</b> は <b>5</b> の倍数です．このことから <b>A</b> はいくつとわかりますか．`),
      raw(154,113,45,64,`<div class="sol">① 5の倍数の末尾は0か5ですから，各位の数は5です。<br>② ${d1/5}の倍数でもあるので，各位の和が${d1/5}の倍数となる最小の個数は${b[1]}個です。<!--sol--></div>`),ans(108,132,29.5,13.3,'答','',a),
      txt(14,151,140,`② <b>${d1}</b> の倍数で各位の数がすべて同じである整数のうち，最小の整数を記号 <b>〈A，B〉</b> を用いて表しなさい．`),...pairAnswer(68,171,b),
      txt(14,191,140,`(2) <b>${d2}</b> の倍数で各位の数がすべて同じである整数のうち，小さい方から数えて <b>${m}</b> 番目の整数を記号 <b>〈E，F〉</b> を用いて表しなさい．`),
      box(14,216,130,47,`同じ数が${len}個，${2*len}個，${3*len}個，…と，${len}の倍数個並んでいるとき${d2}の倍数となります。<br>${'1'.repeat(len)}，${'2'.repeat(len)}，…，${'9'.repeat(len)}，${'1'.repeat(2*len)}，…<br>${m}÷9＝${Math.floor(m/9)}あまり${m%9}より，${mq+1}組目の${mr}番目なので，E＝${c[0]}，F＝${len}×${mq+1}＝${c[1]}。<br>答えは${U(rep(...c))}です。`),...pairAnswer(68,265,c)
    ],[
      txt(14,18,140,'(3) 次の問いに答えなさい．'),txt(14,27,140,`① <b>${d3}</b> の倍数で各位の数がすべて同じである整数のうち，最小の整数を記号 <b>〈G，H〉</b> を用いて表しなさい．`),
      box(14,44,130,83,`${d3}＝${tail}×${sum}より，末尾の${tail===4?2:tail===8?3:1}けたが${tail}の倍数になる条件で，使える数字は${pat.periods.map(v=>v[0]).join('，')}です。また，${sum}の倍数でもあるので，各位の和が${sum}の倍数になるようにします。<br>${pat.periods.map(([a,b])=>`各位の数が${a}のとき → ${rep(a,b)}`).join('<br>')}<br>このうち，最小なのは${U(rep(...d))}です。`),...pairAnswer(32,129,d),
      txt(14,155,140,`② <b>${d3}</b> の倍数で各位の数がすべて同じである整数のうち，小さい方から数えて <b>${k}</b> 番目の整数を記号 <b>〈I，J〉</b> を用いて表しなさい．`),
      box(14,173,130,89,`小さい方から書いていくと，<br>${group}<br>1グループは${size}個で，次のグループでは各整数のけた数が${pat.cycle}けたずつ増えます。<br>${k}÷${size}＝${Math.floor(k/size)}あまり${k%size}より，${kq+1}グループの${kr}番目なので，I＝${e[0]}，J＝${pat.cycle}×${kq}＋${pat.group[kr-1][1]}＝${e[1]}です。<br>求める答えは${U(rep(...e))}です。`),...pairAnswer(32,264,e)
    ]];
  }
};
return TPL;
});
