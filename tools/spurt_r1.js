/* 算数ラストスパート 第1回「麻布の「誘導性」を楽しむ①」の大問（部品と決まりは spurt_gen.js） */
(function(f){ if(typeof module !== 'undefined' && module.exports) module.exports = f; else (self.LS_ROUNDS = self.LS_ROUNDS || []).push(f); })(function(H){
'use strict';
const { n, near, gcd, ratio, fr, cm2, U, disp, txt, box, ans, raw, lead, svg, T, L, circ, arc } = H;
const TPL = {};

/* ───── 第1回 レベルA [1] 往復のすれちがい ───── */
function poolA11(){
  const out = [];
  for(let v = 9; v <= 20; v++) for(let w = 5; w <= 14 && w < v; w++){
    if(2 * w <= v) continue;                       // 次郎が折り返したあとに太郎がPへ戻る
    for(let k = 20; k <= 150; k++){
      const D = k / 10, gap = D * (v - w) / v, x = gap * v / (v + w), d = gap * 2;
      if(!near(gap, 10) || !near(x, 10) || gap - x < 0.3 - 1e-9) continue;
      if(Math.abs(gap - 2) < 1e-9 || w === 6 || k === 60) continue;   // 原本と同じ答えにしない
      out.push({ v, x: +n(x), d: +n(d) });
    }
  }
  return out;
}
TPL.a11 = {
  round: 1, level: 'A', no: 1, field: '速さ', name: '往復のすれちがい', src: '第1回 レベルA [1]', subs: 3,
  book: { v: 9, x: 1.2, d: 4 }, bookAns: [2, 6, 6], pool: poolA11,
  ans({ v, x, d }){ const g = d / 2, w = v * (g - x) / x, D = g * v / (v - w); return [+n(g), +n(w), +n(D)]; },
  make(g){
    const { v, x, d } = g, [gap, w, D] = this.ans(g), [p, q] = ratio(x, gap - x);
    // 解説の線分図（原本の解答と同じ：☆＝太郎がQに着いたとき、◇＝すれちがったとき）
    const X0 = 17, W = 76, at = u => X0 + W * (1 - u / D);
    const Q0 = at(0), xs = at(gap), xd = at(x), xe = at(D - d) > X0 ? X0 + W * d / D : X0;
    const arr = (x, y, dir) => `<path d="M${x} ${y}l${-2.2 * dir} -1.1v2.2z" class="f"/>`;
    const brace = (a, b, y, s, dy = -1.2) => `<path d="M${a} ${y}q0 -1.6 1.6 -1.6H${b - 1.6}q1.6 0 1.6 1.6"/>` + T((a + b) / 2, y - 1.6 + dy, s, 'middle', 3);
    const fig2 = svg(100, 42,
      T(X0, 3.4, 'P', 'middle', 3.4) + T(Q0, 3.4, 'Q', 'middle', 3.4)
      + L(X0, 5, X0, 38) + L(Q0, 5, Q0, 38)
      + (xe <= xs + 0.01 ? brace(X0, xe, 13, d + 'km') : `<path d="M${X0} 35.4q0 1.6 1.6 1.6H${xe - 1.6}q1.6 0 1.6 -1.6"/>` + T((X0 + xe) / 2, 40.2, d + 'km', 'middle', 3)) + brace(xs, Q0, 8.4, '※', -.7) + brace(xd, Q0, 14, x + 'km', -.5)
      + T(X0 - 2.5, 17.2, '太郎君', 'end', 3.2) + T(X0 - 2.5, 29.2, '次郎君', 'end', 3.2)
      + `<path d="M${X0} 16H${Q0 - 2}q2 0 2 2t-2 2H${X0}"/>` + arr(X0, 20, -1)
      + T((X0 + xs) / 2, 19.2, `毎時${v}km`, 'middle', 2.9)
      + `<path d="M${X0} 28H${Q0 - 2}q2 0 2 3t-2 3H${xe}"/>` + arr(xe, 34, -1)
      + `<circle cx="${X0}" cy="16" r="1" class="f"/><circle cx="${X0}" cy="28" r="1" class="f"/>`
      + `<path d="M${xe} ${xe <= xs + 0.01 ? 13 : 28}V34M${xs} 8.4V28M${xd} 14V28" class="d"/>`
      + T(Q0 + 3.2, 19.2, '☆', 'middle', 3.6) + T(xs, 29.3, '☆', 'middle', 3.6) + T(xd, 21.3, '◇', 'middle', 3.6) + T(xd, 29.3, '◇', 'middle', 3.6));
    const j = X0 + W * 0.56 * (q / p), Q3 = X0 + W * 0.56;
    const fig3 = svg(62, 19,
      T(X0, 3, 'P', 'middle', 3) + T(Q3, 3, 'Q', 'middle', 3) + L(X0, 3.8, X0, 18) + L(Q3, 3.8, Q3, 18)
      + T(X0 - 2.5, 8, '太郎君', 'end', 2.9) + T(X0 - 2.5, 14.4, '次郎君', 'end', 2.9)
      + L(X0, 7, Q3, 7) + arr(Q3, 7, 1) + L(X0, 13.4, j, 13.4) + arr(j, 13.4, 1)
      + T((X0 + Q3) / 2 - 3, 10.6, circ(p), 'middle', 3.4) + T((X0 + j) / 2, 17.4, circ(q), 'middle', 3.4)
      + L(j, 13.4, Q3, 13.4, 'd') + T((j + Q3) / 2, 17, gap + 'km', 'middle', 2.7));
    return [[
      lead(30, 138, 1, `太郎君は自転車で，次郎君はかけ足で，地点 <b>P</b> を同時に出発し，それぞれ一定の速さで地点 <b>P</b> と地点 <b>Q</b> の間を <b>1</b> 往復しました．太郎君は <b>Q</b> で折り返したあと，<b>Q</b> から <b>${x}km</b> の地点で次郎君とすれ違いました．また，太郎君が <b>P</b> に戻ったとき，次郎君は <b>Q</b> を折り返して <b>P</b> まであと <b>${d}km</b> の地点にいました．太郎君の自転車の速さが毎時 <b>${v}km</b> のとき，次の問いに答えなさい．`),
      txt(14, 75.6, 140, `(1) 太郎君が <b>Q</b> に着いたとき，次郎君は <b>Q</b> まであと何 <b>km</b> の地点にいますか．`),
      box(14, 84, 130, 23, `太郎君が1往復してPに戻ってきたとき，次郎君との進んだ距離の差は${d}kmです。太郎君がQに着くということは，これを半分に縮めるということですから，求める答えは　${d}÷2＝${U(gap + 'km')}`),
      ans(108, 108, 29.5, 13.3, '答', 'km', gap),
      txt(14, 123.2, 140, `(2) 次郎君の速さは毎時何 <b>km</b> ですか．`),
      box(14, 131, 130, 88, `(1)の${gap}kmを使います。線分図でいうと※印の距離になります。これを用いて，太郎君がQに着いた時間（☆）から，2人がすれ違う時間（◇）までに進んだ距離を比べます。<br>${fig2}<br>☆から◇までに，太郎君は${x}km，次郎君は ${gap}−${x}＝${n(gap - x)}km 進んでいます。<br>よって，太郎君と次郎君の速さの比は<br>太：次＝${x}：（${gap}−${x}）＝${p}：${q} となりますから，次郎君の速さは，${v}×${fr(q, p)}＝${U('毎時' + w + 'km')}`),
      ans(108, 220.5, 29.5, 13.3, '答 毎時', 'km', w),
      txt(14, 232.6, 90, `(3) <b>PQ</b> 間の道のりは何 <b>km</b> ですか．`),
      box(14, 241.5, 130, 23, `<div class="rt">${fig3}</div><div class="ti">太郎君がQに着くまでに，太郎君と次郎君の進んだ距離の比は${circ(p)}：${circ(q)}ですから，線分図よりPQ間の道のりは<br>${gap}×${fr(p, `${p}−${q}`)}＝${U(D + 'km')}</div>`),
      ans(108, 266, 29.5, 13.3, '答', 'km', D),
    ]];
  },
};

/* ───── 第1回 レベルB [1] 正方形の折り返し ───── */
TPL.b11 = {
  round: 1, level: 'B', no: 1, field: '平面図形', name: '正方形の折り返しと面積', src: '第1回 レベルB [1]', subs: 3,
  book: { S: 20, f: 5 }, bookAns: [150, [8, 3], 170],
  // DF は1辺の6分の1〜2分の1（図の点と線の並びが原本と同じまま）。(2)が原本と同じ 8：3 になる 4分の1 は出さない
  pool(){ const o = []; for(let S = 8; S <= 40; S++) for(let k = 2; k <= S; k++){ const f = k / 2, be = S * (S - f) / (S + f);
    if(f / S < 1 / 6 - 1e-9 || S === 4 * f) continue;
    if(![S * f / 2, S * S / 2, S * (S - f) / 2, S * be, S * be / 2].every(z => near(z, 10)) || ratio(S, S - f)[0] > 9) continue;
    o.push({ S, f }); } return o; },
  ans({ S, f }){ const a = S * (S - f) / 2, r = ratio(2 * S, S - f), q = a * r[0] / (r[0] - r[1]); return [+n(a), r, +n(q / 2 + S * f / 2)]; },
  make(g){
    const { S, f } = g, [dif, [p, q], aef] = this.ans(g), abf = S * S / 2, agf = S * f / 2, quad = dif * p / (p - q), [m, k] = ratio(S, S - f);
    // 正方形の1辺は原本と同じ 39.5mm。F・E・G は数のとおりの位置
    const fig = len => {
      const a = 39.5, x = 5, y = 5, A = [x, y], B = [x, y + a], C = [x + a, y + a], D = [x + a, y], F = [x + a, y + a * f / S];
      const e = (S - f) / (S + f), E = [x + a * e, y + a], t = e / (e + f / S), G = [E[0] + (F[0] - E[0]) * t, E[1] + (F[1] - E[1]) * t];
      const l = (P, R, c) => L(P[0], P[1], R[0], R[1], c), d = len ? '' : 'd';
      return svg(len ? 60 : 50.5, len ? 53 : 50.5, `<g${len ? ' transform="translate(5,1)"' : ''}><path d="M${A}L${B}L${C}L${D}Z" class="b"/>`
        + l(A, F, d) + l(A, G, d) + l(A, E, d) + l(B, F, d) + l(E, F, d)
        + T(A[0] - 2.2, A[1] - .4, 'A') + T(D[0] + 2.2, D[1] - .4, 'D') + T(F[0] + 2.4, F[1] + 1.3, 'F') + T(Math.min(G[0] + 1.4, C[0] - 2.3), G[1] + 3.9, 'G')
        + T(B[0] - 2.2, B[1] + 3.4, 'B') + T(E[0], E[1] + 4.2, 'E') + T(C[0] + 2.2, C[1] + 3.4, 'C')
        + (len ? arc(...A,...D,-3.2,S+'cm') + arc(...A,...B,3.6,S+'cm') + T(C[0]+1.3, (D[1]+F[1])/2+1, f+'cm','start',3) + T(C[0]+1.3, (F[1]+C[1])/2+1, n(S-f)+'cm','start',3) + arc(...B,...C,7.6,S+'cm') : '') + '</g>', 'geo');
    };
    return [[
      lead(30, 86, 1, `<b>1</b> 辺 <b>${S}cm</b> の正方形 <b>ABCD</b> を，辺 <b>AB</b> と辺 <b>AD</b> が重なるように <b>AE</b> と <b>AF</b> で折り曲げると，点 <b>B</b> と点 <b>D</b> は右の図の点 <b>G</b> で重なり，<b>DF</b>＝<b>${f}cm</b> となります．`),
      `<div class="fg" style="left:102.5mm;top:19.5mm">${fig(false)}</div>`,
      txt(14, 78.6, 140, `(1) 三角形 <b>ABF</b> と三角形 <b>AGF</b> の面積の差を求めなさい．`),
      box(14, 86, 135, 63.5, `<div class="rt">${fig(true)}</div>三角形ABF＝${S}×${S}×${fr(1, 2)}＝${n(abf)}${cm2}，<br>三角形AGF＝${S}×${f}×${fr(1, 2)}＝${n(agf)}${cm2}なので，<br>面積の差は，${n(abf)}−${n(agf)}＝${U(dif + cm2)}です。`),
      ans(108.5, 150.6, 29, 13.4, '答', cm2, dif),
      txt(14, 165, 136, `(2) 四角形 <b>ABEG</b> と三角形 <b>BEF</b> の面積の比を，最も簡単な整数の比で表しなさい．`),
      box(16.5, 181, 131.5, 84, `三角形ABE：三角形BEF＝${S}：${n(S - f)}＝${m}：${k} なので，<br>四角形ABEG：三角形BEF＝（${m}×2）：${k}＝${p === 2 * m ? '' : `${2 * m}：${k}＝`}${U(`${p}：${q}`)}となります。<br><span class="hs">※ 三角形ABEと三角形BEFは，底辺BEが共通です。高さの比（AB：FC）が面積の比になります。折り返した三角形AGEは三角形ABEとぴったり重なるので，四角形ABEGは三角形ABEの2つ分です。</span>`),
      ans(78, 266, 29.4, 13.4, '答', '<span class="co">：</span>', p), ans(117.4, 266, 29.4, 13.4, '', '', q),
    ], [
      txt(14, 17.4, 140, `(3) 三角形 <b>AEF</b> の面積を求めなさい．`),
      box(14, 27.6, 130, 81.4, `(1)で求めた面積の差は，四角形ABEGと三角形BEFの面積の差と等しくなっています。<br>したがって，(2)より，四角形ABEGの面積は，${dif}×${fr(p, `${p}−${q}`)}＝${n(quad)}${cm2}なので，<br>三角形AEGの面積は，${n(quad)}÷2＝${n(quad / 2)}${cm2}となります。<br>よって，三角形AEF＝三角形AEG＋三角形AGF＝${n(quad / 2)}＋${n(agf)}＝${U(aef + cm2)}となります。<br><span class="hs">※ 差が等しいわけ：三角形ABFと四角形ABEGは重なりがあります。四角形ABEFから，三角形ABFを取ると三角形BEF，四角形ABEGを取ると三角形AGFが残ります。だから，三角形ABF＋三角形BEF＝四角形ABEG＋三角形AGF です。</span>`),
      ans(108.5, 110.4, 29, 13.4, '答', cm2, aef),
    ]];
  },
};

/* ここから第1回の残り4題。既存のa11・b11は上のまま。 */
const mixedR1 = (a, b) => { const d = gcd(a, b); a /= d; b /= d; const q = Math.floor(a / b), r = a % b; return r ? (q ? q + ' ' : '') + r + '/' + b : q; };
const innerR1 = html => html.replace('style="', 'style="position:absolute;');
const segR1 = (p, q, c = '') => L(...p, ...q, c);
const pathR1 = (ps, c = '') => `<path d="M${ps.map(p => p.join(',')).join('L')}Z" class="${c}"/>`;

/* ───── 第1回 レベルA [2] 立方体の切断 ───── */
function cubeR1(w = 68, complete = false){
  const A=[4,25], B=[49,25], C=[49,70], D=[4,70], E=[23,5], F=[68,5], G=[68,50], J=[23,50];
  const u=[26.5,25], v=[49,47.5], z=[58.5,60], t=[58.5,15], r=[68,27.5], s=[45.5,5], i=[13.5,15], j=[4,47.5], k=[26.5,70];
  let b = pathR1([A,B,C,D]) + pathR1([A,E,F,B]) + pathR1([B,F,G,C])
    + segR1(E,J,'d') + segR1(J,G,'d') + segR1(J,D,'d');
  b = b.replace(/<(path|line) /g, '<$1 style="stroke-width:.22" ');
  const thick = html => html.replace(/<line /g, '<line style="stroke-width:.48" ').replace(/style="stroke-width:.48"([^>]*class="d")/g, 'style="stroke-width:.48;stroke-dasharray:1.8 1.2"$1');
  b += thick(segR1(s,t) + segR1(u,t) + segR1(t,r) + segR1(t,v) + segR1(u,v) + segR1(v,z) + segR1(r,z) + segR1(k,v) + segR1(k,z,'d'));
  if(complete) b += thick(segR1(i,s) + segR1(i,u) + segR1(j,u) + segR1(j,k) + segR1(i,j,'d') + segR1(s,r,'d'));
  return svg(w, w * 73 / 72, `<g transform="scale(${w / 72})">${b}</g>`);
}
function netR1(){
  // 折り目はすべて点線。正三角形4，正方形3，正六角形1。
  const a=[29,21], b=[19,38.32], c=[39,38.32], d=[19,58.32], e=[39,58.32];
  return svg(59,96, pathR1([[11.68,11],[29,1],a,[46.32,11],[56.32,28.32],c,[56.32,48.32],e,[49,75.64],[39,92.96],[19,92.96],[9,75.64],d,[1.68,48.32],b,[1.68,28.32]])
    + segR1([11.68,11],a,'d') + segR1(a,b,'d') + segR1(a,c,'d') + segR1(b,c,'d') + segR1(b,d,'d') + segR1(c,e,'d') + segR1(d,e,'d'));
}
TPL.a12 = {
  round:1, level:'A', no:2, field:'立体図形', name:'立方体の切断', src:'第1回 レベルA [2]', subs:1,
  hide:['h'], book:{h:2}, bookAns:['26 2/3'],
  pool(){ const o=[]; for(let h=1; h<=10; h++) if(h!==2) o.push({h}); return o; },
  ans({h}){ return [mixedR1(10*h*h*h,3)]; },
  make(g){
    const {h}=g, S=2*h*h, D=2*h, V=this.ans(g)[0], cut=mixedR1(2*h*h*h,3);
    return [[
      lead(30,140,2,`立方体を平面で何回か切って作られる立体 <b>A</b> があります．図<b>1</b>はその展開図で，正三角形 <b>4</b> 個，正方形 <b>3</b> 個，正六角形 <b>1</b> 個からできています．図<b>2</b>は，立体 <b>A</b> の見取り図を立方体の中に途中までかきこんだものです．図<b>1</b>の <b>1</b> 個の正方形の面積は <b>${S}${cm2}</b> です．立体 <b>A</b> の体積を求めなさい．`),
      raw(16,69,59,96,netR1()), raw(80,72,68,69,cubeR1()),
      txt(14,65,30,'（図<b>1</b>）'), txt(80,65,30,'（図<b>2</b>）'),
      box(14,165,130,100,'',innerR1(txt(3,1,120,'（必要ならば図は自由に使いなさい）')) + innerR1(raw(6,10,68,69,cubeR1()))
        + `<div class="sol" style="position:absolute;left:77mm;top:10mm;width:51mm;padding:1mm">見取り図は，左の図に線をかき足したようになります。<br>${S}＝${D}×${D}÷2 から，正方形の対角線は${D}cmとわかります。<br>${D}×${D}×${D}÷2<br>−${h}×${h}÷2×${h}÷3×4<br>＝${n(D**3/2)}−${disp(cut)}<br>＝${U(disp(V)+'cm<sup>3</sup>')}<br><span class="hs">※ 正六角形で立方体を半分に切り，さらに4すみの三角すいを除きます。</span></div>`
        + `<div class="sol" style="position:absolute;left:6mm;top:10mm;padding:0">${cubeR1(68,true)}</div>`
        + `<div class="sol" style="position:absolute;left:6mm;top:80mm;width:70mm;padding:0">正六角形は，立方体の6つの辺の中点を結んで切断した面で，立方体の体積を半分にします。</div>`),
      ans(94,269,40,13.3,'答','cm<sup>3</sup>',V),
    ]];
  },
};

/* ───── 第1回 レベルB [2] 正方形の中の八角形 ───── */
function octR1(mode = 0, S = 8, w = 56){
  const a=48, x=4, y=4, pt=(u,v)=>[x+a*u,y+a*v];
  const A=pt(0,1), B=pt(1,1), C=pt(1,0), D=pt(0,0), K=pt(.5,1), M=pt(.5,0), N=pt(0,.5), J=pt(1,.5), P=pt(.75,.5), Q=pt(2/3,2/3);
  const oct=[[.5,.25],[2/3,1/3],[.75,.5],[2/3,2/3],[.5,.75],[1/3,2/3],[.25,.5],[1/3,1/3]].map(p=>pt(...p));
  let b = '';
  if(mode!==1){
    b += `<defs><pattern id="r1h${mode}" width="1.5" height="1.5" patternUnits="userSpaceOnUse"><path d="M-.75 -.75L2.25 2.25" style="stroke-width:.14"/></pattern><pattern id="r1p${mode}" width="1.5" height="1.5" patternUnits="userSpaceOnUse"><circle cx=".75" cy=".75" r=".12" fill="currentColor"/></pattern></defs>`;
    if(mode===3) b += `<path d="M${D}L${C}L${B}L${A}Z M${oct.map(p=>p.join(',')).join('L')}Z" style="fill:url(#r1p${mode});fill-rule:evenodd"/>`;
    b += `<path d="M${oct.map(p=>p.join(',')).join('L')}Z" style="fill:url(#r1h${mode})"/>`;
  }
  b += pathR1([A,B,C,D],'b');
  if(mode===1){
    for(const [p,q] of [[D,K],[A,M],[M,B],[K,C],[M,K]]) b+=segR1(p,q);
    for(const [u,v] of [[.25,.16],[.75,.16],[.09,.5],[.41,.5],[.59,.5],[.91,.5],[.25,.84],[.75,.84]]){const p=pt(u,v);b+=`<circle cx="${p[0]}" cy="${p[1]}" r="1.05" style="fill:currentColor;stroke:none"/>`;}
  } else {
    for(const [p,q] of [[D,K],[A,M],[M,B],[K,C],[D,J],[N,C],[N,B],[A,J]]) b+=segR1(p,q,mode===3?'d':'');
    if(mode===2) b+=`<g style="stroke-width:.5">${segR1(A,J)}${segR1(K,C)}</g>` + segR1(P,J,'d')
      + T(...pt(.88,.66),circ(1),'middle',3) + T(...pt(.36,.88),circ(2),'middle',3)
      + T(...pt(.25,1.13),S/2+'cm','middle',3) + T(...pt(.75,1.13),S/2+'cm','middle',3) + T(...pt(1.1,.79),S/2+'cm','middle',3);
    if(mode===3) b+=`<path d="M${A}L${K}L${P}L${B}Z" style="fill:currentColor;fill-opacity:.09"/>` + `<g style="stroke-width:.5">${segR1(A,B)}${segR1(B,P)}${segR1(P,K)}${segR1(K,A)}${segR1(A,Q)}</g>`;
  }
  for(const [p,t,dx,dy] of [[A,'A',-2,3.5],[B,'B',2,3.5],[C,'C',2,-1],[D,'D',-2,-1],[K,'K',0,4],[M,'M',0,-1.5],[N,'N',-2.4,1.2],[J,'L',2.4,1.2],[P,'P',mode===1?2.2:2.7,1],[Q,'Q',2,3.5]]){
    if(mode===1 && !['B','K','P'].includes(t)) continue;
    const z=mode===1?6.6:mode===3?4.6:3.2,f=mode===1?1.7:mode===3?1.2:1;   // 縮めて置く図は、紙の上で2.8mmくらいになるように字を大きくする
    b+=T(p[0]+dx*f,p[1]+dy*(dy>0?f:1),t,'middle',z);
  }
  if(mode===2) b=b.replace(/font-size="[^"]+"/g, 'font-size="3.8"');
  return svg(w,w*61/60,`<g transform="scale(${w/60})">${b}</g>`);
}
TPL.b12 = {
  round:1, level:'B', no:2, field:'平面図形', name:'正方形の中の八角形', src:'第1回 レベルB [2]', subs:3,
  book:{S:8}, bookAns:[8,'5 1/3','10 2/3'],
  pool(){const o=[];for(let S=4;S<=28;S+=2)if(S!==8)o.push({S});return o;},
  ans({S}){return [S*S/8,mixedR1(S*S,12),mixedR1(S*S,6)];},
  make(g){
    const {S}=g, [a,b,c]=this.ans(g);
    return [[
      lead(30,76,2,`右の図のような <b>1</b> 辺の長さが <b>${S}cm</b> の正方形 <b>ABCD</b> があります．<b>K</b>，<b>L</b>，<b>M</b>，<b>N</b> は，それぞれ <b>AB</b>，<b>BC</b>，<b>CD</b>，<b>DA</b> のまん中の点です．<b>BM</b>，<b>AL</b> が <b>CK</b> と交わる点を <b>P</b>，<b>Q</b> とするとき，次の問いに答えなさい．`),
      raw(96,30,56,57,octR1()),
      txt(14,88,140,`(1) 三角形 <b>PKB</b> の面積は何 <b>${cm2}</b> ですか．`),
      box(14,96,130,30,`<div class="rt">${octR1(1,S,26)}</div>三角形PKBは，右の図のように正方形の${fr(1,8)}の大きさになっていることがわかります。<br>${S}×${S}×${fr(1,8)}＝${U(a+cm2)}`),
      ans(109,127,29.5,13.3,'答',cm2,a),
      txt(14,143,140,`(2) 三角形 <b>QAK</b> の面積は何 <b>${cm2}</b> ですか．`),
      box(14,151,130,42,`<div class="rt"><div style="width:29mm;height:29mm"></div></div>右の図のような線分の長さや比を使い，三角形QAKの面積を求めます。<br>${S}×${S/2}×${fr(1,2)}×${fr(S/2,`${S/2}＋${S/2}`)}×${fr(circ(2),`${circ(2)}＋${circ(1)}`)}<br>＝${U(disp(b)+cm2)}<br><span class="hs" style="position:absolute;left:2mm;top:32mm;width:126mm;margin:0;font-size:8.2pt;line-height:1.35">※ ①：②はPL：AK＝1：2。${S/2}/（${S/2}＋${S/2}）＝BL/BCは，<br>三角形AKLの面積が三角形AKCの面積の何倍かを表します。</span>`),
      raw(151,151,49,50,`<div class="sol" style="padding:0">${octR1(2,S,49)}<!--sol--></div>`),
      ans(109,194,29.5,13.3,'答',cm2,b),
      txt(14,210,140,`(3) 斜線部分の面積は何 <b>${cm2}</b> ですか．`),
      box(14,218,130,47,`<div class="rt">${octR1(3,S,37)}</div>(1)と(2)で求めた2つの三角形を合わせると，右の図のような図形ができます。同じ図形が全部で4組正方形の中にあり，その4組によって真ん中の八角形がきれいに囲まれています。<br>${S}×${S}−（${a}＋${disp(b)}）×4<br>＝${U(disp(c)+cm2)}`),
      ans(109,266,29.5,13.3,'答',cm2,c),
    ],[
      raw(14,20,56,57,octR1()), raw(14,92,56,57,octR1()), raw(14,164,56,57,octR1()),
    ]];
  },
};

/* ───── 第1回 レベルC [1] 数の表 ───── */
function rowsR1(N){const rows=[Array.from({length:N},(_,i)=>i+1)];for(let r=1;r<N;r++)rows.push(rows[r-1].slice(1).map((v,j)=>v+rows[r-1][j]));return rows;}
function countR1(N,d){ // 大きい数そのものは作らず，dで割った余りを足す。
  let row=Array.from({length:N},(_,i)=>(i+1)%d), c=0;
  while(row.length){c+=row.filter(v=>v===0).length;row=row.slice(1).map((v,j)=>(v+row[j])%d);}return c;
}
function smallTableR1(solution = false, divisor = 13){
  const rows=rowsR1(10), holes={'2,2':'ア','4,1':'イ','3,4':'ウ','7,2':'エ','9,0':'オ'};
  let b='';
  rows.forEach((row,r)=>{const y=solution ? 3.2+r*3.25 : 5+r*8.5;b+=T(0,y,(r+1)+'行目','start',solution?2.7:3.2);row.forEach((v,j)=>{
    const x=17+r*5.8+j*11.6, hole=holes[r+','+j];
    const given=r===0 || (r===1 && (j<3||j>4)) || (r===2 && (j<2||j>5)) || (r===3 && (j===0||j===6));
    if(solution||given||hole){
      if(hole&&!solution)b+=`<path d="M${x-2.5} ${y-5}h5v8h-5z"/>`;
      b+=T(x,y,hole&&!solution?hole:v,'middle',solution?3:3.4);
      if(solution&&v%divisor===0)b+=`<ellipse cx="${x}" cy="${y-1}" rx="${String(v).length>3?4.5:3.4}" ry="1.65" style="stroke:currentColor;fill:none;stroke-width:.25"/>`;
    }
  });});return solution ? svg(124,34,`<g transform="scale(.9394,1)">${b}</g>`) : svg(132,87,b);
}
function largeTableR1(N, explain=false, d=N+1){
  if(explain){
    const j=(d-1)/2;
    let b='';
    for(const [label,y] of [['1行目',4],['2行目',13],['4行目',23],['6行目',33],[N+'行目',43]]) b+=T(0,y,label,'start',2.6);
    b+=T(15,4,'1 2 3 …','start',2.6)+T(34,4,j,'middle',2.6)+T(42,4,j+1,'middle',2.6);
    b+=T(15,13,'3 5 7 …','start',2.6);
    for(const [v,y] of [[d,13],['A',23],['B',33],['C',43]]) b+=T(38,y,v,'middle',3);
    b+=L(38,15,38,19,'d')+L(38,25,38,29,'d')+L(38,35,38,39,'d')+T(42,30,j+'個','start',2.6);
    b+=L(16,17,33,41,'d');
    return svg(49,45,b);
  }
  const row=(r,js,y)=>T(0,y,r+'行目','start',2.8)+js.map(j=>{
    const x=17+(r-1)*5.5+11*(j<=5?j-1:j-N+10);
    return T(x,y,r===1?j:2**(r-2)*(2*j+r-1),'middle',2.8);
  }).join('');
  let b=row(1,[1,2,3,4,5,N-3,N-2,N-1,N],5)+row(2,[1,2,3,4,N-3,N-2,N-1],13)
    +row(3,[1,2,3,N-3,N-2],21)+row(4,[1,2,N-3],29);
  b+=L(68,4,89,4,'d')+L(62,12,94,12,'d')+L(56,20,99,20,'d')+L(50,28,105,28,'d');
  b+=T(6,42,'⋮','middle',4)+T(6,56,'⋮','middle',4)+T(6,70,'⋮','middle',4)+T(0,84,N+'行目','start',2.8);
  return svg(134,88,b);
}
TPL.c11 = {
  round:1, level:'C', no:1, field:'規則性', name:'数の表', src:'第1回 レベルC [1]', subs:5,
  lab:['(1)①','(1)②','(1)③','(2)①','(2)②'], sep:['，'],
  book:{d:13,N:100,e:91}, bookAns:[[16,64,52,832,2816],41,4,50,55],
  // 10行の表の位置と誘導は固定。後半は偶数行，割る数は奇数かつ2N/3より大きくする。
  pool(){const o=[];for(const N of [80,90,110,120])for(const d of [11,15,17,19])for(const k of [5,9,13]){const e=N-k;if(e>2*N/3)o.push({d,N,e});}return o;},
  ans({d,N,e}){return [[16,64,52,832,2816],41,countR1(10,d),N/2,N-e+1+(e-1)/2];},
  make(g){
    const {d,N,e}=g,[a,b,c,f,h]=this.ans(g), j=(e-1)/2, jj=N/2;
    const cells=(labels,values)=>labels.map((s,i)=>{
      const x=(i%3)*22, y=Math.floor(i/3)*26;
      return `<div style="position:absolute;left:${x}mm;top:${y}mm;width:22mm;height:26mm;border:.3mm solid #000;text-align:center"><div style="height:7mm;border-bottom:.3mm solid #000;font-size:10.5pt;line-height:7mm">${s}</div><div style="height:19mm;display:flex;align-items:center;justify-content:center"><b class="av">${disp(values[i])}</b></div></div>`;
    }).join('');
    return [[
      lead(30,140,1,'次の問いに答えなさい．'),
      txt(14,39,140,'(1) 下の表は，<b>1</b> 行目には <b>1</b> から <b>10</b> までの整数を <b>1</b> つずつすべて並べ，<b>2</b> 行目からはあるきまりにしたがって <b>10</b> 行目までかき並べたものの一部です．'),
      raw(20,64,132,87,smallTableR1()),
      txt(14,153,140,'① 表のアからオにあてはまる数を答えなさい．'),
      raw(75,163,66,52,cells(['ア','イ','ウ','エ','オ'],a)), txt(63,185,12,'答'),
      raw(16,165,56,49,`<div class="sol">上の行のとなり合う2つの数を足します。<br>ア：7＋9＝16<br>イ：28＋36＝64<br>ウ：24＋28＝52<br>エ：384＋448＝832<br>オ：1280＋1536＝2816</div>`),
      txt(14,221,140,'② この表の中に <b>2</b> で割り切れる数は全部で何個ありますか．'),
      box(14,229,130,36,`10＋9＋8＋7＋6＋5＋4＋3＋2＋1＝55<br>1行目の1，3，5，7，9の5個と2行目全部以外はすべて2で割り切れるので，<br>55−（5＋9）＝${U(b+'個')}`),
      ans(109,266,29.5,13.3,'答','個',b),
    ],[
      txt(14,18,140,`③ この表の中に <b>${d}</b> で割り切れる数は全部で何個ありますか．`),
      box(14,26,130,44,`下の表で，${d}で割り切れる数に○をつけると，${U(c+'個')}です。<div style="margin-top:1mm">${smallTableR1(true,d)}</div>`),
      ans(109,71,29.5,13.3,'答','個',c),
      txt(14,91,140,`(2) 下の表は，<b>1</b> 行目には <b>1</b> から <b>${N}</b> までの整数を <b>1</b> つずつすべて並べ，<b>2</b> 行目からはあるきまりにしたがって <b>${N}</b> 行目までかき並べたものの一部です．`),
      raw(17,119,134,88,largeTableR1(N)),
      txt(14,207,140,`① この表の中に <b>${N+1}</b> で割り切れる数は全部で何個ありますか．`),
      box(14,215,130,50,'',`<div class="sol" style="position:absolute;left:1mm;top:1mm;width:75mm;padding:1mm;font-size:8.7pt;line-height:1.5">${N+1}＝${jj}＋${jj+1}なので，${N+1}は2行目の左から${jj}番目にあります。<br>Aは${N+1}×4＝${(N+1)*4}，Bは${(N+1)*4}×4＝${(N+1)*16}です。${N}行目のCまで4倍ずつの数が並ぶので，この列はすべて${N+1}で割り切れます。<br>${N+1}はこの位置にしか出ないので，答えは${U(f+'個')}です。</div><div class="sol" style="position:absolute;left:79mm;top:2mm;padding:0">${largeTableR1(N,true)}</div>`),
      ans(109,266,29.5,13.3,'答','個',f),
    ],[
      txt(14,18,140,`② この表の中に <b>${e}</b> で割り切れる数は全部で何個ありますか．`),
      box(14,26,130,92,`${e}で割り切れる数は，次の❶，❷の下に並んでいます。<br>❶ 1行目の${e}の下に，${N}−${e}＋1＝${N-e+1}個<br>❷ ${j}＋${j+1}＝${e}より，2行目の${e}の下に，${j}個<br>したがって答えは，${N-e+1}＋${j}＝${U(h+'個')}です。<br><span class="hs">※ 縦の同じ位置の数は2行下がると4倍になります。奇数の${e}で割り切れる列を，1行目と2行目から探します。</span>`),
      ans(109,120,29.5,13.3,'答','個',h),
    ]];
  },
};

/* ───── 第1回 レベルC [2] 正六角形 ───── */
function hexR1(kind=0, sol=0, w=42){
  // 1辺の縦成分を1とする格子。六角形は縦に頂点が来る向き。
  const rt=Math.sqrt(3), centers=kind===3?[[0,0],[-rt,0],[rt,0],[-rt/2,-1.5],[rt/2,-1.5],[-rt/2,1.5],[rt/2,1.5]]:kind===1?[[0,0]]:[[0,-1.5],[-rt/2,0],[rt/2,0],[0,1.5]];
  const k=kind===1?9:kind===3?10:9, ox=kind===3?31:23, oy=kind===1?12:kind===3?30:28;
  const p=(x,y)=>[ox+k*x,oy+k*y], A=p(rt/2,-2), B=p(-rt,.5), C=p(-rt/2,2), D=p(rt/2,2), E=p(-rt/2,-2);
  const P=p(0,-2), Q=p(-1.5*rt,.5), R=p(rt,2), S=p(0,2), V=p(rt/2,.5);
  const W=kind===3?63:kind===1?24:47,H=kind===3?60:kind===1?24:55,Z=3.4*W/w; // 縮小しても字は紙の上で3.4mm
  let b='';const edges=new Set();
  centers.forEach(([cx,cy])=>{const vs=Array.from({length:6},(_,i)=>{const a=(-90+i*60)*Math.PI/180;return p(cx+Math.cos(a),cy+Math.sin(a));});vs.forEach((v,i)=>{const z=vs[(i+1)%6], key=[v,z].map(t=>t.map(a=>a.toFixed(3)).join(',')).sort().join('|');if(!edges.has(key)){edges.add(key);b+=segR1(v,z);}});});
  const label=(v,t,dx=-1.5,dy=2)=>T(v[0]+dx,v[1]+dy,t,'end',Z);
  if(kind!==1&&kind!==3){
    if(kind===0||sol===2)b+=pathR1([A,B,D]);
    if(kind===2&&sol===0)b+=pathR1([A,C,D]);
    if(sol===1)b+=pathR1([E,C,D,A])+segR1(A,C)+label(E,'E',-.5,-1);
    if(sol===2)b+=segR1(A,C)+segR1(B,p(rt/2,.5),'d')+T(...p(0,.35),circ(3),'middle',Z)+T(...p(0,1.7),circ(2),'middle',Z);
    b+=label(A,'A',1.2+Z*.75,-1)+label(C,'C',-1,2)+label(D,'D',1.2+Z*.75,2);
    if(kind===0||sol===2)b+=label(B,'B',-1,2);
  }
  if(kind===3){
    b+=label(P,'P',2,-1)+label(Q,'Q',-1,1)+label(R,'R',1.2+Z*.75,2);
    if(sol){b+=pathR1([P,Q,R])+segR1(P,S)+segR1(Q,S)+segR1(S,R)+segR1(Q,V,'d')+segR1(V,R,'d')+segR1(V,S,'d')+label(S,'S',1,4)+label(V,'T',-1,-1);}
  }
  return svg(w,w*H/W,`<g transform="scale(${w/W})">${b}</g>`);
}
TPL.c12 = {
  round:1, level:'C', no:2, field:'平面図形', name:'正六角形', src:'第1回 レベルC [2]', subs:3,
  book:{S:6}, bookAns:[8,12,17],
  pool(){const o=[];for(let S=3;S<=36;S+=3)if(S!==6)o.push({S});return o;},
  ans({S}){return [+n(S*4/3),S*2,+n(S*17/6)];},
  make(g){
    const {S}=g,[a,b,c]=this.ans(g), note='必要ならば，下の図は自由に用いてかまいません．';
    const inner=(kind)=>innerR1(txt(2,0,125,note))+innerR1(raw(4,12,29,35,hexR1(kind,0,29)));
    return [[
      lead(30,140,2,`図<b>1</b>は面積が <b>${S}${cm2}</b> の正六角形です．この正六角形を <b>4</b> 枚並べて <b>3</b> 点 <b>A</b>，<b>B</b>，<b>D</b> を結ぶと，図<b>2</b>のような三角形ができます．`),
      txt(20,56,20,'図<b>1</b>'),raw(30,64,13,13,hexR1(1,0,13)),txt(66,56,20,'図<b>2</b>'),raw(75,55,35,41,hexR1(0,0,35)),
      txt(14,98,140,'(1) 図<b>2</b>で，<b>3</b> 点 <b>A</b>，<b>C</b>，<b>D</b> を結んでできる三角形の面積を求めなさい．'),
      box(14,114,130,61,'',inner(2)+`<div class="sol" style="position:absolute;left:36mm;top:10mm;width:92mm"><div class="rt">${hexR1(2,1,29)}</div>対称性を活用して，長方形ECDAの面積の半分として求めます。長方形の面積は，正六角形の面積の<br>3−${fr(1,6)}×2＝${fr(8,3)}ですから，<br>三角形ACD＝${S}×${fr(8,3)}÷2＝${U(a+cm2)}です。</div>`),
      ans(109,176,29.5,13.3,'答',cm2,a),
      txt(14,198,140,'(2) 図<b>2</b>の <b>3</b> 点 <b>A</b>，<b>B</b>，<b>D</b> を結んでできる三角形の面積を求めなさい．'),
      box(14,214,130,51,'',inner(0)+`<div class="sol" style="position:absolute;left:36mm;top:10mm;width:92mm"><div class="rt">${hexR1(2,2,30)}</div>三角形ACDと三角形ABDは，底辺ADが共通で，高さが${circ(2)}：${circ(3)}になっています。<br>これを利用して，<br>三角形ABD＝${a}×${fr(circ(3),circ(2))}＝${U(b+cm2)}が求まります。</div>`),
      ans(109,266,29.5,13.3,'答',cm2,b),
    ],[
      txt(14,18,86,'(3) この正六角形を右の図のように <b>7</b> 個並べます．<b>3</b> 点 <b>P</b>，<b>Q</b>，<b>R</b> を結んでできる三角形の面積を求めなさい．'),
      raw(103,21,42,40,hexR1(3,0,42)),
      box(14,70,130,80,'',innerR1(txt(2,0,125,note))+innerR1(raw(4,12,41,40,hexR1(3,0,41)))
        +`<div class="sol" style="position:absolute;left:47mm;top:10mm;width:81mm">右の図のように新たに点S，Tをとります。<br>三角形PSQ＝(2)の三角形ABD＝${b}${cm2}<br>三角形PSR＝(1)の三角形ACD＝${a}${cm2}<br>また，三角形QSR＝正三角形TSR<br>＝${S}×${fr(1,2)}＝${S/2}${cm2}<br>よって，三角形PQR<br>＝三角形PSQ＋三角形PSR−三角形QSR<br>＝${b}＋${a}−${S/2}＝${U(c+cm2)}です。</div>`),
      raw(151,82,49,48,`<div class="sol" style="padding:0">${hexR1(3,3,49)}<!--sol--></div>`),
      ans(109,152,29.5,13.3,'答',cm2,c),
    ]];
  },
};
return TPL;
});
