/* ── 算数ラストスパート：記録から「状態」と「今日出す大問」を決める（ブラウザ・Node 共通） ──
   決まり（2026-12-23 ユーザーと決定）
   ・最初から全部○ → 完成。✗・△がある → 翌日に大問ごと数を変えて解き直し → ○なら5日後にもう一度 → ○で完成
   ・解き直しで✗・△なら、また翌日から。完成した大問がまた出て✗・△でも、翌日から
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
    const r = q.r[i], ok = r.every(x => x === 'o'), early = z.due && q.gd < z.due;
    z.hist.push({ d: q.gd, code: q.code, r, cs: (q.cs || [])[i] || [], k: it.k });
    if(!ok){ z.s = 'x'; z.due = add(q.gd, 1); }
    else if(z.s === 'new' || z.s === 'o'){ z.s = 'o'; z.due = null; }
    else if(early) return;
    else if(z.s === 'x'){ z.s = 'y'; z.due = add(q.gd, 5); }
    else { z.s = 'o'; z.due = null; }
  }));
  return S;
}

/* opt = {A,B,C（レベルごとの題数）, rounds:[出す回], fields:[出す分野。解き直しもこの分野だけにする], fill:true なら足りない分を予定前・完成ずみで埋める} */
function choose(tests, TPL, order, opt, today){
  const S = states(tests, order), items = [], short = {}, held = {};
  const inF = t => !opt.fields || !opt.fields.length || opt.fields.includes(TPL[t].field);
  for(const lv of LV){
    const all = order.filter(t => TPL[t].level === lv && !S[t].pend), inR = all.filter(t => inF(t) && (!opt.rounds || !opt.rounds.length || opt.rounds.includes(TPL[t].round)));
    const due = all.filter(t => S[t].due && S[t].due <= today).sort((a, b) => S[a].due < S[b].due ? -1 : S[a].due > S[b].due ? 1 : 0);   // 解き直しは、選んだ回の外でも出す（分野の外は出さない）
    const list = due.filter(inF).map(t => ({ t, k: S[t].s === 'x' ? 'rv' : 'fn' })).concat(inR.filter(t => S[t].s === 'new').map(t => ({ t, k: 'nw' })));
    if(opt.fill) list.push(...inR.filter(t => S[t].due && S[t].due > today).sort((a, b) => S[a].due < S[b].due ? -1 : 1).map(t => ({ t, k: 'ex' })),
      ...inR.filter(t => S[t].s === 'o').sort((a, b) => S[a].hist[S[a].hist.length - 1].d < S[b].hist[S[b].hist.length - 1].d ? -1 : 1).map(t => ({ t, k: 'ex' })));
    const got = list.slice(0, opt[lv]);
    items.push(...got);
    if(got.length < opt[lv]) short[lv] = opt[lv] - got.length;
    const h = due.length - got.filter(x => x.k === 'rv' || x.k === 'fn').length; if(h > 0) held[lv] = h;
  }
  return { items: items.map(x => ({ ...x, c: S[x.t].cnt + 1 })), short, held, S };
}
const API = { add, states, choose, LV };
if(typeof module !== 'undefined' && module.exports) module.exports = API; else root.PL = API;
})(typeof self !== 'undefined' ? self : this);
