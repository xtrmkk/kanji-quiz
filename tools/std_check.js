/* ── 算数スタンダード（数の性質・規則性・和と差・割合と比・速さ・場合の数）の検算 ──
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

/* ── 和と差：答えの候補を1つずつ全部ためす・実際に配ったり払ったりしてみる ── */
const one = (hits, msg) => { must(hits.length === 1, msg + '（' + hits.length + '通り）'); return hits[0]; };
const dist = (x, ys) => ys.every(y => y !== x);
// 3×3 の連立を分数で（クラメル）
function solve3(A, M){
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(A); must(D !== 0, '式が足りない');
  return [0, 1, 2].map(j => { const B = A.map((r, i) => r.map((x, k) => k === j ? M[i] : x)); return F(det(B), D); });
}
Object.assign(SOLVE, {
  wa1({ o, S }){
    const ops = o.split(',').map(s => [s[0], +s.slice(1)]), hits = [];
    for(let X = 1; X <= 20000; X++){
      const vs = ops.map(([op, k]) => op === '+' ? X - k : op === '-' ? X + k : op === '*' ? (X % k ? NaN : X / k) : X * k);
      if(vs.every(v => v > 0 && Number.isInteger(v)) && vs.reduce((a, b) => a + b, 0) === S) hits.push(vs);
    }
    return [one(hits, '数が1つに決まらない')];
  },
  wa2({ p, q, d, m }){
    const hits = [];
    for(let u = 10; u <= 3000; u += 10) for(let b = 10; b <= 3000; b += 10){
      const t = u + d, e = m * b, A = 3 * t + 3 * b - p, B = 3 * u + p + q, C = 3 * e - q;   // わたしたあとの負担
      if(A === B && B === C && A === t + u + b + e) hits.push([b, t]);
    }
    return one(hits, '値段が1つに決まらない');
  },
  wa3({ e1, e2, df, bus }){
    const hits = [];
    for(let t = 10; t <= 2000; t += 10) for(let f = 10; f <= 2000; f += 10){
      const S0 = e1 + e2;                       // Eの負担
      const s = S0 - t - bus - f; if(s <= 0) continue;
      const S = t + bus + s + f, gB = S - 5 * bus, gC = S - 5 * s;
      if(gB > 0 && gC > 0 && gB - gC === df && 5 * f - e1 === S && 5 * t - e2 - gB - gC === S && e1 + e2 === S) hits.push([t, s, f]);
    }
    return [one(hits, '値段が1つに決まらない')];
  },
  ta1({ c, s0, w, l, t, N: Nn, A, B }){
    const tv = c ? -t : t, hits = [];
    for(let a = 0; a <= Nn; a++) for(let b = 0; a + b <= Nn; b++){
      const x = Nn - a - b; let pa = s0, pb = s0;
      for(let i = 0; i < a; i++){ pa += w; pb -= l; }
      for(let i = 0; i < b; i++){ pb += w; pa -= l; }
      for(let i = 0; i < x; i++){ pa += tv; pb += tv; }
      if(pa === A && pb === B) hits.push([a, b, x]);
    }
    const [a, b, x] = one(hits, '回数が1つに決まらない');
    return c ? [[a, b, x]] : [x, a];
  },
  ta2({ w, l, t, P, Q: Qq, k }){
    const hits = [];
    for(let b = 1; b <= 100; b++) for(let x = 0; x <= 200; x++){ const a = k * b; if(w * a + l * b + t * x === P && l * a + w * b + t * x === Qq) hits.push([a + b + x, a - b, x]); }
    return one(hits, '回数が1つに決まらない');
  },
  ta3({ pa, pb, pm, n, h, sh, J, dB }){
    const hits = [];
    for(let aI = 0; aI <= h; aI++){
      const bI = h - aI; if(pa * aI + pb * bI !== sh) continue;
      const bJ = bI + dB;
      for(let aJ = 0; aJ + bJ <= n; aJ++){ const mJ = n - aJ - bJ; if(pa * aJ + pb * bJ - pm * mJ === J) hits.push([aI, pa * aI + pb * bI - pm * (n - h), mJ]); }
    }
    return one(hits, '本数が1つに決まらない');
  },
  ta4({ pa, pc, N: Nn, D }){
    const hits = []; for(let a = 0; a <= Nn; a++) if(pa * a - pc * (Nn - a) === D) hits.push([[a, Nn - a]]);
    return one(hits, '人数が1つに決まらない');
  },
  tb1({ sp, pr, rx, ry, T, L }){
    const legs = [[2, 4, 6], [2, 4, 6], [2, 4, 8], [2, 6, 8]][sp], hits = [];
    for(let x = 0; x <= T; x++) for(let y = 0; x + y <= T; y++){
      const z = T - x - y, c = [x, y, z], [i, j, q] = pr ? [1, 2, 0] : [0, 1, 2];
      if(c[i] > 0 && c[i] * ry === c[j] * rx && x * legs[0] + y * legs[1] + z * legs[2] === L) hits.push(c[q]);
    }
    return [one(hits, '数が1つに決まらない')];
  },
  tb2({ p0, p1, p2, q, ra, rb, T, M }){
    const P = [p0, p1, p2], [i, j] = [0, 1, 2].filter(x => x !== q), hits = [];
    for(let x = 0; x <= T; x++) for(let y = 0; x + y <= T; y++){
      const c = [x, y, T - x - y];
      if(c[i] > 0 && c[i] * P[i] * rb === c[j] * P[j] * ra && c[0] * p0 + c[1] * p1 + c[2] * p2 === M) hits.push(c[q]);
    }
    return [one(hits, '枚数が1つに決まらない')];
  },
  tb3({ st, p0, p1, p2, T, M, m, k }){
    const [X, Y, q] = [[0, 1, 2], [0, 2, 1], [2, 1, 0]][st], P = [p0, p1, p2], hits = [];
    for(let x = 0; x <= T; x++) for(let y = 0; x + y <= T; y++){
      const c = [x, y, T - x - y];
      if(c[X] === m * c[Y] + k && c[Y] > 0 && c[0] * P[0] + c[1] * P[1] + c[2] * P[2] === M) hits.push(c[q]);
    }
    return [one(hits, '個数が1つに決まらない')];
  },
  tc1({ f, a, b, M }){
    const hits = []; for(let x = 1; x <= M; x++) for(let y = 1; a * x + b * y <= M; y++) if(a * x + b * y === M) hits.push([x, y]);
    return [f ? hits.map(h => h[0]) : hits];
  },
  tc2({ f, a, b, M }){
    const hits = []; for(let x = 1; x <= M; x++) for(let y = 1; a * x + b * y <= M; y++) if(a * x + b * y === M) hits.push([x, y]);
    if(f) return [Math.max(...hits.map(h => h[0]))];
    const mn = Math.min(...hits.map(h => Math.abs(h[0] - h[1])));
    return [one(hits.filter(h => Math.abs(h[0] - h[1]) === mn), '差の小さい組が1つでない')];
  },
  tc3({ f, p0, p1, p2, T, M }){
    const hits = [];
    for(let x = 1; x <= T; x++) for(let y = 1; y <= T; y++) for(let z = 1; z <= T; z++) if(x + y + z === T && p0 * x + p1 * y + p2 * z === M && (!f || (x !== y && y !== z && x !== z))) hits.push(x);
    return [f ? hits : hits.length];
  },
  tc4({ f, p0, p1, p2, M }){
    const hits = [];
    for(let x = 1; p0 * x <= M; x++) for(let y = 1; p0 * x + p1 * y <= M; y++) for(let z = 1; p0 * x + p1 * y + p2 * z <= M; z++) if(p0 * x + p1 * y + p2 * z === M) hits.push([x, y, z]);
    hits.sort((s, t) => t[0] - s[0] || t[1] - s[1]);
    return [f ? hits.length : hits];
  },
  sd1({ a1, b1, M1, a2, b2, M2 }){
    const hits = []; for(let A = 1; A <= 5000; A++){ const r = M1 - a1 * A; if(r > 0 && r % b1 === 0 && a2 * A + b2 * (r / b1) === M2) hits.push(A); }
    return [one(hits, '値段が1つに決まらない')];
  },
  sd2({ pb, pg, M, d, mo }){
    const hits = []; for(let g = 1; g <= 2000; g++){ const b = mo ? g + d : g - d; if(b > 0 && pb * b + pg * g === M) hits.push([b, g]); }
    return [one(hits, '人数が1つに決まらない')];
  },
  sd3({ f, T1, T2, a1, b1, a2, b2 }){
    const hits = []; for(let x = 0; a1 * x <= T1; x++) for(let y = 0; a1 * x + a2 * y <= T1; y++) if(a1 * x + a2 * y === T1 && b1 * x + b2 * y === T2) hits.push(f ? x : y);
    return [one(hits, '数が1つに決まらない')];
  },
  sd4({ f, T, a, b, T2 }){
    const hits = [];
    for(let x = 1; x < T; x++){
      const y = T - x;   // f=0：x が男子、f=1：x が弟
      const now = f ? fa(fm(N(T - x), F(a - 1, a)), fm(N(x), F(100 + b, 100))) : fa(fm(N(x), F(100 + a, 100)), fm(N(y), F(100 - b, 100)));
      if(feq(now, N(T2))) hits.push(fnum(fm(N(x), f ? F(100 + b, 100) : F(100 + a, 100))));
    }
    return [one(hits, '人数・金額が1つに決まらない')];
  },
  sd5({ v, c1, c2, c3, M1, M2, M3 }){
    const A = [c1, c2, c3].map(s => s.split(',').map(Number)), X = solve3(A, [M1, M2, M3]);
    X.forEach(x => must(fint(x) && x.n > 0n, '値段が整数にならない'));
    return v ? [X.map(fnum)] : [fnum(X[2])];
  },
  se1({ p1, r, p2, e, c, m }){
    const hits = [];
    for(let S = 1; S <= 5000; S++){
      if((S - r) % p1 || S <= r) continue;
      const n = (S - r) / p1, used = Math.ceil(S / p2);   // p2人ずつ前からつめて座る
      if(n - used === e && (c === 0 ? S % m === 0 : c === 1 ? S % 2 === 1 : S % 2 === 0)) hits.push(S);
    }
    return [one(hits, '人数が1つに決まらない')];
  },
  se2({ pa, pb, pc, M, M1, M2 }){
    const hits = [];
    for(let a = 0; a <= 200; a++) for(let b = 0; b <= 200; b++){ const r = M - pa * a - pb * b; if(r < 0 || r % pc) continue; const c = r / pc; if(pa * b + pb * a + pc * c === M1 && pa * c + pb * b + pc * a === M2) hits.push([[a, b, c]]); }
    return one(hits, '個数が1つに決まらない');
  },
  se3({ d, b1, g1, r1, b2, g2, r2 }){
    const hits = []; for(let g = 1; g <= 200; g++){ const b = g + d, n1 = b1 * b + g1 * g + r1, n2 = b2 * b + g2 * g + r2; if(n1 === n2) hits.push([b + g, n1]); }
    return one(hits, '人数が1つに決まらない');
  },
  se4({ a, s, n1, q1, n2, q2, q3, r }){
    const hits = []; for(let n = n1 + n2 + 1; n <= 500; n++) if(a * n - s === n1 * q1 + n2 * q2 + q3 * (n - n1 - n2) + r) hits.push(n);
    return [one(hits, '人数が1つに決まらない')];
  },
  se5({ p, q, t, r1, r2, r3 }){
    const hits = []; for(let b = 1; b <= 200; b++) for(let g = 1; g <= 200; g++){ const n = p * b + q * g + r1; if(q * b + p * g + r2 === n && (p + t) * b + (q + t) * g + r3 === n) hits.push(n); }
    return [one(hits, '冊数が1つに決まらない')];
  },
  hi1({ f, c1, x2, x3, n1, n2, A1, A2 }){
    const c2 = f ? c1 * (10 - x2) / 10 : x2, c3 = f ? c1 * (10 - x3) / 10 : x3, out = [];
    for(const A of [A1, A2]){
      const hits = []; let sum = 0;
      for(let k = 1; k <= 50000; k++){ sum += k <= n1 ? c1 : k <= n2 ? c2 : c3; if(sum === A * k) hits.push(k); }
      out.push(one(hits, '個数が1つに決まらない'));
    }
    return out;
  },
  hi2({ N: Nn, a10, b10, c10 }){
    // 合格最低点を50点として、合格者の人数を1人ずつためす（10倍した点で）
    const mn = 500, pass = mn + a10, fail = mn - c10, all = pass - b10, hits = [];
    for(let P = 1; P < Nn; P++) if(P * pass + (Nn - P) * fail === Nn * all) hits.push(P);
    return [one(hits, '人数が1つに決まらない')];
  },
  hi3({ P, a, c, X10 }){
    const hits = []; for(let m = 0; m <= 1000; m++){ const pass = m + 10 * a, fail = m - 10 * c; if(P * pass + (100 - P) * fail === 100 * X10) hits.push(m / 10); }
    return [one(hits, '点が1つに決まらない')];
  },
  hi4({ A, B10, C10, D }){
    const hits = [];
    for(let n = 2; n <= 300; n++){
      const mx = F(10 * n * A - (n - 1) * B10, 10), mn = F(10 * n * A - (n - 1) * C10, 10);
      if(feq(fs(mx, mn), N(D)) && fnum(mn) >= 0 && fnum(mx) <= 100) hits.push([n, fnum(mx)]);
    }
    return one(hits, '人数が1つに決まらない');
  },
  hi5({ N: Nn, d10, X1, u10, v10, X2 }){
    const hits = [];
    for(let b = 1; b < Nn; b++) for(let m = 0; m <= 1000; m++){
      const g = Nn - b, s1 = b * m + g * (m + d10), s2 = b * (m + u10) + g * (m + d10 + v10);
      if(s1 === Nn * X1 && s2 === Nn * X2) hits.push((m + d10) / 10);
    }
    return [one(hits, '平均点が1つに決まらない')];
  },
  hi6({ x, y, z, m, A, E }){
    const P = [[3, 60], [4, 90], [5, 108], [6, 120]], hits = [];
    for(let cy = 1; cy <= 200; cy++) for(let cz = 1; cz <= 300; cz++){
      const cx = m * cy, sides = cx * P[x][0] + cy * P[y][0] + cz * P[z][0];
      const ang = cx * P[x][0] * P[x][1] + cy * P[y][0] * P[y][1] + cz * P[z][0] * P[z][1];
      if(sides === E && ang === A * E) hits.push(cz);
    }
    return [one(hits, '枚数が1つに決まらない')];
  },
  sx1({ f, N: Nn, A, B, r1, r2 }){
    const hits = []; for(let both = 0; both <= Math.min(A, B); both++){ const none = Nn - (A + B - both); if(none >= 0 && both * r2 === none * r1) hits.push(f ? both : Nn - both - none); }
    return [one(hits, '人数が1つに決まらない')];
  },
  sx2({ f, N: Nn, n1, n2, n3, e1, e2, t, z }){
    // x12・x13（ちょうど2つ）を全部ためし、残りの部分の人数を決めて条件を確かめる
    const hits = [];
    for(let x12 = 0; x12 <= Nn; x12++) for(let x13 = 0; x13 <= Nn; x13++) for(let x23 = 0; x23 <= Nn; x23++){
      const o1 = n1 - x12 - x13 - t, o2 = n2 - x12 - x23 - t, o3 = n3 - x13 - x23 - t;
      if(o1 < 0 || o2 < 0 || o3 < 0) { if(o3 < 0) break; continue; }
      if(o1 + o2 + o3 + x12 + x13 + x23 + t + z !== Nn) continue;
      const ok = f ? (z + o2 === e1 && z + o1 === e2) : (z + o3 === e1 && z + o2 === e2);
      if(ok) hits.push(f ? [x12 + t, x13] : [x12 + t, x23 + t]);
    }
    return one(hits, '人数が1つに決まらない');
  },
  sx3({ n1, n2, n3, o1, o2, o3, C }){
    const all = [];
    for(let w = 0; w <= n1; w++) for(let x = 0; x <= n1; x++) for(let y = 0; y <= n2; y++){
      const z = n1 - o1 - x - w; if(z < 0) continue;
      if(o2 + x + y + w !== n2 || o3 + y + z + w !== n3) continue;
      all.push({ w, z, cls: o1 + o2 + o3 + x + y + z + w });
    }
    const a1 = [...new Set(all.filter(s => s.cls === C).map(s => s.z))], a2 = [...new Set(all.filter(s => s.w === 0).map(s => s.cls))];
    return [one(a1, '2つの人数が1つに決まらない'), one(a2, '人数が1つに決まらない'), Math.min(...all.map(s => s.cls))];
  },
  sx4({ N: Nn, n1, n2, n3 }){
    // (1) 1番と2番の重なりをためす（1番か2番の人が全体をこえない）
    let a1 = null; for(let x = 0; x <= Math.min(n1, n2); x++) if(n1 + n2 - x <= Nn){ a1 = x; break; }
    // (2) 2番と3番の重なりをためす
    let a2 = -1; for(let x = 0; x <= Math.min(n2, n3); x++) if(n2 + n3 - x <= Nn) a2 = Math.max(a2, Nn - (n2 + n3 - x));
    return [a1, a2];
  },
});

