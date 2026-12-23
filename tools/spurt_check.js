/* 算数ラストスパートの検算（生成側とは別に、チャッピーが問題文だけから書いた「状況の再現」）
   node tools/spurt_check.js … 原本の数は解答冊子の答えと一致、数値替えは選ぶ数すべてを再現して確かめる
   大問を足すときは、verify と enumerate の両方に、公式を使わない再現のやり方で足す */
'use strict';

// CommonJS / no dependencies. Coordinates and distances use the given units.
const EPS = 1e-6;
const near = (a, b) => Math.abs(a - b) <= EPS;
const finite = x => typeof x === 'number' && Number.isFinite(x);
const tenth = x => near(x * 10, Math.round(x * 10));
const clean = x => Math.round(x * 10) / 10;

// Follow a traveller from P=0 to Q=L and back, stopping at P.
function position(L, speed, time) {
  const distance = speed * time;
  if (distance <= L) return distance;
  return Math.max(0, L - (distance - L));
}

function bisect(fn, lo, hi) {
  let flo = fn(lo);
  for (let i = 0; i < 75; i++) {
    const mid = (lo + hi) / 2;
    const fm = fn(mid);
    if (fm === 0) return mid;
    if ((flo < 0) === (fm < 0)) { lo = mid; flo = fm; }
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// Normalize Taro's return time to 1. Find the actual crossing event.
function race(L, ratio) {
  const taro = t => position(L, 2 * L, t);
  const jiro = t => position(L, 2 * L * ratio, t);
  const meeting = bisect(t => taro(t) - jiro(t), 0.5, 1);
  return { x: L - taro(meeting), d: jiro(1), left: L - jiro(0.5) };
}

// Recover the unreported course length and speed from two observed positions.
// Both searches call the motion model; no school-solution formulas are used.
function recoverRace(g) {
  const atLength = L => {
    const ratio = bisect(r => position(L, 2 * L * r, 1) - g.d, 0.5, 1);
    return { ratio, ...race(L, ratio) };
  };
  const lo = Math.max(g.d, g.x);
  let hi = lo * 2;
  const f = L => atLength(L).x - g.x;
  if (f(lo) <= 0) throw new Error('次郎が先にQを折り返す条件を満たすコースがありません');
  for (let i = 0; f(hi) > -1e-6 && i < 50; i++) hi *= 2; // 答えが上限ちょうどのときも広げる
  if (f(hi) >= 0) throw new Error('観測されたxとdを同時に満たすコースがありません');
  const L = bisect(f, lo, hi);
  const result = atLength(L);
  return [result.left, g.v * result.ratio, L];
}

const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
function reflect(p, a, b) {
  const u = sub(b, a), w = sub(p, a);
  const k = dot(w, u) / dot(u, u);
  return [a[0] + 2 * k * u[0] - w[0], a[1] + 2 * k * u[1] - w[1]];
}
function area(points) {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i], q = points[(i + 1) % points.length];
    sum += p[0] * q[1] - p[1] * q[0];
  }
  return Math.abs(sum) / 2;
}
function foldedSquare({ S, f }) {
  const A = [0, S], B = [0, 0], D = [S, S], F = [S, S - f];
  const G = reflect(D, A, F);
  // Locate E on BC by making the reflected B coincide with G.
  const e = bisect(x => reflect(B, A, [x, 0])[0] - G[0], 0, S);
  const E = [e, 0], reflectedB = reflect(B, A, E);
  if (Math.hypot(...sub(reflectedB, G)) > EPS) throw new Error('折り返したBとDが重なりません');
  return [Math.abs(area([A, B, F]) - area([A, G, F])),
    [area([A, B, E, G]), area([B, E, F])], area([A, E, F])];
}

