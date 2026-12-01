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
const gn = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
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

/* ── 往復・速さと比・時計・通過・流水・動く歩道 ── */
// 往復する人の位置（小数で。検算用に別に書く）
const zz = (v, L, t) => { const d = v * t, k = Math.floor(d / L + 1e-12), r = d - k * L; return k % 2 === 0 ? r : L - r; };
// f(t) = 0 になる時刻を、細かく調べてから二分法で（はじめの n 個）
function roots(f, t0, t1, dt, n){
  const out = []; let a = t0, fa = f(a);
  for(let b = t0 + dt; b <= t1 + 1e-12 && out.length < n; b += dt){
    const fb = f(b);
    if(Math.abs(fb) < 1e-12){ out.push(b); a = b + dt / 2; fa = f(a); b = a; continue; }
    if(fa * fb < 0){ let lo = a, hi = b; for(let i = 0; i < 60; i++){ const m = (lo + hi) / 2; if(f(lo) * f(m) <= 0) hi = m; else lo = m; } out.push((lo + hi) / 2); }
    a = b; fa = fb;
  }
  return out;
}
const near = (a, b, e) => Math.abs(a - b) < (e || 1e-6);
// 分数のまま、ある数 x（分数）が整数か
const ang = (x, M) => ((x % M) + M) % M;

