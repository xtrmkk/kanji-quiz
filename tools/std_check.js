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

/* 保留分の独立検算。生成側の補助関数・答えの式は参照しない。 */
Object.assign(BOOK, {
  yd6: [40, 60],
  nb4: [76, 413],
  fg4: [180, 221, 248, 841],
  fg5: [56],
  wa4: [11300],
  tc5: [[9, 3, 6, 5]],
  sd6: [8, 4.5],
  bs6: [[25, 58], 1],
  st5: [300],
  mi3: [[45, 40, 15, 12, 8]],
  mi4: [57, 21],
  pr5: [1008, 168],
  pr6: [113],
  tr7: [[3, 2, 4], 10 / 3, 4.2],
  sh6: [15, 18, 90, 54],
  ou4: [[3, 5], 36, 144],
  ou5: [8, 28 / 3, 28, 56],
  hr5: [14.4, 17, 13.2],
  tu5: [54, 140.4],
  tu6: [72],
  ry4: [3, 400],
  ry5: [4, 72],
  ug5: [455, 210],
  ug6: [36, 32],
  ja3: [12, 72, 480],
  ja4: [18, 48],
  ja5: [30, 3],
  wd7: [5, 27],
  rd5: [42],
  rd6: [54, 78],
  zf2: [12, 52],
  zf5: [72]
});
const atNear = (a, b) => Math.abs(a - b) < 1e-7;
const delayedCache = new Map();
function delayedMemo(key, g, fn) {
  const k = key + JSON.stringify(g);
  if (!delayedCache.has(k)) delayedCache.set(k, fn());
  return delayedCache.get(k);
}
// 約数は1〜10000を実際に割る代わりに、各約数から倍数へ印を付けて全個数を数える。
const divisorCounts = Array(10001).fill(0);
for (let d = 1; d <= 10000; d++) for (let x = d; x <= 10000; x += d) divisorCounts[x]++;
function octagonTiles(n) {
  const R = Math.SQRT1_2,
    a = 1 - R,
    oct = [[-a, -R], [a, -R], [R, -a], [R, a], [a, R], [-a, R], [-R, a], [-R, -a]],
    sq = [[-a, -a], [a, -a], [a, a], [-a, a]],
    edges = new Map();
  let whites = 0,
    blacks = 0;
  const point = p => p.map(x => Math.round(x * 1e7)).join(',');
  for (let y = 0; y <= 2 * n; y++) for (let x = 0; x <= 2 * n; x++) {
    let poly;
    if ((x + y) % 2 === 0) {
      poly = oct;
      whites++;
    } else if (x && y && x < 2 * n && y < 2 * n) {
      poly = sq;
      blacks++;
    } else continue;
    const ps = poly.map(([u, v]) => [x + u, y + v]);
    ps.forEach((p, i) => {
      const q = ps[(i + 1) % ps.length],
        k = [point(p), point(q)].sort().join('|');
      edges.set(k, (edges.get(k) || 0) + 1);
    });
  }
  return [blacks, whites, [...edges.values()].filter(x => x === 1).length];
}
function bruteColors(n, c, edges, pred, rot) {
  const counts = [],
    a = [],
    seen = new Set();
  function rec() {
    if (a.length === n) {
      if (!pred(a)) return;
      if (rot) {
        const keys = [];
        for (let i = 0; i < 4; i++) keys.push([a[0], ...a.slice(1 + i), ...a.slice(1, 1 + i)].join(','));
        seen.add(keys.sort()[0]);
      } else counts.push(a.slice());
      return;
    }
    const k = a.length;
    for (let j = 0; j < c; j++) {
      if (edges.some(([p, q]) => q === k && a[p] === j || p === k && a[q] === j)) continue;
      a.push(j);
      rec();
      a.pop();
    }
  }
  rec();
  return rot ? seen.size : counts;
}
function solidRoutes(stair, avoid, block) {
  const vertex = p => {
      if (p.some(x => x < 0)) return false;
      return stair ? p[0] <= 3 && p[1] <= 1 && p[2] <= 1 || p[0] >= 2 && p[0] <= 3 && p[1] <= 1 && p[2] === 2 : p.every(x => x <= 2);
    },
    end = stair ? [3, 1, 2] : [2, 2, 2],
    all = [];
  function go(p, path) {
    if (avoid && p.join() == avoid.join()) return;
    if (p.join() == end.join()) {
      all.push(path);
      return;
    }
    for (let i = 0; i < 3; i++) {
      const q = p.slice();
      q[i]++;
      if (!vertex(q) || q.some((x, j) => x > end[j])) continue;
      if (block && p.join() == block[0].join() && q.join() == block[1].join()) continue;
      go(q, path.concat([q]));
    }
  }
  go([0, 0, 0], [[0, 0, 0]]);
  return all.length;
}
function foldPath(d, L) {
  d = (d % (2 * L) + 2 * L) % (2 * L);
  return d <= L ? d : 2 * L - d;
}
Object.assign(SOLVE, {
  yd6({
    c,
    k,
    d
  }) {
    const a = [],
      b = [];
    for (let x = 1; x < divisorCounts.length; x++) {
      if (divisorCounts[x] === c) a.push(x);
      if (divisorCounts[x] === d) b.push(x);
    }
    return [a[k - 1], b[0]];
  },
  nb4({
    x,
    y
  }) {
    // 図の状態を1ずつ進めて位上がりを再現
    const d = [0, 0, 0];
    let read, code;
    for (let n = 1; n <= Math.max(x, y); n++) {
      d[0]++;
      for (let i = 0; i < 2; i++) if (d[i] === 5) {
        d[i] = 0;
        d[i + 1]++;
      }
      if (n === x) read = n;
      if (n === y) code = d[2] * 100 + d[1] * 10 + d[0];
    }
    return [read, code];
  },
  fg4({
    n,
    m,
    s
  }) {
    const a = octagonTiles(n),
      b = octagonTiles(m);
    return [a[0], a[1], a[2] * s, b[1]];
  },
  fg5({
    w,
    h
  }) {
    let total = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (h * x >= w * (y + 1)) total++;
    return [total];
  },
  wa4(g) {
    const {
        a,
        c,
        e,
        t,
        hotel
      } = g,
      trans = [[1, 0, a], [2, 3, c], [4, 3, e], [2, 0, t], [2, 1, t], [3, 0, t], [3, 1, t], [4, 0, t], [4, 1, t]],
      offset = Array(5).fill(0);
    for (const [from, to, v] of trans.toReversed()) {
      offset[from] -= v;
      offset[to] += v;
    }
    const common = hotel * 5 - offset[3],
      money = offset.map(v => v + common),
      plane = money[0];
    for (const [from, to, v] of trans) {
      money[from] += v;
      money[to] -= v;
    }
    must(money.every(v => v === common), '清算後に5人の負担がそろわない');
    return [plane / 5];
  },
  tc5({
    N,
    M,
    k
  }) {
    const found = [];
    for (let a = 1; a < N; a++) for (let b = 1; b < N; b++) for (let c = 1; c < N; c++) for (let d = 1; d < N; d++) if (a + b + c + d === N && 10 * a + 50 * b + 100 * c + 500 * d === M && c === k * b) found.push([a, b, c, d]);
    must(found.length === 1, '硬貨の答えが一意でない');
    return [found[0]];
  },
  sd6(g) {
    return delayedMemo('sd6', g, () => {
      const {
          l,
          b,
          c,
          r,
          S,
          W
        } = g,
        area = (A, B, C) => Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2,
        sol = [];
      for (let H = 1; H <= 60; H++) for (let K = 1; K <= 60; K++) {
        const O = [0, 0],
          top = [0, H / 2],
          bot = [0, -K / 2];
        const gray = area(O, top, [-l - b, 0]) + area(O, bot, [-b, 0]),
          white = area(O, top, [c, 0]) + area(O, bot, [c + r, 0]);
        if (atNear(gray, S) && atNear(white, W)) sol.push([H / 2, K / 2]);
      }
      must(sol.length === 1, '面積から高さが一意に定まらない');
      return sol[0];
    });
  },
  bs6(g) {
    return delayedMemo('bs6', g, () => {
      const {
          a,
          b,
          p,
          q,
          r,
          s,
          t,
          u,
          k
        } = g,
        sol = [];
      for (let n = 1; n <= 300; n++) for (let d = n + 1; d <= 700; d++) if ((n + a) * q === d * p && (n - b) * s === (d - b) * r && n > b) {
        for (let x = 1; x < n; x++) if (d > k * x && (n - x) * u === (d - k * x) * t) sol.push([[n, d], x]);
      }
      must(sol.length === 1, '分数の条件の答えが一意でない');
      return sol[0];
    });
  },
  st5({
    a,
    c,
    m,
    d
  }) {
    const found = [];
    for (let C = 100; C <= 10000; C += 1) {
      const after = C * (1 - c / 100),
        A = after / (1 - a / 100),
        B = after - A * a / 100 - C * c / 100;
      if (A % 1 || B % 1 || B <= 0) continue;
      const p = [A - A * a / 100, B + A * a / 100 + m, C - m];
      if (atNear(p[2] - p[1], d)) found.push(B);
    }
    must(found.length === 1, '3人の金額が一意でない');
    return found;
  },
  mi3(g) {
    return delayedMemo('mi3', g, () => {
      const {
          now,
          past,
          y,
          k,
          m
        } = g,
        sol = [];
      for (let B = y + 1; B <= 40; B++) for (let H = y + 1; H < B; H++) for (let M = 25; M <= 70; M++) {
        const F = k * B,
          D = now - F - M - B - H;
        if (D <= 0 || D >= y) continue;
        if (F + M + B + H - 4 * y === past && (B + H - 2 * y) * m === F - y && M + B - 2 * y === F - y) sol.push([F, M, B, H, D]);
      }
      must(sol.length === 1, '5人家族の年令が一意でない');
      return [sol[0]];
    });
  },
  mi4(g) {
    return delayedMemo('mi4', g, () => {
      const {
          y,
          b,
          total
        } = g,
        sol = [];
      for (let F = 35; F <= 70; F++) for (let B = 15; B <= 34; B++) for (let Y = b + 1; Y < B; Y++) {
        const M = 2 * B;
        if (M >= F) continue;
        if (F + M + B + Y === M + B + Y + 3 * y && 2 * (F - b) === 3 * (B + Y - 2 * b) && F + M + B + Y + 4 * (F - M) === total) sol.push([F, Y]);
      }
      must(sol.length === 1, '4人家族の年令が一意でない');
      return sol[0];
    });
  },
  pr5({
    a,
    b,
    c
  }) {
    let all = 0,
      facing = 0;
    for (let t = 1; t <= 100000; t++) {
      const A = t % a,
        B = (-t % b + b) % b,
        C = t % c;
      if (!facing && A === 0 && C * 2 === c) facing = t;
      if (!all && !A && !B && !C) all = t;
      if (all && facing) break;
    }
    must(all && facing, '矢印がそろわない');
    return [all, facing];
  },
  pr6(g) {
    const {
      yen,
      left,
      dollar,
      change,
      euro,
      spend
    } = g;
    const found = [];
    for (let rate = 1; rate <= 300; rate++) {
      const usd = rate * euro / change,
        initial = Math.floor((yen + 1e-8) / usd),
        cash = yen - initial * usd;
      if (initial < dollar + change) continue;
      const usdLeft = initial - dollar - change,
        euLeft = euro - spend,
        final = cash + usdLeft * usd + euLeft * rate;
      if (atNear(final, left)) found.push(rate);
    }
    must(found.length === 1, '交換レートが一意でない');
    return found;
  },
  tr7(g) {
    const {
        d,
        b,
        a,
        run
      } = g,
      A = F(a + b, d + a + b),
      B = F(b, d + b),
      C = N(1),
      vs = iratio([A, B, C]),
      [va, vb, vc] = vs,
      t0 = (d + a + b) * 60;
    const pos = (v, s) => v * s;
    must(vc * b === vb * (d + b) && vc * (a + b) === va * (d + a + b), '追いつく時刻が違う');
    const turn = va * t0;
    let t1 = scan(s => turn - vc * (s - t0) === vb * s, t0, t0 + 200 * 60);
    must(t1, '引き返したCがBに会わない');
    const x1 = vb * t1,
      t2 = scan(s => x1 + vc * (s - t1) === va * s, t1, t1 + 300 * 60);
    must(t2, 'AとCが同時に到着しない');
    const path = vc * (t0 - d * 60) + vc * (t1 - t0) + vc * (t2 - t1);
    return [vs, (t1 - t0) / 60, run * va * t2 / path];
  },
  sh6({
    a,
    P,
    U,
    d
  }) {
    const L = a * P * U,
      va = L / a,
      vb = va - L / P,
      vc = vb - L / U;
    must(vc > 0, 'Cが動かない');
    let lap = 0,
      ac = 0,
      all = 0,
      delay = 0;
    for (let s = 1; s <= 5000; s++) {
      const A = va * s % L,
        B = vb * s % L,
        C = vc * s % L;
      if (!lap && B === 0) lap = s;
      if (!ac && A === C) ac = s;
      if (!all && A === B && B === C) all = s;
      if (!delay && A === C && ((s + d) * va - (s + d) * vb) % L === 0) delay = s;
      if (lap && ac && all && delay) break;
    }
    return [lap, ac, all, delay];
  },
  ou4({
    t
  }) {
    const found = [];
    for (let p = 1; p <= 12; p++) for (let q = p + 1; q <= 12; q++) {
      if (gn(p, q) !== 1) continue;
      const tm = 1 / (q - p),
        x = foldPath(p * tm, 1),
        y = foldPath(1 - q * tm, 1);
      if (atNear(x, .5) && atNear(x, y) && tm > 3 / (p + q) && tm < 5 / (p + q)) found.push([p, q]);
    }
    must(found.length === 1, '中央追いこしの比が一意でない');
    const [p, q] = found[0],
      L = (p + q) * t * 60;
    let headons = [],
      overtakes = [];
    for (let s = 1; s <= L * 2; s++) {
      const x = foldPath(p * s, L),
        y = foldPath(L - q * s, L);
      if (x !== y || x === 0 || x === L) continue;
      const dx = foldPath(p * (s + .01), L) - x,
        dy = foldPath(L - q * (s + .01), L) - y;
      if (dx * dy < 0) headons.push(s);else if (Math.abs(dy) > Math.abs(dx)) overtakes.push(s);
      if (headons.length >= 2 && overtakes.length >= 2) break;
    }
    must(atNear(overtakes[0] * p % L, L / 2), '初めの追いこしが中央でない');
    return [[p, q], (headons[1] - headons[0]) / 60, (overtakes[1] - overtakes[0]) / 60];
  },
  ou5(g) {
    const {
      D,
      d
    } = g;
    let firstA;
    for (let s = 1; s < 3600; s++) {
      const b = s * 7 / 4;
      if (atNear(b - s, d * 60)) {
        firstA = s;
        break;
      }
    }
    must(firstA, 'B到着時刻が求まらない');
    const firstB = firstA * 7 / 4,
      position = (s, out) => {
        const cycle = out * 1.5,
          rem = s % cycle;
        return rem <= out ? D * rem / out : D - 2 * D * (rem - out) / out;
      };
    let meet = 0,
      over = 0,
      both = 0;
    for (let s = 1; s <= firstA * 10; s++) {
      const A = position(s, firstA),
        B = position(s, firstB);
      if (atNear(A, B)) {
        if (!meet && !atNear(A, 0) && !atNear(A, D)) meet = s;
        if (!over && !atNear(A, 0) && !atNear(A, D)) {
          const vA = position(s + .001, firstA) - A,
            vB = position(s + .001, firstB) - B;
          if (vA * vB > 0 && Math.abs(vA) > Math.abs(vB)) over = s;
        }
      }
      if (!both && atNear(A, D) && atNear(B, D)) both = s;
    }
    must(meet && over && both, '往復のイベントが見つからない');
    return [firstA / 60, meet / 60, over / 60, both / 60];
  },
  hr5(g) {
    return delayedMemo('hr5', g, () => {
      const {
          D,
          out,
          back,
          f,
          u,
          d
        } = g,
        sol = [];
      for (let F = 1; F < D * 10; F++) for (let U = 1; U < D * 10 - F; U++) {
        const V = Math.round(D * 10) - F - U;
        if (atNear((F / f + U / u + V / d) * 6, out) && atNear((F / f + U / d + V / u) * 6, back)) sol.push([F / 10, U / 10, V / 10]);
      }
      must(sol.length === 1, '坂道の距離が一意でない');
      const [F, U, V] = sol[0],
        dist = 2 * (U + V),
        time = U / u + V / d + V / u + U / d;
      return [dist / time, F, U];
    });
  },
  tu5({
    L,
    K,
    t,
    p,
    q,
    k
  }) {
    const sol = [];
    for (let freight = 1; freight <= 100; freight++) for (let exp = freight + 1; exp <= 150; exp++) {
      const rearAtStart = -K,
        freightFront = L;
      const endRear = rearAtStart + exp * t,
        endFront = freightFront + freight * t;
      if (endRear !== endFront) continue;
      const t2 = k * t;
      if (atNear(-K + exp * t2, L + freight * (1 + p / q) * t2)) sol.push([freight * 3.6, exp * 3.6]);
    }
    must(sol.length === 1, '列車の速さが一意でない');
    return sol[0];
  },
  tu6({
    L,
    D,
    x,
    T
  }) {
    const sol = [];
    for (let v = 1; v <= 120; v++) {
      let elapsed = 0,
        front = 0;
      elapsed += x / v;
      front = x;
      elapsed += (D + L - front) / (v / 2);
      front = D + L;
      if (atNear(elapsed, T) && atNear(front - L, D)) sol.push(v * 3.6);
    }
    must(sol.length === 1, '減速列車の速さが一意でない');
    return sol;
  },
  ry4({
    D,
    a,
    b,
    p,
    q,
    r
  }) {
    const sol = [];
    for (let i = 1; i < 3 * D / a; i++) {
      const flow = i / 3,
        still = D / a - flow;
      if (atNear((still * q / p + flow) * b, D)) {
        const v = still * r / p + flow;
        sol.push([v, D / v * 60]);
      }
    }
    must(sol.length === 1, '流水の速さが一意でない');
    return sol[0];
  },
  ry5({
    v,
    p,
    q,
    down,
    up
  }) {
    const sol = [];
    for (let flow = 1; flow < v * p / q; flow++) {
      let pos = (v + flow) * down;
      const D = pos;
      pos -= (v * p / q - flow) * up;
      if (atNear(pos, 0)) sol.push([flow, D]);
    }
    must(sol.length === 1, '故障した船の速さが一意でない');
    return sol[0];
  },
  ug5({
    m,
    d,
    p,
    q
  }) {
    let sol = [];
    for (let belt10 = 1; belt10 <= 500; belt10++) {
      const belt = belt10 / 10,
        L = (p + belt) * (m + d);
      if (atNear((p + belt) * m, L - q * m)) sol.push([L / q, L / (q + belt)]);
    }
    must(sol.length === 1, '歩道の速さが一意でない');
    return sol[0];
  },
  ug6({
    m,
    n,
    D,
    T,
    p,
    q,
    f
  }) {
    const ratios = [];
    for (let w = 1; w <= 30; w++) for (let b = 1; b <= 30; b++) {
      if (gn(w, b) !== 1) continue;
      const L = (w + b) * (m + n) / w,
        meetTime = m / w;
      if (atNear((w + b) * meetTime, L - b * meetTime)) ratios.push([w, b]);
    }
    must(ratios.length === 1, '歩く速さと歩道の比が一意でない');
    const [w, b] = ratios[0],
      lengths = [];
    for (let L = 1; L <= 10000; L++) if (atNear(L / b - L / (w + b), D)) lengths.push(L);
    must(lengths.length === 1, '歩道の距離が一意でない');
    const L = lengths[0],
      broken = [];
    for (let s = 1; s < T; s++) if (atNear((w * p / q + b / f) * s + (w + b) * (T - s), L)) broken.push(s);
    must(broken.length === 1, '故障の時間が一意でない');
    return [L / (w + b), broken[0]];
  },
  ja3() {
    const es = Array.from({
        length: 6
      }, (_, i) => [i, (i + 1) % 6]),
      all = bruteColors(6, 4, es, a => new Set(a).size === 4);
    return [all.filter(a => a.filter(x => x === 0).length === 3).length, all.filter(a => a.filter(x => x === 0).length === 2 && a.filter(x => x === 1).length === 2).length, all.length];
  },
  ja4({
    c
  }) {
    const first = bruteColors(4, c, [[0, 1], [1, 2], [2, 3], [3, 0]], () => true).length,
      second = bruteColors(6, c, [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]], a => new Set(a).size === c).length;
    return [first, second];
  },
  ja5() {
    const es = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]];
    return [bruteColors(5, 5, es, a => new Set(a).size === 5, true), bruteColors(5, 3, es, a => new Set(a).size === 3, true)];
  },
  wd7({
    n,
    p
  }) {
    const a = [],
      plates = new Set();
    let labelled = 0;
    function rec() {
      if (a.length === n) {
        labelled++;
        plates.add(Array.from({
          length: p
        }, (_, i) => a.flatMap((v, k) => v === i ? [k] : []).join('.')).sort().join('|'));
        return;
      }
      for (let i = 0; i < p; i++) {
        a.push(i);
        rec();
        a.pop();
      }
    }
    rec();
    return [plates.size, labelled];
  },
  rd5() {
    return [solidRoutes(true)];
  },
  rd6() {
    return [solidRoutes(false, [1, 1, 1]), solidRoutes(false, null, [[1, 1, 1], [2, 1, 1]])];
  },
  zf2() {
    const ps = [[0, 0], [0, 2], [2, 2], [2, 0], [0, 1], [1, 2], [2, 1], [1, 0]];
    let iso = 0,
      tri = 0;
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) for (let k = j + 1; k < 8; k++) {
      const [A, B, C] = [ps[i], ps[j], ps[k]];
      if ((B[0] - A[0]) * (C[1] - A[1]) === (B[1] - A[1]) * (C[0] - A[0])) continue;
      tri++;
      const ds = [[A, B], [A, C], [B, C]].map(([a, b]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2).sort((a, b) => a - b);
      if (ds[0] === ds[1] && ds[0] + ds[1] === ds[2]) iso++;
    }
    return [iso, tri];
  },
  zf5() {
    let cnt = 0;
    const tile = (x, y) => x >= 0 && x < 4 && y >= 0 && y < 4 && (y < 3 || x === 1 || x === 2);
    for (let x = 0; x < 4; x++) for (let X = x + 1; X <= 4; X++) for (let y = 0; y < 4; y++) for (let Y = y + 1; Y <= 4; Y++) {
      let ok = true;
      for (let u = x; u < X; u++) for (let v = y; v < Y; v++) if (!tile(u, v)) ok = false;
      if (ok) cnt++;
    }
    return [cnt];
  }
});
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJuYW1lcyI6WyJPYmplY3QiLCJhc3NpZ24iLCJCT09LIiwieWQ2IiwibmI0IiwiZmc0IiwiZmc1Iiwid2E0IiwidGM1Iiwic2Q2IiwiYnM2Iiwic3Q1IiwibWkzIiwibWk0IiwicHI1IiwicHI2IiwidHI3Iiwic2g2Iiwib3U0Iiwib3U1IiwiaHI1IiwidHU1IiwidHU2Iiwicnk0Iiwicnk1IiwidWc1IiwidWc2IiwiamEzIiwiamE0IiwiamE1Iiwid2Q3IiwicmQ1IiwicmQ2IiwiemYyIiwiemY1IiwiYXROZWFyIiwiYSIsImIiLCJNYXRoIiwiYWJzIiwiZGVsYXllZENhY2hlIiwiTWFwIiwiZGVsYXllZE1lbW8iLCJrZXkiLCJnIiwiZm4iLCJrIiwiSlNPTiIsInN0cmluZ2lmeSIsImhhcyIsInNldCIsImdldCIsImRpdmlzb3JDb3VudHMiLCJBcnJheSIsImZpbGwiLCJkIiwieCIsIm9jdGFnb25UaWxlcyIsIm4iLCJSIiwiU1FSVDFfMiIsIm9jdCIsInNxIiwiZWRnZXMiLCJ3aGl0ZXMiLCJibGFja3MiLCJwb2ludCIsInAiLCJtYXAiLCJyb3VuZCIsImpvaW4iLCJ5IiwicG9seSIsInBzIiwidSIsInYiLCJmb3JFYWNoIiwiaSIsInEiLCJsZW5ndGgiLCJzb3J0IiwidmFsdWVzIiwiZmlsdGVyIiwiYnJ1dGVDb2xvcnMiLCJjIiwicHJlZCIsInJvdCIsImNvdW50cyIsInNlZW4iLCJTZXQiLCJyZWMiLCJrZXlzIiwicHVzaCIsInNsaWNlIiwiYWRkIiwiaiIsInNvbWUiLCJwb3AiLCJzaXplIiwic29saWRSb3V0ZXMiLCJzdGFpciIsImF2b2lkIiwiYmxvY2siLCJ2ZXJ0ZXgiLCJldmVyeSIsImVuZCIsImFsbCIsImdvIiwicGF0aCIsImNvbmNhdCIsImZvbGRQYXRoIiwiTCIsIlNPTFZFIiwicmVhZCIsImNvZGUiLCJtYXgiLCJtIiwicyIsInciLCJoIiwidG90YWwiLCJlIiwidCIsImhvdGVsIiwidHJhbnMiLCJvZmZzZXQiLCJmcm9tIiwidG8iLCJ0b1JldmVyc2VkIiwiY29tbW9uIiwibW9uZXkiLCJwbGFuZSIsIm11c3QiLCJOIiwiTSIsImZvdW5kIiwibCIsInIiLCJTIiwiVyIsImFyZWEiLCJBIiwiQiIsIkMiLCJzb2wiLCJIIiwiSyIsIk8iLCJ0b3AiLCJib3QiLCJncmF5Iiwid2hpdGUiLCJhZnRlciIsIm5vdyIsInBhc3QiLCJGIiwiRCIsIlkiLCJmYWNpbmciLCJ5ZW4iLCJsZWZ0IiwiZG9sbGFyIiwiY2hhbmdlIiwiZXVybyIsInNwZW5kIiwicmF0ZSIsInVzZCIsImluaXRpYWwiLCJmbG9vciIsImNhc2giLCJ1c2RMZWZ0IiwiZXVMZWZ0IiwiZmluYWwiLCJydW4iLCJ2cyIsImlyYXRpbyIsInZhIiwidmIiLCJ2YyIsInQwIiwicG9zIiwidHVybiIsInQxIiwic2NhbiIsIngxIiwidDIiLCJQIiwiVSIsImxhcCIsImFjIiwiZGVsYXkiLCJnbiIsInRtIiwiaGVhZG9ucyIsIm92ZXJ0YWtlcyIsImR4IiwiZHkiLCJmaXJzdEEiLCJmaXJzdEIiLCJwb3NpdGlvbiIsIm91dCIsImN5Y2xlIiwicmVtIiwibWVldCIsIm92ZXIiLCJib3RoIiwidkEiLCJ2QiIsImJhY2siLCJmIiwiViIsImRpc3QiLCJ0aW1lIiwiZnJlaWdodCIsImV4cCIsInJlYXJBdFN0YXJ0IiwiZnJlaWdodEZyb250IiwiZW5kUmVhciIsImVuZEZyb250IiwiVCIsImVsYXBzZWQiLCJmcm9udCIsImZsb3ciLCJzdGlsbCIsImRvd24iLCJ1cCIsImJlbHQxMCIsImJlbHQiLCJyYXRpb3MiLCJtZWV0VGltZSIsImxlbmd0aHMiLCJicm9rZW4iLCJlcyIsIl8iLCJmaXJzdCIsInNlY29uZCIsInBsYXRlcyIsImxhYmVsbGVkIiwiZmxhdE1hcCIsImlzbyIsInRyaSIsImRzIiwiY250IiwidGlsZSIsIlgiLCJvayJdLCJzb3VyY2VzIjpbIui/veWKoOWVj+mhjC5qcyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKiDkv53nlZnliIbjga7ni6znq4vmpJznrpfjgILnlJ/miJDlgbTjga7oo5zliqnplqLmlbDjg7vnrZTjgYjjga7lvI/jga/lj4LnhafjgZfjgarjgYTjgIIgKi9cbk9iamVjdC5hc3NpZ24oQk9PSyx7XG4gIHlkNjpbNDAsNjBdLG5iNDpbNzYsNDEzXSxmZzQ6WzE4MCwyMjEsMjQ4LDg0MV0sZmc1Ols1Nl0sd2E0OlsxMTMwMF0sdGM1OltbOSwzLDYsNV1dLHNkNjpbOCw0LjVdLGJzNjpbWzI1LDU4XSwxXSxzdDU6WzMwMF0sbWkzOltbNDUsNDAsMTUsMTIsOF1dLG1pNDpbNTcsMjFdLHByNTpbMTAwOCwxNjhdLHByNjpbMTEzXSx0cjc6W1szLDIsNF0sMTAvMyw0LjJdLHNoNjpbMTUsMTgsOTAsNTRdLG91NDpbWzMsNV0sMzYsMTQ0XSxvdTU6WzgsMjgvMywyOCw1Nl0saHI1OlsxNC40LDE3LDEzLjJdLHR1NTpbNTQsMTQwLjRdLHR1NjpbNzJdLHJ5NDpbMyw0MDBdLHJ5NTpbNCw3Ml0sdWc1Ols0NTUsMjEwXSx1ZzY6WzM2LDMyXSxqYTM6WzEyLDcyLDQ4MF0samE0OlsxOCw0OF0samE1OlszMCwzXSx3ZDc6WzUsMjddLHJkNTpbNDJdLHJkNjpbNTQsNzhdLHpmMjpbMTIsNTJdLHpmNTpbNzJdXG59KTtcbmNvbnN0IGF0TmVhcj0oYSxiKT0+TWF0aC5hYnMoYS1iKTwxZS03O1xuY29uc3QgZGVsYXllZENhY2hlPW5ldyBNYXAoKTtcbmZ1bmN0aW9uIGRlbGF5ZWRNZW1vKGtleSxnLGZuKXtjb25zdCBrPWtleStKU09OLnN0cmluZ2lmeShnKTtpZighZGVsYXllZENhY2hlLmhhcyhrKSlkZWxheWVkQ2FjaGUuc2V0KGssZm4oKSk7cmV0dXJuIGRlbGF5ZWRDYWNoZS5nZXQoayk7fVxuLy8g57SE5pWw44GvMeOAnDEwMDAw44KS5a6f6Zqb44Gr5Ymy44KL5Luj44KP44KK44Gr44CB5ZCE57SE5pWw44GL44KJ5YCN5pWw44G45Y2w44KS5LuY44GR44Gm5YWo5YCL5pWw44KS5pWw44GI44KL44CCXG5jb25zdCBkaXZpc29yQ291bnRzPUFycmF5KDEwMDAxKS5maWxsKDApO2ZvcihsZXQgZD0xO2Q8PTEwMDAwO2QrKylmb3IobGV0IHg9ZDt4PD0xMDAwMDt4Kz1kKWRpdmlzb3JDb3VudHNbeF0rKztcbmZ1bmN0aW9uIG9jdGFnb25UaWxlcyhuKXtjb25zdCBSPU1hdGguU1FSVDFfMixhPTEtUixvY3Q9W1stYSwtUl0sW2EsLVJdLFtSLC1hXSxbUixhXSxbYSxSXSxbLWEsUl0sWy1SLGFdLFstUiwtYV1dLHNxPVtbLWEsLWFdLFthLC1hXSxbYSxhXSxbLWEsYV1dLGVkZ2VzPW5ldyBNYXAoKTtsZXQgd2hpdGVzPTAsYmxhY2tzPTA7Y29uc3QgcG9pbnQ9cD0+cC5tYXAoeD0+TWF0aC5yb3VuZCh4KjFlNykpLmpvaW4oJywnKTtmb3IobGV0IHk9MDt5PD0yKm47eSsrKWZvcihsZXQgeD0wO3g8PTIqbjt4Kyspe2xldCBwb2x5O2lmKCh4K3kpJTI9PT0wKXtwb2x5PW9jdDt3aGl0ZXMrKzt9ZWxzZSBpZih4JiZ5JiZ4PDIqbiYmeTwyKm4pe3BvbHk9c3E7YmxhY2tzKys7fWVsc2UgY29udGludWU7Y29uc3QgcHM9cG9seS5tYXAoKFt1LHZdKT0+W3grdSx5K3ZdKTtwcy5mb3JFYWNoKChwLGkpPT57Y29uc3QgcT1wc1soaSsxKSVwcy5sZW5ndGhdLGs9W3BvaW50KHApLHBvaW50KHEpXS5zb3J0KCkuam9pbignfCcpO2VkZ2VzLnNldChrLChlZGdlcy5nZXQoayl8fDApKzEpO30pO31yZXR1cm4gW2JsYWNrcyx3aGl0ZXMsWy4uLmVkZ2VzLnZhbHVlcygpXS5maWx0ZXIoeD0+eD09PTEpLmxlbmd0aF07fVxuZnVuY3Rpb24gYnJ1dGVDb2xvcnMobixjLGVkZ2VzLHByZWQscm90KXtjb25zdCBjb3VudHM9W10sYT1bXSxzZWVuPW5ldyBTZXQoKTtmdW5jdGlvbiByZWMoKXtpZihhLmxlbmd0aD09PW4pe2lmKCFwcmVkKGEpKXJldHVybjtpZihyb3Qpe2NvbnN0IGtleXM9W107Zm9yKGxldCBpPTA7aTw0O2krKylrZXlzLnB1c2goW2FbMF0sLi4uYS5zbGljZSgxK2kpLC4uLmEuc2xpY2UoMSwxK2kpXS5qb2luKCcsJykpO3NlZW4uYWRkKGtleXMuc29ydCgpWzBdKTt9ZWxzZSBjb3VudHMucHVzaChhLnNsaWNlKCkpO3JldHVybjt9Y29uc3Qgaz1hLmxlbmd0aDtmb3IobGV0IGo9MDtqPGM7aisrKXtpZihlZGdlcy5zb21lKChbcCxxXSk9PihxPT09ayYmYVtwXT09PWopfHwocD09PWsmJmFbcV09PT1qKSkpY29udGludWU7YS5wdXNoKGopO3JlYygpO2EucG9wKCk7fX1yZWMoKTtyZXR1cm4gcm90P3NlZW4uc2l6ZTpjb3VudHM7fVxuZnVuY3Rpb24gc29saWRSb3V0ZXMoc3RhaXIsYXZvaWQsYmxvY2spe2NvbnN0IHZlcnRleD1wPT57aWYocC5zb21lKHg9Png8MCkpcmV0dXJuIGZhbHNlO3JldHVybiBzdGFpcj8ocFswXTw9MyYmcFsxXTw9MSYmcFsyXTw9MXx8cFswXT49MiYmcFswXTw9MyYmcFsxXTw9MSYmcFsyXT09PTIpOnAuZXZlcnkoeD0+eDw9Mik7fSxlbmQ9c3RhaXI/WzMsMSwyXTpbMiwyLDJdLGFsbD1bXTtmdW5jdGlvbiBnbyhwLHBhdGgpe2lmKGF2b2lkJiZwLmpvaW4oKT09YXZvaWQuam9pbigpKXJldHVybjtpZihwLmpvaW4oKT09ZW5kLmpvaW4oKSl7YWxsLnB1c2gocGF0aCk7cmV0dXJuO31mb3IobGV0IGk9MDtpPDM7aSsrKXtjb25zdCBxPXAuc2xpY2UoKTtxW2ldKys7aWYoIXZlcnRleChxKXx8cS5zb21lKCh4LGopPT54PmVuZFtqXSkpY29udGludWU7aWYoYmxvY2smJnAuam9pbigpPT1ibG9ja1swXS5qb2luKCkmJnEuam9pbigpPT1ibG9ja1sxXS5qb2luKCkpY29udGludWU7Z28ocSxwYXRoLmNvbmNhdChbcV0pKTt9fWdvKFswLDAsMF0sW1swLDAsMF1dKTtyZXR1cm4gYWxsLmxlbmd0aDt9XG5mdW5jdGlvbiBmb2xkUGF0aChkLEwpe2Q9KChkJSgyKkwpKSsyKkwpJSgyKkwpO3JldHVybiBkPD1MP2Q6MipMLWQ7fVxuT2JqZWN0LmFzc2lnbihTT0xWRSx7XG4geWQ2KHtjLGssZH0pe2NvbnN0IGE9W10sYj1bXTtmb3IobGV0IHg9MTt4PGRpdmlzb3JDb3VudHMubGVuZ3RoO3grKyl7aWYoZGl2aXNvckNvdW50c1t4XT09PWMpYS5wdXNoKHgpO2lmKGRpdmlzb3JDb3VudHNbeF09PT1kKWIucHVzaCh4KTt9cmV0dXJuIFthW2stMV0sYlswXV07fSxcbiBuYjQoe3gseX0peyAvLyDlm7Pjga7nirbmhYvjgpIx44Ga44Gk6YCy44KB44Gm5L2N5LiK44GM44KK44KS5YaN54++XG4gY29uc3QgZD1bMCwwLDBdO2xldCByZWFkLGNvZGU7Zm9yKGxldCBuPTE7bjw9TWF0aC5tYXgoeCx5KTtuKyspe2RbMF0rKztmb3IobGV0IGk9MDtpPDI7aSsrKWlmKGRbaV09PT01KXtkW2ldPTA7ZFtpKzFdKys7fWlmKG49PT14KXJlYWQ9bjtpZihuPT09eSljb2RlPWRbMl0qMTAwK2RbMV0qMTArZFswXTt9cmV0dXJuIFtyZWFkLGNvZGVdO30sXG4gZmc0KHtuLG0sc30pe2NvbnN0IGE9b2N0YWdvblRpbGVzKG4pLGI9b2N0YWdvblRpbGVzKG0pO3JldHVybiBbYVswXSxhWzFdLGFbMl0qcyxiWzFdXTt9LFxuIGZnNSh7dyxofSl7bGV0IHRvdGFsPTA7Zm9yKGxldCB5PTA7eTxoO3krKylmb3IobGV0IHg9MDt4PHc7eCsrKWlmKGgqeD49dyooeSsxKSl0b3RhbCsrO3JldHVybiBbdG90YWxdO30sXG4gd2E0KGcpe2NvbnN0IHthLGMsZSx0LGhvdGVsfT1nLHRyYW5zPVtbMSwwLGFdLFsyLDMsY10sWzQsMyxlXSxbMiwwLHRdLFsyLDEsdF0sWzMsMCx0XSxbMywxLHRdLFs0LDAsdF0sWzQsMSx0XV0sb2Zmc2V0PUFycmF5KDUpLmZpbGwoMCk7Zm9yKGNvbnN0W2Zyb20sdG8sdl1vZiB0cmFucy50b1JldmVyc2VkKCkpe29mZnNldFtmcm9tXS09djtvZmZzZXRbdG9dKz12O31jb25zdCBjb21tb249aG90ZWwqNS1vZmZzZXRbM10sbW9uZXk9b2Zmc2V0Lm1hcCh2PT52K2NvbW1vbikscGxhbmU9bW9uZXlbMF07Zm9yKGNvbnN0W2Zyb20sdG8sdl1vZiB0cmFucyl7bW9uZXlbZnJvbV0rPXY7bW9uZXlbdG9dLT12O31tdXN0KG1vbmV5LmV2ZXJ5KHY9PnY9PT1jb21tb24pLCfmuIXnrpflvozjgas15Lq644Gu6LKg5ouF44GM44Gd44KN44KP44Gq44GEJyk7cmV0dXJuIFtwbGFuZS81XTt9LFxuIHRjNSh7TixNLGt9KXtjb25zdCBmb3VuZD1bXTtmb3IobGV0IGE9MTthPE47YSsrKWZvcihsZXQgYj0xO2I8TjtiKyspZm9yKGxldCBjPTE7YzxOO2MrKylmb3IobGV0IGQ9MTtkPE47ZCsrKWlmKGErYitjK2Q9PT1OJiYxMCphKzUwKmIrMTAwKmMrNTAwKmQ9PT1NJiZjPT09aypiKWZvdW5kLnB1c2goW2EsYixjLGRdKTttdXN0KGZvdW5kLmxlbmd0aD09PTEsJ+ehrOiyqOOBruetlOOBiOOBjOS4gOaEj+OBp+OBquOBhCcpO3JldHVybiBbZm91bmRbMF1dO30sXG4gc2Q2KGcpe3JldHVybiBkZWxheWVkTWVtbygnc2Q2JyxnLCgpPT57Y29uc3Qge2wsYixjLHIsUyxXfT1nLGFyZWE9KEEsQixDKT0+TWF0aC5hYnMoKEJbMF0tQVswXSkqKENbMV0tQVsxXSktKEJbMV0tQVsxXSkqKENbMF0tQVswXSkpLzIsc29sPVtdO2ZvcihsZXQgSD0xO0g8PTYwO0grKylmb3IobGV0IEs9MTtLPD02MDtLKyspe2NvbnN0IE89WzAsMF0sdG9wPVswLEgvMl0sYm90PVswLC1LLzJdO2NvbnN0IGdyYXk9YXJlYShPLHRvcCxbLWwtYiwwXSkrYXJlYShPLGJvdCxbLWIsMF0pLHdoaXRlPWFyZWEoTyx0b3AsW2MsMF0pK2FyZWEoTyxib3QsW2MrciwwXSk7aWYoYXROZWFyKGdyYXksUykmJmF0TmVhcih3aGl0ZSxXKSlzb2wucHVzaChbSC8yLEsvMl0pO31tdXN0KHNvbC5sZW5ndGg9PT0xLCfpnaLnqY3jgYvjgonpq5jjgZXjgYzkuIDmhI/jgavlrprjgb7jgonjgarjgYQnKTtyZXR1cm4gc29sWzBdO30pO30sXG4gYnM2KGcpe3JldHVybiBkZWxheWVkTWVtbygnYnM2JyxnLCgpPT57Y29uc3Qge2EsYixwLHEscixzLHQsdSxrfT1nLHNvbD1bXTtmb3IobGV0IG49MTtuPD0zMDA7bisrKWZvcihsZXQgZD1uKzE7ZDw9NzAwO2QrKylpZigobithKSpxPT09ZCpwJiYobi1iKSpzPT09KGQtYikqciYmbj5iKXtmb3IobGV0IHg9MTt4PG47eCsrKWlmKGQ+ayp4JiYobi14KSp1PT09KGQtayp4KSp0KXNvbC5wdXNoKFtbbixkXSx4XSk7fW11c3Qoc29sLmxlbmd0aD09PTEsJ+WIhuaVsOOBruadoeS7tuOBruetlOOBiOOBjOS4gOaEj+OBp+OBquOBhCcpO3JldHVybiBzb2xbMF07fSk7fSxcbiBzdDUoe2EsYyxtLGR9KXtjb25zdCBmb3VuZD1bXTtmb3IobGV0IEM9MTAwO0M8PTEwMDAwO0MrPTEpe2NvbnN0IGFmdGVyPUMqKDEtYy8xMDApLEE9YWZ0ZXIvKDEtYS8xMDApLEI9YWZ0ZXItQSphLzEwMC1DKmMvMTAwO2lmKEElMXx8QiUxfHxCPD0wKWNvbnRpbnVlO2NvbnN0IHA9W0EtQSphLzEwMCxCK0EqYS8xMDArbSxDLW1dO2lmKGF0TmVhcihwWzJdLXBbMV0sZCkpZm91bmQucHVzaChCKTt9bXVzdChmb3VuZC5sZW5ndGg9PT0xLCcz5Lq644Gu6YeR6aGN44GM5LiA5oSP44Gn44Gq44GEJyk7cmV0dXJuIGZvdW5kO30sXG4gbWkzKGcpe3JldHVybiBkZWxheWVkTWVtbygnbWkzJyxnLCgpPT57Y29uc3Qge25vdyxwYXN0LHksayxtfT1nLHNvbD1bXTtmb3IobGV0IEI9eSsxO0I8PTQwO0IrKylmb3IobGV0IEg9eSsxO0g8QjtIKyspZm9yKGxldCBNPTI1O008PTcwO00rKyl7Y29uc3QgRj1rKkIsRD1ub3ctRi1NLUItSDtpZihEPD0wfHxEPj15KWNvbnRpbnVlO2lmKEYrTStCK0gtNCp5PT09cGFzdCYmKEIrSC0yKnkpKm09PT1GLXkmJk0rQi0yKnk9PT1GLXkpc29sLnB1c2goW0YsTSxCLEgsRF0pO31tdXN0KHNvbC5sZW5ndGg9PT0xLCc15Lq65a625peP44Gu5bm05Luk44GM5LiA5oSP44Gn44Gq44GEJyk7cmV0dXJuIFtzb2xbMF1dO30pO30sXG4gbWk0KGcpe3JldHVybiBkZWxheWVkTWVtbygnbWk0JyxnLCgpPT57Y29uc3Qge3ksYix0b3RhbH09Zyxzb2w9W107Zm9yKGxldCBGPTM1O0Y8PTcwO0YrKylmb3IobGV0IEI9MTU7Qjw9MzQ7QisrKWZvcihsZXQgWT1iKzE7WTxCO1krKyl7Y29uc3QgTT0yKkI7aWYoTT49Riljb250aW51ZTtpZihGK00rQitZPT09TStCK1krMyp5JiYyKihGLWIpPT09MyooQitZLTIqYikmJkYrTStCK1krNCooRi1NKT09PXRvdGFsKXNvbC5wdXNoKFtGLFldKTt9bXVzdChzb2wubGVuZ3RoPT09MSwnNOS6uuWutuaXj+OBruW5tOS7pOOBjOS4gOaEj+OBp+OBquOBhCcpO3JldHVybiBzb2xbMF07fSk7fSxcbiBwcjUoe2EsYixjfSl7bGV0IGFsbD0wLGZhY2luZz0wO2ZvcihsZXQgdD0xO3Q8PTEwMDAwMDt0Kyspe2NvbnN0IEE9dCVhLEI9KC10JWIrYiklYixDPXQlYztpZighZmFjaW5nJiZBPT09MCYmQyoyPT09YylmYWNpbmc9dDtpZighYWxsJiYhQSYmIUImJiFDKWFsbD10O2lmKGFsbCYmZmFjaW5nKWJyZWFrO31tdXN0KGFsbCYmZmFjaW5nLCfnn6LljbDjgYzjgZ3jgo3jgo/jgarjgYQnKTtyZXR1cm4gW2FsbCxmYWNpbmddO30sXG4gcHI2KGcpe2NvbnN0IHt5ZW4sbGVmdCxkb2xsYXIsY2hhbmdlLGV1cm8sc3BlbmR9PWc7Y29uc3QgZm91bmQ9W107Zm9yKGxldCByYXRlPTE7cmF0ZTw9MzAwO3JhdGUrKyl7Y29uc3QgdXNkPXJhdGUqZXVyby9jaGFuZ2UsaW5pdGlhbD1NYXRoLmZsb29yKCh5ZW4rMWUtOCkvdXNkKSxjYXNoPXllbi1pbml0aWFsKnVzZDtpZihpbml0aWFsPGRvbGxhcitjaGFuZ2UpY29udGludWU7Y29uc3QgdXNkTGVmdD1pbml0aWFsLWRvbGxhci1jaGFuZ2UsZXVMZWZ0PWV1cm8tc3BlbmQsZmluYWw9Y2FzaCt1c2RMZWZ0KnVzZCtldUxlZnQqcmF0ZTtpZihhdE5lYXIoZmluYWwsbGVmdCkpZm91bmQucHVzaChyYXRlKTt9bXVzdChmb3VuZC5sZW5ndGg9PT0xLCfkuqTmj5vjg6zjg7zjg4jjgYzkuIDmhI/jgafjgarjgYQnKTtyZXR1cm4gZm91bmQ7fSxcbiB0cjcoZyl7Y29uc3Qge2QsYixhLHJ1bn09ZyxBPUYoYStiLGQrYStiKSxCPUYoYixkK2IpLEM9TigxKSx2cz1pcmF0aW8oW0EsQixDXSksW3ZhLHZiLHZjXT12cyx0MD0oZCthK2IpKjYwO2NvbnN0IHBvcz0odixzKT0+dipzO211c3QodmMqYj09PXZiKihkK2IpJiZ2YyooYStiKT09PXZhKihkK2ErYiksJ+i/veOBhOOBpOOBj+aZguWIu+OBjOmBleOBhicpO2NvbnN0IHR1cm49dmEqdDA7bGV0IHQxPXNjYW4ocz0+dHVybi12Yyoocy10MCk9PT12YipzLHQwLHQwKzIwMCo2MCk7bXVzdCh0MSwn5byV44GN6L+U44GX44GfQ+OBjELjgavkvJrjgo/jgarjgYQnKTtjb25zdCB4MT12Yip0MSx0Mj1zY2FuKHM9PngxK3ZjKihzLXQxKT09PXZhKnMsdDEsdDErMzAwKjYwKTttdXN0KHQyLCdB44GoQ+OBjOWQjOaZguOBq+WIsOedgOOBl+OBquOBhCcpO2NvbnN0IHBhdGg9dmMqKHQwLWQqNjApK3ZjKih0MS10MCkrdmMqKHQyLXQxKTtyZXR1cm4gW3ZzLCh0MS10MCkvNjAscnVuKnZhKnQyL3BhdGhdO30sXG4gc2g2KHthLFAsVSxkfSl7Y29uc3QgTD1hKlAqVSx2YT1ML2EsdmI9dmEtTC9QLHZjPXZiLUwvVTttdXN0KHZjPjAsJ0PjgYzli5XjgYvjgarjgYQnKTtsZXQgbGFwPTAsYWM9MCxhbGw9MCxkZWxheT0wO2ZvcihsZXQgcz0xO3M8PTUwMDA7cysrKXtjb25zdCBBPXZhKnMlTCxCPXZiKnMlTCxDPXZjKnMlTDtpZighbGFwJiZCPT09MClsYXA9cztpZighYWMmJkE9PT1DKWFjPXM7aWYoIWFsbCYmQT09PUImJkI9PT1DKWFsbD1zO2lmKCFkZWxheSYmQT09PUMmJigocytkKSp2YS0ocytkKSp2YiklTD09PTApZGVsYXk9cztpZihsYXAmJmFjJiZhbGwmJmRlbGF5KWJyZWFrO31yZXR1cm4gW2xhcCxhYyxhbGwsZGVsYXldO30sXG4gb3U0KHt0fSl7Y29uc3QgZm91bmQ9W107Zm9yKGxldCBwPTE7cDw9MTI7cCsrKWZvcihsZXQgcT1wKzE7cTw9MTI7cSsrKXtpZihnbihwLHEpIT09MSljb250aW51ZTtjb25zdCB0bT0xLyhxLXApLHg9Zm9sZFBhdGgocCp0bSwxKSx5PWZvbGRQYXRoKDEtcSp0bSwxKTtpZihhdE5lYXIoeCwuNSkmJmF0TmVhcih4LHkpJiZ0bT4zLyhwK3EpJiZ0bTw1LyhwK3EpKWZvdW5kLnB1c2goW3AscV0pO31tdXN0KGZvdW5kLmxlbmd0aD09PTEsJ+S4reWkrui/veOBhOOBk+OBl+OBruavlOOBjOS4gOaEj+OBp+OBquOBhCcpO2NvbnN0IFtwLHFdPWZvdW5kWzBdLEw9KHArcSkqdCo2MDtsZXQgaGVhZG9ucz1bXSxvdmVydGFrZXM9W107Zm9yKGxldCBzPTE7czw9TCoyO3MrKyl7Y29uc3QgeD1mb2xkUGF0aChwKnMsTCkseT1mb2xkUGF0aChMLXEqcyxMKTtpZih4IT09eXx8eD09PTB8fHg9PT1MKWNvbnRpbnVlO2NvbnN0IGR4PWZvbGRQYXRoKHAqKHMrLjAxKSxMKS14LGR5PWZvbGRQYXRoKEwtcSoocysuMDEpLEwpLXk7aWYoZHgqZHk8MCloZWFkb25zLnB1c2gocyk7ZWxzZSBpZihNYXRoLmFicyhkeSk+TWF0aC5hYnMoZHgpKW92ZXJ0YWtlcy5wdXNoKHMpO2lmKGhlYWRvbnMubGVuZ3RoPj0yJiZvdmVydGFrZXMubGVuZ3RoPj0yKWJyZWFrO31tdXN0KGF0TmVhcihvdmVydGFrZXNbMF0qcCVMLEwvMiksJ+WIneOCgeOBrui/veOBhOOBk+OBl+OBjOS4reWkruOBp+OBquOBhCcpO3JldHVybiBbW3AscV0sKGhlYWRvbnNbMV0taGVhZG9uc1swXSkvNjAsKG92ZXJ0YWtlc1sxXS1vdmVydGFrZXNbMF0pLzYwXTt9LFxuIG91NShnKXtjb25zdCB7RCxkfT1nO2xldCBmaXJzdEE7Zm9yKGxldCBzPTE7czwzNjAwO3MrKyl7Y29uc3QgYj1zKjcvNDtpZihhdE5lYXIoYi1zLGQqNjApKXtmaXJzdEE9czticmVhazt9fW11c3QoZmlyc3RBLCdC5Yiw552A5pmC5Yi744GM5rGC44G+44KJ44Gq44GEJyk7Y29uc3QgZmlyc3RCPWZpcnN0QSo3LzQscG9zaXRpb249KHMsb3V0KT0+e2NvbnN0IGN5Y2xlPW91dCoxLjUscmVtPXMlY3ljbGU7cmV0dXJuIHJlbTw9b3V0P0QqcmVtL291dDpELTIqRCoocmVtLW91dCkvb3V0O307bGV0IG1lZXQ9MCxvdmVyPTAsYm90aD0wO2ZvcihsZXQgcz0xO3M8PWZpcnN0QSoxMDtzKyspe2NvbnN0IEE9cG9zaXRpb24ocyxmaXJzdEEpLEI9cG9zaXRpb24ocyxmaXJzdEIpO2lmKGF0TmVhcihBLEIpKXtpZighbWVldCYmIWF0TmVhcihBLDApJiYhYXROZWFyKEEsRCkpbWVldD1zO2lmKCFvdmVyJiYhYXROZWFyKEEsMCkmJiFhdE5lYXIoQSxEKSl7Y29uc3QgdkE9cG9zaXRpb24ocysuMDAxLGZpcnN0QSktQSx2Qj1wb3NpdGlvbihzKy4wMDEsZmlyc3RCKS1CO2lmKHZBKnZCPjAmJk1hdGguYWJzKHZBKT5NYXRoLmFicyh2Qikpb3Zlcj1zO319aWYoIWJvdGgmJmF0TmVhcihBLEQpJiZhdE5lYXIoQixEKSlib3RoPXM7fW11c3QobWVldCYmb3ZlciYmYm90aCwn5b6A5b6p44Gu44Kk44OZ44Oz44OI44GM6KaL44Gk44GL44KJ44Gq44GEJyk7cmV0dXJuIFtmaXJzdEEvNjAsbWVldC82MCxvdmVyLzYwLGJvdGgvNjBdO30sXG4gaHI1KGcpe3JldHVybiBkZWxheWVkTWVtbygnaHI1JyxnLCgpPT57Y29uc3Qge0Qsb3V0LGJhY2ssZix1LGR9PWcsc29sPVtdO2ZvcihsZXQgRj0xO0Y8RCoxMDtGKyspZm9yKGxldCBVPTE7VTxEKjEwLUY7VSsrKXtjb25zdCBWPU1hdGgucm91bmQoRCoxMCktRi1VO2lmKGF0TmVhcigoRi9mK1UvdStWL2QpKjYsb3V0KSYmYXROZWFyKChGL2YrVS9kK1YvdSkqNixiYWNrKSlzb2wucHVzaChbRi8xMCxVLzEwLFYvMTBdKTt9bXVzdChzb2wubGVuZ3RoPT09MSwn5Z2C6YGT44Gu6Led6Zui44GM5LiA5oSP44Gn44Gq44GEJyk7Y29uc3RbRixVLFZdPXNvbFswXSxkaXN0PTIqKFUrViksdGltZT1VL3UrVi9kK1YvdStVL2Q7cmV0dXJuIFtkaXN0L3RpbWUsRixVXTt9KTt9LFxuIHR1NSh7TCxLLHQscCxxLGt9KXtjb25zdCBzb2w9W107Zm9yKGxldCBmcmVpZ2h0PTE7ZnJlaWdodDw9MTAwO2ZyZWlnaHQrKylmb3IobGV0IGV4cD1mcmVpZ2h0KzE7ZXhwPD0xNTA7ZXhwKyspe2NvbnN0IHJlYXJBdFN0YXJ0PS1LLGZyZWlnaHRGcm9udD1MO2NvbnN0IGVuZFJlYXI9cmVhckF0U3RhcnQrZXhwKnQsZW5kRnJvbnQ9ZnJlaWdodEZyb250K2ZyZWlnaHQqdDtpZihlbmRSZWFyIT09ZW5kRnJvbnQpY29udGludWU7Y29uc3QgdDI9ayp0O2lmKGF0TmVhcigtSytleHAqdDIsTCtmcmVpZ2h0KigxK3AvcSkqdDIpKXNvbC5wdXNoKFtmcmVpZ2h0KjMuNixleHAqMy42XSk7fW11c3Qoc29sLmxlbmd0aD09PTEsJ+WIl+i7iuOBrumAn+OBleOBjOS4gOaEj+OBp+OBquOBhCcpO3JldHVybiBzb2xbMF07fSxcbiB0dTYoe0wsRCx4LFR9KXtjb25zdCBzb2w9W107Zm9yKGxldCB2PTE7djw9MTIwO3YrKyl7bGV0IGVsYXBzZWQ9MCxmcm9udD0wO2VsYXBzZWQrPXgvdjtmcm9udD14O2VsYXBzZWQrPShEK0wtZnJvbnQpLyh2LzIpO2Zyb250PUQrTDtpZihhdE5lYXIoZWxhcHNlZCxUKSYmYXROZWFyKGZyb250LUwsRCkpc29sLnB1c2godiozLjYpO31tdXN0KHNvbC5sZW5ndGg9PT0xLCfmuJvpgJ/liJfou4rjga7pgJ/jgZXjgYzkuIDmhI/jgafjgarjgYQnKTtyZXR1cm4gc29sO30sXG4gcnk0KHtELGEsYixwLHEscn0pe2NvbnN0IHNvbD1bXTtmb3IobGV0IGk9MTtpPDMqRC9hO2krKyl7Y29uc3QgZmxvdz1pLzMsc3RpbGw9RC9hLWZsb3c7aWYoYXROZWFyKChzdGlsbCpxL3ArZmxvdykqYixEKSl7Y29uc3Qgdj1zdGlsbCpyL3ArZmxvdztzb2wucHVzaChbdixEL3YqNjBdKTt9fW11c3Qoc29sLmxlbmd0aD09PTEsJ+a1geawtOOBrumAn+OBleOBjOS4gOaEj+OBp+OBquOBhCcpO3JldHVybiBzb2xbMF07fSxcbiByeTUoe3YscCxxLGRvd24sdXB9KXtjb25zdCBzb2w9W107Zm9yKGxldCBmbG93PTE7Zmxvdzx2KnAvcTtmbG93Kyspe2xldCBwb3M9KHYrZmxvdykqZG93bjtjb25zdCBEPXBvcztwb3MtPSh2KnAvcS1mbG93KSp1cDtpZihhdE5lYXIocG9zLDApKXNvbC5wdXNoKFtmbG93LERdKTt9bXVzdChzb2wubGVuZ3RoPT09MSwn5pWF6Zqc44GX44Gf6Ii544Gu6YCf44GV44GM5LiA5oSP44Gn44Gq44GEJyk7cmV0dXJuIHNvbFswXTt9LFxuIHVnNSh7bSxkLHAscX0pe2xldCBzb2w9W107Zm9yKGxldCBiZWx0MTA9MTtiZWx0MTA8PTUwMDtiZWx0MTArKyl7Y29uc3QgYmVsdD1iZWx0MTAvMTAsTD0ocCtiZWx0KSoobStkKTtpZihhdE5lYXIoKHArYmVsdCkqbSxMLXEqbSkpc29sLnB1c2goW0wvcSxMLyhxK2JlbHQpXSk7fW11c3Qoc29sLmxlbmd0aD09PTEsJ+atqemBk+OBrumAn+OBleOBjOS4gOaEj+OBp+OBquOBhCcpO3JldHVybiBzb2xbMF07fSxcbiB1ZzYoe20sbixELFQscCxxLGZ9KXtjb25zdCByYXRpb3M9W107Zm9yKGxldCB3PTE7dzw9MzA7dysrKWZvcihsZXQgYj0xO2I8PTMwO2IrKyl7aWYoZ24odyxiKSE9PTEpY29udGludWU7Y29uc3QgTD0odytiKSoobStuKS93LG1lZXRUaW1lPW0vdztpZihhdE5lYXIoKHcrYikqbWVldFRpbWUsTC1iKm1lZXRUaW1lKSlyYXRpb3MucHVzaChbdyxiXSk7fW11c3QocmF0aW9zLmxlbmd0aD09PTEsJ+atqeOBj+mAn+OBleOBqOatqemBk+OBruavlOOBjOS4gOaEj+OBp+OBquOBhCcpO2NvbnN0W3csYl09cmF0aW9zWzBdLGxlbmd0aHM9W107Zm9yKGxldCBMPTE7TDw9MTAwMDA7TCsrKWlmKGF0TmVhcihML2ItTC8odytiKSxEKSlsZW5ndGhzLnB1c2goTCk7bXVzdChsZW5ndGhzLmxlbmd0aD09PTEsJ+atqemBk+OBrui3nembouOBjOS4gOaEj+OBp+OBquOBhCcpO2NvbnN0IEw9bGVuZ3Roc1swXSxicm9rZW49W107Zm9yKGxldCBzPTE7czxUO3MrKylpZihhdE5lYXIoKHcqcC9xK2IvZikqcysodytiKSooVC1zKSxMKSlicm9rZW4ucHVzaChzKTttdXN0KGJyb2tlbi5sZW5ndGg9PT0xLCfmlYXpmpzjga7mmYLplpPjgYzkuIDmhI/jgafjgarjgYQnKTtyZXR1cm4gW0wvKHcrYiksYnJva2VuWzBdXTt9LFxuIGphMygpe2NvbnN0IGVzPUFycmF5LmZyb20oe2xlbmd0aDo2fSwoXyxpKT0+W2ksKGkrMSklNl0pLGFsbD1icnV0ZUNvbG9ycyg2LDQsZXMsYT0+bmV3IFNldChhKS5zaXplPT09NCk7cmV0dXJuIFthbGwuZmlsdGVyKGE9PmEuZmlsdGVyKHg9Png9PT0wKS5sZW5ndGg9PT0zKS5sZW5ndGgsYWxsLmZpbHRlcihhPT5hLmZpbHRlcih4PT54PT09MCkubGVuZ3RoPT09MiYmYS5maWx0ZXIoeD0+eD09PTEpLmxlbmd0aD09PTIpLmxlbmd0aCxhbGwubGVuZ3RoXTt9LFxuIGphNCh7Y30pe2NvbnN0IGZpcnN0PWJydXRlQ29sb3JzKDQsYyxbWzAsMV0sWzEsMl0sWzIsM10sWzMsMF1dLCgpPT50cnVlKS5sZW5ndGgsc2Vjb25kPWJydXRlQ29sb3JzKDYsYyxbWzAsMV0sWzEsMl0sWzMsNF0sWzQsNV0sWzAsM10sWzEsNF0sWzIsNV1dLGE9Pm5ldyBTZXQoYSkuc2l6ZT09PWMpLmxlbmd0aDtyZXR1cm4gW2ZpcnN0LHNlY29uZF07fSxcbiBqYTUoKXtjb25zdCBlcz1bWzAsMV0sWzAsMl0sWzAsM10sWzAsNF0sWzEsMl0sWzIsM10sWzMsNF0sWzQsMV1dO3JldHVybiBbYnJ1dGVDb2xvcnMoNSw1LGVzLGE9Pm5ldyBTZXQoYSkuc2l6ZT09PTUsdHJ1ZSksYnJ1dGVDb2xvcnMoNSwzLGVzLGE9Pm5ldyBTZXQoYSkuc2l6ZT09PTMsdHJ1ZSldO30sXG4gd2Q3KHtuLHB9KXtjb25zdCBhPVtdLHBsYXRlcz1uZXcgU2V0KCk7bGV0IGxhYmVsbGVkPTA7ZnVuY3Rpb24gcmVjKCl7aWYoYS5sZW5ndGg9PT1uKXtsYWJlbGxlZCsrO3BsYXRlcy5hZGQoQXJyYXkuZnJvbSh7bGVuZ3RoOnB9LChfLGkpPT5hLmZsYXRNYXAoKHYsayk9PnY9PT1pP1trXTpbXSkuam9pbignLicpKS5zb3J0KCkuam9pbignfCcpKTtyZXR1cm47fWZvcihsZXQgaT0wO2k8cDtpKyspe2EucHVzaChpKTtyZWMoKTthLnBvcCgpO319cmVjKCk7cmV0dXJuIFtwbGF0ZXMuc2l6ZSxsYWJlbGxlZF07fSxcbiByZDUoKXtyZXR1cm4gW3NvbGlkUm91dGVzKHRydWUpXTt9LHJkNigpe3JldHVybiBbc29saWRSb3V0ZXMoZmFsc2UsWzEsMSwxXSksc29saWRSb3V0ZXMoZmFsc2UsbnVsbCxbWzEsMSwxXSxbMiwxLDFdXSldO30sXG4gemYyKCl7Y29uc3QgcHM9W1swLDBdLFswLDJdLFsyLDJdLFsyLDBdLFswLDFdLFsxLDJdLFsyLDFdLFsxLDBdXTtsZXQgaXNvPTAsdHJpPTA7Zm9yKGxldCBpPTA7aTw4O2krKylmb3IobGV0IGo9aSsxO2o8ODtqKyspZm9yKGxldCBrPWorMTtrPDg7aysrKXtjb25zdFtBLEIsQ109W3BzW2ldLHBzW2pdLHBzW2tdXTtpZigoQlswXS1BWzBdKSooQ1sxXS1BWzFdKT09PShCWzFdLUFbMV0pKihDWzBdLUFbMF0pKWNvbnRpbnVlO3RyaSsrO2NvbnN0IGRzPVtbQSxCXSxbQSxDXSxbQixDXV0ubWFwKChbYSxiXSk9PihhWzBdLWJbMF0pKioyKyhhWzFdLWJbMV0pKioyKS5zb3J0KChhLGIpPT5hLWIpO2lmKGRzWzBdPT09ZHNbMV0mJmRzWzBdK2RzWzFdPT09ZHNbMl0paXNvKys7fXJldHVybiBbaXNvLHRyaV07fSxcbiB6ZjUoKXtsZXQgY250PTA7Y29uc3QgdGlsZT0oeCx5KT0+eD49MCYmeDw0JiZ5Pj0wJiZ5PDQmJih5PDN8fHg9PT0xfHx4PT09Mik7Zm9yKGxldCB4PTA7eDw0O3grKylmb3IobGV0IFg9eCsxO1g8PTQ7WCsrKWZvcihsZXQgeT0wO3k8NDt5KyspZm9yKGxldCBZPXkrMTtZPD00O1krKyl7bGV0IG9rPXRydWU7Zm9yKGxldCB1PXg7dTxYO3UrKylmb3IobGV0IHY9eTt2PFk7disrKWlmKCF0aWxlKHUsdikpb2s9ZmFsc2U7aWYob2spY250Kys7fXJldHVybiBbY250XTt9XG59KTtcblxuIl0sIm1hcHBpbmdzIjoiQUFBQTtBQUNBQSxNQUFNLENBQUNDLE1BQU0sQ0FBQ0MsSUFBSSxFQUFDO0VBQ2pCQyxHQUFHLEVBQUMsQ0FBQyxFQUFFLEVBQUMsRUFBRSxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLEVBQUUsRUFBQyxHQUFHLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMsR0FBRyxFQUFDLEdBQUcsRUFBQyxHQUFHLEVBQUMsR0FBRyxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLEVBQUUsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxLQUFLLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUMsQ0FBQyxFQUFDLENBQUMsRUFBQyxDQUFDLENBQUMsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxDQUFDLEVBQUMsR0FBRyxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLENBQUMsRUFBRSxFQUFDLEVBQUUsQ0FBQyxFQUFDLENBQUMsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxHQUFHLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUMsRUFBRSxFQUFDLEVBQUUsRUFBQyxFQUFFLEVBQUMsQ0FBQyxDQUFDLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMsRUFBRSxFQUFDLEVBQUUsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxJQUFJLEVBQUMsR0FBRyxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLEdBQUcsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxDQUFDLENBQUMsRUFBQyxDQUFDLEVBQUMsQ0FBQyxDQUFDLEVBQUMsRUFBRSxHQUFDLENBQUMsRUFBQyxHQUFHLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMsRUFBRSxFQUFDLEVBQUUsRUFBQyxFQUFFLEVBQUMsRUFBRSxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLENBQUMsQ0FBQyxFQUFDLENBQUMsQ0FBQyxFQUFDLEVBQUUsRUFBQyxHQUFHLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMsQ0FBQyxFQUFDLEVBQUUsR0FBQyxDQUFDLEVBQUMsRUFBRSxFQUFDLEVBQUUsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxJQUFJLEVBQUMsRUFBRSxFQUFDLElBQUksQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxFQUFFLEVBQUMsS0FBSyxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLEVBQUUsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxDQUFDLEVBQUMsR0FBRyxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLENBQUMsRUFBQyxFQUFFLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMsR0FBRyxFQUFDLEdBQUcsQ0FBQztFQUFDQyxHQUFHLEVBQUMsQ0FBQyxFQUFFLEVBQUMsRUFBRSxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLEVBQUUsRUFBQyxFQUFFLEVBQUMsR0FBRyxDQUFDO0VBQUNDLEdBQUcsRUFBQyxDQUFDLEVBQUUsRUFBQyxFQUFFLENBQUM7RUFBQ0MsR0FBRyxFQUFDLENBQUMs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

