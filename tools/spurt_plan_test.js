/* 予定の決まりのテスト  node tools/spurt_plan_test.js */
'use strict';
const A = require('assert'), P = require('./spurt_plan.js');
const TPL = { a: { level: 'A', round: 1 }, a2: { level: 'A', round: 2 }, b: { level: 'B', round: 1 }, c: { level: 'C', round: 1 } }, O = ['a', 'a2', 'b', 'c'];
const T = (d, t, r, gd = d, k = 'nw') => ({ code: d + t, d, gd, items: [{ t, s: 1, k }], r: [r] });
const st = (...q) => P.states(q, O).a, o = ['o', 'o'], x = ['o', 'x'], tr = ['t', 'o'];
A.equal(P.add('2026-12-31', 1), '2027-01-01');
A.equal(st(T('2026-12-23', 'a', o)).s, 'o');
A.deepEqual([st(T('2026-12-23', 'a', x)).s, st(T('2026-12-23', 'a', x)).due], ['x', '2026-12-24']);
A.equal(st(T('2026-12-23', 'a', tr)).s, 'x');
const y = [T('2026-12-23', 'a', x), T('2026-12-24', 'a', o)];
A.deepEqual([st(...y).s, st(...y).due], ['y', '2026-12-29']);
A.equal(st(...y, T('2026-12-29', 'a', o)).s, 'o');
A.equal(st(...y, T('2026-12-29', 'a', x)).due, '2026-12-30');
A.equal(st(...y, T('2026-12-26', 'a', o, '2026-12-26', 'ex')).due, '2026-12-29');      // 予定前の○は変えない
A.equal(st(T('2026-12-23', 'a', o), T('2026-12-28', 'a', x)).s, 'x');                 // 完成の取り消し
A.deepEqual([st(y[0], T('2026-12-23', 'a', o, '2026-12-24')).s, st(y[0], T('2026-12-23', 'a', o, '2026-12-24')).due], ['y', '2026-12-29']); // 前の日に印刷して、予定日に解いた
const ch = (q, opt, d) => P.choose(q, TPL, O, { A: 2, B: 2, C: 2, ...opt }, d);
A.deepEqual(ch([], {}, '2026-12-23').items.map(i => i.t), ['a', 'a2', 'b', 'c']);
A.deepEqual(ch([], { C: 0, rounds: [1] }, '2026-12-23').items.map(i => i.t), ['a', 'b']);
A.deepEqual(ch(y, { rounds: [2] }, '2026-12-29').items[0], { t: 'a', k: 'fn', c: 3 });
A.deepEqual(ch(y, {}, '2026-12-26').items.map(i => i.t), ['a2', 'b', 'c']);
A.equal(ch(y, { fill: true }, '2026-12-26').items[1].k, 'ex');
A.deepEqual(ch([T('2026-12-23', 'c', x)], { C: 0 }, '2026-12-24').held, { C: 1 });
// 分野：新しい大問も解き直しも、選んだ分野だけ。ほかの分野の解き直しは held で知らせる
const TF = {}; O.forEach(t => { TF[t] = { ...TPL[t], field: t === 'a' ? '速さ' : '図形' }; });
const cf = (q, opt, d) => P.choose(q, TF, O, { A: 2, B: 2, C: 2, ...opt }, d);
A.deepEqual(cf([], { fields: ['速さ'] }, '2026-12-23').items.map(i => i.t), ['a']);
A.deepEqual(cf([], { fields: ['図形', '速さ'] }, '2026-12-23').items.length, 4);
A.deepEqual(cf([T('2026-12-23', 'a', x)], { fields: ['図形'], C: 0 }, '2026-12-24').items.map(i => i.t), ['a2', 'b']);
A.deepEqual(cf([T('2026-12-23', 'a', x)], { fields: ['図形'] }, '2026-12-24').held, { A: 1 });
A.equal(cf([T('2026-12-23', 'a', x)], { fields: ['速さ'], rounds: [2] }, '2026-12-24').items[0].k, 'rv');
// ランダム：同じたねなら同じ大問、解き直しが先、同じ用紙の分野は散らす、回の範囲を守る
const TM = {}, OM = []; '速さ 割合 図形'.split(' ').forEach((f, i) => { for(let j = 0; j < 4; j++) for(const l of P.LV){ const t = l + i + j; TM[t] = { level: l, round: j + 1, field: f }; } });
P.LV.forEach(l => { for(let i = 0; i < 3; i++) for(let j = 0; j < 4; j++) OM.push(l + i + j); });
const cm = (q, opt, d = '2026-12-24') => P.choose(q, TM, OM, { A: 1, B: 1, C: 1, ...opt }, d), seen = new Set();
for(let m = 1; m <= 300; m++){
  const c = cm([], { mix: m }).items; A.equal(c.length, 3); A.deepEqual(c, cm([], { mix: m }).items);
  A.equal(new Set(c.map(i => TM[i.t].field)).size, 3); c.forEach(i => seen.add(i.t));
  A.ok(cm([], { mix: m, A: 3, rounds: [2] }).items.every(i => TM[i.t].round === 2));
  const v = cm([T('2026-12-23', 'C03', x)], { mix: m }).items; A.equal(v[2].t, 'C03'); A.equal(v[2].k, 'rv'); A.equal(new Set(v.map(i => TM[i.t].field)).size, 3);
  A.equal(new Set(cm([], { mix: m, A: 6, B: 6, C: 6 }).items.map(i => i.t)).size, 18);
}
A.equal(seen.size, 36);   // どの大問も出る
A.deepEqual(cm([], { mix: 0 }).items.map(i => i.t), ['A00', 'B00', 'C00']);
// 解き直しオフ：予定日が来ていても、予定前でも入れない。held で知らせる。完成した大問は「埋める」で出る
{ const q = [T('2026-12-23', 'a', x), T('2026-12-23', 'b', o)], f = (opt, d) => ch(q, { rv: false, ...opt }, d);
  A.deepEqual(f({}, '2026-12-24').items.map(i => i.t), ['a2', 'c']); A.deepEqual(f({}, '2026-12-24').held, { A: 1 });
  A.deepEqual(f({ fill: true }, '2026-12-23').items.map(i => i.t), ['a2', 'b', 'c']);
  A.equal(ch(q, { rv: true }, '2026-12-24').items[0].t, 'a');
  for(let m = 1; m <= 50; m++) A.ok(cm([T('2026-12-23', 'C03', x)], { mix: m, rv: false, C: 6 }).items.every(i => i.k === 'nw' && i.t !== 'C03')); }
