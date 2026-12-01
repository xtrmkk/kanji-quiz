/* ── 算数スタンダード（速さ）の検算 ──
   node tools/std_check.js [たねの数]

   std_gen.js が作った問題を、問題に書いてある数（g）だけから別のやり方で解き直して、答えを確かめる。
   ・速さは「問題の条件」から出し直す（std_gen.js の式は使わない）
   ・時刻は、1秒きざみで位置を調べて「はじめて重なる・追いこす」秒を探す（分数で正確に）
   ・問題の条件そのもの（○分後に追いこした 等）も、出し直した速さで本当に起きるか確かめる
   ・原本の数では、解答冊子の答え（下の BOOK）と一致すること
   どれか1つでも合わなければ、終了コード1で止まる。
*/
'use strict';
const G = require('./std_gen.js');

/* 分数（BigInt） */
const g_ = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while(b){ [a, b] = [b, a % b]; } return a; };
function F(n, d){ n = BigInt(n); d = d === undefined ? 1n : BigInt(d); if(d < 0n){ n = -n; d = -d; } const g = g_(n, d) || 1n; return { n: n / g, d: d / g }; }
const fa = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fs = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fm = (a, b) => F(a.n * b.n, a.d * b.d);
const fd = (a, b) => F(a.n * b.d, a.d * b.n);
const feq = (a, b) => a.n === b.n && a.d === b.d;
const fint = a => a.d === 1n;
const fnum = a => Number(a.n) / Number(a.d);
const N = x => F(x);
// 整数の比に
function iratio(arr){
  let L = 1n; for(const x of arr) L = L / g_(L, x.d) * x.d;
  const ints = arr.map(x => x.n * (L / x.d));
  let g = 0n; for(const x of ints) g = g_(g, x);
  return ints.map(x => Number(x / g));
}
// t（秒）を1秒ずつふやして、cond(t秒) が最初に成り立つ秒（from は含まない）
function scan(cond, from, to){ for(let t = from + 1; t <= to; t++) if(cond(t)) return t; return null; }
const MIN = s => F(s, 60);   // 秒 → 分
function must(ok, msg){ if(!ok) throw new Error(msg); }

