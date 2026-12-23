'use strict';
/* 夏期第3回の検算：問題文の状況をそのまま再現する（生成側の式は使わない） */
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const num = v => { if (typeof v === 'number') return v; const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(v); if (!m) return NaN; let [p, q] = [+m[2], +m[3]], a = p, b = q; while (b) [a, b] = [b, a % b]; return a === 1 && p < q ? +(m[1] || 0) + p / q : NaN; };
const bis = (f, lo, hi) => { const s = f(lo) < 0; if ((f(hi) < 0) === s) throw Error('答えの範囲に解が無い'); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if ((f(m) < 0) === s) lo = m; else hi = m; } return (lo + hi) / 2; };
const cmp = (exp, got) => { const e = []; exp.flat().forEach((x, i) => { const y = got.flat()[i]; if (typeof x === 'string' ? x !== y : !near(x, num(y))) e.push(`${i + 1}番目：再現 ${x}・答え ${y}`); }); if (exp.flat().length !== got.flat().length) e.push('答えの個数'); return e; };

function w0(g) {   // 細かい時刻ごとに2人の位置を進め、となりあう・重なる瞬間を数える
  const M = 4000, v1 = g.a, v2 = g.b - 0.5; let c = 0, prev = 0;
  for (let i = 1; i <= M; i++) { const t = i / M, gap = v1 * t + v2 * t, k = Math.floor(gap + 1e-9); c += k - prev; prev = k; }
  const R = 3, H = 7, len = 2 * Math.PI * R * g.c, r2 = len / Math.PI / 2, w = (r, h, d) => Math.PI * r * r * h * d;
  return [c, w(r2, H * g.h, g.db) / w(R, H, g.da)];
}
function a1(g) {
  // 速さを決めて1日の動きを再現し、追いつく時刻と地点が問題文と合う速さを探す
  const run = (v, w) => { const back = g.D / w, pos = t => v * (t - g.s); const t = bis(x => w * (x - back) - pos(x), back, 1000); return [t, pos(t)]; };
  let hit = [];
  for (let v = 40; v <= 120; v += 5) for (let w = 125; w <= 400; w += 5) { let r; try { r = run(v, w); } catch (e) { continue; } if (near(r[0], g.m, 1e-5) && near(r[1], g.x, 1e-3)) hit.push([v, w]); }
  if (hit.length !== 1) throw Error('速さが1通りに決まらない ' + hit.length);
  const [v, w] = hit[0], meet = bis(t => v * t + w * t - g.D, 0, 1000), ok = [];
  for (let i = 1; i <= 6; i++) { const p = i * g.e; if (p >= g.D) throw Error('お店が家より遠い'); const pass = (g.D - p) / w; if (p / v < pass && pass < p / v + g.s) { ok.push('アイウエオカ'[i - 1]); if (p >= g.x) throw Error('追いつかれた地点より先のお店'); } if (near(p / v, pass, .05) || near(p / v + g.s, pass, .05)) throw Error('境目に近いお店'); }
  if (!ok.length || ok.length === 6) throw Error('選ぶお店の数');
  return [[v, w], v * meet, ok.join('，')];
}
function b2(g) {
  const s1 = [], all = [];
  for (let A = 1; A <= 100; A++) for (let B = 1; B < g.A; B++) if (A * B + (A + 1) * (g.A - B) === 100) s1.push([A, B, A + 1, g.A - B]);
  for (let E = 1; E <= 100; E++) for (let F = 1; F < g.M; F++) for (let H = 1; F + H < g.M; H++) { const J = g.M - F - H; if (E * F + (E + 1) * H + (E + 3) * J === 100) all.push([F, H, J]); }
  if (s1.length !== 1 || !all.length) throw Error('(1)が1通りでない、または(2)が無い');
  const mx = Math.max(...all.map(x => x[2])), top = all.filter(x => x[2] === mx); if (top.length !== 1) throw Error('(2)のJ最大が1通りでない');
  return [s1[0], top[0]];
}
function c3(g) {   // 分けた食塩水の重さを仮に決め、水を加えた条件に合う濃さで食塩も加えてみる
  const conc = X => bis(p => p - p * X / (X + g.m) - g.a, 0, 100), rise = X => { const p = conc(X); return (p * X / 100 + g.m) / (X + g.m) * 100 - p; };
  const X = bis(x => rise(x) - g.b, 1e-3, 100 * g.m / g.a - g.m - 1e-3), p = conc(X), salt = p * X / 100, W = X + g.m;
  if (p <= 0 || (salt + g.m) / W * 100 > 26.4) throw Error('食塩がとけきらない濃さ');
  const C = salt / W * 100, D = (salt + g.m) / W * 100, E = (2 * salt + g.m) / (2 * W) * 100;
  return [D - C, 2 * X, [Math.abs(E - p), E > p ? '高くなる' : '低くなる']].map(x => Array.isArray(x) ? [+x[0].toFixed(7), x[1]] : +x.toFixed(5));
}
function t1(g) {
  // バスの速さを b とすると旧道の長さが決まる。新道の長さから一郎君の速さを2区間で測り、同じになる b を探す
  const f = b => { const apc = b * g.c / 60, cqb = b * (g.t + g.w) / 60; return [g.k * apc / (g.t / 60), (cqb - g.d) / (g.e / 60), g.k * apc + cqb - g.d]; };
  const b = bis(x => f(x)[0] - f(x)[1], 0.01, 500), [v, , L] = f(b);
  let r; for (let q = 1; q < 100 && !r; q++) { const p = v / b * q; if (near(p, Math.round(p), 1e-7) && p > .5) r = [Math.round(p), q]; }
  if (b > 60 || v > 20) throw Error('速さが現実的でない');
  return [r, v, L];
}
function t2(g) {   // 1人ずつの点の合計で考え、不合格者の下がり方が合う差を探す
  const A = 300, F0 = g.S - g.P, add = (g.P + g.u) * (A - g.f) - g.P * A, down = z => (A - z) - ((A - z) * F0 - add) / (F0 - g.u);
  const z = bis(x => down(x) - g.r, 0, 299); if (add / g.u >= A - g.f || add / g.u <= A - z) throw Error('繰り上がりの人の平均点の位置');
  return [z];
}
const F = { k3w0: w0, k3a1: a1, k3b2: b2, k3c3: c3, k3t1: t1, k3t2: t2 };
module.exports = Object.fromEntries(Object.entries(F).map(([k, f]) => [k, { verify(g, a) { try { return cmp(f(g), a); } catch (e) { return [e.message]; } } }]));
// 解答冊子の答え（書き写し）
Object.entries({ k3w0: [17, '2 7/130'], k3a1: [[90, 210], 540, 'ウ，エ，オ'], k3b2: [[3, 16, 4, 13], [8, 3, 15]], k3c3: [2.5, 780, [1, '高くなる']], k3t1: [[1, 4], 9, 11.4], k3t2: [34] }).forEach(([k, b]) => { module.exports[k].book = b; });