Object.assign(SOLVE, {
  // 道のり D を1kmずつためし、2人を動かして「2回目に出会う地点」が合うものを探す
  ou1({ x, y, h }){
    const hits = [];
    for(let D = x + 1; D <= 400; D++){
      const vf = D - x, vs = x;                       // 1回目に出会うまでの時間を1とした速さ
      const f = t => zz(vf, D, t) - (D - zz(vs, D, t));
      const opp = tm => { const e = 1e-7; return Math.sign(zz(vf, D, tm + e) - zz(vf, D, tm - e)) !== Math.sign((D - zz(vs, D, tm + e)) - (D - zz(vs, D, tm - e))); };
      const ms = roots(f, 0, 3.2, 0.001, 2);
      if(ms.length < 2 || !near(ms[0], 1, 1e-6) || !opp(ms[1])) continue;
      if(near(zz(vf, D, ms[1]), y, 1e-6)) hits.push({ D, t2: ms[1] });
    }
    must(hits.length === 1, '道のりが1つに決まらない: ' + hits.length);
    const { D, t2 } = hits[0], unit = h / (t2 - 1) / 60;   // 1回目までの時間（時間）
    return [[(D - x) / unit, x / unit], D];
  },
  ou3({ a, b, cd }){
    const hits = [];
    for(let D = 2; D <= 400; D++){
      const f = t => zz(a, D, t) - (D - zz(b, D, t));
      const opp = tm => { const e = 1e-7; return Math.sign(zz(a, D, tm + e) - zz(a, D, tm - e)) !== Math.sign((D - zz(b, D, tm + e)) - (D - zz(b, D, tm - e))); };
      const ms = roots(f, 0, 3 * D / (a + b) + 0.01, D / (a + b) / 2000, 2);
      if(ms.length < 2 || !opp(ms[1])) continue;
      if(near(Math.abs(zz(a, D, ms[0]) - zz(a, D, ms[1])), cd, 1e-6)) hits.push(D);
    }
    must(hits.length === 1, '道のりが1つに決まらない: ' + hits.join(','));
    return [hits[0]];
  },
  // 1秒きざみ（分数で正確に）。①②＝それぞれがBに着く秒、追いこし＝同じ向きで位置が同じになる最初の秒
  ou2({ t, h, L }){
    const P = (v, s) => { const d = fm(N(v), s), k = d.n / (d.d * BigInt(L)); const r = fs(d, N(Number(k) * L)); return k % 2n === 0n ? r : fs(N(L), r); };
    const one = scan(s => feq(P(t, N(s)), N(L)), 0, 3600), two = scan(s => feq(P(h, N(s)), N(L)), 0, 3600);
    const dir = (v, s) => fnum(fs(P(v, N(s)), P(v, F(2 * s - 1, 2)))) > 0 ? 1 : -1;
    const ov = scan(s => feq(P(t, N(s)), P(h, N(s))) && dir(t, s) === dir(h, s), 0, 3600);
    // グラフに書いた数（太郎君がAにもどる秒・その次に出会う秒）からも①②が決まるか
    const T = scan(s => feq(P(t, N(s)), N(0)), 0, 3600), M = scan(s => feq(P(t, N(s)), P(h, N(s))), T, 3600);
    must(one * 2 === T, '①がグラフと合わない');
    must(two === T * M / (2 * (2 * T - M)), '②がグラフの数から決まらない');
    return [[one, two], ov];
  },
  // 道のりを0.1kmずつためす
  hr1({ u, w, W, E }){
    const T1 = F(60 * (W * w + E * u), u * w), T2 = F(60 * (E * w + W * u), u * w);   // 問題に書く時間（分）
    const hits = [];
    for(let a = 1; a <= 400; a++) for(let b = 1; b < a; b++)
      if(feq(F(60 * (a * w + b * u), u * w), T1) && feq(F(60 * (b * w + a * u), u * w), T2)) hits.push([a, b]);
    must(hits.length === 1, '道のりが1つに決まらない');
    return [(hits[0][0] - hits[0][1]) / 10, hits[0][0] / 10];
  },
  hr3({ u, w, x, y }){
    const T1 = F(60 * (x * w + y * u), u * w), T2 = F(60 * (y * w + x * u), u * w);
    const hits = [];
    for(let a = 1; a <= 400; a++) for(let b = 1; b <= 400; b++)
      if(feq(F(60 * (a * w + b * u), u * w), T1) && feq(F(60 * (b * w + a * u), u * w), T2)) hits.push([a, b]);
    must(hits.length === 1, '道のりが1つに決まらない');
    return [fnum(F(60 * hits[0][0], u))];
  },
  // 兄の1分の歩数を1歩ずつためす → 歩幅を1cmずつためす
  hr2({ m, n, k, dpm, ds }){
    const bs = [];
    for(let b = 1; b <= 500; b++){
      const t1 = F(m, b), vy = fd(N(n), t1);              // 弟の速さ（兄の歩数で1分に）
      const ty = fd(N(m), vy), tb = F(n, b);
      if(feq(fs(ty, tb), N(k))) bs.push(b);
    }
    must(bs.length === 1, '兄の歩数が決まらない');
    const b = bs[0], y = b - dpm, ss = [];
    for(let sY = 1; sY <= 200; sY++) if(b * (sY + ds) * n === y * sY * m) ss.push(sY);
    must(ss.length === 1, '歩幅が決まらない');
    return [(m + n) / b, y, (m + n) * (ss[0] + ds) / 100];
  },
  hr4({ m, n, ds, p, q }){
    const hits = [];
    for(let sA = 1; sA <= 200; sA++) for(const sH of [sA + ds, sA - ds]) if(sH > 0 && p * sH * n === q * sA * m) hits.push(sH);
    must(hits.length === 1, '歩幅が決まらない');
    return [(m + n) * hits[0] / 100];
  },
  // 時計：0時からの時刻を細かい単位で全部ためす
  ck1({ h, m, rot }){
    const Hr = ang(30 * h + m / 2 + rot, 360), Mr = ang(6 * m + rot, 360);
    const hits = new Set();
    for(let r = 0; r < 360; r += 30) for(let T = 0; T < 720; T++){
      const H2 = ang(T / 2 + r, 360), M2 = ang(6 * T + r, 360);
      if(near(H2, Hr, 1e-9) && near(M2, Mr, 1e-9) && (T % 60) % 5 === 0) hits.add(T);
    }
    must(hits.size === 1, '図から時刻が1つに決まらない: ' + [...hits].join(','));
    const T0 = [...hits][0];
    // 1/11分きざみ：角度×22 で、長針 12K・短針 K（K は 1/11分の数）
    let K = 11 * T0, c = 0;
    while(c < 2){ K++; const d = ang(11 * K, 7920); if(d === 1980 || d === 5940) c++; }
    return [T0, K / 11];
  },
  ck2(g){ return SOLVE.ck3(g); },
  ck3({ h, R }){
    const U = 1430, C = 360 * 2 * U, hits = [];
    for(let K = 1; K < 60 * U; K++){
      const H = 60 * h * U + K, M = 12 * K, RR = R * 2 * U;          // 角度×2860
      const dHM = Math.min(ang(H - M, C), C - ang(H - M, C)), dHR = Math.min(ang(H - RR, C), C - ang(H - RR, C));
      if(dHM === dHR && dHM > 0 && dHM < 90 * 2 * U && ang(2 * H - M - RR, C) === 0) hits.push(K);
    }
    must(hits.length === 1, '時刻が1つに決まらない: ' + hits.length);
    return [60 * h + hits[0] / U];
  },
  ck4({ h, D }){
    const U = 1430, C = 360 * 2 * U, hits = [];
    const dd = (p, q) => Math.min(ang(p - q, C), C - ang(p - q, C));
    for(let K = 1; K < 60 * U; K++){
      const H = 60 * h * U + K, M = 12 * K, DD = D * 2 * U;
      if(ang(H + M - 2 * DD, C) === 0 && dd(H, DD) < 90 * 2 * U && dd(M, DD) < 90 * 2 * U && dd(H, M) > 0) hits.push(K);
    }
    must(hits.length === 1, '時刻が1つに決まらない: ' + hits.length);
    return [60 * h + hits[0] / U];
  },
  tu1({ a, LA, b, t1 }){
    const LB = scan(x => LA + x === (a + b) * t1, 0, 3000);
    const t2 = scan(s => (a - b) * s >= LA + LB, 0, 3000);
    must(LB !== null && (a - b) * t2 === LA + LB, '追いこしの秒が整数でない');
    return [LB, t2];
  },
  tu2({ v1, L1, L2, K }){
    const v = scan(x => (L1 + K) * x === (L2 - K) * v1, 0, 400);   // 同じ時間に進む道のり
    must(v !== null, '速さが見つからない');
    return [v];
  },
  tu3({ L, t1, n, t2 }){
    const hits = [];
    for(let v = 1; v <= 500; v++){
      const ms = F(v * 5, 18), K = fs(fm(ms, F(t1, 10)), N(L));
      if(fnum(K) > 0 && feq(fd(fs(fm(N(n), K), N(L)), ms), F(t2, 10))) hits.push([v, K]);
    }
    must(hits.length === 1 && fint(hits[0][1]), '速さが1つに決まらない');
    return [hits[0][0], fnum(hits[0][1])];
  },
  tu4({ D1, t1, D2, t2 }){
    const L = scan(x => (D1 + x) * t2 === (D2 + x) * t1, 0, 2000);
    must(L !== null, '長さが見つからない');
    return [L];
  },
  // 流水：1分きざみ（分数で正確に）
  ry1({ pu, pd, qu }){
    const c2 = fs(F(1, pd), F(1, pu));
    const qd = scan(x => feq(fs(F(1, x), F(1, qu)), c2), 0, 2000);
    must(qd !== null, '時間が見つからない');
    return [qd];
  },
  ry2({ s, c, f, D, dn }){
    const Fq = F(f, 10);
    const sp1 = dn ? N(s + c) : N(s - c), sp2 = dn ? fs(N(s), fm(N(c), Fq)) : fa(N(s), fm(N(c), Fq));
    const T1 = fd(N(D * 60), sp1), T2 = fd(N(D * 60), sp2);       // 問題に書く時間
    const hits = [];
    for(let S = 1; S <= 80; S++) for(let C = 1; C < S; C++){
      const a1 = dn ? N(S + C) : N(S - C), a2 = dn ? fs(N(S), fm(N(C), Fq)) : fa(N(S), fm(N(C), Fq));
      if(fnum(a2) > 0 && feq(fd(N(D * 60), a1), T1) && feq(fd(N(D * 60), a2), T2)) hits.push(S);
    }
    must(hits.length === 1, '静水時の速さが1つに決まらない');
    return [hits[0]];
  },
  ry3({ D, T, p, q, Tx }){
    // 速さを p・q の k 倍として、ふだんの往復が T 分になる k
    const k = fd(fa(F(D, p), F(D, q)), F(T, 60));
    const up = fm(N(p), k), dw = fm(N(q), k), c = fd(fs(dw, up), N(2));
    const x = scan(mn => { const X = F(mn, 60); return feq(fa(fa(fd(N(D), up), X), fa(fd(fm(c, X), up), fd(N(D), dw))), F(Tx, 60)); }, 0, 600);
    must(x !== null, '止まっていた時間が見つからない');
    return [x];
  },
  ug1({ a, b, w }){
    const Nn = scan(x => feq(fa(F(x, a), N(w)), F(x, b)), 0, 1000);
    must(Nn !== null, '段数が見つからない');
    return [Nn];
  },
  ug2({ s1, s2, k }, p){
    const K = F(k, 10), t1 = N(s1), t2 = fd(N(s2), K);
    const Nn = scan(x => feq(fd(N(x - s1), t1), fd(N(x - s2), t2)), s2, 1000);   // エスカレーターの速さが同じ
    must(Nn !== null, '段数が見つからない');
    return p.subs.length === 2 ? [fnum(fd(t2, t1)), Nn] : [Nn];
  },
  ug3({ m, n, D }, p){
    const TA = scan(x => x * (m - n) === D * n, 0, 5000);
    must(TA !== null, '時間が見つからない');
    // 歩道を e、歩く速さを w とすると (w+e)：e ＝ m：n
    const W = fd(fm(N(TA), N(m)), N(m - n));
    return p.subs.length === 2 ? [TA, fnum(W)] : [TA];
  },
  // 食塩水：濃さを0.1%ずつ・重さを1gずつためす（分数で正確に）
  ns1({ a1, a2, b, A, B }){
    const c1 = F(a1 * A + b * B, a1 + b), c2 = F(a2 * A + b * B, a2 + b);   // 問題に書く濃さ
    const hits = [];
    for(let x = 1; x <= 600; x++) for(let y = 1; y <= 600; y++){
      if(feq(F(a1 * x + b * y, 10 * (a1 + b)), c1) && feq(F(a2 * x + b * y, 10 * (a2 + b)), c2)) hits.push([x / 10, y / 10]);
    }
    must(hits.length === 1, '濃さが1つに決まらない');
    return [hits[0]];
  },
  ns2({ c0, W, r, n }){
    // 実際に重さで操作する（割合のときは全体を W×100 g とする）
    let w = N(W * 100), sl = fm(w, F(c0, 100));
    for(let i = 0; i < n; i++){ const out = N(r * 100); sl = fm(sl, fd(fs(w, out), w)); }
    return [fnum(fm(fd(sl, w), N(100)))];
  },
  ns3({ c1, w1, c2, w2 }){
    const hits = [];
    for(let x = 1; x < Math.min(w1, w2); x++){
      const A = fd(fa(fm(N(w1 - x), N(c1)), fm(N(x), N(c2))), N(w1)), B = fd(fa(fm(N(w2 - x), N(c2)), fm(N(x), N(c1))), N(w2));
      if(feq(A, B)) hits.push([fnum(A), x]);
    }
    must(hits.length === 1, '入れかえる量が1つに決まらない');
    return hits[0];
  },
  ns4({ p1, q1, p2, q2, d10 }){
    // B を 0% として、A を 0.1% ずつ上げていく
    const d = F(d10, 10);
    const D = scan(x => { const A = F(x, 10); return feq(fs(fd(fm(A, N(p1)), N(p1 + q1)), fd(fm(A, N(p2)), N(p2 + q2))), d); }, 0, 1000);
    must(D !== null, '差が見つからない');
    // B を 5% にしても同じ差になるか
    const A = fa(F(D, 10), N(5)), B = N(5);
    must(feq(fs(fd(fa(fm(A, N(p1)), fm(B, N(q1))), N(p1 + q1)), fd(fa(fm(A, N(p2)), fm(B, N(q2))), N(p2 + q2))), d), 'Bの濃さで差が変わる');
    return [D / 10];
  },
  ns5({ c1, w1, c2, w2, k }){
    const hits = [];
    for(let den = 1; den <= 9; den++) for(let num = 1; num < w1 * den; num++){
      if(g_(BigInt(num), BigInt(den)) !== 1n) continue;
      const x = F(num, den);
      // A→B に x g、混ぜて、B→A に x g
      const sB = fa(fm(N(w2), F(c2, 100)), fm(x, F(c1, 100))), wB = fa(N(w2), x), cB = fd(sB, wB);
      const sA = fa(fm(fs(N(w1), x), F(c1, 100)), fm(x, cB)), cA = fd(sA, N(w1));
      if(feq(cA, fm(cB, N(k)))) hits.push(x);
    }
    must(hits.length === 1, '移した量が1つに決まらない: ' + hits.length);
    return [fnum(hits[0])];
  },
  /* ── 倍数算：全体の量・1あたりの量を1ずつためす ── */
  bs1({ r0, r1, m, p, q }){
    const S0 = r0[0] + r0[1] + r0[2], S1 = r1[0] + r1[1] + r1[2], hits = [];
    for(let T = 1; T <= 6000; T++){
      if(T % S0 || T % S1) continue;
      const a0 = r0.map(x => x * T / S0), a1 = r1.map(x => x * T / S1);
      if(a1[1] - a0[1] !== m) continue;
      for(let x = 1; x < a1[2]; x++) if((a1[1] - x) * q === (a1[2] - x) * p) hits.push([a1[2] - a0[2], a1[0] + 2 * x]);
    }
    must(hits.length === 1, '量が1つに決まらない: ' + hits.length);
    return hits[0];
  },
  bs2({ r0, r1, m, r2 }){
    const S0 = r0[0] + r0[1] + r0[2], S1 = r1[0] + r1[1] + r1[2], hits = [];
    for(let T = 1; T <= 200000; T++){
      if(T % S0 || T % S1) continue;
      const a0 = r0.map(x => x * T / S0), a1 = r1.map(x => x * T / S1);
      if(a0[0] - a1[0] !== m) continue;
      for(let d = 1; d < Math.min(...a1); d++){ const b = a1.map(x => x - d); if(b[0] * r2[1] === b[1] * r2[0] && b[0] * r2[2] === b[2] * r2[0]) hits.push(3 * d); }
    }
    must(hits.length === 1, '募金が1つに決まらない: ' + hits.length);
    return [hits[0]];
  },
  bs3({ n, d, s, t, k, sg }){
    const red = (x, y) => { const g = gn(x, y); return x / g + '/' + y / g; };
    const f1 = red(n + s, d + s), f2 = red(n + t, d + t), f3 = red(n + sg * k, d + sg * 2 * k), hits = [];
    for(let y = 2; y <= 300; y++) for(let x = 1; x < y; x++){
      if(gn(x, y) !== 1 || x + s <= 0 || x + t <= 0) continue;
      if(red(x + s, y + s) === f1 && red(x + t, y + t) === f2) hits.push([x, y]);
    }
    must(hits.length === 1, '分数が1つに決まらない');
    const [x, y] = hits[0], ks = [];
    for(let kk = 1; kk <= 300; kk++){ if(x + sg * kk <= 0 || y + sg * 2 * kk <= 0) continue; if(red(x + sg * kk, y + sg * 2 * kk) === f3) ks.push(kk); }
    must(ks.length === 1, '加えた数が1つに決まらない');
    return [x / y, ks[0]];
  },
  bs4({ r1, r2, g2, p, q, g3, g4 }){
    const g1 = p * g2 / q, hits = [];
    for(let u = 1; u <= 5000; u++){
      const B0 = r1 * u, C0 = r2 * u, A1 = (B0 + g2) * p / q, A0 = A1 - g1;
      if(!Number.isInteger(A1) || A0 <= 0) continue;
      if(A1 - g3 - g4 === C0 - g1 - g2 + g4) hits.push([iratio([N(A0), N(B0)]), B0 + g2 + g3]);
    }
    must(hits.length === 1, '所持金が1つに決まらない');
    return hits[0];
  },
  bs5({ r1, r2, g1, p, q, g3 }){
    const g2 = q * g1 / p, hits = [];
    for(let u = 1; u <= 40000; u++){
      const A0 = r1 * u, C0 = r2 * u, B1 = fm(F(q, p), N(A0 - g1));
      if(!fint(B1) || fnum(B1) <= 0) continue;
      const B0 = fnum(B1) + g2, E = A0 - g1 + g3, y = E - (B0 - g2);
      if(y > 0 && C0 + g1 + g2 - g3 - y === E) hits.push(y);
    }
    must(hits.length === 1, '渡した金額が1つに決まらない');
    return [hits[0]];
  },
  /* ── 相当算：はじめの量を1ずつためして、問題どおりに動かす ── */
  st1({ N: Nn, f1, a, sa, f2, b, sb }){
    const run = x => { const R1 = fs(fm(N(x), F(f1[1] - f1[0], f1[1])), N(sa * a)); return fs(R1, fs(fm(R1, F(f2[0], f2[1])), N(sb * b))); };
    const f3 = fd(run(Nn), N(Nn));
    const hits = []; for(let x = 1; x <= 3000; x++) if(feq(run(x), fm(f3, N(x)))) hits.push(x);
    must(hits.length === 1, 'ページ数が1つに決まらない');
    return [hits[0]];
  },
  st2({ r, g1, g2, A }){
    const run = x => { const X = N(x), B = fm(X, F(r[0], r[1])), a1 = fs(X, fm(X, F(g1[0], g1[1]))), b1 = fa(B, fm(X, F(g1[0], g1[1]))), mv = fm(b1, F(g2[0], g2[1])); return [fa(a1, mv), fs(b1, mv)]; };
    const [a2, b2] = run(A), d = fs(a2, b2), hits = [];
    for(let x = 1; x <= 1000; x++){ const [p, q] = run(x); if(feq(fs(p, q), d)) hits.push(x); }
    must(hits.length === 1, '量が1つに決まらない');
    return [iratio(run(hits[0])), hits[0]];
  },
  st3({ W, p1, L, p2, f }){
    const run = x => fm(fs(fm(N(x), F(100 - p1, 100)), N(L)), F(100 - p2, 100));
    const ee = fs(run(W), fm(N(W), F(f[0], f[1])));
    const hits = []; for(let x = 1; x <= 3000; x++) if(feq(run(x), fa(fm(N(x), F(f[0], f[1])), ee))) hits.push(x);
    must(hits.length === 1, '量が1つに決まらない');
    return [hits[0]];
  },
  st4({ T0, J0, g1, g2, g3 }){
    const run = (t, j) => { let T = N(t), J = N(j), m;
      m = fm(T, F(g1[0], g1[1])); T = fs(T, m); J = fa(J, m);
      m = fm(J, F(g2[0], g2[1])); J = fs(J, m); T = fa(T, m);
      m = fm(T, F(g3[0], g3[1])); T = fs(T, m); J = fa(J, m); return [T, J]; };
    const [tf, jf] = run(T0, J0), sum = T0 + J0, hits = [];
    for(let t = 1; t < sum; t++){ const [a, b] = run(t, sum - t); if(feq(a, tf) && feq(b, jf)) hits.push([t, sum - t]); }
    must(hits.length === 1, 'はじめの金額が1つに決まらない');
    return [hits[0]];
  },
  /* ── マルイチ算 ── */
  mi1({ k1, k2, s1, s2, m1, m2, E }){
    const hits = [];
    for(let a = 1; a <= 30000; a++){ if((k1 * a) % k2) continue; const y = k1 * a / k2; if(m1 * (a - s1) === m2 * (y - s2) + E) hits.push([a, y]); }
    must(hits.length === 1, '所持金が1つに決まらない');
    return [hits[0]];
  },
  mi2({ al, be, cx, ox, cy, oy, ask }){
    const n = scan(x => cx * x + ox === al * (cy * x + oy) + be, 0, 200);
    must(n !== null, '人数が見つからない');
    return [n, ask === 'Y' ? cy * n + oy : cx * n + ox];
  },
  /* ── 正比例・反比例 ── */
  pr1({ a1, b1, b2, c2, tD, tE, R, dir, tE2, R2, R3 }){
    // 歯車を順にまわす（向きはかみ合うたびに反対、同じ軸は同じ）
    const turn = r => { let x = N(r), d = dir; x = fd(fm(x, N(b1)), N(a1)); d = -d; x = fd(fm(x, N(c2)), N(b2)); d = -d; return [x, d]; };
    const [C1, dC] = turn(R), E1 = fd(fm(C1, N(tD)), N(tE));
    const [C2] = turn(R2), D2 = scan(td => feq(fd(fm(C2, N(td)), N(tE2)), N(R3)), 0, 500);
    must(fint(E1) && D2 !== null, '回転数が整数でない');
    return [[-dC, fnum(E1)], D2];
  },
  pr2({ d, y, X }){
    const D = scan(x => x * d === X * y, 0, 100000);
    must(D !== null, 'ドルが見つからない');
    return [D];
  },
  pr3({ a1, b1, a2, c2, t3, t4 }, p){
    // 1秒きざみ：時計Bが s 秒のとき、時計Aは s×a1÷b1
    const out = [];
    if(t3){ const s = scan(x => x * a1 === t3 * 60 * b1, 0, 50000); must(s !== null, 'Bの時刻が秒で出ない'); out.push(s / 60); }
    const sA = fd(N(t4 * 60 * a1), N(b1)), sC = scan(x => feq(fm(N(x), N(a2)), fm(sA, N(c2))), 0, 50000);
    must(sC !== null, 'Cの時刻が秒で出ない');
    out.push(sC / 60);
    return out;
  },
  pr4({ L0, t1, t2, a, b, k }){
    const rA = F(L0 - a, t1 + t2), X = fs(N(L0), fm(rA, N(t1))), rB = fd(fs(X, N(b)), N(t2)), B0 = fa(X, fm(rB, N(t1)));
    const lenA = t => fs(N(L0), fm(rA, t)), lenB = t => fs(B0, fm(rB, t));
    must(feq(lenA(N(t1)), lenB(N(t1))) && feq(lenB(N(t1 + t2)), N(b)), 'ろうそくの条件が合わない');
    const t = scan(x => feq(fm(lenA(N(x)), N(k)), lenB(N(x))), 0, 300);
    must(t !== null, '時間が見つからない');
    return [t];
  },
  /* ── 売買損益：仕入れ値・個数を1ずつためす ── */
  bb1({ P, d, e, s }){
    const c = scan(x => feq(fm(N(x + P), F(100 - d, 100)), N(x + s * e)), 0, 20000);
    must(c !== null, '仕入れ値が見つからない');
    return [c + P];
  },
  bb2({ N: Nn, r, d, D, prof, q }){
    const c = scan(x => Nn * r * x * q === prof * 10000, 0, 20000);
    must(c !== null, '仕入れ値が見つからない');
    const L = F(c * (100 + r), 100), Ld = fm(L, F(100 - d, 100));
    const k = scan(x => feq(fs(fa(fm(N(x), L), fm(N(Nn - x - D), Ld)), N(Nn * c)), N(prof)), 0, Nn);
    must(k !== null, '個数が見つからない');
    return [c, k];
  },
  bb3({ C, f1, f2, d2, d3, X }){
    const F1 = F(f1[0], f1[1]), F2 = F(f2[0], f2[1]), F3 = fs(fs(N(1), F1), F2);
    // 定価での売り上げを1000円ずつためす
    const LT = scan(x => { const L = N(1000 * x); return feq(fa(fm(fm(L, F2), F(d2, 100)), fm(fm(L, F3), F(d3, 100))), N(X)); }, 0, 100000);
    must(LT !== null, '売り上げが見つからない');
    return [1000 * LT - X - C];
  },
  bb4({ T, rA, rB, d, e }){
    const a = scan(x => feq(fm(F(100 - d, 100), fs(fm(N(T - x), F(100 + rB, 100)), fm(N(x), F(100 + rA, 100)))), N(e)), 0, T - 1);
    must(a !== null, '仕入れ値が見つからない');
    return [a];
  },
  /* ── 仕事算：全体を1として、時間を1分ずつ進める ── */
  sg1({ n1, h1, n2, h2, m1, m2, h3 }){
    const e = F(1, n1 * h1), m = F(1, n2 * h2), r1 = fa(fm(N(m1), e), fm(N(m2), m));
    const t = scan(x => feq(fm(r1, F(x, 60)), N(1)), 0, 6000);
    const ns = [];
    for(let n = 1; n <= 200; n++){ const h = fd(N(60), N(n * h3)); if(fnum(h) > fnum(fa(e, m)) && fnum(h) < fnum(fa(fm(N(2), e), m))) ns.push(n); }
    must(t !== null, '時間が見つからない');
    return [t, ns];
  },
  sg4({ n1, d1, n2, d2, a1, a2, b1, b2, k }){
    const e = F(1, n1 * d1), m = F(1, n2 * d2);
    const days = scan(x => feq(fm(N(x), fa(fm(N(a1), e), fm(N(a2), m))), N(1)), 0, 500);
    const day = fa(fm(N(b1), e), fm(N(b2), m)), done = fm(N(k), day);
    const x = scan(z => fnum(fa(done, fa(fm(N(b1), e), fm(N(b2 + z), m)))) >= 1 - 1e-12, -1, 500);
    must(days !== null && x !== null, '見つからない');
    return [iratio([e, m]), days, x];
  },
  sg2({ x1, y1, x2, y2, x3, y3, T }){
    let hit = null;
    for(let A = 1; A <= 30 && !hit; A++) for(let B = 1; B <= 30; B++){
      if(gn(A, B) !== 1 || A * x1 + B * y1 !== A * x2 + B * y2) continue;
      const W = A * x1 + B * y1, BC = F(W - A * x3, y3);
      const t = scan(z => feq(fa(fm(N(A), F(z, 60)), fm(BC, F(T - z, 60))), N(W)), 0, T);
      hit = t; break;
    }
    must(hit !== null, '時間が見つからない');
    return [hit];
  },
  sg3({ D, k, mode }, p){
    const a = 1 / D, ok = s => mode ? ((k - 1) * s < 1 && k * s >= 1 - 1e-12) : (k * s < 1 && (k + 1) * s > 1);
    const days = [];
    for(let X = 1; X <= 400; X++){
      let any = false;
      for(let j = 0; j < 400 && !any; j++){ const x = X - j / 400; if(x <= 0) break; if(ok(a + 1 / x)) any = true; }
      if(any) days.push(X);
    }
    must(days.length >= 2 && days.every((x, i) => !i || x === days[i - 1] + 1), '日数がつながらない');
    return mode ? [days] : [[days[0], days[days.length - 1]]];
  },
  sg5({ T, l, e, p, q }){
    // Bの1時間の量を 1/(l−e) ずつためす
    const den = l - e;
    const j = scan(z => { const B = F(z, den); return feq(fm(fa(fa(N(p), B), N(q)), N(T * 60)), fa(fm(N(p + q), N(T * 60 + e)), fm(B, N(T * 60 + e - l)))); }, 0, 100000);
    must(j !== null, 'Bの量が見つからない');
    const B = F(j, den), W = fm(fa(fa(N(p), B), N(q)), N(T)), share = fd(fm(B, F(T * 60 + e - l, 60)), W);
    const mins = scan(z => feq(fm(fa(B, N(q)), F(z, 60)), W), 0, 3000);
    must(mins !== null, '時間が見つからない');
    return [fnum(share), mins];
  },
  sg6({ a, bc, ac, W }){
    const A = F(1, a), BC = F(60, bc), AC = F(60, ac), C = fs(AC, A), B = fs(BC, C), rates = [A, B, C];
    const tot = fm(N(W), A);
    let done = N(0);
    for(let mnt = 1; mnt <= 6000; mnt++){
      done = fa(done, fd(rates[Math.floor((mnt - 1) / 60) % 3], N(60)));
      if(fnum(done) >= fnum(tot) - 1e-12){ must(feq(done, tot), '1分単位で終わらない'); return [mnt]; }
    }
    must(false, '終わらない');
  },
  /* ── ニュートン算：わき出る量を1ずつためす ── */
  nt1({ n1, t1, n2, t2, n3 }){
    const r = scan(x => (n1 - x) * t1 === (n2 - x) * t2, 0, 500);
    must(r !== null, 'わき出る量が見つからない');
    const S = (n1 - r) * t1, t = scan(x => S + r * x === n3 * x, 0, 5000);
    must(t !== null, '時間が見つからない');
    return [t];
  },
  nt2({ n1, t1, f, n2, t2, n3 }){
    const r = scan(x => feq(fa(N((n1 - x) * t1), fm(fm(N(x), F(f, 10)), N(t2))), N(n2 * t2)), 0, 500);
    must(r !== null, '注ぐ量が見つからない');
    const S = (n1 - r) * t1, t = scan(x => S + r * x === n3 * x, 0, 5000);
    must(t !== null, '時間が見つからない');
    return [t];
  },
  nt3({ c1, d1, c2, d2, c3, D }){
    const g = scan(x => (c1 - x) * d1 === (c2 - x) * d2, 0, 500);
    must(g !== null, 'のびる量が見つからない');
    const S = (c1 - g) * d1, t = scan(x => S + g * x === c3 * x, 0, 5000);
    let mx = 0; for(let c = 1; c <= 2000; c++) if(S + g * D >= c * D) mx = c;
    must(t !== null, '日数が見つからない');
    return [t, mx];
  },
  nt4({ p1, q1, p2, q2, h, p3 }){
    let ab = null;
    for(let b = 2; b <= 40 && !ab; b++) for(let a = 1; a < b; a++) if(gn(a, b) === 1 && a * p1 === b * q1){ ab = [a, b]; break; }
    must(ab, '比が見つからない');
    const [a, b] = ab, k2 = fs(fm(N(b), F(100 + q2, 100)), fm(N(a), F(100 + p2, 100)));
    const T = scan(x => feq(fm(N(x), N(b - a)), fm(N(x + h), k2)), 0, 500);
    must(T !== null, '時間が見つからない');
    const S = T * (b - a), d3 = fs(N(b), fm(N(a), F(100 + p3, 100)));
    const M = scan(x => feq(fm(F(x, 60), d3), N(S)), 0, 20000);
    must(M !== null, '時間が見つからない');
    return [[a, b], M];
  },
  ug4({ N: Nn, s, v }){
    return [fnum(fd(fm(F(v, 10), N(Nn - s)), N(s)))];
  },
});