/* ── 場合の数：全部を書き出して数える ── */
// 0..n-1 の並べ方を全部
function* perms(a){ if(a.length <= 1){ yield a.slice(); return; } for(let i = 0; i < a.length; i++){ const r = a.slice(0, i).concat(a.slice(i + 1)); for(const p of perms(r)) yield [a[i], ...p]; } }
// 長さ n の列を全部（記号は syms）
function* words(syms, n){ if(n === 0){ yield []; return; } for(const w of words(syms, n - 1)) for(const s of syms) yield [...w, s]; }
// 同じものをふくむ並べ方を全部（cnt：記号→個数）
function* mperms(cnt){
  const ks = Object.keys(cnt).filter(k => cnt[k] > 0); if(!ks.length){ yield []; return; }
  for(const k of ks){ cnt[k]--; for(const p of mperms(cnt)) yield [k, ...p]; cnt[k]++; }
}
const countIf = (it, f) => { let n = 0; for(const x of it) if(f(x)) n++; return n; };
// カード（数字の並び）から作れる3けたの整数（ちがうものだけ・小さい順）
function nums3(cards){
  const s = new Set(); const n = cards.length;
  for(let i = 0; i < n; i++) for(let j = 0; j < n; j++) for(let k = 0; k < n; k++){
    if(i === j || j === k || i === k || cards[i] === 0) continue;
    s.add(100 * cards[i] + 10 * cards[j] + cards[k]);
  }
  return [...s].sort((a, b) => a - b);
}
Object.assign(SOLVE, {
  ja1({ n, e, k }){
    let all = 0, a2 = 0, a3 = 0, a4 = 0;
    for(const p of perms([...Array(n).keys()])){        // p[席]＝人（0がA）
      all++;
      const at = x => p.indexOf(x);
      if(e === 0 ? at(0) === (n - 1) / 2 : e === 1 ? at(0) === 0 : (Math.min(at(0), at(1)) === 0 && Math.max(at(0), at(1)) === n - 1)) a2++;
      if(Math.abs(at(0) - at(1)) === 1) a3++;
      const ps = [...Array(k).keys()].map(at).sort((x, y) => x - y);
      if(ps.every((x, i) => !i || x - ps[i - 1] === 2)) a4++;
    }
    return [all, a2, a3, a4];
  },
  ja2({ n, x, y, z }){
    let a1 = 0, a2 = 0, a3 = 0;
    for(const p of perms([...Array(n).keys()])){
      const X = p.indexOf(x), Y = p.indexOf(y), Z = p.indexOf(z);
      if(Math.abs(X - Y) === 2 && Z === (X + Y) / 2) a1++;
      if(X < Y && Y < Z) a2++;
      if(X > 0 && X < n - 1 && Y > 0 && Y < n - 1 && Math.abs(X - Z) === 1 && Math.abs(Y - Z) === 1) a3++;
    }
    return [a1, a2, a3];
  },
  jb1({ a, b, p, q, r }){
    // 並べ方の数を「残りの個数」から1つずつ置いていく数え方で（メモつき）
    const memo = new Map();
    const W = (...c) => { const key = c.join(','); if(memo.has(key)) return memo.get(key); const v = c.every(x => !x) ? 1 : c.reduce((s, x, i) => x ? s + W(...c.map((y, j) => j === i ? y - 1 : y)) : s, 0); memo.set(key, v); return v; };
    return [W(a, b), W(p, q, r)];
  },
  jb3({ a, b, c, d, m, n }){
    const memo = new Map();
    const W = (...cc) => { const key = cc.join(','); if(memo.has(key)) return memo.get(key); const v = cc.every(x => !x) ? 1 : cc.reduce((s, x, i) => x ? s + W(...cc.map((y, j) => j === i ? y - 1 : y)) : s, 0); memo.set(key, v); return v; };
    // 円形：並びを全部書き出し、回したものを同じとみて数える
    const seen = new Set();
    for(const w of mperms({ R: 1, B: m, W: n })){ const s = w.join(''); let best = s; for(let i = 1; i < s.length; i++){ const t = s.slice(i) + s.slice(0, i); if(t < best) best = t; } seen.add(best); }
    return [W(a, b, c, d), seen.size];
  },
  jb4({ f, L, Z }){
    let all = 0, ok = 0;
    for(const w of mperms({ L, Z })){ all++; let l = 0, z = 0, good = true; for(const s of w){ if(s === 'L') l++; else z++; if(l > z) good = false; } if(good) ok++; }
    return f ? [ok] : [all, ok];
  },
  jb5({ W, B }){
    let all = 0, adj = 0, ok = 0;
    for(const w of mperms({ W, B })){
      all++; const s = w.join('');
      if(s.includes('W'.repeat(W))) adj++;
      let b = 0, wh = 0, good = true; for(let i = 0; i < s.length; i++){ if(s[i] === 'B') b++; else wh++; if(b <= wh) good = false; }
      if(good) ok++;
    }
    return [adj, all, ok];
  },
  jb6({ f, m, n1, n2 }){
    const cnt = n => {
      if(!f){ const syms = [...Array(m + 1).keys()].map(k => k + 1); return countIf(words(syms, n), w => w.every((x, i) => !i || x === 1 || w[i - 1] === 1)); }
      const syms = [...Array(m + 1).keys()]; return countIf(words(syms, n), w => w[0] !== 0 && w[n - 1] === 0 && w.every((x, i) => !i || x !== w[i - 1]));
    };
    return [cnt(n1), cnt(n2)];
  },
  cr2({ cards }){
    const ns = nums3(cards.split(',').map(Number));
    return [ns.length, ns.reduce((s, x) => s + x, 0), ns.filter(x => x % 2 === 0).length, ns.filter(x => x % 6 === 0).length, ns.filter(x => x % 4 === 0).length];
  },
  cr1({ cards, k }){
    const ns = nums3(cards.split(',').map(Number));
    return [ns.length, ns[k - 1], ns.filter(x => x % 3 === 0).length, ns.filter(x => x % 4 === 0).length, ns.filter(x => x % 6 === 0).length];
  },
  cr3({ f, cards, k }){
    const ns = nums3(cards.split(',').map(Number)), m3 = ns.filter(x => x % 3 === 0).length, ev = ns.filter(x => x % 2 === 0).length;
    return f === 0 ? [ns.length, m3, ns[k - 1]] : f === 1 ? [ns.length, ev, m3] : [ns.length, ev, ns[k - 1]];
  },
});