/* ── ひな形ごとの解き直し（返すのは std_gen の subs[].v と同じ並び） ── */
const SOLVE = {
  // 直線上：出発時刻と速さから位置
  tr1({ p, q, r, s }){
    const A = N(1), B = fd(N(p + q), N(q)), C = fd(N(p + r + s), N(s));
    const pos = (v, st, tm) => fnum(tm) < st ? N(0) : fm(v, fs(tm, N(st)));
    must(feq(pos(A, 0, N(p + q)), pos(B, p, N(p + q))), 'BがAを追いこす時刻が合わない');
    must(feq(pos(A, 0, N(p + r + s)), pos(C, p + r, N(p + r + s))), 'CがAを追いこす時刻が合わない');
    const st = (p + r) * 60;
    const t = scan(x => feq(pos(C, p + r, MIN(x)), pos(B, p, MIN(x))), st, st + 200 * 60);
    must(t !== null, 'CがBを追いこさない');
    return [iratio([A, B, C]), fnum(fs(MIN(t), N(p + r)))];
  },
  tr2({ p, q, r, u }){
    const A = N(1), B = fd(N(p + q), N(q)), C = fm(B, fd(N(r + u), N(u)));
    const pos = (v, st, tm) => fnum(tm) < st ? N(0) : fm(v, fs(tm, N(st)));
    must(feq(pos(A, 0, N(p + q)), pos(B, p, N(p + q))), 'BがAを追いこす時刻が合わない');
    must(feq(pos(B, p, N(p + r + u)), pos(C, p + r, N(p + r + u))), 'CがBを追いこす時刻が合わない');
    const st = (p + r) * 60;
    const t = scan(x => feq(pos(C, p + r, MIN(x)), pos(A, 0, MIN(x))), st, st + 200 * 60);
    must(t !== null, 'CがAを追いこさない');
    return [fnum(MIN(t))];
  },
  // 電車：速さ1、j番目の電車は時刻 j×I に 0 を通る（位置 = t − jI）
  tr3({ I, m, fk, fn }){
    const v = fs(fd(N(I), N(m)), N(1));                 // 自動車（反対向き）
    // 自動車は時刻0に位置0（電車0と出会う）。次に出会う電車1との時刻
    const t1 = scan(x => feq(fs(MIN(x), N(I)), fm(v, F(-x, 60))), 0, 200 * 60);
    must(t1 !== null && feq(MIN(t1), N(m)), 'すれちがう間かくが合わない');
    const f = F(fk, fn);
    const t2 = scan(x => feq(fs(MIN(x), N(I)), fm(f, MIN(x))), 0, 300 * 60);
    must(t2 !== null, 'オートバイが追いこされない');
    return [iratio([N(1), v]), fnum(MIN(t2))];
  },
  tr4({ I, m, k }){
    const v = fs(fd(N(I), N(m)), N(1));
    const t0 = scan(x => feq(fs(MIN(x), N(I)), fm(v, F(-x, 60))), 0, 200 * 60);
    must(t0 !== null && feq(MIN(t0), N(m)), 'すれちがう間かくが合わない');
    const t1 = scan(x => feq(fs(MIN(x), N(I)), fm(v, MIN(x))), 0, 300 * 60);
    must(t1 !== null, '車が追いこされない');
    const w = fs(N(1), fd(N(I), N(k)));
    const tk = scan(x => feq(fs(MIN(x), N(I)), fm(w, MIN(x))), 0, 300 * 60);
    must(tk !== null && feq(MIN(tk), N(k)), '自転車の追いこされる間かくが合わない');
    return [fnum(MIN(t1)), fnum(fd(v, w))];
  },
  // 電車の速さ1・間かく J（分）・人の速さ P を、2つの条件から出し直す
  tr5({ x, y }){
    // J = x(1−P) = y(1+P)
    const P = fd(N(x - y), N(x + y)), J = fm(N(x), fs(N(1), P));
    must(feq(J, fm(N(y), fa(N(1), P))), '間かくが2つの条件で合わない');
    const tx = scan(s => feq(fs(MIN(s), J), fm(P, MIN(s))), 0, 300 * 60);
    const ty = scan(s => feq(fs(MIN(s), J), fm(P, F(-s, 60))), 0, 300 * 60);
    must(tx !== null && feq(MIN(tx), N(x)) && ty !== null && feq(MIN(ty), N(y)), '追いこし・すれちがいの間かくが合わない');
    return [fnum(J)];
  },
  tr6({ x, y, V }){
    const P = fd(N(x - y), N(x + y));                   // 電車を1としたときの人の速さ
    return [fnum(fd(N(V), P))];
  },
  // 池：速さは「1分に何周」。重なるのは差（同じ向き）か和（反対向き）が整数になるとき
  sh1({ n, m }){
    // (a+b)m = 1、はじめて追いこす時刻に a·t = n
    // a/(a−b) = n → b = a(n−1)/n → a(2n−1)/n · m = 1
    const a = fd(N(n), N((2 * n - 1) * m)), b = fd(fm(a, N(n - 1)), N(n));
    const tm = scan(s => fint(fm(fa(a, b), MIN(s))), 0, 200 * 60);
    must(tm !== null && feq(MIN(tm), N(m)), 'すれちがう時刻が合わない');
    const to = scan(s => fint(fm(fs(a, b), MIN(s))), 0, 600 * 60);
    must(to !== null && feq(fm(a, MIN(to)), N(n)), 'Aが○周で追いこすのが合わない');
    const lap = scan(s => feq(fm(a, MIN(s)), N(1)), 0, 200 * 60);
    return [fnum(MIN(lap))];
  },
  sh5({ k, fn, fd: fdn, d }){
    const f = F(fn, fdn);
    // AとCが出会う時刻 t1 = 1/((k+1)c)、b = f/t1、(b+c)(t1+d) = 1
    // → c·d = 1/(f(k+1)+1) − 1/(k+1)
    const cd = fs(fd(N(1), fa(fm(f, N(k + 1)), N(1))), F(1, k + 1));
    const c = fd(cd, N(d)), a = fm(N(k), c), t1 = fd(N(1), fa(a, c)), b = fd(f, t1);
    must(fnum(c) > 0 && fnum(b) > 0 && fnum(b) < fnum(a), '速さの順がおかしい');
    must(feq(fm(fa(b, c), fa(t1, N(d))), N(1)), 'BとCが出会う時刻が合わない');
    must(fnum(fm(fa(b, c), t1)) < 1, 'BとCが先に出会っている');
    const lap = scan(s => feq(fm(a, MIN(s)), N(1)), 0, 300 * 60);
    const over = scan(s => fint(fm(fs(a, b), MIN(s))), 0, 300 * 60);
    must(lap !== null && over !== null, '秒が整数にならない');
    return [iratio([a, b, c]), fnum(MIN(lap)), fnum(MIN(over))];
  },
  sh2({ m, M }){
    const a = fd(fa(F(1, m), F(1, M)), N(2)), b = fd(fs(F(1, m), F(1, M)), N(2));
    const lap = scan(s => feq(fm(a, MIN(s)), N(1)), 0, 300 * 60);
    const both = scan(s => fint(fm(a, MIN(s))) && fint(fm(b, MIN(s))), 0, 600 * 60);
    must(lap !== null && both !== null, '秒が整数にならない');
    return [iratio([a, b]), fnum(MIN(lap)), [fnum(MIN(both)), fnum(fm(a, MIN(both)))]];
  },
  // 1周の秒数から（1秒に何周）
  sh3({ a, b, c }){
    const A = F(1, a), B = F(1, b), C = F(1, c);
    const tAC = scan(s => fint(fm(fa(A, C), N(s))), 0, 7200);
    const LAB = scan(s => fint(fm(A, N(s))) && fint(fm(B, N(s))), 0, 7200);
    const LBC = scan(s => fint(fm(B, N(s))) && fint(fm(C, N(s))), 0, 10800);
    must(tAC !== null && LAB !== null && LBC !== null, '見つからない');
    // LBC 秒より前に A と C が出会う回数（出発のときは数えない）。1秒ずつ数える
    let cnt = 0; for(let s = 1; s < LBC; s++) if(fint(fm(fa(A, C), N(s)))) cnt++;
    const X = fm(fa(A, C), N(LBC));
    must(!fint(X), 'ちょうど出発点で出会う（数え方があいまい）');
    must(cnt === Math.ceil(fnum(X)) - 1, '回数の数え方が合わない');
    return [tAC, [LAB / a, LAB / b], cnt];
  },
  sh4({ a, P, U }){
    const A = F(1, a), B = fs(A, F(1, P)), C = fs(B, F(1, U));
    must(fnum(C) > 0, 'Cの速さが0以下');
    const tAB = scan(s => fint(fm(fs(A, B), N(s))), 0, 3600);
    const tBC = scan(s => fint(fm(fs(B, C), N(s))), 0, 3600);
    must(tAB === P && tBC === U, 'はじめて重なる時刻が合わない');
    const lapB = scan(s => feq(fm(B, N(s)), N(1)), 0, 3600);
    const tAC = scan(s => fint(fm(fs(A, C), N(s))), 0, 3600);
    const all = scan(s => fint(fm(fs(A, B), N(s))) && fint(fm(fs(B, C), N(s))), 0, 7200);
    must(lapB !== null && tAC !== null && all !== null, '見つからない');
    return [lapB, tAC, all];
  },
};