// 解答冊子の答え（原本の数のとき）。時間は分（sh3 の(1)・sh4・ou2 の(2)・ug3 は秒、時計は0時からの分）
// ＊印は、冊子の問題では聞いていないので解説の数から出したもの
const BOOK2 = {
  ns2: [5.4], ns3: [8 /*＊解説の数*/, 120],
  mi1: [[2400, 4000 /*＊*/]], mi2: [17, 215], pr3: [378], bb2: [75 /*＊*/, 40], bb3: [77600], sg3: [[12, 13, 14, 15]],
  ck1: [560, 605 + 5 / 11], ck3: [54], ck4: [166 + 2 / 13], tu2: [64], tu3: [90, 320 /*＊*/], ry1: [72], ry2: [20], ry3: [12], ug2: [84], ug3: [36],
};
const BOOK = {
  ou1: [[40, 24], 80], ou2: [[21, 28], 168], ou3: [56], hr1: [3.6, 10.8], hr2: [21, 80, 1680], hr3: [90], hr4: [435],
  ck1: [220, 278 + 2 / 11], ck2: [144], ck3: [342], ck4: [553 + 11 / 13],
  tu1: [220, 80], tu2: [54], tu3: [216, 1440], tu4: [200], ry1: [16], ry2: [12], ry3: [16],
  ug1: [48], ug2: [0.6, 75], ug3: [60 /*＊*/, 96], ug4: [1],
  ns1: [[17, 5]], ns2: [6.75], ns3: [10.9, 455], ns4: [17.5], ns5: [300 / 7],
  bs1: [10, 155], bs3: [5 / 17, 9], bs4: [[5, 4], 8400], bs2: [3600], bs5: [1110],
  st1: [360], st2: [[17, 25], 42], st3: [115], st4: [[700, 1300]], mi1: [[600, 900]], mi2: [10, 36],
  pr1: [[-1, 120], 24], pr2: [75], pr3: [262 + 1 / 6, 469 + 1 / 3], pr4: [14],
  bb1: [925], bb2: [750, 140], bb3: [86800], bb4: [4200],
  sg1: [108, [8, 9]], sg2: [400], sg3: [[41, 48]], sg4: [[2, 3], 8, 10], sg5: [11 / 36, 504], sg6: [1185],
  nt1: [8], nt2: [10], nt3: [30, 8], nt4: [[1, 2], 1350],
  tr1: [[4, 6, 7], 30], tr3: [[4, 3], 21], tr5: [7.5], tr2: [8], tr4: [24, 1.5], tr6: [120],
  sh1: [10.5], sh5: [[10, 6, 5], 16.5, 41.25], sh2: [[5, 3], 9.6, [48, 5]], sh3: [216, [5, 4], 12], sh4: [15, 18, 90],
};

