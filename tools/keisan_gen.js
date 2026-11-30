/* ── 計算・逆算トレーニングの問題を作る（ブラウザと Node で共通）──────────
   build_keisan.py がテンプレートの / *__GEN__* / に差しこむ。
   tools/keisan_check.js が、ここで作った問題を「別に書いた計算器」で検算する。

   ・数はすべて分数（BigInt の分子・分母）で正確に持つ。小数で計算しない。
   ・逆算の問題は「□の答えを先に決めて、□から外へ向かって式を組み立てる」。
       □に近いところから順に、各段で「たす数・ひく数・かける数・わる数」か
       「その段の結果」のどちらかを候補から選び、もう片方を逆に求める。
       どちらも“入試らしい数”（短い小数・分母の小さい分数）になったときだけ採用する。
   ・順算は、逆算と同じ組み立てをしてから□を数にもどし、右辺を答えにする
     （途中の数がきれいになる）。分配法則のくふうは専用の作り方。
   ・同じ「たね」からは、まったく同じ問題ができる（mulberry32）。

   問題の種類（kind）と、ひな形の記号（t）はずっと変えないこと（記録に残るため）。
*/
(function(root){
'use strict';

/* ── 分数 ── */
function gcd(a, b){ if(a < 0n) a = -a; if(b < 0n) b = -b; while(b){ const t = a % b; a = b; b = t; } return a; }
function R(n, d){
  n = BigInt(n); d = d === undefined ? 1n : BigInt(d);
  if(d === 0n) throw new Error('0でわった');
  if(d < 0n){ n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const add = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => R(a.n * b.n, a.d * b.d);
const div = (a, b) => { if(b.n === 0n) throw new Error('0でわった'); return R(a.n * b.d, a.d * b.n); };
const eq = (a, b) => a.n === b.n && a.d === b.d;
const pos = a => a.n > 0n;
const ONE = R(1);
const OPS = { '+': add, '-': sub, '*': mul, '/': div };
const num = a => Number(a.n) / Number(a.d);

/* 有限小数なら小数点以下の桁数、そうでなければ -1 */
function decDigits(a){
  let d = a.d, t2 = 0, t5 = 0;
  while(d % 2n === 0n){ d /= 2n; t2++; }
  while(d % 5n === 0n){ d /= 5n; t5++; }
  return d === 1n ? Math.max(t2, t5) : -1;
}
function decStr(a){
  const dd = decDigits(a);
  const N = a.n * (10n ** BigInt(dd)) / a.d;
  let s = N.toString();
  if(!dd) return s;
  s = s.padStart(dd + 1, '0');
  return s.slice(0, -dd) + '.' + s.slice(-dd);
}

/* ── 乱数 ── */
function mulberry32(a){
  return function(){
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ri = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];

/* ── 「入試らしい数」の条件 ── */
// 入試に出る分母（11・13・17・19・22・23 などは出さない）
const DENS = new Set([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25].map(BigInt));
// 小数で刷ってきれいか（3けたは 0.125 のような8分の1の仲間だけ）
function decOk(v){
  const dd = decDigits(v), x = num(v);
  if(dd < 0 || dd > 3) return false;
  if(dd === 0) return true;
  if(dd === 3 && (v.d !== 8n || x >= 10)) return false;
  if(dd === 2 && x >= 20) return false;
  return x >= 0.1;
}
// 分数で刷ってきれいか
function fracOk(v){ return v.d !== 1n && DENS.has(v.d) && v.n / v.d <= 20n; }
// 式の中に刷る数（右辺もふくむ）
function niceConst(v, lv){
  if(!pos(v)) return false;
  if(lv === 'int') return v.d === 1n && num(v) <= 999;
  if(num(v) >= 100) return false;
  return decOk(v) || fracOk(v);
}
// 途中で出てくる数（刷らないが、子どもが書く）
// GEN=2（2026-11-30〜）：分子が3けたの分数（803/60 など）は途中に出さない。
//   入試の逆算の途中は 5/6・7/8・21/8 くらいの数。記録に残った古い用紙（g なし）は GEN=1 のまま作り直す
let GEN = 2;
function niceMid(v, lv){
  if(!pos(v)) return false;
  if(lv === 'int') return v.d === 1n && num(v) <= 2000;
  if(GEN < 2) return v.d <= 60n && num(v) < 1000;
  if(v.d === 1n) return num(v) <= 300;
  if(decOk(v)) return true;
  return v.d <= 40n && v.n <= 150n;
}

// 候補の数
function poolConst(lv, rnd, o){
  if(lv === 'int') return (o === '*' || o === '/') ? R(ri(rnd, 2, 12)) : R(ri(rnd, 2, 40));
  const r = rnd();
  if(r < 0.14) return R(ri(rnd, 2, 15));
  if(r < 0.38) return R(ri(rnd, 1, 99), 10);
  if(r < 0.52) return R(pick(rnd, [5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 4, 8, 12, 16, 24, 28, 32, 36, 64, 72]) + 100 * ri(rnd, 0, 3), 100);
  if(r < 0.58) return R(pick(rnd, [125, 375, 625, 875]) + 1000 * ri(rnd, 0, 2), 1000);
  const d = pick(rnd, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21]);
  let n; do { n = ri(rnd, 1, d - 1); } while(gcd(BigInt(n), BigInt(d)) !== 1n);
  return R(ri(rnd, 0, 4) * d + n, d);
}
// □の答えの候補
function poolAns(lv, rnd){
  if(lv === 'int') return R(ri(rnd, 2, 24));
  const r = rnd();
  if(r < 0.18) return R(ri(rnd, 2, 12));
  if(r < 0.45){
    const f = pick(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9, 25, 75, 5, 25, 75, 125, 375]);
    const sc = f >= 100 ? 1000 : f >= 10 ? 100 : 10;
    return R(ri(rnd, 0, 4) * sc + f, sc);
  }
  const d = pick(rnd, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  let n; do { n = ri(rnd, 1, d - 1); } while(gcd(BigInt(n), BigInt(d)) !== 1n);
  return R(ri(rnd, 0, 3) * d + n, d);
}

/* 刷り方：int 整数／dec 小数／frac 分数／mixed 帯分数 */
function styleFor(v, rnd){
  if(v.d === 1n) return 'int';
  const fs = [];
  if(fracOk(v)){ if(v.n < v.d) fs.push('frac'); else { fs.push('mixed', 'mixed', 'mixed'); if(v.n <= 30n) fs.push('frac'); } }
  if(decOk(v) && (!fs.length || rnd() < 0.6)) return 'dec';
  return fs.length ? pick(rnd, fs) : 'dec';
}
// 途中の数・答えの書き方（自動）
function autoStyle(v){
  if(v.d === 1n) return 'int';
  const dd = decDigits(v);
  if(dd >= 0 && dd <= 2) return 'dec';
  return v.n > v.d ? 'mixed' : 'frac';
}

/* ── ひな形 ──
   X が□、k が数。かっこはひな形の形を決めるためのもので、刷るときは必要なものだけ付く。 */
const KINDS = [
  { key: 'conv', name: '小数と分数' },
  { key: 'fwd',  name: '順算' },
  { key: 'inv1', name: '逆算1段' },
  { key: 'inv2', name: '逆算2段' },
  { key: 'inv3', name: '逆算3段以上' },
];
const TPL = {
  // 小数⇔分数
  v1: { kind: 'conv', conv: 'd2f' },
  v2: { kind: 'conv', conv: 'f2d' },
  // 逆算1段（向きを取りちがえやすい「数−□」「数÷□」を多めに）
  a1: { kind: 'inv1', s: 'X+k' },  a2: { kind: 'inv1', s: 'k+X' },
  a3: { kind: 'inv1', s: 'X-k' },  a4: { kind: 'inv1', s: 'k-X', w: 2 },
  a5: { kind: 'inv1', s: 'X*k' },  a6: { kind: 'inv1', s: 'k*X' },
  a7: { kind: 'inv1', s: 'X/k' },  a8: { kind: 'inv1', s: 'k/X', w: 2 },
  // 逆算2段
  b1: { kind: 'inv2', s: '(X+k)*k' },  b2: { kind: 'inv2', s: '(X-k)/k' },
  b3: { kind: 'inv2', s: 'k*(X-k)' },  b4: { kind: 'inv2', s: 'k-k*X' },
  b5: { kind: 'inv2', s: 'k/X-k' },    b6: { kind: 'inv2', s: '(k-X)*k' },
  b7: { kind: 'inv2', s: 'k+k/X' },    b8: { kind: 'inv2', s: 'k*(X-k/k)', w: 2 },   // 合判⑥B型
  b9: { kind: 'inv2', s: 'k/(k-X)' },  b10: { kind: 'inv2', s: 'k-X/k' },
  // 逆算3段以上
  c1: { kind: 'inv3', s: 'k/(k+k/X)', w: 2 },     // 合判⑥A型
  c2: { kind: 'inv3', s: 'k*(k-k*X)/k', w: 2 },   // 合判⑥D型
  c3: { kind: 'inv3', s: 'k+(k-k/X)*k', w: 2 },   // 合判⑥E型
  c4: { kind: 'inv3', s: '(k-X*k)/k+k' },
  c5: { kind: 'inv3', s: 'k*(X-k/k)-k' },
  c6: { kind: 'inv3', s: 'k/(X*k-k)' },
  c7: { kind: 'inv3', s: '(k*X+k)/k-k' },
  c8: { kind: 'inv3', s: 'k-(k-X)*k/k' },
  c9: { kind: 'inv3', s: '(k+k/X)*k-k' },
  // 順算（分配法則のくふう・分数小数の混じった計算）
  f1: { kind: 'fwd', dist: 1 },   // 43×0.9＋43×1.28＋43×3.77
  f2: { kind: 'fwd', dist: 2 },   // 21.9×1.8−17.7×1.8＋4.2×6.2
  f3: { kind: 'fwd', dist: 3 },   // 17×61＋34×41−17×43
  f4: { kind: 'fwd', dist: 4 },   // 23×25＋17×50−15×75
  f5: { kind: 'fwd', s: 'k*(k-k*X)/k', w: 2 },   // 1.4×(8.5−1 2/3×2.25)÷7/15
  f6: { kind: 'fwd', s: 'k/(X-k)*k', w: 2 },     // 4 1/2÷(3 3/4−2.5)×5/9
  f7: { kind: 'fwd', s: '(X+k)*k-k/k' },
  f8: { kind: 'fwd', s: 'k-(k-X)/k*k' },
};

function parseT(s){
  let i = 0;
  function atom(){
    const c = s[i++];
    if(c === '('){ const e = expr(); i++; return e; }
    return c === 'X' ? { X: 1 } : { k: 1 };
  }
  function term(){ let a = atom(); while(s[i] === '*' || s[i] === '/'){ const o = s[i++]; a = { o, l: a, r: atom() }; } return a; }
  function expr(){ let a = term(); while(s[i] === '+' || s[i] === '-'){ const o = s[i++]; a = { o, l: a, r: term() }; } return a; }
  return expr();
}
function leaves(n, out){ out = out || []; if(n.o){ leaves(n.l, out); leaves(n.r, out); } else out.push(n); return out; }
function evalT(n){ if(!n.o) return n.v; return OPS[n.o](evalT(n.l), evalT(n.r)); }
function hasX(n){ return n.X ? true : n.o ? (hasX(n.l) || hasX(n.r)) : false; }
// □までの道すじ（□に近い順）
function pathOf(T){
  const path = [];
  (function walk(n){
    if(n.X) return true;
    if(!n.o) return false;
    if(walk(n.l)){ path.push({ n, side: 'L' }); return true; }
    if(walk(n.r)){ path.push({ n, side: 'R' }); return true; }
    return false;
  })(T);
  return path;
}
// a ○ k = r（side=L は□の側が左）から k を求める
function solveK(o, side, v, r){
  let k;
  if(o === '+') k = sub(r, v);
  else if(o === '-') k = side === 'L' ? sub(v, r) : add(r, v);
  else if(o === '*') k = div(r, v);
  else k = side === 'L' ? div(v, r) : mul(r, v);
  return pos(k) ? k : null;
}
// 2つの数だけの小さい式（例 4 2/3÷5 1/4）を、値が s になるように作る
function realize(sub_, s, lv, rnd){
  for(let t = 0; t < 40; t++){
    const b = poolConst(lv, rnd, sub_.o);
    let a;
    if(sub_.o === '+') a = sub(s, b);
    else if(sub_.o === '-') a = add(s, b);
    else if(sub_.o === '*') a = div(s, b);
    else a = mul(s, b);
    if(!pos(a)) continue;
    if((sub_.o === '*' || sub_.o === '/') && eq(b, ONE)) continue;
    if(!niceConst(a, lv) || !niceConst(b, lv)) continue;
    sub_.l.v = a; sub_.r.v = b;
    return true;
  }
  return false;
}

/* 逆算のひな形に数を入れる（失敗したら null） */
function buildInv(tpl, lv, rnd, minNonInt){
  for(let tries = 0; tries < 1500; tries++){
    const T = parseT(tpl);
    const path = pathOf(T);
    const X = leaves(T).find(l => l.X);
    X.v = poolAns(lv, rnd);
    let v = X.v, ok = true;
    for(let j = 0; j < path.length && ok; j++){
      const { n, side } = path[j];
      const sib = side === 'L' ? n.r : n.l;
      const isRoot = j === path.length - 1;
      let done = false;
      for(let t = 0; t < 30 && !done; t++){
        let k, r;
        if(rnd() < 0.5){
          k = poolConst(lv, rnd, n.o);
          r = side === 'L' ? OPS[n.o](v, k) : OPS[n.o](k, v);
        } else {
          r = poolConst(lv, rnd, n.o);
          k = solveK(n.o, side, v, r);
          if(!k) continue;
        }
        if(!pos(k) || !pos(r) || eq(r, v)) continue;
        if((n.o === '*' || n.o === '/') && eq(k, ONE)) continue;
        if(!(isRoot ? niceConst(r, lv) : niceMid(r, lv))) continue;
        if(!sib.o){ if(!niceConst(k, lv)) continue; sib.v = k; }
        // 小さい式（例 4 2/3÷5 1/4＝8/9）の値は、とくにきれいな数にする
        else { if(!niceMid(k, lv) || (k.d > 24n && !decOk(k)) || !realize(sib, k, lv, rnd)) continue; }
        v = r; done = true;
      }
      if(!done) ok = false;
    }
    if(!ok) continue;
    const ks = leaves(T).filter(l => l.k);
    if(lv !== 'int'){
      const nonInt = ks.filter(l => l.v.d !== 1n).length + (v.d !== 1n ? 1 : 0);
      if(nonInt < Math.min(minNonInt, ks.length)) continue;
    }
    // 同じ数が2回出る・答えと同じ数が式にある、はさける
    const seen = new Set([X.v.n + '/' + X.v.d]);
    let dup = false;
    for(const l of ks){ const key = l.v.n + '/' + l.v.d; if(seen.has(key)) dup = true; seen.add(key); }
    if(seen.has(v.n + '/' + v.d)) continue;   // 右辺が式の中の数と同じ
    if(dup && rnd() < 0.85) continue;
    if(lv === 'int'){ for(const l of ks) l.s = 'int'; return { T, X, rhs: v, rhsS: 'int' }; }
    // 2段以上は、合判と同じく小数と分数（帯分数）の両方が式に入るものだけ（易しすぎる問題をさける）
    let rhsS, mixOk = minNonInt < 2;
    for(let t = 0; t < 12; t++){
      for(const l of ks) l.s = styleFor(l.v, rnd);
      rhsS = styleFor(v, rnd);
      const st = ks.map(l => l.s).concat([rhsS]);
      if(minNonInt < 2 || (st.includes('dec') && (st.includes('frac') || st.includes('mixed')))){ mixOk = true; break; }
    }
    if(!mixOk) continue;
    return { T, X, rhs: v, rhsS };
  }
  return null;
}

/* ── 刷る形 ── */
const OPH = { '+': '＋', '-': '−', '*': '×', '/': '÷' };
function frH(n, d){ return `<span class="fr"><span class="nu">${n}</span><span class="de">${d}</span></span>`; }
function numH(v, s){
  if(s === 'int') return `<span class="nm">${v.n}</span>`;
  if(s === 'dec') return `<span class="nm">${decStr(v)}</span>`;
  if(s === 'frac') return frH(v.n, v.d);
  const w = v.n / v.d, r = v.n % v.d;
  if(r === 0n) return `<span class="nm">${w}</span>`;
  return (w ? `<span class="nm">${w}</span>` : '') + frH(r, v.d);
}
function numT(v, s){
  if(s === 'int') return String(v.n);
  if(s === 'dec') return decStr(v);
  if(s === 'frac') return `[${v.n}/${v.d}]`;
  const w = v.n / v.d, r = v.n % v.d;
  if(r === 0n) return String(w);
  return w ? `[${w} ${r}/${v.d}]` : `[${r}/${v.d}]`;
}
const autoH = v => numH(v, autoStyle(v));
const autoT = v => numT(v, autoStyle(v));
// 答え（有限小数なら分数も添える）
function ansH(v){
  const s = autoStyle(v);
  if(s === 'dec') return numH(v, 'dec') + (v.n > v.d ? `<span class="alt">（${numH(v, 'mixed')}）</span>` : `<span class="alt">（${numH(v, 'frac')}）</span>`);
  return numH(v, s);
}

function hasFr(n){ return n.o ? (hasFr(n.l) || hasFr(n.r)) : (n.s === 'frac' || n.s === 'mixed'); }
function needP(n, po, side){
  if(!n.o || !po) return false;
  const lo = n.o === '+' || n.o === '-';
  if((po === '*' || po === '/') && lo) return true;
  if(po === '-' && side === 'R' && lo) return true;
  if(po === '/' && side === 'R' && !lo) return true;
  return false;
}
function rend(n, mode, po, side){
  let s;
  if(n.X) s = mode === 'h' ? '<span class="box"></span>' : '□';
  else if(!n.o) s = mode === 'h' ? numH(n.v, n.s) : numT(n.v, n.s);
  else s = rend(n.l, mode, n.o, 'L') + (mode === 'h' ? `<span class="op">${OPH[n.o]}</span>` : n.o) + rend(n.r, mode, n.o, 'R');
  if(needP(n, po, side)){
    if(mode === 'h'){ const c = hasFr(n) ? 'pa tall' : 'pa'; s = `<span class="${c}">(</span>${s}<span class="${c}">)</span>`; }
    else s = `(${s})`;
  }
  return s;
}
const H = n => rend(n, 'h');
const Tx = n => rend(n, 't');

/* 逆算の途中式（外からはがす順）。lines は画面用、tl は検算用の文字列 */
function invSteps(T, rhs, rhsS){
  const path = pathOf(T);
  const lines = [], tl = [];
  let cur = rhs, curH = numH(rhs, rhsS), curT = numT(rhs, rhsS);
  for(let j = path.length - 1; j >= 0; j--){
    const { n, side } = path[j];
    const chunk = side === 'L' ? n.l : n.r;
    const sib = side === 'L' ? n.r : n.l;
    let k, kH, kT;
    if(!sib.o){ k = sib.v; kH = numH(k, sib.s); kT = numT(k, sib.s); }
    else {
      k = evalT(sib); kH = autoH(k); kT = autoT(k);
      lines.push(`${H(sib)} ＝ ${kH}`); tl.push(`${Tx(sib)}=${kT}`);
    }
    let a, aH, aT, bH, bT, o2;
    const L = side === 'L';
    if(n.o === '+'){ o2 = '-'; a = sub(cur, k); [aH, aT, bH, bT] = [curH, curT, kH, kT]; }
    else if(n.o === '-' && L){ o2 = '+'; a = add(cur, k); [aH, aT, bH, bT] = [curH, curT, kH, kT]; }
    else if(n.o === '-'){ o2 = '-'; a = sub(k, cur); [aH, aT, bH, bT] = [kH, kT, curH, curT]; }
    else if(n.o === '*'){ o2 = '/'; a = div(cur, k); [aH, aT, bH, bT] = [curH, curT, kH, kT]; }
    else if(L){ o2 = '*'; a = mul(cur, k); [aH, aT, bH, bT] = [curH, curT, kH, kT]; }
    else { o2 = '/'; a = div(k, cur); [aH, aT, bH, bT] = [kH, kT, curH, curT]; }
    const cH = chunk.X ? '<span class="box sm"></span>' : H(chunk);
    lines.push(`${cH} ＝ ${aH}<span class="op">${OPH[o2]}</span>${bH} ＝ ${autoH(a)}`);
    tl.push(`${Tx(chunk)}=${aT}${o2}${bT}=${autoT(a)}`);
    cur = a; curH = autoH(a); curT = autoT(a);
  }
  return { lines, tl, ans: cur };
}
/* 順算の途中式（内側から） */
function fwdSteps(T){
  const lines = [], tl = [];
  (function walk(n){
    if(!n.o) return;
    walk(n.l); walk(n.r);
    const lH = n.l.o ? autoH(evalT(n.l)) : numH(n.l.v, n.l.s);
    const lT = n.l.o ? autoT(evalT(n.l)) : numT(n.l.v, n.l.s);
    const rH = n.r.o ? autoH(evalT(n.r)) : numH(n.r.v, n.r.s);
    const rT = n.r.o ? autoT(evalT(n.r)) : numT(n.r.v, n.r.s);
    const v = evalT(n);
    lines.push(`${lH}<span class="op">${OPH[n.o]}</span>${rH} ＝ ${autoH(v)}`);
    tl.push(`${lT}${n.o}${rT}=${autoT(v)}`);
  })(T);
  return { lines, tl };
}

/* ── 分配法則のくふう ── */
const K = (v, s) => ({ k: 1, v, s: s || autoStyle(v) });
const N2 = (o, l, r) => ({ o, l, r });
function d1(v){ return decDigits(v); }
function buildDist(type, rnd){
  for(let tries = 0; tries < 2000; tries++){
    if(type === 1){   // a×p＋a×q＋a×r ＝ a×(p＋q＋r)
      const a = rnd() < 0.6 ? R(ri(rnd, 12, 99)) : R(ri(rnd, 11, 99), 10);
      if(a.d === 1n && a.n % 10n === 0n) continue;
      const S = rnd() < 0.5 ? R(ri(rnd, 3, 12)) : R(ri(rnd, 30, 120), 10);
      const p = R(ri(rnd, 3, 30), 10), q = R(ri(rnd, 101, 399), 100);
      const r = sub(sub(S, p), q);
      if(!pos(r) || d1(r) < 0 || d1(r) > 2 || num(r) < 0.3 || eq(r, p) || eq(r, q) || p.d === 1n || q.d === 1n) continue;
      const T = N2('+', N2('+', N2('*', K(a), K(p, 'dec')), N2('*', K(a), K(q, 'dec'))), N2('*', K(a), K(r)));
      const ans = mul(a, S);
      if(d1(ans) < 0 || d1(ans) > 3) continue;
      const lines = [`${numH(a, autoStyle(a))}×(${numH(p, 'dec')}＋${numH(q, 'dec')}＋${autoH(r)}) ＝ ${autoH(a)}×${autoH(S)} ＝ ${autoH(ans)}`];
      return { T, ans, lines, tl: [`${autoT(a)}*${autoT(S)}=${autoT(ans)}`] };
    }
    if(type === 2){   // x×c−y×c＋d×e（x−y＝d）＝ d×(c＋e)
      const d = R(ri(rnd, 21, 99), 10); if(d.d === 1n) continue;
      const Tt = R(ri(rnd, 5, 12));
      const c = R(ri(rnd, 11, 99), 10); if(c.d === 1n) continue;
      const e = sub(Tt, c); if(!pos(e) || e.d === 1n) continue;
      const y = R(ri(rnd, 101, 299), 10); if(y.d === 1n) continue;
      const x = add(y, d);
      const T = N2('+', N2('-', N2('*', K(x, 'dec'), K(c, 'dec')), N2('*', K(y, 'dec'), K(c, 'dec'))), N2('*', K(d, 'dec'), K(e, 'dec')));
      const ans = mul(d, Tt);
      const lines = [
        `(${numH(x, 'dec')}−${numH(y, 'dec')})×${numH(c, 'dec')} ＝ ${numH(d, 'dec')}×${numH(c, 'dec')} なので`,
        `${numH(d, 'dec')}×(${numH(c, 'dec')}＋${numH(e, 'dec')}) ＝ ${numH(d, 'dec')}×${autoH(Tt)} ＝ ${autoH(ans)}`];
      return { T, ans, lines, tl: [`${autoT(x)}-${autoT(y)}=${autoT(d)}`, `${autoT(d)}*${autoT(Tt)}=${autoT(ans)}`] };
    }
    if(type === 3){   // a×p＋(2a)×q−a×r ＝ a×(p＋2q−r)＝100a
      const a = ri(rnd, 11, 39); if(a % 10 === 0) continue;
      const q = ri(rnd, 21, 49), r = ri(rnd, 21, 69), p = 100 - 2 * q + r;
      if(p < 11 || p > 89 || p === r) continue;
      const T = N2('-', N2('+', N2('*', K(R(a)), K(R(p))), N2('*', K(R(2 * a)), K(R(q)))), N2('*', K(R(a)), K(R(r))));
      const ans = R(100 * a);
      const lines = [`${2 * a}×${q} ＝ ${a}×${2 * q} なので`, `${a}×(${p}＋${2 * q}−${r}) ＝ ${a}×100 ＝ ${100 * a}`];
      return { T, ans, lines, tl: [`${2 * a}*${q}=${a}*${2 * q}`, `${a}*100=${100 * a}`] };
    }
    if(type === 4){   // P×m＋Q×2m−R×3m ＝ m×(P＋2Q−3R)
      const m = pick(rnd, [25, 25, 15, 12, 35]);
      const S = ri(rnd, 6, 20), Q = ri(rnd, 11, 29), Rr = ri(rnd, 11, 29), P = S - 2 * Q + 3 * Rr;
      if(P < 11 || P > 49 || P === Q || Q === Rr || P === Rr) continue;
      const T = N2('-', N2('+', N2('*', K(R(P)), K(R(m))), N2('*', K(R(Q)), K(R(2 * m)))), N2('*', K(R(Rr)), K(R(3 * m))));
      const ans = R(m * S);
      const lines = [`${Q}×${2 * m} ＝ ${2 * Q}×${m}、${Rr}×${3 * m} ＝ ${3 * Rr}×${m} なので`, `(${P}＋${2 * Q}−${3 * Rr})×${m} ＝ ${S}×${m} ＝ ${m * S}`];
      return { T, ans, lines, tl: [`${Q}*${2 * m}=${2 * Q}*${m}`, `${Rr}*${3 * m}=${3 * Rr}*${m}`, `${S}*${m}=${m * S}`] };
    }
  }
  return null;
}

/* ── 1問つくる ──
   返り値 { t, kind, lv, s, q, qt, ans, aH, aT, steps, stepsT, hint }
     q / qt   問題（画面用HTML／検算用の文字列。逆算は「式=右辺」、順算は「式=□」）
     ans      答え（分数）、aH 答えの表示、aT 検算用の答えの文字列
     steps    解答の途中式（HTMLの行）、hint 最初のまとまり（逆算2段以上） */
function make(t, lv, seed, g){
  GEN = g || 1;
  const def = TPL[t];
  if(!def) throw new Error('ひな形がない: ' + t);
  for(let bump = 0; bump < 20; bump++){
    const rnd = mulberry32((seed + bump * 0x9E3779B1) | 0);
    const p = make1(t, def, lv, rnd);
    if(p){ p.t = t; p.kind = def.kind; p.lv = lv; p.s = seed; p.g = GEN; return p; }
  }
  throw new Error('問題を作れなかった: ' + t + ' ' + lv + ' ' + seed);
}
function make1(t, def, lv, rnd){
  if(def.kind === 'conv'){
    // 0.5・0.25 のようなすぐ分かるものは出さない（1.55＝1 11/20、0.375＝3/8 のような形）
    const d = pick(rnd, [8, 8, 20, 20, 25, 40]);
    let n; do { n = ri(rnd, 1, d - 1); } while(gcd(BigInt(n), BigInt(d)) !== 1n || (d === 20 && n % 5 === 0));
    const v = R(ri(rnd, 0, 3) * d + n, d);
    if(def.conv === 'd2f'){
      const fs = v.n > v.d ? 'mixed' : 'frac';
      return { q: `${numH(v, 'dec')} を分数で表しなさい。`, qt: `${numT(v, 'dec')}`, ans: v,
        aH: numH(v, fs), aT: numT(v, fs),
        steps: [`${numH(v, 'dec')} ＝ ${frH(v.n * (10n ** BigInt(decDigits(v))) / v.d, 10n ** BigInt(decDigits(v)))} ＝ ${numH(v, fs)}`], stepsT: [], hint: '' };
    }
    const fs = v.n > v.d ? 'mixed' : 'frac';
    return { q: `${numH(v, fs)} を小数で表しなさい。`, qt: `${numT(v, fs)}`, ans: v,
      aH: numH(v, 'dec'), aT: numT(v, 'dec'),
      steps: [`${numH(R(v.n % v.d), 'int')}÷${v.d} ＝ ${decStr(R(v.n % v.d, v.d))}`], stepsT: [], hint: '' };
  }
  if(def.dist){
    const b = buildDist(def.dist, rnd);
    if(!b) return null;
    return { q: `${H(b.T)} ＝ <span class="box"></span>`, qt: `${Tx(b.T)}=□`, ans: b.ans,
      aH: ansH(b.ans), aT: autoT(b.ans), steps: b.lines, stepsT: b.tl, hint: '' };
  }
  if(def.kind === 'fwd'){
    const L = 'frac';
    const b = buildInv(def.s, L, rnd, 3);
    if(!b) return null;
    // □を数にもどす
    if(!niceConst(b.X.v, L)) return null;
    delete b.X.X; b.X.k = 1; b.X.s = styleFor(b.X.v, rnd);
    const ans = evalT(b.T);
    if(!eq(ans, b.rhs)) throw new Error('順算の値がずれた');
    const st = fwdSteps(b.T);
    return { q: `${H(b.T)} ＝ <span class="box"></span>`, qt: `${Tx(b.T)}=□`, ans,
      aH: ansH(ans), aT: autoT(ans), steps: st.lines, stepsT: st.tl, hint: '' };
  }
  // 逆算
  const b = buildInv(def.s, lv, rnd, def.kind === 'inv1' ? 1 : 2);
  if(!b) return null;
  const st = invSteps(b.T, b.rhs, b.rhsS);
  if(!eq(st.ans, b.X.v)) throw new Error('逆算の答えがずれた');
  const path = pathOf(b.T);
  let hint = '';
  if(path.length >= 2){
    const top = path[path.length - 1];
    const chunk = top.side === 'L' ? top.n.l : top.n.r;
    hint = `まず ${H(chunk)} ＝ <span class="hbox"></span> を出そう`;
  }
  return { q: `${H(b.T)} ＝ ${numH(b.rhs, b.rhsS)}`, qt: `${Tx(b.T)}=${numT(b.rhs, b.rhsS)}`, ans: b.X.v, rhsH: numH(b.rhs, b.rhsS),
    aH: ansH(b.X.v), aT: autoT(b.X.v), steps: st.lines, stepsT: st.tl, hint };
}

/* 決まった数で式を組む（検算で、模試の問題を正しく解けるか見るため）
   vals は k の値を左から順に [値, 刷り方]、rhs は右辺 */
function fixed(tpl, vals, rhs, rhsS){
  const T = parseT(tpl);
  const ks = leaves(T).filter(l => l.k);
  ks.forEach((l, i) => { l.v = vals[i][0]; l.s = vals[i][1]; });
  if(!hasX(T)) return { T, q: Tx(T) + '=□', ans: evalT(T) };
  const st = invSteps(T, rhs, rhsS);
  return { T, q: Tx(T) + '=' + numT(rhs, rhsS), ans: st.ans, tl: st.tl };
}

const API = { GEN_NOW: 2, R, add, sub, mul, div, eq, decStr, decDigits, mulberry32, KINDS, TPL, make, fixed, numH, autoH };
if(typeof module !== 'undefined' && module.exports) module.exports = API;
else root.KG = API;
})(typeof window !== 'undefined' ? window : this);