// 解き直し「半分」：レベルごとに題数の半分まで（奇数は切り上げ）。残りは新しい大問。入らない分は held、「埋める」なら残りの解き直しも使う
{ const D3 = ['A00', 'A01', 'A02', 'B00', 'C00', 'C01'].map(t => T('2026-12-23', t, x)), h = (opt, q = D3) => cm(q, { rv: 'half', A: 2, B: 2, C: 2, ...opt }), ks = c => c.items.map(i => TM[i.t].level + i.k).join(' ');
  for(let m = 0; m <= 50; m++){ const c = h({ mix: m }); A.equal(ks(c), 'Arv Anw Brv Bnw Crv Cnw'); A.deepEqual(c.held, { A: 2, C: 1 }); }
  A.equal(ks(h({ A: 1, B: 0, C: 3 })), 'Arv Crv Crv Cnw');
  A.equal(ks(h({}, [D3[0]])), 'Arv Anw Bnw Bnw Cnw Cnw');
  A.equal(ks(cm(D3, { rv: true, A: 2, B: 2, C: 2 })), 'Arv Arv Brv Bnw Crv Crv');
  const all = [T('2026-12-23', 'a', x), T('2026-12-23', 'a2', x)], g = opt => ch(all, { rv: 'half', B: 0, C: 0, ...opt }, '2026-12-24');
  A.deepEqual(g({}).items.map(i => i.t), ['a']); A.deepEqual(g({}).short, { A: 1 });
  A.deepEqual(g({ fill: true }).items.map(i => i.t + i.k), ['arv', 'a2rv']); A.deepEqual(g({ fill: true }).held, {}); }
