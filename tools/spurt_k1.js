/* 夏期第1回「麻布の『数の世界』を楽しむ」。読取記録は notes_spurt_kaki.md。 */
(function(f){if(typeof module!=='undefined'&&module.exports)module.exports=f;else(self.LS_ROUNDS=self.LS_ROUNDS||[]).push(f);})(function(H){
'use strict';
const {fr,U,disp,txt,box,ans,raw,lead,svg,T,L}=H,TPL={};
function bold(s){let b=0;return s.split(/(<[^>]*>)/).map(t=>{if(t[0]==='<'){if(/^<b(?:\s|>)/.test(t))b++;if(/^<\/b>/.test(t))b--;return t;}return b?t:t.replace(/\(\d\)|[A-Z]+|\d+(?:\.\d+)?/g,m=>m[0]==='('?m:'<b>'+m+'</b>');}).join('');}
const q=(y,s,w=130,x=14)=>txt(x,y,w,bold(s)),head=(s,no=1)=>lead(30,130,no,bold(s));
const sumDigits=x=>[...String(x)].reduce((s,v)=>s+Number(v),0);
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const label=i=>'アイウエオカキクケコ'[i];
function table(rows,width=124,heights=[]){return `<table style="width:${width}mm;border-collapse:collapse;table-layout:fixed;text-align:center">${rows.map((r,i)=>`<tr style="height:${heights[i]||7}mm">${r.map(v=>`<td style="border:.25mm solid currentColor;padding:0 .4mm">${v}</td>`).join('')}</tr>`).join('')}</table>`;}
function answerTable(x,y,width,heads,rows,unit='',extra=0){
 const cols=heads.length,h=9,rh=13;
 return `<div class="pre" style="right:${210-x+2.2}mm;top:${y+h}mm;height:${(rows.length+extra)*rh}mm">答</div>`+raw(x,y,width,h+(rows.length+extra)*rh,table([heads,...rows.map(row=>row.map(v=>(String(v).length>5?`<span style="display:inline-block;transform:scale(.82);margin:0 -3mm"><b class="av">${disp(v)}</b></span>`:`<b class="av">${disp(v)}</b>`)+unit)),...Array.from({length:extra},()=>heads.map(()=>unit))],width,[h,...Array(rows.length+extra).fill(rh)]));
}
const decDigits=(d)=>{let r=1,s='';do{r*=10;s+=Math.floor(r/d);r%=d;}while(r!==1);return s;};
function wData({d,k,pos,shift}){const digits=decDigits(d),len=digits.length,pair=[digits[(pos+shift-1)%len],digits[(pos+shift)%len]],num=Number(10n**BigInt(shift)%BigInt(d));return {digits,len,pair,num,digit:Number(digits[(k-1)%len])};}
TPL.k1w0={round:11,level:'A',no:0,field:'数の性質',name:'くり返す小数',src:'夏期第1回 ウォーミングアップ [0]',subs:2,hide:['shift'],book:{d:19,k:2027,pos:10,shift:3},bookAns:[4,12],
 pool(){const out=[];for(const d of [7,17,23,29])for(const shift of [1,2,3,4]){const g={d,k:2028+shift,pos:d===7?2:7,shift},w=wData(g);let hits=0;for(let i=0;i<w.len;i++)if(w.digits[i]===w.pair[0]&&w.digits[(i+1)%w.len]===w.pair[1])hits++;if(hits===1&&w.num!==12&&w.digit!==4)out.push(g);}return out;},
 ans(g){const w=wData(g);return [w.digit,w.num];},
 make(g){const {d,k,pos,shift}=g,{digits,len,pair,num,digit}=wData(g),r=k%len,place=r||len,basePair=(pos+shift-1)%len+1,power=10**shift;
 return [[head(`${fr(1,d)} を小数で表すと，0.<span style="word-break:break-all">${digits}${digits.slice(0,7)}</span>…となり，${len} 桁ごとに同じ数字をくり返す小数になります．そして，${fr(2,d)}，${fr(3,d)}，……，${fr(d-1,d)} はどれも，${len} 桁ごとに同じ数字をくり返す小数になります．以下の問いに答えなさい．`,0),
 q(64,`(1) ${fr(1,d)} を小数で表したとき，小数第 ${k} 位の数はいくつですか．`),
 box(14,74,130,47.5,`「${digits}」の${len}桁がくり返されます。<br>${k}÷${len}＝${Math.floor(k/len)}周期あまり${r}より，${r===0?'1周期の最後':'「'+digits+'」の'+place+'桁目'}の ${U(digit)} が答えです。`),ans(106,122.5,27,14,'答','',digit),
 q(148,`(2) ${fr('n',d)} を小数で表したところ，小数第 ${pos} 位が ${pair[0]}，小数第 ${pos+1} 位が ${pair[1]} になりました．このとき，<b>n</b> に当てはまる最も小さい整数はいくつですか．`),
 box(14,166,130,96.5,`循環する「${digits}」の中で，${pair[0]}と${pair[1]}がとなり合うのは第${basePair}位と第${basePair+1}位です。<br>これを第${pos}位，第${pos+1}位にするには，位を${shift}つ左にずらします。<br>そこで，${fr(1,d)}を${power}倍して小数点の位置をずらして考えます。<br>${fr(1,d)}×${power}＝${fr(power,d)}＝${Math.floor(power/d)}${fr(num,d)}<br>整数部分を除いた${fr(num,d)}は，求める2桁を指定の位にもつので，<br>最も小さい整数は ${U('n＝'+num)} です。`),ans(106,263.5,27,14,'答','',num)]];
 }
};
function aData({lo,hi}){const m=(hi-lo+1)/10;return {m,a:4*m,b:9*m*m};}
TPL.k1a1={round:11,level:'A',no:1,field:'数の性質',name:'平方数の一の位',src:'夏期第1回 レベルA [1]',subs:2,book:{lo:10,hi:99},bookAns:[36,729],
 pool(){return [[1,6],[1,7],[1,8],[1,9],[2,6],[2,7],[2,8],[2,9],[3,7],[3,8],[3,9],[4,9]].map(([a,b])=>({lo:10*a,hi:10*b-1}));},ans(g){const {a,b}=aData(g);return [a,b];},
 make(g){const {lo,hi}=g,{m,a,b}=aData(g),count=hi-lo+1;
 return [[head(`${lo}×${lo}，${lo+1}×${lo+1}，${lo+2}×${lo+2}，……，${hi-1}×${hi-1}，${hi}×${hi} の ${count} 個の整数について，次の問いに答えなさい．`),
 q(48,'(1) 一の位が 1 または 4 であるものの個数を求めなさい．'),
 box(14,58,130,96,`同じ数を2回かけてできる数（平方数）の一の位を調べます。<br>${table([range(0,9).map(v=>v+'×'+v),range(0,9).map(v=>v*v%10)],124,[8,8])}<br>一の位が1になるのは，もとの数の一の位が1と9の平方数です。<br>${lo+1}×${lo+1}，${lo+11}×${lo+11}，…，${hi-8}×${hi-8} と，<br>${lo+9}×${lo+9}，${lo+19}×${lo+19}，…，${hi}×${hi} が，それぞれ${m}個あります。<br>一の位が4になるのは，もとの数の一の位が2と8の平方数で，<br>これらも${m}個ずつあるので，全部で ${m}×4＝${U(a+'個')} です。`),ans(94,155,42,14,'答','個',a),
 q(179,`(2) ${count} 個の中から異なる 2 つの整数を選ぶとき，2 つの数を加えて一の位が 5 となる選び方は何通りありますか．`),
 box(14,197,130,67,`2つの数の和の一の位が5となる組み合わせは，(1)より，<br>① 0＋5　② 1＋4　③ 6＋9 の3通りです。<br>① 一の位が0となるものと5となるものは各${m}個なので，<br>　${m}×${m}＝${m*m}通りです。<br>②，③はいずれも（${m}×2）×（${m}×2）＝${4*m*m}通りです。<br>したがって全部で，${m*m}＋${4*m*m}＋${4*m*m}＝${U(b+'通り')} です。`),ans(86,265,42,14,'答','通り',b)]];
 }
};
function bData({N}){const pairs=Math.floor((N+3)/10),last=N%10===3,cycle=[1,21,41,61,81],v=cycle[pairs%5],tail=last?v*(N%100)%100:v;return {pairs,last,v,tail,count:2*pairs+(last?1:0),one:tail%10,ten:Math.floor(tail/10)};}
TPL.k1b2={round:11,level:'B',no:2,field:'数の性質',name:'かけ算の末尾',src:'夏期第1回 レベルB [2]',subs:3,book:{N:2027},bookAns:[406,1,6],
 pool(){return [2023,2033,2037,2043,2047,2053,2057,2063,2067,2073,2077,2083,2087].map(N=>({N}));},ans(g){const w=bData(g);return [w.count,w.one,w.ten];},
 make(g){const {N}=g,{pairs,last,v,tail,count,one,ten}=bData(g),endPair=10*(pairs-1)+7;
 const pairTable=table([['2数ずつの組','3×7','13×17','23×27','33×37','…',`<span style="font-size:.84em">${endPair-4}×${endPair}</span>`],['2数の積',21,221,621,1221,'…',(endPair-4)*endPair],['積の下2桁','21','21','21','21','…','21'],['累積積の下2桁','21','41','61','81','…',String(v).padStart(2,'0')]],124,[9,8,8,8]);
 return [[head('次の問いに答えなさい．',2),q(40,`(1) 1 以上 ${N} 以下の整数のうち，一の位が 3 または 7 である数は何個ありますか．`),
 box(14,58,130,81.5,`一の位が3の整数は，上3桁が000から${Math.floor(N/10)}までの${Math.floor(N/10)+1}個，<br>一の位が7の整数は，上3桁が000から${pairs-1}までの${pairs}個です。<br>したがって，${Math.floor(N/10)+1}＋${pairs}＝${U(count+'個')} です。`),ans(106,140.5,27,14,'答','個',count),
 q(165,'(2) (1)の整数を，すべてかけ合わせてできる積の一の位の数を求めなさい．'),
 box(14,175,130,89,`3から順にかけた積の一の位を調べます。<br>${table([['かける数',3,7,13,17,23,27,33,37],['積の一の位',3,1,3,1,3,1,3,1]],124,[9,9])}<br>一の位は（3，1）をくり返す2個の周期です。<br>一の位が3の整数までかけると積の一の位は3，<br>一の位が7の整数までかけると積の一の位は1です。<br>最後の数${N}の一の位は${N%10}なので，答えは ${U(one)} です。`),ans(106,265,27,14,'答','',one)],
 [q(22,'(3) (1)の整数を，すべてかけ合わせてできる積の十の位の数を求めなさい．'),
 box(14,32,130,137.5,`3から${endPair}までの整数を，下のように2個ずつに分けて，その2数の積を考えます。<br>${pairTable}<br>2数の積の下2桁はすべて21です。<br>これを前から順にかけた積の下2桁は，<br>21，41，61，81，01，21，41，…と5個の周期になります。<br>2数の積の組み合わせは全部で${pairs}個です。<br>${pairs}÷5＝${Math.floor(pairs/5)}周期あまり${pairs%5}より，<br>${endPair}までかけた積の下2桁は${String(v).padStart(2,'0')}です。<br>${last?`最後に残る${N}をかけると，${v}×${N%100}＝${v*(N%100)}より，下2桁は${String(tail).padStart(2,'0')}です。<br>`:''}したがって，求める十の位の数は ${U(ten)} です。`),ans(20,170.5,26,14,'答','',ten)]];
 }
};
const rep=(v,count)=>String(v).repeat(count);
function nineSum(B){return '1'.repeat(B-2)+String(110-B).padStart(3,'0');}
function cData({first,small,large}){const tail=110-large;return [range(1,first).map(i=>10**i).concat(1),sumDigits(nineSum(small)),10*((small-2)/3)+sumDigits((110-small)/3),large-2+sumDigits(tail),10*((large-2)/3)+sumDigits(tail/3),37*((large-2)/9)+sumDigits(tail/9)];}
function blockFig(rows,counts){return svg(122,rows.length*9+4,rows.map((row,i)=>T(1,7+i*9,row[0],'start',3)+row[1].map((s,j)=>T(38+j*27,7+i*9,s,'middle',3)).join('')+L(51,1+i*9,51,9+i*9)+L(78,1+i*9,78,9+i*9)).join('')+(counts?T(68,rows.length*9+3,counts,'middle',2.7):''));}
TPL.k1c3={round:11,level:'C',no:3,field:'数の性質',name:'並べた数字の和',src:'夏期第1回 レベルC [3]',subs:6,lab:['(1)①','(1)②','(1)③','(2)①','(2)②','(2)③'],sep:['，'],book:{first:5,small:8,large:101},bookAns:[[10,100,1000,10000,100000,1],9,27,108,333,408],
 pool(){return [3,4].flatMap((first,j)=>range(2,10).map((m,i)=>({first,small:[5,11,14,17][(i+j)%4],large:9*m+2})));},ans:cData,
 make(g){const {first,small,large}=g,[fills,a,b,c,d,e]=cData(g),powers=fills.slice(0,-1),tail=110-large,k=(large-2)/9,ks=(small-2)/3,st=110-small;
 const blanks=powers.map((_,i)=>H.shikaku(label(i))).join('＋'),last=label(first),lowNine=nineSum(small),lowThree=rep('037',ks)+String(st/3).padStart(3,'0');
 return [[head('【A，B】は，1 桁の整数 A を順に，A，AA，AAA，AAAA，……と 1 個，2 個，3 個，……B 個と並べてできる B 種類の数の和を表すものとします．また，《A，B》は【A，B】の各位の数の和を表すものとします．',3),
 q(56,'例えば，<br>【6，4】は 6＋66＋666＋6666＝7404 となるので【6，4】＝7404<br>《6，4》は 7＋4＋0＋4＝15 となるので《6，4》＝15<br>また，【3，4】＝3＋33＋333＋3333＝3702，<br>《3，4》＝3＋7＋0＋2＝12 となります．'),
 q(98,`(1) 次の問いに答えなさい．<br>① 次の式は【9，${first}】の値を求める計算を示しています．${H.shikaku('ア')}から${H.shikaku(last)}に当てはまる数を答えなさい．ただし，${H.shikaku('ア')}から${H.shikaku(label(first-1))}は，小さい順に答えなさい．`),
 q(124,`${range(1,first).map(i=>rep(9,i)).join('＋')}<br>＝${blanks}−${H.shikaku(last)}×${first}＝${powers.reduce((s,v)=>s+v,0)-first}`),
 answerTable(21,142,116,range(0,first).map(i=>H.shikaku(label(i))),[fills]),
 raw(14,164.6,130,13,`<div class="sol" style="padding:0">9＝10−1，99＝100−1，…より，<br>${powers.join('＋')}−1×${first} となります。表の順に ${fills.map(U).join('，')} です。<!--sol--></div>`),
 q(181.5,`② 《9，${small}》の値を答えなさい．`),box(14,190,130,73,`①からの誘導です。<br>【9，${small}】＝10＋100＋…＋${'1'+'0'.repeat(small)}−1×${small}<br>＝${lowNine}。よって各位の数の和は，<br>1×${small-2}＋${[...String(st).padStart(3,'0')].join('＋')}＝${U(a)} です。`),ans(114,264,30,14,'答','',a)],
 [q(22,`③ 《3，${small}》の値を答えなさい．`),box(14,32,130,107,`②からのさらなる誘導です。<br>9÷3＝3，99÷3＝33，999÷3＝333，…なので，<br>【9，${small}】÷3＝【3，${small}】となります。<br>【9，${small}】＝${lowNine}を3で割ることを考えます。<br>111÷3＝(0)37より，111がくり返すと037がくり返します。<br>上から3桁ずつに区切ると，次のようになります。<br>${blockFig([[`【9，${small}】`,['111','…',String(st).padStart(3,'0')]],[`【3，${small}】`,['037','…',String(st/3).padStart(3,'0')]]],`037は${ks}周期`)}<br>【3，${small}】＝${lowThree}（先頭の0を補っています）なので，<br>（0＋3＋7）×${ks}＋${[...String(st/3).padStart(3,'0')].join('＋')}＝${U(b)} です。`),ans(20,140,26,14,'答','',b),
 q(164,`(2) 次の①から③の値をそれぞれ答えなさい．<br>① 《9，${large}》`),box(14,182,130,81,`桁数が大きくなった《9，${large}》について考えます。<br>【9，${large}】＝10＋100＋1000＋…＋10を${large}回かけた数−1×${large}<br>＝1が${large}個並び，最後が0の数−${large}<br>下3桁だけ計算すると，110−${large}＝${String(tail).padStart(3,'0')}です。<br>したがって，【9，${large}】は，1が${large-2}個並び，<br>最後に${String(tail).padStart(3,'0')}が続く数になります。<br>《9，${large}》＝1×${large-2}＋${[...String(tail).padStart(3,'0')].join('＋')}＝${U(c)} です。`),ans(20,264,26,14,'答','',c)],
 [q(22,`② 《3，${large}》`),box(14,32,130,104,`(1)③より，【3，${large}】＝【9，${large}】÷3です。<br>前の${large-2}桁は111を3で割るので，037がくり返します。<br>${blockFig([[`【9，${large}】`,['111','…',String(tail).padStart(3,'0')]],[`【3，${large}】`,['037','…',String(tail/3).padStart(3,'0')]]],`037は${(large-2)/3}周期`)}<br>037は全部で，${large-2}÷3＝${(large-2)/3}周期あるので，<br>（0＋3＋7）×${(large-2)/3}＋${[...String(tail/3).padStart(3,'0')].join('＋')}＝${U(d)} です。`),ans(114,137,30,14,'答','',d),
 q(160,`③ 《1，${large}》`),box(14,170,130,93,`《1，${large}》の前に，【1，${large}】を考えます。<br>【1，${large}】＝【3，${large}】÷3です。<br>037は3で割り切れませんが，037を3つ並べると，<br>各位の和は10×3＝30なので3で割り切れます。<br>037037037÷3＝012345679 となります。<br>したがって，012345679が${large-2}÷9＝${k}周期続き，<br>最後に${String(tail/9).padStart(3,'0')}が続きます。<br>${blockFig([[`【3，${large}】`,['037037037','…',String(tail/3).padStart(3,'0')]],[`【1，${large}】`,['012345679','…',String(tail/9).padStart(3,'0')]]],`012345679は${k}周期`)}<br>《1，${large}》＝（0＋1＋2＋3＋4＋5＋6＋7＋9）×${k}<br>＋${[...String(tail/9).padStart(3,'0')].join('＋')}＝37×${k}＋${sumDigits(tail/9)}＝${U(e)} です。`),ans(114,264,30,14,'答','',e)]];
 }
};
// 白0、黒1。左からそろえると各隣接ペアを使うかどうかが一意に決まる。
function cardSteps(bits,target){const a=[...bits].map(Number),steps=[],states=[bits];for(let i=0;i<a.length-1;i++)if(a[i]!==target){a[i]^=1;a[i+1]^=1;steps.push(i);states.push(a.join(''));}return {steps,states,possible:a[a.length-1]===target};}
function cards(bits,width=100,mark=-1){const w=width/bits.length,h=w*1.5;let s='';[...bits].forEach((v,i)=>{s+=`<rect x="${i*w+1}" y="1" width="${w-2}" height="${h-2}" rx="1.3" style="fill:${v==='1'?'currentColor':'white'};stroke-dasharray:${v==='?'?'1 1':'none'}"/>`;if(v==='?')s+=T(i*w+w/2,h/2+1,label([0,4,7].indexOf(i)),'middle',3.4);});if(mark>=0)s+=`<rect x="${mark*w+.3}" y=".3" width="${2*w-.6}" height="${h-.6}" rx="1" style="stroke-dasharray:1 1;stroke-width:.5"/>`;return svg(width,h,s);}
const cardAnswer=(x,pre,v)=>ans(x,198,40,15,pre,'',v).replace('</b></div>','</b><span style="position:absolute;right:2mm;font-size:10.5pt">回</span></div>');
function cardChanges(){const pairs=['00','01','10','11'];return svg(124,30,pairs.map((bits,i)=>{
 let s=T(i*31+1,4,label(i),'start',3);
 for(let row=0;row<2;row++)[...bits].forEach((v,j)=>s+=`<rect x="${i*31+7+j*7}" y="${1+row*18}" width="6" height="10" rx=".7" style="fill:${Number(v)^row?'currentColor':'white'}"/>`);
 return s+T(i*31+13,16,'↓','middle',3);
}).join(''));}
const hiddenCards=tail=>[...'?' +tail.slice(0,3)+'?'+tail.slice(3,5)+'?'+tail.slice(5)].join('');
function colorRows(tail){const black=[...tail].filter(x=>x==='1').length,rows=[];for(let n=0;n<=3;n++)if((black+n)%2===0){for(let mask=0;mask<8;mask++)if(mask.toString(2).replace(/0/g,'').length===n)rows.push(range(0,2).map(i=>(mask&(1<<i))?'黒':'白'));}return rows;}
TPL.k1t1={round:11,level:'C',no:1,field:'規則性',name:'カードの裏返し',src:'夏期第1回 チャレンジテストⅠ [1]',subs:3,lab:['(1)①','(1)②','(2)'],sep:['','','，'],hide:['a','b','tail'],book:{a:'0100101',b:'1011010',tail:'100101'},bookAns:[4,'できない',['黒','白','白','白','黒','白','白','白','黒','黒','黒','黒']],
 pool(){const good=['0011111','1001111','1100111','1110011','1111001','1111100','0000111','0000001'];return good.flatMap((a,i)=>{const b=[...a].map(v=>1-Number(v)).join(''),tail=(i*7+10).toString(2).padStart(6,'0');return [{a,b,tail},{a:b,b:a,tail:[...tail].map(v=>1-Number(v)).join('')}];});},
 ans({a,b,tail}){const solve=s=>{const w=cardSteps(s,1);return w.possible?w.steps.length:'できない';};return [solve(a),solve(b),colorRows(tail).flat()];},
 make(g){const {a,b,tail}=g,[aa,bb]=this.ans(g),rows=colorRows(tail),black=[...tail].filter(v=>v==='1').length;
 const explain=(bits,i)=>{let w=cardSteps(bits,1);if(bits==='0100101'){let x=[...bits].map(Number),seq=[0,4,1,3];w={possible:true,steps:seq,states:[bits]};seq.forEach(j=>{x[j]^=1;x[j+1]^=1;w.states.push(x.join(''));});}if(!w.possible)return `${'①②'[i]} 白は${[...bits].filter(v=>v==='0').length}枚です。操作をしても白の枚数の偶数・奇数は変化しません。奇数枚を0枚にできないので，${U('できない')}。`;return `<div style="float:right;width:46mm">${w.states.map((v,j)=>`<div style="line-height:1">${cards(v,44,j<w.steps.length?w.steps[j]:-1)}</div>${j<w.steps.length?'<div style="text-align:center;line-height:1">↓</div>':''}`).join('')}</div>${'①②'[i]} 右の手順で，最少の${U(w.steps.length+'回')}で全部黒にできます。左端から順に，白が出たらそのカードと右となりを裏返します。<div style="clear:both"></div>`;};
 const changes=cardChanges();
 return [[head('表が白色，裏が黒色をしたカードがたくさんあり，このうち何枚かを横 1 列に表裏自由に並べます．その後，以下の操作をくり返してカードを裏返します．次の問いに答えなさい．'),
 q(64,'（操作）<br>連続する 2 枚のカードを選び，それらを同時に裏返します．この操作を 1 回とします．白色は黒色に，黒色は白色に裏返ります．連続する 2 枚であれば，どこのカードを選んでもよいものとします．'),
 q(106,'(1) 7 枚のカードが以下のように横 1 列に並んでいます．すべて黒色に並べかえるための最も少ない操作回数を，それぞれ答えなさい．できない場合は「できない」と書きなさい．（答えのみでよい）'),
 raw(20,151,8,8,'①'),raw(30,150,90,20,cards(a,88)),raw(20,173,8,8,'②'),raw(30,172,90,20,cards(b,88)),cardAnswer(43,'答 ①',aa),cardAnswer(104,'②',bb),
 q(220,'(2) 色の不明な ア，イ，ウ の 3 枚を含む合計 9 枚のカードが，以下のように横 1 列に並んでいます．すべて白色に並べかえられるとすると，ア，イ，ウ は白黒のいずれでなければなりませんか．すべて書きなさい．ただし，答のらんを全部使うとは限りません．'),raw(16,260,120,20,cards(hiddenCards(tail),120))],
 [box(14,22,130,173,`${explain(a,0)}${explain(b,1)}<br>隣り合う2枚の選び方と裏返し方は，次の4通りです。<br>${changes}<br>操作の前後で白黒の枚数の偶数・奇数は変わりません。<br>(2) すべて白にするには，最初の黒が偶数枚であればよいのです。<br>見えている黒は${black}枚ですから，ア，イ，ウの黒は<br>${range(0,3).filter(n=>(n+black)%2===0).join('枚または')}枚です。<br>それぞれの並べ方をまとめると，答えは下の表のとおりです。<br>${rows.map(r=>r.map(U).join('，')).join(' ／ ')}`),answerTable(20,198,78,['ア','イ','ウ'],rows,'色',1)]];
 }
};
function digitNumbers(N,s){const out=[];for(let a=0;a<=Math.floor(N/1000);a++)for(let b=0;b<10;b++)for(let c=0;c<10;c++){const d=s-a-b-c,v=1000*a+100*b+10*c+d;if(d>=0&&d<=9&&v>=1&&v<=N)out.push(v);}return out.sort((a,b)=>b-a);}
function partitions(s,firstPositive){const groups={};for(let a=firstPositive?1:0;a<10;a++)for(let b=0;b<10;b++){const c=s-a-b;if(c<0||c>9)continue;const key=[a,b,c].sort((a,b)=>b-a).join('，');groups[key]=(groups[key]||0)+1;}return groups;}
function t2Data(g){const {N,M,s,rank,add}=g,need=30-add,nums=digitNumbers(N,s),counts=[0,0,0,0,0];for(const v of digitNumbers(N,need)){if(v<10)counts[0]++;else if(v<100)counts[1]++;else if(v<1000)counts[2]++;else if(v<2000)counts[3]++;else counts[4]++;}return {a:sumDigits(sumDigits(N)*sumDigits(M)),b:nums[rank-1],c:counts.reduce((a,b)=>a+b,0),nums,counts,need};}
TPL.k1t2={round:11,level:'B',no:2,field:'数の性質',name:'各位の数の和',src:'夏期第1回 チャレンジテストⅠ [2]',subs:3,book:{N:2027,M:39,s:5,rank:10,add:26},bookAns:[6,1130,28],
 pool(){return [2028,2029,2030,2031].flatMap((N,i)=>[0,1,2].map(j=>({N,M:[38,47,56,68][(i+j)%4],s:4+(i+j)%4,rank:8+j,add:25+(i+2*j)%4})));},ans(g){const w=t2Data(g);return [w.a,w.b,w.c];},
 make(g){const {N,M,s,rank,add}=g,{a,b,c,nums,counts,need}=t2Data(g),groups=partitions(need,true),groups1=partitions(need-1,false),large=digitNumbers(N,need).filter(v=>v>=2000).sort((a,b)=>a-b);
 const groupLine=obj=>Object.entries(obj).map(([k,v])=>`（${k}）→${v}個`).join('，');
 return [[head(`〈N〉は N の各位の数の和を表すものとします．例えば，〈6〉＝6，〈208〉＝10，〈〈85〉〉＝4 となります．N を 1 以上 ${N} 以下の整数とするとき，次の問いに答えなさい．`,2),
 q(56,`(1) 〈〈${N}〉×〈${M}〉〉を計算しなさい．`),box(14,66,130,91,`〈${N}〉＝${[...String(N)].join('＋')}＝${sumDigits(N)}，<br>〈${M}〉＝${[...String(M)].join('＋')}＝${sumDigits(M)}より，<br>〈${sumDigits(N)}×${sumDigits(M)}〉＝〈${sumDigits(N)*sumDigits(M)}〉<br>＝${[...String(sumDigits(N)*sumDigits(M))].join('＋')}＝${U(a)} となります。`),ans(110,158,33,18,'答','',a),
 q(187,`(2) 〈N〉＝${s} となる N のうち，${rank} 番目に大きい数はいくつですか．`),box(14,197,130,65,`各位の数の和が${s}となるものを大きい順にかき出します。<br>${nums.slice(0,rank).map((v,i)=>i===rank-1?U(v):v).join('，')}<br>したがって，${rank}番目は ${U(b)} です。`),ans(110,263,33,18,'答','',b)],
 [q(22,`(3) 〈〈N〉＋${add}〉＝3 となる N は全部で何個ありますか．`),box(14,40,130,122,`〈N〉は1以上，1＋9＋9＋9＝28以下の整数です。<br>したがって，〈N〉＋${add}は${1+add}以上${28+add}以下です。<br>このうち各位の和が3になるのは30だけなので，<br>〈N〉＝30−${add}＝${need}とわかります。<br>① Nが1桁：${need}のみの${counts[0]}個です。<br>② Nが2桁：${digitNumbers(99,need).filter(v=>v>=10).sort((a,b)=>a-b).join('，')}の${counts[1]}個です。<br>③ Nが3桁：数字の組ごとに数えます。<br>${groupLine(groups)}。合計${counts[2]}個です。<br>④ Nが4桁で千の位が1：残り3桁の和は${need-1}です。<br>${groupLine(groups1)}。合計${counts[3]}個です。<br>千の位が2：${large.join('，')}の${counts[4]}個です。<br>したがって，${counts.join('＋')}＝${U(c+'個')} となります。`),ans(20,163,40,18,'答','個',c)]];
 }
};
return TPL;
});