// 人を組に割りあてる方法を全部（n人を k 組へ）
function* assigns(n, k){ for(const w of words([...Array(k).keys()], n)) yield w; }
// 割りあてを「組の区別なし」の形にする
const canon = w => { const g = {}; w.forEach((x, i) => { (g[x] = g[x] || []).push(i); }); return Object.values(g).map(a => a.join('.')).sort().join('|'); };
Object.assign(SOLVE, {
  ka1({ a, b }){
    const N = a + b; let a1 = 0, a2 = 0, a3 = 0, a4 = 0;
    for(const w of assigns(N, 2)){            // 0＝a人部屋、1＝b人部屋
      const na = w.filter(x => x === 0).length; if(na !== a) continue;
      a1++; if(w[0] === w[1] && w[1] === w[2]) a2++; if(w[0] !== w[1]) a3++;
    }
    for(const w of assigns(N - 2, 2)){ const na = w.filter(x => x === 0).length; if(na <= a && N - 2 - na <= b && na >= 1 && N - 2 - na >= 1) a4++; }
    return [a1, a2, a3, a4];
  },
  ka2({ n, m }){
    const N = 2 * n; let a1 = 0, a2 = 0;
    for(const w of assigns(N, 2)){
      if(w.filter(x => x === 0).length !== n) continue;
      const ad = w.slice(0, m); if(!ad.includes(0) || !ad.includes(1)) continue;
      a2++; if(w[0] === 0 && w[1] === 1) a1++;
    }
    return [a1, a2];
  },
  ka3({ n, N, p, q }){
    let a1 = 0, a2 = 0; const s3 = new Set(), s4 = new Set();
    for(const w of assigns(n, 2)){ const c0 = w.filter(x => x === 0).length; if(c0 === n / 2) a1++; if(c0 && c0 < n){ a2++; s3.add(canon(w)); } }
    for(const w of assigns(N, 3)){ const c = [0, 1, 2].map(k => w.filter(x => x === k).length).sort((x, y) => x - y); const want = [p, p, q].sort((x, y) => x - y); if(c.join() === want.join()) s4.add(canon(w)); }
    return [a1, a2, s3.size, s4.size];
  },
  ka4({ n, s }){
    const s1 = new Set(); let a2 = 0; const s3 = new Set();
    for(const w of assigns(n, 2)) if(w.includes(0) && w.includes(1)) s1.add(canon(w));
    for(const w of assigns(n, 3)) if(w.includes(0) && w.includes(1) && w.includes(2)) a2++;
    for(const w of assigns(3 * s, 3)) if([0, 1, 2].every(k => w.filter(x => x === k).length === s)) s3.add(canon(w));
    return [s1.size, a2, s3.size];
  },
  ka5({ T, S }){
    const N = T + S, c = N / 2; let a1 = 0, a2 = 0, a3 = 0;
    for(const w of assigns(T, 2)) if(w.includes(0) && w.includes(1) && w.filter(x => x === 0).length <= c && w.filter(x => x === 1).length <= c) a1++;
    // 人 0..T-1 が先生
    const okBoat = (w, k) => { const on = w.map((x, i) => x === k ? i : -1).filter(i => i >= 0); return on.length === 0 || on.some(i => i < T); };
    for(const w of assigns(N, 2)){
      const n0 = w.filter(x => x === 0).length, n1 = N - n0;
      if(n0 <= c && n1 <= c && okBoat(w, 0) && okBoat(w, 1)) a2++;
      if(n0 >= 1 && n1 >= 1 && n0 <= c && n1 <= c + 1 && okBoat(w, 0) && okBoat(w, 1)) a3++;
    }
    return [a1, a2, a3];
  },
  kb1({ A, B, C }){ const s = new Set(); for(let a = 1; a <= A; a++) for(let b = 1; b <= B; b++) for(let c = 1; c <= C; c++) s.add(100 * a + 50 * b + 10 * c); return [s.size]; },
  kb2({ o, x, y, z, w }){
    const s = new Set();
    for(let i = 0; i <= o; i++) for(let j = 0; j <= x; j++) for(let k = 0; k <= y; k++) for(let l = 0; l <= z; l++) for(let m = 0; m <= w; m++){ const t = i + 5 * j + 10 * k + 50 * l + 100 * m; if(t) s.add(t); }
    return [s.size];
  },
  kb3({ T, N }){
    const hits = []; for(let a = 1; a <= N; a++) for(let b = 1; a + b < N; b++){ const c = N - a - b; if(5 * a + 10 * b + 50 * c === T) hits.push([a, b, c]); }
    const [a, b, c] = one(hits, '枚数が1つに決まらない'), s = new Set();
    for(let i = 0; i <= a; i++) for(let j = 0; j <= b; j++) for(let k = 0; k <= c; k++){ const t = 5 * i + 10 * j + 50 * k; if(t) s.add(t); }
    return [[a, b, c], s.size];
  },
  kb4({ n, k }){
    // 0グー 1チョキ 2パー。x が y に勝つ：(x+1)%3===y
    let ai = 0, kw = 0, w2 = 0;
    for(const h of words([0, 1, 2], n)){
      const kinds = new Set(h);
      if(kinds.size !== 2){ ai++; continue; }
      const [x, y] = [...kinds], win = (x + 1) % 3 === y ? x : y, nw = h.filter(v => v === win).length;
      if(nw === k) kw++; if(nw === 2) w2++;
    }
    let d2 = 0; for(const h of words([0, 1, 2], 2)) if(h[0] !== h[1]) d2++;
    return [ai, kw, w2 * d2];
  },
  wd1({ f, N, p, M, q }){
    let pl = 0; for(let x = 1; x <= N; x++) for(let y = x; x + y < N; y++) if(N - x - y >= y) pl++;
    const a1 = countIf(words([...Array(N).keys()].map(v => v + 1), p), t => t.reduce((s, v) => s + v, 0) === N);
    const a2 = countIf(words([...Array(M + 1).keys()], q), t => t.reduce((s, v) => s + v, 0) === M);
    return f ? [a1, a2] : [pl, a1, a2];
  },
  wd3({ B, s }){
    const A = 3 * s - B; let n = 0;
    for(let x = 0; x <= s; x++) for(let y = 0; y <= s; y++){ const z = B - x - y; if(z < 0 || z > s) continue; if((s - x) + (s - y) + (s - z) === A) n++; }
    return [n];
  },
  wd5({ m, x, S }){
    // 状態＝それぞれの数字が何枚表になったか（どれも2枚まで）。そこまでの順番の数を数える
    const memo = new Map();
    const f = c => { const key = c.join(); if(memo.has(key)) return memo.get(key); let v = c.every(y => !y) ? 1 : 0; c.forEach((y, i) => { if(y) { const d = c.slice(); d[i]--; v += f(d); } }); memo.set(key, v); return v; };
    let best = 0, cnt = 0;
    for(const c of words([0, 1, 2], m)){
      const base = c.reduce((s, y, i) => s + y * (i + 1), 0);
      c.forEach((y, i) => { if(y === 2) best = Math.max(best, base + i + 1); });
      if(c[x - 1] === 2 && base + x === S) cnt += f(c);
    }
    return [best, cnt];
  },
  wd6({ r, S }){
    let mx = 0, a2 = 0, a3 = 0;
    const go = seq => { for(let d = 1; d <= 6; d++){ const s = [...seq, d]; if(seq.includes(d)){ mx = Math.max(mx, s.length); const t = s.reduce((a, b) => a + b, 0); if(t === S){ a3++; if(s.length === r) a2++; } } else go(s); } };
    go([]);
    return [mx, a2, a3];
  },
});

