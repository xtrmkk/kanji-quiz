'use strict';
/* 夏期第4回の検算：1つずつの操作・全部の書き出しで再現する（生成側の式は使わない） */
const num = v => { if (typeof v === 'number') return v; const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(v); return m ? +(m[1] || 0) + m[2] / m[3] : v; };
const cmp = (exp, got) => { const e = [], x = exp.flat(), y = got.flat(); if (x.length !== y.length) e.push('答えの個数'); x.forEach((v, i) => { if (v !== num(y[i])) e.push(`${i + 1}番目：再現 ${v}・答え ${y[i]}`); }); return e; };

const last = (m, s) => step(Array.from({ length: m }, (_, i) => (s - 1 + i) % m + 1))[0];
function step(q) { q = q.slice(); while (q.length > 1) { q.shift(); q.push(q.shift()); } return q; }   // 1個のぞき、1個後ろへ回す
function w0(g) {
  const st = []; for (let s = 1; s <= g.p; s++) if (step(Array.from({ length: g.p }, (_, i) => (s - 1 + i) % g.p + 1))[0] === g.t) st.push(s);
  if (st.length !== 1) throw Error('(2)が1通りでない');
  return [last(g.p, 1), st[0], step(Array.from({ length: g.q }, (_, i) => i + 1))[0], last(2 * g.p, 1), step(Array.from({ length: g.N }, (_, i) => i + 1))[0]];
}
// 弦：すべての組み合わせ方を作り、交わるものを後から捨てる
const pairs = p => !p.length ? [[]] : p.slice(1).flatMap((x, i) => pairs(p.slice(1).filter((_, j) => j !== i)).map(r => [[p[0], x], ...r]));
const cross = ([a, b], [c, d]) => { [a, b] = [Math.min(a, b), Math.max(a, b)]; const f = x => x > a && x < b; return f(c) !== f(d); };
const good = m => pairs(Array.from({ length: m }, (_, i) => i)).filter(q => q.every((x, i) => q.every((y, j) => j <= i || !cross(x, y))));
const G8 = good(8), G10 = good(10).length, key = q => q.map(([a, b]) => [Math.min(a, b), Math.max(a, b)].join('-')).sort().join(',');
function a1(g) {
  const c0 = key([[g.s, (g.s + 7) % 8]]), want = G8.filter(q => q.some(x => key([x]) === c0)).map(q => key(q.filter(x => key([x]) !== c0))).sort();
  const html = require('./spurt_gen.js').TPL.k4a1.make(g).flat().join(''), got = [...html.matchAll(/data-m="([^"]+)"/g)].map(m => key(m[1].split(',').map(z => z.split('-').map(Number)))).sort();
  if (want.join('/') !== got.join('/') || want.length !== 5) throw Error('①の図が書き出しと違う');
  return ['図', G8.length, G10];
}
function b2(g) {
  let x = 0, y = 0;
  for (let i = 1; i <= g.a; i++) for (let j = 1; j <= g.a; j++) if (i * j % g.M === 0) x++;
  for (let i = 1; i <= g.b; i++) if (i * i % g.M === 0) y++;
  let c = 0; for (let i = 1; i <= g.N; i++) { const s = i % g.M; for (let j = 1; j <= g.N; j++) if (i !== j && s * (j % g.M) % g.M === 0) c++; }
  return [x, y, c];
}
const F = { k4w0: w0, k4a1: a1, k4b2: b2 };
const BOOK = { k4w0: [16, 14, 2, 32, 2006], k4a1: ['図', 14, 42], k4b2: [21, 3, 1709268] };   // 解答冊子の答え（書き写し）
function c3(g) {
  const big = (e, m) => Number((1n << BigInt(e)) % BigInt(m)), m = g.p * g.q, R = m * g.r, a = [Array.from({ length: 7 }, (_, i) => big(i + 1, g.p)), big(g.E, g.p), big(g.E, g.q), big(g.E, m), big(g.E, R)];
  const html = require('./spurt_gen.js').TPL.k4c3.make(g)[2][1].replace(/<[^>]+>/g, ''), ch = html.split('，').map(Number);
  if (ch.length !== 8 || new Set(ch).size !== 8 || ch.filter(x => x < R && x % m === a[3]).length !== 1 || !ch.includes(a[4])) throw Error('選択肢から1つに決まらない ' + html);
  if ((a[2] - a[1]) % g.p || a[2] <= a[1]) throw Error('線分図の考え方が使えない');
  return a;
}
const Q = (() => { const G = (a, b) => b ? G(b, a % b) : a < 0n ? -a : a, r = (n, d) => { const g = G(n, d) || 1n; return [n / g, d / g]; }; return { add: (x, y) => r(x[0] * y[1] + y[0] * x[1], x[1] * y[1]), sub: (x, y) => r(x[0] * y[1] - y[0] * x[1], x[1] * y[1]), eq: (x, y) => x[0] * y[1] === y[0] * x[1] }; })();
const sq = [[0n, 1n]], bb = [[0n, 1n]]; for (let i = 1; i <= 300; i++) { const t = [1n, BigInt(i)]; sq.push(Q.add(sq[i - 1], t)); bb.push(i % 2 ? Q.add(bb[i - 1], t) : Q.sub(bb[i - 1], t)); }
function t1(g) {
  const one = f => { const o = []; for (let i = 1; i < 290; i++) if (f(i)) o.push(i); if (o.length !== 1) throw Error('整数が1つに決まらない ' + o); return o[0]; };
  let s = [1n, 1n]; for (let i = 2; i <= g.K; i *= 2) s = Q.add(s, bb[i]);
  return [one(i => Q.eq(Q.sub(sq[i + 1], sq[i]), [1n, BigInt(g.u)])), one(i => i % 2 === 0 && Q.eq(Q.sub(bb[i + 2], bb[i]), [1n, BigInt(g.w)])), one(i => Q.eq(sq[g.h], Q.add(bb[g.h], sq[i]))), one(i => Q.eq(s, sq[i]))];
}
function t2(g) {   // 座席を文字の並びにして、1人ずつ規則どおりに座らせる
  const go = (s, k) => { if (!k) return 1; const e = []; for (let i = 0; i < s.length; i++) if (s[i] === '.') { const l = i ? s[i - 1] : '壁', r = i < s.length - 1 ? s[i + 1] : '壁'; e.push([i, l === '壁' || r === '壁' ? 0 : l === '.' && r === '.' ? 1 : l === '.' || r === '.' ? 2 : 3]); } const b = Math.min(...e.map(x => x[1])); return e.filter(x => x[1] === b).reduce((t, [i]) => t + go(s.slice(0, i) + '#' + s.slice(i + 1), k - 1), 0); };
  const z = '.'.repeat(g.S); return [go(z, 3), go(z, g.m), go(z, g.S)];
}
Object.assign(F, { k4c3: c3, k4t1: t1, k4t2: t2 });
Object.assign(BOOK, { k4c3: [[2, 4, 1, 2, 4, 1, 2], 2, 9, 9, 1913], k4t1: [6, 10, 5, 32], k4t2: [6, 12, 56] });
module.exports = Object.fromEntries(Object.entries(F).map(([k, f]) => [k, { book: BOOK[k], verify(g, a) { try { return cmp(f(g), a); } catch (e) { return [e.message]; } } }]));
