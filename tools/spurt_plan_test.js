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
console.log('予定の決まりのテストは通りました');