// 道を1本ずつたどって数える
function walks(start, goal, moves, ok, inside){ let n = 0; const go = (x, y, len, f) => { if(x === goal[0] && y === goal[1]){ f(len); return; } for(const [dx, dy] of moves){ const X = x + dx, Y = y + dy; if(inside(X, Y) && ok(X, Y)) go(X, Y, len + 1, f); } }; return go; }
const triples = a => { const out = []; for(let i = 0; i < a.length; i++) for(let j = i + 1; j < a.length; j++) for(let k = j + 1; k < a.length; k++) out.push([a[i], a[j], a[k]]); return out; };
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
Object.assign(SOLVE, {
  rd1({ W, H, px, py, qx, qy }){
    const inside = (x, y) => x <= W && y <= H, cnt = (moves, ok) => { let n = 0; walks(0, [W, H], moves, ok, inside)(0, 0, 0, () => n++); return n; };
    const M2 = [[1, 0], [0, 1]], M3 = [[1, 0], [0, 1], [1, 1]];
    return [cnt(M2, () => true), cnt(M3, () => true), cnt(M3, (x, y) => !((x === px && y === py) || (x === qx && y === qy)))];
  },
  rd2({ W, H }){
    const by = {}; walks(0, [W, H], [[1, 0], [0, 1], [1, 1], [2, 1]], () => true, (x, y) => x <= W && y <= H)(0, 0, 0, L => { by[L] = (by[L] || 0) + 1; });
    return [W + H, W + H - 1, W + H - 2].map(T => by[T] || 0);
  },
  rd3({ t, e }){
    const V = 'ABCDEF', adj = { O: V.split('') }; for(let i = 0; i < 6; i++) adj[V[i]] = ['O', V[(i + 1) % 6], V[(i + 5) % 6]];
    let n = 0; const go = (v, k) => { if(k === t){ if(v === (e ? 'O' : 'A')) n++; return; } for(const w of adj[v]) go(w, k + 1); }; go('O', 0);
    return [n];
  },
  rd4({ t, e }){
    const V = 'ABCD'; const cnt = T => { let n = 0; const go = (v, k) => { if(k === T){ if(v === (e ? 'B' : 'A')) n++; return; } for(const w of V) if(w !== v) go(w, k + 1); }; go('A', 0); return n; };
    return [cnt(t), cnt(t + 1), cnt(t + 2)];
  },
  zf1({ f, m, n }){
    let all = 0, sq = 0;
    for(let x1 = 0; x1 <= n; x1++) for(let x2 = x1 + 1; x2 <= n; x2++) for(let y1 = 0; y1 <= m; y1++) for(let y2 = y1 + 1; y2 <= m; y2++){ all++; if(x2 - x1 === y2 - y1) sq++; }
    return f ? [all] : [sq, all - sq];
  },
  zf3({ n, c }){
    const pts = [...Array(n).keys()].map(k => [Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n)]); if(c) pts.push([0, 0]);
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    const T = triples(pts).filter(t => Math.abs(cross(...t)) > 1e-9), kinds = new Set(T.map(([a, b, cc]) => [d2(a, b), d2(b, cc), d2(cc, a)].map(x => x.toFixed(6)).sort().join()));
    return [T.length, kinds.size];
  },
  zf4({ p, q, r }){
    const A = [0, 60], B = [0, 0], C = [60, 0], pts = [], on = (U, V, k) => { for(let i = 1; i <= k; i++) pts.push([U[0] + (V[0] - U[0]) * i / (k + 1), U[1] + (V[1] - U[1]) * i / (k + 1), U === A ? 0 : U === B ? 1 : 2]); };
    on(A, B, p); on(B, C, q); on(C, A, r);
    const T = triples(pts), good = T.filter(t => cross(...t) !== 0);
    return [good.filter(t => new Set(t.map(v => v[2])).size === 3).length, good.length];
  },
});