// 解答冊子の答え（原本の数のとき）。時間は分（sh3 の(1)・sh4 は秒）
const BOOK = {
  tr1: [[4, 6, 7], 30], tr3: [[4, 3], 21], tr5: [7.5], tr2: [8], tr4: [24, 1.5], tr6: [120],
  sh1: [10.5], sh5: [[10, 6, 5], 16.5, 41.25], sh2: [[5, 3], 9.6, [48, 5]], sh3: [216, [5, 4], 12], sh4: [15, 18, 90],
};

function same(a, b){
  if(Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  return Math.abs(a - b) < 1e-9;
}
function checkOne(t, seed){
  const p = G.make(t, seed);
  const mine = SOLVE[t](p.g);
  const theirs = p.subs.map(s => s.v);
  must(same(mine, theirs), `答えが合わない ${JSON.stringify(theirs)} ／ 検算 ${JSON.stringify(mine)}`);
  const all = p.lead + p.subs.map(s => s.q + s.a).join('') + p.steps.join('');
  must(!/undefined|NaN|Infinity|null/.test(all), '文に undefined などがある');
  // 「何分後」と聞いて答えが何分何秒、またはその逆になっていないか
  p.subs.forEach(s => {
    if(typeof s.v !== 'number') return;
    if(/何分/.test(s.q) && !/何分何秒/.test(s.q) && !/何秒/.test(s.q)) must(Number.isInteger(s.v), '何分と聞いて答えが整数の分でない');
    if(/何分何秒/.test(s.q) && t !== 'sh3') must(!Number.isInteger(s.v), '何分何秒と聞いて答えが整数の分');
  });
  return p;
}

const n = +(process.argv[2] || 200);
let bad = 0, cnt = 0;
for(const t of G.ORDER){
  must(SOLVE[t] && BOOK[t], 'ひな形の検算がない: ' + t);
  try {
    const p = checkOne(t, 0);
    must(same(SOLVE[t](p.g), BOOK[t]), `原本の数で解答冊子と合わない ${JSON.stringify(SOLVE[t](p.g))}`);
    must(same(p.subs.map(s => s.v), BOOK[t]), '原本の数で std_gen の答えが冊子と合わない');
  } catch(e){ console.log(`✗ ${t} 原本: ${e.message}`); bad++; }
  const seen = new Set();
  for(let s = 1; s <= n; s++){
    try { const p = checkOne(t, (s * 2654435761) >>> 0); seen.add(JSON.stringify(p.g)); cnt++; }
    catch(e){ console.log(`✗ ${t} たね${s}: ${e.message}`); bad++; if(bad > 20) process.exit(1); }
  }
  console.log(`${t}　${G.TPL[t].name}：${n}問 OK（ちがう数 ${seen.size}通り）`);
}
if(bad){ console.log(`検算で ${bad} 件まちがい`); process.exit(1); }
console.log(`検算OK：原本${G.ORDER.length}問が解答冊子と一致・数値替え${cnt}問`);