const p = { code: 'z', d: '2026-12-23', items: [{ t: 'a', s: 1 }], r: [['', '']] };
A.deepEqual(ch([p], { B: 0, C: 0 }, '2026-12-24').items.map(i => i.t), ['a2']);         // 採点待ちは出さない
// 今日のうちの解き直し：今日✗・△のままの大問だけ。今日のうちに○なら、その場で完成
const sd = (d, ...q) => P.sameDay(P.states(q, O), O, d), D = '2026-12-23';
A.deepEqual(sd(D, T(D, 'a', x), T(D, 'b', o), T(D, 'c', tr)), ['a', 'c']);
A.deepEqual(sd('2026-12-24', T(D, 'a', x)), []);
A.deepEqual(sd(D, T(D, 'a', x), T(D, 'a', o, D, 'td')), []);
A.deepEqual([st(T(D, 'a', x), T(D, 'a', o, D, 'td')).s, st(T(D, 'a', x), T(D, 'a', o, D, 'td')).due], ['o', null]);
A.deepEqual([st(T(D, 'a', x), T(D, 'a', x, D, 'td')).s, st(T(D, 'a', x), T(D, 'a', x, D, 'td')).due], ['x', '2026-12-24']);
A.equal(st(T(D, 'a', x), T(D, 'a', x, D, 'td'), T(D, 'a', o, D, 'td')).s, 'o');
A.equal(st(T(D, 'a', x), T('2026-12-24', 'a', x), T('2026-12-24', 'a', o, '2026-12-24', 'td')).s, 'o');
// 完成した大問は、新しい大問が残っているあいだは出ず、「埋める」のとき一周のあとにまた出る
const z1 = [T(D, 'a', x), T(D, 'a', o, D, 'td')];
A.deepEqual(ch(z1, { A: 1, B: 0, C: 0, fill: true }, '2026-12-24').items.map(i => i.t), ['a2']);
A.deepEqual(ch([...z1, T('2026-12-24', 'a2', o)], { A: 1, B: 0, C: 0, fill: true }, '2026-12-25').items.map(i => i.t), ['a']);
A.deepEqual(sd(D, T(D, 'a', x), T(D, 'a', x, D, 'td')), ['a']);
A.deepEqual(sd(D, T(D, 'a', x), { code: 'w', d: D, items: [{ t: 'a', s: 1 }], r: [['', '']] }), []);
// 解き直しのプール：用紙の日付（印刷日）ごと。解いた日や、そのあと完成したかによらず✗・△だった日に入る
{ const q = [T('2026-12-23', 'a', x, '2026-12-22'), T('2026-12-23', 'c', tr), T('2026-12-23', 'b', o), T('2026-12-24', 'a', o), T('2026-12-25', 'a', x), T('2026-12-25', 'a', x)];
  q.push({ code: 'w', d: '2026-12-26', items: [{ t: 'a2', s: 1 }], r: [['x', '']] });
  const g = P.pool(q, O); A.ok(g.every((v, i) => !i || g[i - 1].d > v.d)); A.ok(!g.some(v => v.ts.includes('b') || v.ts.includes('a2')));
  const days = t => g.filter(v => v.ts.includes(t)).length; A.equal(days('a'), 2); A.equal(days('c'), 1);
  const k = (d, ...r) => P.poolKind(P.states(r, O), O, 'a', d);
  A.equal(k(D, T(D, 'a', x)), 'td'); A.equal(k('2026-12-24', T(D, 'a', x)), 'rv');
  A.equal(k('2026-12-24', T(D, 'a', x), T('2026-12-24', 'a', o)), 'ex'); A.equal(k('2026-12-29', T(D, 'a', x), T('2026-12-24', 'a', o)), 'fn');
  A.equal(k('2026-12-24', T(D, 'a', x), T(D, 'a', o, D, 'td')), 'ex'); }
console.log('予定の決まりのテストは通りました');
