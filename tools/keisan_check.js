/* 計算・逆算トレーニングの検算（build_keisan.py が走らせる。失敗したらビルドしない）
     node tools/keisan_check.js [1種類あたりの回数]

   keisan_gen.js の計算は使わず、刷った文字列（問題・答え・途中式）だけを
   ここで別に書いた分数の計算器で読み直して確かめる。
     ・逆算：□に答えを入れると、左辺が右辺とちょうど等しい
     ・順算：式の値が答えと等しい
     ・途中でマイナス・0・0わりが出ない
     ・解答の途中式（a○b=c）が1行ずつ正しく、最後の値が答え
     ・同じ「たね」からは同じ問題ができる
     ・合不合判定テスト⑥の10問を、同じ組み立てで正しく解ける
*/
'use strict';
const G = require('./keisan_gen.js');

/* ── 別に書いた分数 ── */
class F {
  constructor(p, q){
    if(q === 0n) throw new Error('0わり');
    if(q < 0n){ p = -p; q = -q; }
    let a = p < 0n ? -p : p, b = q;
    while(b){ [a, b] = [b, a % b]; }
    if(a === 0n) a = 1n;
    this.p = p / a; this.q = q / a;
  }
  plus(o){ return new F(this.p * o.q + o.p * this.q, this.q * o.q); }
  minus(o){ return new F(this.p * o.q - o.p * this.q, this.q * o.q); }
  times(o){ return new F(this.p * o.p, this.q * o.q); }
  over(o){ if(o.p === 0n) throw new Error('0わり'); return new F(this.p * o.q, this.q * o.p); }
  same(o){ return this.p === o.p && this.q === o.q; }
  toString(){ return this.p + '/' + this.q; }
}
function lit(s){
  // "2.625"  "12"  "[7/15]"  "[1 2/3]"
  if(s[0] === '['){
    const m = /^\[(?:(\d+) )?(\d+)\/(\d+)\]$/.exec(s);
    if(!m) throw new Error('読めない分数 ' + s);
    const w = BigInt(m[1] || 0), n = BigInt(m[2]), d = BigInt(m[3]);
    if(n >= d && m[1]) throw new Error('帯分数の分子が大きい ' + s);
    return new F(w * d + n, d);
  }
  const m = /^(\d+)(?:\.(\d+))?$/.exec(s);
  if(!m) throw new Error('読めない数 ' + s);
  const fr = m[2] || '';
  return new F(BigInt(m[1] + fr), 10n ** BigInt(fr.length));
}
function tokens(s){
  const out = []; let i = 0;
  while(i < s.length){
    const c = s[i];
    if('+-*/()□'.includes(c)){ out.push(c); i++; continue; }
    if(c === '['){ const j = s.indexOf(']', i); out.push(s.slice(i, j + 1)); i = j + 1; continue; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if(!m) throw new Error('読めない文字 ' + s.slice(i));
    out.push(m[0]); i += m[0].length;
  }
  return out;
}
// 式の値。途中の値が正でなければ例外
function evaluate(s, box){
  const t = tokens(s); let i = 0;
  function chk(v){ if(v.p <= 0n) throw new Error('途中が0以下 ' + s); return v; }
  function atom(){
    const x = t[i++];
    if(x === '('){ const v = expr(); if(t[i++] !== ')') throw new Error('かっこ ' + s); return v; }
    if(x === '□'){ if(!box) throw new Error('□が残った ' + s); return box; }
    return lit(x);
  }
  function term(){ let v = atom(); while(t[i] === '*' || t[i] === '/'){ const o = t[i++], w = atom(); v = chk(o === '*' ? v.times(w) : v.over(w)); } return v; }
  function expr(){ let v = term(); while(t[i] === '+' || t[i] === '-'){ const o = t[i++], w = term(); v = chk(o === '+' ? v.plus(w) : v.minus(w)); } return v; }
  const v = expr();
  if(i !== t.length) throw new Error('あまった字 ' + s);
  return v;
}
const boxes = s => (s.match(/□/g) || []).length;

let fail = 0;
function bad(msg){ fail++; if(fail <= 30) console.error('✗', msg); }

// 途中の数の重さ（生成側とは別に書く）：整数300まで／小数2けた（8分の1の仲間は3けた）／分母40まで・分子150まで
function midOk(v){
  if(v.q === 1n) return v.p <= 300n;
  let d = v.q, t2 = 0, t5 = 0;
  while(d % 2n === 0n){ d /= 2n; t2++; } while(d % 5n === 0n){ d /= 5n; t5++; }
  if(d === 1n && Math.max(t2, t5) <= 3) return true;
  return v.q <= 40n && v.p <= 150n;
}
function checkProblem(p){
  const tag = `${p.t}/${p.lv}/${p.s}`;
  const ans = lit(p.aT);
  if(!ans.same(new F(p.ans.n, p.ans.d))) bad(`${tag} 答えの表示がずれている ${p.aT}`);
  if(p.kind === 'conv'){
    if(!lit(p.qt).same(ans)) bad(`${tag} 変換がちがう ${p.qt} → ${p.aT}`);
    return;
  }
  const [lhs, rhs] = p.qt.split('=');
  if(boxes(p.qt) !== 1) bad(`${tag} □が1つでない ${p.qt}`);
  try {
    if(p.kind === 'fwd'){
      if(rhs !== '□') bad(`${tag} 順算の右辺が□でない`);
      if(!evaluate(lhs).same(ans)) bad(`${tag} 順算の値がちがう ${p.qt} 答え${p.aT}`);
    } else {
      if(boxes(lhs) !== 1) bad(`${tag} 左辺の□が1つでない`);
      if(!evaluate(lhs, ans).same(evaluate(rhs))) bad(`${tag} 代入しても合わない ${p.qt} □=${p.aT}`);
    }
  } catch(e){ bad(`${tag} ${e.message} ${p.qt}`); }
  // 途中式
  let last = null;
  for(const line of p.stepsT){
    const parts = line.split('=');
    try {
      const vals = parts.map(x => x.includes('□') ? null : evaluate(x));
      for(let j = 1; j < vals.length; j++){
        if(vals[j - 1] && vals[j] && !vals[j - 1].same(vals[j])) bad(`${tag} 途中式がちがう ${line}`);
      }
      last = vals[vals.length - 1];
      // 新しい用紙（g=2）の逆算は、途中に分子3けたの分数（803/60 など）を出さない
      if(p.g >= 2 && p.lv !== 'int' && p.kind.startsWith('inv') && last && !midOk(last)) bad(`${tag} 途中の数が重い ${line}`);
    } catch(e){ bad(`${tag} 途中式 ${e.message} ${line}`); }
  }
  if(p.stepsT.length && last && !last.same(ans)) bad(`${tag} 途中式の最後が答えでない`);
  if(p.kind.startsWith('inv') && !p.stepsT.length) bad(`${tag} 途中式がない`);
}

/* 1. 乱数でたくさん作る */
const N = +(process.argv[2] || 600);
const count = {};
for(const g of [1, 2]) for(const t of Object.keys(G.TPL)){
  const def = G.TPL[t];
  const lvs = def.kind.startsWith('inv') ? ['int', 'frac'] : ['frac'];
  for(const lv of lvs){
    const seen = new Set();
    for(let i = 0; i < N; i++){
      const seed = (i * 2654435761 + 12345) >>> 0;
      let p;
      try { p = G.make(t, lv, seed, g); } catch(e){ bad(`${t}/${lv}/${seed} ${e.message}`); continue; }
      checkProblem(p);
      seen.add(p.qt);
      if(i < 20){
        const p2 = G.make(t, lv, seed, g);
        if(p2.qt !== p.qt || p2.aT !== p.aT) bad(`${t}/${lv}/${seed} 同じたねで別の問題になった`);
      }
    }
    count[t + '/' + lv + '/g' + g] = seen.size;
    if(seen.size < Math.min(N, 40) * 0.5) bad(`${t}/${lv} 問題の種類が少なすぎる（${seen.size}種）`);
  }
}

/* 2. 合不合判定テスト⑥の10問 */
const R = G.R;
const known = [
  ['A(2)', 'k/(k+k/X)', [[R(21, 8), 'dec'], [R(31, 20), 'dec'], [R(9, 20), 'dec']], [R(3, 2), 'mixed'], R(9, 4)],
  ['B(2)', 'k*(X-k/k)', [[R(36, 5), 'dec'], [R(14, 3), 'mixed'], [R(21, 4), 'mixed']], [R(1, 5), 'dec'], R(11, 12)],
  ['D(2)', 'k*(k-k*X)/k', [[R(3, 2), 'dec'], [R(8, 7), 'mixed'], [R(19, 5), 'dec'], [R(15, 7), 'mixed']], [R(1, 25), 'frac'], R(2, 7)],
  ['E(2)', 'k+(k-k/X)*k', [[R(3, 5), 'dec'], [R(57, 20), 'dec'], [R(7, 6), 'mixed'], [R(16, 5), 'mixed']], [R(3), 'int'], R(5, 9)],
];
for(const [name, tpl, vals, [rhs, rs], want] of known){
  const f = G.fixed(tpl, vals, rhs, rs);
  if(!(f.ans.n === want.n && f.ans.d === want.d)) bad(`${name} の答えがちがう ${f.q}`);
  // 別の計算器でも
  if(!evaluate(f.q.split('=')[0], new F(want.n, want.d)).same(evaluate(f.q.split('=')[1]))) bad(`${name} 代入で合わない ${f.q}`);
  for(const line of f.tl){
    const v = line.split('=').map(x => x.includes('□') ? null : evaluate(x));
    for(let j = 1; j < v.length; j++) if(v[j - 1] && v[j] && !v[j - 1].same(v[j])) bad(`${name} 途中式 ${line}`);
  }
  console.log(`  ${name}  ${f.q}  □=${want.n}/${want.d}  途中: ${f.tl.join(' ／ ')}`);
}
const fwdKnown = [
  ['A(1)', '21.9*1.8-17.7*1.8+4.2*6.2', '33.6'],
  ['B(1)', '43*0.9+43*1.28+43*3.77', '255.85'],
  ['C(1)', '23*25+17*50-15*75', '300'],
  ['C(2)', '1.4*(8.5-[1 2/3]*2.25)/[7/15]', '[14 1/4]'],
  ['D(1)', '17*61+34*41-17*43', '1700'],
  ['E(1)', '[4 1/2]/([3 3/4]-2.5)*[5/9]', '2'],
];
for(const [name, e, a] of fwdKnown){
  if(!evaluate(e).same(lit(a))) bad(`${name} 順算の計算器がおかしい ${e}`);
}

const kinds = {};
for(const k of Object.keys(count)) kinds[k] = count[k];
console.log(`  ひな形 ${Object.keys(G.TPL).length}種 × ${N}回。ちがう問題の数:`, JSON.stringify(kinds));
if(fail){ console.error(`検算に ${fail} 件失敗`); process.exit(1); }
console.log('検算OK');