// verify checks the stated situation and answers. Generation-only exclusions
// (not reusing original numbers) belong to enumerate, so originals can pass.
function verify(t, g, ans) {
  const errors = [];
  if (t !== 'a11' && t !== 'b11') return ['未知の問題種別です: ' + t];
  if (!g || typeof g !== 'object') return ['gは条件のオブジェクトにしてください'];
  if (!Array.isArray(ans) || ans.length !== 3) return ['ansは3問分の配列にしてください'];
  const compare = (value, expected, label) => {
    if (!finite(value) || !near(value, expected)) errors.push(`${label}: 入力 ${String(value)}、再現値 ${expected}`);
  };
  try {
    if (t === 'a11') {
      if (![g.v, g.x, g.d].every(x => finite(x) && x > 0)) return ['v,x,dは正の有限数にしてください'];
      const expected = recoverRace(g);
      expected.forEach((x, i) => compare(ans[i], x, `(${i + 1})`));
    } else {
      if (![g.S, g.f].every(finite) || !(g.S > 0 && g.f > 0 && g.f < g.S)) return ['0 < f < Sとなる有限数にしてください'];
      const expected = foldedSquare(g);
      compare(ans[0], expected[0], '(1)');
      compare(ans[2], expected[2], '(3)');
      const r = ans[1];
      if (!Array.isArray(r) || r.length !== 2 || !r.every(x => Number.isSafeInteger(x) && x > 0)) {
        errors.push('(2): 比は正の整数2つの配列にしてください');
      } else {
        if (!near(r[0] / r[1], expected[1][0] / expected[1][1])) errors.push('(2): 面積から測った比と一致しません');
        let a = r[0], b = r[1];
        while (b) [a, b] = [b, a % b];
        if (a !== 1) errors.push('(2): 最も簡単な整数比ではありません');
      }
    }
  } catch (e) { errors.push(e.message); }
  return errors;
}

function enumerate(t) {
  const out = [];
  if (t === 'a11') {
    for (let v = 9; v <= 20; v++) for (let u = 5; u <= 14 && u < v; u++) {
      if (u * 2 <= v) continue; // Jiro must turn before Taro returns.
      for (let n = 20; n <= 150; n++) {
        const L = n / 10, r = race(L, u / v);
        if (![r.x, r.d, r.left].every(tenth)) continue;
        if (near(r.left, 2) || u === 6 || near(L, 6)) continue;
        if (Math.abs(r.x - r.left) < 0.3 - EPS) continue;
        out.push({ v, x: clean(r.x), d: clean(r.d) });
      }
    }
  } else if (t === 'b11') {
    // DF が1辺の1/6〜1/2、4分の1以外。解説の途中の面積も測って、小数第1位までのもの
    for (let S = 8; S <= 40; S++) for (let k = 2; k <= 2 * S; k++) {
      const f = k / 2;
      if (f * 6 < S || f * 2 > S || f * 4 === S) continue;
      const a = foldedSquare({ S, f }), agf = S * S / 2 - a[0];
      if (![a[0], agf, S * S / 2, a[1][0], a[1][0] / 2, a[2]].every(tenth)) continue;
      let m = 0; for (let q = 1; q <= 9 && !m; q++) if (near(q * f / S, Math.round(q * f / S))) m = q; // 比 AB：FC の前の数が9以下
      if (m) out.push({ S, f });
    }
  } else throw new Error('未知の問題種別です: ' + t);
  return out;
}

module.exports = { verify, enumerate };

/* 回ごとの検算：spurt_check_r1.js〜 が { 大問名: { book:[冊子の答え], verify(g, ans) → 食い違いの配列 } } を持つ */
const CH = {
  a11: { book: [2, 6, 6], verify: (g, a) => verify('a11', g, a), all: () => enumerate('a11') },
  b11: { book: [150, [8, 3], 170], verify: (g, a) => verify('b11', g, a), all: () => enumerate('b11') },
};
for (const k of ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'k1', 'k2', 'k3', 'k4']) { let f; try { f = require.resolve(`./spurt_check_${k}.js`); } catch (e) { continue; } Object.assign(CH, require(f)); }