/* ── 数の性質：割り算・反転・発射を実際に行って検算する ── */
const ncRange = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
function ncDiv(n){ const ds = []; for(let d = 1; d <= n; d++) if(n % d === 0) ds.push(d); return ds; }
function ncGcd(a, b){ while(b){ const r = a % b; a = b; b = r; } return a; }
function ncLcm(a, b){ for(let x = Math.max(a, b); ; x += Math.max(a, b)) if(x % a === 0 && x % b === 0) return x; }
function ncLights(on, off, time, need){
  const state = on.map(() => true), remaining = on.slice(); let answer = 0, together = null;
  for(let t = 0; t < Math.max(time, 10000); t++){
    if(t < time && state.filter(Boolean).length === need) answer++;
    for(let i = 0; i < on.length; i++) if(--remaining[i] === 0){ state[i] = !state[i]; remaining[i] = state[i] ? on[i] : off[i]; }
    if(together === null && state.every(Boolean) && remaining.every((x, i) => x === on[i])) together = t + 1;
    if(t + 1 >= time && together !== null) break;
  }
  return [together, answer];
}
function ncRem({ ms, rs, mode, lo, hi, k }){
  const out = ncRange(lo, hi).filter(n => ms.every((m, i) => n % m === rs[i]));
  if(mode === 0) return [out[out.length - 1]];
  if(mode === 1) return [out[0]];
  if(mode === 2){ const d = Math.min(...out.map(x => Math.abs(x - k))); return [one(out.filter(x => Math.abs(x - k) === d), '最も近い数が1つでない')]; }
  return [out[k - 1]];
}
function ncProduct(lo, hi){ let p = 1n; for(let x = lo; x <= hi; x++) p *= BigInt(x); return p; }
function ncDivide(p, d){ let k = 1; while(p % BigInt(d) === 0n){ p /= BigInt(d); k++; } return k; }
function ncAllowed(digits, max){ return ncRange(1, max).filter(n => String(n).split('').every(c => digits.includes(c))); }
Object.assign(SOLVE, {
  yd1({ a, b, c, d }){ return [ncRange(a, b).filter(n => ncDiv(n).length === 4).length, ncRange(c, d).filter(n => ncDiv(n).length === 6).length]; },
  yd2({ n, odd }){ const a = ncDiv(n); return [a.length, a.filter(x => x % 2 === odd).length]; },
  yd3({ n, x, k }){
    const face = Array(n + 1).fill(true), count = Array(n + 1).fill(0);
    for(let d = 1; d <= n; d++) for(let v = d; v <= n; v += d){ face[v] = !face[v]; count[v]++; }
    return [count[x], face.slice(1).filter(Boolean).length, ncRange(1, n).filter(v => count[v] === 6)[k - 1]];
  },
  yd4({ n, a, b }){ const ds = ncDiv(n); return [ds.filter(x => x % a === 0).length, ds.filter(x => x % b === 0).length]; },
  yd5({ n, stop }){
    const state = Array(n + 1).fill(false); let mid;
    for(let d = 1; d <= n; d++){ for(let v = d; v <= n; v += d) state[v] = !state[v]; if(d === stop) mid = state.filter(Boolean).length; }
    return [state.filter(Boolean).length, mid];
  },
  mb1({ pat, m }){ return [ncRange(0, 9).filter(x => +pat.replace('□', x) % m === 0)]; },
  mb2({ f, h, k, t }){
    let ans = 0;
    for(let a = 0; a <= 9; a++) for(let b = 0; b <= 9; b++) for(let c = 0; c <= (f ? 9 : 0); c++) if((f ? +(String(h) + a + b + k + c) % 36 : +(String(h) + a + k + b + t) % 12) === 0) ans++;
    return [ans];
  },
  mb3({ f, n, a, b, c }){
    let x = 0, y = 0;
    for(let v = 1; v <= n; v++){ if(v % a === 0 || v % b === 0) x++; if(v % a === 0 && v % b !== 0 && v % c !== 0) y++; }
    return f ? [x, y] : [y];
  },
  mb4({ n, a, b, c, d, e }){
    const count = ds => { const state = Array(n + 1).fill(false); for(const v of ds) for(let x = v; x <= n; x += v) state[x] = !state[x]; return state.filter(Boolean).length; };
    let always = 0;
    for(let v = 1; v <= n; v++){
      let ok = true;
      for(let x = 1; x <= 6 && ok; x++) for(let y = 1; y <= 6 && ok; y++) for(let z = 1; z <= 6; z++) if(([x, y, z].filter(d0 => v % d0 === 0).length % 2) !== 1){ ok = false; break; }
      if(ok) always++;
    }
    return [count([a, b]), count([c, d, e]), always];
  },
  mt1({ a, b, c, time }){ let both = 0, any = 0; for(let t = 1; t <= time; t++){ const k = [a, b, c].filter(d => t % d === 0).length; if(k === 3) both++; if(k) any++; } return [both, any]; },
  mt2({ a, b, x, y, time }){ return ncLights([a, b], [x, y], time, 2); },
  mt3({ a, b, c, n }){
    const events = new Map(); [a, b, c].forEach((d, i) => { for(let j = 0; j < n; j++){ const t = d * j; if(!events.has(t)) events.set(t, []); events.get(t).push(i); } });
    const sets = [...events.values()];
    return [[0, 1], [0, 2], [1, 2]].map(p => sets.filter(s => p.every(x => s.includes(x))).length).concat([sets.filter(s => s.length === 3).length, sets.length]);
  },
  mt4({ a, b, c, n }){
    let first = null, both = 1, single = 0;
    for(let t = 1; ; t++){ const k = [a, b, c].filter(d => t % d === 0).length; if(k === 3){ if(first === null) first = t; if(++both === n) break; } if(k === 1) single++; }
    return [first, single];
  },
  mt5({ k, time }){ return ncLights([k, 2 * k, 4 * k, 8 * k], [k, 2 * k, 4 * k, 8 * k], time, 2); },
  am1: ncRem, am2: ncRem, am3(g){ must(g.os.every((v, i) => ((-v % g.ms[i]) + g.ms[i]) % g.ms[i] === g.rs[i]), '足し引きとあまりの条件が合わない'); return ncRem(g); },
  pf1({ p, l, ordered }){
    const out = [];
    for(let a = 1; a <= l; a++) if(p % a === 0){ const b = p / a; if((ordered || a < b) && ncLcm(a, b) === l) out.push([a, b]); }
    return [out];
  },
  pf2({ a, b, g, l }){ const out = []; for(let x = 1; x <= l; x++) if(ncGcd(ncGcd(a, b), x) === g && ncLcm(ncLcm(a, b), x) === l) out.push(x); return [out]; },
  pf3({ lo, hi, a, b }){ const p = ncProduct(lo, hi); return [ncDivide(p, a), ncDivide(p, b)]; },
  pf4({ lo, hi, d }){ const p = ncProduct(lo, hi); const s = String(p), tail = /0*$/.exec(s)[0].length; return [tail, ncDivide(p, d)]; },
  dc1({ a10, b10, x, y, cut }){
    const out = [];
    for(let v = 1; v <= 2000; v++) if(Math.floor((20 * v + a10) / (2 * a10)) === x && (cut ? Math.floor(10 * v / b10) : Math.floor((20 * v + b10) / (2 * b10))) === y) out.push(v);
    return [one(out, '整数が1つに決まらない')];
  },
  dc2({ reps, cuts, lens }, p){
    // 分母を小さい順にためし、筆算の小数が表示された循環に一致する最初の既約分数を探す。
    return reps.map((rep, i) => {
      const qtext = p.subs[i].q.match(/0\.(\d+)…/); must(qtext, '小数の表示がない');
      const prefix = qtext[1], scale = 10 ** prefix.length, lower = +prefix / scale;
      for(let d = 2; d <= 100000; d++){
        const n = Math.ceil(lower * d - 1e-10); if(n < 1 || n >= d || ncGcd(n, d) !== 1) continue;
        let rem = n, text = ''; for(let k = 0; k < prefix.length; k++){ rem *= 10; text += Math.floor(rem / d); rem %= d; }
        if(text === prefix){
          // 有限小数の偶然の一致を除き、循環に戻ることも分数のまま確かめる。
          const totalN = BigInt(n) * BigInt(10 ** lens[i]) + BigInt(cuts[i]) * BigInt(d), totalD = BigInt(d) * BigInt(10 ** lens[i]);
          if(totalN * BigInt(10 ** rep.length - 1) === BigInt(+rep) * totalD) return n / d;
        }
      }
      throw new Error('循環小数に一致する分数がない');
    });
  },
  dc3({ d, m, lo, hi }){ return [ncRange(1, 999).filter(x => x % d === 0 && x / d >= 10 && x / d <= 99 && x * m > lo && x * m < hi && x % 10 > Math.floor(x / 10) % 10)]; },
  fr1({ n }){ let count = 0, sum = 0; for(let x = 1; x <= n; x++) if(ncGcd(x, n) === 1){ count++; sum += x; } return [count, sum / n]; },
  fr2({ ln, ld, hn, hd, n1, d2, f }){
    const ds = [], ns = [];
    for(let d = 1; d <= n1 * ld; d++) if(n1 * ld > ln * d && n1 * hd < hn * d && (!f || ncGcd(n1, d) === 1)) ds.push(d);
    for(let n = 1; n < d2; n++) if(n * ld > ln * d2 && n * hd < hn * d2 && (f || ncGcd(n, d2) === 1)) ns.push(n);
    return f ? [ns.length, ds.length] : [ds.length, ns.length];
  },
  fr3({ n }){
    const old = new Set(); for(let d = 2; d < n; d++) for(let x = 1; x < d; x++){ const g = ncGcd(x, d); old.add(`${x / g}/${d / g}`); }
    return [ncRange(1, n - 1).filter(x => { const g = ncGcd(x, n); return !old.has(`${x / g}/${n / g}`); }).length];
  },
  nb1({ n, code }){
    // ライトを1つずつ繰り上げるカウンター。
    const digits = [0, 0, 0, 0]; let target, value;
    for(let x = 0; x <= 80; x++){
      if(x === n) target = +digits.join('');
      if(+digits.join('') === code) value = x;
      if(target !== undefined && value !== undefined) return [target, value];
      for(let i = 3; i >= 0; i--){ digits[i]++; if(digits[i] < 3) break; digits[i] = 0; }
    }
    throw new Error('ライトの数が範囲外');
  },
  nb2({ b, len, k, f, code, m }){
    const all = [];
    function write(prefix){ if(prefix.length === len){ all.push(+prefix); return; } for(let d = prefix ? 0 : 1; d < b; d++) write(prefix + d); }
    write(''); return f ? [all.indexOf(code) + 1, all.filter(x => x % m === 0).length] : [all.length, all[k - 1]];
  },
  nb3({ digits, k, code, limit, f }){ const all = ncAllowed(digits, limit); return f ? [all.indexOf(code) + 1, all[k - 1]] : [all[k - 1], all.indexOf(code) + 1]; },
});