function same(a, b){
  if(Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  return Math.abs(a - b) < 1e-9;
}
function checkOne(t, seed){
  const p = G.make(t, seed);
  const mine = SOLVE[t](p.g, p);
  const theirs = p.subs.map(s => s.v);
  must(same(mine, theirs), `答えが合わない ${JSON.stringify(theirs)} ／ 検算 ${JSON.stringify(mine)}`);
  const all = p.lead + p.subs.map(s => s.q + s.a).join('') + p.steps.join('');
  must(!/undefined|NaN|Infinity|null/.test(all), '文に undefined などがある');
  // 「何分後」と聞いて答えが何分何秒、またはその逆になっていないか
  p.subs.forEach(s => {
    if(typeof s.v !== 'number') return;
    // 答えを「分」で持つひな形だけ
    if(!['tr1', 'tr2', 'tr3', 'tr4', 'tr5', 'sh1', 'sh2', 'sh5', 'ry1'].includes(t)) return;
    if(/何分/.test(s.q) && !/何分何秒/.test(s.q) && !/何秒/.test(s.q)) must(Number.isInteger(s.v), '何分と聞いて答えが整数の分でない');
    if(/何分何秒/.test(s.q)) must(!Number.isInteger(s.v), '何分何秒と聞いて答えが整数の分');
  });
  return p;
}

const n = +(process.argv[2] || 200);
let bad = 0, cnt = 0;
for(const t of G.ORDER){
  must(SOLVE[t] && BOOK[t], 'ひな形の検算がない: ' + t);
  try {
    const p = checkOne(t, 0);
    must(same(SOLVE[t](p.g, p), BOOK[t]), `原本の数で解答冊子と合わない ${JSON.stringify(SOLVE[t](p.g, p))}`);
    must(same(p.subs.map(s => s.v), BOOK[t]), '原本の数で std_gen の答えが冊子と合わない');
    if(G.TPL[t].book2){
      must(BOOK2[t], '2つ目の原本の答えがない: ' + t);
      const q = G.TPL[t].build(G.TPL[t].book2);
      must(q, '2つ目の原本の数で作れない');
      must(same(SOLVE[t](G.TPL[t].book2, q), BOOK2[t]), `2つ目の原本の数で冊子と合わない ${JSON.stringify(SOLVE[t](G.TPL[t].book2, q))}`);
      must(same(q.subs.map(s => s.v), BOOK2[t]), '2つ目の原本の数で std_gen の答えが冊子と合わない');
    }
  } catch(e){ console.log(`✗ ${t} 原本: ${e.message}`); bad++; }
  const seen = new Set();
  for(let s = 1; s <= n; s++){
    try { const p = checkOne(t, (s * 2654435761) >>> 0); seen.add(JSON.stringify(p.g)); cnt++; }
    catch(e){ console.log(`✗ ${t} たね${s}: ${e.message}`); bad++; if(bad > 20) process.exit(1); }
  }
  console.log(`${t}　${G.TPL[t].name}：${n}問 OK（ちがう数 ${seen.size}通り）`);
}
if(bad){ console.log(`検算で ${bad} 件まちがい`); process.exit(1); }
console.log(`検算OK：原本${G.ORDER.length + G.ORDER.filter(t => G.TPL[t].book2).length}問が解答冊子と一致・数値替え${cnt}問`);