if (require.main === module) {
  const G = require('./spurt_gen.js'), J = JSON.stringify, only = process.argv[2];   // node tools/spurt_check.js a2 … 記号の頭で部分だけ
  let bad = 0;
  const ng = m => { bad++; if (bad <= 60) console.error('✗ ' + m); };
  const plain = h => h.replace(/<div class="sol">[\s\S]*?<!--sol--><\/div>/g, '').replace(/<[^>]+>/g, '');
  for (const t of Object.keys(G.TPL)) if (!G.KEYS.includes(t)) ng(`${t} が KEYS に無い`);
  for (const t of G.ORDER.filter(t => !only || t.startsWith(only))) {
    const d = G.TPL[t], c = CH[t], pool = d.fixed ? [d.book] : d.pool();
    if (!c) { ng(`${t}：検算が無い`); continue; }
    if (J(d.ans(d.book)) !== J(c.book)) ng(`${t}：原本の数で冊子の答えと一致しない ${J(d.ans(d.book))}（冊子 ${J(c.book)}）`);
    if (!['速さ', '割合と比', '数の性質', '規則性', '場合の数', '平面図形', '立体図形'].includes(d.field)) ng(`${t}：分野「${d.field}」は7つの中に無い`);
    if (!d.fixed && pool.length < 4) ng(`${t}：数値替えが ${pool.length} 通りしかない`);
    if (!d.fixed && pool.some(g => J(g) === J(d.book))) ng(`${t}：原本の数が入っている`);
    if (new Set(pool.map(g => J(g))).size !== pool.length) ng(`${t}：同じ数が2回入っている`);
    if (c.all && J(pool.map(x => J(x)).sort()) !== J(c.all().map(x => J(x)).sort())) ng(`${t}：選ぶ数の一覧が検算側と違う`);
    for (const g of d.fixed ? pool : [d.book, ...pool]) {
      const a = d.ans(g);
      if (a.length !== d.subs) ng(`${t}：小問の数 subs=${d.subs} と答えの数 ${a.length} が違う`);
      let e; try { e = c.verify(g, a); } catch (x) { e = ['検算が止まった ' + x.message]; }
      e.forEach(m => ng(`${t} ${J(g)}：${m}`));
      if (d.make(g).some(p => !p.length)) ng(`${t} ${J(g)}：白紙のページがある`);
      const all = d.make(g).flat().join(''), q = plain(all);
      for (const [k, x] of Object.entries(g)) if (!(d.hide || []).includes(k) && !q.includes(String(x))) ng(`${t} ${J(g)}：問題文に ${k}=${x} が無い`);
      const shown = [...all.matchAll(/<b class="av">([\s\S]*?)<\/b>/g)].map(m => m[1]);
      if (J(shown.filter(x => x !== '図')) !== J(a.flat().filter(x => x !== '図').map(G.disp))) ng(`${t} ${J(g)}：答えの枠 ${J(shown)} が答え ${J(a)} と違う`);
      if (/NaN|undefined|null|Infinity/.test(all) || /\d\.\d{4,}/.test(all.replace(/<[^>]+>/g, ' ')))   // 長い小数は、見える字だけ（図の座標は除く）
        ng(`${t} ${J(g)}：数の書き方がおかしい ${(/.{12}(NaN|undefined|null|Infinity|\d\.\d{4,})/.exec(all.replace(/\n/g, '')) || [''])[0]}`);
    }
    console.log(`${t} ${d.src} ${d.name}：原本一致・${d.fixed ? '原本の数のまま' : `数値替え ${pool.length} 通り`}`);
  }
  for (let i = 0; i < 300; i++) {
    const seed = (i * 7919 * 101) % 33554432, ts = [0, 1, 2].map(k => G.ORDER[(i + k) % G.ORDER.length]), c = G.encodeCode(seed, ts), r = G.decodeCode(c);
    if (!r || r.seed !== seed || J(r.items.map(x => x.t)) !== J(ts)) ng('番号が元にもどらない ' + c);
  }
  if (bad) { console.error(`検算で ${bad} 件の食い違い`); process.exit(1); }
  console.log(`検算はすべて通りました（${G.ORDER.length}題）`);
}