/* ── 規則性：列・マス・細胞・カードの状態を実際に作る独立検算 ── */
function rcStairs(n, max, bad = -1){ let out = 0; function go(v){ if(v === n){ out++; return; } for(let s = 1; s <= max; s++) if(v + s <= n && v + s !== bad) go(v + s); } go(0); return out; }
function rcBottle(n, a, b){ let empty = n, total = n; while(empty >= a){ empty -= a; empty += b; total += b; } return total; }
function rcCalendar(N, p, w, skip, days){ let next = 1; const out = []; for(let d = 0; d < days; d++) if(!skip.includes((w + d) % 7)){ const group = []; for(let i = 0; i < p; i++){ group.push(next); next = next % N + 1; } out.push({ d, group }); } return out; }
function rcGroup(start, end){ const out = []; for(let n = start; n <= end; n++) for(let v = n; v >= 1; v--) out.push([v, n]); return out; }
function rcShuffle(a){ const out = []; for(let i = 0; i < a.length / 2; i++) out.push(a[i], a[a.length / 2 + i]); return out; }
function rcSquare(max, odd){
  const rows = Array.from({ length: max + 1 }, () => []); let v = odd ? 1 : 0;
  for(let layer = 1; layer <= max; layer++){
    if(layer % 2){ for(let c = 1; c <= layer; c++){ rows[layer][c] = v; v += odd ? 2 : 1; } for(let r = layer - 1; r >= 1; r--){ rows[r][layer] = v; v += odd ? 2 : 1; } }
    else { for(let r = 1; r <= layer; r++){ rows[r][layer] = v; v += odd ? 2 : 1; } for(let c = layer - 1; c >= 1; c--){ rows[layer][c] = v; v += odd ? 2 : 1; } }
  }
  return rows;
}
function rcDiag(max, kind, rows){
  const table = Array.from({ length: max + 1 }, () => []); let v = 1;
  for(let d = 1; d <= max; d++){
    const coords = []; for(let r = 1; r <= Math.min(d, rows || d); r++) coords.push([r, d + 1 - r]);
    if(kind === 0 && d % 2 || kind === 1) coords.reverse();
    for(const [r, c] of coords){ table[r][c] = v; v += kind === 2 ? 2 : 1; }
  }
  return table;
}
function rcFind(table, v){ const out = []; for(let r = 1; r < table.length; r++) for(let c = 1; c < table[r].length; c++) if(table[r][c] === v) out.push([r, c]); return one(out, '数表の位置が1つでない'); }
Object.assign(SOLVE, {
  ue1({ t, a, b, na, nb, ma, mc, length, pat, total }){
    const chain = ds => ds.reduce((s, d, i) => s + d - (i ? 2 * t : 0), 0), choices = [];
    for(let c = 2 * t + 1; c <= 100; c++) if(chain(Array(ma).fill(a).concat(Array(mc).fill(c))) === length) choices.push(c);
    const c = one(choices, '輪の外径が1つでない'), ds = { A: a, B: b, C: c }; let sum = 0, countB = 0;
    for(let i = 0; sum < total && i < 10000; i++){ const k = pat[i % pat.length]; sum += ds[k] - (i ? 2 * t : 0); if(k === 'B') countB++; }
    must(sum === total, 'くさりの長さがちょうどになる輪の個数がない');
    return [chain(Array(na).fill(a).concat(Array(nb).fill(b))), c, countB];
  },
  ue2({ a, b, t }){ const widths = new Set(); for(let n = 1; n <= 1000; n++) widths.add(n * b - (n - 1) * t); for(let n = 1; n <= 1000; n++){ const h = n * a - (n - 1) * t; if(widths.has(h)) return [h]; } throw Error('正方形が見つからない'); },
  ue3({ side, t, n, rows }){
    const len = k => side + (k - 1) * (side - t), areas = [];
    for(let r = 1; r <= n; r++) if(n % r === 0) areas.push(len(r) * len(n / r));
    return [len(rows) * len(n / rows), Math.max(...areas) - Math.min(...areas)];
  },
  cy1({ a, b, n, target }){ let buy = 1; while(rcBottle(buy, a, b) < target) buy++; return [rcBottle(n, a, b), buy]; },
  cy2({ N, p, person, turn, w, skip }){
    const days = rcCalendar(N, p, w, skip, 500), hits = days.filter(x => x.group.includes(person));
    return [hits[turn - 1].d, days.slice(1).find(x => x.group.every((v, i) => v === i + 1)).d];
  },
  cy3({ N, p, person, turn, offset }){ const days = rcCalendar(N, p, 4, [6], 500), g = days.find(x => x.d === offset).group; return [days.filter(x => x.group.includes(person))[turn - 1].d, [g[0], g[g.length - 1]]]; },
  sq1({ a, b, d, wrong }){
    const seq = []; for(let v = a; v <= b; v += d) seq.push(v); const hits = [];
    for(let i = 0; i + 1 < seq.length; i++){ let sum = 0; for(let j = 0; j < seq.length; j++){ if(j === i){ sum += +(String(seq[j]) + seq[j + 1]); j++; } else sum += seq[j]; } if(sum === wrong) hits.push([seq[i], seq[i + 1]]); }
    return [one(hits, '抜けた位置が1つでない')];
  },
  sq2({ n }){
    // 新しい線に、それまでの線との交点を1つずつ置き、区切られた各線分で部分を1個ずつ増やす。
    let parts = 1; for(let line = 1; line <= n; line++){ let segments = 1; for(let old = 1; old < line; old++) segments++; for(let s = 0; s < segments; s++) parts++; } return [parts];
  },
  sq3({ b, d, c, n, m }){ const B = [b], C = [c]; for(let i = 1; i < Math.max(n, m); i++){ B.push(B[i - 1] + d); C.push(C[i - 1] + 2 * i - 1); } return [B[n - 1], B.slice(0, n).reduce((s, x) => s + x, 0), C[m - 1]]; },
  sq4({ n, target }){ const count = k => { let v = 0; for(let a = 0; a < k + 2; a++) for(let b = a + 1; b < k + 2; b++) v++; return v; }; const hits = []; for(let k = 0; k <= 30; k++) if(count(k) === target) hits.push(k); return [count(n), one(hits, '線の本数が1つでない')]; },
  gs1({ start, k, x, times }){ const seq = rcGroup(start, x + times + k); return [seq[k - 1][0], seq.map((v, i) => v[0] === x ? i + 1 : 0).filter(Boolean)[times - 1]]; },
  gs2({ k, d, times }){
    const seq = rcGroup(2, Math.max(d * times, k)), hits = seq.map((v, i) => v[0] * d === v[1] ? i + 1 : 0).filter(Boolean), rank = hits[times - 1];
    let sum = F(0); for(let i = 0; i < rank; i++) sum = fa(sum, F(seq[i][0], seq[i][1]));
    return [seq[k - 1][0] / seq[k - 1][1], rank, fnum(sum)];
  },
  gs3({ a, b, n, k, exclude }){ const out = []; for(let x = 1; x <= Math.max(n, 3000); x++) if(exclude ? x % a !== 0 && x % b !== 0 : x % a === 0 || x % b === 0) out.push(x); const answer = [out.filter(x => x <= n).length, out[k - 1]]; if(!exclude) answer.push(out.slice(0, k).reduce((s, x) => s + x, 0)); return answer; },
  gs4({ n, x, k }){ const seq = []; for(let top = 1; seq.length < Math.max(n, k); top++){ for(let v = 1; v <= top; v++) seq.push(v); for(let v = top - 1; v >= 1; v--) seq.push(v); } return [seq.slice(0, n).filter(v => v === x).length, seq[k - 1]]; },
  gs5({ a, b, k }){ const seq = []; for(let sum = 2; seq.length < Math.max(k, (a + b) ** 2); sum++) for(let n = 1; n < sum; n++) seq.push([n, sum - n]); return [seq.findIndex(p => p[0] === a && p[1] === b) + 1, seq[k - 1][0] / seq[k - 1][1]]; },
  dp1({ n, f, bad }){ return f ? [rcStairs(n, 3), rcStairs(n, 3, bad)] : [rcStairs(n, 2), rcStairs(n, 3)]; },
  dp2({ x, k, oddk }){
    const count = n => { let t = 0; while(n > 1){ n = n % 2 ? n + 1 : n / 2; t++; } return t; }, counts = [0, 0]; let odd = 0;
    for(let n = 2; n <= 2 ** Math.max(k, oddk); n++){ const t = count(n); if(t === k) counts[0]++; if(t === k - 1) counts[1]++; if(t === oddk && n % 2) odd++; }
    return [count(x), counts[0] - counts[1], odd];
  },
  dp3({ f, a, b, c, n, m }){
    let cells = Array(a).fill('A').concat(Array(b).fill('B'), Array(c).fill('C')); const rule = f ? { A: 'ABC', B: 'C', C: 'A' } : { A: 'ABC', B: 'AC', C: 'AB' }, states = [cells];
    for(let t = 1; t <= Math.max(n, m); t++){ cells = cells.flatMap(v => rule[v].split('')); states.push(cells); }
    return f ? [states[n].length, states[m].filter(x => x === 'A').length] : [states[n].length];
  },
  dp4({ n }){
    // 2×nの盤に、最初の空きマスから実際にドミノを置いて全配置を数える。
    let count = 0; const cells = Array(2 * n).fill(false);
    function place(){ const i = cells.indexOf(false); if(i < 0){ count++; return; } const r = Math.floor(i / n), c = i % n; cells[i] = true; if(c + 1 < n && !cells[i + 1]){ cells[i + 1] = true; place(); cells[i + 1] = false; } if(r === 0 && !cells[i + n]){ cells[i + n] = true; place(); cells[i + n] = false; } cells[i] = false; }
    place(); return [count];
  },
  hy1({ f, r1, c1, r2, c2, v }){ const a = rcSquare(40, !!f); return [a[r1][c1], a[r2][c2], rcFind(a, v)]; },
  hy2({ v, r, c, z }){ const a = rcDiag(70, 0); return [rcFind(a, v), a[r][c], a[z][z]]; },
  hy3({ rows, r1, c1, r2, c2, v }){ const a = rcDiag(100, 1, rows); return [a[r1][c1], a[r2][c2], rcFind(a, v)]; },
  hy4({ r, c, top, ar, ac, col, product }){ const a = rcDiag(80, 2), hits = []; for(let row = 1; row <= 50; row++) if(a[ar][ac] * a[row][col] === product) hits.push(row); return [a[1][top], a[r][c], one(hits, '行番号が1つでない')]; },
  fg1({ add, rem1, rem2 }){ const hits = []; for(let side = 1; side <= 100; side++){ let small = 0, big = 0; for(let r = 0; r < side; r++) for(let c = 0; c < side; c++) small++; for(let r = 0; r < side + add; r++) for(let c = 0; c < side + add; c++) big++; if(small + rem1 === big + rem2) hits.push(small + rem1); } return [one(hits, '石の個数が1つでない')]; },
  fg2({ n, tiles }){ const count = k => { let cnt = 0; for(let r = 0; r < 2 * k - 1; r++) for(let c = 0; c < 2 * k - 1; c++) if((r + c) % 2 === 0) cnt++; return cnt; }; const hits = []; for(let k = 1; k <= 40; k++) if(count(k) === tiles) hits.push(k); return [count(n), one(hits, 'タイルの番号が1つでない')]; },
  fg3({ dims }){ return dims.map(([a, b]) => { let count = 0; for(let row = 0; row < a; row++) for(let col = 0; col < b; col++) if(Math.max(row * b, col * a) < Math.min((row + 1) * b, (col + 1) * a)) count++; return count; }); },
  sf1({ n, card, times, rounds, pos }){ const start = ncRange(1, n); let a = start.slice(), first, last, period; for(let i = 1; i <= Math.max(times, rounds, 1000); i++){ a = rcShuffle(a); if(i === times) first = a.indexOf(card) + 1; if(i === rounds) last = a[pos - 1]; if(!period && a.every((x, j) => x === start[j])) period = i; if(i >= Math.max(times, rounds) && period) break; } return [first, period, last]; },
  sf2({ p, k }){
    let people = ncRange(0, p.length - 1), pairs = [], stays, period;
    for(let i = 1; i <= 10000; i++){
      const next = []; for(let seat = 0; seat < people.length; seat++) next[p[seat]] = people[seat]; people = next;
      if(i === 1) for(let j = 0; j < p.length; j++) for(let l = j + 1; l < p.length; l++) if(people[j] === l && people[l] === j) pairs.push([j + 1, l + 1]);
      if(i === k) stays = people.map((x, j) => x === j ? x + 1 : 0).filter(Boolean);
      if(!period && people.every((x, j) => x === j)) period = i;
      if(i >= k && period) break;
    }
    return [pairs, stays, period];
  },
  sf3({ card, dest, x }){ const a = [], b = []; for(let n = 2; n <= Math.max(card, x) * 4; n += 2){ const start = ncRange(1, n), s1 = rcShuffle(start), s2 = rcShuffle(s1); if(n >= card && s1.indexOf(card) + 1 === dest) a.push(n); if(n >= x && s2[x - 1] === x && s1[x - 1] !== x) b.push(n); } return [one(a, '1回の移動から枚数が1つでない'), one(b, '2回の移動から枚数が1つでない')]; },
});

