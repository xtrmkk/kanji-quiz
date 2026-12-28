/* ── 算数ラストスパート：記録から「状態」と「今日出す大問」を決める（ブラウザ・Node 共通） ──
   決まり（2026-12-23 ユーザーと決定）
   ・最初から全部○ → 完成。✗・△がある → 翌日に大問ごと数を変えて解き直し → ○なら5日後にもう一度 → ○で完成
   ・解き直しで✗・△なら、また翌日から。完成した大問がまた出て✗・△でも、翌日から
   ・✗・△だったその日のうちに解き直して全部○ → その場で完成（翌日・5日後は出さない。2026-12-23 ユーザーの指示）
   ・予定日より前の練習（k:'ex'）で○のときは、予定を変えない
   用紙1枚の記録：{code,d(印刷日),v,items:[{t,s,k,c}],r:[['o','x','t',…]…],cs:[[原因…]…],min,gd(解いた日。採点を確定すると付く),u(採点を確定した時刻)} */
(function(root){
'use strict';
const add = (d, k) => { const [y, m, q] = d.split('-').map(Number), x = new Date(Date.UTC(y, m - 1, q + k)); return x.toISOString().slice(0, 10); };
const LV = ['A', 'B', 'C'];

function states(tests, order){
  const S = {}; order.forEach(t => { S[t] = { s: 'new', due: null, cnt: 0, hist: [], pend: null }; });
  tests.forEach(q => q.items.forEach(it => { const z = S[it.t]; if(z){ z.cnt++; if(!q.gd) z.pend = q.code; } }));
  tests.map((q, i) => ({ q, i })).filter(x => x.q.gd).sort((a, b) => a.q.gd < b.q.gd ? -1 : a.q.gd > b.q.gd ? 1 : a.i - b.i).forEach(({ q }) => q.items.forEach((it, i) => {
    const z = S[it.t]; if(!z) return;
    const r = q.r[i], ok = r.every(x => x === 'o'), early = z.due && q.gd < z.due, last = z.hist[z.hist.length - 1];
    z.hist.push({ d: q.gd, code: q.code, r, cs: (q.cs || [])[i] || [], k: it.k });
    if(!ok){ z.s = 'x'; z.due = add(q.gd, 1); }
    else if(z.s === 'new' || z.s === 'o'){ z.s = 'o'; z.due = null; }
    else if(z.s === 'x' && last.d === q.gd){ z.s = 'o'; z.due = null; }   // その日のうちの解き直しで○
    else if(early) return;
    else if(z.s === 'x'){ z.s = 'y'; z.due = add(q.gd, 5); }
    else { z.s = 'o'; z.due = null; }
  }));
  return S;
}

/* opt = {A,B,C（レベルごとの題数）, rounds:[出す回], fields:[出す分野。解き直しもこの分野だけにする], fill:true なら足りない分を予定前・完成ずみで埋める,
   mix:0なら新しい大問を回の順に出す。1以上なら、その数をたねにして分野も回もまぜる（同じ用紙の分野はなるべく散らす。解き直しを先に入れるのは同じ）,
   rv:解き直しの数。true（全て）＝予定日の来た分を題数まで先に入れる／'half'（半分）＝レベルごとに題数の半分まで（奇数は切り上げ。残りは新しい大問。fill のときだけ、足りない分を残りの解き直しでも埋める）／
   false（なし）＝予定日の来た分も予定前の分も入れない。どれも予定は変えず、入らなかった分は held で知らせる} */
// たねと記号から決まる数（同じたねなら、いつも同じ並びになる）
const mixKey = (seed, t) => { let h = (2166136261 ^ seed) >>> 0; for(const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822507) >>> 0; h = Math.imul(h ^ h >>> 13, 3266489909) >>> 0; return (h ^ h >>> 16) >>> 0; };
function choose(tests, TPL, order, opt, today){
  const S = states(tests, order), items = [], short = {}, held = {}, used = {};
  const inF = t => !opt.fields || !opt.fields.length || opt.fields.includes(TPL[t].field);
  const dueOf = lv => order.filter(t => TPL[t].level === lv && !S[t].pend && S[t].due && S[t].due <= today).sort((a, b) => S[a].due < S[b].due ? -1 : S[a].due > S[b].due ? 1 : 0);   // 解き直しは、選んだ回の外でも出す（分野の外は出さない）
  const dueUse = lv => opt.rv === false ? [] : dueOf(lv).filter(inF);
  const cap = lv => opt.rv === 'half' ? Math.ceil(opt[lv] / 2) : opt[lv];
  const use = t => { used[TPL[t].field] = (used[TPL[t].field] || 0) + 1; };
  if(opt.mix) LV.forEach(lv => dueUse(lv).slice(0, cap(lv)).forEach(use));   // 解き直しで入る分野も数えて散らす
  // まぜる：まだ少ない分野から、たねで決まる順に1題ずつえらぶ
  const mixed = (ts, n) => { const rest = ts.slice().sort((a, b) => mixKey(opt.mix, a) - mixKey(opt.mix, b)), out = [];
    while(rest.length && out.length < n){ let j = 0; rest.forEach((t, i) => { if((used[TPL[t].field] || 0) < (used[TPL[rest[j]].field] || 0)) j = i; }); const t = rest.splice(j, 1)[0]; use(t); out.push(t); }
    return out; };
  for(const lv of LV){
    const all = order.filter(t => TPL[t].level === lv && !S[t].pend), inR = all.filter(t => inF(t) && (!opt.rounds || !opt.rounds.length || opt.rounds.includes(TPL[t].round)));
    const due = dueOf(lv), dueAll = dueUse(lv), dueIn = dueAll.slice(0, cap(lv)), news = inR.filter(t => S[t].s === 'new');
    const asDue = t => ({ t, k: S[t].s === 'x' ? 'rv' : 'fn' });
    const list = dueIn.map(asDue).concat((opt.mix ? mixed(news, opt[lv] - dueIn.length) : news).map(t => ({ t, k: 'nw' })));
    if(opt.fill) list.push(...dueAll.slice(dueIn.length).map(asDue), ...inR.filter(t => opt.rv !== false && S[t].due && S[t].due > today).sort((a, b) => S[a].due < S[b].due ? -1 : 1).map(t => ({ t, k: 'ex' })),
      ...inR.filter(t => S[t].s === 'o').sort((a, b) => S[a].hist[S[a].hist.length - 1].d < S[b].hist[S[b].hist.length - 1].d ? -1 : 1).map(t => ({ t, k: 'ex' })));
    const got = list.slice(0, opt[lv]);
    items.push(...got);
    if(got.length < opt[lv]) short[lv] = opt[lv] - got.length;
    const h = due.length - got.filter(x => x.k === 'rv' || x.k === 'fn').length; if(h > 0) held[lv] = h;
  }
  return { items: items.map(x => ({ ...x, c: S[x.t].cnt + 1 })), short, held, S };
}
/* 今日解いて✗・△のままの大問（その日のうちの解き直し用）。採点待ちの大問と、今日の解き直しで○になった大問は入れない。
   出すときは k:'td'。全部○ならその場で完成、✗・△なら翌日から */
function sameDay(S, order, today){
  return order.filter(t => { const z = S[t], h = z.hist[z.hist.length - 1]; return !z.pend && z.s === 'x' && h && h.d === today && h.r.some(x => x !== 'o'); });
}
/* 解き直しのプール（2026-12-28 ユーザーの指示）：✗・△のあった大問を、用紙に刷ってある日付（印刷日）ごとにまとめる。新しい日が先。
   [{d, ts:[記号]}]。同じ日に何枚もあれば1つにまとめ、同じ大問は1日に1回だけ */
function pool(tests, order){
  const D = {};
  tests.filter(q => q.gd).forEach(q => q.items.forEach((it, i) => { if(order.includes(it.t) && q.r[i].some(x => x !== 'o')) (D[q.d] = D[q.d] || new Set()).add(it.t); }));
  return Object.keys(D).sort().reverse().map(d => ({ d, ts: order.filter(t => D[d].has(t)) }));
}
// プールから出すときの出し方。今日✗・△→td、予定日が来ている→rv・fn、予定前と完成ずみ→ex（○なら予定は変わらない。✗・△なら翌日から）
function poolKind(S, order, t, today){
  const z = S[t]; if(sameDay(S, order, today).includes(t)) return 'td';
  return z.due && z.due <= today ? (z.s === 'x' ? 'rv' : 'fn') : 'ex';
}
const API = { add, states, choose, sameDay, pool, poolKind, LV };
if(typeof module !== 'undefined' && module.exports) module.exports = API; else root.PL = API;
})(typeof self !== 'undefined' ? self : this);