// 平面図形は座標・円弧の境界による独立検算を追加する。
const 平面検算 = require('./std_heimen_check.js');
Object.assign(BOOK, 平面検算.BOOK);
Object.assign(SOLVE, 平面検算.SOLVE);
平面検算.verifyRegressions(G);

function same(a, b){
  if(Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  return Math.abs(a - b) < 1e-9;
}
function checkOne(t, seed){
  const p = G.make(t, seed);
  平面検算.verifyFigure(p);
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
const prefix = process.argv[3] || '';
const selected = G.ORDER.filter(t => t.startsWith(prefix));
const extraBooks = BOOK3.filter(x => x.t.startsWith(prefix));
must(selected.length > 0, 'ひな形の記号の頭に一致するものがない: ' + prefix);
let bad = 0, cnt = 0;
for(const t of selected){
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
    try { const p = checkOne(t, (s * 2654435761) >>> 0); seen.add(JSON.stringify(p.g)); if(!G.TPL[t].fixed) cnt++; else must(same(p.subs.map(x=>x.v),BOOK[t]) && JSON.stringify(p.g)===JSON.stringify(G.TPL[t].book), "原本の数がたねで変わった"); }
    catch(e){ console.log(`✗ ${t} たね${s}: ${e.message}`); bad++; if(bad > 20) process.exit(1); }
  }
  console.log(`${t}　${G.TPL[t].name}：${n}問 OK（${G.TPL[t].fixed ? "原本の数" : "ちがう数 " + seen.size + "通り"}）`);
}
for(const x of extraBooks){
  try {
    const q = G.TPL[x.t].build(x.g); must(q, '作れない');
    must(same(SOLVE[x.t](x.g, q), x.ans), `冊子と合わない ${JSON.stringify(SOLVE[x.t](x.g, q))}`);
    must(same(q.subs.map(s => s.v), x.ans), 'std_gen の答えが冊子と合わない');
  } catch(e){ console.log(`✗ ${x.t} ${x.src}: ${e.message}`); bad++; }
}
if(bad){ console.log(`検算で ${bad} 件まちがい`); process.exit(1); }
console.log(`検算OK：原本${selected.length + selected.filter(t => G.TPL[t].book2).length + extraBooks.length}問が解答冊子と一致・数値替え${cnt}問・原本の数固定${selected.filter(t=>G.TPL[t].fixed).length}種類×${n}たね`);