// 解答冊子の答え（原本の数のとき）。時間は分（sh3 の(1)・sh4・ou2 の(2)・ug3 は秒、時計は0時からの分）
// ＊印は、冊子の問題では聞いていないので解説の数から出したもの
const BOOK2 = {
  // 規則性
  ue1: [250, 26, 15], cy1: [44, 67], cy2: [29, 13], sq1: [[34, 36]], sq3: [99, 1875, 291],
  gs3: [53, 158], dp1: [149, 53], dp3: [100, 142], hy1: [61, 103, [15, 21]], fg1: [150],
  // 数の性質
  yd2: [18, 6], mb2: [34], mb3: [120, 30], am2: [547], am3: [983],
  pf1: [[[35, 210], [70, 105]]], pf2: [[28, 84, 140, 420]], pf3: [26, 34],
  dc1: [33], dc2: [7 / 33, 115 / 333, 7 / 150], fr1: [216, 108], fr2: [23, 10], nb2: [73, 19], nb3: [219, 271],
  // 場合の数
  jb1: [21, 2520], jb4: [42], jb6: [10, 86], cr3: [27, 12, 11],
  kb1: [24], kb2: [63], kb4: [39, 12, 108], wd1: [10, 286], wd3: [15], zf1: [90], zf3: [280, 16],
  // 和と差
  wa1: [[18, 540, 83, 98, 10]], ta1: [[9, 13, 8]], tb1: [20], tb2: [26], tb3: [16], tc1: [[6, 13, 20]], tc2: [35], tc3: [[12, 13, 15]], tc4: [7],
  sd1: [500], sd3: [6], sd4: [2880], sd5: [[110, 130, 170]], se1: [221], se2: [[27, 25, 6]], hi1: [80, 300], sx1: [51], sx2: [30, 7],
  ns2: [5.4], ns3: [8 /*＊解説の数*/, 120],
  mi1: [[2400, 4000 /*＊*/]], mi2: [17, 215], pr3: [378], bb2: [75 /*＊*/, 40], bb3: [77600], sg3: [[12, 13, 14, 15]],
  ck1: [560, 605 + 5 / 11], ck3: [54], ck4: [166 + 2 / 13], tu2: [64], tu3: [90, 320 /*＊*/], ry1: [72], ry2: [20], ry3: [12], ug2: [84], ug3: [36],
};
const BOOK = {
  // 規則性。長さはcm、日付は開始日からの日数、人物はA＝1、…、L＝12で保持する。
  ue1: [171, 17, 8], ue2: [61], ue3: [2465, 484], cy1: [164, 122], cy2: [12, 23], cy3: [21, [41, 50]],
  sq1: [[55, 57]], sq2: [56], sq3: [143, 2675, 327], sq4: [10, 8],
  gs1: [4, 119], gs2: [1 / 2, 74, 43.5], gs3: [50, 51, 651], gs4: [15, 25], gs5: [72, 5 / 9],
  dp1: [89, 274], dp2: [5, 3, 8], dp3: [99], dp4: [8],
  hy1: [100, 237, [20, 7]], hy2: [[9, 5], 96, 181], hy3: [111, 97, [3, 28]], hy4: [381, 1161, 13],
  fg1: [110], fg2: [41, 10], fg3: [7, 16, 91], sf1: [9, 4, 7], sf2: [[[3, 10]], [1, 6, 11], 42], sf3: [24, 52],
  // 数の性質
  yd1: [9, 6], yd2: [24, 18], yd3: [18, 283, 20], yd4: [12, 6], yd5: [10, 18],
  mb1: [[0, 6]], mb2: [16], mb3: [134], mb4: [80, 82, 3],
  mt1: [6, 168], mt2: [12, 30], mt3: [4, 10, 4, 2, 44], mt4: [120, 280], mt5: [16, 23],
  am1: [920], am2: [457], am3: [223],
  pf1: [[[18, 216], [54, 72], [72, 54], [216, 18]]], pf2: [[60, 180]], pf3: [27, 17], pf4: [12, 14],
  dc1: [46], dc2: [2 / 3, 4 / 11, 11 / 30, 4 / 165], dc3: [[168, 189]],
  fr1: [96, 48], fr2: [57, 11], fr3: [32], nb1: [120, 65], nb2: [2500, 10131], nb3: [126, 247],
  // 場合の数
  ja1: [120, 24, 48, 12], ja2: [48, 120, 24], jb1: [210, 60060], jb3: [69300, 10], jb4: [15, 9], jb5: [6, 21, 9], jb6: [11, 85],
  cr2: [48, 12990, 30, 13, 15], cr1: [100, 231, 36, 26, 16], cr3: [59, 22, 304],
  ka1: [126, 21, 70, 91], ka3: [6, 14, 7, 70], ka2: [6, 18], ka4: [31, 540, 15], ka5: [14, 68, 120],
  kb1: [15], kb2: [41], kb4: [9, 9, 54], kb3: [[6, 1, 3], 35], wd1: [8, 36, 45], wd3: [10], wd5: [35, 1860], wd6: [7, 18, 25],
  rd1: [15, 41, 14], rd2: [15, 20, 18], rd3: [32], rd4: [6, 21, 60], zf1: [30, 70], zf3: [56, 5], zf4: [6, 19],
  // 和と差
  wa1: [[66, 78, 12, 432]], wa2: [750, 260], wa3: [[510, 210, 440]],
  ta1: [8, 13], ta4: [[27, 23]], ta2: [25, 5, 10], ta3: [13, 71, 6],
  tb1: [6], tb2: [18], tb3: [6],
  tc1: [[[5, 18], [10, 10], [15, 2]]], tc2: [[17, 14]], tc3: [3], tc4: [[[2, 2, 1], [1, 4, 1], [1, 2, 4]]],
  sd1: [480], sd2: [[175, 183]], sd3: [15], sd4: [260], sd5: [190],
  se1: [427], se2: [[20, 18, 15]], se3: [30, 256], se4: [18], se5: [199],
  hi1: [340, 1320], hi2: [210], hi4: [27, 89], hi3: [70], hi5: [74.5], hi6: [24],
  sx1: [28], sx2: [16, 4], sx3: [3, 34, 31], sx4: [33, 31],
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

// 3つ目の原本（book・book2 のほかに、同じひな形にまとめた確認問題）
const BOOK3 = [
  { t: 'am2', src: 'あまりに関する問題 確認問題3', g: { ms: [6, 8, 11], rs: [2, 4, 1], mode: 3, lo: 1, hi: 4000, k: 3 }, ans: [716] },
  { t: 'am3', src: 'あまりに関する問題 確認問題4', g: { ms: [15, 8], rs: [3, 4], os: [12, -12], mode: 3, lo: 100, hi: 999, k: 3 }, ans: [348] },
  { t: 'dc1', src: '小数 確認問題2', g: { a10: 70, b10: 30, x: 5, y: 10, cut: 1 }, ans: [32] },
  { t: 'nb3', src: 'N進数 確認問題4', g: { digits: '0135', k: 200, code: 1000, limit: 9999, f: 1 }, ans: [64, 5030] },
  { t: 'cr3', src: 'カードの並べ方 確認問題3', g: { f: 2, cards: '0,0,1,2,3,4', k: 12 }, ans: [52, 34, 142] },
  { t: 'tb3', src: 'つるかめ算② 確認問題2', g: { st: 2, p0: 50, p1: 80, p2: 110, T: 45, M: 3300, m: 2, k: 0 }, ans: [24] },
];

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
for(const x of BOOK3){
  try {
    const q = G.TPL[x.t].build(x.g); must(q, '作れない');
    must(same(SOLVE[x.t](x.g, q), x.ans), `冊子と合わない ${JSON.stringify(SOLVE[x.t](x.g, q))}`);
    must(same(q.subs.map(s => s.v), x.ans), 'std_gen の答えが冊子と合わない');
  } catch(e){ console.log(`✗ ${x.t} ${x.src}: ${e.message}`); bad++; }
}
if(bad){ console.log(`検算で ${bad} 件まちがい`); process.exit(1); }
console.log(`検算OK：原本${G.ORDER.length + G.ORDER.filter(t => G.TPL[t].book2).length + BOOK3.length}問が解答冊子と一致・数値替え${cnt}問`);
