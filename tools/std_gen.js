/* ── 算数スタンダード（上位校への算数STANDARD）の数の性質・規則性・和と差・割合と比・速さ・場合の数を、数値を替えて出す（ブラウザと Node で共通）──
   build_std.py がテンプレートの / *__GEN__* / に差しこむ。
   tools/std_check.js が、ここで作った問題を「別に書いた計算（1秒きざみの調べ上げ）」で検算する。

   ・ひな形ごとに「速さ・答えが先に決まるような数」を乱数で選び、答えがきれい
     （何分何秒の秒が整数、比が小さい整数）になったときだけ採用する。
   ・問題文は原本の文を写さず、言い回しを変えてある（原本の番号は src に残す）。
   ・数はすべて分数（整数の分子・分母）で正確に持つ。
   ・同じ「たね」からは、まったく同じ問題ができる（mulberry32）。

   ひな形の記号（tr1 など）はずっと変えないこと（記録に残るため）。
*/
(function(root){
'use strict';

/* ── 分数 ── */
function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
function lcm(a, b){ return a / gcd(a, b) * b; }
function Q(n, d){
  if(d === undefined) d = 1;
  if(typeof n === 'object') return n;
  if(d === 0) throw new Error('0でわった');
  if(d < 0){ n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
}
const add = (a, b) => { a = Q(a); b = Q(b); return Q(a.n * b.d + b.n * a.d, a.d * b.d); };
const sub = (a, b) => { a = Q(a); b = Q(b); return Q(a.n * b.d - b.n * a.d, a.d * b.d); };
const mul = (a, b) => { a = Q(a); b = Q(b); return Q(a.n * b.n, a.d * b.d); };
const div = (a, b) => { a = Q(a); b = Q(b); if(!b.n) throw new Error('0でわった'); return Q(a.n * b.d, a.d * b.n); };
const val = a => { a = Q(a); return a.n / a.d; };
const isInt = a => Q(a).d === 1;
const lt = (a, b) => val(a) < val(b);
// 分数の最小公倍数（どちらも正）
function lcmQ(a, b){ a = Q(a); b = Q(b); return Q(lcm(a.n, b.n), gcd(a.d, b.d)); }
// 分数の並びを、いちばん簡単な整数の比にする
function ratio(arr){
  const qs = arr.map(x => Q(x));
  const L = qs.reduce((m, x) => lcm(m, x.d), 1);
  const ints = qs.map(x => x.n * (L / x.d));
  const g = ints.reduce((m, x) => gcd(m, x), 0);
  return ints.map(x => x / g);
}

/* ── 乱数 ── */
function mulberry32(a){
  return function(){
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ri = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];

/* ── 刷り方 ── */
function frH(n, d){ return `<span class="fr"><span class="nu">${n}</span><span class="de">${d}</span></span>`; }
// 分数（帯分数）で
function qH(x){
  x = Q(x);
  if(x.d === 1) return String(x.n);
  const w = Math.floor(x.n / x.d), r = x.n - w * x.d;
  return (w ? w : '') + frH(r, x.d);
}
function qT(x){ x = Q(x); if(x.d === 1) return String(x.n); const w = Math.floor(x.n / x.d), r = x.n - w * x.d; return (w ? w + ' ' : '') + r + '/' + x.d; }
// 分（分数）が「何分何秒」の秒が整数になるか
const secOk = m => isInt(mul(m, 60));
// 分 → 「10分30秒」
function minH(m){
  m = Q(m);
  if(m.d === 1) return `${m.n}分`;
  const s = val(mul(m, 60)), mm = Math.floor(s / 60), ss = s - mm * 60;
  return `${mm ? mm + '分' : ''}${ss}秒`;
}
// 分の答え：10分30秒（10.5分 や 3 1/3分 の形も書きそえる）
function minAns(m){
  m = Q(m);
  if(m.d === 1) return `${m.n}分`;
  return `${minH(m)}<span class="alt">（${decOk(m) ? decS(m) : qH(m)}分）</span>`;
}
// 秒 → 「7分30秒」（60秒以上のときは分になおす）
function secH(s){ s = val(s); const mm = Math.floor(s / 60), ss = s - mm * 60; return mm ? `${mm}分${ss ? ss + '秒' : ''}` : `${ss}秒`; }
// 小数2けたまでで書けるか
function decOk(x){ x = Q(x); let d = x.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1 && (100 % x.d === 0); }
function decS(x){ x = Q(x); return String(Math.round(val(x) * 100) / 100); }
// 何倍：小数で書けるなら小数、そうでなければ帯分数
function baiH(x){ return decOk(x) ? decS(x) : qH(x); }
const R = a => a.join('：');
const MAX_MIN = 90;   // 答えの時間（分）の上限

/* ── ひな形 ──
   pick(rnd) → 与える数 g
   build(g)  → null（数が入試らしくない）か
               { lead: 問題文, subs: [{ q: 小問, a: 答えのHTML, v: 検算用の値 }], steps: 解説の行 }
   v は、数（分数は小数に）・比は整数の配列
*/
const TPL = {};

// 旅人算と比・必修例題1：3人の追いこしから速さの比
TPL.tr1 = {
  sec: 'tr', src: '旅人算と比 必修例題1', name: '3人の追いこし（速さの比）', skill: ['比'],
  book: { p: 4, q: 8, r: 5, s: 12 },
  pick: rnd => ({ p: ri(rnd, 2, 6), q: ri(rnd, 3, 12), r: ri(rnd, 2, 8), s: ri(rnd, 4, 20) }),
  build({ p, q, r, s }){
    const AB = ratio([q, p + q]), AC = ratio([s, p + r + s]);
    const [A, B, C] = ratio([AB[0] * AC[0], AB[1] * AC[0], AC[1] * AB[0]]);
    if(C <= B || Math.max(A, B, C) > 30) return null;
    const t2 = Q(r * B, C - B);
    if(!secOk(t2) || val(t2) > MAX_MIN) return null;
    return {
      lead: `A、B、Cの3人が、それぞれ一定の速さでP地からQ地へ歩きます。BはAより${p}分おくれて出発し、出発してから${q}分後にAを追いこしました。CはBより${r}分おくれて出発し、出発してから${s}分後にAを追いこしました。`,
      subs: [
        { q: 'A、B、Cの速さの比を、もっとも簡単な整数の比で答えなさい。', a: R([A, B, C]), v: [A, B, C] },
        { q: `CがBを追いこすのは、Cが出発してから${isInt(t2) ? '何分後' : '何分何秒後'}ですか。`, a: minAns(t2) + '後', v: val(t2) },
      ],
      steps: [
        `BがAを追いこすまでに、Aは${p}＋${q}＝${p + q}分、Bは${q}分歩いた。同じ道のりなので、速さの比は時間の逆比 → A：B＝${q}：${p + q}＝${R(AB)}`,
        `CがAを追いこすまでに、Aは${p}＋${r}＋${s}＝${p + r + s}分、Cは${s}分 → A：C＝${s}：${p + r + s}＝${R(AC)}`,
        `Aをそろえて A：B：C＝<b>${R([A, B, C])}</b>`,
        `Cが出発したとき、Bは${r}分先を歩いている。Bの速さを${B}とすると、その間は${B}×${r}＝${B * r}`,
        `1分に${C}−${B}＝${C - B}ずつ縮まる → ${B * r}÷${C - B}＝<b>${minH(t2)}</b>`,
      ],
    };
  },
};

// 旅人算と比・確認問題1：比を2つつないで、追いこす時刻
TPL.tr2 = {
  sec: 'tr', src: '旅人算と比 確認問題1', name: '3人の追いこし（いつ追いこす）', skill: ['比'],
  book: { p: 3, q: 3, r: 2, u: 6 },
  pick: rnd => ({ p: ri(rnd, 2, 8), q: ri(rnd, 2, 12), r: ri(rnd, 2, 8), u: ri(rnd, 2, 12) }),
  build({ p, q, r, u }){
    const AB = ratio([q, p + q]), BC = ratio([u, r + u]);
    const [A, B, C] = ratio([AB[0] * BC[0], AB[1] * BC[0], AB[1] * BC[1]]);
    if(Math.max(A, B, C) > 30) return null;
    const lead = A * (p + r), t = Q(lead, C - A), ans = add(p + r, t);
    if(!secOk(ans) || val(ans) > 60) return null;
    return {
      lead: `A、B、Cの3人が、それぞれ一定の速さでP地からQ地へ向かいます。BはAより${p}分おくれて出発し、その${q}分後にAを追いこしました。CはBより${r}分おくれて出発し、その${u}分後にBを追いこしました。`,
      subs: [
        { q: `CがAを追いこしたのは、Aが出発してから${isInt(ans) ? '何分後' : '何分何秒後'}ですか。`, a: minAns(ans) + '後', v: val(ans) },
      ],
      steps: [
        `BがAを追いこすまでに、Aは${p}＋${q}＝${p + q}分、Bは${q}分 → A：B＝${q}：${p + q}＝${R(AB)}`,
        `CがBを追いこすまでに、Bは${r}＋${u}＝${r + u}分、Cは${u}分 → B：C＝${u}：${r + u}＝${R(BC)}`,
        `Bをそろえて A：B：C＝${R([A, B, C])}`,
        `CはAより${p}＋${r}＝${p + r}分おくれて出発。Aの速さを${A}とすると、Cが出発したときの間は${A}×${p + r}＝${lead}`,
        `${lead}÷(${C}−${A})＝${qH(t)}分（Cが出発してから）`,
        `Aが出発してからは ${p + r}＋${qH(t)}＝<b>${minH(ans)}後</b>`,
      ],
    };
  },
};

// 旅人算と比・必修例題2：電車の間かくと、反対向きの自動車
const FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]];
TPL.tr3 = {
  sec: 'tr', src: '旅人算と比 必修例題2', name: '電車の間かく（すれちがい→追いこし）', skill: ['比', '間かく'],
  book: { I: 14, m: 8, fk: 1, fn: 3 },
  pick: rnd => { const [fk, fn] = pick(rnd, FR); const I = ri(rnd, 6, 20); return { I, m: ri(rnd, 2, I - 2), fk, fn }; },
  build({ I, m, fk, fn }){
    if(m >= I || m * 2 === I) return null;
    const TV = ratio([m, I - m]);
    if(Math.max(...TV) > 12) return null;
    const t2 = Q(I * fn, fn - fk);
    if(!secOk(t2) || val(t2) > 60) return null;
    return {
      lead: `${I}分おきに走っている電車があります。線路に沿った道路を、電車と反対の向きに一定の速さで走る自動車は、電車と${m}分ごとにすれちがいました。`,
      subs: [
        { q: '電車と自動車の速さの比を、もっとも簡単な整数の比で答えなさい。', a: R(TV), v: TV },
        { q: `同じ道路を、電車の${frH(fk, fn)}の速さで、電車と同じ向きに走るオートバイがあります。このオートバイは、電車に${isInt(t2) ? '何分' : '何分何秒'}ごとに追いこされますか。`, a: minAns(t2) + 'ごと', v: val(t2) },
      ],
      steps: [
        `電車どうしの間（電車が${I}分で進む道のり）を、電車と自動車は合わせて${m}分で進む`,
        `電車の${I}−${m}＝${I - m}分ぶんの道のりを、自動車は${m}分で進むので 電車：自動車＝${m}：${I - m}＝<b>${R(TV)}</b>`,
        `電車の速さを${fn}とすると、オートバイは${fk}。電車どうしの間は${fn}×${I}＝${fn * I}`,
        `${fn * I}÷(${fn}−${fk})＝<b>${minH(t2)}</b>ごと`,
      ],
    };
  },
};

// 旅人算と比・確認問題3：電車とバス、同じ速さで向きを変えると
TPL.tr4 = {
  sec: 'tr', src: '旅人算と比 確認問題3', name: '電車の間かく（向きを変える・何倍）', skill: ['比', '間かく'],
  book: { I: 12, m: 8, k: 18 },
  pick: rnd => { const I = ri(rnd, 6, 20); return { I, m: ri(rnd, Math.floor(I / 2) + 1, I - 1), k: ri(rnd, I + 1, 60) }; },
  build({ I, m, k }){
    if(m * 2 <= I || m >= I || k <= I) return null;
    // 電車の速さ m、バス I−m とおける
    const T = m, V = I - m;
    const t1 = Q(T * I, T - V);
    if(!secOk(t1) || val(t1) > MAX_MIN) return null;
    const W = Q(T * (k - I), k);          // 自転車の速さ
    const bai = div(V, W);
    if(val(bai) <= 1 || val(bai) > 6) return null;
    if(!decOk(bai) && bai.d > 6) return null;
    return {
      lead: `${I}分おきに走っている電車があります。この線路に沿った道路を一定の速さで走るバスは、電車と反対の向きに進み、${m}分おきに電車とすれちがいました。`,
      subs: [
        { q: `このバスと同じ速さで、電車と同じ向きに走る車は、${isInt(t1) ? '何分' : '何分何秒'}おきに電車に追いこされますか。`, a: minAns(t1) + 'おき', v: val(t1) },
        { q: `線路に沿った道を、電車と同じ向きに自転車で進む太郎君は、${k}分おきに電車に追いこされました。バスの速さは、自転車の速さの何倍ですか。`, a: baiH(bai) + '倍', v: val(bai) },
      ],
      steps: [
        `電車どうしの間（電車の${I}分ぶん）を、電車とバスは合わせて${m}分で進む → 電車の${I}−${m}＝${I - m}分ぶんの道のりを、バスは${m}分で進む → 電車：バス＝${m}：${I - m}`,
        `電車を${T}、バスを${V}とすると、電車どうしの間は${T}×${I}＝${T * I}`,
        `車は電車と同じ向きなので ${T * I}÷(${T}−${V})＝<b>${minH(t1)}</b>おき`,
        `自転車は${k}分で${T * I}ちぢめられるので、速さの差は${T * I}÷${k}＝${qH(Q(T * I, k))} → 自転車は${T}−${qH(Q(T * I, k))}＝${qH(W)}`,
        `${V}÷${qH(W)}＝<b>${baiH(bai)}倍</b>`,
      ],
    };
  },
};

// 旅人算と比・必修例題3：同じ向き・反対向きから電車の間かく
TPL.tr5 = {
  sec: 'tr', src: '旅人算と比 必修例題3', name: '追いこし・すれちがいから電車の間かく', skill: ['和と差', '間かく'],
  book: { x: 10, y: 6 },
  pick: rnd => { const x = ri(rnd, 5, 24); return { x, y: ri(rnd, 2, x - 1) }; },
  build({ x, y }){
    if(y >= x) return null;
    const DS = ratio([y, x]);                     // 差：和
    const [T, P] = ratio([DS[1] + DS[0], DS[1] - DS[0]]);
    if(Math.max(T, P) > 12) return null;
    const gap = (T - P) * x, iv = Q(gap, T);
    if(!secOk(iv) || val(iv) > 30) return null;
    return {
      lead: `いつも同じ間かく・同じ速さで走っている電車の線路に沿った道を、A君が一定の速さで走っています。電車と同じ向きに走ると${x}分ごとに追いこされ、反対の向きに走ると${y}分ごとにすれちがいます。`,
      subs: [
        { q: `電車は${isInt(iv) ? '何分' : '何分何秒'}の間かくで走っていますか。`, a: minAns(iv), v: val(iv) },
      ],
      steps: [
        `電車どうしの間を、（電車−A君）の速さで${x}分、（電車＋A君）の速さで${y}分かかる`,
        `同じ道のりなので 差：和＝${y}：${x}＝${R(DS)}`,
        `電車：A君＝(${DS[1]}＋${DS[0]})：(${DS[1]}−${DS[0]})＝${R([T, P])}`,
        `電車を${T}、A君を${P}とすると、電車どうしの間は(${T}−${P})×${x}＝${gap}`,
        `${gap}÷${T}＝<b>${minH(iv)}</b>`,
      ],
    };
  },
};

// 旅人算と比・確認問題4：同じ向き・反対向きから電車の時速
TPL.tr6 = {
  sec: 'tr', src: '旅人算と比 確認問題4', name: '追いこし・すれちがいから電車の時速', skill: ['和と差'],
  book: { x: 9, y: 7, V: 15 },
  pick: rnd => { const x = ri(rnd, 4, 20); return { x, y: ri(rnd, 2, x - 1), V: pick(rnd, [4, 5, 6, 12, 15, 16, 18, 20]) }; },
  build({ x, y, V }){
    if(y >= x) return null;
    const DS = ratio([y, x]);
    const [T, P] = ratio([DS[1] + DS[0], DS[1] - DS[0]]);
    const sp = Q(V * T, P);
    if(!isInt(sp) || val(sp) < 40 || val(sp) > 150 || T / P < 3) return null;
    const who = V >= 10 ? '自転車' : '人';
    return {
      lead: `いつも同じ間かく・同じ速さで、上りと下りの両方向に走っている電車があります。この線路に沿った道を時速${V}kmで進む${who}が、${x}分おきに下りの電車に追いこされ、${y}分おきに上りの電車とすれちがいました。`,
      subs: [
        { q: 'この電車の速さは時速何kmですか。', a: `時速${sp.n}km`, v: val(sp) },
      ],
      steps: [
        `電車どうしの間を、（電車−${who}）の速さで${x}分、（電車＋${who}）の速さで${y}分`,
        `差：和＝${y}：${x}＝${R(DS)}`,
        `電車：${who}＝(${DS[1]}＋${DS[0]})：(${DS[1]}−${DS[0]})＝${R([T, P])}`,
        `${V}×${qH(Q(T, P))}＝<b>時速${sp.n}km</b>`,
      ],
    };
  },
};

// 周回の旅人算・必修例題1：反対向きで出会う・同じ向きで追いこす
TPL.sh1 = {
  sec: 'sh', src: '周回の旅人算 必修例題1', name: '池のまわり（○周で追いこす）', skill: ['比', '周回'],
  book: { n: 4, m: 6 },
  pick: rnd => ({ n: ri(rnd, 3, 7), m: ri(rnd, 2, 15) }),
  build({ n, m }){
    const circ = (2 * n - 1) * m, lap = Q(circ, n);
    if(!secOk(lap) || val(lap) > 40) return null;
    return {
      lead: `池のまわりを1周する遊歩道を、A、Bの2人がそれぞれ一定の速さで歩きます。スタート地点から2人が同時に出発し、反対の向きに歩くと、${m}分後に2人ははじめてすれちがいます。また、同時に出発して同じ向きに歩くと、Aがちょうど${n}周し終わったときに、はじめてBを追いこします。`,
      subs: [
        { q: `Aは池のまわりを1周するのに${isInt(lap) ? '何分' : '何分何秒'}かかりますか。`, a: minAns(lap), v: val(lap) },
      ],
      steps: [
        `はじめて追いこすとき、AはBより1周多く進んでいる → Aが${n}周のときBは${n - 1}周 → A：B＝${n}：${n - 1}`,
        `Aを${n}、Bを${n - 1}とすると、1周は(${n}＋${n - 1})×${m}＝${circ}`,
        `${circ}÷${n}＝<b>${minH(lap)}</b>`,
      ],
    };
  },
};

// 周回の旅人算・必修例題2：3人、Bの位置から比と1周の時間
const SH5F = [];
for(let d = 3; d <= 9; d++) for(let n = 1; n < d; n++) if(gcd(n, d) === 1) SH5F.push([n, d]);
TPL.sh5 = {
  sec: 'sh', src: '周回の旅人算 必修例題2', name: '池のまわり（3人・とちゅうの位置）', skill: ['比', '周回'],
  book: { k: 2, fn: 2, fd: 5, d: 4 },
  pick: rnd => { const [fn, fd] = pick(rnd, SH5F); return { k: pick(rnd, [2, 3]), fn, fd, d: ri(rnd, 2, 10) }; },
  build({ k, fn, fd, d }){
    const f = Q(fn, fd), cA = Q(k, k + 1), cC = Q(1, k + 1);
    if(!lt(f, cA)) return null;                     // BはAよりおそい
    const bc = add(f, cC), rest = sub(1, bc);
    if(val(rest) <= 0) return null;                 // BとCはまだ出会っていない
    const sp = ratio([cA, f, cC]);
    if(Math.max(...sp) > 30 || new Set(sp).size < 3) return null;
    const t1 = div(mul(d, bc), rest);               // AとCが出会うまで（分）
    const lap = div(mul(t1, k + 1), k);
    const over = div(t1, sub(cA, f));
    if(!secOk(lap) || !secOk(over) || val(over) > MAX_MIN) return null;
    const [A, B, C] = sp, L = mul(d * (B + C), div(1, rest));
    return {
      lead: `池のまわりを、A、B、Cの3人が同じ場所から同時に出発しました。AとBは同じ向きに、Cは反対の向きに、それぞれ一定の速さで歩きます。AとCがはじめて出会ったとき、Bは池のまわりの${frH(fn, fd)}だけ進んだところにいました。また、その${d}分後に、BとCがはじめて出会いました。Aの速さはCの${k}倍です。`,
      subs: [
        { q: 'A、B、Cの速さの比を、もっとも簡単な整数の比で答えなさい。', a: R(sp), v: sp },
        { q: `Aが池のまわりを1周するのに、${isInt(lap) ? '何分' : '何分何秒'}かかりますか。`, a: minAns(lap), v: val(lap) },
        { q: `AがBをはじめて追いこすのは、出発してから${isInt(over) ? '何分後' : '何分何秒後'}ですか。`, a: minAns(over) + '後', v: val(over) },
      ],
      steps: [
        `AとCが出会うまでに2人で1周。A：C＝${k}：1なので、Aは${frH(k, k + 1)}周、Cは${frH(1, k + 1)}周進んだ`,
        `同じ時間にBは${frH(fn, fd)}周 → A：B：C＝${frH(k, k + 1)}：${frH(fn, fd)}：${frH(1, k + 1)}＝<b>${R(sp)}</b>`,
        `このときBとCは合わせて${frH(fn, fd)}＋${frH(1, k + 1)}＝${qH(bc)}周。残り${qH(rest)}周を${d}分で進む`,
        `Aを${A}、Bを${B}、Cを${C}とすると、${d}分でBとCは(${B}＋${C})×${d}＝${(B + C) * d}。これが${qH(rest)}周なので、1周は${(B + C) * d}÷${qH(rest)}＝${qH(L)}`,
        `Aの1周：${qH(L)}÷${A}＝<b>${minH(lap)}</b>`,
        `AがBに1周差をつけるのは ${qH(L)}÷(${A}−${B})＝<b>${minH(over)}後</b>`,
      ],
    };
  },
};

// 周回の旅人算・確認問題1：和と差の比、出発点で出会う
TPL.sh2 = {
  sec: 'sh', src: '周回の旅人算 確認問題1', name: '池のまわり（和と差・出発点で出会う）', skill: ['和と差', '周回', '最小公倍数'],
  book: { m: 6, M: 24 },
  pick: rnd => { const m = ri(rnd, 2, 12); return { m, M: ri(rnd, m + 1, 60) }; },
  build({ m, M }){
    const [a, b] = ratio([M + m, M - m]);
    if(a > 9 || a === b) return null;
    const circ = (a + b) * m, lap = Q(circ, a);
    if(!secOk(lap) || isInt(lap) || circ > 120) return null;
    return {
      lead: `池のまわりを、A君とB君が反対の向きに走ると${m}分ごとに出会い、同じ向きに走ると${M}分ごとにA君がB君を追いこします。`,
      subs: [
        { q: 'A君とB君の速さの比を、もっとも簡単な整数の比で答えなさい。', a: R([a, b]), v: [a, b] },
        { q: 'A君がこの池のまわりを1周するのに、何分何秒かかりますか。', a: minAns(lap), v: val(lap) },
        { q: 'A君とB君が同じ地点から同時に反対の向きに走るとき、スタート地点で2人がはじめてまた出会うのは、出発してから何分後ですか。また、そのときA君は池を何周していますか。', a: `${circ}分後、${a}周`, v: [circ, a] },
      ],
      steps: [
        `1周を、（A＋B）の速さで${m}分、（A−B）の速さで${M}分 → 和：差＝${M}：${m}`,
        `A：B＝(和＋差)：(和−差)＝${M + m}：${M - m}＝<b>${R([a, b])}</b>`,
        `Aを${a}、Bを${b}とすると、1周は(${a}＋${b})×${m}＝${circ} → Aの1周は${circ}÷${a}＝<b>${minH(lap)}</b>（${qH(lap)}分）`,
        `同じ時間に進む周の数の比も${a}：${b}。2人とも「ちょうど何周」になる最初は、Aが${a}周・Bが${b}周のとき`,
        `${qH(lap)}×${a}＝<b>${circ}分後</b>、A君は<b>${a}周</b>`,
      ],
    };
  },
};

// 周回の旅人算・確認問題2：1周の時間から、出会う・出発点で重なる・回数
const LAPS = []; for(let s = 240; s <= 720; s += 30) LAPS.push(s);
TPL.sh3 = {
  sec: 'sh', src: '周回の旅人算 確認問題2', name: '池のまわり（1周の時間・出会う回数）', skill: ['周回', '最小公倍数'],
  book: { a: 360, b: 450, c: 540 },
  pick: rnd => ({ a: pick(rnd, LAPS), b: pick(rnd, LAPS), c: pick(rnd, LAPS) }),
  build({ a, b, c }){
    if(a >= b || c === a || c === b) return null;
    const tAC = Q(a * c, a + c);
    if(!isInt(tAC)) return null;
    const LAB = lcm(a, b), LBC = lcm(b, c);
    if(LAB > 3600 || LAB / a > 10 || LBC > 5400) return null;
    const cnt = Math.floor(LBC / tAC.n);
    if(LBC % tAC.n === 0 || cnt > 30 || cnt < 3) return null;
    return {
      lead: `公園の池のまわりを、A君、B君、Cさんの3人が出発点から同時に、A君とB君は同じ向きに、Cさんは反対の向きに、それぞれ一定の速さで何周も歩き続けます。A君、B君、Cさんが池のまわりを1周するのにかかる時間は、それぞれ${secH(a)}、${secH(b)}、${secH(c)}です。`,
      subs: [
        { q: 'A君とCさんが、出発してはじめて出会うのは何分何秒後ですか。', a: secH(tAC) + '後', v: val(tAC) },
        { q: 'A君とB君がまた同時に出発点を通るとき、それぞれ何周していますか。', a: `A君${LAB / a}周、B君${LAB / b}周`, v: [LAB / a, LAB / b] },
        { q: 'B君とCさんが出発点でまた出会うまでに、CさんはA君と何回出会っていますか。', a: `${cnt}回`, v: cnt },
      ],
      steps: [
        `1周を${secH(a)}・${secH(c)}の秒数（${a}秒・${c}秒）で考える。A君とCさんは向かい合うので、1周÷（速さの和）`,
        `1周を${a * c / gcd(a, c)}とすると、A君は1秒に${a * c / gcd(a, c) / a}、Cさんは${a * c / gcd(a, c) / c} → ${a * c / gcd(a, c)}÷(${a * c / gcd(a, c) / a}＋${a * c / gcd(a, c) / c})＝${tAC.n}秒＝<b>${secH(tAC)}後</b>`,
        `A君とB君が出発点にそろうのは、${a}秒と${b}秒の最小公倍数 ${LAB}秒後 → A君${LAB}÷${a}＝<b>${LAB / a}周</b>、B君${LAB}÷${b}＝<b>${LAB / b}周</b>`,
        `B君とCさんが出発点で出会うのは、${b}秒と${c}秒の最小公倍数 ${LBC}秒後（${secH(LBC)}後）`,
        `A君とCさんは${tAC.n}秒ごとに出会う → ${LBC}÷${tAC.n}＝${qH(Q(LBC, tAC.n))} → <b>${cnt}回</b>`,
      ],
    };
  },
};

// 周回の旅人算・確認問題3 (1)〜(3)：円周上の3つの点
TPL.sh4 = {
  sec: 'sh', src: '周回の旅人算 確認問題3(1)〜(3)', name: '円周上の3つの点（重なる時刻）', skill: ['周回', '最小公倍数'],
  book: { a: 10, P: 30, U: 45 },
  pick: rnd => {
    const a = ri(rnd, 4, 20), b = ri(rnd, a + 1, 3 * a), c2 = ri(rnd, 2 * b + 1, 8 * b);   // c は 0.5 秒きざみ
    const c = Q(c2, 2);
    const P = Q(a * b, b - a), U = div(mul(b, c), sub(c, b));
    return isInt(P) && isInt(U) ? { a, P: P.n, U: U.n } : { a, P: 0, U: 0 };
  },
  build({ a, P, U }){
    if(!P || !U || P <= a) return null;
    const b = Q(a * P, P - a);                       // Bの1周（秒）
    if(!isInt(b) || U <= b.n) return null;
    const c = Q(b.n * U, U - b.n);                    // Cの1周（秒）
    if(c.d > 2) return null;
    const tAC = div(mul(a, c), sub(c, a));
    if(!isInt(tAC)) return null;
    const all = lcm(P, U);
    if(all > 600 || all === P || all === U) return null;
    const L = [a, P, U].reduce(lcm, 1), sA = L / a, sB = sA - L / P, sC = sB - L / U;
    return {
      lead: `円周上の同じ位置から同時に出発して、同じ向きにまわる3つの点A、B、Cがあります。速さは速いものから順にA、B、Cで、Aは${a}秒でこの円を1周します。出発してからAとBがはじめて重なるのは${P}秒後、BとCがはじめて重なるのは${U}秒後です。3つの点の速さはそれぞれ一定です。`,
      subs: [
        { q: 'Bがこの円を1周するのに何秒かかりますか。', a: `${b.n}秒`, v: b.n },
        { q: 'AとCがはじめて重なるのは、出発してから何秒後ですか。', a: `${tAC.n}秒後`, v: tAC.n },
        { q: '3つの点がはじめて重なるのは、出発してから何秒後ですか。', a: `${all}秒後`, v: all },
      ],
      steps: [
        `円1周を${L}とすると、Aは1秒に${L}÷${a}＝${sA}`,
        `AとBは${P}秒で1周の差 → 速さの差は${L}÷${P}＝${L / P} → Bは${sA}−${L / P}＝${sB} → 1周${L}÷${sB}＝<b>${b.n}秒</b>`,
        `BとCは${U}秒で1周の差 → 差は${L}÷${U}＝${L / U} → Cは${sB}−${L / U}＝${sC}`,
        `AとCは ${L}÷(${sA}−${sC})＝<b>${tAC.n}秒後</b>`,
        `AとBは${P}秒ごと、BとCは${U}秒ごとに重なる → 3つそろうのは最小公倍数 <b>${all}秒後</b>`,
      ],
    };
  },
};

/* ════════ 往復の旅人算 ════════ */
// 何時間何分
function hmH(m){
  m = Q(m);
  if(val(m) < 60) return minH(m);
  const h = Math.floor(val(m) / 60), r = sub(m, h * 60);
  return `${h}時間${val(r) ? minH(r) : ''}`;
}
// 往復する人の位置（0〜L を行ったり来たり）。v は速さ、t は時刻（分数）
function zig(v, L, t){
  const d = mul(v, t), k = Math.floor(val(div(d, L))), r = sub(d, mul(k, L));
  return k % 2 === 0 ? r : sub(L, r);
}

// 往復の旅人算・必修例題1：1回目・2回目に出会う地点から道のりと速さ
TPL.ou1 = {
  sec: 'ou', src: '往復の旅人算 必修例題1', name: '往復して2回出会う（地点から道のり・速さ）', skill: ['往復', '比'],
  book: { x: 30, y: 10, h: 150 },
  pick: rnd => ({ x: ri(rnd, 8, 60), y: ri(rnd, 2, 40), h: pick(rnd, [60, 75, 80, 90, 100, 120, 135, 150, 160, 180, 200, 240]) }),
  build({ x, y, h }){
    if(!(2 * x > y && 3 * x > 2 * y && y > 0)) return null;
    const D = 3 * x - y;
    if(D - x <= 0 || D > 200) return null;
    const son = Q(2 * x * 60, h), fa = Q(2 * (D - x) * 60, h);
    if(!isInt(son) || !isInt(fa) || son.n === fa.n || val(son) > 80 || val(fa) > 80 || val(son) < 4) return null;
    const t1 = Q(h, 2);
    return {
      lead: `お父さんはオートバイで、太郎君は自転車で、A町とB町の間を1往復しました。お父さんはA町を、太郎君はB町を同時に出発しました。2人ははじめにB町から${x}kmの地点で出会い、追いこしたり追いこされたりすることなく、1回目に出会ってから${hmH(h)}後に、A町から${y}kmの地点でふたたび出会いました。`,
      subs: [
        { q: 'お父さんと太郎君の速さは、それぞれ時速何kmですか。', a: `お父さん 時速${fa.n}km、太郎君 時速${son.n}km`, v: [fa.n, son.n] },
        { q: 'A町とB町の間の道のりは何kmですか。', a: `${D}km`, v: D },
      ],
      steps: [
        `1回目に出会うまでに、2人が進んだ道のりの和はA町とB町の間1つ分。2回目までには3つ分 → 2回目までの時間は1回目までの3倍`,
        `太郎君は1回目までに${x}km → 2回目までに${x}×3＝${3 * x}km。これは「B町→A町」と「A町から${y}km」の和 → A町とB町の間は${3 * x}−${y}＝<b>${D}km</b>`,
        `1回目から2回目まで（${hmH(h)}）は、1回目までの時間の2倍 → 1回目までは${hmH(t1)}`,
        `太郎君 ${x}÷${qH(div(t1, 60))}＝<b>時速${son.n}km</b>、お父さん (${D}−${x})÷${qH(div(t1, 60))}＝<b>時速${fa.n}km</b>`,
      ],
    };
  },
};

// 往復の旅人算・確認問題1：出会う2つの地点の間の道のりから
TPL.ou3 = {
  sec: 'ou', src: '往復の旅人算 確認問題1', name: '往復して2回出会う（2地点の間から道のり）', skill: ['往復', '比'],
  book: { a: 8, b: 6, cd: 16 },
  pick: rnd => ({ a: ri(rnd, 3, 15), b: ri(rnd, 3, 15), cd: ri(rnd, 2, 30) }),
  build({ a, b, cd }){
    if(a === b || a >= 2 * b || b >= 2 * a) return null;
    const D = Q(cd * (a + b), 2 * Math.abs(a - b));
    if(!isInt(D) || D.n > 200 || D.n < 10) return null;
    const pD = 2 * b - a;      // D地のA地からの位置（比の目もり）
    const one = Q(cd, Math.abs(2 * a - 2 * b));
    return {
      lead: `2地点A、Bがあります。兄がA地から、弟がB地から同時に向かい合って出発しました。2人がはじめて出会った地点をC地とします。2人はそのまま進み、兄はB地に、弟はA地に着いたらすぐに引き返します。そして、ふたたび2人が出会った地点をD地とすると、C地とD地の間はちょうど${cd}kmでした。兄は時速${a}km、弟は時速${b}kmで進みます。`,
      subs: [ { q: 'A地とB地の間は何kmですか。', a: `${D.n}km`, v: D.n } ],
      steps: [
        `速さの比は 兄：弟＝${a}：${b}。A地とB地の間を${a}＋${b}＝${a + b}とする`,
        `1回目（C地）までに2人で${a + b}進む → 兄は${a} → C地はA地から${a}`,
        `2回目（D地）までに2人で${a + b}×3＝${3 * (a + b)}進む → 兄は${3 * a}。B地まで${a + b}進んで引き返し${3 * a}−${a + b}＝${2 * a - b} → D地はA地から${a + b}−${2 * a - b}＝${pD}`,
        `C地とD地の間は ${Math.max(a, pD)}−${Math.min(a, pD)}＝${Math.abs(a - pD)}。これが${cd}kmなので、1あたり${qH(one)}km`,
        `A地とB地の間は ${qH(one)}×${a + b}＝<b>${D.n}km</b>`,
      ],
    };
  },
};

// 往復の旅人算・必修例題2：2人の間の距離のグラフ
function segEvents(sp, L, tEnd){
  // それぞれが端に着く時刻（折り返し）を全部あつめる
  const bs = [Q(0)];
  for(const v of sp){ const T = div(L, v); for(let k = 1; val(mul(T, k)) <= val(tEnd) + 1e-9; k++) bs.push(mul(T, k)); }
  bs.push(Q(tEnd));
  bs.sort((p, q) => val(p) - val(q));
  return bs.filter((x, i) => i === 0 || val(x) - val(bs[i - 1]) > 1e-12);
}
function ou2Sim(t, h, L, tEnd){
  // 区切りの間は2人とも一定の向き → 出会う時刻を解く
  const bs = segEvents([t, h], L, tEnd), meets = [], overs = [];
  for(let i = 0; i + 1 < bs.length; i++){
    const a = bs[i], b = bs[i + 1], mid = div(add(a, b), 2);
    const pa = zig(t, L, a), qa = zig(h, L, a);
    const dirT = val(zig(t, L, mid)) > val(pa) ? 1 : -1, dirH = val(zig(h, L, mid)) > val(qa) ? 1 : -1;
    const vt = mul(t, dirT), vh = mul(h, dirH), rel = sub(vt, vh);
    if(!val(rel)) continue;
    const tm = add(a, div(sub(qa, pa), rel));   // pa + vt·s = qa + vh·s
    if(val(tm) > val(a) + 1e-12 && val(tm) <= val(b) + 1e-12){
      meets.push(tm);
      if(dirT === dirH) overs.push({ tm, a, pa, qa, dir: dirT });
    }
  }
  return { bs, meets, overs };
}
function ou2Svg(t, h, L, T, M){
  const nxt = segEvents([t, h], L, Q(4 * val(M))).find(x => val(x) > val(M) + 1e-9);
  const tEnd = val(nxt) + (val(nxt) - val(M)) * 0.7;
  const sim = ou2Sim(t, h, L, Q(Math.round(tEnd * 1000), 1000));
  const pts = [...sim.bs, ...sim.meets].map(val).filter(x => x <= tEnd + 1e-9).sort((p, q) => p - q);
  const dist = x => Math.abs(val(zig(t, L, Q(Math.round(x * 1e6), 1e6))) - val(zig(h, L, Q(Math.round(x * 1e6), 1e6))));
  const W = 270, H = 150, x0 = 26, y0 = 128, sx = (W - x0 - 18) / tEnd, mx = Math.max(...pts.map(dist)), sy = 100 / mx;
  const P = x => `${(x0 + x * sx).toFixed(1)},${(y0 - dist(x) * sy).toFixed(1)}`;
  const one = val(L) / t, two = val(L) / h;
  const dash = [one, two, val(T), val(nxt)].map(x => `<line x1="${x0 + x * sx}" y1="${y0}" x2="${x0 + x * sx}" y2="${y0 - dist(x) * sy}" stroke="#000" stroke-width=".8" stroke-dasharray="2,2"/>`).join('');
  const lab = [[one, '①'], [two, '②'], [val(T), String(val(T))], [val(M), String(val(M))]]
    .map(([x, s]) => `<text x="${x0 + x * sx}" y="${y0 + 12}" font-size="10" text-anchor="middle">${s}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="68mm" xmlns="http://www.w3.org/2000/svg">`
    + `<line x1="${x0}" y1="${y0}" x2="${W - 8}" y2="${y0}" stroke="#000"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="8" stroke="#000"/>`
    + `<text x="${x0 + 4}" y="14" font-size="10">距離</text><text x="${W - 8}" y="${H - 2}" font-size="10" text-anchor="end">時間（秒）</text><text x="${x0 - 4}" y="${y0 + 12}" font-size="10" text-anchor="end">0</text>`
    + dash + `<polyline fill="none" stroke="#000" stroke-width="1.4" points="${pts.map(P).join(' ')}"/>` + lab + `</svg>`;
}
TPL.ou2 = {
  sec: 'ou', src: '往復の旅人算 必修例題2', name: '往復のグラフ（2人の間の距離）', skill: ['往復', 'グラフ'],
  book: { t: 4, h: 3, L: 84 },
  pick: rnd => { const t = ri(rnd, 3, 9), h = ri(rnd, 2, 8); return { t, h, L: lcm(t, h) * ri(rnd, 1, 8) }; },
  build({ t, h, L }){
    if(!(h < t && 2 * h > t)) return null;
    const one = Q(L, t), two = Q(L, h);
    if(!isInt(one) || !isInt(two)) return null;
    const T = mul(one, 2), posH = sub(2 * L, mul(h, T));        // 2L/t 秒のときの花子さん（A地点から）
    const M = add(T, div(posH, t + h));
    if(!isInt(M) || val(M) >= val(Q(2 * L, h)) || val(M) >= 3 * val(one) || val(T) > 120) return null;
    const sim = ou2Sim(t, h, L, Q(1200));
    const ov = sim.overs[0];
    if(!ov || !isInt(ov.tm) || val(ov.tm) > 900) return null;
    // 説明用：太郎君の1秒を1とした位置
    const rel = Q(t - h, t);
    const gap = Math.abs(val(sub(ov.qa, ov.pa)));
    return {
      lead: `2地点A、Bがあります。太郎君と花子さんはAを同時に出発し、Bに向かってそれぞれ一定の速さで走り、AB間を何度も往復します。太郎君は花子さんより速く走ります。グラフは、2人が出発してからの、太郎君と花子さんの間の距離と時間のようすを表したものです。`,
      fig: ou2Svg(t, h, Q(L), T, M),
      subs: [
        { q: 'グラフの①、②の時間を求めなさい。', a: `①${one.n}秒、②${two.n}秒`, v: [one.n, two.n] },
        { q: `太郎君が花子さんをはじめて追いこすのは、出発してから${val(ov.tm) >= 60 ? '何分何秒後' : '何秒後'}ですか。`, a: secH(ov.tm) + '後', v: val(ov.tm) },
      ],
      steps: [
        `グラフが0になるのは2人が出会うとき、折れ曲がるのはどちらかが折り返すとき。${val(T)}秒は太郎君がAにもどったとき → 片道は${val(T)}÷2＝<b>${one.n}秒（①）</b>`,
        `太郎君が1秒に進む道のりを1とすると、AB間は${one.n}。${val(M)}秒で出会うとき、太郎君はAから${val(M)}−${val(T)}＝${val(M) - val(T)}`,
        `花子さんは${val(M)}秒で、Bまでの${one.n}と、Bから${one.n}−${val(M) - val(T)}＝${one.n - (val(M) - val(T))}を進んだ → ${one.n + one.n - (val(M) - val(T))}÷${val(M)}＝${qH(Q(h, t))}（1秒あたり）`,
        `②は花子さんがBに着く時間：${one.n}÷${qH(Q(h, t))}＝<b>${two.n}秒</b>`,
        `${val(ov.a)}秒のとき、2人は同じ向き（${ov.dir > 0 ? 'B' : 'A'}の方）に進んでいて、太郎君は花子さんの${qH(Q(gap, t))}うしろにいる（2人の動きを図にかくとわかる）`,
        `1秒に1−${qH(Q(h, t))}＝${qH(rel)}ずつ縮まる → ${qH(Q(gap, t))}÷${qH(rel)}＝${qH(sub(ov.tm, ov.a))}秒 → <b>${secH(ov.tm)}後</b>`,
      ],
    };
  },
};
/* ════════ 速さと比の利用 ════════ */
const T10 = x => Q(x, 10);
// 山道：上り・下りの時間の和から2つのルートの道のり
TPL.hr1 = {
  sec: 'hr', src: '速さと比の利用 必修例題1', name: '2つの登山コース（上り・下り）', skill: ['和と差', '比'],
  book: { u: 30, w: 54, W: 108, E: 72 },
  pick: rnd => { const u = pick(rnd, [20, 25, 30, 40]), w = pick(rnd, [40, 45, 50, 54, 60]); const W = ri(rnd, 40, 160); return { u, w, W, E: ri(rnd, 20, W - 5) }; },
  build({ u, w, W, E }){
    if(w <= u || E >= W) return null;
    const U = T10(u), Wv = T10(w), WW = T10(W), EE = T10(E);
    const T1 = mul(add(div(WW, U), div(EE, Wv)), 60), T2 = mul(add(div(EE, U), div(WW, Wv)), 60);
    if(!isInt(T1) || !isInt(T2) || val(T1) > 600) return null;
    const dif = sub(WW, EE), sum_ = add(WW, EE), kd = sub(div(1, U), div(1, Wv)), ks = add(div(1, U), div(1, Wv));
    return {
      lead: `山頂へ登るコースが2つあります（西ルートと東ルート）。ある日、太郎君は西ルートを上り、東ルートを下りたところ、${hmH(T1)}かかりました。別の日に、東ルートを上り、西ルートを下りたところ、${hmH(T2)}かかりました。太郎君は、上り道では時速${decS(U)}km、下り道では時速${decS(Wv)}kmで歩きます。休けいの時間は考えません。`,
      subs: [
        { q: '西ルートは東ルートより何km長いですか。', a: `${decS(dif)}km`, v: val(dif) },
        { q: '西ルートの道のりは何kmですか。', a: `${decS(WW)}km`, v: val(WW) },
      ],
      steps: [
        `2日の時間の差 ${hmH(T1)}−${hmH(T2)}＝${val(T1) - val(T2)}分。同じ道のりなら上りも下りもそれぞれ1回ずつなので、差は「西と東の差の部分」を上るか下るかの差`,
        `1kmあたり、上りは${qH(div(60, U))}分、下りは${qH(div(60, Wv))}分 → 1kmにつき${qH(mul(kd, 60))}分の差 → ${val(T1) - val(T2)}÷${qH(mul(kd, 60))}＝<b>${decS(dif)}km</b>`,
        `2日の時間の和 ${val(T1) + val(T2)}分は、西と東の両方を上りと下りで1回ずつ → 1kmにつき${qH(mul(ks, 60))}分 → 西＋東＝${val(T1) + val(T2)}÷${qH(mul(ks, 60))}＝${decS(sum_)}km`,
        `西＝(${decS(sum_)}＋${decS(dif)})÷2＝<b>${decS(WW)}km</b>`,
      ],
    };
  },
};
// 峠をこえて行き帰り：A→C の上りの時間
TPL.hr3 = {
  sec: 'hr', src: '速さと比の利用 確認問題1', name: '峠の行き帰り（上りの時間）', skill: ['和と差'],
  book: { u: 30, w: 50, x: 45, y: 30 },
  pick: rnd => ({ u: pick(rnd, [20, 25, 30, 40]), w: pick(rnd, [40, 45, 50, 60]), x: ri(rnd, 15, 120), y: ri(rnd, 15, 120) }),
  build({ u, w, x, y }){
    if(w <= u || x === y) return null;
    const U = T10(u), V = T10(w), X = T10(x), Y = T10(y);
    const T1 = mul(add(div(X, U), div(Y, V)), 60), T2 = mul(add(div(Y, U), div(X, V)), 60), up = mul(div(X, U), 60);
    if(!isInt(T1) || !isInt(T2) || !isInt(up) || val(T1) > 480) return null;
    const ks = add(div(1, U), div(1, V)), kd = sub(div(1, U), div(1, V)), S = add(X, Y), D = sub(X, Y);
    return {
      lead: `A地点から峠のC地点をこえてB地点まで行くのに${hmH(T1)}、B地点からA地点にもどるのに${hmH(T2)}かかりました。上りは時速${decS(U)}km、下りは時速${decS(V)}kmで歩きます（A→Cは上り、C→Bは下り）。`,
      subs: [ { q: 'A地点からC地点まで上るのに、何時間何分かかりましたか。', a: hmH(up), v: val(up) } ],
      steps: [
        `行きと帰りで、AC間とCB間をそれぞれ上りと下りで1回ずつ歩く → 和${val(T1) + val(T2)}分 → 1kmにつき${qH(mul(ks, 60))}分 → AC＋CB＝${val(T1) + val(T2)}÷${qH(mul(ks, 60))}＝${decS(S)}km`,
        `差 ${Math.abs(val(T1) - val(T2))}分は、AC と CB の差の部分を上るか下るかの差 → 1kmにつき${qH(mul(kd, 60))}分 → 差は${decS(Q(Math.abs(D.n), D.d))}km`,
        `${val(D) > 0 ? '行きの方が長くかかるので AC の方が長い' : '帰りの方が長くかかるので CB の方が長い'} → AC＝(${decS(S)}${val(D) > 0 ? '＋' : '−'}${decS(Q(Math.abs(D.n), D.d))})÷2＝${decS(X)}km`,
        `${decS(X)}÷${decS(U)}＝${qH(div(X, U))}時間＝<b>${hmH(up)}</b>`,
      ],
    };
  },
};
// 歩数と歩幅：兄と弟
TPL.hr2 = {
  sec: 'hr', src: '速さと比の利用 必修例題2', name: '歩数と歩幅（向かい合って出会う）', skill: ['比'],
  book: { m: 1200, n: 900, k: 7, dpm: 20, ds: 5 },
  pick: rnd => {
    const sY = ri(rnd, 45, 80), ds = ri(rnd, 3, 12), y = ri(rnd, 60, 110), dpm = ri(rnd, 5, 30), b = y + dpm;
    const [r1, r2] = ratio([b * (sY + ds), y * sY]);
    if(r1 <= r2 || r1 > 40) return { m: 0 };
    // 歩数の倍率 f0 を、待ち時間 k と全体の時間が整数になるものから選ぶ
    const fs = [];
    for(let f0 = 1; r1 * f0 <= 3000; f0++){
      const m = r1 * f0, n = r2 * f0, k = Q(m * m - n * n, n * b);
      if(n >= 200 && isInt(k) && k.n >= 2 && k.n <= 20 && (m + n) % b === 0) fs.push({ m, n, k: k.n, dpm, ds });
    }
    return fs.length ? pick(rnd, fs) : { m: 0 };
  },
  build({ m, n, k, dpm, ds }){
    if(!m || m <= n || m > 3000 || n < 200 || k < 2 || k > 20) return null;
    const b = Q(m * m - n * n, n * k);
    if(!isInt(b) || b.n <= dpm) return null;
    const y = b.n - dpm, tot = Q(m + n, b.n), rr = Q(m * y, n * b.n);
    if(val(rr) <= 1 || !isInt(tot)) return null;
    const sY = div(ds, sub(rr, 1)), sB = add(sY, ds);
    if(!isInt(sY) || sY.n < 30 || sY.n > 90) return null;
    const dist = div(mul(m + n, sB), 100);
    if(!decOk(dist) && !isInt(dist)) return null;
    const tr = ratio([Q(n, m), Q(m, n)]), ta = Q(k * tr[0], tr[1] - tr[0]);
    return {
      lead: `家と駅の間が1本の道で結ばれています。兄は家から駅へ、弟は駅から家へ向かって同時に歩き始めたところ、兄は${m}歩歩いたところで弟と出会い、それから${n}歩歩いて駅に着きました。また、兄が駅に着いてから${k}分後に、弟は家に着きました。兄の歩数は弟の歩数より1分間あたり${dpm}歩多く、兄の歩幅は弟の歩幅より${ds}cm長いものとします。`,
      subs: [
        { q: '兄は家から駅まで歩くのに何分かかりましたか。', a: `${tot.n}分`, v: tot.n },
        { q: '弟は1分間に何歩歩きますか。', a: `${y}歩`, v: y },
        { q: '家と駅は何mはなれていますか。', a: `${decS(dist)}m`, v: val(dist) },
      ],
      steps: [
        `出会うまで同じ時間に、兄は${m}歩ぶん、弟は兄の${n}歩ぶんを進んだ → 速さの比 兄：弟＝${m}：${n}`,
        `出会ってから、兄は${n}歩ぶん、弟は兄の${m}歩ぶんを進む → かかる時間の比 兄：弟＝${n}÷${m}：${m}÷${n}＝${R(tr)}`,
        `この差${tr[1] - tr[0]}が${k}分 → 兄は出会ってから駅まで${k}×${tr[0]}÷${tr[1] - tr[0]}＝${qH(ta)}分 → 1分に${n}÷${qH(ta)}＝${b.n}歩 → 家から駅まで${m + n}÷${b.n}＝<b>${tot.n}分</b>`,
        `弟は${b.n}−${dpm}＝<b>${y}歩</b>（1分間）`,
        `速さの比＝歩数の比×歩幅の比 → 歩幅の比 兄：弟＝${m}÷${b.n}：${n}÷${y}＝${R(ratio([Q(m, b.n), Q(n, y)]))} → 差${ds}cmから 兄の歩幅は${sB.n}cm`,
        `${m + n}×${sB.n}÷100＝<b>${decS(dist)}m</b>`,
      ],
    };
  },
};
// 歩数と歩幅：向かい合って歩く2人の距離
TPL.hr4 = {
  sec: 'hr', src: '速さと比の利用 確認問題3', name: '歩数と歩幅（すれちがいから道のり）', skill: ['比'],
  book: { m: 435, n: 290, ds: 12, p: 6, q: 5 },
  pick: rnd => {
    const sA = ri(rnd, 40, 75), ds = ri(rnd, 3, 15), sH = sA + ds, p = ri(rnd, 3, 9), q = ri(rnd, 2, 9);
    const [r1, r2] = ratio([p * sH, q * sA]);
    if(r1 <= r2 || r1 > 30) return { m: 0 };
    const f0 = ri(rnd, 2, 60);
    return { m: r1 * f0, n: r2 * f0, ds, p, q };
  },
  build({ m, n, ds, p, q }){
    if(!m || m <= n || m > 1500 || n < 60 || p === q) return null;
    const rr = Q(m * q, n * p);                  // 歩幅の比 花子÷秋子
    if(val(rr) <= 1) return null;
    const sA = div(ds, sub(rr, 1)), sH = add(sA, ds);
    if(!isInt(sA) || sA.n < 30 || sA.n > 90) return null;
    const AB = div(mul(m + n, sH), 100);
    if(!isInt(AB) && !decOk(AB)) return null;
    const st = ratio([Q(m, p), Q(n, q)]);
    return {
      lead: `花子さんがA地からB地に向かって歩き始め、同時に秋子さんがB地からA地に向かって歩き始めました。花子さんは${m}歩歩いたところで秋子さんとすれちがい、それから${n}歩歩いてB地に着きました。花子さんと秋子さんの歩幅の差は${ds}cmで、花子さんが${p}歩歩く間に秋子さんは${q}歩歩きます。`,
      subs: [ { q: 'A地からB地までは何mありますか。', a: `${decS(AB)}m`, v: val(AB) } ],
      steps: [
        `すれちがうまで同じ時間に、花子さんは${m}歩ぶん、秋子さんは花子さんの${n}歩ぶん進んだ → 速さの比 花子：秋子＝${R(ratio([m, n]))}`,
        `歩数の比（同じ時間）は ${p}：${q}`,
        `歩幅の比＝速さの比÷歩数の比 → ${frH(ratio([m, n])[0], p)}：${frH(ratio([m, n])[1], q)}＝${R(st)}`,
        `差${st[0] - st[1]}が${ds}cm → 花子さんの歩幅は${ds}×${st[0]}÷${st[0] - st[1]}＝${sH.n}cm`,
        `(${m}＋${n})×${sH.n}÷100＝<b>${decS(AB)}m</b>`,
      ],
    };
  },
};

/* ════════ 時計算 ════════ */
// 時刻（0時からの分、分数）→「4時38 2/11分」
function clockH(T){
  T = Q(T);
  let hh = Math.floor(val(T) / 60);
  const mm = sub(T, hh * 60);
  hh = hh % 12; if(hh === 0) hh = 12;
  return `${hh}時${qH(mm)}分`;
}
const md360 = x => ((x % 360) + 360) % 360;
const adist = (p, q) => { const d = md360(p - q); return Math.min(d, 360 - d); };
// 文字盤（数字なし・回してある）
function clockSvg(Hd, Md, rot, th){
  const c = 75, r = 62, P = (a, rr) => [c + rr * Math.sin(a * Math.PI / 180), c - rr * Math.cos(a * Math.PI / 180)];
  let s = `<svg viewBox="0 0 150 150" width="44mm" xmlns="http://www.w3.org/2000/svg"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#000" stroke-width="1.2"/>`;
  for(let i = 0; i < 12; i++){ const a = i * 30 + rot, [x1, y1] = P(a, r), [x2, y2] = P(a, r - 7); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="1.2"/>`; }
  const hand = (a, rr, w) => { const [x, y] = P(a, rr), [l1x, l1y] = P(a - 6, rr - 9), [l2x, l2y] = P(a + 6, rr - 9); return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#000" stroke-width="${w}"/><polyline points="${l1x},${l1y} ${x},${y} ${l2x},${l2y}" fill="none" stroke="#000" stroke-width="${w}"/>`; };
  const hA = Hd + rot, mA = Md + rot;
  s += hand(mA, r - 4, 1.6) + hand(hA, r - 24, 1.9) + `<circle cx="${c}" cy="${c}" r="2.5" fill="#fff" stroke="#000"/>`;
  // 小さい方の角に弧と角度
  let a0 = hA, a1 = mA; if(md360(a1 - a0) > 180){ const t = a0; a0 = a1; a1 = t; }
  const span = md360(a1 - a0), [sx, sy] = P(a0, 16), [ex, ey] = P(a0 + span, 16), [tx, ty] = P(a0 + span / 2, 30);
  s += `<path d="M${sx},${sy} A16,16 0 0 1 ${ex},${ey}" fill="none" stroke="#000"/><text x="${tx}" y="${ty + 4}" font-size="11" text-anchor="middle">${th}°</text></svg>`;
  return s;
}
TPL.ck1 = {
  sec: 'ck', src: '時計算 必修例題1・確認問題1', name: '数字のない文字盤（時刻と直角）', skill: ['時計'],
  book: { h: 3, m: 40, rot: 300 }, book2: { h: 9, m: 20, rot: 60 },
  pick: rnd => ({ h: ri(rnd, 0, 11), m: pick(rnd, [10, 20, 30, 40, 50]), rot: 30 * ri(rnd, 0, 11) }),
  build({ h, m, rot }){
    const Hd = 30 * h + m / 2, Md = 6 * m, th = adist(Hd, Md);
    if(th < 20 || th > 170 || m % 10) return null;
    const off = m / 2;
    const cwHM = md360(Md - Hd) === th;       // 短針から時計回りに長針
    const kk = cwHM ? Math.ceil(th / 30) * 30 : Math.floor(th / 30) * 30;
    const d0 = md360(Md - Hd);
    const tg = [90, 270, 450, 630, 810].filter(x => x > d0)[1];
    const dt = div(tg - d0, Q(11, 2)), T = add(60 * h + m, dt);
    return {
      lead: '右の図は、時計の文字盤（数字は書いていない）をある方向から見たもので、長針は文字盤の目盛りをちょうど指しています。',
      fig: clockSvg(Hd, Md, rot, th),
      subs: [
        { q: 'この時計が指している時刻は何時何分ですか。', a: clockH(60 * h + m), v: 60 * h + m },
        { q: 'このあと、長針と短針が2度目に直角になるのは何時何分ですか。', a: clockH(T), v: val(T) },
      ],
      steps: [
        `目盛りは30°ごと。長針は目盛りの上なので、短針が目盛りからどれだけ進んでいるかを見る → ${cwHM ? `${kk}−${th}` : `${th}−${kk}`}＝${off}°`,
        `短針は1分に0.5°進む → ${off}÷0.5＝${m}分 → 長針は${m}分の目盛り（${m / 5}の数字）。そこから数えて短針は${h === 0 ? 12 : h}と${h + 1}の間 → <b>${clockH(60 * h + m)}</b>`,
        `いま、長針は短針より時計回りに${d0}°先。長針は短針より1分に5.5°多く進む`,
        `直角になるのは、この角が90°・270°・450°…になるとき。2度目は${tg}°のとき → (${tg}−${d0})÷5.5＝${qH(dt)}分後 → <b>${clockH(T)}</b>`,
      ],
    };
  },
};
// 短針が「長針と○時の方向の作る角」を2等分する
const DIRN = { 0: '12時', 90: '3時', 180: '6時', 270: '9時' };
function bisect(h, R){
  // 「短針の角×2＋360×j ＝ 長針の角＋R」（j は −2〜2）で、短針が小さい方の角の中にあるもの
  for(let j = -2; j <= 2; j++){
    const t = Q(60 * h + 360 * j - R, 5);
    if(val(t) <= 0 || val(t) >= 60) continue;
    const Hd = 30 * h + val(t) / 2, Md = 6 * val(t);
    if(adist(Hd, Md) > 0.5 && adist(Hd, Md) < 89.5 && Math.abs(adist(Hd, R) - adist(Hd, Md)) < 1e-9) return { t, j };
  }
  return null;
}
function ckBis(key, src, name, refs, book, book2){
  TPL[key] = {
    sec: 'ck', src, name, skill: ['時計'], book, book2,
    pick: rnd => ({ h: ri(rnd, 0, 11), R: pick(rnd, refs) }),
    build({ h, R }){
      const s = bisect(h, R);
      if(!s) return null;
      const { t, j } = s, hh = h === 0 ? 12 : h;
      return {
        lead: `${hh}時と${hh === 12 ? 1 : hh + 1}時の間で、時計の長針の方向と${DIRN[R]}の方向とが作る角を、短針がちょうど2等分するのは${hh}時何分ですか。`,
        subs: [ { q: '', a: clockH(add(60 * h, t)), v: val(add(60 * h, t)) } ],
        steps: [
          `12時の方向から時計回りの角で考える。${hh}時ちょうどの短針は${30 * h}°、${DIRN[R]}の方向は${R}°`,
          `短針が2等分するとき「短針の角×2${j > 0 ? `＋${360 * j}` : ''}＝長針の角＋${R + 360 * Math.max(0, -j)}」`,
          `${hh}時ちょうどでは 左が${60 * h + 360 * Math.max(0, j)}°、右が${R + 360 * Math.max(0, -j)}° → 差${60 * h + 360 * j - R}°`,
          `1分で、長針は6°、短針×2は1°ふえる → 差は1分に5°ちぢまる → ${60 * h + 360 * j - R}÷5＝${qH(t)}分 → <b>${clockH(add(60 * h, t))}</b>`,
        ],
      };
    },
  };
}
ckBis('ck2', '時計算 必修例題2', '短針が2等分（12時・6時の方向）', [0, 180], { h: 2, R: 0 });
ckBis('ck3', '時計算 確認問題2・3', '短針が2等分（3時・9時の方向）', [90, 270], { h: 5, R: 90 }, { h: 0, R: 90 });
// 長針と短針が、ある方向をはさんで左右対称
TPL.ck4 = {
  sec: 'ck', src: '時計算 必修例題3・確認問題4', name: '長針と短針が左右対称', skill: ['時計'],
  book: { h: 9, D: 0 }, book2: { h: 2, D: 0 },
  pick: rnd => ({ h: ri(rnd, 1, 11), D: pick(rnd, [0, 0, 180, 90, 270]) }),
  build({ h, D }){
    for(let k = 0; k <= 3; k++){
      const S = 2 * D + 360 * k;
      const t = Q((S - 30 * h) * 2, 13);
      if(val(t) <= 0 || val(t) >= 60) continue;
      const Hd = 30 * h + val(t) / 2, Md = 6 * val(t);
      if(!(adist(Hd, D) < 89.9 && adist(Md, D) < 89.9 && adist(Hd, Md) > 1)) continue;
      return {
        lead: `${h}時と${h + 1}時の間で、長針と短針が${DIRN[D]}の方向をはさんで左右対称の位置にくるのは${h}時何分ですか。`,
        subs: [ { q: '', a: clockH(add(60 * h, t)), v: val(add(60 * h, t)) } ],
        steps: [
          `12時の方向から時計回りの角で考える。左右対称のとき、短針の角と長針の角の和が${S}°になる`,
          `${h}時ちょうどの和は、短針${30 * h}°＋長針0°＝${30 * h}°`,
          `1分で、長針は6°、短針は0.5° → 和は1分に6.5°ふえる`,
          `(${S}−${30 * h})÷6.5＝${qH(t)}分 → <b>${clockH(add(60 * h, t))}</b>`,
        ],
      };
    }
    return null;
  },
};

/* ════════ 通過算 ════════ */
const kmh = ms => mul(ms, Q(18, 5));        // 秒速→時速
TPL.tu1 = {
  sec: 'tu', src: '通過算 必修例題1', name: '2台の電車のすれちがい・追いこし', skill: ['通過'],
  book: { a: 15, LA: 180, b: 10, t1: 16 },
  pick: rnd => { const a = ri(rnd, 10, 30); return { a, LA: 10 * ri(rnd, 8, 30), b: ri(rnd, 5, a - 2), t1: ri(rnd, 6, 30) }; },
  build({ a, LA, b, t1 }){
    if(b >= a) return null;
    const LB = (a + b) * t1 - LA;
    if(LB < 60 || LB > 500 || LB % 5) return null;
    const t2 = Q(LA + LB, a - b);
    if(!isInt(t2) || t2.n > 300) return null;
    return {
      lead: `電車Aの速さは秒速${a}m、長さは${LA}m、電車Bの速さは秒速${b}mです。`,
      subs: [
        { q: `2台の電車が反対の向きに進むとき、すれちがい始めてからすれちがい終わるまでに${t1}秒かかりました。電車Bの長さは何mですか。`, a: `${LB}m`, v: LB },
        { q: '次に、2台の電車が同じ向きに進みました。AがBに追いつき始めてから追いこし終わるまでに何秒かかりますか。', a: `${t2.n}秒`, v: t2.n },
      ],
      steps: [
        `すれちがう間に、2台が進む道のりの和は2台の長さの和 → (${a}＋${b})×${t1}＝${(a + b) * t1}m → B＝${(a + b) * t1}−${LA}＝<b>${LB}m</b>`,
        `追いこす間に、AはBより2台の長さの和だけ多く進む → (${LA}＋${LB})÷(${a}−${b})＝<b>${t2.n}秒</b>`,
      ],
    };
  },
};
TPL.tu2 = {
  sec: 'tu', src: '通過算 必修例題2・確認問題2', name: '鉄橋（駅）の両端で出会って離れる', skill: ['通過', '比'],
  book: { v1: 72, L1: 120, L2: 335, K: 140, st: 0 }, book2: { v1: 100, L1: 164, L2: 533, K: 261, st: 1 },
  pick: rnd => ({ v1: pick(rnd, [54, 72, 90, 108, 126, 144, 100, 80]), L1: 2 * ri(rnd, 40, 120), L2: ri(rnd, 150, 600), K: ri(rnd, 100, 450), st: ri(rnd, 0, 1) }),
  build({ v1, L1, L2, K, st }){
    if(L2 <= K + 20) return null;
    const v2 = Q(v1 * (L2 - K), L1 + K);
    if(!isInt(v2) || v2.n < 30 || v2.n > 130) return null;
    const pl = st ? '駅' : '鉄橋', r = ratio([L1 + K, L2 - K]);
    return {
      lead: `時速${v1}kmで走る長さ${L1}mの列車と、長さ${L2}mの貨物列車が、長さ${K}mの${pl}の片方の端で出会い、もう一方の端で離れました。`,
      subs: [ { q: '貨物列車の速さは時速何kmですか。', a: `時速${v2.n}km`, v: v2.n } ],
      steps: [
        `出会ってから離れるまでに、列車は（${pl}の長さ＋自分の長さ）＝${K}＋${L1}＝${K + L1}m進む`,
        `同じ時間に、貨物列車は（自分の長さ−${pl}の長さ）＝${L2}−${K}＝${L2 - K}m進む`,
        `速さの比 列車：貨物＝${K + L1}：${L2 - K}＝${R(r)} → ${v1}×${frH(r[1], r[0])}＝<b>時速${v2.n}km</b>`,
      ],
    };
  },
};
TPL.tu3 = {
  sec: 'tu', src: '通過算 必修例題3・確認問題3', name: '鉄橋とトンネル（完全にかくれる）', skill: ['通過', '和と差'],
  book: { L: 360, t1: 300, n: 3, t2: 660 }, book2: { L: 180, t1: 200, n: 2, t2: 184 },
  // t1・t2 は 0.1秒単位
  pick: rnd => ({ L: 10 * ri(rnd, 10, 40), t1: 10 * ri(rnd, 15, 60), n: ri(rnd, 2, 4), t2: ri(rnd, 100, 900) }),
  build({ L, t1, n, t2 }){
    const T1 = Q(t1, 10), T2 = Q(t2, 10);
    const v = div((n + 1) * L, sub(mul(n, T1), T2));
    if(val(v) <= 0) return null;
    const K = sub(mul(v, T1), L), km = kmh(v);
    if(!isInt(km) || !isInt(K) || km.n < 50 || km.n > 300 || K.n < 100 || K.n > 3000) return null;
    const ts = x => decOk(x) ? (val(x) >= 60 && isInt(x) ? secH(x) : `${decS(x)}秒`) : qH(x) + '秒';
    return {
      lead: `一定の速さで走る長さ${L}mの列車が、ある鉄橋を渡り始めてから渡り終わるまでに${ts(T1)}かかります。また、その鉄橋の${n}倍の長さのトンネルを通りぬけるとき、列車が完全にかくれている時間は${ts(T2)}です。`,
      subs: [
        { q: 'この列車の速さは時速何kmですか。', a: `時速${km.n}km`, v: km.n },
        { q: '鉄橋の長さは何mですか。', a: `${K.n}m`, v: K.n },
      ],
      steps: [
        `鉄橋を渡る：（鉄橋＋列車）＝（鉄橋＋${L}）を${ts(T1)}で進む`,
        `トンネルにかくれる：（トンネル−列車）＝（鉄橋×${n}−${L}）を${ts(T2)}で進む`,
        `鉄橋を${n}つ分にそろえる：（鉄橋×${n}＋${L * n}）を${decS(mul(T1, n))}秒 → （鉄橋×${n}−${L}）との差 ${L * n}＋${L}＝${L * (n + 1)}mを、${decS(mul(T1, n))}−${decS(T2)}＝${decS(sub(mul(T1, n), T2))}秒で進む`,
        `秒速 ${L * (n + 1)}÷${decS(sub(mul(T1, n), T2))}＝${decS(v)}m → <b>時速${km.n}km</b>`,
        `鉄橋 ${decS(v)}×${decS(T1)}−${L}＝<b>${K.n}m</b>`,
      ],
    };
  },
};
TPL.tu4 = {
  sec: 'tu', src: '通過算 確認問題1', name: 'トンネルと鉄橋から列車の長さ', skill: ['通過', '和と差'],
  book: { D1: 1000, t1: 60, D2: 600, t2: 40 },
  pick: rnd => { const D1 = 50 * ri(rnd, 12, 50); return { D1, t1: ri(rnd, 30, 120), D2: 50 * ri(rnd, 4, D1 / 50 - 2), t2: ri(rnd, 15, 100) }; },
  build({ D1, t1, D2, t2 }){
    if(D2 >= D1 || t2 >= t1) return null;
    const v = Q(D1 - D2, t1 - t2), L = sub(mul(v, t1), D1);
    if(!isInt(L) || L.n < 60 || L.n > 500 || !(isInt(v) || decOk(v))) return null;
    const km = (D1 % 1000 === 0) ? `${D1 / 1000}km` : `${D1}m`;
    return {
      lead: `ある列車が、長さ${km}のトンネルを通過するのに${t1}秒かかりました。また、長さ${D2}mの鉄橋を渡るのに${t2}秒かかりました。`,
      subs: [ { q: 'この列車の長さは何mですか。', a: `${L.n}m`, v: L.n } ],
      steps: [
        `トンネル：（${D1}＋列車）を${t1}秒、鉄橋：（${D2}＋列車）を${t2}秒`,
        `差 ${D1}−${D2}＝${D1 - D2}mを、${t1}−${t2}＝${t1 - t2}秒で進む → 秒速${decS(v)}m`,
        `${decS(v)}×${t1}−${D1}＝<b>${L.n}m</b>`,
      ],
    };
  },
};

/* ════════ 流水算 ════════ */
TPL.ry1 = {
  sec: 'ry', src: '流水算 必修例題1・確認問題1', name: '2せきの船（もう1せきの下りの時間）', skill: ['流水', '比'],
  book: { pu: 60, pd: 15, qu: 80 }, book2: { pu: 90, pd: 60, qu: 120 },
  pick: rnd => { const pu = 5 * ri(rnd, 6, 36); return { pu, pd: 5 * ri(rnd, 2, pu / 5 - 1), qu: 5 * ri(rnd, 6, 48) }; },
  build({ pu, pd, qu }){
    if(pd >= pu || qu === pu) return null;
    const c2 = sub(Q(1, pd), Q(1, pu));                 // 流れの速さ×2（1分にAB間のいくつ分）
    const qd = div(1, add(Q(1, qu), c2));
    if(!isInt(qd) || qd.n >= qu || qd.n < 5) return null;
    const L = [pu, pd, qu, qd.n].reduce(lcm, 1);
    const sp = x => L / x;
    return {
      lead: `一定の速さで流れている川があります。この川の下流のA地点から上流のB地点までを、P、Qの2せきの船が往復します。船Pはこの川を上るのに${hmH(pu)}、下るのに${hmH(pd)}かかり、船Qは上るのに${hmH(qu)}かかります。`,
      subs: [ { q: `船Qがこの川を下るのに${qd.n >= 60 ? '何時間何分' : '何分'}かかりますか。`, a: hmH(qd), v: qd.n }, ],
      steps: [
        `AB間を${L}とすると、Pの上りは1分に${sp(pu)}、下りは${sp(pd)}、Qの上りは${sp(qu)}`,
        `下り−上り＝流れの速さ×2 → 流れは(${sp(pd)}−${sp(pu)})÷2＝${qH(Q(sp(pd) - sp(pu), 2))}`,
        `Qの下り＝Qの上り＋流れ×2＝${sp(qu)}＋${sp(pd) - sp(pu)}＝${sp(qu) + sp(pd) - sp(pu)}`,
        `${L}÷${sp(qu) + sp(pd) - sp(pu)}＝<b>${hmH(qd)}</b>`,
      ],
    };
  },
};
TPL.ry2 = {
  sec: 'ry', src: '流水算 必修例題2・確認問題3', name: '流れの速さが変わる（静水時の速さ）', skill: ['流水'],
  book: { s: 12, c: 3, f: 15, D: 45, dn: 1 }, book2: { s: 20, c: 5, f: 8, D: 90, dn: 0 },
  // f は「流れの速さが何倍になったか」×10
  pick: rnd => ({ s: ri(rnd, 8, 30), c: ri(rnd, 1, 6), f: pick(rnd, [5, 8, 12, 15, 20]), D: 5 * ri(rnd, 3, 24), dn: ri(rnd, 0, 1) }),
  build({ s, c, f, D, dn }){
    const F = Q(f, 10), c2 = mul(c, F);
    const v1 = dn ? s + c : s - c, v2 = dn ? sub(s, c2) : add(s, c2);
    if(v1 <= 0 || val(v2) <= 0 || s <= 2 * c) return null;
    const T1 = Q(D * 60, v1), T2 = mul(div(D, v2), 60);
    if(!isInt(T1) || !isInt(T2) || val(T2) > 720) return null;
    const a = Q(D, 1), w1 = div(a, div(T1, 60)), w2 = div(a, div(T2, 60)), dif = Q(Math.abs(w1.n * w2.d - w2.n * w1.d), w1.d * w2.d);
    if(!decOk(w1) || !decOk(w2)) return null;
    const pct = f === 15 ? '1.5倍' : f === 20 ? '2倍' : f === 12 ? '1.2倍' : `${f * 10}%`;
    return {
      lead: `ある船が、長さ${D}kmの川を${dn ? '下る' : '上る'}のに${hmH(T1)}かかりました。同じところを${dn ? '上る' : '下る'}ときは、川の流れの速さが${dn ? '下る' : '上る'}ときの${pct}になっていたので、${hmH(T2)}かかりました。`,
      subs: [ { q: 'この船の静水時の速さは時速何kmですか。', a: `時速${s}km`, v: s } ],
      steps: [
        `${dn ? '下り' : '上り'}の速さ ${D}÷${qH(div(T1, 60))}＝時速${decS(w1)}km（静水時${dn ? '＋' : '−'}流れ）`,
        `${dn ? '上り' : '下り'}の速さ ${D}÷${qH(div(T2, 60))}＝時速${decS(w2)}km（静水時${dn ? '−' : '＋'}流れ×${decS(F)}）`,
        `2つの差 ${decS(dif)}km は、流れ×(1＋${decS(F)})＝流れ×${decS(add(1, F))} にあたる → 流れは ${decS(dif)}÷${decS(add(1, F))}＝時速${c}km`,
        `静水時 ${decS(w1)}${dn ? '−' : '＋'}${c}＝<b>時速${s}km</b>`,
      ],
    };
  },
};
TPL.ry3 = {
  sec: 'ry', src: '流水算 必修例題3・確認問題5', name: 'エンジンが止まって流された時間', skill: ['流水', '比'],
  book: { D: 5, T: 30, p: 4, q: 5, Tx: 48, wd: 1 }, book2: { D: 12, T: 128, p: 3, q: 5, Tx: 144, wd: 0 },
  pick: rnd => {
    const p = ri(rnd, 2, 7), q = ri(rnd, p + 1, 2 * p + 3), T = ri(rnd, 20, 180), x = ri(rnd, 4, 30);
    const Tx = add(T, mul(x, add(1, Q(q - p, 2 * p))));
    return { D: ri(rnd, 3, 20), T, p, q, Tx: isInt(Tx) ? Tx.n : 0, wd: ri(rnd, 0, 1) };
  },
  build({ D, T, p, q, Tx, wd }){
    if(!Tx || q <= p || q >= 3 * p || Tx <= T) return null;
    const k = add(1, Q(q - p, 2 * p));                  // 1分止まると、全体で何分のびるか
    const x = div(Tx - T, k);
    const up = Q(T * q, p + q);
    if(!isInt(x) || x.n <= 0 || val(x) >= val(up)) return null;
    const rt = wd ? `この船は、この川を${10 * p}m上る時間と${10 * q}m下る時間が等しいです。` : `この船が川を上るときの速さと下るときの速さの比は、${p}：${q}です。`;
    return {
      lead: `ある川に沿って${D}kmはなれた2地点の間を、船で往復するのに${hmH(T)}かかります。${rt}ある日、この川を上る途中で、何分間かエンジンが止まって流されたので、往復するのに${hmH(Tx)}かかりました。`,
      subs: [ { q: 'エンジンが止まっていたのは何分間ですか。', a: `${x.n}分間`, v: x.n } ],
      steps: [
        `速さの比 上り：下り＝${p}：${q} → 流れは(${q}−${p})÷2＝${qH(Q(q - p, 2))}`,
        `エンジンが止まると、1分に${qH(Q(q - p, 2))}流される。それを上りの速さ${p}でとりもどすのに${qH(Q(q - p, 2 * p))}分かかる`,
        `止まった1分につき、1＋${qH(Q(q - p, 2 * p))}＝${qH(k)}分のびる`,
        `のびたのは ${hmH(Tx)}−${hmH(T)}＝${Tx - T}分 → ${Tx - T}÷${qH(k)}＝<b>${x.n}分間</b>`,
      ],
    };
  },
};

/* ════════ 動く歩道・エスカレーター ════════ */
TPL.ug1 = {
  sec: 'ug', src: '動く歩道 必修例題1', name: 'エスカレーターの段数（立つ・歩く）', skill: ['比'],
  book: { a: 24, b: 16, w: 1 },
  pick: rnd => { const a = ri(rnd, 12, 80); return { a, b: ri(rnd, 6, a - 2), w: pick(rnd, [1, 1, 2]) }; },
  build({ a, b, w }){
    if(b >= a) return null;
    const N = Q(w * a * b, a - b);
    if(!isInt(N) || N.n < 20 || N.n > 200) return null;
    return {
      lead: `下りのエスカレーターがあります。下り終わるまでに、立ち止まったままだと${a}秒かかりますが、1秒間に${w}段ずつ歩きながら降りると${b}秒ですみます。エスカレーターの段数は一定です。`,
      subs: [ { q: 'このエスカレーターの段数は何段ですか。', a: `${N.n}段`, v: N.n } ],
      steps: [
        `同じ段数なので、速さの比は時間の逆比 → エスカレーター：（エスカレーター＋歩く）＝${b}：${a}＝${R(ratio([b, a]))}`,
        `差の${ratio([b, a])[1] - ratio([b, a])[0]}が、歩く速さ（1秒に${w}段）にあたる → エスカレーターは1秒に${qH(Q(w * ratio([b, a])[0], ratio([b, a])[1] - ratio([b, a])[0]))}段`,
        `${qH(Q(w * ratio([b, a])[0], ratio([b, a])[1] - ratio([b, a])[0]))}×${a}＝<b>${N.n}段</b>`,
      ],
    };
  },
};
TPL.ug2 = {
  sec: 'ug', src: '動く歩道 必修例題2・確認問題2', name: '歩く速さを変えたときの段数', skill: ['比'],
  book: { s1: 50, s2: 60, k: 20 }, book2: { s1: 28, s2: 36, k: 15 },
  // k は「何倍の速さ」×10
  pick: rnd => ({ s1: ri(rnd, 10, 60), s2: ri(rnd, 12, 90), k: pick(rnd, [15, 20, 30]) }),
  build({ s1, s2, k }){
    const K = Q(k, 10);
    if(s2 <= s1 || val(s2) >= val(mul(K, s1))) return null;
    const t1 = Q(s1), t2 = div(s2, K);                  // 歩く速さを1としたときの時間
    const e = div(s2 - s1, sub(t1, t2)), N = add(s1, mul(e, t1)), rr = div(t2, t1);
    if(!isInt(N) || N.n > 200) return null;
    const ask1 = decOk(rr);
    return {
      lead: `上りのエスカレーターを、A君がある速さで歩きながらのぼると、${s1}段のぼったところで上りきります。また、歩く速さを${decS(K)}倍にしてのぼると、${s2}段のぼったところで上りきります。`,
      subs: [
        { q: `${decS(K)}倍の速さでのぼった時間は、もとの速さでのぼった時間の何倍ですか。`, a: `${decS(rr)}倍`, v: val(rr) },
        { q: 'このエスカレーターは何段ありますか。', a: `${N.n}段`, v: N.n },
      ].filter((_, i) => ask1 || i === 1),
      steps: [
        `時間＝歩いた段数÷歩く速さ → もとの速さを1とすると、時間は${s1}÷1：${s2}÷${decS(K)}＝${s1}：${qH(t2)} → ${ask1 ? `<b>${decS(rr)}倍</b>` : qH(rr) + '倍'}`,
        `エスカレーターが動いた段数は時間に比例。2回目は1回目より${s2}−${s1}＝${s2 - s1}段多く歩いたぶん、エスカレーターの動いた段数が少ない`,
        `時間の差 ${s1}−${qH(t2)}＝${qH(sub(t1, t2))} で${s2 - s1}段 → 1回目にエスカレーターが動いたのは${s2 - s1}×${s1}÷${qH(sub(t1, t2))}＝${qH(mul(e, t1))}段`,
        `${s1}＋${qH(mul(e, t1))}＝<b>${N.n}段</b>`,
      ],
    };
  },
};
TPL.ug3 = {
  sec: 'ug', src: '動く歩道 必修例題3・確認問題4(1)', name: '動く歩道ですれちがう（かかる時間）', skill: ['比'],
  book: { m: 120, n: 45, D: 100 }, book2: { m: 72, n: 27, D: 60 },
  pick: rnd => { const n = ri(rnd, 10, 60); return { m: ri(rnd, n + 5, 3 * n), n, D: 5 * ri(rnd, 4, 30) }; },
  build({ m, n, D }){
    if(m <= n) return null;
    const A = Q(D * n, m - n), W = div(mul(A, m), m - n);
    if(!isInt(A) || A.n < 10 || val(W) > 900) return null;
    const ask2 = isInt(W), r = ratio([m, n]);
    return {
      lead: `駅から会場までの間に、行き帰り両方向、同じ速さの「動く歩道」があります。A君は駅からこの歩道の上を歩いて、B君は会場からこの歩道に乗ったまま歩かずに、2人同時に動き始めました。A君が${m}歩進んだところで2人はすれちがい、さらに${n}歩進んでA君は会場に着きました。その${secH(D)}後に、B君は駅に着きました。`,
      subs: [
        { q: `A君は駅から会場まで${A.n >= 60 ? '何分何秒' : '何秒'}かかりますか。`, a: secH(A), v: A.n },
        { q: `もしA君が動く歩道に乗らずに歩くと、駅から会場まで${val(W) >= 60 ? '何分何秒' : '何秒'}かかりますか。`, a: secH(W), v: val(W) },
      ].filter((_, i) => ask2 || i === 0),
      steps: [
        `すれちがうまでと、すれちがってからのA君の時間の比は ${m}：${n}＝${R(r)}`,
        `B君がすれちがうまでに進んだ道のりを、A君はすれちがってから${r[1]}の時間で進む → 速さの比 A君：B君＝${r[0]}：${r[1]}`,
        `A君の時間を${r[0]}＋${r[1]}＝${r[0] + r[1]}とすると、B君の時間は${r[0] + r[1]}×${frH(r[0], r[1])}＝${qH(Q((r[0] + r[1]) * r[0], r[1]))} → 差${qH(Q((r[0] + r[1]) * (r[0] - r[1]), r[1]))}が${D}秒`,
        `${r[0] + r[1]}にあたるA君の時間は ${D}×${r[1]}÷${r[0] - r[1]}＝<b>${secH(A)}</b>`,
      ].concat(ask2 ? [`歩く速さ＝A君−歩道＝${r[0]}−${r[1]}＝${r[0] - r[1]} → 歩くだけだと時間は${frH(r[0], r[0] - r[1])}倍 → ${A.n}×${frH(r[0], r[0] - r[1])}＝<b>${secH(W)}</b>`] : []),
    };
  },
};
TPL.ug4 = {
  sec: 'ug', src: '動く歩道 確認問題1', name: 'エスカレーターを歩いてのぼる速さ', skill: ['比'],
  book: { N: 100, s: 75, v: 30 },
  // v は 毎秒の速さ×10（m）
  pick: rnd => { const N = 5 * ri(rnd, 8, 40); return { N, s: 5 * ri(rnd, 3, N / 5 - 1), v: pick(rnd, [5, 6, 8, 10, 12, 15, 20, 30]) }; },
  build({ N, s, v }){
    if(s >= N) return null;
    const V = Q(v, 10), e = div(mul(V, N - s), s);
    if(!decOk(e) || val(e) < 0.2) return null;
    const r = ratio([s, N - s]);
    return {
      lead: `下から上まで${N}段ある上りのエスカレーターを、太郎君が1段ずつ歩いて上ったところ、${s}段上ったところで一番上に着きました。太郎君が歩いて上る速さ（エスカレーターが止まっているときの上る速さ）は毎秒${decS(V)}mです。`,
      subs: [ { q: 'エスカレーターの速さは毎秒何mですか。', a: `毎秒${decS(e)}m`, v: val(e) } ],
      steps: [
        `太郎君が${s}段歩く間に、エスカレーターは${N}−${s}＝${N - s}段動いた`,
        `同じ時間なので、速さの比 太郎君：エスカレーター＝${s}：${N - s}＝${R(r)}`,
        `${decS(V)}×${frH(r[1], r[0])}＝<b>毎秒${decS(e)}m</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：食塩水 ════════ */
// 小数3けたまでで書けるか（6.75・0.125 など）
function dec3Ok(x){ x = Q(x); let d = x.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1 && 1000 % x.d === 0; }
const d3 = x => String(Math.round(val(x) * 1000) / 1000);
const pc = x => `${d3(x)}%`;          // 濃さ
const gr = x => `${qH(x)}g`;          // 重さ（帯分数もあり）
const salt = (w, c) => div(mul(w, c), 100);
// 2つの混ぜ方から、AとBの濃さ
TPL.ns1 = {
  sec: 'ns', src: '食塩水 必修例題1', name: '2つの混ぜ方からAとBの濃さ', skill: ['濃度'],
  book: { a1: 300, a2: 200, b: 100, A: 17, B: 5 },
  pick: rnd => { const a1 = 100 * ri(rnd, 2, 6); return { a1, a2: 100 * ri(rnd, 1, a1 / 100 - 1), b: 100 * ri(rnd, 1, 5), A: ri(rnd, 3, 25), B: ri(rnd, 2, 20) }; },
  build({ a1, a2, b, A, B }){
    if(a2 >= a1 || A === B) return null;
    const c1 = Q(a1 * A + b * B, a1 + b), c2 = Q(a2 * A + b * B, a2 + b);
    if(!isInt(mul(c1, 10)) || !isInt(mul(c2, 10))) return null;
    const s1 = salt(a1 + b, c1), s2 = salt(a2 + b, c2), sA = sub(s1, s2), sB = sub(s2, salt(a2, A));
    return {
      lead: `A、B2種類の食塩水があります。いまAを${a1}gとBを${b}g混ぜると${pc(c1)}の食塩水になり、Aを${a2}gとBを${b}g混ぜると${pc(c2)}の食塩水になります。`,
      subs: [ { q: 'もとの食塩水A、Bの濃さは、それぞれ何%ですか。', a: `A ${A}%、B ${B}%`, v: [A, B] } ],
      steps: [
        `食塩の重さ：1つ目は${a1 + b}×${d3(c1)}÷100＝${d3(s1)}g、2つ目は${a2 + b}×${d3(c2)}÷100＝${d3(s2)}g`,
        `2つ目は1つ目より、Aだけが${a1}−${a2}＝${a1 - a2}g少ない → 食塩の差${d3(s1)}−${d3(s2)}＝${d3(sA)}gは、A ${a1 - a2}gの中の食塩`,
        `Aの濃さ ${d3(sA)}÷${a1 - a2}×100＝<b>${A}%</b>`,
        `2つ目の中のAの食塩は${a2}×${A}÷100＝${d3(salt(a2, A))}g → Bの食塩は${d3(s2)}−${d3(salt(a2, A))}＝${d3(sB)}g → Bの濃さ ${d3(sB)}÷${b}×100＝<b>${B}%</b>`,
      ],
    };
  },
};
// 捨てて水を入れる操作をくり返す
TPL.ns2 = {
  sec: 'ns', src: '食塩水 必修例題2・確認問題2', name: '捨てて水を入れるをくり返す', skill: ['濃度'],
  book: { c0: 16, W: 400, r: 100, n: 3, fr: 0 }, book2: { c0: 25, W: 5, r: 2, n: 3, fr: 1 },
  pick: rnd => { const fr = ri(rnd, 0, 1), W = fr ? pick(rnd, [2, 3, 4, 5, 10]) : 100 * ri(rnd, 2, 8); return { c0: ri(rnd, 5, 30), W, r: fr ? ri(rnd, 1, W - 1) : 50 * ri(rnd, 1, W / 50 - 1), n: ri(rnd, 2, 3), fr }; },
  build({ c0, W, r, n, fr }){
    if(r <= 0 || r >= W) return null;
    const k = Q(W - r, W);
    let c = Q(c0); for(let i = 0; i < n; i++) c = mul(c, k);
    if(!dec3Ok(c) || val(c) < 0.5) return null;
    const nn = ['', '1', '2', '3'][n];
    const lead = fr
      ? `${c0}%の食塩水があります。このうち${frH(Q(r, W).n, Q(r, W).d)}を捨てて、捨てた量と同じ量の水を入れてよく混ぜる作業をくり返します。この作業を${nn}回くり返したとき、`
      : `${c0}%の食塩水が${W}gあります。このうち${r}gを捨てて、かわりに水を${r}g入れてよく混ぜます。この作業をあと${n - 1}回（全部で${nn}回）くり返したとき、`;
    return {
      lead: lead + '最後にできる食塩水の濃さは何%ですか。',
      subs: [ { q: '', a: pc(c), v: val(c) } ],
      steps: [
        `捨てても濃さは変わらない。水を入れると、食塩の重さは「残した${fr ? '割合' : '量'}」だけになる → 1回ごとに、食塩（濃さ）は${frH(k.n, k.d)}倍`,
        `${c0}${'×' + frH(k.n, k.d)}`.repeat(1) + `${('×' + frH(k.n, k.d)).repeat(n - 1)}＝<b>${pc(c)}</b>`,
      ],
    };
  },
};
// 同じ量を入れかえて同じ濃さに
TPL.ns3 = {
  sec: 'ns', src: '食塩水 必修例題3・確認問題3', name: '同じ量を入れかえて同じ濃さ', skill: ['濃度', 'てんびん'],
  book: { c1: 13, w1: 1300, c2: 7, w2: 700 }, book2: { c1: 2, w1: 200, c2: 12, w2: 300 },
  pick: rnd => ({ c1: ri(rnd, 2, 20), w1: 100 * ri(rnd, 1, 15), c2: ri(rnd, 2, 20), w2: 100 * ri(rnd, 1, 15) }),
  build({ c1, w1, c2, w2 }){
    if(c1 === c2 || w1 === w2) return null;
    const m = Q(c1 * w1 + c2 * w2, w1 + w2), x = Q(w1 * w2, w1 + w2);
    if(!isInt(mul(m, 10)) || !isInt(x)) return null;
    const r = ratio([Math.abs(val(sub(c1, m))), Math.abs(val(sub(m, c2)))].map(v => Q(Math.round(v * 1000), 1000)));
    return {
      lead: `Aの容器には${c1}%の食塩水が${w1}g、Bの容器には${c2}%の食塩水が${w2}g入っています。いま2つの容器から同じ量の食塩水をくみ出して、Aの分はBに、Bの分はAに、同時に移しかえてよくかき混ぜたら、2つの容器の食塩水の濃さが等しくなりました。`,
      subs: [
        { q: '移しかえた後、2つの容器の食塩水の濃さは何%になりましたか。', a: pc(m), v: val(m) },
        { q: '移しかえた食塩水の量は何gずつですか。', a: `${x.n}g`, v: x.n },
      ],
      steps: [
        `入れかえても、2つの容器の食塩水の量と食塩の合計は変わらない。濃さが同じなら、全部を混ぜたのと同じ`,
        `食塩 ${w1}×${c1}÷100＋${w2}×${c2}÷100＝${d3(salt(w1, c1))}＋${d3(salt(w2, c2))}＝${d3(add(salt(w1, c1), salt(w2, c2)))}g → ${d3(add(salt(w1, c1), salt(w2, c2)))}÷${w1 + w2}×100＝<b>${pc(m)}</b>`,
        `Aの容器は「Aの残り（${c1}%）」と「Bから来た分（${c2}%）」を混ぜて${pc(m)}。てんびんのうでの長さ ${d3(Q(Math.round(Math.abs(val(sub(c1, m))) * 1000), 1000))}：${d3(Q(Math.round(Math.abs(val(sub(m, c2))) * 1000), 1000))}＝${R(r)}`,
        `重さの比は逆 → Aの残り：Bから来た分＝${r[1]}：${r[0]} → ${w1}×${frH(r[0], r[0] + r[1])}＝<b>${x.n}g</b>`,
      ],
    };
  },
};
// 2つの混ぜ方の濃さの差から、AとBの濃さの差
TPL.ns4 = {
  sec: 'ns', src: '食塩水 確認問題1', name: '混ぜた濃さの差からAとBの差', skill: ['濃度', '比'],
  book: { p1: 300, q1: 200, p2: 200, q2: 500, d10: 55 },
  pick: rnd => {
    const p1 = 100 * ri(rnd, 1, 6), q1 = 100 * ri(rnd, 1, 6), p2 = 100 * ri(rnd, 1, 6), q2 = 100 * ri(rnd, 1, 6);
    const sh = sub(Q(p1, p1 + q1), Q(p2, p2 + q2)), D = Q(ri(rnd, 10, 50), 2), d = mul(D, sh);
    return { p1, q1, p2, q2, d10: isInt(mul(d, 10)) ? val(mul(d, 10)) : 0 };
  },
  build({ p1, q1, p2, q2, d10 }){
    const sh = sub(Q(p1, p1 + q1), Q(p2, p2 + q2));
    if(!d10 || val(sh) <= 0) return null;
    const d = Q(d10, 10), D = div(d, sh);
    if(!isInt(mul(D, 10)) || val(D) > 40 || val(D) < 2) return null;
    return {
      lead: `A、B2種類の食塩水があります。Aを${p1}gとBを${q1}g混ぜた食塩水をP、Aを${p2}gとBを${q2}g混ぜた食塩水をQとすると、PとQの濃さの差は${pc(d)}でした。`,
      subs: [ { q: 'もとの食塩水A、Bの濃さの差は何%ですか。', a: pc(D), v: val(D) } ],
      steps: [
        `混ぜた食塩水の濃さは、てんびんで考えると「Bの濃さ ＋ (AとBの差)×(Aの重さの割合)」`,
        `PのAの割合は${frH(Q(p1, p1 + q1).n, Q(p1, p1 + q1).d)}、QのAの割合は${frH(Q(p2, p2 + q2).n, Q(p2, p2 + q2).d)} → 割合の差は${qH(sh)}`,
        `(AとBの差)×${qH(sh)}＝${pc(d)} → AとBの差は ${d3(d)}÷${qH(sh)}＝<b>${pc(D)}</b>`,
      ],
    };
  },
};
// 移して、同じ量をもどす
TPL.ns5 = {
  sec: 'ns', src: '食塩水 確認問題4', name: '移して同じ量をもどす（○倍の濃さ）', skill: ['濃度', 'てんびん'],
  book: { c1: 11, w1: 100, c2: 3, w2: 300, k: 2 },
  pick: rnd => ({ c1: ri(rnd, 6, 20), w1: 50 * ri(rnd, 2, 8), c2: ri(rnd, 1, 8), w2: 50 * ri(rnd, 2, 10), k: pick(rnd, [2, 2, 3]) }),
  build({ c1, w1, c2, w2, k }){
    if(c2 >= c1) return null;
    const S = add(salt(w1, c1), salt(w2, c2));                 // 食塩の合計（g）
    const b = div(mul(S, 100), k * w1 + w2);                   // 最後のBの濃さ（%）
    if(!(val(b) > c2 && val(b) < c1) || !isInt(mul(b, 10))) return null;
    const x = div(mul(w2, sub(b, c2)), sub(c1, b));
    if(!(val(x) > 0 && val(x) < w1) || x.d > 9) return null;
    const r = ratio([sub(b, c2), sub(c1, b)]);
    return {
      lead: `容器Aには${c1}%の食塩水が${w1}g、容器Bには${c2}%の食塩水が${w2}g入っています。Aから何gかの食塩水を取り出してBに移し、よくかき混ぜた後、同じ重さの食塩水をBからAにもどしたところ、Aの濃さはBの濃さのちょうど${k}倍になりました。`,
      subs: [ { q: 'AからBに移した食塩水の量は何gですか。', a: gr(x), v: val(x) } ],
      steps: [
        `食塩の合計は変わらない：${w1}×${c1}÷100＋${w2}×${c2}÷100＝${d3(S)}g。最後もAは${w1}g、Bは${w2}g`,
        `最後のBの濃さを①%とすると、Aの濃さは①の${k}倍。食塩の合計は ${w1}×${k}÷100＋${w2}×1÷100＝${d3(Q(k * w1 + w2, 100))}（①1つあたりのg） → ①＝${d3(S)}÷${d3(Q(k * w1 + w2, 100))}＝${pc(b)}`,
        `BからAにもどしても、Bの濃さは移したときと同じ → Aから来た${c1}%の食塩水とBの${c2}%（${w2}g）を混ぜて${pc(b)}になった`,
        `てんびんのうで ${d3(sub(b, c2))}：${d3(sub(c1, b))}${d3(sub(b, c2)) === String(r[0]) && d3(sub(c1, b)) === String(r[1]) ? '' : '＝' + R(r)} → 重さの比 移した量：${w2}g＝${r[0]}：${r[1]} → ${w2}×${frH(r[0], r[1])}＝<b>${gr(x)}</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：倍数算 ════════ */
const yen = x => `${val(x).toLocaleString('ja-JP')}円`;
// 3つの量を、比の和をそろえて表す（全体が変わらない移しかえ）
TPL.bs1 = {
  sec: 'bs', src: '倍数算 必修例題1', name: '3つの容器の移しかえ（比の和をそろえる）', skill: ['倍数算'],
  book: { r0: [5, 3, 2], r1: [3, 3, 2], m: 15, p: 7, q: 2 },
  pick: rnd => {
    const r0 = [ri(rnd, 3, 7), ri(rnd, 1, 4), ri(rnd, 1, 3)], r1 = [ri(rnd, 1, 5), ri(rnd, 2, 6), ri(rnd, 1, 5)];
    const S0 = r0[0] + r0[1] + r0[2], S1 = r1[0] + r1[1] + r1[2], L = lcm(S0, S1), k = ri(rnd, 1, 6), T = L * k;
    const a0 = r0.map(x => x * T / S0), a1 = r1.map(x => x * T / S1);
    return { r0, r1, m: a1[1] - a0[1], p: ri(rnd, 2, 9), q: ri(rnd, 1, 4), k };
  },
  build({ r0, r1, m, p, q }){
    const S0 = r0[0] + r0[1] + r0[2], S1 = r1[0] + r1[1] + r1[2], L = lcm(S0, S1);
    const u0 = r0.map(x => x * L / S0), u1 = r1.map(x => x * L / S1);
    if(m <= 0 || p <= q || gcd(p, q) !== 1 || ratio(r0).join() !== r0.join() || ratio(r1).join() !== r1.join()) return null;
    if(!(u1[0] < u0[0] && u1[1] > u0[1] && u1[2] > u0[2])) return null;
    const unit = Q(m, u1[1] - u0[1]);
    if(!isInt(unit)) return null;
    const A1 = u1[0] * unit.n, B1 = u1[1] * unit.n, C1 = u1[2] * unit.n, toC = (u1[2] - u0[2]) * unit.n;
    const part = Q(B1 - C1, p - q);
    if(!isInt(part) || part.n <= 0) return null;
    const x = C1 - q * part.n;
    if(x <= 0 || x >= C1 || A1 + 2 * x > 400) return null;
    return {
      lead: `3つの容器A、B、Cに${R(r0)}の割合で水を入れました。まず、Aに入っている水のうち${m}LをBに、いくらかをCに移したところ、3つの容器の水の量の比が${R(r1)}になりました。次に、BとCから等しい量の水を取り出してAに移したところ、BとCに入っている水の量の比が${p}：${q}になりました。`,
      subs: [
        { q: 'AからCに移した水の量は何Lですか。', a: `${toC}L`, v: toC },
        { q: '最後にAに入っている水は何Lですか。', a: `${A1 + 2 * x}L`, v: A1 + 2 * x },
      ],
      steps: [
        `移しかえても全体の量は変わらない → 比の和を${S0}と${S1}の最小公倍数${L}にそろえる：${R(u0)} → ${R(u1)}`,
        `Bは${u0[1]}から${u1[1]}へ${u1[1] - u0[1]}ふえた。これが${m}L → 1あたり${unit.n}L`,
        `Cは${u1[2] - u0[2]}ふえた → <b>${toC}L</b>。このときA${A1}L、B${B1}L、C${C1}L`,
        `BとCから同じ量を取り出しても、BとCの差${B1 - C1}Lは変わらない。比の差${p}−${q}＝${p - q}が${B1 - C1}L → 1あたり${part.n}L`,
        `Cは${q}×${part.n}＝${q * part.n}Lになった → 取り出したのは${C1}−${q * part.n}＝${x}L（Bからも${x}L）`,
        `Aは${A1}＋${x}×2＝<b>${A1 + 2 * x}L</b>`,
      ],
    };
  },
};
// 移しかえのあと、3人が同じ金額を出す
TPL.bs2 = {
  sec: 'bs', src: '倍数算 確認問題1', name: '移しかえて、同じ金額を出す', skill: ['倍数算'],
  book: { r0: [5, 3, 1], r1: [7, 4, 4], m: 800, r2: [5, 2, 2] },
  pick: rnd => {
    const r0 = [ri(rnd, 3, 8), ri(rnd, 2, 5), 1], r1 = [ri(rnd, 3, 9), ri(rnd, 2, 6), ri(rnd, 2, 6)];
    const S0 = r0[0] + r0[1] + r0[2], S1 = r1[0] + r1[1] + r1[2], L = lcm(S0, S1);
    const u0 = r0.map(x => x * L / S0), u1 = r1.map(x => x * L / S1), dA = u0[0] - u1[0];
    if(dA <= 0) return { m: 0 };
    const unit = 100 * ri(rnd, 1, 4), m = dA * unit, d = 100 * ri(rnd, 1, 30);
    const a = u1.map(x => x * unit - d);
    if(a.some(x => x <= 0)) return { m: 0 };
    return { r0, r1, m, r2: ratio(a) };
  },
  build({ r0, r1, m, r2 }){
    if(!m) return null;
    const S0 = r0[0] + r0[1] + r0[2], S1 = r1[0] + r1[1] + r1[2], L = lcm(S0, S1);
    const u0 = r0.map(x => x * L / S0), u1 = r1.map(x => x * L / S1);
    if(ratio(r0).join() !== r0.join() || ratio(r1).join() !== r1.join()) return null;
    if(!(u1[0] < u0[0] && u1[1] <= u0[1] && u1[2] > u0[2])) return null;
    const unit = Q(m, u0[0] - u1[0]);
    if(!isInt(unit) || Math.max(...r2) > 15) return null;
    const a1 = u1.map(x => x * unit.n);
    // 3人とも同じ額を出すので、差は変わらない
    let i = 0, j = 1; if(r2[0] === r2[1]){ j = 2; } if(r2[i] === r2[j]) return null;
    const part = Q(a1[i] - a1[j], r2[i] - r2[j]);
    if(!isInt(part) || part.n <= 0) return null;
    const d = a1[0] - r2[0] * part.n;
    if(d <= 0 || [0, 1, 2].some(k => a1[k] - d !== r2[k] * part.n)) return null;
    const nm = ['A君', 'B君', 'C君'];
    return {
      lead: `A君、B君、C君の3人兄弟が持っているお金の比は${R(r0)}でしたが、A君がC君に${m}円渡し、B君もC君にいくらか渡したので、3人の持っているお金の比は${R(r1)}になりました。その後、3人は同じ金額を募金したので、持っているお金の比は${R(r2)}になりました。`,
      subs: [ { q: '3人の募金した合計金額はいくらですか。', a: yen(3 * d), v: 3 * d } ],
      steps: [
        `渡し合っても3人の合計は変わらない → 比の和を${L}にそろえる：${R(u0)} → ${R(u1)}`,
        `A君は${u0[0]}から${u1[0]}へ${u0[0] - u1[0]}へった。これが${m}円 → 1あたり${unit.n}円 → 3人は${a1.join('円、')}円`,
        `同じ金額を出しても、${nm[i]}と${nm[j]}の差${a1[i] - a1[j]}円は変わらない。比の差${r2[i] - r2[j]}が${a1[i] - a1[j]}円 → 1あたり${part.n}円`,
        `A君は${r2[0]}×${part.n}＝${r2[0] * part.n}円になった → 1人${a1[0]}−${r2[0] * part.n}＝${d}円出した → 合計<b>${yen(3 * d)}</b>`,
      ],
    };
  },
};
// 分子と分母に同じ数をたす・ひく（差が変わらない）
TPL.bs3 = {
  sec: 'bs', src: '倍数算 必修例題2', name: '分母と分子に同じ数をたす・ひく', skill: ['倍数算', '分数'],
  book: { n: 5, d: 17, s: -1, t: 4, k: 9, sg: 1 },
  pick: rnd => { const d = ri(rnd, 7, 60), n = ri(rnd, 2, d - 2); return { n, d, s: pick(rnd, [-1, -2, -3, 1, 2, 3, 5]), t: pick(rnd, [2, 3, 4, 5, 6, 7, -2, -3]), k: ri(rnd, 1, 15), sg: pick(rnd, [1, -1]) }; },
  build({ n, d, s, t, k, sg }){
    if(gcd(n, d) !== 1 || s === t || n + s <= 0 || n + t <= 0 || n + sg * k <= 0 || d + sg * 2 * k <= 0) return null;
    const f1 = Q(n + s, d + s), f2 = Q(n + t, d + t), f3 = Q(n + sg * k, d + sg * 2 * k);
    // 約分されていること・やさしすぎないこと
    if(f1.d === d + s || f2.d === d + t || f3.d === d + sg * 2 * k || f1.n === f2.n && f1.d === f2.d) return null;
    if(f1.d > 12 || f2.d > 12 || f3.d > 12 || f3.d === 2 * f3.n) return null;
    const D = d - n, lc = lcm(f1.d - f1.n, f2.d - f2.n), e1 = lc / (f1.d - f1.n), e2 = lc / (f2.d - f2.n);
    const g1 = [f1.n * e1, f1.d * e1], g2 = [f2.n * e2, f2.d * e2], one = Q(t - s, g2[0] - g1[0]);
    if(!isInt(one) || val(one) <= 0) return null;
    const kk = sg > 0 ? 'たし' : 'ひき', z = d - 2 * n, zz = f3.d - 2 * f3.n;
    if(zz === 0 || Math.sign(z) !== Math.sign(zz)) return null;
    const pp = Q(z, zz);
    const op = x => x > 0 ? `${x}ずつたして` : `${-x}ずつひいて`;
    return {
      lead: `約分できない分数${frH('B', 'A')}があります。${frH('B', 'A')}の分母と分子に${op(s)}約分すると${frH(f1.n, f1.d)}になります。また、分母と分子に${op(t)}約分すると${frH(f2.n, f2.d)}になります。`,
      subs: [
        { q: `${frH('B', 'A')}はいくつですか。`, a: frH(n, d), v: n / d },
        { q: `${frH('B', 'A')}の分子にある数を${kk}、分母からは分子に${sg > 0 ? '加えた' : 'ひいた'}数の2倍の数を${kk}ます。この分数を約分すると${frH(f3.n, f3.d)}になります。分子に${sg > 0 ? '加えた' : 'ひいた'}数はいくつですか。`, a: String(k), v: k },
      ],
      steps: [
        `分母と分子に同じ数をたしてもひいても、分母−分子は変わらない → 差をそろえる：${frH(f1.n, f1.d)}＝${frH(g1[0], g1[1])}、${frH(f2.n, f2.d)}＝${frH(g2[0], g2[1])}（差が${lc}）`,
        `分子は ${op(s).replace('ずつ', '').replace('て', 'た')}とき${g1[0]}、${op(t).replace('ずつ', '').replace('て', 'た')}とき${g2[0]} → ${g2[0] - g1[0]}にあたるのが${t - s} → 1あたり${one.n}`,
        `分子は${g1[0]}×${one.n}${s > 0 ? '−' : '＋'}${Math.abs(s)}＝${n}、分母は${g1[1]}×${one.n}${s > 0 ? '−' : '＋'}${Math.abs(s)}＝${d} → <b>${frH(n, d)}</b>`,
        `分子に□、分母に□×2を${kk}ても「分母−分子×2」は変わらない：${d}−${n}×2＝${z}`,
        `${frH(f3.n, f3.d)}では 分母−分子×2＝${f3.d}−${f3.n}×2＝${zz} → ${z}÷${zz}＝${qH(pp)}倍 → 分子は${f3.n}×${qH(pp)}＝${n + sg * k} → <b>${k}</b>`,
      ],
    };
  },
};
// お金のやりとり（2回）。はじめの比と、ある人の今のお金
TPL.bs4 = {
  sec: 'bs', src: '倍数算 必修例題3', name: 'お金のやりとり2回（はじめの比）', skill: ['倍数算'],
  book: { r1: 12, r2: 13, g2: 760, p: 5, q: 4, g3: 800, g4: 1500, u: 570 },
  pick: rnd => {
    const p = ri(rnd, 3, 9), q = ri(rnd, 2, p - 1), r1 = ri(rnd, 3, 15), r2 = ri(rnd, 3, 15), g2 = 10 * q * ri(rnd, 2, 12), g4 = 100 * ri(rnd, 2, 20), u = q * 10 * ri(rnd, 2, 60);
    const g1 = p * g2 / q, g3 = u * (p * r1 / q - r2) + 2 * g1 + g2 - 2 * g4;
    return { r1, r2, g2, p, q, g3, g4, u };
  },
  build({ r1, r2, g2, p, q, g3, g4, u }){
    if(gcd(p, q) !== 1 || gcd(r1, r2) !== 1 || p <= q || g3 <= 0 || g3 % 10) return null;
    const g1 = p * g2 / q, B0 = r1 * u, C0 = r2 * u, A0 = p * B0 / q;
    if(!Number.isInteger(g1) || !Number.isInteger(A0) || C0 - g1 - g2 <= 0 || A0 + g1 - g3 - g4 <= 0) return null;
    if(A0 + g1 - g3 - g4 !== C0 - g1 - g2 + g4) return null;
    const Bf = B0 + g2 + g3, abc = ratio([p * r1, q * r1, q * r2]);
    if(Bf > 30000) return null;
    const lhsA = g1 - g3 - g4, lhsC = -g1 - g2 + g4, dif = abc[0] - abc[2];
    const one = Q(lhsC - lhsA, dif);
    return {
      lead: `A君、B君、C君の3人がいて、B君とC君の所持金の比は${r1}：${r2}です。まず、C君がA君に${g1}円、B君に${g2}円渡したところ、A君とB君の所持金の比が${p}：${q}になりました。次に、A君がB君に${g3}円、C君に${g4}円渡したところ、A君とC君の所持金が等しくなりました。`,
      subs: [
        { q: 'はじめのA君とB君の所持金の比を求めなさい。', a: R([p, q]), v: [p, q] },
        { q: 'B君の今の所持金はいくらですか。', a: yen(Bf), v: Bf },
      ],
      steps: [
        `A君がもらった${g1}円とB君がもらった${g2}円の比は${R(ratio([g1, g2]))}で、もらったあとの比${p}：${q}と同じ → はじめの比も<b>${p}：${q}</b>`,
        `A：B：C＝${p}×${r1}：${q}×${r1}：${q}×${r2}＝${R(abc)} → それぞれ${abc[0]}①、${abc[1]}①、${abc[2]}①とする`,
        `最後のA君は ${abc[0]}①${lhsA >= 0 ? '＋' : '−'}${Math.abs(lhsA)}円、C君は ${abc[2]}①${lhsC >= 0 ? '＋' : '−'}${Math.abs(lhsC)}円。これが等しい`,
        `${abc[0]}①と${abc[2]}①の差${Math.abs(dif)}①が ${Math.abs(lhsC - lhsA)}円 → ①＝${qH(Q(Math.abs(one.n), one.d))}円 → B君ははじめ${abc[1]}×${val(Q(Math.abs(one.n), one.d))}＝${B0}円`,
        `B君は ${B0}＋${g2}＋${g3}＝<b>${yen(Bf)}</b>`,
      ],
    };
  },
};
// お金のやりとりのあと、3人が等しくなる
TPL.bs5 = {
  sec: 'bs', src: '倍数算 確認問題3', name: 'お金のやりとり（3人が等しくなる）', skill: ['倍数算'],
  book: { r1: 2, r2: 3, g1: 450, p: 5, q: 4, g3: 700 },
  pick: rnd => { const p = ri(rnd, 3, 9), q = ri(rnd, 2, 8); return { r1: ri(rnd, 2, 9), r2: ri(rnd, 2, 9), g1: 10 * p * ri(rnd, 2, 20), p, q, g3: 100 * ri(rnd, 2, 15) }; },
  build({ r1, r2, g1, p, q, g3 }){
    if(gcd(p, q) !== 1 || gcd(r1, r2) !== 1 || p === q) return null;
    const g2 = q * g1 / p;
    if(!Number.isInteger(g2)) return null;
    // A＝r1、C＝r2、B＝r1×q/p（1あたり u 円）
    const sumU = Q(r1 * p + r2 * p + r1 * q, p);                 // 合計（u の何倍）
    const k = sub(div(sumU, 3), r1);                             // 等しくなったときの A の「u の何倍」の増え
    if(val(k) <= 0) return null;
    const u = div(g3 - g1, k);
    if(!isInt(u) || u.n <= 0 || u.n % p) return null;
    const A0 = r1 * u.n, C0 = r2 * u.n, B0 = r1 * q * u.n / p, E = A0 - g1 + g3, y = E - (B0 - g2);
    if(!Number.isInteger(B0) || A0 <= g1 || B0 <= g2 || y <= 0 || C0 + g1 + g2 - g3 - y !== E || E > 30000 || A0 < 500) return null;
    const abc = ratio([Q(r1 * p, 1), Q(r1 * q, 1), Q(r2 * p, 1)]);
    return {
      lead: `Aさん、Bさん、Cさんがそれぞれいくらか持っていて、AさんとCさんの所持金の比は${r1}：${r2}です。AさんとBさんがそれぞれ${g1}円、${g2}円をCさんに渡したところ、AさんとBさんの所持金の比が${p}：${q}になりました。そのあと、CさんがAさんに${g3}円、Bさんにいくらか渡したところ、3人の所持金が等しくなりました。`,
      subs: [ { q: 'CさんがBさんに渡した金額はいくらですか。', a: yen(y), v: y } ],
      steps: [
        `Aさん${g1}円とBさん${g2}円の比は${p}：${q}で、渡したあとの比と同じ → はじめも A：B＝${p}：${q}`,
        `A：B：C＝${R(abc)}（それぞれ①で表す）。3人の合計は${abc[0] + abc[1] + abc[2]}①で、最後は1人${qH(Q(abc[0] + abc[1] + abc[2], 3))}①`,
        `Aさんは ${abc[0]}①−${g1}＋${g3}＝${qH(Q(abc[0] + abc[1] + abc[2], 3))}① → ${qH(sub(Q(abc[0] + abc[1] + abc[2], 3), abc[0]))}①が${g3 - g1}円 → ①＝${qH(div(g3 - g1, sub(Q(abc[0] + abc[1] + abc[2], 3), abc[0])))}円`,
        `1人分は${E}円。Bさんは渡したあと${B0}−${g2}＝${B0 - g2}円 → <b>${yen(y)}</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：相当算 ════════ */
const fH = x => frH(Q(x).n, Q(x).d);
TPL.st1 = {
  sec: 'st', src: '相当算 必修例題1', name: '本を2日で読む（全体の何分のいくつ）', skill: ['相当算'],
  book: { N: 360, f1: [3, 8], a: 25, sa: 1, f2: [3, 5], b: 40, sb: 1 },
  pick: rnd => { const F = [[1, 3], [1, 4], [2, 5], [3, 8], [1, 5], [2, 7], [3, 10], [1, 6]]; return { N: 10 * ri(rnd, 12, 60), f1: pick(rnd, F), a: 5 * ri(rnd, 1, 10), sa: pick(rnd, [1, -1]), f2: pick(rnd, F.concat([[3, 5], [1, 2], [2, 3]])), b: 5 * ri(rnd, 1, 12), sb: pick(rnd, [1, -1]) }; },
  build({ N, f1, a, sa, f2, b, sb }){
    const F1 = Q(f1[0], f1[1]), F2 = Q(f2[0], f2[1]);
    if(!isInt(mul(N, F1))) return null;
    const R1 = sub(mul(N, sub(1, F1)), sa * a), read2 = sub(mul(R1, F2), sb * b);
    if(!isInt(mul(R1, F2)) || val(read2) <= 0) return null;
    const R2 = sub(R1, read2), f3 = div(R2, N);
    if(val(R2) <= 0 || f3.d > 12 || f3.n === 0) return null;
    const kk = sub(mul(sub(1, F1), sub(1, F2)), f3), cc = add(mul(sub(1, F2), -sa * a), sb * b);
    if(!val(kk)) return null;
    return {
      lead: `ある本を、1日目に全体の${fH(F1)}より${a}ページ${sa > 0 ? '多く' : '少なく'}読み、2日目に残りの${fH(F2)}より${b}ページ${sb > 0 ? '少なく' : '多く'}読んだところ、残りは全体の${fH(f3)}でした。`,
      subs: [ { q: 'この本は全部で何ページありますか。', a: `${N}ページ`, v: N } ],
      steps: [
        `2日目の残り＝1日目の残りの${fH(sub(1, F2))}${sb > 0 ? '＋' : '−'}${b}ページ`,
        `1日目の残り＝全体の${fH(sub(1, F1))}${sa > 0 ? '−' : '＋'}${a}ページ → 2日目の残り＝全体の${fH(sub(1, F1))}×${fH(sub(1, F2))}＝${fH(mul(sub(1, F1), sub(1, F2)))}${sa > 0 ? '−' : '＋'}${a}×${fH(sub(1, F2))}${sb > 0 ? '＋' : '−'}${b}`,
        `= 全体の${fH(mul(sub(1, F1), sub(1, F2)))}${val(cc) >= 0 ? '＋' : '−'}${qH(Q(Math.abs(cc.n), cc.d))}ページ。これが全体の${fH(f3)}`,
        `全体の${fH(Q(Math.abs(kk.n), kk.d))}が${qH(Q(Math.abs(cc.n), cc.d))}ページ → ${qH(Q(Math.abs(cc.n), cc.d))}÷${fH(Q(Math.abs(kk.n), kk.d))}＝<b>${N}ページ</b>`,
      ],
    };
  },
};
TPL.st2 = {
  sec: 'st', src: '相当算 必修例題2', name: '2つの水そうの移しかえ（最後の差）', skill: ['相当算', '比'],
  book: { r: [3, 4], g1: [1, 2], g2: [1, 6], A: 42 },
  pick: rnd => ({ r: pick(rnd, [[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5]]), g1: pick(rnd, [[1, 2], [1, 3], [1, 4], [2, 5]]), g2: pick(rnd, [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6]]), A: ri(rnd, 10, 120) }),
  build({ r, g1, g2, A }){
    const Rr = Q(r[0], r[1]), G1 = Q(g1[0], g1[1]), G2 = Q(g2[0], g2[1]);
    const B = mul(A, Rr), A1 = mul(A, sub(1, G1)), B1 = add(B, mul(A, G1)), mv = mul(B1, G2), A2 = add(A1, mv), B2 = sub(B1, mv);
    if(![B, A1, B1, mv, A2, B2].every(decOk)) return null;
    const dq = sub(A2, B2);
    if(!isInt(dq) || !dq.n) return null;
    const d = dq.n;
    const rr = ratio([A2, B2]), a = ratio([Q(1), Rr]);
    // A を (比の分母) で表した目盛り
    const L = [r[1], g1[1], g2[1]].reduce(lcm, 1);
    return {
      lead: `A、B2つの水そうに水が入っていて、Bの水の量はAの水の量の${fH(Rr)}です。はじめに、AからBに、Aの水の量の${fH(G1)}を移し、次に、BからAに、Bの水の量の${fH(G2)}を移したところ、Aの水の量はBの水の量より${Math.abs(d)}L${d < 0 ? '少なく' : '多く'}なりました。`,
      subs: [
        { q: '最後に、A、Bに入っている水の量の比を求めなさい。', a: R(rr), v: rr },
        { q: 'Aには、はじめ何Lの水が入っていましたか。', a: `${A}L`, v: A },
      ],
      steps: [
        `はじめのAを1とすると、Bは${fH(Rr)}`,
        `AからBへ${fH(G1)}を移す：A＝${fH(sub(1, G1))}、B＝${fH(add(Rr, G1))}`,
        `BからAへ${fH(G2)}を移す：Bの${fH(G2)}は${fH(mul(add(Rr, G1), G2))} → A＝${fH(add(sub(1, G1), mul(add(Rr, G1), G2)))}、B＝${fH(sub(add(Rr, G1), mul(add(Rr, G1), G2)))} → <b>${R(rr)}</b>`,
        `差は はじめのAの${fH(Q(Math.abs(d), A))} → ${Math.abs(d)}÷${fH(Q(Math.abs(d), A))}＝<b>${A}L</b>`,
      ],
    };
  },
};
TPL.st3 = {
  sec: 'st', src: '相当算 確認問題1', name: '水そうの水を使う（何%・何L）', skill: ['相当算', '割合'],
  book: { W: 115, p1: 20, L: 27, p2: 10, f: [1, 2], e: 1 },
  pick: rnd => ({ W: 5 * ri(rnd, 10, 60), p1: pick(rnd, [10, 20, 25, 30, 40]), L: ri(rnd, 3, 40), p2: pick(rnd, [10, 20, 25, 40, 50]), f: pick(rnd, [[1, 2], [1, 3], [1, 4], [2, 5], [1, 5]]), e: 0 }),
  build({ W, p1, L, p2, f, e }){
    const P1 = Q(p1, 100), P2 = Q(p2, 100), F = Q(f[0], f[1]);
    const r1 = mul(W, sub(1, P1)), r2 = sub(r1, L), r3 = mul(r2, sub(1, P2));
    if(val(r2) <= 0 || !decOk(r1) || !decOk(r3)) return null;
    const ee = sub(r3, mul(W, F));
    if(!decOk(ee) || val(ee) === 0 || Math.abs(val(ee)) > 30) return null;
    if(e && val(ee) !== e) return null;
    const kk = sub(mul(sub(1, P1), sub(1, P2)), F), cc = add(mul(L, sub(1, P2)), ee);
    if(val(kk) <= 0) return null;
    return {
      lead: `ある日の朝、水そうにいくらかの水を入れ、昼にその${p1}%の水を使い、夕方には${L}Lの水を使いました。そして、夜には残りの${p2}%の水を使ったら、水そうには朝入れた量の${fH(F)}より${decS(Q(Math.abs(ee.n), ee.d))}L${val(ee) > 0 ? '多い' : '少ない'}水が残りました。`,
      subs: [ { q: '朝、水そうに入れた水の量は何Lでしたか。', a: `${W}L`, v: W } ],
      steps: [
        `夜の残り＝夕方の残りの${100 - p2}%、夕方の残り＝昼の残り−${L}L、昼の残り＝朝の${100 - p1}%`,
        `夜の残り＝朝の${fH(sub(1, P1))}×${fH(sub(1, P2))}＝${fH(mul(sub(1, P1), sub(1, P2)))} から、${L}×${fH(sub(1, P2))}＝${qH(mul(L, sub(1, P2)))}Lをひいたもの`,
        `これが朝の${fH(F)}${val(ee) > 0 ? '＋' : '−'}${decS(Q(Math.abs(ee.n), ee.d))}L → 朝の${fH(mul(sub(1, P1), sub(1, P2)))}−${fH(F)}＝${fH(kk)}が ${qH(mul(L, sub(1, P2)))}${val(ee) > 0 ? '＋' : '−'}${decS(Q(Math.abs(ee.n), ee.d))}＝${qH(cc)}L`,
        `${qH(cc)}÷${fH(kk)}＝<b>${W}L</b>`,
      ],
    };
  },
};
TPL.st4 = {
  sec: 'st', src: '相当算 確認問題2', name: 'お金のやりとり3回（はじめにもどる）', skill: ['相当算', '逆算'],
  book: { T0: 700, J0: 1300, g1: [1, 2], g2: [1, 3], g3: [1, 4] },
  pick: rnd => { const G = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [2, 3], [3, 4]]; return { T0: 50 * ri(rnd, 4, 40), J0: 50 * ri(rnd, 4, 40), g1: pick(rnd, G), g2: pick(rnd, G), g3: pick(rnd, G) }; },
  build({ T0, J0, g1, g2, g3 }){
    const G1 = Q(g1[0], g1[1]), G2 = Q(g2[0], g2[1]), G3 = Q(g3[0], g3[1]);
    const m1 = mul(T0, G1), T1 = sub(T0, m1), J1 = add(J0, m1), m2 = mul(J1, G2), J2 = sub(J1, m2), T2 = add(T1, m2), m3 = mul(T2, G3), T3 = sub(T2, m3), J3 = add(J2, m3);
    if(![m1, m2, m3].every(isInt) || T0 === J0) return null;
    return {
      lead: `太郎君と次郎君はお金をそれぞれ何円かずつ持っていました。まず、太郎君は持っているお金の${fH(G1)}を次郎君にあげました。こんどは、次郎君がそのとき持っていたお金の${fH(G2)}を太郎君にあげました。次に、太郎君はそのとき持っていたお金の${fH(G3)}を次郎君にあげたところ、太郎君は${T3.n}円、次郎君は${J3.n}円になりました。`,
      subs: [ { q: 'はじめ2人はそれぞれ何円ずつ持っていましたか。', a: `太郎君 ${T0}円、次郎君 ${J0}円`, v: [T0, J0] } ],
      steps: [
        `うしろからもどる。2人の合計は${T0 + J0}円でずっと同じ`,
        `3回目：太郎君は持っていたお金の${fH(sub(1, G3))}が${T3.n}円 → ${T3.n}÷${fH(sub(1, G3))}＝${T2.n}円、次郎君は${T0 + J0}−${T2.n}＝${J2.n}円`,
        `2回目：次郎君は持っていたお金の${fH(sub(1, G2))}が${J2.n}円 → ${J1.n}円、太郎君は${T1.n}円`,
        `1回目：太郎君は持っていたお金の${fH(sub(1, G1))}が${T1.n}円 → <b>${T0}円</b>、次郎君は<b>${J0}円</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：マルイチ算 ════════ */
TPL.mi1 = {
  sec: 'mi', src: 'マルイチ算 必修例題1・確認問題1', name: '何倍が等しい2人の所持金', skill: ['マルイチ算'],
  book: { k1: 3, k2: 2, s1: 100, s2: 250, m1: 5, m2: 4, E: -100 }, book2: { k1: 5, k2: 3, s1: 400, s2: 700, m1: 4, m2: 2, E: 1400 },
  pick: rnd => ({ k1: ri(rnd, 2, 7), k2: ri(rnd, 2, 7), s1: 50 * ri(rnd, 1, 12), s2: 50 * ri(rnd, 1, 16), m1: ri(rnd, 2, 7), m2: ri(rnd, 2, 7), E: 100 * ri(rnd, -15, 15) }),
  build({ k1, k2, s1, s2, m1, m2, E }){
    if(gcd(k1, k2) !== 1 || k1 === k2 || m1 === m2) return null;
    // 1人目 = k2①、2人目 = k1①
    const c = m1 * k2 - m2 * k1, rhs = m1 * s1 - m2 * s2 + E;
    if(!c) return null;
    const u = Q(rhs, c);
    if(!isInt(u) || u.n <= 0 || u.n % 10) return null;
    const a = k2 * u.n, y = k1 * u.n;
    if(a <= s1 || y <= s2 || a > 20000 || y > 20000) return null;
    return {
      lead: `はじめ、ゆうと君の所持金の${k1}倍とはるき君の所持金の${k2}倍が同じでしたが、ゆうと君は${s1}円、はるき君は${s2}円使ったところ、ゆうと君の残金の${m1}倍が、はるき君の残金の${m2}倍${E ? `より${Math.abs(E)}円${E > 0 ? '多く' : '少なく'}` : 'と同じに'}なりました。`,
      subs: [ { q: 'はじめの所持金は、それぞれ何円でしたか。', a: `ゆうと君 ${a}円、はるき君 ${y}円`, v: [a, y] } ],
      steps: [
        `ゆうと君×${k1}＝はるき君×${k2} → ゆうと君：はるき君＝${k2}：${k1}。ゆうと君を${k2}①、はるき君を${k1}①とする`,
        `ゆうと君の残金×${m1}＝${m1 * k2}①−${m1 * s1}円、はるき君の残金×${m2}＝${m2 * k1}①−${m2 * s2}円`,
        `${m1 * k2}①−${m1 * s1}＝${m2 * k1}①−${m2 * s2}${E ? (E > 0 ? '＋' : '−') + Math.abs(E) : ''} → ${Math.abs(c)}①＝${Math.abs(rhs)}円 → ①＝${u.n}円`,
        `ゆうと君 ${k2}×${u.n}＝<b>${a}円</b>、はるき君 ${k1}×${u.n}＝<b>${y}円</b>`,
      ],
    };
  },
};
TPL.mi2 = {
  sec: 'mi', src: 'マルイチ算 必修例題2・確認問題2', name: '2種類を配る（あまり・不足）', skill: ['マルイチ算', '過不足'],
  book: { al: 2, be: 5, cx: 8, ox: -3, cy: 3, oy: 6, ask: 'Y' }, book2: { al: 3, be: 5, cx: 13, ox: -6, cy: 4, oy: 2, ask: 'X' },
  pick: rnd => ({ al: ri(rnd, 2, 4), be: ri(rnd, -8, 10), cx: ri(rnd, 5, 15), ox: ri(rnd, -9, 9), cy: ri(rnd, 2, 6), oy: ri(rnd, -6, 8), ask: pick(rnd, ['X', 'Y']) }),
  build({ al, be, cx, ox, cy, oy, ask }){
    if(!ox || !oy || !be) return null;
    // X ＝ al×Y＋be、X ＝ cx×n＋ox、Y ＝ cy×n＋oy
    const c = cx - al * cy, rhs = al * oy + be - ox;
    if(c <= 0) return null;
    const n = Q(rhs, c);
    if(!isInt(n) || n.n < 4 || n.n > 40) return null;
    const Y = cy * n.n + oy, X = cx * n.n + ox;
    if(Y <= 0 || X <= 0) return null;
    const w = (o, unit) => o > 0 ? `${o}${unit}あまり` : `${-o}${unit}不足し`;
    return {
      lead: `鉛筆が、ボールペンの${al}倍より${Math.abs(be)}本${be > 0 ? '多く' : '少なく'}あります。何人かの子どもに、鉛筆を${cx}本ずつ配ると${w(ox, '本')}、ボールペンを${cy}本ずつ配ると${w(oy, '本').replace(/し$/, 'します').replace(/あまり$/, 'あまります')}。`,
      subs: [
        { q: '子どもは何人いますか。', a: `${n.n}人`, v: n.n },
        ask === 'Y' ? { q: 'ボールペンは何本ありますか。', a: `${Y}本`, v: Y } : { q: '鉛筆は何本ありますか。', a: `${X}本`, v: X },
      ],
      steps: [
        `子どもを①人とすると、鉛筆＝${cx}①${ox > 0 ? '＋' : '−'}${Math.abs(ox)}、ボールペン＝${cy}①${oy > 0 ? '＋' : '−'}${Math.abs(oy)}`,
        `鉛筆＝ボールペン×${al}${be > 0 ? '＋' : '−'}${Math.abs(be)}＝${al * cy}①${al * oy >= 0 ? '＋' : '−'}${Math.abs(al * oy)}${be > 0 ? '＋' : '−'}${Math.abs(be)}`,
        `${cx}①${ox > 0 ? '＋' : '−'}${Math.abs(ox)}＝${al * cy}①${al * oy + be >= 0 ? '＋' : '−'}${Math.abs(al * oy + be)} → ${c}①＝${rhs} → <b>${n.n}人</b>`,
        ask === 'Y' ? `ボールペン ${cy}×${n.n}${oy > 0 ? '＋' : '−'}${Math.abs(oy)}＝<b>${Y}本</b>` : `鉛筆 ${cx}×${n.n}${ox > 0 ? '＋' : '−'}${Math.abs(ox)}＝<b>${X}本</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：正比例・反比例 ════════ */
TPL.pr1 = {
  sec: 'pr', src: '正比例・反比例 必修例題1', name: '歯車の回転数と歯数', skill: ['比例・反比例'],
  book: { a1: 16, b1: 28, b2: 20, c2: 12, tD: 40, tE: 35, R: 100, dir: 1, tE2: 42, R2: 60, R3: 36 },
  pick: rnd => ({ a1: ri(rnd, 4, 20), b1: ri(rnd, 4, 30), b2: ri(rnd, 4, 25), c2: ri(rnd, 4, 25), tD: ri(rnd, 12, 60), tE: ri(rnd, 12, 60), R: 10 * ri(rnd, 2, 20), dir: pick(rnd, [1, -1]), tE2: ri(rnd, 12, 60), R2: 10 * ri(rnd, 2, 12), R3: ri(rnd, 10, 90) }),
  build({ a1, b1, b2, c2, tD, tE, R, dir, tE2, R2, R3 }){
    if(a1 === b1 || b2 === c2 || tD === tE) return null;
    const Cp = mul(Q(b1, a1), Q(c2, b2)), C1 = mul(R, Cp), E1 = div(mul(C1, tD), tE), C2 = mul(R2, Cp), D2 = div(tE2 * R3, C2);
    if(!isInt(C1) || !isInt(E1) || !isInt(C2) || !isInt(D2) || D2.n < 8 || D2.n > 80 || D2.n === tE2) return null;
    const LR = d => d > 0 ? '右' : '左';
    return {
      lead: `A、B、C、D、Eの5つの歯車があります。AとB、BとC、DとEがかみ合っていて、CとDは同じ軸に取り付けられていて同じ回転をします。Aが${a1}回転する間にBは${b1}回転し、Bが${b2}回転する間にCは${c2}回転します。`,
      subs: [
        { q: `Eの歯数が${tE}、Dの歯数が${tD}で、歯車Aが${LR(dir)}に${R}回転したとき、歯車Eはどちらの向きに何回転しますか。`, a: `${LR(-dir)}に${E1.n}回転`, v: [-dir, E1.n] },
        { q: `Eの歯数が${tE2}のとき、Aの歯車が${R2}回転したら、Eの歯車が${R3}回転しました。このときDの歯数を求めなさい。`, a: String(D2.n), v: D2.n },
      ],
      steps: [
        `Bの回転数はAの${fH(Q(b1, a1))}倍、Cの回転数はBの${fH(Q(c2, b2))}倍 → CはAの${fH(Cp)}倍`,
        `かみ合う歯車は反対向き、同じ軸は同じ向き：A${LR(dir)} → B${LR(-dir)} → C${LR(dir)} → D${LR(dir)} → E${LR(-dir)}`,
        `Aが${R}回転するとC（＝D）は${R}×${fH(Cp)}＝${C1.n}回転。かみ合う歯車は「歯数×回転数」が等しい → E＝${tD}×${C1.n}÷${tE}＝<b>${LR(-dir)}に${E1.n}回転</b>`,
        `Aが${R2}回転するとDは${R2}×${fH(Cp)}＝${C2.n}回転 → Dの歯数×${C2.n}＝${tE2}×${R3} → <b>${D2.n}</b>`,
      ],
    };
  },
};
TPL.pr2 = {
  sec: 'pr', src: '正比例・反比例 必修例題2', name: '2つの通貨の換算', skill: ['比例・反比例'],
  book: { d: 99, y: 15, X: 495 },
  pick: rnd => { const d = ri(rnd, 90, 150), y = ri(rnd, 12, 25), D = ri(rnd, 10, 200); return { d, y, X: D * d / y }; },
  build({ d, y, X }){
    if(!Number.isInteger(X) || X <= 0) return null;
    const D = Q(X * y, d);
    if(!isInt(D)) return null;
    return {
      lead: `ある日の相場で、アメリカの通貨である1ドルが${d}円、中国の通貨である1元が${y}円でした。`,
      subs: [ { q: `このとき、${X}元は何ドルですか。`, a: `${D.n}ドル`, v: D.n } ],
      steps: [ `${X}元は ${X}×${y}＝${X * y}円`, `${X * y}円は ${X * y}÷${d}＝<b>${D.n}ドル</b>` ],
    };
  },
};
// 正午から○分後 → 「4時22分10秒」
function noonH(m){
  m = Q(m); const s = Math.round(val(m) * 60);
  let hh = Math.floor(s / 3600); const mm = Math.floor((s % 3600) / 60), ss = s % 60;
  hh = hh % 12 || 12;
  return `${hh}時${mm}分${ss ? ss + '秒' : ''}`;
}
TPL.pr3 = {
  sec: 'pr', src: '正比例・反比例 必修例題3・確認問題4', name: '進む・おくれる時計', skill: ['比例・反比例'],
  book: { a1: 120, b1: 121, a2: 180, c2: 176, t3: 260, t4: 484 }, book2: { a1: 90, b1: 91, a2: 150, c2: 147, t3: 0, t4: 390 },
  pick: rnd => { const a1 = pick(rnd, [60, 90, 120, 150, 180]), a2 = pick(rnd, [60, 90, 120, 150, 180, 240]); return { a1, b1: a1 + pick(rnd, [1, 2, 3, -1, -2]), a2, c2: a2 + pick(rnd, [-1, -2, -3, -4, 1, 2]), t3: 10 * ri(rnd, 18, 66), t4: ri(rnd, 180, 650) }; },
  build({ a1, b1, a2, c2, t3, t4 }){
    if(a1 === b1 || a2 === c2) return null;
    const B3 = mul(t3, Q(b1, a1)), A4 = mul(t4, Q(a1, b1)), C4 = mul(A4, Q(c2, a2));
    if(t3 && (!secOk(B3) || t3 <= a1)) return null;
    if(!secOk(C4) || val(A4) <= a2 || val(C4) >= 720 || t4 >= 720) return null;
    const ask = x => Number.isInteger(val(x)) ? '何時何分' : '何時何分何秒';
    const subs = [];
    if(t3) subs.push({ q: `この日の午後、時計Aが${noonH(t3)}をさしているとき、時計Bは${ask(B3)}をさしていますか。`, a: noonH(B3), v: val(B3) });
    subs.push({ q: `この日の午後、時計Bが${noonH(t4)}をさしているとき、時計Cは${ask(C4)}をさしていますか。`, a: noonH(C4), v: val(C4) });
    return {
      lead: `ある日の正午に、3つの時計A、B、Cを正しい時刻に合わせました。この日の午後、時計Aが${noonH(a1)}をさしているとき、時計Bは${noonH(b1)}をさしていました。また、時計Aが${noonH(a2)}をさしているとき、時計Cは${noonH(a2 === 0 ? 0 : c2)}をさしていました。`,
      subs,
      steps: [
        `正午からの時間で考える。Aが${a1}分進む間にBは${b1}分 → Bの進む時間はAの${fH(Q(b1, a1))}倍。Aが${a2}分進む間にCは${c2}分 → CはAの${fH(Q(c2, a2))}倍`,
      ].concat(t3 ? [`Aが${t3}分のとき、Bは${t3}×${fH(Q(b1, a1))}＝${qH(B3)}分 → <b>${noonH(B3)}</b>`] : []).concat([
        `Bが${t4}分のとき、Aは${t4}÷${fH(Q(b1, a1))}＝${qH(A4)}分 → Cは${qH(A4)}×${fH(Q(c2, a2))}＝${qH(C4)}分 → <b>${noonH(C4)}</b>`,
      ]),
    };
  },
};
TPL.pr4 = {
  sec: 'pr', src: '正比例・反比例 確認問題2', name: '2本のろうそく（長さの比）', skill: ['比例・反比例', 'グラフ'],
  book: { L0: 20, t1: 10, t2: 5, a: 2, b: 6, k: 2 },
  pick: rnd => ({ L0: ri(rnd, 10, 30), t1: ri(rnd, 4, 20), t2: ri(rnd, 2, 10), a: ri(rnd, 1, 8), b: ri(rnd, 2, 12), k: pick(rnd, [2, 2, 3]) }),
  build({ L0, t1, t2, a, b, k }){
    const rA = Q(L0 - a, t1 + t2), X = sub(L0, mul(rA, t1)), rB = div(sub(X, b), t2), B0 = add(X, mul(rB, t1));
    if(val(rA) <= 0 || val(rB) <= 0 || val(X) <= b || !decOk(rA) || !decOk(rB) || val(rB) >= val(rA)) return null;
    const den = sub(mul(k, rA), rB);
    if(!val(den)) return null;
    const t = div(sub(mul(k, L0), B0), den);
    if(!isInt(t) || t.n <= 0 || val(t) >= val(div(L0, rA))) return null;
    return {
      lead: `長さのちがうA、B2種類のろうそくがあります。A、Bは火をつけるとそれぞれ一定の割合で短くなっていきます。今、Aのろうそくの長さは${L0}cmです。この状態から、A、Bのろうそくに同時に火をつけると、${t1}分後に同じ長さになり、それから${t2}分後にAの長さは${a}cm、Bの長さは${b}cmになりました。`,
      subs: [ { q: `Aのろうそくの長さが、Bのろうそくの長さのちょうど${k === 2 ? '半分' : '3分の1'}になるのは、火をつけてから何分後ですか。`, a: `${t.n}分後`, v: t.n } ],
      steps: [
        `Aは${t1 + t2}分で${L0}−${a}＝${L0 - a}cm短くなる → 1分に${decS(rA)}cm。${t1}分後のAは${L0}−${decS(rA)}×${t1}＝${decS(X)}cm（Bも同じ）`,
        `Bは${t2}分で${decS(X)}−${b}＝${decS(sub(X, b))}cm短くなる → 1分に${decS(rB)}cm → はじめのBは${decS(X)}＋${decS(rB)}×${t1}＝${decS(B0)}cm`,
        `Aの${k}倍とBが等しくなるときを考える。はじめ、Aの${k}倍は${k * L0}cm、Bは${decS(B0)}cmで、差は${decS(sub(mul(k, L0), B0))}cm`,
        `1分ごとに、Aの${k}倍は${decS(mul(k, rA))}cm、Bは${decS(rB)}cmへる → 差は1分に${decS(den)}cmちぢまる → ${decS(sub(mul(k, L0), B0))}÷${decS(den)}＝<b>${t.n}分後</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：売買損益 ════════ */
TPL.bb1 = {
  sec: 'bb', src: '売買損益 必修例題1', name: '利益を見こんだ定価と割引', skill: ['売買損益'],
  book: { P: 225, d: 20, e: 40, s: 1 },
  pick: rnd => ({ P: 5 * ri(rnd, 10, 100), d: pick(rnd, [10, 15, 20, 25, 30]), e: 5 * ri(rnd, 2, 40), s: pick(rnd, [1, 1, -1]) }),
  build({ P, d, e, s }){
    const D = Q(d, 100), c = div(sub(mul(P, sub(1, D)), s * e), D);
    if(!isInt(c) || c.n < 100 || c.n > 5000 || !isInt(mul(add(c, P), sub(1, D)))) return null;
    return {
      lead: `ある品物に${P}円の利益を見込んで定価をつけたところ、売れなかったので${d % 10 ? d + '%' : d / 10 + '割'}引きして売りました。このときの売り値は原価より${e}円${s > 0 ? '高く' : '安く'}なりました。`,
      subs: [ { q: '定価は何円ですか。', a: `${c.n + P}円`, v: c.n + P } ],
      steps: [
        `定価＝原価＋${P}円。売り値は定価の${decS(sub(1, D))}倍 → 原価×${decS(sub(1, D))}＋${P}×${decS(sub(1, D))}＝原価×${decS(sub(1, D))}＋${decS(mul(P, sub(1, D)))}円`,
        `売り値＝原価${s > 0 ? '＋' : '−'}${e}円 → 原価の${decS(D)}にあたるのが ${decS(mul(P, sub(1, D)))}${s > 0 ? '−' : '＋'}${e}＝${decS(sub(mul(P, sub(1, D)), s * e))}円`,
        `原価 ${decS(sub(mul(P, sub(1, D)), s * e))}÷${decS(D)}＝${c.n}円 → 定価 ${c.n}＋${P}＝<b>${c.n + P}円</b>`,
      ],
    };
  },
};
TPL.bb2 = {
  sec: 'bb', src: '売買損益 必修例題2・確認問題2', name: '売れ残りを値引き（全体の利益）', skill: ['売買損益', 'つるかめ算'],
  book: { N: 200, r: 40, d: 20, D: 15, prof: 34800, q: 58 }, book2: { N: 120, r: 20, d: 10, D: 0, prof: 1080, q: 60 },
  pick: rnd => {
    const N = 10 * ri(rnd, 8, 30), r = pick(rnd, [20, 25, 30, 40, 50]), d = pick(rnd, [10, 20, 30]), D = pick(rnd, [0, 0, 5, 10, 15]), c = 10 * ri(rnd, 5, 120), k = ri(rnd, Math.floor(N / 3), N - D - 5);
    const L = c * (100 + r) / 100, rev = k * L + (N - k - D) * L * (100 - d) / 100, prof = rev - N * c, q = prof * 100 * 100 / (N * r * c);
    return { N, r, d, D, prof, q };
  },
  build({ N, r, d, D, prof, q }){
    if(!Number.isInteger(q) || q < 20 || q > 95 || prof <= 0 || !Number.isInteger(prof)) return null;
    const c = Q(prof * 100 * 100, q * N * r);
    if(!isInt(c)) return null;
    const L = div(mul(c, 100 + r), 100), Ld = div(mul(L, 100 - d), 100), rev = prof + N * c.n;
    if(!isInt(L) || !isInt(Ld)) return null;
    const k = div(sub(rev, mul(N - D, Ld)), sub(L, Ld));
    if(!isInt(k) || k.n <= 0 || k.n >= N - D) return null;
    const wr = x => x % 10 ? x + '%' : x / 10 + '割';
    return {
      lead: `ある品物を同じ値段で${N}個仕入れ、仕入れ値の${wr(r)}の利益を見込んで定価をつけて売りました。何個か売れ残ってしまったので、売れ残った分は定価の${wr(d)}引きで売りに出しました${D ? `が、それでも${D}個売れ残ったので、それは捨てました` : '。すると全部売れました'}。その結果、全体の利益は${prof}円になり、これは仕入れた分がすべて定価で売れた場合の全体の利益の${q}%にあたります。`,
      subs: [
        { q: '品物1個の仕入れ値は何円ですか。', a: `${c.n}円`, v: c.n },
        { q: '定価で売れた個数は何個ですか。', a: `${k.n}個`, v: k.n },
      ],
      steps: [
        `全部定価で売れたときの利益は ${prof}÷${q / 100}＝${prof * 100 / q}円。これは1個${wr(r)}の利益の${N}個分 → 1個の利益${prof * 100 / q / N}円 → 仕入れ値 ${prof * 100 / q / N}÷${r / 100}＝<b>${c.n}円</b>`,
        `定価${L.n}円、値引きした値段${Ld.n}円。売り上げは 利益＋仕入れ総額＝${prof}＋${N * c.n}＝${rev}円`,
        `売れた${N - D}個を全部値引きで売ったとすると ${Ld.n}×${N - D}＝${val(mul(N - D, Ld))}円。実際との差${val(sub(rev, mul(N - D, Ld)))}円は、定価で売った1個につき${L.n}−${Ld.n}＝${val(sub(L, Ld))}円ずつ多い分`,
        `${val(sub(rev, mul(N - D, Ld)))}÷${val(sub(L, Ld))}＝<b>${k.n}個</b>`,
      ],
    };
  },
};
TPL.bb3 = {
  sec: 'bb', src: '売買損益 必修例題3・確認問題3', name: '3つの値段で売り分ける（実際の利益）', skill: ['売買損益', '割合'],
  book: { C: 198000, f1: [1, 4], f2: [2, 5], d2: 10, d3: 20, X: 35200 }, book2: { C: 132000, f1: [1, 3], f2: [2, 5], d2: 15, d3: 25, X: 30400 },
  pick: rnd => {
    const F = [[1, 4], [1, 3], [1, 5], [2, 5], [3, 10], [1, 2], [3, 8]], f1 = pick(rnd, F), f2 = pick(rnd, F), d2 = pick(rnd, [5, 10, 15, 20]), d3 = pick(rnd, [10, 20, 25, 30]);
    const f3 = sub(sub(1, Q(f1[0], f1[1])), Q(f2[0], f2[1])), LT = 1000 * ri(rnd, 50, 400);
    const X = mul(LT, add(mul(Q(f2[0], f2[1]), Q(d2, 100)), mul(f3, Q(d3, 100))));
    return { C: 1000 * ri(rnd, 30, Math.floor(LT / 1000) - 5), f1, f2, d2, d3, X: isInt(X) ? X.n : 0 };
  },
  build({ C, f1, f2, d2, d3, X }){
    const F1 = Q(f1[0], f1[1]), F2 = Q(f2[0], f2[1]), F3 = sub(sub(1, F1), F2);
    if(!X || val(F3) <= 0 || d3 <= d2) return null;
    const k = add(mul(F2, Q(d2, 100)), mul(F3, Q(d3, 100))), LT = div(X, k), P = sub(sub(LT, X), C);
    if(!isInt(LT) || !isInt(P) || val(P) <= 0) return null;
    const wr = x => x % 10 ? `${Math.floor(x / 10)}割${x % 10}分` : `${x / 10}割`;
    return {
      lead: `仕入れ総額${C}円の品物を、定価で全体の個数の${fH(F1)}を売り、定価の${wr(d2)}引きで全体の個数の${fH(F2)}を売りました。残りのすべてを定価の${wr(d3)}引きで売ったところ、全部を定価で売った場合よりも利益が${X}円少なくなりました。`,
      subs: [ { q: '実際の利益は何円でしたか。', a: `${P.n}円`, v: P.n } ],
      steps: [
        `全部を定価で売ったときの売り上げを1とする。値引きで少なくなったのは ${fH(F2)}×${decS(Q(d2, 100))}＋${fH(F3)}×${decS(Q(d3, 100))}＝${fH(k)}`,
        `これが${X}円 → 定価での売り上げは ${X}÷${fH(k)}＝${LT.n}円`,
        `実際の売り上げ ${LT.n}−${X}＝${LT.n - X}円 → 利益 ${LT.n - X}−${C}＝<b>${P.n}円</b>`,
      ],
    };
  },
};
TPL.bb4 = {
  sec: 'bb', src: '売買損益 確認問題1', name: '2つの商品をまとめて仕入れる', skill: ['売買損益', '和と差'],
  book: { T: 8000, rA: 30, rB: 50, d: 15, e: 204 },
  pick: rnd => { const T = 100 * ri(rnd, 20, 120), a = 100 * ri(rnd, 5, T / 100 - 5), rA = pick(rnd, [10, 20, 30, 40]), rB = pick(rnd, [20, 30, 40, 50, 60]), d = pick(rnd, [10, 15, 20, 25]);
    const e = mul(Q(100 - d, 100), sub(mul(T - a, Q(100 + rB, 100)), mul(a, Q(100 + rA, 100)))); return { T, rA, rB, d, e: isInt(e) ? e.n : 0 }; },
  build({ T, rA, rB, d, e }){
    if(!e || e <= 0 || rA === rB) return null;
    const kA = Q(100 + rA, 100), kB = Q(100 + rB, 100), Dd = Q(100 - d, 100);
    const a = div(sub(mul(kB, T), div(e, Dd)), add(kA, kB));
    if(!isInt(a) || a.n <= 0 || a.n >= T) return null;
    return {
      lead: `ある店では、AとB2つの商品をあわせて${T}円で仕入れて、Aには${rA / 10}割の利益を、Bには${rB / 10}割の利益を見込んで定価をつけて売っていました。しかしどちらも売れなかったので、どちらも${d}%引きのセールを行ったところ、AもBも売れました。このとき、Bの方がAよりも${e}円高い値段で売れました。`,
      subs: [ { q: 'Aの仕入れ値はいくらですか。', a: `${a.n}円`, v: a.n } ],
      steps: [
        `売り値の差${e}円は定価の差の${decS(Dd)}倍 → 定価の差は${e}÷${decS(Dd)}＝${decS(div(e, Dd))}円`,
        `定価はA＝仕入れ値×${decS(kA)}、B＝仕入れ値×${decS(kB)}。Bの仕入れ値は${T}−Aの仕入れ値`,
        `Bの定価＝${T}×${decS(kB)}−Aの仕入れ値×${decS(kB)}＝${decS(mul(T, kB))}−Aの仕入れ値×${decS(kB)}`,
        `Bの定価−Aの定価＝${decS(mul(T, kB))}−Aの仕入れ値×(${decS(kB)}＋${decS(kA)})＝${decS(div(e, Dd))} → Aの仕入れ値×${decS(add(kA, kB))}＝${decS(sub(mul(T, kB), div(e, Dd)))} → <b>${a.n}円</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：仕事算 ════════ */
TPL.sg1 = {
  sec: 'sg', src: '仕事算 必修例題1', name: '小学生と中学生（仕事の量の比）', skill: ['仕事算'],
  book: { n1: 15, h1: 3, n2: 5, h2: 5, m1: 7, m2: 10, h3: 100 },
  pick: rnd => ({ n1: ri(rnd, 4, 20), h1: ri(rnd, 2, 8), n2: ri(rnd, 2, 12), h2: ri(rnd, 2, 8), m1: ri(rnd, 2, 12), m2: ri(rnd, 2, 12), h3: pick(rnd, [40, 45, 50, 60, 75, 80, 90, 100, 120, 150]) }),
  build({ n1, h1, n2, h2, m1, m2, h3 }){
    const g = gcd(n2 * h2, n1 * h1), e = n2 * h2 / g, m = n1 * h1 / g, W = n1 * h1 * e;
    if(e >= m || n1 * h1 === n2 * h2) return null;
    const t = mul(Q(W, m1 * e + m2 * m), 60);
    if(!isInt(t) || t.n < 30 || t.n > 600) return null;
    const ns = [];
    for(let n = 1; n <= 60; n++){ const h = mul(Q(W * 60, n), Q(1, h3)); if(val(h) > e + m && val(h) < 2 * e + m) ns.push(n); }
    if(!ns.length || ns.length > 3) return null;
    return {
      lead: `公園のそうじをするのに、小学生${n1}人では${h1}時間かかります。また、中学生${n2}人では${h2}時間かかります。`,
      subs: [
        { q: `この公園を小学生${m1}人と中学生${m2}人でそうじをするのに、何時間何分かかりますか。`, a: hmH(t), v: t.n },
        { q: `高校生1人がそうじをする量は、小学生1人分と中学生1人分を合わせた量よりも多く、小学生2人分と中学生1人分を合わせた量よりも少ないです。高校生何人かでこの公園のそうじをしたところ、${hmH(h3)}かかりました。高校生の人数は何人と考えられますか。考えられる人数をすべて答えなさい。`, a: ns.map(n => n + '人').join('、'), v: ns },
      ],
      steps: [
        `小学生1人で${n1}×${h1}＝${n1 * h1}時間、中学生1人で${n2}×${h2}＝${n2 * h2}時間 → 1時間の仕事の量の比 小：中＝${e}：${m}`,
        `全体の仕事の量は ${e}×${n1 * h1}＝${W}`,
        `小学生${m1}人と中学生${m2}人で1時間に${e}×${m1}＋${m}×${m2}＝${m1 * e + m2 * m} → ${W}÷${m1 * e + m2 * m}＝${qH(Q(W, m1 * e + m2 * m))}時間＝<b>${hmH(t)}</b>`,
        `高校生1人の1時間の量は${e + m}より多く${2 * e + m}より少ない。${hmH(h3)}＝${qH(Q(h3, 60))}時間なので、高校生全員で1時間に${W}÷${qH(Q(h3, 60))}＝${qH(Q(W * 60, h3))}`,
        `${qH(Q(W * 60, h3))}÷人数 が${e + m}と${2 * e + m}の間になる人数 → <b>${ns.map(n => n + '人').join('、')}</b>`,
      ],
    };
  },
};
TPL.sg4 = {
  sec: 'sg', src: '仕事算 確認問題1', name: '中学生と大人（何人ふやすか）', skill: ['仕事算'],
  book: { n1: 6, d1: 8, n2: 8, d2: 4, a1: 3, a2: 2, b1: 5, b2: 4, k: 2 },
  pick: rnd => ({ n1: ri(rnd, 3, 12), d1: ri(rnd, 3, 12), n2: ri(rnd, 3, 12), d2: ri(rnd, 2, 10), a1: ri(rnd, 1, 8), a2: ri(rnd, 1, 6), b1: ri(rnd, 1, 8), b2: ri(rnd, 1, 6), k: ri(rnd, 1, 3) }),
  build({ n1, d1, n2, d2, a1, a2, b1, b2, k }){
    const g = gcd(n2 * d2, n1 * d1), e = n2 * d2 / g, m = n1 * d1 / g, W = n1 * d1 * e;
    if(e >= m) return null;
    const days = Q(W, a1 * e + a2 * m);
    if(!isInt(days) || days.n < 2 || days.n > 30) return null;
    const rem = W - k * (b1 * e + b2 * m);
    if(rem <= b1 * e + b2 * m) return null;
    const need = Math.ceil((rem - b1 * e) / m), x = need - b2;
    if(x <= 0 || x > 40) return null;
    return {
      lead: `ある田んぼの稲刈りをするのに、中学生${n1}人でするとちょうど${d1}日かかり、大人${n2}人でするとちょうど${d2}日かかるそうです。`,
      subs: [
        { q: '中学生1人でできる仕事の量と、大人1人でできる仕事の量の比を求めなさい。', a: R([e, m]), v: [e, m] },
        { q: `この仕事をするのに、中学生${a1}人と大人${a2}人ですると何日かかりますか。`, a: `${days.n}日`, v: days.n },
        { q: `この仕事を、中学生${b1}人と大人${b2}人で${k}日間し、${k + 1}日目にこの仕事を終わらせるには、大人を最低何人増やせばよいですか。`, a: `${x}人`, v: x },
      ],
      steps: [
        `中学生1人なら${n1 * d1}日、大人1人なら${n2 * d2}日 → 1日の仕事の量の比 中：大＝${n2 * d2}：${n1 * d1}＝<b>${R([e, m])}</b>`,
        `全体は ${e}×${n1 * d1}＝${W}。中学生${a1}人と大人${a2}人で1日に${a1 * e + a2 * m} → ${W}÷${a1 * e + a2 * m}＝<b>${days.n}日</b>`,
        `${k}日間で ${(b1 * e + b2 * m)}×${k}＝${k * (b1 * e + b2 * m)} → 残り${rem}を1日で終わらせる`,
        `中学生${b1}人分${b1 * e}を引いた${rem - b1 * e}を大人でする → ${rem - b1 * e}÷${m}＝${qH(Q(rem - b1 * e, m))} → 大人${need}人 → ${need}−${b2}＝<b>${x}人</b>ふやす`,
      ],
    };
  },
};
TPL.sg2 = {
  sec: 'sg', src: '仕事算 必修例題2', name: 'AとBの組み合わせから、Aがした時間', skill: ['仕事算', 'つるかめ算'],
  book: { x1: 10, y1: 8, x2: 6, y2: 11, x3: 4, y3: 5, T: 652 },
  pick: rnd => {
    const A = ri(rnd, 1, 6), B = ri(rnd, 1, 8), C = ri(rnd, 1, 8), x1 = ri(rnd, 4, 14), y1 = ri(rnd, 2, 12), x2 = ri(rnd, 1, x1 - 1), W = A * x1 + B * y1, y2 = (W - A * x2) / B;
    const x3 = ri(rnd, 1, x1), y3 = (W - A * x3) / (B + C), t = 10 * ri(rnd, 6, 60), T = t + (W * 60 - A * t) / (B + C);
    return { x1, y1, x2, y2, x3, y3, T };
  },
  build({ x1, y1, x2, y2, x3, y3, T }){
    if(![y2, y3, T].every(Number.isInteger) || y2 <= y1 || y3 <= 0 || x1 === x2) return null;
    const [A, B] = ratio([y2 - y1, x1 - x2]), W = A * x1 + B * y1;
    if(W !== A * x2 + B * y2) return null;
    const BC = Q(W - A * x3, y3);
    if(!isInt(BC) || BC.n <= B) return null;
    const t = div(sub(mul(BC, Q(T, 60)), W), sub(BC, A));
    if(val(BC) <= A || !secOk(mul(t, 60)) || !isInt(mul(t, 60)) || val(t) <= 0 || val(t) >= T / 60) return null;
    return {
      lead: `ある仕事をするのに、Aさんが${x1}時間したあとBさんが${y1}時間すると終わり、Aさんが${x2}時間したあとBさんが${y2}時間すると終わります。また、同じ仕事をAさんが${x3}時間したあとBさんとCさんが2人で${y3}時間しても終わります。この仕事をAさんが1人でしたあと、途中からBさんとCさんが2人でしたところ、全部で${hmH(T)}かかりました。`,
      subs: [ { q: 'Aさんが1人でしたのは何時間何分ですか。', a: hmH(mul(t, 60)), v: val(mul(t, 60)) } ],
      steps: [
        `Aさんの${x1}−${x2}＝${x1 - x2}時間分と、Bさんの${y2}−${y1}＝${y2 - y1}時間分が同じ → 1時間の量 A：B＝${A}：${B}`,
        `全体は ${A}×${x1}＋${B}×${y1}＝${W}`,
        `${W}−${A}×${x3}＝${W - A * x3}を、BとCで${y3}時間 → BとCで1時間に${BC.n}`,
        `${hmH(T)}＝${qH(Q(T, 60))}時間を全部BとCでしたら ${BC.n}×${qH(Q(T, 60))}＝${qH(mul(BC, Q(T, 60)))}。多すぎる${qH(sub(mul(BC, Q(T, 60)), W))}は、Aさんがした1時間につき${BC.n}−${A}＝${BC.n - A}ずつ少なくなる分`,
        `${qH(sub(mul(BC, Q(T, 60)), W))}÷${BC.n - A}＝${qH(t)}時間＝<b>${hmH(mul(t, 60))}</b>`,
      ],
    };
  },
};
TPL.sg3 = {
  sec: 'sg', src: '仕事算 必修例題3・確認問題4', name: '何日目に終わる（考えられる日数）', skill: ['仕事算', '範囲'],
  book: { D: 24, k: 15, mode: 0 }, book2: { D: 18, k: 8, mode: 1 },
  pick: rnd => ({ D: ri(rnd, 10, 40), k: ri(rnd, 4, 20), mode: ri(rnd, 0, 1) }),
  build({ D, k, mode }){
    const a = Q(1, D);
    // mode 0：k 日では少し残り、k+1 日目に余裕をもって終わる → k(a+b) < 1 < (k+1)(a+b)
    // mode 1：k 日目に終わる → (k−1)(a+b) < 1 ≤ k(a+b)
    const p = mode ? k - 1 : k, q = mode ? k : k + 1;
    const blo = sub(Q(1, q), a), bhi = sub(Q(1, p), a);
    if(val(blo) <= 0 || p < 2) return null;
    const xlo = div(1, bhi), xhi = div(1, blo);
    const lo = Math.floor(val(xlo)) + 1, hi = Math.ceil(val(xhi) - 1e-12);
    if(hi - lo < 1 || hi - lo > 8 || hi > 200) return null;
    const days = []; for(let x = lo; x <= hi; x++) days.push(x);
    return {
      lead: mode
        ? `Aさんが1人ですると${D}日ちょうどで終わる仕事を、AさんとBさんの2人ですると${k}日目に終わります。`
        : `ある仕事をするのに、Aさん1人ならちょうど${D}日かかります。この仕事をAさん、Bさんの2人ですると、${k}日では少し残り、${k + 1}日目には余裕をもって終わります。`,
      subs: [ mode
        ? { q: 'この仕事をBさんが1人ですると、何日目に終わりますか。考えられる日数をすべて求めなさい。', a: days.map(x => x + '日目').join('・'), v: days }
        : { q: 'この仕事をBさん1人ですると、何日以上何日以下の日数でできますか。', a: `${lo}日以上${hi}日以下`, v: [lo, hi] } ],
      steps: [
        `全体を1とすると、Aさんは1日に${fH(a)}`,
        `2人の1日の量は、${p}日分では1より${mode ? '少なく' : '少なく'}、${q}日分では1${mode ? '以上' : 'より多い'} → ${fH(Q(1, q))}${mode ? '以上' : 'より多く'}${fH(Q(1, p))}より少ない`,
        `Bさんの1日の量は ${fH(Q(1, q))}−${fH(a)}＝${fH(blo)} ${mode ? '以上' : 'より多く'}、${fH(Q(1, p))}−${fH(a)}＝${fH(bhi)}より少ない`,
        `Bさん1人でかかる日数は ${qH(xlo)}日より多く、${qH(xhi)}日${mode ? '以下' : 'より少ない'} → <b>${mode ? days.map(x => x + '日目').join('・') : `${lo}日以上${hi}日以下`}</b>`,
      ],
    };
  },
};
TPL.sg5 = {
  sec: 'sg', src: '仕事算 確認問題2', name: '1人が遅刻した（予定より遅れる）', skill: ['仕事算'],
  book: { T: 6, l: 45, e: 15, p: 3, q: 4 },
  pick: rnd => { const e = 5 * ri(rnd, 1, 6); return { T: ri(rnd, 3, 10), l: e + 5 * ri(rnd, 1, 12), e, p: ri(rnd, 1, 6), q: ri(rnd, 1, 6) }; },
  build({ T, l, e, p, q }){
    if(l <= e || gcd(p, q) !== 1) return null;
    const B = Q((p + q) * e, l - e), W = mul(add(B, p + q), T), Bw = mul(B, Q(T * 60 + e - l, 60)), share = div(Bw, W), BC = div(mul(W, 60), add(B, q));
    if(!isInt(BC) || share.d > 60 || BC.n > 1200) return null;
    return {
      lead: `ある仕事を、A、B、C3人で${T}時間かけて仕上げる予定でした。ところがBが遅刻し、AとCが仕事を始めてから${l}分後にBが仕事を始めたため、仕事が仕上がったのは予定より${e}分遅れになりました。AとCの1時間にする仕事の量の比は${p}：${q}です。`,
      subs: [
        { q: 'Bがした仕事の量は、この仕事全体の何分のいくつですか。', a: fH(share), v: val(share) },
        { q: 'この仕事を、はじめからBとC2人だけですると、何時間何分かかりますか。', a: hmH(BC), v: BC.n },
      ],
      steps: [
        `AとCは予定より${e}分多く働き、Bは予定より${l}−${e}＝${l - e}分少なく働いた → AとCの${e}分の仕事＝Bの${l - e}分の仕事`,
        `1時間の量 A＝${p}、C＝${q}とすると、Bは(${p}＋${q})×${e}÷${l - e}＝${qH(B)}`,
        `全体は (${p}＋${qH(B)}＋${q})×${T}＝${qH(W)}。Bは${hmH(T * 60 + e - l)}働いた → ${qH(B)}×${qH(Q(T * 60 + e - l, 60))}＝${qH(Bw)} → <b>${fH(share)}</b>`,
        `BとCで1時間に${qH(add(B, q))} → ${qH(W)}÷${qH(add(B, q))}＝${qH(Q(BC.n, 60))}時間＝<b>${hmH(BC)}</b>`,
      ],
    };
  },
};
TPL.sg6 = {
  sec: 'sg', src: '仕事算 確認問題3', name: '3人が1時間ずつ交代', skill: ['仕事算', '周期'],
  book: { a: 4, bc: 120, ac: 144, W: 20 },
  pick: rnd => ({ a: ri(rnd, 2, 8), bc: 10 * ri(rnd, 6, 30), ac: 6 * ri(rnd, 10, 50), W: ri(rnd, 6, 30) }),
  build({ a, bc, ac, W }){
    const A = Q(1, a), BC = Q(60, bc), AC = Q(60, ac), C = sub(AC, A), B = sub(BC, C);
    if(val(C) <= 0 || val(B) <= 0) return null;
    const tot = mul(W, A), cyc = add(add(A, B), C);
    let n = Math.floor(val(div(tot, cyc))), rest = sub(tot, mul(n, cyc));
    if(!val(rest)){ n--; rest = cyc; }
    let tm = Q(3 * n * 60);
    for(const r of [A, B, C]){
      if(val(rest) <= val(r) + 1e-12){ tm = add(tm, mul(div(rest, r), 60)); break; }
      rest = sub(rest, r); tm = add(tm, 60);
    }
    if(!isInt(tm) || n < 1 || val(tm) > 3000) return null;
    const L = [A, B, C].reduce((m, x) => lcm(m, x.d), 1);
    return {
      lead: `Aさんが1人ですると${a}時間かかる仕事を、BさんとCさんの2人ですると${hmH(bc)}、AさんとCさんの2人ですると${hmH(ac)}かかります。いま、Aさんが1人ですると${W}時間かかる仕事を、Aさん、Bさん、Cさんがこの順に1時間ずつ交代でしていきます。`,
      subs: [ { q: 'この仕事が終わるのは、はじめにAさんが始めてから何時間何分後ですか。', a: hmH(tm) + '後', v: tm.n } ],
      steps: [
        `はじめの仕事を${L}とすると、1時間に A＝${val(mul(A, L))}、B＋C＝${val(mul(BC, L))}、A＋C＝${val(mul(AC, L))} → C＝${val(mul(C, L))}、B＝${val(mul(B, L))}`,
        `新しい仕事は Aさんの${W}時間分 → ${val(mul(A, L))}×${W}＝${val(mul(tot, L))}`,
        `3時間（A→B→C）で${val(mul(cyc, L))}進む → ${n}回くり返して${3 * n}時間で${val(mul(mul(n, cyc), L))}、残り${val(mul(sub(tot, mul(n, cyc)), L))}`,
        `残りをA、B、Cの順にして、終わるのは <b>${hmH(tm)}後</b>`,
      ],
    };
  },
};

/* ════════ 割合と比：ニュートン算 ════════ */
TPL.nt1 = {
  sec: 'nt', src: 'ニュートン算 必修例題1', name: '水がわき出る池をポンプで空にする', skill: ['ニュートン算'],
  book: { n1: 4, t1: 20, n2: 6, t2: 10, n3: 7 },
  pick: rnd => ({ n1: ri(rnd, 2, 8), t1: ri(rnd, 10, 60), n2: ri(rnd, 3, 12), t2: ri(rnd, 4, 30), n3: ri(rnd, 3, 15) }),
  build({ n1, t1, n2, t2, n3 }){
    if(n2 <= n1 || t2 >= t1) return null;
    const r = Q(n1 * t1 - n2 * t2, t1 - t2), S = mul(sub(n1, r), t1);
    if(!isInt(r) || r.n <= 0 || val(S) <= 0 || n3 <= r.n || n3 === n1 || n3 === n2) return null;
    const t3 = div(S, n3 - r.n);
    if(!isInt(t3)) return null;
    return {
      lead: `一定の割合で水がわき出る池があり、いっぱいに水がたまっています。この池の水をポンプ${n1}台でくみ上げると、空になるまでに${t1}分かかり、ポンプ${n2}台だと${t2}分で空になります。`,
      subs: [ { q: `${n3}台のポンプでくみ上げると、この池の水は何分で空になりますか。`, a: `${t3.n}分`, v: t3.n } ],
      steps: [
        `ポンプ1台が1分にくむ量を1とする。${n1}台で${t1}分 → ${n1 * t1}、${n2}台で${t2}分 → ${n2 * t2}`,
        `差${n1 * t1 - n2 * t2}は、${t1}−${t2}＝${t1 - t2}分にわき出た量 → 1分に${r.n}わき出る`,
        `はじめの水 ${n1 * t1}−${r.n}×${t1}＝${S.n}`,
        `${n3}台では1分に${n3}−${r.n}＝${n3 - r.n}ずつへる → ${S.n}÷${n3 - r.n}＝<b>${t3.n}分</b>`,
      ],
    };
  },
};
TPL.nt2 = {
  sec: 'nt', src: 'ニュートン算 必修例題2', name: '注ぐ量を変えたとき', skill: ['ニュートン算'],
  book: { n1: 7, t1: 20, f: 15, n2: 10, t2: 15, n3: 10 },
  pick: rnd => ({ n1: ri(rnd, 3, 12), t1: ri(rnd, 10, 40), f: pick(rnd, [15, 20, 12, 25]), n2: ri(rnd, 4, 15), t2: ri(rnd, 5, 40), n3: ri(rnd, 3, 15) }),
  build({ n1, t1, f, n2, t2, n3 }){
    const F = Q(f, 10), den = sub(mul(F, t2), t1);
    if(!val(den)) return null;
    const r = div(n2 * t2 - n1 * t1, den), S = sub(n1 * t1, mul(r, t1));
    if(!isInt(r) || r.n <= 0 || !isInt(S) || S.n <= 0 || n3 <= r.n) return null;
    const t3 = div(S, n3 - r.n);
    if(!isInt(t3) || t3.n === t1 || t3.n === t2) return null;
    return {
      lead: `ある量の水が入った水そうに、一定の割合で水を注いでいきます。この水そうの水をポンプ${n1}台でくみ上げると、空になるまで${t1}分かかります。また、同じ量の水がたまった状態から、注ぐ水の量を${decS(F)}倍にしてポンプ${n2}台でくみ上げると、空になるまで${t2}分かかります。`,
      subs: [ { q: `同じ量の水がたまった状態から、注ぐ水の量をもとの量にもどしてポンプ${n3}台でくみ上げると、空になるまで何分かかりますか。`, a: `${t3.n}分`, v: t3.n } ],
      steps: [
        `ポンプ1台が1分にくむ量を1、もとの注ぐ量を1分に①とする`,
        `はじめの水＋①×${t1}＝${n1 * t1}、はじめの水＋①×${decS(F)}×${t2}＝${n2 * t2}`,
        `①×${decS(mul(F, t2))}と①×${t1}の差${decS(Q(Math.abs(den.n), den.d))}①が ${Math.abs(n2 * t2 - n1 * t1)} → ①＝${r.n}`,
        `はじめの水 ${n1 * t1}−${r.n}×${t1}＝${S.n} → ${n3}台では1分に${n3}−${r.n}＝${n3 - r.n}へる → ${S.n}÷${n3 - r.n}＝<b>${t3.n}分</b>`,
      ],
    };
  },
};
TPL.nt3 = {
  sec: 'nt', src: 'ニュートン算 確認問題1', name: '牧草と牛（何頭まで放牧できるか）', skill: ['ニュートン算'],
  book: { c1: 20, d1: 10, c2: 15, d2: 15, c3: 10, D: 50 },
  pick: rnd => ({ c1: ri(rnd, 10, 40), d1: ri(rnd, 5, 20), c2: ri(rnd, 6, 30), d2: ri(rnd, 8, 40), c3: ri(rnd, 5, 25), D: 10 * ri(rnd, 3, 12) }),
  build({ c1, d1, c2, d2, c3, D }){
    if(c2 >= c1 || d2 <= d1) return null;
    const g = Q(c2 * d2 - c1 * d1, d2 - d1), S = mul(sub(c1, g), d1);
    if(!isInt(g) || g.n <= 0 || !isInt(S) || S.n <= 0 || c3 <= g.n) return null;
    const t = div(S, c3 - g.n), mx = Math.floor(val(add(div(S, D), g)));
    if(!isInt(t) || mx <= g.n || mx === c3 || t.n === d1 || t.n === d2) return null;
    return {
      lead: `ある牧場で牛を${c1}頭放牧したらちょうど${d1}日で牧草が食べつくされ、${c2}頭放牧したらちょうど${d2}日で牧草が食べつくされたそうです。`,
      subs: [
        { q: `牛を${c3}頭放牧したとき、牧草が食べつくされるのに何日かかりますか。`, a: `${t.n}日`, v: t.n },
        { q: `牧草を${D}日間もたすためには、放牧できる牛は何頭まででですか。`, a: `${mx}頭`, v: mx },
      ],
      steps: [
        `牛1頭が1日に食べる量を1とする。${c1}×${d1}＝${c1 * d1}、${c2}×${d2}＝${c2 * d2}`,
        `差${c2 * d2 - c1 * d1}は${d2 - d1}日にのびた牧草 → 1日に${g.n}のびる。はじめの牧草は ${c1 * d1}−${g.n}×${d1}＝${S.n}`,
        `${c3}頭なら1日に${c3}−${g.n}＝${c3 - g.n}へる → ${S.n}÷${c3 - g.n}＝<b>${t.n}日</b>`,
        `${D}日もたすには、1日にへる量が${S.n}÷${D}＝${qH(div(S, D))}以下 → 牛は${qH(div(S, D))}＋${g.n}＝${qH(add(div(S, D), g))}頭以下 → <b>${mx}頭</b>まで`,
      ],
    };
  },
};
TPL.nt4 = {
  sec: 'nt', src: 'ニュートン算 確認問題2', name: '注水と排水を何%か増やす', skill: ['ニュートン算', '割合'],
  book: { p1: 20, q1: 10, p2: 50, q2: 20, h: 2, p3: 20 },
  pick: rnd => ({ p1: pick(rnd, [10, 20, 30, 40, 50]), q1: pick(rnd, [10, 20, 25, 30]), p2: pick(rnd, [20, 30, 40, 50, 60]), q2: pick(rnd, [10, 20, 30]), h: ri(rnd, 1, 4), p3: pick(rnd, [10, 20, 25, 30, 40]) }),
  build({ p1, q1, p2, q2, h, p3 }){
    const [a, b] = ratio([q1, p1]);                     // 注水：排水
    if(b <= a) return null;
    const k2 = sub(mul(b, Q(100 + q2, 100)), mul(a, Q(100 + p2, 100)));
    if(val(k2) <= 0 || val(k2) >= b - a) return null;
    const T = div(mul(h, k2), sub(b - a, k2)), S = mul(T, b - a), d3 = sub(b, mul(a, Q(100 + p3, 100)));
    if(val(d3) <= 0) return null;
    const T3 = mul(div(S, d3), 60);
    if(!isInt(T) || !isInt(T3) || T.n > 60) return null;
    return {
      lead: `上下にパイプのついた水そうに水がいっぱい入っています。一定の量で注水しながら、一定の量で排水していくと、ある時間で水はなくなります。もし注水量を${p1}%増やしても、排水量を${q1}%増やせば、空になるまでの時間は変わりません。注水量を${p2}%増やし、排水量を${q2}%増やすと、空になるまでの時間は${h}時間長くなります。`,
      subs: [
        { q: '1分間の注水量と排水量の比を求めなさい。', a: R([a, b]), v: [a, b] },
        { q: `注水量を${p3}%増やし、排水量を変えないとすると、空になるまでにかかる時間は何時間何分ですか。`, a: hmH(T3), v: T3.n },
      ],
      steps: [
        `時間が変わらない → 1分にへる量（排水−注水）が同じ → 注水の${p1}%と排水の${q1}%が等しい → 注水：排水＝${q1}：${p1}＝<b>${R([a, b])}</b>`,
        `注水${a}、排水${b}とすると、ふだんは1分に${b - a}へる。${p2}%・${q2}%増やすと ${b}×${decS(Q(100 + q2, 100))}−${a}×${decS(Q(100 + p2, 100))}＝${decS(k2)}へる`,
        `同じ量の水をへらす時間は、へる量に反比例 → ふだん：あと＝${decS(k2)}：${b - a} → 差${decS(sub(b - a, k2))}が${h}時間 → ふだんは${T.n}時間、水は${b - a}×${T.n}＝${S.n}`,
        `注水を${p3}%増やすと1分に${b}−${a}×${decS(Q(100 + p3, 100))}＝${decS(d3)}へる → ${S.n}÷${decS(d3)}＝${qH(div(S, d3))}時間＝<b>${hmH(T3)}</b>`,
      ],
    };
  },
};

/* ════════ 和と差 ════════ */
// 丸数字（51以上は丸で囲んだ数）
function maru(n){
  if(n >= 1 && n <= 20) return String.fromCodePoint(0x2460 + n - 1);
  if(n >= 21 && n <= 35) return String.fromCodePoint(0x3251 + n - 21);
  if(n >= 36 && n <= 50) return String.fromCodePoint(0x32B1 + n - 36);
  return `<span class="mr">${n}</span>`;
}
const sg = x => { x = val(x); return x < 0 ? `−${Math.round(-x * 1000) / 1000}` : String(Math.round(x * 1000) / 1000); };   // 負の数は −10
const pr_ = x => val(x) < 0 ? `(${sg(x)})` : sg(x);                                                                      // かっこつき
const ABC = 'ABCDE';
const shuffle = (rnd, a) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ── 和差算・分配算 ── */
const OPW = { '+': (n, k) => `${n}に${k}をたした数`, '-': (n, k) => `${n}から${k}をひいた数`, '*': (n, k) => `${n}を${k}倍した数`, '/': (n, k) => `${n}を${k}でわった数` };
const OPS = { '+': '＋', '-': '−', '*': '×', '/': '÷' };
const parseOps = o => o.split(',').map(s => [s[0], +s.slice(1)]);
function wa1Vals(ops, X){ return ops.map(([op, k]) => op === '+' ? X - k : op === '-' ? X + k : op === '*' ? X / k : X * k); }
TPL.wa1 = {
  sec: 'wa', src: '和差算・分配算 必修例題1・確認問題1', name: '分配算（同じ数になる）', skill: ['分配算'],
  book: { o: '+6,-6,*6,/6', S: 588 }, book2: { o: '*5,/6,+7,-8,*9', S: 749 },
  pick: rnd => {
    const ops = shuffle(rnd, ['+', '-', '*', '/']);
    if(rnd() < 0.5) ops.splice(ri(rnd, 0, 4), 0, pick(rnd, ['+', '-', '*', '/']));
    const ok = ops.map(op => [op, ri(rnd, 2, 9)]);
    const L = ok.filter(x => x[0] === '*').reduce((m, x) => lcm(m, x[1]), 1);
    const X = L * ri(rnd, 1, Math.max(1, Math.floor(300 / L)));
    return { o: ok.map(x => x[0] + x[1]).join(','), S: wa1Vals(ok, X).reduce((a, b) => a + b, 0) };
  },
  build({ o, S }){
    const ops = parseOps(o), n = ops.length, nm = ABC.slice(0, n).split('');
    const L = ops.filter(x => x[0] === '*').reduce((m, x) => lcm(m, x[1]), 1);
    if(L > 50) return null;
    const us = ops.map(([op, k]) => op === '*' ? L / k : op === '/' ? L * k : L);
    const U = us.reduce((a, b) => a + b, 0), C = ops.reduce((a, [op, k]) => a + (op === '+' ? -k : op === '-' ? k : 0), 0);
    if((S - C) % U || S - C <= 0) return null;
    const one = (S - C) / U, X = one * L, vs = wa1Vals(ops, X);
    if(vs.some(v => v <= 0 || !Number.isInteger(v)) || Math.max(...vs) > 2000 || new Set(vs).size < n) return null;
    const ex = ops.map(([op, k], i) => `${nm[i]}＝${op === '+' ? `${maru(L)}−${k}` : op === '-' ? `${maru(L)}＋${k}` : op === '*' ? `${maru(L)}÷${k}＝${maru(L / k)}` : `${maru(L)}×${k}＝${maru(L * k)}`}`).join('、');
    const muls = ops.filter(x => x[0] === '*').map(x => x[1]);
    return {
      lead: `${n}つの整数${nm.join('、')}があり、${n}つの数をすべてたすと${S}になります。また、${ops.map(([op, k], i) => OPW[op](nm[i], k)).join('、')}は、どれも同じ数になります。`,
      subs: [ { q: `${nm.join('、')}はそれぞれいくつですか。`, a: vs.map((v, i) => `${nm[i]}＝${v}`).join('、'), v: vs } ],
      steps: [
        `${ops.map(([op, k], i) => `${nm[i]}${OPS[op]}${k}`).join('＝')}（この同じ数を□とする）`,
        `□は${muls.join('でも')}でわり切れるので、□を${maru(L)}とおく → ${ex}`,
        `${n}つの和は ${maru(U)}${C > 0 ? '＋' + C : C < 0 ? '−' + (-C) : ''}＝${S} → ${maru(U)}＝${S - C} → ①＝${S - C}÷${U}＝${one}`,
        `□＝${one}×${L}＝${X} → <b>${vs.map((v, i) => `${nm[i]}＝${v}`).join('、')}</b>`,
      ],
    };
  },
};
// 3人で清算（2つの値段の関係から）
TPL.wa2 = {
  sec: 'wa', src: '和差算・分配算 必修例題2', name: '3人の清算（線分図）', skill: ['和差算', '線分図'],
  book: { p: 340, q: 1810, d: 80, m: 2 },
  pick: rnd => {
    const u = 10 * ri(rnd, 8, 40), b = 10 * ri(rnd, 15, 90), d = 10 * ri(rnd, 2, 20), m = ri(rnd, 2, 3);
    const t = u + d, e = m * b, S = t + u + b + e, p = 3 * (t + b) - S;
    return { p, q: S - 3 * u - p, d, m };
  },
  build({ p, q, d, m }){
    if(p <= 0 || q <= 0) return null;
    const b3 = 2 * p + q - 3 * d; if(b3 <= 0 || b3 % 3) return null;
    const b = b3 / 3, u3 = 3 * m * b - 2 * q - p; if(u3 <= 0 || u3 % 3) return null;
    const u = u3 / 3, t = u + d;
    if(b % 10 || u % 10) return null;
    return {
      lead: `Aさん、Bさん、Cさんの3人で水族館へ行きました。費用のうち、Aさんは3人分の電車代と3人分の昼食代を、Bさんは3人分のバス代を、Cさんは3人分の入館料をまとめて払いました。あとで3人が同じ金額ずつ負担するように、BさんはAさんに${p}円、Cさんに${q}円わたしました。また、1人分の電車代は1人分のバス代より${d}円高く、1人分の入館料は1人分の昼食代の${m}倍でした。`,
      subs: [ { q: '1人分の昼食代は何円ですか。', a: `${b}円`, v: b }, { q: '1人分の電車代は何円ですか。', a: `${t}円`, v: t } ],
      steps: [
        `1人分のバス代を①、昼食代を△1とすると、払った金額は A＝③＋${3 * d}＋△3、B＝③、C＝△${3 * m}`,
        `Aは${p}円もらい、Bは${p}＋${q}＝${p + q}円わたして、AとBの負担が同じになる → ③＋${3 * d}＋△3−${p}＝③＋${p + q}`,
        `△3＝${p + q}＋${p}−${3 * d}＝${b3} → 昼食代 △1＝<b>${b}円</b>`,
        `Cは△${3 * m}＝${3 * m * b}円払い、${q}円もらって${3 * m * b - q}円。これがBの③＋${p + q}と同じ → ③＝${u3} → バス代①＝${u}円`,
        `電車代は ${u}＋${d}＝<b>${t}円</b>`,
      ],
    };
  },
};
// 5人で清算（何も払わない人から1人分がわかる）
TPL.wa3 = {
  sec: 'wa', src: '和差算・分配算 確認問題2', name: '5人の清算（1人分の負担から）', skill: ['和差算'],
  book: { e1: 880, e2: 440, df: 250, bus: 160 },
  pick: rnd => {
    const bus = 10 * ri(rnd, 8, 40), t = 10 * ri(rnd, 20, 90), s = 10 * ri(rnd, 8, 60), f = 10 * ri(rnd, 20, 90), S = t + bus + s + f;
    return { e1: 5 * f - S, e2: S - (5 * f - S), df: 5 * (s - bus), bus };
  },
  build({ e1, e2, df, bus }){
    if(e1 <= 0 || e2 <= 0 || df <= 0) return null;
    const S = e1 + e2; if((S + e1) % 5) return null;
    const f = (S + e1) / 5, gB = S - 5 * bus, gC = gB - df;
    if(gB <= 0 || gC <= 0 || (S - gC) % 5) return null;
    const s = (S - gC) / 5, t = S - bus - s - f;
    if(t <= 0 || 5 * t - S !== e2 + gB + gC || new Set([t, s, f, bus]).size < 4) return null;
    return {
      lead: `A、B、C、D、Eの5人が電車、バス、船を使って旅行をしました。旅行中、Aは5人分の電車代、Bは5人分のバス代、Cは5人分の船代、Dは5人分の食事代を払い、Eは何も払いませんでした。旅行のあと、5人の負担を同じにするために、EはDに${e1}円、Aに${e2}円わたしました。B、Cもそれぞれ足りない分をAにわたしましたが、Bがわたした金額はCより${df}円多くなりました。また、バス代は1人${bus}円です。`,
      subs: [ { q: '電車代、船代、食事代は、それぞれ1人あたり何円ですか。', a: `電車代${t}円、船代${s}円、食事代${f}円`, v: [t, s, f] } ],
      steps: [
        `Eは何も払っていないので、わたした ${e1}＋${e2}＝${S}円が1人分の負担`,
        `Dは5人分の食事代を払い、${e1}円もらって${S}円になった → 5人分の食事代は ${S}＋${e1}＝${S + e1}円 → 1人分 <b>${f}円</b>`,
        `Bはバス代 ${bus}×5＝${5 * bus}円を払ったので、${S}−${5 * bus}＝${gB}円をAへ。Cは${gB}−${df}＝${gC}円をAへ`,
        `Cの5人分の船代は ${S}−${gC}＝${S - gC}円 → 1人分 <b>${s}円</b>`,
        `1人分の負担${S}円は、電車代＋バス代＋船代＋食事代 → 電車代＝${S}−${bus}−${s}−${f}＝<b>${t}円</b>`,
      ],
    };
  },
};

/* ── つるかめ算① ── */
// じゃんけんの得点（回数がわかる）
TPL.ta1 = {
  sec: 't1', src: 'つるかめ算① 必修例題1・確認問題2', name: 'じゃんけんの得点（回数がわかる）', skill: ['つるかめ算'],
  book: { c: 0, s0: 60, w: 4, l: 1, t: 1, N: 30, A: 111, B: 91 }, book2: { c: 1, s0: 100, w: 5, l: 3, t: 2, N: 30, A: 90, B: 122 },
  pick: rnd => {
    const c = ri(rnd, 0, 1), s0 = c ? 100 : 10 * ri(rnd, 4, 10), w = ri(rnd, 2, 7), l = ri(rnd, 1, c ? w - 1 : 3), t = ri(rnd, 1, 3), N = ri(rnd, 15, 40);
    const x = ri(rnd, 1, Math.floor(N / 2)), a = ri(rnd, 1, N - x - 1), b = N - x - a, tv = c ? -t : t;
    return { c, s0, w, l, t, N, A: s0 + a * w - b * l + x * tv, B: s0 + b * w - a * l + x * tv };
  },
  build({ c, s0, w, l, t, N, A, B }){
    const tv = c ? -t : t, dec = w - l, dA = A - s0, tot = dA + B - s0;
    if(dec - 2 * tv <= 0 || A <= 0 || B <= 0 || A === B) return null;
    const xn = N * dec - tot; if(xn <= 0 || xn % (dec - 2 * tv)) return null;
    const x = xn / (dec - 2 * tv), m = N - x; if(m < 2) return null;
    const r = dA - x * tv, bn = m * w - r; if(bn <= 0 || bn % (w + l)) return null;
    const b = bn / (w + l), a = m - b; if(a < 1 || a === b) return null;
    const u = c ? '個' : '点';
    const lead = c
      ? `箱の中にたくさんのおはじきがあり、A君とB君は、それとは別におはじきを${s0}個ずつ持っています。2人でじゃんけんをして、勝った人は箱からおはじきを${w}個取り、負けた人は箱に${l}個入れます。あいこのときは、2人とも箱に${t}個ずつ入れます。${N}回じゃんけんをしたところ、A君のおはじきは${A}個、B君のおはじきは${B}個になりました。`
      : `A君とB君がじゃんけんをして点数を競います。はじめの持ち点は2人とも${s0}点で、じゃんけんに勝つと${w}点ふえ、負けると${l}点へります。あいこのときは、2人とも${t}点ずつふえます。${N}回じゃんけんをしたところ、A君は${A}点、B君は${B}点になりました。`;
    const subs = c
      ? [ { q: 'A君が勝った回数、負けた回数、あいこの回数は、それぞれ何回ですか。', a: `勝ち${a}回、負け${b}回、あいこ${x}回`, v: [a, b, x] } ]
      : [ { q: 'あいこは何回ありましたか。', a: `${x}回`, v: x }, { q: 'A君が勝ったのは何回ですか。', a: `${a}回`, v: a } ];
    return {
      lead, subs,
      steps: [
        `2人の${c ? 'おはじき' : '点'}のふえた分の合計：(${A}−${s0})＋(${B}−${s0})＝${sg(dA)}＋${pr_(B - s0)}＝${sg(tot)}${u}`,
        `1回で2人の合計は、勝ち負けがつくと ${w}−${l}＝${dec}${u}ふえ、あいこだと${c ? `${2 * t}${u}へる` : `${2 * t}${u}ふえる`}`,
        `${N}回とも勝ち負けがついたとすると ${dec}×${N}＝${N * dec}${u}。あいこが1回あるごとに ${dec}−${pr_(2 * tv)}＝${dec - 2 * tv}${u}少なくなる → (${N * dec}−${pr_(tot)})÷${dec - 2 * tv}＝<b>${x}回</b>（あいこ）`,
        `勝ち負けがついたのは ${N}−${x}＝${m}回。A君はあいこで ${x}×${pr_(tv)}＝${sg(x * tv)}${u}なので、勝ち負けの分は ${sg(dA)}−${pr_(x * tv)}＝${sg(r)}${u}`,
        `${m}回ともA君が勝ったとすると ${w}×${m}＝${w * m}${u}。1回負けにかわるごとに ${w}＋${l}＝${w + l}${u}少なくなる → (${w * m}−${pr_(r)})÷${w + l}＝${b}回（負け） → 勝ちは ${m}−${b}＝<b>${a}回</b>`,
      ],
    };
  },
};
// じゃんけん（いつも合計が同じ・勝ちは負けの何倍）
TPL.ta2 = {
  sec: 't1', src: 'つるかめ算① 確認問題1', name: 'じゃんけんのおはじき（勝ちは負けの何倍）', skill: ['つるかめ算', '和差算'],
  book: { w: 3, l: 1, t: 2, P: 55, Q: 45, k: 2 },
  pick: rnd => {
    const t = ri(rnd, 2, 5), w = ri(rnd, t + 1, 2 * t - 1), l = 2 * t - w, k = ri(rnd, 2, 4), b = ri(rnd, 2, 8), a = k * b, x = ri(rnd, 1, 15);
    return { w, l, t, P: w * a + l * b + t * x, Q: l * a + w * b + t * x, k };
  },
  build({ w, l, t, P, Q, k }){
    if(w + l !== 2 * t || w <= l || l < 1 || P <= Q || (P + Q) % (2 * t) || (P - Q) % (w - l)) return null;
    const N = (P + Q) / (2 * t), d = (P - Q) / (w - l); if(d % (k - 1)) return null;
    const b = d / (k - 1), a = k * b, x = N - a - b; if(x < 1) return null;
    return {
      lead: `太郎君と花子さんがじゃんけんをします。勝つとおはじきを${w}個、負けると${l}個もらえ、あいこのときは2人とも${t}個ずつもらえます。何回かじゃんけんをしたあと、太郎君のおはじきは${P}個、花子さんのおはじきは${Q}個でした。また、太郎君の勝った回数は、負けた回数のちょうど${k}倍でした。`,
      subs: [
        { q: 'じゃんけんは全部で何回しましたか。', a: `${N}回`, v: N },
        { q: '太郎君は花子さんより何回多く勝ちましたか。', a: `${d}回`, v: d },
        { q: 'あいこは何回ありましたか。', a: `${x}回`, v: x },
      ],
      steps: [
        `1回のじゃんけんで2人がもらう合計は、勝ち負けがつくと ${w}＋${l}＝${w + l}個、あいこでも ${t}×2＝${2 * t}個で、いつも同じ`,
        `(${P}＋${Q})÷${2 * t}＝<b>${N}回</b>`,
        `あいこでは差がつかない。太郎君が1回多く勝つごとに、2人の差は ${w}−${l}＝${w - l}個ずつつく → (${P}−${Q})÷${w - l}＝<b>${d}回</b>`,
        `太郎君の勝ち（＝花子さんの負け）は太郎君の負けの${k}倍 → 差の${d}回は負けの${k - 1}倍 → 負け ${b}回、勝ち ${a}回`,
        `あいこは ${N}−${a}−${b}＝<b>${x}回</b>`,
      ],
    };
  },
};
// 的あて（2人）
TPL.ta3 = {
  sec: 't1', src: 'つるかめ算① 確認問題3', name: '的あての得点（2人）', skill: ['つるかめ算'],
  book: { pa: 5, pb: 3, pm: 2, n: 30, h: 21, sh: 89, J: 88, dB: 2 },
  pick: rnd => {
    const pa = ri(rnd, 4, 10), pb = ri(rnd, 2, pa - 1), pm = ri(rnd, 1, 4), n = ri(rnd, 15, 40);
    const aI = ri(rnd, 2, n - 6), bI = ri(rnd, 2, n - aI - 2), dB = ri(rnd, 1, 5), bJ = bI + dB, aJ = ri(rnd, 1, Math.max(1, n - bJ - 1)), mJ = n - bJ - aJ;
    return { pa, pb, pm, n, h: aI + bI, sh: pa * aI + pb * bI, J: pa * aJ + pb * bJ - pm * mJ, dB };
  },
  build({ pa, pb, pm, n, h, sh, J, dB }){
    if(pa <= pb || h >= n || (sh - pb * h) % (pa - pb)) return null;
    const aI = (sh - pb * h) / (pa - pb), bI = h - aI; if(aI < 1 || bI < 1) return null;
    const tot = sh - pm * (n - h), bJ = bI + dB, rest = n - bJ, Jr = J - pb * bJ, mn = pa * rest - Jr;
    if(rest < 2 || mn % (pa + pm)) return null;
    const m = mn / (pa + pm), aJ = rest - m; if(m < 1 || aJ < 1) return null;
    return {
      lead: `兄と弟が、それぞれ${n}本ずつ矢を的に投げました。的の内側のAに当たると1本${pa}点、外側のBに当たると1本${pb}点がもらえ、的に当たらなかった矢は1本につき${pm}点ひかれます。兄の矢のうち、AかBに当たったのは${h}本で、その${h}本の得点は${sh}点でした。弟の合計点は${J}点で、Bに当たった矢は弟の方が兄より${dB}本多くありました。`,
      subs: [
        { q: '兄の矢は、Aに何本当たりましたか。', a: `${aI}本`, v: aI },
        { q: '兄の合計点は何点ですか。', a: `${tot}点`, v: tot },
        { q: '弟の矢のうち、的に当たらなかったのは何本ですか。', a: `${m}本`, v: m },
      ],
      steps: [
        `兄の${h}本がすべてBなら ${pb}×${h}＝${pb * h}点。1本Aにかわるごとに ${pa}−${pb}＝${pa - pb}点ふえる → (${sh}−${pb * h})÷${pa - pb}＝<b>${aI}本</b>（Bは${bI}本）`,
        `兄の当たらなかった矢は ${n}−${h}＝${n - h}本 → ${sh}−${pm}×${n - h}＝<b>${tot}点</b>`,
        `弟のBは ${bI}＋${dB}＝${bJ}本で ${pb}×${bJ}＝${pb * bJ}点。残りの${rest}本（Aか当たらない）で ${J}−${pb * bJ}＝${sg(Jr)}点`,
        `残り${rest}本がすべてAなら ${pa}×${rest}＝${pa * rest}点。1本当たらないにかわるごとに ${pa}＋${pm}＝${pa + pm}点へる → (${pa * rest}−${pr_(Jr)})÷${pa + pm}＝<b>${m}本</b>`,
      ],
    };
  },
};
// 差のつるかめ算
TPL.ta4 = {
  sec: 't1', src: 'つるかめ算① 必修例題2', name: '差がわかるつるかめ算', skill: ['つるかめ算'],
  book: { pa: 250, pc: 180, N: 50, D: 2610 },
  pick: rnd => {
    const pa = 10 * ri(rnd, 15, 50), pc = 10 * ri(rnd, 5, pa / 10 - 2), N = ri(rnd, 25, 80), a = ri(rnd, Math.ceil(N / 3), N - 3);
    return { pa, pc, N, D: pa * a - pc * (N - a) };
  },
  build({ pa, pc, N, D }){
    if(pa <= pc || D <= 0 || (pa * N - D) % (pa + pc)) return null;
    const c = (pa * N - D) / (pa + pc), a = N - c; if(c < 2 || a < 2) return null;
    return {
      lead: `ある美術館の入館料は、大人1人${pa}円、子ども1人${pc}円です。ある日の入館者は大人と子どもを合わせて${N}人で、大人の入館料の合計は、子どもの入館料の合計より${D}円多くなりました。`,
      subs: [ { q: 'この日の大人と子どもの入館者は、それぞれ何人ですか。', a: `大人${a}人、子ども${c}人`, v: [a, c] } ],
      steps: [
        `${N}人全員が大人だとすると、大人の合計は ${pa}×${N}＝${pa * N}円、子どもは0円で、差は${pa * N}円`,
        `大人1人を子どもにかえると、大人の合計が${pa}円へり、子どもの合計が${pc}円ふえるので、差は ${pa}＋${pc}＝${pa + pc}円ずつ小さくなる`,
        `(${pa * N}−${D})÷${pa + pc}＝${c}人（子ども） → 大人は ${N}−${c}＝${a}人 → <b>大人${a}人、子ども${c}人</b>`,
      ],
    };
  },
};

/* ── つるかめ算②（3種類） ── */
const TB1 = [ [['ニワトリ', 2, '羽'], ['ウサギ', 4, '匹'], ['カブトムシ', 6, '匹']], [['ツル', 2, '羽'], ['カメ', 4, '匹'], ['カブトムシ', 6, '匹']],
  [['ツル', 2, '羽'], ['カメ', 4, '匹'], ['クモ', 8, '匹']], [['ニワトリ', 2, '羽'], ['カブトムシ', 6, '匹'], ['クモ', 8, '匹']] ];
// 2つの数の比がわかる
TPL.tb1 = {
  sec: 't2', src: 'つるかめ算② 必修例題1・確認問題1', name: '3種類のつるかめ算（数の比）', skill: ['つるかめ算', '比'],
  book: { sp: 0, pr: 0, rx: 2, ry: 3, T: 26, L: 100 }, book2: { sp: 1, pr: 1, rx: 3, ry: 2, T: 50, L: 184 },
  pick: rnd => {
    const sp = ri(rnd, 0, 3), pr = ri(rnd, 0, 1), rx = ri(rnd, 1, 5), ry = ri(rnd, 1, 5), k = ri(rnd, 1, 8), cq = ri(rnd, 1, 30);
    const [i, j, q] = pr ? [1, 2, 0] : [0, 1, 2], A = TB1[sp];
    return { sp, pr, rx, ry, T: (rx + ry) * k + cq, L: k * (rx * A[i][1] + ry * A[j][1]) + cq * A[q][1] };
  },
  build({ sp, pr, rx, ry, T, L }){
    if(gcd(rx, ry) !== 1 || rx === ry) return null;
    const A = TB1[sp], [i, j, q] = pr ? [1, 2, 0] : [0, 1, 2];
    const G = rx + ry, sL = rx * A[i][1] + ry * A[j][1], lq = A[q][1], df = sL - G * lq, rest = L - T * lq;
    if(!df || rest % df) return null;
    const k = rest / df, cq = T - G * k; if(k < 1 || cq < 1) return null;
    const nm = x => A[x][0];
    return {
      lead: `ある動物園のコーナーに、${nm(0)}、${nm(1)}、${nm(2)}が合わせて${T}${A[0][2] === A[1][2] && A[1][2] === A[2][2] ? A[0][2] : '匹'}いて、足の数は全部で${L}本です。また、${nm(i)}と${nm(j)}の数の比は${rx}：${ry}です。`,
      subs: [ { q: `${nm(q)}は何${A[q][2]}いますか。`, a: `${cq}${A[q][2]}`, v: cq } ],
      steps: [
        `${nm(i)}${rx}${A[i][2]}と${nm(j)}${ry}${A[j][2]}を1組にする → 1組は${G}匹で、足は ${A[i][1]}×${rx}＋${A[j][1]}×${ry}＝${sL}本`,
        `全部が${nm(q)}だとすると、足は ${lq}×${T}＝${T * lq}本`,
        `${nm(q)}${G}匹を1組にかえると、足は ${sL}−${lq}×${G}＝${Math.abs(df)}本${df > 0 ? 'ふえる' : 'へる'} → ${df > 0 ? `(${L}−${T * lq})` : `(${T * lq}−${L})`}÷${Math.abs(df)}＝${k}組`,
        `${nm(q)}は ${T}−${G}×${k}＝<b>${cq}${A[q][2]}</b>`,
      ],
    };
  },
};
// 金額の比がわかる
const TB2P = [[20, 50, 80], [10, 50, 100], [5, 10, 50], [30, 60, 90], [10, 30, 50], [50, 80, 120], [40, 60, 100], [10, 50, 500], [5, 50, 100]];
const COIN = [1, 5, 10, 50, 100, 500];
TPL.tb2 = {
  sec: 't2', src: 'つるかめ算② 必修例題2・確認問題3', name: '3種類のつるかめ算（金額の比）', skill: ['つるかめ算', '比'],
  book: { k: 0, p0: 20, p1: 50, p2: 80, q: 1, ra: 3, rb: 20, T: 50, M: 2740 }, book2: { k: 1, p0: 5, p1: 10, p2: 50, q: 0, ra: 7, rb: 9, T: 70, M: 930 },
  pick: rnd => {
    const P = pick(rnd, TB2P), k = P.every(p => COIN.includes(p)) ? ri(rnd, 0, 1) : 0, q = ri(rnd, 0, 2), [i, j] = [0, 1, 2].filter(x => x !== q);
    const ci = ri(rnd, 1, 9), cj = ri(rnd, 1, 9), s = ri(rnd, 1, 4), cq = ri(rnd, 2, 30);
    const [ra, rb] = ratio([P[i] * ci, P[j] * cj]);
    return { k, p0: P[0], p1: P[1], p2: P[2], q, ra, rb, T: (ci + cj) * s + cq, M: s * (ci * P[i] + cj * P[j]) + cq * P[q] };
  },
  build({ k, p0, p1, p2, q, ra, rb, T, M }){
    const P = [p0, p1, p2], [i, j] = [0, 1, 2].filter(x => x !== q);
    if(gcd(ra, rb) !== 1) return null;
    const [ci, cj] = ratio([Q(ra, P[i]), Q(rb, P[j])]), G = ci + cj, sV = ci * P[i] + cj * P[j], df = sV - G * P[q], rest = M - T * P[q];
    if(G > 50 || !df || rest % df) return null;
    const s = rest / df, cq = T - G * s; if(s < 1 || cq < 1) return null;
    const w = k ? '円玉' : '円切手';
    return {
      lead: k
        ? `貯金箱の中に${p0}円玉、${p1}円玉、${p2}円玉が合わせて${T}枚入っていて、金額の合計は${M}円です。また、${P[i]}円玉だけの金額と${P[j]}円玉だけの金額の比は${ra}：${rb}です。`
        : `${p0}円切手、${p1}円切手、${p2}円切手を合わせて${T}枚買い、代金の合計を${M}円にします。${P[i]}円切手だけの代金と${P[j]}円切手だけの代金の比を${ra}：${rb}にします。`,
      subs: [ { q: `${P[q]}${w}は何枚${k ? 'ありますか' : '買いますか'}。`, a: `${cq}枚`, v: cq } ],
      steps: [
        `金額の比を1枚の金額でわると枚数の比 → ${ra}÷${P[i]}：${rb}÷${P[j]}＝<b>${ci}：${cj}</b>`,
        `${P[i]}${w}${ci}枚と${P[j]}${w}${cj}枚を1組にする → 1組は${G}枚で ${P[i]}×${ci}＋${P[j]}×${cj}＝${sV}円`,
        `全部が${P[q]}${w}だとすると ${P[q]}×${T}＝${T * P[q]}円`,
        `${P[q]}${w}${G}枚を1組にかえると ${sV}−${P[q]}×${G}＝${Math.abs(df)}円${df > 0 ? 'ふえる' : 'へる'} → ${df > 0 ? `(${M}−${T * P[q]})` : `(${T * P[q]}−${M})`}÷${Math.abs(df)}＝${s}組`,
        `${P[q]}${w}は ${T}−${G}×${s}＝<b>${cq}枚</b>`,
      ],
    };
  },
};
// 「○の数は△の数の□倍より●多い」
const TB3 = [
  { nm: p => ['鉛筆', '消しゴム', 'ノート'], u: ['本', '個', '冊'], X: 0, Y: 1, q: 2, P: [[50, 60, 70, 80], [90, 100, 120], [110, 130, 150, 180]] },
  { nm: p => ['正三角形', '正方形', '正六角形'], u: ['個', '個', '個'], X: 0, Y: 2, q: 1, P: [[3], [4], [6]] },
  { nm: p => p.map(x => x + '円切手'), u: ['枚', '枚', '枚'], X: 2, Y: 1, q: 0, P: [[50, 60], [80, 90], [110, 120, 140]] },
];
TPL.tb3 = {
  sec: 't2', src: 'つるかめ算② 必修例題3・確認問題4（確認問題2も）', name: '3種類のつるかめ算（何倍より多い）', skill: ['つるかめ算'],
  book: { st: 0, p0: 60, p1: 90, p2: 110, T: 30, M: 2310, m: 2, k: 3 }, book2: { st: 1, p0: 3, p1: 4, p2: 6, T: 55, M: 214, m: 3, k: -5 },
  pick: rnd => {
    const st = ri(rnd, 0, 2), D = TB3[st], P = D.P.map(a => pick(rnd, a)), m = ri(rnd, 2, 4), k = pick(rnd, [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    const y = ri(rnd, 2, 12), x = m * y + k, cq = ri(rnd, 2, 25), c = [0, 0, 0]; c[D.X] = x; c[D.Y] = y; c[D.q] = cq;
    return { st, p0: P[0], p1: P[1], p2: P[2], T: x + y + cq, M: c[0] * P[0] + c[1] * P[1] + c[2] * P[2], m, k };
  },
  build({ st, p0, p1, p2, T, M, m, k }){
    const D = TB3[st], P = [p0, p1, p2], { X, Y, q } = D, nm = D.nm(P), u = D.u;
    const T2 = T - k, M2 = M - k * P[X], G = m + 1, sV = m * P[X] + P[Y], df = sV - G * P[q], rest = M2 - T2 * P[q];
    if(!df || rest % df) return null;
    const y = rest / df, x = m * y + k, cq = T - x - y; if(y < 1 || x < 1 || cq < 1) return null;
    const side = st === 1, val_ = side ? '辺の数' : '代金';
    const rel = `${k ? `${m}倍より${Math.abs(k)}${u[X]}${k > 0 ? '多い' : '少ない'}` : `${m}倍`}`;
    const lead = st === 0 ? `1本${p0}円の鉛筆、1個${p1}円の消しゴム、1冊${p2}円のノートを合わせて${T}個買い、代金を${M}円にします。鉛筆の本数は、消しゴムの個数の${rel}ようにします。`
      : st === 1 ? `正三角形、正方形、正六角形の形をした板が合わせて${T}個あり、辺の数は全部で${M}本です。正三角形の個数は、正六角形の個数の${rel}数です。`
      : `${nm[0]}、${nm[1]}、${nm[2]}が合わせて${T}枚あり、金額の合計は${M}円です。${nm[2]}の枚数は、${nm[1]}の枚数の${rel}です。`;
    const unitV = side ? '本' : '円';
    const steps = [];
    if(k > 0) steps.push(`「${k}${u[X]}多い」分の${nm[X]}${k}${u[X]}を先に除く → 個数 ${T}−${k}＝${T2}、${val_} ${M}−${P[X]}×${k}＝${M2}${unitV}`);
    if(k < 0) steps.push(`「${-k}${u[X]}少ない」分の${nm[X]}${-k}${u[X]}を先にたしておく → 個数 ${T}＋${-k}＝${T2}、${val_} ${M}＋${P[X]}×${-k}＝${M2}${unitV}`);
    steps.push(`${nm[Y]}1${u[Y]}と${nm[X]}${m}${u[X]}を1組にする → 1組は${G}個で、${val_}は ${P[Y]}＋${P[X]}×${m}＝${sV}${unitV}`);
    steps.push(`${T2}個がすべて${nm[q]}だとすると ${P[q]}×${T2}＝${T2 * P[q]}${unitV}`);
    steps.push(`${nm[q]}${G}個を1組にかえると ${sV}−${P[q]}×${G}＝${Math.abs(df)}${unitV}${df > 0 ? 'ふえる' : 'へる'} → ${df > 0 ? `(${M2}−${T2 * P[q]})` : `(${T2 * P[q]}−${M2})`}÷${Math.abs(df)}＝${y}組`);
    steps.push(`${nm[Y]}${y}${u[Y]}、${nm[X]} ${m}×${y}${k > 0 ? '＋' + k : k < 0 ? '−' + (-k) : ''}＝${x}${u[X]} → ${nm[q]}は ${T}−${y}−${x}＝<b>${cq}${u[q]}</b>`);
    return { lead, subs: [ { q: `${nm[q]}は何${u[q]}${st === 0 ? '買いますか' : 'ありますか'}。`, a: `${cq}${u[q]}`, v: cq } ], steps };
  },
};

/* ── つるかめ算③（個数が決まらない） ── */
// a×x＋b×y＝M（x,y≧1）の答えをすべて
function sols2(a, b, M){ const out = []; for(let x = 1; a * x < M; x++) if((M - a * x) % b === 0) out.push([x, (M - a * x) / b]); return out; }
function tc2Lines(a, b, M, nx, ny, ux, uy){
  const g = gcd(a, b), a2 = a / g, b2 = b / g, M2 = M / g, L = [];
  if(g > 1) L.push(`代金を${g}でわると ${a2}×(${nx}の${ux}数)＋${b2}×(${ny}の${uy}数)＝${M2}`);
  L.push(`${nx}${b2}${ux}分と${ny}${a2}${uy}分の代金はどちらも${a * b2}円 → ${nx}を${b2}${ux}ふやすと${ny}は${a2}${uy}へる`);
  return L;
}
TPL.tc1 = {
  sec: 't3', src: 'つるかめ算③ 必修例題1(1)・確認問題1(1)', name: '2種類の買い方をすべて', skill: ['つるかめ算', '不定方程式'],
  book: { f: 0, a: 72, b: 45, M: 1170 }, book2: { f: 1, a: 52, b: 91, M: 1222 },
  pick: rnd => { const g = ri(rnd, 2, 13), a = g * ri(rnd, 3, 11), b = g * ri(rnd, 3, 11); return { f: ri(rnd, 0, 1), a, b, M: a * ri(rnd, 2, 25) + b * ri(rnd, 2, 25) }; },
  build({ f, a, b, M }){
    if(a === b || gcd(a / gcd(a, b), b / gcd(a, b)) !== 1 || gcd(a, b) === 1) return null;
    const S = sols2(a, b, M); if(S.length < 2 || S.length > 4 || M > 3000) return null;
    const [n1, n2] = f ? ['ミカン', 'リンゴ'] : ['リンゴ', 'ミカン'];
    const L = tc2Lines(a, b, M, n1, n2, '個', '個');
    L.push(`${n1}${S[0][0]}個・${n2}${S[0][1]}個が1つ見つかる → ${n1}を${b / gcd(a, b)}個ずつふやしていくと ${S.map(s => `(${s[0]}, ${s[1]})`).join(' → ')}`);
    const ans = f ? `${S.map(s => s[0] + '個').join('、')}` : S.map(s => `(${s[0]}個, ${s[1]}個)`).join('、');
    L.push(`<b>${f ? n1 + ' ' + ans : `(${n1}, ${n2})＝${ans}`}</b>`);
    return {
      lead: f ? `1個${a}円の${n1}と1個${b}円の${n2}を、どちらも何個か買ったところ、代金の合計は${M}円になりました。`
              : `1個${a}円の${n1}と1個${b}円の${n2}を、どちらも1個以上買ったところ、代金の合計は${M}円になりました。`,
      subs: [ { q: f ? `${n1}は何個買いましたか。考えられる個数をすべて答えなさい。` : `${n1}と${n2}をそれぞれ何個買いましたか。考えられる組み合わせをすべて答えなさい。`, a: ans, v: f ? S.map(s => s[0]) : S } ],
      steps: L,
    };
  },
};
TPL.tc2 = {
  sec: 't3', src: 'つるかめ算③ 必修例題1(2)・確認問題1(2)', name: '2種類の買い方（条件にあう1つ）', skill: ['つるかめ算', '不定方程式'],
  book: { f: 0, a: 21, b: 15, M: 567 }, book2: { f: 1, a: 150, b: 250, M: 6000 },
  pick: rnd => { const f = ri(rnd, 0, 1), g = f ? 10 * ri(rnd, 1, 5) : ri(rnd, 2, 9), a = g * ri(rnd, 2, 9), b = g * ri(rnd, 2, 9); return { f, a, b, M: a * ri(rnd, 2, 40) + b * ri(rnd, 2, 40) }; },
  build({ f, a, b, M }){
    if(a === b || gcd(a, b) === 1 || M > 9000 || Math.min(a, b) < 10) return null;
    const S = sols2(a, b, M); if(S.length < 3 || S.length > 8) return null;
    const [n1, n2, u] = f ? ['ユリ', 'バラ', '本'] : ['たまねぎ', 'ピーマン', '個'];
    const L = tc2Lines(a, b, M, n1, n2, u, u);
    L.push(`当てはまる組を並べると ${S.map(s => `(${s[0]}, ${s[1]})`).join('、')}`);
    let ans, v;
    if(f){ const s = S[S.length - 1]; ans = `${s[0]}本`; v = s[0]; L.push(`${n1}がいちばん多いのは <b>${n1}${s[0]}本</b>（${n2}${s[1]}本）`); }
    else {
      const ds = S.map(s => Math.abs(s[0] - s[1])), mn = Math.min(...ds);
      if(ds.filter(d => d === mn).length !== 1) return null;
      const s = S[ds.indexOf(mn)]; ans = `${n1}${s[0]}個、${n2}${s[1]}個`; v = s;
      L.push(`個数の差がいちばん小さいのは差${mn}の <b>${n1}${s[0]}個、${n2}${s[1]}個</b>`);
    }
    return {
      lead: f ? `1本${a}円のユリと1本${b}円のバラを、どちらも1本以上買ったところ、代金の合計は${M}円になりました。`
              : `1個${a}円のたまねぎと1個${b}円のピーマンを、どちらも何個か買ったところ、代金の合計は${M}円になりました。`,
      subs: [ { q: f ? 'ユリをできるだけ多く買ったとすると、ユリは何本ですか。' : 'それぞれ何個買いましたか。個数の差がいちばん小さい場合を答えなさい。', a: ans, v } ],
      steps: L,
    };
  },
};
// 3種類・個数と代金がわかる
function sols3T(p, T, M){ const out = []; for(let x = 1; x < T; x++) for(let y = 1; x + y < T; y++){ const z = T - x - y; if(p[0] * x + p[1] * y + p[2] * z === M) out.push([x, y, z]); } return out; }
TPL.tc3 = {
  sec: 't3', src: 'つるかめ算③ 必修例題2・確認問題2', name: '3種類の買い方（個数と代金）', skill: ['つるかめ算', '不定方程式'],
  book: { f: 0, p0: 40, p1: 50, p2: 80, T: 18, M: 960 }, book2: { f: 1, p0: 100, p1: 120, p2: 140, T: 20, M: 2180 },
  pick: rnd => {
    const f = ri(rnd, 0, 1), p0 = 10 * ri(rnd, 3, 12), p1 = p0 + 10 * ri(rnd, 1, 4), p2 = p1 + 10 * ri(rnd, 1, 5), x = ri(rnd, 1, 12), y = ri(rnd, 1, 12), z = ri(rnd, 1, 8);
    return { f, p0, p1, p2, T: x + y + z, M: p0 * x + p1 * y + p2 * z };
  },
  build({ f, p0, p1, p2, T, M }){
    const p = [p0, p1, p2]; if(!(p0 < p1 && p1 < p2)) return null;
    let S = sols3T(p, T, M);
    if(f) S = S.filter(s => new Set(s).size === 3);
    if(S.length < 2 || S.length > 6) return null;
    const d1 = p1 - p0, d2 = p2 - p0, g = gcd(d1, d2), R = M - p0 * T;
    const L = [
      `${T}${f ? '枚' : '本'}すべてが${p0}円だとすると ${p0}×${T}＝${p0 * T}円 → 足りない ${M}−${p0 * T}＝${R}円を、${p1}円に1つかえると${d1}円、${p2}円に1つかえると${d2}円ふえる分でうめる`,
      `${d1}×(${p1}円の数)＋${d2}×(${p2}円の数)＝${R}${g > 1 ? ` → ${g}でわって ${d1 / g}×(${p1}円の数)＋${d2 / g}×(${p2}円の数)＝${R / g}` : ''}`,
      `どれも1つ以上なので（${p0}円は ${T}−ほか2つ）、当てはまるのは (${p0}円, ${p1}円, ${p2}円)＝${sols3T(p, T, M).map(s => `(${s.join(', ')})`).join('、')}`,
    ];
    if(f) L.push(`3つとも枚数がちがうのは ${S.map(s => `(${s.join(', ')})`).join('、')} → ${p0}円切手は <b>${S.map(s => s[0] + '枚').join('、')}</b>`);
    else L.push(`<b>${S.length}通り</b>`);
    return {
      lead: f ? `${p0}円切手、${p1}円切手、${p2}円切手を合わせて${T}枚買い、代金の合計を${M}円にします。どの切手も1枚以上買い、3種類の枚数がすべてちがうようにします。`
              : `1本の値段が${p0}円、${p1}円、${p2}円の3種類のボールペンがあります。これらを合わせて${T}本買い、代金の合計を${M}円にします。どの種類も1本以上買うものとします。`,
      subs: [ f ? { q: `${p0}円切手は何枚買いますか。考えられる枚数をすべて答えなさい。`, a: S.map(s => s[0] + '枚').join('、'), v: S.map(s => s[0]) }
                : { q: '買い方は全部で何通りありますか。', a: `${S.length}通り`, v: S.length } ],
      steps: L,
    };
  },
};
// 3種類・代金だけがわかる
function sols3M(p, M){ const out = []; for(let x = 1; p[0] * x < M; x++) for(let y = 1; p[0] * x + p[1] * y < M; y++){ const r = M - p[0] * x - p[1] * y; if(r % p[2] === 0) out.push([x, y, r / p[2]]); } return out; }
const tcSort = S => S.slice().sort((s, t) => t[0] - s[0] || t[1] - s[1]);
TPL.tc4 = {
  sec: 't3', src: 'つるかめ算③ 必修例題3・確認問題4', name: '3種類の買い方（代金だけ）', skill: ['つるかめ算', '不定方程式'],
  book: { f: 0, p0: 120, p1: 60, p2: 40, M: 400 }, book2: { f: 1, p0: 90, p1: 120, p2: 165, M: 1560 },
  pick: rnd => {
    const f = ri(rnd, 0, 1), g = f ? 15 : 10 * ri(rnd, 1, 2), p = [g * ri(rnd, 2, 13), g * ri(rnd, 2, 13), g * ri(rnd, 2, 13)];
    if(!f) p.sort((a, b) => b - a);
    return { f, p0: p[0], p1: p[1], p2: p[2], M: p[0] * ri(rnd, 1, f ? 6 : 3) + p[1] * ri(rnd, 1, f ? 6 : 3) + p[2] * ri(rnd, 1, f ? 6 : 3) };
  },
  build({ f, p0, p1, p2, M }){
    const p = [p0, p1, p2]; if(new Set(p).size < 3) return null;
    const S = tcSort(sols3M(p, M)); if(f ? (S.length < 4 || S.length > 10) : (S.length < 2 || S.length > 4)) return null;
    const g = gcd(gcd(p0, p1), gcd(p2, M)), q = p.map(x => x / g), M2 = M / g;
    const big = p.indexOf(Math.max(...p)), nm = f ? ['ミカン', 'リンゴ', 'ナシ'] : ['A', 'B', 'C'];
    const L = [ `${g > 1 ? `代金を${g}でわると ` : ''}${q.map((x, i) => `${x}×${nm[i]}`).join('＋')}＝${M2}` ];
    const byBig = {}; for(const s of S) (byBig[s[big]] = byBig[s[big]] || []).push(s);
    L.push(`いちばん高い${nm[big]}の個数で分けて調べる：` + Object.keys(byBig).map(k => `${nm[big]}${k}個のとき ${byBig[k].length}通り`).join('、'));
    L.push(f ? `全部で <b>${S.length}通り</b>` : `<b>${S.map(s => `(${s.join('個, ')}個)`).join('、')}</b>`);
    return {
      lead: f ? `1個${p0}円のミカン、1個${p1}円のリンゴ、1個${p2}円のナシを、どれも1個以上買ったところ、代金の合計は${M}円になりました。`
              : `A、B、Cの3種類の品物があり、1個の値段はAが${p0}円、Bが${p1}円、Cが${p2}円です。${M}円をちょうど全部使って、3種類とも1個以上買います。`,
      subs: [ f ? { q: 'このような買い方は何通りありますか。', a: `${S.length}通り`, v: S.length }
                : { q: 'A、B、Cをそれぞれ何個ずつ買えますか。考えられる買い方をすべて答えなさい。', a: S.map(s => `(${s.join('個, ')}個)`).join('、'), v: S } ],
      steps: L,
    };
  },
};

/* ── 消去算 ── */
// 2つの式から1つを消す（x の係数をそろえる）。返す：{ y, lines }
function elim(x1, y1, R1, x2, y2, R2, nx, ny){
  const L = lcm(x1, x2), m1 = L / x1, m2 = L / x2, Y1 = y1 * m1, Y2 = y2 * m2, S1 = R1 * m1, S2 = R2 * m2;
  if(Y1 === Y2) return null;
  const [hi, lo] = Y1 > Y2 ? [[Y1, S1], [Y2, S2]] : [[Y2, S2], [Y1, S1]];
  if((hi[1] - lo[1]) % (hi[0] - lo[0])) return null;
  const y = (hi[1] - lo[1]) / (hi[0] - lo[0]);
  const t = (x, y_, R, m) => `${m > 1 ? `を${m}倍 → ` : ' '}${nx}×${L}＋${ny}×${y_ * m}＝${R * m}`;
  return { y, lines: [ `${nx}の数をそろえる：1つ目${t(x1, y1, R1, m1)}、2つ目${t(x2, y2, R2, m2)}`,
    `大きい方からひくと ${ny}×${hi[0] - lo[0]}＝${hi[1] - lo[1]} → ${ny}1つ分は ${hi[1] - lo[1]}÷${hi[0] - lo[0]}＝${y}` ] };
}
TPL.sd1 = {
  sec: 'sk', src: '消去算 必修例題1(1)・確認問題1(1)', name: '2つの品物の消去算', skill: ['消去算'],
  book: { a1: 3, b1: 1, M1: 1800, a2: 7, b2: 5, M2: 5160 }, book2: { a1: 3, b1: 2, M1: 2100, a2: 2, b2: 1, M2: 1300 },
  pick: rnd => { const A = 10 * ri(rnd, 20, 80), B = 10 * ri(rnd, 20, 80), a1 = ri(rnd, 1, 8), b1 = ri(rnd, 1, 8), a2 = ri(rnd, 1, 8), b2 = ri(rnd, 1, 8); return { a1, b1, M1: a1 * A + b1 * B, a2, b2, M2: a2 * A + b2 * B }; },
  build({ a1, b1, M1, a2, b2, M2 }){
    if(a1 * b2 === a2 * b1 || (a1 === a2 && b1 === b2)) return null;
    const e = elim(b1, a1, M1, b2, a2, M2, '△', '○'); if(!e || e.y <= 0) return null;
    const A = e.y, B = (M1 - a1 * A) / b1; if(!Number.isInteger(B) || B <= 0 || A === B) return null;
    return {
      lead: `コーヒー豆Aを${100 * a1}gとコーヒー豆Bを${100 * b1}g買うと${M1}円、コーヒー豆Aを${100 * a2}gとコーヒー豆Bを${100 * b2}g買うと${M2}円です。`,
      subs: [ { q: 'コーヒー豆A100gの値段は何円ですか。', a: `${A}円`, v: A } ],
      steps: [
        `A100gの値段を○、B100gの値段を△とすると ○×${a1}＋△×${b1}＝${M1}、○×${a2}＋△×${b2}＝${M2}`,
        ...e.lines,
        `A100gは <b>${A}円</b>（B100gは${B}円）`,
      ],
    };
  },
};
TPL.sd2 = {
  sec: 'sk', src: '消去算 必修例題1(2)', name: '人数の差がわかる配り方', skill: ['消去算', '和差算'],
  book: { pb: 3, pg: 4, M: 1257, d: 8, mo: 0 },
  pick: rnd => { const pb = ri(rnd, 2, 8), pg = ri(rnd, 2, 8), g = ri(rnd, 40, 200), d = ri(rnd, 2, 15), mo = ri(rnd, 0, 1), b = mo ? g + d : g - d; return { pb, pg, M: pb * b + pg * g, d, mo }; },
  build({ pb, pg, M, d, mo }){
    if(pb === pg) return null;
    const M2 = mo ? M - pb * d : M + pb * d; if(M2 <= 0 || M2 % (pb + pg)) return null;
    const g = M2 / (pb + pg), b = mo ? g + d : g - d; if(b < 5) return null;
    return {
      lead: `ある小学校で、色紙を男子には1人${pb}枚ずつ、女子には1人${pg}枚ずつ配ると、全部で${M}枚必要です。また、男子の人数は女子の人数より${d}人${mo ? '多い' : '少ない'}です。`,
      subs: [ { q: '男子と女子の人数は、それぞれ何人ですか。', a: `男子${b}人、女子${g}人`, v: [b, g] } ],
      steps: [
        mo ? `男子を${d}人へらして女子と同じ人数にすると、色紙は ${pb}×${d}＝${pb * d}枚へって ${M}−${pb * d}＝${M2}枚`
           : `男子を${d}人ふやして女子と同じ人数にすると、色紙は ${pb}×${d}＝${pb * d}枚ふえて ${M}＋${pb * d}＝${M2}枚`,
        `男子1人と女子1人の組に ${pb}＋${pg}＝${pb + pg}枚 → 組の数（女子）は ${M2}÷${pb + pg}＝${g}人`,
        `男子は ${g}${mo ? '＋' : '−'}${d}＝${b}人 → <b>男子${b}人、女子${g}人</b>`,
      ],
    };
  },
};
TPL.sd3 = {
  sec: 'sk', src: '消去算 必修例題1(3)・確認問題1(2)', name: '2種類のセットで使い切る', skill: ['消去算'],
  book: { f: 0, T1: 181, T2: 190, a1: 8, b1: 5, a2: 3, b2: 7 }, book2: { f: 1, T1: 71, T2: 73, a1: 6, b1: 4, a2: 5, b2: 7 },
  pick: rnd => { const f = ri(rnd, 0, 1), x = ri(rnd, 3, 20), y = ri(rnd, 3, 20), a1 = ri(rnd, 2, 9), b1 = ri(rnd, 2, 9), a2 = ri(rnd, 2, 9), b2 = ri(rnd, 2, 9); return { f, T1: a1 * x + a2 * y, T2: b1 * x + b2 * y, a1, b1, a2, b2 }; },
  build({ f, T1, T2, a1, b1, a2, b2 }){
    if(a1 * b2 === a2 * b1) return null;
    const [n1, n2, u] = f ? ['男子', '女子', '人'] : ['リンゴ', 'ミカン', '個'], [s1, s2] = f ? ['ア', 'イ'] : ['A', 'B'];
    // f=0 は Bセット（y）、f=1 はアのグループ（x）を聞く。聞かない方を消す
    const e = f ? elim(a2, a1, T1, b2, b1, T2, `イ`, `ア`) : elim(a1, a2, T1, b1, b2, T2, `A`, `B`);
    if(!e || e.y <= 0) return null;
    const other = f ? (T1 - a1 * e.y) / a2 : (T1 - a2 * e.y) / a1; if(!Number.isInteger(other) || other <= 0) return null;
    const ans = e.y, x = f ? ans : other, y = f ? other : ans;
    return {
      lead: f ? `男子が${T1}人、女子が${T2}人います。男子${a1}人と女子${b1}人のグループアと、男子${a2}人と女子${b2}人のグループイを、それぞれ何組か作ったら、全員がちょうどどちらかのグループに入りました。`
              : `リンゴが${T1}個、ミカンが${T2}個あります。リンゴ${a1}個とミカン${b1}個を入れたAセットと、リンゴ${a2}個とミカン${b2}個を入れたBセットを、それぞれいくつか作ったら、リンゴもミカンもちょうど全部使い切りました。`,
      subs: [ { q: f ? 'グループアは何組できましたか。' : 'Bセットはいくつ作りましたか。', a: f ? `${ans}組` : `${ans}セット`, v: ans } ],
      steps: [
        `${f ? 'グループ' : 'セット'}${s1}、${s2}の数をそのまま${s1}、${s2}と書くと　${n1}：${s1}×${a1}＋${s2}×${a2}＝${T1}、${n2}：${s1}×${b1}＋${s2}×${b2}＝${T2}`,
        ...e.lines.map(s => s.replace(/1つ目/, n1 + 'の式').replace(/2つ目/, n2 + 'の式')),
        `${s1}は${x}${f ? '組' : 'セット'}、${s2}は${y}${f ? '組' : 'セット'} → <b>${ans}${f ? '組' : 'セット'}</b>`,
      ],
    };
  },
};
TPL.sd4 = {
  sec: 'sk', src: '消去算 必修例題2・確認問題3', name: '割合でふえる・へる（つるかめ）', skill: ['消去算', '割合'],
  book: { f: 0, T: 410, a: 4, b: 5, T2: 412 }, book2: { f: 1, T: 8800, a: 5, b: 20, T2: 8000 },
  pick: rnd => {
    const f = ri(rnd, 0, 1);
    if(f){ const a = pick(rnd, [2, 3, 4, 5, 10]), b = pick(rnd, [10, 20, 25, 30, 40, 50]), x = 100 * ri(rnd, 10, 80), y = 100 * ri(rnd, 10, 80); return { f, T: x + y, a, b, T2: x - x / a + y + y * b / 100 }; }
    const a = ri(rnd, 2, 10), b = ri(rnd, 2, 10), x = 25 * ri(rnd, 4, 16), y = 20 * ri(rnd, 5, 20);
    return { f, T: x + y, a, b, T2: x + x * a / 100 + y - y * b / 100 };
  },
  build({ f, T, a, b, T2 }){
    if(!Number.isInteger(T2)) return null;
    // f=0：男子 a% ふえ、女子 b% へる。f=1：兄は 1/a 使い、弟は b% ふやす
    const kx = f ? Q(a - 1, a) : Q(100 + a, 100), ky = f ? Q(100 + b, 100) : Q(100 - b, 100);
    const base = f ? mul(T, kx) : mul(T, ky), dif = sub(T2, base), per = f ? sub(ky, kx) : sub(kx, ky);
    if(val(dif) <= 0 || val(per) <= 0) return null;
    const z = div(dif, per); if(!isInt(z)) return null;      // f=0 男子（昨年）、f=1 弟（はじめ）
    const rest = T - z.n, now = mul(z, f ? ky : kx); if(rest <= 0 || !isInt(now) || !isInt(mul(rest, f ? kx : ky))) return null;
    if(f) return {
      lead: `兄と弟の貯金を合わせると${T}円になります。その後、兄は貯金の${frH(1, a)}をおろして使い、弟は貯金の${b}%にあたるお金をさらに貯金したので、2人の貯金の合計は${T2}円になりました。`,
      subs: [ { q: '弟のいまの貯金は何円ですか。', a: yen(now), v: val(now) } ],
      steps: [
        `兄の貯金は${frH(a - 1, a)}倍に、弟の貯金は${decS(ky)}倍になった`,
        `${T}円がすべて兄の貯金だとすると、いまは ${T}×${frH(a - 1, a)}＝${val(base)}円で、${T2}円より${val(dif)}円少ない`,
        `1円が弟の分にかわるごとに ${decS(ky)}−${frH(a - 1, a)}＝${qH(per)}円ずつ多くなる → 弟のはじめの貯金 ${val(dif)}÷${qH(per)}＝${z.n}円`,
        `弟のいまの貯金は ${z.n}×${decS(ky)}＝<b>${yen(now)}</b>`,
      ],
    };
    return {
      lead: `ある中学校の昨年度の入学者は、男女合わせて${T}人でした。今年度の入学者は、男子が昨年度より${a}%ふえ、女子が昨年度より${b}%へったので、男女合わせて${T2}人になりました。`,
      subs: [ { q: '今年度の男子の入学者は何人ですか。', a: `${now.n}人`, v: now.n } ],
      steps: [
        `男子は${decS(kx)}倍、女子は${decS(ky)}倍になった`,
        `${T}人がすべて女子だとすると、今年度は ${T}×${decS(ky)}＝${decS(base)}人で、${T2}人より${decS(dif)}人少ない`,
        `1人が男子にかわるごとに ${decS(kx)}−${decS(ky)}＝${decS(per)}人ずつ多くなる → 昨年度の男子 ${decS(dif)}÷${decS(per)}＝${z.n}人`,
        `今年度の男子は ${z.n}×${decS(kx)}＝<b>${now.n}人</b>`,
      ],
    };
  },
};
// 3つの式の消去算
const v3 = s => s.split(',').map(Number);
TPL.sd5 = {
  sec: 'sk', src: '消去算 必修例題3・確認問題4', name: '3種類の品物の消去算', skill: ['消去算'],
  book: { v: 0, c1: '5,7,2', c2: '3,4,2', c3: '2,3,3', M1: 1930, M2: 1280, M3: 1220 }, book2: { v: 1, c1: '3,1,2', c2: '2,3,5', c3: '5,7,12', M1: 800, M2: 1460, M3: 3500 },
  pick: rnd => {
    const v = ri(rnd, 0, 1), P = [10 * ri(rnd, 5, 30), 10 * ri(rnd, 5, 30), 10 * ri(rnd, 5, 30)], r = () => ri(rnd, 1, 6);
    let c1, c2, c3;
    if(v){ c1 = [r(), r(), r()]; c2 = [r(), r(), r()]; c3 = [c1[0] + c2[0], c1[1] + 2 * c2[1], c1[2] + 2 * c2[2]]; }
    else { c3 = [r(), r(), r()]; c2 = [r(), r(), r()]; c1 = [c2[0] + c3[0], c2[1] + c3[1], c2[2]]; }
    const M = c => c[0] * P[0] + c[1] * P[1] + c[2] * P[2];
    return { v, c1: c1.join(), c2: c2.join(), c3: c3.join(), M1: M(c1), M2: M(c2), M3: M(c3) };
  },
  build({ v, c1, c2, c3, M1, M2, M3 }){
    const a = v3(c1), b = v3(c2), c = v3(c3);
    // 3つの値段がすべて1つに決まる式だけにする（行列式が0でない）
    const det = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    if(!det) return null;
    if(v){
      if(c[0] !== a[0] + b[0] || c[1] !== a[1] + 2 * b[1] || c[2] !== a[2] + 2 * b[2]) return null;
      const K = M3 - M1 - M2, X = M2 - K; if(K <= 0 || X <= 0 || X % b[0]) return null;
      const x = X / b[0], R1 = M1 - a[0] * x; if(R1 <= 0) return null;
      const e = elim(a[1], a[2], R1, b[1], b[2], K, 'ナシ', 'メロン'); if(!e || e.y <= 0) return null;
      const z = e.y, yv = (R1 - a[2] * z) / a[1]; if(!Number.isInteger(yv) || yv <= 0) return null;
      const f = (c, M) => `カキ${c[0]}個・ナシ${c[1]}個・メロン${c[2]}個で${M}円`;
      return {
        lead: `ある店で、A君、B君、C君の3人がカキとナシとメロンを買いました。A君は${f(a, M1)}、B君は${f(b, M2)}、C君は${f(c, M3)}を払いました。`,
        subs: [ { q: 'カキ、ナシ、メロンは、それぞれ1個何円ですか。', a: `カキ${x}円、ナシ${yv}円、メロン${z}円`, v: [x, yv, z] } ],
        steps: [
          `A君とB君の分を合わせると カキ${a[0] + b[0]}個・ナシ${a[1] + b[1]}個・メロン${a[2] + b[2]}個で ${M1}＋${M2}＝${M1 + M2}円`,
          `C君の分からひくと ナシ${b[1]}個・メロン${b[2]}個で ${M3}−${M1 + M2}＝${K}円`,
          `B君の分からこれをひくと カキ${b[0]}個で ${M2}−${K}＝${X}円 → カキ1個 ${x}円`,
          `A君の分から：ナシ${a[1]}個・メロン${a[2]}個で ${M1}−${a[0] * x}＝${R1}円`,
          ...e.lines.map(s => s.replace('1つ目', '（A君）').replace('2つ目', '（ナシ' + b[1] + '個・メロン' + b[2] + '個）')),
          `ナシは (${R1}−${a[2] * z})÷${a[1]}＝${yv}円 → <b>カキ${x}円、ナシ${yv}円、メロン${z}円</b>`,
        ],
      };
    }
    if(a[0] !== b[0] + c[0] || a[1] !== b[1] + c[1] || a[2] !== b[2]) return null;
    const D = M1 - M2, FF = M3 - D; if(D <= 0 || FF <= 0 || FF % c[2]) return null;
    const F = FF / c[2];
    const f = (c, M) => `ボールペン${c[0]}本とノート${c[1]}冊とファイル${c[2]}冊で${M}円`;
    return {
      lead: `${f(a, M1)}です。${f(b, M2)}です。${f(c, M3)}です。`,
      subs: [ { q: 'ファイル1冊は何円ですか。', a: `${F}円`, v: F } ],
      steps: [
        `1つ目と2つ目はファイルの数が同じ → ひくと ボールペン${a[0] - b[0]}本とノート${a[1] - b[1]}冊で ${M1}−${M2}＝${D}円`,
        `3つ目は、これにファイル${c[2]}冊を加えたもの → ファイル${c[2]}冊は ${M3}−${D}＝${FF}円`,
        `ファイル1冊は ${FF}÷${c[2]}＝<b>${F}円</b>`,
      ],
    };
  },
};

/* ── 差集め算 ── */
// 長いすに座る（最後のいすの人数がわからない）
function se1Cands(p1, r, p2, e){
  const out = [];
  for(let k = 1; k <= p2; k++){ const num = r + p2 * (e + 1) - k; if(num > 0 && num % (p2 - p1) === 0){ const n = num / (p2 - p1); if(n > e + 1) out.push({ k, n, s: p1 * n + r }); } }
  return out;
}
const se1Ok = (c, m, s) => c === 0 ? s % m === 0 : c === 1 ? s % 2 === 1 : s % 2 === 0;
TPL.se1 = {
  sec: 'sa', src: '差集め算 必修例題1・確認問題1', name: '長いすの差集め算（最後のいす）', skill: ['差集め算'],
  book: { p1: 3, r: 19, p2: 4, e: 29, c: 0, m: 7 }, book2: { p1: 5, r: 46, p2: 7, e: 3, c: 1, m: 2 },
  pick: rnd => { const p1 = ri(rnd, 3, 7), p2 = p1 + ri(rnd, 1, 3), c = ri(rnd, 0, 2); return { p1, r: ri(rnd, 5, 60), p2, e: ri(rnd, 2, 30), c, m: c ? 2 : ri(rnd, 3, 13) }; },
  build({ p1, r, p2, e, c, m }){
    if(p2 <= p1 || (c === 0 && m < 3)) return null;
    const C = se1Cands(p1, r, p2, e); if(C.length < 2) return null;
    const ok = C.filter(x => se1Ok(c, m, x.s)); if(ok.length !== 1) return null;
    const A = ok[0], cond = c === 0 ? `${m}の倍数` : c === 1 ? '奇数' : '偶数';
    return {
      lead: `生徒を長いすに座らせます。1脚に${p1}人ずつ座らせていくと、${r}人が座れませんでした。そこで、1脚に${p2}人ずつ座らせていくと、だれも座っていない長いすが${e}脚できました。`,
      subs: [ { q: `生徒の人数が${cond}のとき、生徒は全部で何人ですか。`, a: `${A.s}人`, v: A.s } ],
      steps: [
        `${p2}人ずつのとき、最後に人が座っている長いすの人数を□人（1〜${p2}人）とする`,
        `空いた${e}脚と最後の1脚をすべて${p2}人ずつでうめるには、あと ${p2}×${e + 1}−□＝${p2 * (e + 1)}−□人いる`,
        `1脚あたり ${p2}−${p1}＝${p2 - p1}人の差が集まって、${r}＋${p2 * (e + 1)}−□＝${r + p2 * (e + 1)}−□人になる → ${r + p2 * (e + 1)}−□ が${p2 - p1}でわり切れる□を調べる`,
        C.map(x => `□＝${x.k}のとき 長いす${x.n}脚・生徒${x.s}人`).join('、'),
        `${cond}になるのは <b>${A.s}人</b>`,
      ],
    };
  },
};
// 個数を取りかえる
TPL.se2 = {
  sec: 'sa', src: '差集め算 必修例題2・確認問題2', name: '個数を取りかえたときの代金', skill: ['差集め算', '和差算'],
  book: { f: 0, pa: 30, pb: 50, pc: 60, M: 2400, M1: 2440, M2: 2550, W: 0 }, book2: { f: 1, pa: 15, pb: 29, pc: 45, M: 1400, M1: 1428, M2: 2030, W: 2000 },
  pick: rnd => {
    const f = ri(rnd, 0, 1), pa = f ? ri(rnd, 10, 30) : 10 * ri(rnd, 2, 6), pb = pa + (f ? ri(rnd, 3, 20) : 10 * ri(rnd, 1, 4)), pc = pb + (f ? ri(rnd, 3, 20) : 10 * ri(rnd, 1, 4));
    const c = ri(rnd, 2, 15), b = c + ri(rnd, 1, 10), a = b + ri(rnd, 1, 10), M = pa * a + pb * b + pc * c;
    return { f, pa, pb, pc, M, M1: pa * b + pb * a + pc * c, M2: pa * c + pb * b + pc * a, W: f ? 500 * Math.ceil((M + 1) / 500) : 0 };
  },
  build({ f, pa, pb, pc, M, M1, M2, W }){
    if(!(pa < pb && pb < pc) || M1 <= M || M2 <= M || (M1 - M) % (pb - pa) || (M2 - M) % (pc - pa)) return null;
    if(f && W <= M) return null;
    const d1 = (M1 - M) / (pb - pa), d2 = (M2 - M) / (pc - pa), Sx = M + pb * d1 + pc * d2;
    if(Sx % (pa + pb + pc)) return null;
    const a = Sx / (pa + pb + pc), b = a - d1, c = a - d2; if(b < 1 || c < 1) return null;
    const ch = x => W - x >= 0 ? `おつりは${W - x}円` : `${x - W}円足りません`;
    return {
      lead: f ? `1個の値段が${pa}円、${pb}円、${pc}円の品物A、B、Cがあります。${W}円を持って行き、A、B、Cを何個かずつ買ったところ、${ch(M)}でした。もしAとBの個数を入れかえて買うと${ch(M1)}、AとCの個数を入れかえて買うと${ch(M2)}。`
              : `1個の値段が${pa}円、${pb}円、${pc}円の品物A、B、Cを何個かずつ買って、全部で${M}円払いました。もしAとBの個数を入れかえて買うと${M1}円になり、AとCの個数を入れかえて買うと${M2}円になります。`,
      subs: [ { q: 'A、B、Cをそれぞれ何個ずつ買いましたか。', a: `A ${a}個、B ${b}個、C ${c}個`, v: [a, b, c] } ],
      steps: [
        f ? `代金は ${W}−${W - M}＝${M}円。入れかえると${M1}円、${M2}円` : `入れかえると代金は ${M1}円、${M2}円`,
        `AとBを入れかえると ${M1}−${M}＝${M1 - M}円高い。AとBの個数の差1個につき ${pb}−${pa}＝${pb - pa}円の差が集まった → AはBより ${M1 - M}÷${pb - pa}＝${d1}個多い`,
        `同じように、AはCより (${M2}−${M})÷(${pc}−${pa})＝${d2}個多い`,
        `Bを${d1}個、Cを${d2}個ふやしてAと同じ個数にすると、代金は ${M}＋${pb}×${d1}＋${pc}×${d2}＝${Sx}円`,
        `A、B、C1個ずつの組は ${pa + pb + pc}円 → A＝${Sx}÷${pa + pb + pc}＝${a}個 → <b>A ${a}個、B ${b}個、C ${c}個</b>`,
      ],
    };
  },
};
const amari = (r, u) => r >= 0 ? `${r}${u}あまります` : `${-r}${u}足りません`;
// 男女で配り方を変える（人数の差がわかる）
TPL.se3 = {
  sec: 'sa', src: '差集め算 必修例題3', name: '男女で配る差集め算', skill: ['差集め算'],
  book: { d: 4, b1: 7, g1: 10, r1: 7, b2: 9, g2: 7, r2: 12 },
  pick: rnd => {
    const d = ri(rnd, 1, 8), g = ri(rnd, 8, 22), b = g + d, b1 = ri(rnd, 3, 12), g1 = ri(rnd, 3, 12), b2 = ri(rnd, 3, 12), g2 = ri(rnd, 3, 12), r1 = ri(rnd, 1, 15);
    const N = b1 * b + g1 * g + r1; return { d, b1, g1, r1, b2, g2, r2: N - b2 * b - g2 * g };
  },
  build({ d, b1, g1, r1, b2, g2, r2 }){
    if(r1 < 0 || r2 < 0 || (b1 === b2 && g1 === g2)) return null;
    const R1 = r1 + b1 * d, R2 = r2 + b2 * d, P1 = b1 + g1, P2 = b2 + g2;
    if(P1 === P2 || (R2 - R1) % (P1 - P2)) return null;
    const g = (R2 - R1) / (P1 - P2); if(g < 3) return null;
    const b = g + d, N = b1 * b + g1 * g + r1;
    const [hi, lo] = P1 > P2 ? [[P1, R1, 1], [P2, R2, 2]] : [[P2, R2, 2], [P1, R1, 1]];
    return {
      lead: `女子が男子より${d}人少ないクラスで、ビー玉を配ります。男子に${b1}個ずつ、女子に${g1}個ずつ配ると${r1}個あまり、男子に${b2}個ずつ、女子に${g2}個ずつ配ると${r2}個あまります。`,
      subs: [ { q: 'このクラスの人数は何人ですか。', a: `${2 * g + d}人`, v: 2 * g + d }, { q: 'ビー玉は全部で何個ですか。', a: `${N}個`, v: N } ],
      steps: [
        `男子を${d}人へらして女子と同じ人数にして考える。へらした男子の分だけあまりがふえる → 1回目 ${r1}＋${b1}×${d}＝${R1}個、2回目 ${r2}＋${b2}×${d}＝${R2}個あまる`,
        `男子1人と女子1人の組に、1回目は${P1}個、2回目は${P2}個配っている`,
        `${hi[2]}回目は1組あたり ${hi[0]}−${lo[0]}＝${hi[0] - lo[0]}個多く配り、そのぶんあまりが ${lo[1]}−${hi[1]}＝${lo[1] - hi[1]}個少ない → 組の数（女子）は ${lo[1] - hi[1]}÷${hi[0] - lo[0]}＝${g}人`,
        `男子は${g}＋${d}＝${b}人 → クラスは <b>${2 * g + d}人</b>`,
        `ビー玉は ${b1}×${b}＋${g1}×${g}＋${r1}＝<b>${N}個</b>`,
      ],
    };
  },
};
// 一部の人だけ配る数を変える
TPL.se4 = {
  sec: 'sa', src: '差集め算 確認問題3', name: '一部だけ配る数を変える差集め算', skill: ['差集め算'],
  book: { a: 8, s: 4, n1: 2, q1: 10, n2: 3, q2: 8, q3: 7, r: 5 },
  pick: rnd => {
    const q3 = ri(rnd, 3, 8), a = q3 + ri(rnd, 1, 2), q2 = q3 + ri(rnd, 1, 2), q1 = q2 + ri(rnd, 1, 3), n1 = ri(rnd, 1, 5), n2 = ri(rnd, 1, 5), n = ri(rnd, n1 + n2 + 4, 40), s = ri(rnd, 1, 12);
    const P = a * n - s; return { a, s, n1, q1, n2, q2, q3, r: P - (n1 * q1 + n2 * q2 + q3 * (n - n1 - n2)) };
  },
  build({ a, s, n1, q1, n2, q2, q3, r }){
    if(!(q1 > q2 && q2 > q3 && a > q3) || r < 1 || s < 1) return null;
    const R = r + n1 * (q1 - q3) + n2 * (q2 - q3); if((R + s) % (a - q3)) return null;
    const n = (R + s) / (a - q3); if(n < n1 + n2 + 2) return null;
    return {
      lead: `鉛筆を何人かの子どもに分けます。全員に${a}本ずつ分けると${s}本足りないので、${n1}人には${q1}本ずつ、${n2}人には${q2}本ずつ、残りの子どもには${q3}本ずつ分けたところ、${r}本あまりました。`,
      subs: [ { q: '子どもは何人ですか。', a: `${n}人`, v: n } ],
      steps: [
        `2回目を「全員${q3}本ずつ」に直す：${n1}人には${q1 - q3}本ずつ、${n2}人には${q2 - q3}本ずつ多く配っていたので、全員${q3}本ずつならあまりは ${r}＋${q1 - q3}×${n1}＋${q2 - q3}×${n2}＝${R}本`,
        `全員${a}本ずつだと${s}本足りない。1人あたり ${a}−${q3}＝${a - q3}本の差が集まって ${R}＋${s}＝${R + s}本`,
        `子どもは ${R + s}÷${a - q3}＝<b>${n}人</b>`,
      ],
    };
  },
};
// 男女の配り方3通り
TPL.se5 = {
  sec: 'sa', src: '差集め算 確認問題4', name: '男女の配り方3通り（和差算）', skill: ['差集め算', '和差算'],
  book: { p: 4, q: 6, t: 1, r1: 7, r2: -9, r3: -33 },
  pick: rnd => {
    const p = ri(rnd, 2, 6), q = p + ri(rnd, 1, 3), t = ri(rnd, 1, 2), g = ri(rnd, 8, 20), b = g + ri(rnd, 1, 10), N = p * b + q * g + ri(rnd, 1, 20);
    return { p, q, t, r1: N - p * b - q * g, r2: N - q * b - p * g, r3: N - (p + t) * b - (q + t) * g };
  },
  build({ p, q, t, r1, r2, r3 }){
    if(q <= p || r1 <= r2 || r1 <= r3 || (r1 - r2) % (q - p) || (r1 - r3) % t) return null;
    const df = (r1 - r2) / (q - p), sm = (r1 - r3) / t; if((sm + df) % 2) return null;
    const b = (sm + df) / 2, g = (sm - df) / 2; if(g < 2) return null;
    const N = p * b + q * g + r1;
    return {
      lead: `あるクラスでノートを配ります。男子に1人${p}冊ずつ、女子に1人${q}冊ずつ配ると${amari(r1, '冊')}。男子に1人${q}冊ずつ、女子に1人${p}冊ずつ配ると${amari(r2, '冊')}。男子に1人${p + t}冊ずつ、女子に1人${q + t}冊ずつ配ると${amari(r3, '冊')}。`,
      subs: [ { q: 'ノートは全部で何冊ありますか。', a: `${N}冊`, v: N } ],
      steps: [
        `1回目から2回目へ、男子は1人${q - p}冊多く、女子は1人${q - p}冊少なく配った。ノートは ${sg(r1)}−${pr_(r2)}＝${r1 - r2}冊多く必要になった → (男子−女子)×${q - p}＝${r1 - r2} → 男子は女子より${df}人多い`,
        `3回目は1回目より全員に${t}冊ずつ多く配り、${r1 - r3}冊多く必要になった → 人数は ${r1 - r3}÷${t}＝${sm}人`,
        `和差算：男子 (${sm}＋${df})÷2＝${b}人、女子 ${sm}−${b}＝${g}人`,
        `ノートは ${p}×${b}＋${q}×${g}${r1 >= 0 ? '＋' + r1 : '−' + (-r1)}＝<b>${N}冊</b>`,
      ],
    };
  },
};

/* ── 平均 ── */
// まとめ買いで安くなるときの平均の値段
TPL.hi1 = {
  sec: 'hk', src: '平均に関する問題 必修例題1・確認問題1', name: '買う数で値段が変わるときの平均', skill: ['平均', '面積図'],
  book: { f: 0, c1: 200, x2: 183, x3: 160, n1: 100, n2: 500, A1: 188, A2: 170 }, book2: { f: 1, c1: 160, x2: 1, x3: 2, n1: 50, n2: 100, A1: 154, A2: 136 },
  pick: rnd => {
    const f = ri(rnd, 0, 1), n1 = pick(rnd, [10, 20, 30, 50, 100]), n2 = n1 * pick(rnd, [2, 3, 4, 5]);
    const c1 = 10 * ri(rnd, 8, 30), x2 = f ? ri(rnd, 1, 2) : c1 - ri(rnd, 5, 30), x3 = f ? ri(rnd, x2 + 1, 4) : x2 - ri(rnd, 5, 30);
    const c2 = f ? c1 * (10 - x2) / 10 : x2, c3 = f ? c1 * (10 - x3) / 10 : x3;
    const N1 = ri(rnd, n1 + 1, n2), N2 = ri(rnd, n2 + 1, n2 * 4);
    const A1 = Q(c1 * n1 + c2 * (N1 - n1), N1), A2 = Q(c1 * n1 + c2 * (n2 - n1) + c3 * (N2 - n2), N2);
    return { f, c1, x2, x3, n1, n2, A1: isInt(A1) ? A1.n : 0, A2: isInt(A2) ? A2.n : 0 };
  },
  build({ f, c1, x2, x3, n1, n2, A1, A2 }){
    const c2 = f ? c1 * (10 - x2) / 10 : x2, c3 = f ? c1 * (10 - x3) / 10 : x3;
    if(!A1 || !A2 || !Number.isInteger(c2) || !Number.isInteger(c3) || !(c1 > A1 && A1 > c2 && c2 > A2 && A2 > c3)) return null;
    const e1 = n1 * (c1 - A1); if(e1 % (A1 - c2)) return null;
    const N1 = n1 + e1 / (A1 - c2); if(N1 > n2) return null;
    const e2 = n1 * (c1 - A2) + (n2 - n1) * (c2 - A2); if(e2 % (A2 - c3)) return null;
    const N2 = n2 + e2 / (A2 - c3);
    const u = f ? '冊' : '個';
    return {
      lead: f ? `ある文房具店では、1冊${c1}円のノートをまとめて買うと、${n1 + 1}冊目からは1冊につき定価の${x2}割引き、${n2 + 1}冊目からは定価の${x3}割引きで買えます。`
              : `ある品物は、${n1}個目までは1個${c1}円、${n1 + 1}個目から${n2}個目までは1個${c2}円、${n2 + 1}個目からは1個${c3}円で売られています。`,
      subs: [ { q: `平均の値段が1${u}${A1}円になるのは、何${u}買ったときですか。`, a: `${N1}${u}`, v: N1 }, { q: `平均の値段が1${u}${A2}円になるのは、何${u}買ったときですか。`, a: `${N2}${u}`, v: N2 } ],
      steps: [
        f ? `1冊の値段は ${n1}冊目まで${c1}円、${n1 + 1}〜${n2}冊目は ${c1}×${(10 - x2) / 10}＝${c2}円、${n2 + 1}冊目から ${c1}×${(10 - x3) / 10}＝${c3}円` : `1個の値段は ${c1}円 → ${c2}円 → ${c3}円と変わる`,
        `(1) 平均${A1}円は${c2}円より高いので、${n1 + 1}〜${n2}${u}目の間。面積図で、平均より高い分 (${c1}−${A1})×${n1}＝${e1}円と、安い分 (${A1}−${c2})×□が等しい`,
        `□＝${e1}÷${A1 - c2}＝${N1 - n1}${u} → <b>${N1}${u}</b>`,
        `(2) 平均${A2}円は${c2}円より安いので、${n2 + 1}${u}目より先。高い分 (${c1}−${A2})×${n1}＋(${c2}−${A2})×${n2 - n1}＝${e2}円`,
        `安い分 (${A2}−${c3})×□＝${e2} → □＝${e2}÷${A2 - c3}＝${N2 - n2}${u} → <b>${N2}${u}</b>`,
      ],
    };
  },
};
const T10_ = x => Q(x, 10);
// 合格者の人数
TPL.hi2 = {
  sec: 'hk', src: '平均に関する問題 必修例題2', name: '合格者の平均と人数（てんびん）', skill: ['平均', '面積図'],
  book: { N: 735, a10: 85, b10: 180, c10: 167 },
  pick: rnd => {
    const p = ri(rnd, 1, 6), q = ri(rnd, p + 1, 12), k = ri(rnd, 5, 60), N = (p + q) * k, s10 = (p + q) * ri(rnd, 2, 12), e10 = s10 * p / (p + q), a10 = ri(rnd, 30, s10 - 30);
    return { N, a10, b10: s10 - e10, c10: s10 - a10 };
  },
  build({ N, a10, b10, c10 }){
    const s = a10 + c10, e = s - b10; if(a10 <= 0 || c10 <= 0 || e <= 0 || b10 <= 0 || (N * e) % s) return null;
    const P = N * e / s, [r1, r2] = ratio([e, b10]); if(P < 5 || N - P < 5 || r1 + r2 > 20) return null;
    const D = x => decS(T10_(x));
    return {
      lead: `ある中学校の入学試験で、受験者は全部で${N}人でした。合格者の平均点は、合格最低点より${D(a10)}点高く、受験者全体の平均点より${D(b10)}点高い点でした。また、不合格者の平均点は、合格最低点より${D(c10)}点低い点でした。`,
      subs: [ { q: '合格者の人数を求めなさい。', a: `${P}人`, v: P } ],
      steps: [
        `合格者の平均は不合格者の平均より ${D(a10)}＋${D(c10)}＝${D(s)}点高い`,
        `全体の平均は合格者の平均より${D(b10)}点低いので、不合格者の平均より ${D(s)}−${D(b10)}＝${D(e)}点高い`,
        `てんびん（面積図）：合格者×${D(b10)}＝不合格者×${D(e)} → 人数の比は 合格者：不合格者＝${D(e)}：${D(b10)}＝${r1}：${r2}`,
        `合格者は ${N}×${frH(r1, r1 + r2)}＝<b>${P}人</b>`,
      ],
    };
  },
};
// 合格最低点
TPL.hi3 = {
  sec: 'hk', src: '平均に関する問題 確認問題2', name: '合格者の割合から合格最低点', skill: ['平均', '面積図'],
  book: { P: 25, a: 12, c: 16, X10: 610 },
  pick: rnd => { const P = pick(rnd, [10, 20, 25, 30, 40, 50]), a = ri(rnd, 5, 20), c = ri(rnd, 5, 25), m = ri(rnd, 40, 85), fail = m - c; const X = add(fail, mul(a + c, Q(P, 100))); return { P, a, c, X10: isInt(mul(X, 10)) ? val(mul(X, 10)) : 0 }; },
  build({ P, a, c, X10 }){
    if(!X10) return null;
    const X = Q(X10, 10), h = mul(a + c, Q(P, 100)), fail = sub(X, h), m = add(fail, c);
    if(!isInt(m) || val(m) > 95) return null;
    const [r1, r2] = ratio([P, 100 - P]);
    return {
      lead: `ある中学校の入学試験で、合格者は受験者全体の${P}%でした。また、合格者の平均点は合格最低点より${a}点高く、不合格者の平均点は合格最低点より${c}点低く、受験者全体の平均点は${decS(X)}点でした。`,
      subs: [ { q: '合格最低点は何点ですか。', a: `${m.n}点`, v: m.n } ],
      steps: [
        `人数の比は 合格者：不合格者＝${P}：${100 - P}＝${r1}：${r2}`,
        `合格者の平均は不合格者の平均より ${a}＋${c}＝${a + c}点高い`,
        `てんびんで、全体の平均は不合格者の平均から ${a + c}×${frH(r1, r1 + r2)}＝${decS(h)}点のところ`,
        `不合格者の平均は ${decS(X)}−${decS(h)}＝${decS(fail)}点 → 合格最低点は ${decS(fail)}＋${c}＝<b>${m.n}点</b>`,
      ],
    };
  },
};
// 最高点・最低点を除いた平均
TPL.hi4 = {
  sec: 'hk', src: '平均に関する問題 必修例題3', name: '最高点・最低点を除いた平均', skill: ['平均'],
  book: { A: 63, B10: 620, C10: 645, D: 65 },
  pick: rnd => {
    const n = ri(rnd, 11, 41), A = ri(rnd, 45, 75), dB = Q(ri(rnd, 1, 6), 2), dC = Q(ri(rnd, 1, 6), 2), x = mul(n - 1, dB), y = mul(n - 1, dC);
    return { A, B10: val(mul(sub(A, dB), 10)), C10: val(mul(add(A, dC), 10)), D: isInt(x) && isInt(y) ? val(add(x, y)) : 0 };
  },
  build({ A, B10, C10, D }){
    const dB = sub(A, Q(B10, 10)), dC = sub(Q(C10, 10), A); if(!D || val(dB) <= 0 || val(dC) <= 0) return null;
    const [r1, r2] = ratio([dB, dC]), x = div(mul(D, r1), r1 + r2); if(!isInt(x)) return null;
    const n1 = div(x, dB); if(!isInt(n1)) return null;
    const n = n1.n + 1, mx = A + x.n, mn = mx - D; if(n < 5 || mx > 100 || mn < 0) return null;
    return {
      lead: `あるクラスで試験をしたところ、平均点は${A}点でした。このうち最高点の人を除いた平均点は${decS(Q(B10, 10))}点、最低点の人を除いた平均点は${decS(Q(C10, 10))}点でした。また、最高点と最低点の差は${D}点でした。`,
      subs: [ { q: 'このクラスの人数は何人ですか。', a: `${n}人`, v: n }, { q: '最高点は何点でしたか。', a: `${mx}点`, v: mx } ],
      steps: [
        `最高点の人がいると、ほかの人の平均${decS(Q(B10, 10))}点が${decS(dB)}点上がって${A}点になる → 最高点は${A}点より「(人数−1)×${decS(dB)}」点高い`,
        `同じように、最低点は${A}点より「(人数−1)×${decS(dC)}」点低い`,
        `2つの差の比は ${decS(dB)}：${decS(dC)}${decS(dB) === String(r1) && decS(dC) === String(r2) ? '' : `＝${r1}：${r2}`} で、合わせて${D}点 → 最高点は平均より ${D}×${frH(r1, r1 + r2)}＝${x.n}点高い`,
        `人数−1＝${x.n}÷${decS(dB)}＝${n1.n} → 人数は <b>${n}人</b>`,
        `最高点は ${A}＋${x.n}＝<b>${mx}点</b>`,
      ],
    };
  },
};
// 男女・2回のテスト
TPL.hi5 = {
  sec: 'hk', src: '平均に関する問題 確認問題3', name: '男女の平均と2回のテスト', skill: ['平均', 'つるかめ算'],
  book: { N: 256, d10: 64, X1: 715, u10: 52, v10: 20, X2: 750 },
  pick: rnd => {
    const N = 4 * ri(rnd, 10, 80), b = ri(rnd, Math.floor(N / 4), Math.floor(3 * N / 4)), g = N - b, m10 = 10 * ri(rnd, 50, 75) + ri(rnd, 0, 9), d10 = ri(rnd, 10, 99), u10 = ri(rnd, 10, 80), v10 = ri(rnd, 10, 80);
    const X1 = add(Q(m10, 10), mul(Q(d10, 10), Q(g, N))), X2 = add(X1, Q(u10 * b + v10 * g, 10 * N));
    return { N, d10, X1: isInt(mul(X1, 10)) ? val(mul(X1, 10)) : 0, u10, v10, X2: isInt(mul(X2, 10)) ? val(mul(X2, 10)) : 0 };
  },
  build({ N, d10, X1, u10, v10, X2 }){
    if(!X1 || !X2 || u10 === v10) return null;
    const inc = Q(X2 - X1, 10), allv = Q(v10, 10), bb = div(mul(N, sub(inc, allv)), Q(u10 - v10, 10));
    if(!isInt(bb) || bb.n <= 0 || bb.n >= N) return null;
    const b = bb.n, g = N - b, h = mul(Q(d10, 10), Q(g, N)), m = sub(Q(X1, 10), h), gl = add(m, Q(d10, 10));
    if(!isInt(mul(gl, 10)) || val(gl) > 100) return null;
    const D = x => decS(Q(x, 10));
    return {
      lead: `${N}人の生徒に2回のテストをしました。1回目のテストは、女子の平均点が男子の平均点より${D(d10)}点高く、全体の平均点は${D(X1)}点でした。2回目のテストは、1回目より男子の平均点が${D(u10)}点、女子の平均点が${D(v10)}点高かったので、全体の平均点は${D(X2)}点になりました。`,
      subs: [ { q: '1回目のテストの女子の平均点は何点ですか。', a: `${decS(gl)}点`, v: val(gl) } ],
      steps: [
        `2回目は全体の平均が ${D(X2)}−${D(X1)}＝${decS(inc)}点上がった → 上がった点の合計は ${N}×${decS(inc)}＝${decS(mul(N, inc))}点`,
        `全員が女子だとすると ${N}×${D(v10)}＝${decS(mul(N, allv))}点。女子1人が男子にかわるごとに ${D(u10)}−${D(v10)}＝${decS(Q(u10 - v10, 10))}点ふえる`,
        `男子は (${decS(mul(N, inc))}−${decS(mul(N, allv))})÷${decS(Q(u10 - v10, 10))}＝${b}人、女子は ${N}−${b}＝${g}人`,
        `1回目：てんびんで、全体の平均は男子の平均から ${D(d10)}×${frH(Q(g, N).n, Q(g, N).d)}＝${decS(h)}点のところ`,
        `男子の平均 ${D(X1)}−${decS(h)}＝${decS(m)}点 → 女子の平均は ${decS(m)}＋${D(d10)}＝<b>${decS(gl)}点</b>`,
      ],
    };
  },
};
// 多角形の角の大きさの平均
const POLY = [['正三角形', 3, 60], ['正方形', 4, 90], ['正五角形', 5, 108], ['正六角形', 6, 120]];
TPL.hi6 = {
  sec: 'hk', src: '平均に関する問題 確認問題4', name: '多角形の角の大きさの平均', skill: ['平均', 'てんびん'],
  book: { x: 0, y: 1, z: 2, m: 2, A: 88, E: 270 },
  pick: rnd => {
    const [x, y, z] = shuffle(rnd, [0, 1, 2, 3]).slice(0, 3), m = ri(rnd, 2, 3), cy = ri(rnd, 3, 15), cz = ri(rnd, 3, 30);
    const E = POLY[x][1] * m * cy + POLY[y][1] * cy + POLY[z][1] * cz, S = 180 * ((POLY[x][1] - 2) * m * cy + (POLY[y][1] - 2) * cy + (POLY[z][1] - 2) * cz), A = Q(S, E);
    return { x, y, z, m, A: isInt(A) ? A.n : 0, E };
  },
  build({ x, y, z, m, A, E }){
    if(!A || new Set([x, y, z]).size < 3) return null;
    const X = POLY[x], Y = POLY[y], Z = POLY[z], sa = m * X[1] + Y[1], ss = m * X[1] * X[2] + Y[1] * Y[2], av = Q(ss, sa);
    if(val(av) === Z[2] || !((val(av) - A) * (Z[2] - A) < 0)) return null;
    const dd = sub(A, av), d1 = Q(Math.abs(dd.n), dd.d), d2 = Math.abs(Z[2] - A), [r1, r2] = ratio([d2, d1]);
    const zA = div(mul(E, r2), r1 + r2); if(!isInt(zA) || zA.n % Z[1]) return null;
    const cz = zA.n / Z[1], sA = E - zA.n; if(sA % sa) return null;
    const cy = sA / sa; if(cy < 1 || cz < 1) return null;
    return {
      lead: `${X[0]}、${Y[0]}、${Z[0]}の紙が何枚かあります。${X[0]}の紙の枚数は${Y[0]}の紙の枚数の${m}倍で、これらの紙のすべての角の大きさの平均は${A}度、辺の数は全部で${E}本です。`,
      subs: [ { q: `${Z[0]}の紙は何枚ありますか。`, a: `${cz}枚`, v: cz } ],
      steps: [
        `角の数は辺の数と同じで、全部で${E}個。1つの角は ${X[0]}${X[2]}度、${Y[0]}${Y[2]}度、${Z[0]}${Z[2]}度`,
        `${X[0]}${m}枚と${Y[0]}1枚を1組にすると、角は${sa}個で合計 ${X[2]}×${m * X[1]}＋${Y[2]}×${Y[1]}＝${ss}度 → 1つの角の平均は ${qH(av)}度`,
        `てんびん：${qH(av)}度の角と${Z[2]}度の角を混ぜて平均${A}度 → うでの長さは 組の側${qH(d1)}度、${Z[0]}の側${d2}度 → 角の数の比はその逆で 組：${Z[0]}＝${r1}：${r2}`,
        `${Z[0]}の角は ${E}×${frH(r2, r1 + r2)}＝${zA.n}個 → ${zA.n}÷${Z[1]}＝<b>${cz}枚</b>`,
      ],
    };
  },
};

/* ── 集合 ── */
TPL.sx1 = {
  sec: 'sy', src: '集合に関する問題 必修例題1・確認問題1', name: '2つの集まり（両方とどちらでもない）', skill: ['集合', '比'],
  book: { f: 0, N: 49, A: 26, B: 32, r1: 5, r2: 2, pt: 70 }, book2: { f: 1, N: 340, A: 158, B: 216, r1: 3, r2: 1, pt: 0 },
  pick: rnd => {
    const f = ri(rnd, 0, 1), r2 = f ? 1 : ri(rnd, 1, 4), r1 = r2 + ri(rnd, 1, 4), k = ri(rnd, 2, 20), both = r1 * k, none = r2 * k, oa = ri(rnd, 3, 80), ob = ri(rnd, 3, 80);
    return { f, N: both + none + oa + ob, A: both + oa, B: both + ob, r1, r2, pt: f ? 0 : 10 * ri(rnd, 6, 8) };
  },
  build({ f, N, A, B, r1, r2, pt }){
    if(r1 <= r2 || gcd(r1, r2) !== 1 || (f && r2 !== 1)) return null;
    const d = A + B - N; if(d <= 0 || d % (r1 - r2)) return null;
    const k = d / (r1 - r2), both = r1 * k, none = r2 * k, only = N - both - none; if(A - both < 1 || B - both < 1) return null;
    return {
      lead: f ? `6年生${N}人にクイズAとBの2問を出しました。Aができた人は${A}人、Bができた人は${B}人で、両方ともできた人は、両方ともできなかった人の${r1}倍いました。`
              : `${N}人の生徒が算数と国語のテストを受けました。合格点はどちらも${pt}点で、2科目とも合格した人と2科目とも不合格だった人の人数の比は${r1}：${r2}でした。また、算数に合格した人は${A}人、国語に合格した人は${B}人でした。`,
      subs: [ f ? { q: '両方ともできた人は何人ですか。', a: `${both}人`, v: both } : { q: '1科目だけ合格した人は何人ですか。', a: `${only}人`, v: only } ],
      steps: [
        `${A}＋${B}＝${A + B}人は、両方の人を2回数えている。全体${N}人は「どちらでもない人」もふくむ → 両方−どちらでもない＝${A + B}−${N}＝${d}人`,
        `両方：どちらでもない＝${r1}：${r2} → 比の差${r1 - r2}が${d}人 → 1あたり${k}人`,
        `両方 ${both}人、どちらでもない ${none}人`,
        f ? `両方ともできた人は <b>${both}人</b>` : `1科目だけは ${N}−${both}−${none}＝<b>${only}人</b>`,
      ],
    };
  },
};
// 3つの集まり（ベン図）
TPL.sx2 = {
  sec: 'sy', src: '集合に関する問題 必修例題2・確認問題2', name: '3つの集まり（ベン図）', skill: ['集合'],
  book: { f: 0, N: 40, n1: 28, n2: 24, n3: 11, e1: 4, e2: 7, t: 2, z: 1 }, book2: { f: 1, N: 100, n1: 54, n2: 48, n3: 50, e1: 25, e2: 33, t: 22, z: 16 },
  pick: rnd => {
    const f = ri(rnd, 0, 1), o = [ri(rnd, 1, 15), ri(rnd, 1, 15), ri(rnd, 1, 15)], x12 = ri(rnd, 1, 15), x13 = ri(rnd, 1, 15), x23 = ri(rnd, 1, 15), t = ri(rnd, 1, 12), z = ri(rnd, 1, 12);
    const N = o[0] + o[1] + o[2] + x12 + x13 + x23 + t + z, n1 = o[0] + x12 + x13 + t, n2 = o[1] + x12 + x23 + t, n3 = o[2] + x13 + x23 + t;
    return f ? { f, N, n1, n2, n3, e1: z + o[1], e2: z + o[0], t, z } : { f, N, n1, n2, n3, e1: z + o[2], e2: z + o[1], t, z };
  },
  build({ f, N, n1, n2, n3, e1, e2, t, z }){
    const U = N - z;
    let I12, I13, I23;
    if(f){ I13 = n1 + n3 - (N - e1); I23 = n2 + n3 - (N - e2); I12 = n1 + n2 + n3 - I13 - I23 + t - U; }
    else { I12 = n1 + n2 - (N - e1); I13 = n1 + n3 - (N - e2); I23 = n1 + n2 + n3 - I12 - I13 + t - U; }
    const x12 = I12 - t, x13 = I13 - t, x23 = I23 - t, o1 = n1 - x12 - x13 - t, o2 = n2 - x12 - x23 - t, o3 = n3 - x13 - x23 - t;
    if([x12, x13, x23, o1, o2, o3].some(v => v < 1)) return null;
    if(f) return {
      lead: `6年生${N}人に、カレー、ハンバーグ、からあげが好きかきらいかを聞きました（全員が3つとも、好きかきらいかのどちらかを答えます）。カレーが好きな人は${n1}人、ハンバーグが好きな人は${n2}人、からあげが好きな人は${n3}人でした。また、カレーとからあげの両方がきらいな人は${e1}人、ハンバーグとからあげの両方がきらいな人は${e2}人、3つとも好きな人は${t}人、3つともきらいな人は${z}人でした。`,
      subs: [ { q: 'カレーとハンバーグの両方が好きな人は何人ですか。', a: `${I12}人`, v: I12 }, { q: 'カレーとからあげは好きだが、ハンバーグはきらいな人は何人ですか。', a: `${x13}人`, v: x13 } ],
      steps: [
        `カレーかからあげの少なくとも一方が好きな人は ${N}−${e1}＝${N - e1}人 → 両方好きは ${n1}＋${n3}−${N - e1}＝${I13}人`,
        `ハンバーグかからあげの少なくとも一方が好きな人は ${N}−${e2}＝${N - e2}人 → 両方好きは ${n2}＋${n3}−${N - e2}＝${I23}人`,
        `少なくとも1つ好きな人は ${N}−${z}＝${U}人。${U}＝${n1}＋${n2}＋${n3}−(カレーとハンバーグ)−${I13}−${I23}＋${t}`,
        `カレーとハンバーグの両方が好きな人 ＝ ${n1 + n2 + n3}−${I13}−${I23}＋${t}−${U}＝<b>${I12}人</b>`,
        `カレーとからあげが好きな${I13}人から、3つとも好きな${t}人を除く → <b>${x13}人</b>`,
      ],
    };
    return {
      lead: `${N}人の生徒が、3つのクイズ1番、2番、3番を解きました。1番ができた人は${n1}人、2番ができた人は${n2}人、3番ができた人は${n3}人でした。また、1番と2番の両方ともできなかった人は${e1}人、1番と3番の両方ともできなかった人は${e2}人、3問全部できた人は${t}人、全部できなかった人は${z}人でした。`,
      subs: [ { q: '1番と2番の両方ともできた人は何人ですか。', a: `${I12}人`, v: I12 }, { q: '2番と3番の両方ともできた人は何人ですか。', a: `${I23}人`, v: I23 } ],
      steps: [
        `1番か2番の少なくとも一方ができた人は ${N}−${e1}＝${N - e1}人 → 両方できたのは ${n1}＋${n2}−${N - e1}＝<b>${I12}人</b>`,
        `1番か3番の少なくとも一方ができた人は ${N}−${e2}＝${N - e2}人 → 1番と3番の両方は ${n1}＋${n3}−${N - e2}＝${I13}人`,
        `少なくとも1問できた人は ${N}−${z}＝${U}人。${U}＝${n1}＋${n2}＋${n3}−${I12}−${I13}−(2番と3番)＋${t}`,
        `2番と3番の両方 ＝ ${n1 + n2 + n3}−${I12}−${I13}＋${t}−${U}＝<b>${I23}人</b>`,
      ],
    };
  },
};
// 係の人数（だけの人がわかる）
TPL.sx3 = {
  sec: 'sy', src: '集合に関する問題 必修例題3', name: '3つの係（ちょうど2つ・最も少ない人数）', skill: ['集合'],
  book: { n1: 18, n2: 15, n3: 13, o1: 9, o2: 8, o3: 5, C: 32 },
  pick: rnd => {
    const o = [ri(rnd, 2, 12), ri(rnd, 2, 12), ri(rnd, 2, 12)], x = ri(rnd, 0, 6), y = ri(rnd, 0, 6), z = ri(rnd, 0, 6), w = ri(rnd, 0, 5);
    return { n1: o[0] + x + z + w, n2: o[1] + x + y + w, n3: o[2] + y + z + w, o1: o[0], o2: o[1], o3: o[2], C: o[0] + o[1] + o[2] + x + y + z + w };
  },
  build({ n1, n2, n3, o1, o2, o3, C }){
    const s1 = n1 - o1, s2 = n2 - o2, s3 = n3 - o3, Sg = s1 + s2 + s3, So = o1 + o2 + o3, T = C - So, mx = Math.max(s1, s2, s3);
    if(Sg % 2 || [s1, s2, s3].some(v => v < 2)) return null;
    const w = Sg - 2 * T, z = T - s2; if(w < 1 || T < mx || T - s1 < 0 || T - s3 < 0 || z < 1) return null;
    const c2 = Sg / 2 + So, cmin = mx + So; if(cmin === C || c2 === C) return null;
    return {
      lead: `ある学校では、クラス全員が図書係、美化係、保健係のどれかに入ります。ただし、2つ以上の係に入ってもかまいません。各クラスから図書係を${n1}人、美化係を${n2}人、保健係を${n3}人選び、そのうち図書係だけの人が${o1}人、美化係だけの人が${o2}人、保健係だけの人が${o3}人になるようにします。`,
      subs: [
        { q: `クラスの人数が${C}人のとき、図書係と保健係のちょうど2つに入っている人は何人ですか。`, a: `${z}人`, v: z },
        { q: '3つの係すべてに入っている人がいないとき、クラスの人数は何人ですか。', a: `${c2}人`, v: c2 },
        { q: 'クラスの人数として考えられる、いちばん少ない人数は何人ですか。', a: `${cmin}人`, v: cmin },
      ],
      steps: [
        `2つ以上の係に入っている人を係ごとに数えると、図書${n1}−${o1}＝${s1}人、美化${n2}−${o2}＝${s2}人、保健${n3}−${o3}＝${s3}人、合計${Sg}人（ちょうど2つの人は2回、3つの人は3回数えている）`,
        `(1) 2つ以上の人は ${C}−${So}＝${T}人。${T}人を2回ずつ数えると${2 * T}人で、${Sg}との差 ${Sg - 2 * T}人が3つ全部の人`,
        `図書と保健のちょうど2つ ＝ ${T}−(美化の2つ以上 ${s2}人)＝<b>${z}人</b>`,
        `(2) 3つの人がいなければ、2つ以上の人は ${Sg}÷2＝${Sg / 2}人 → クラスは ${Sg / 2}＋${So}＝<b>${c2}人</b>`,
        `(3) 2つ以上の人は、どの係の「2つ以上の人」（いちばん多いのは${mx}人）より少なくできない → いちばん少なくて${mx}人（3つの人 ${Sg - 2 * mx}人） → <b>${cmin}人</b>`,
      ],
    };
  },
};
// いちばん少ない・いちばん多い
TPL.sx4 = {
  sec: 'sy', src: '集合に関する問題 確認問題3', name: '重なりのいちばん少ない・多い場合', skill: ['集合'],
  book: { N: 80, n1: 64, n2: 49, n3: 24 },
  pick: rnd => { const N = 10 * ri(rnd, 3, 12); return { N, n1: ri(rnd, N / 2, N - 2), n2: ri(rnd, Math.ceil(N / 3), N - 2), n3: ri(rnd, 3, N - 2) }; },
  build({ N, n1, n2, n3 }){
    if(![n1, n2, n3].every(Number.isInteger)) return null;
    const a1 = n1 + n2 - N, a2 = N - Math.max(n2, n3); if(a1 < 1 || a2 < 1 || n2 === n3) return null;
    const [hi, hn] = n2 > n3 ? [n2, '2番'] : [n3, '3番'];
    return {
      lead: `${N}人の生徒が3題の算数の問題を解きました。1番ができた生徒は${n1}人、2番ができた生徒は${n2}人、3番ができた生徒は${n3}人でした。`,
      subs: [ { q: '1番も2番もできた生徒は、いちばん少ない場合で何人ですか。', a: `${a1}人`, v: a1 }, { q: '2番も3番もできなかった生徒は、いちばん多い場合で何人ですか。', a: `${a2}人`, v: a2 } ],
      steps: [
        `(1) 1番か2番ができた人は多くても${N}人。重なりがいちばん少ないのは、どちらかができた人が${N}人のとき → ${n1}＋${n2}−${N}＝<b>${a1}人</b>`,
        `(2) 2番も3番もできなかった人を多くするには、2番か3番ができた人を少なくする → ${n2 > n3 ? '3番ができた人が全員2番もできた' : '2番ができた人が全員3番もできた'}とき、どちらかができた人は${hi}人（${hn}の人数）`,
        `${N}−${hi}＝<b>${a2}人</b>`,
      ],
    };
  },
};

/* ══ 場合の数 ══
   答えは「かけ算の積の法則・組み合わせ・表（書きこみ）・場合分け」の式で出す。
   std_check.js は、全部を書き出して数えるやり方で確かめる。 */
const fact = n => n <= 1 ? 1 : n * fact(n - 1);
function nCr(n, k){ if(k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for(let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }
// 5×4×3×2×1＝120
function factT(n){ if(n <= 1) return '1'; const a = []; for(let i = n; i >= 1; i--) a.push(i); return `${a.join('×')}＝${fact(n)}`; }
// (10×9×8×7)÷(4×3×2×1)＝210（小さい方を選ぶ形で）
function cT(n, k){
  k = Math.min(k, n - k); if(k <= 0) return '1'; if(k === 1) return String(n);
  const t = [], b = []; for(let i = 0; i < k; i++){ t.push(n - i); b.push(k - i); }
  return `(${t.join('×')})÷(${b.join('×')})＝${nCr(n, k)}`;
}
const tsu = x => `${x}通り`;
const LET = 'ABCDEFGH';
// 小さい表（head：見出しの行、rows：[見出し, 数…]）
function tblH(head, rows){
  const tr = r => '<tr>' + r.map((c, i) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>';
  return `<table class="tb">${head ? tr(head) : ''}${rows.map(tr).join('')}</table>`;
}

/* ── 順列① ── */
TPL.ja1 = {
  sec: 'j1', src: '順列① 必修例題1', name: '長いすに座る（となり・1人おき）', skill: ['順列'],
  book: { n: 5, e: 0, k: 3 },
  pick: rnd => { const n = ri(rnd, 5, 8); return { n, e: ri(rnd, 0, 2), k: ri(rnd, 3, Math.floor((n + 1) / 2)) }; },
  build({ n, e, k }){
    if((e === 0 && n % 2 === 0) || k < 3 || 2 * k - 1 > n) return null;
    const L = LET.slice(0, n).split(''), all = fact(n);
    const a2 = e === 2 ? 2 * fact(n - 2) : fact(n - 1), a3 = 2 * fact(n - 1), s = n - 2 * k + 2, a4 = s * fact(k) * fact(n - k);
    const q2 = e === 0 ? 'Aが真ん中になる' : e === 1 ? 'Aが左はしになる' : 'AとBが両はしになる';
    const pat = '●○'.repeat(k - 1) + '●' + '○'.repeat(n - 2 * k + 1);
    return {
      lead: `${n}人がけの長いすに、${L.join('、')}の${n}人が1列に並んで座ります。`,
      subs: [
        { q: `${n}人の座り方は全部で何通りありますか。`, a: tsu(all), v: all },
        { q: `${q2}座り方は何通りありますか。`, a: tsu(a2), v: a2 },
        { q: 'AとBがとなりどうしになる座り方は何通りありますか。', a: tsu(a3), v: a3 },
        { q: `${L.slice(0, k).join('、')}の${k}人が1人おきに並ぶ座り方は何通りありますか。`, a: tsu(a4), v: a4 },
      ],
      steps: [
        `(1) 左の席から順に${n}通り、${n - 1}通り、…と決まる → ${factT(n)}通り`,
        e === 2 ? `(2) AとBの並び方が2通り、残り${n - 2}人の並び方が${fact(n - 2)}通り → 2×${fact(n - 2)}＝<b>${a2}通り</b>`
                : `(2) Aの席は決まっているので、残り${n - 1}人の並び方 → ${factT(n - 1)}通り`,
        `(3) AとBをまとめて1人とみると、${n - 1}人の並び方で${fact(n - 1)}通り。AとBの入れかわりが2通り → ${fact(n - 1)}×2＝<b>${a3}通り</b>`,
        `(4) ${pat} のように●に${k}人が入る。●の場所の選び方は${s}通り${s > 1 ? '（左にずらせる）' : ''}。●に${k}人で${fact(k)}通り、○に${n - k}人で${fact(n - k)}通り → ${s}×${fact(k)}×${fact(n - k)}＝<b>${a4}通り</b>`,
      ],
    };
  },
};
TPL.ja2 = {
  sec: 'j1', src: '順列① 確認問題1', name: '横1列（間に1人・順番・はし）', skill: ['順列'],
  book: { n: 6, x: 0, y: 1, z: 2 },
  pick: rnd => { const n = ri(rnd, 5, 8), [x, y, z] = shuffle(rnd, [...Array(n).keys()]).slice(0, 3); return { n, x, y, z }; },
  build({ n, x, y, z }){
    if(new Set([x, y, z]).size < 3 || Math.max(x, y, z) >= n) return null;
    const L = LET.slice(0, n).split(''), X = L[x], Y = L[y], Z = L[z];
    const a1 = 2 * fact(n - 2), a2 = fact(n) / 6, a3 = (n - 4) * 2 * fact(n - 3);
    return {
      lead: `${L.join('、')}の${n}人が横1列に並びます。`,
      subs: [
        { q: `${X}と${Y}の間に、${Z}だけがいる並び方は何通りありますか。`, a: tsu(a1), v: a1 },
        { q: `${X}が${Y}よりも左、${Y}が${Z}よりも左になる並び方は何通りありますか。`, a: tsu(a2), v: a2 },
        { q: `${X}と${Y}がどちらもはしにいなくて、${X}と${Y}がともに${Z}のとなりになる並び方は何通りありますか。`, a: tsu(a3), v: a3 },
      ],
      steps: [
        `(1) ${X}${Z}${Y} か ${Y}${Z}${X} のかたまりを1人とみると、${n - 2}人の並び方で${fact(n - 2)}通り → ${fact(n - 2)}×2＝<b>${a1}通り</b>`,
        `(2) 全部の並び方は ${factT(n)}通り。${X}、${Y}、${Z}の3人の順番は3×2×1＝6通りあり、どれも同じ数ずつある`,
        `そのうち ${X}→${Y}→${Z} の順は1つだけ → ${fact(n)}÷6＝<b>${a2}通り</b>`,
        `(3) ${X}${Z}${Y} か ${Y}${Z}${X} のかたまり（2通り）。はしに${X}・${Y}が来ないので、${n === 5 ? 'かたまりは2〜4番目の1通り' : `かたまりの左はしは2番目〜${n - 3}番目の${n - 4}通り`}`,
        `残り${n - 3}人の並び方は${fact(n - 3)}通り → ${n - 4}×2×${fact(n - 3)}＝<b>${a3}通り</b>`,
      ],
    };
  },
};

/* ── 順列②（同じものをふくむ並べ方） ── */
const COLS = [['黒', '白', '赤', '黄'], ['赤', '青', '白', '黄']];
const ballN = (c, i) => c ? `${COLS[1][i]}玉` : `${COLS[0][i]}いおはじき`;
TPL.jb1 = {
  sec: 'j2', src: '順列② 必修例題1・確認問題1(1)(2)', name: '同じ色をふくむ並べ方（2色・3色）', skill: ['組み合わせ'],
  book: { c: 0, a: 6, b: 4, p: 6, q: 4, r: 3 }, book2: { c: 1, a: 5, b: 2, p: 5, q: 3, r: 2 },
  pick: rnd => ({ c: ri(rnd, 0, 1), a: ri(rnd, 3, 8), b: ri(rnd, 2, 6), p: ri(rnd, 2, 7), q: ri(rnd, 2, 5), r: ri(rnd, 2, 4) }),
  build({ c, a, b, p, q, r }){
    const a1 = nCr(a + b, b), n = p + q + r, x = nCr(n, r), y = nCr(p + q, q), a2 = x * y;
    if(a1 < 10 || a2 > 200000 || q < r || p < q) return null;
    const N = i => ballN(c, i);
    const sm = b <= a ? [1, b] : [0, a];
    return {
      lead: `同じ色のものは区別しないで、横1列に並べます。`,
      subs: [
        { q: `${N(0)}${a}個と${N(1)}${b}個を並べる方法は何通りありますか。`, a: tsu(a1), v: a1 },
        { q: `${N(0)}${p}個と${N(1)}${q}個と${N(2)}${r}個を並べる方法は何通りありますか。`, a: tsu(a2), v: a2 },
      ],
      steps: [
        `(1) ${a + b}か所のうち、${N(sm[0])}を置く${sm[1]}か所を選べばよい → ${cT(a + b, sm[1])}通り`,
        `(2) まず${N(2)}を置く場所：${n}か所から${r}か所を選ぶ → ${cT(n, r)}通り`,
        `次に${N(1)}を置く場所：残り${p + q}か所から${q}か所を選ぶ → ${cT(p + q, q)}通り（あとの${p}か所は${N(0)}）`,
        `${x}×${y}＝<b>${a2}通り</b>`,
      ],
    };
  },
};
TPL.jb3 = {
  sec: 'j2', src: '順列② 確認問題1(3)(4)', name: '4色の並べ方・円形の並べ方', skill: ['組み合わせ'],
  book: { a: 4, b: 3, c: 2, d: 2, m: 3, n: 2 },
  pick: rnd => ({ a: ri(rnd, 2, 5), b: ri(rnd, 2, 4), c: ri(rnd, 1, 3), d: ri(rnd, 1, 3), m: ri(rnd, 2, 5), n: ri(rnd, 2, 4) }),
  build({ a, b, c, d, m, n }){
    const T = a + b + c + d, x = nCr(T, d), y = nCr(T - d, c), z = nCr(a + b, b), a1 = x * y * z, a2 = nCr(m + n, n);
    if(a1 > 300000 || a1 < 1000 || a < b || b < c || c < d || m < n) return null;
    const N = i => ballN(1, i);
    return {
      lead: `同じ色の玉は区別しないものとします。`,
      subs: [
        { q: `${N(0)}${a}個と${N(1)}${b}個と${N(2)}${c}個と${N(3)}${d}個を、横1列に並べる方法は何通りありますか。`, a: tsu(a1), v: a1 },
        { q: `${N(0)}1個と${N(1)}${m}個と${N(2)}${n}個を、円形に並べる方法は何通りありますか。ただし、回して同じになる並べ方は1通りと数えます。`, a: tsu(a2), v: a2 },
      ],
      steps: [
        `(1) ${T}か所から${N(3)}の${d}か所 → ${cT(T, d)}通り。残り${T - d}か所から${N(2)}の${c}か所 → ${cT(T - d, c)}通り`,
        `残り${a + b}か所から${N(1)}の${b}か所 → ${cT(a + b, b)}通り → ${x}×${y}×${z}＝<b>${a1}通り</b>`,
        `(2) ${N(0)}は1個だけなので、回して${N(0)}をいちばん上にそろえられる`,
        `残りの${m + n}か所のうち、${N(2)}を置く${n}か所を選べばよい → ${cT(m + n, n)}＝<b>${a2}通り</b>`,
      ],
    };
  },
};
// 書きこみの表：w[i][j]＝i（上へ）とj（右へ）の点までの道順の数。ok(i,j) の点だけ通れる
function walkTbl(I, J, ok){
  const w = []; for(let i = 0; i <= I; i++){ w.push([]); for(let j = 0; j <= J; j++){ w[i].push(!ok(i, j) ? 0 : i === 0 && j === 0 ? 1 : (i ? w[i - 1][j] : 0) + (j ? w[i][j - 1] : 0)); } }
  return w;
}
TPL.jb4 = {
  sec: 'j2', src: '順列② 必修例題2・確認問題3', name: '一方が他方をこえない順番（書きこみ）', skill: ['書きこみ'],
  book: { f: 0, L: 2, Z: 4 }, book2: { f: 1, L: 5, Z: 5 },
  pick: rnd => { const f = ri(rnd, 0, 1), L = ri(rnd, 2, 5); return { f, L, Z: ri(rnd, L, 7) }; },
  build({ f, L, Z }){
    if(L > Z || L + Z > 11 || L < 2) return null;
    const w = walkTbl(L, Z, (i, j) => i <= j), ans = w[L][Z], all = nCr(L + Z, L);
    if(ans < 4) return null;
    const [u, d] = f ? ['1000円札の人', '500円玉の人'] : ['ライオン', 'シマウマ'];
    const head = [f ? '1000円＼500円' : 'ライオン＼シマウマ', ...[...Array(Z + 1).keys()]];
    const rows = []; for(let i = L; i >= 0; i--) rows.push([i, ...w[i].map((x, j) => i <= j ? x : '')]);
    const steps = [
      `${d}を右へ1つ、${u}を上へ1つ進むごばん目の道順と考える。「${f ? '1000円札の人の数が500円玉の人の数をこえない' : 'ライオンの数がシマウマの数をこえない'}」＝ ${f ? '上の数≦右の数' : 'ライオン≦シマウマ'} の点だけを通る道順`,
      `それぞれの点に、そこまでの道順の数を書きこむ（左の数＋下の数）${tblH(head, rows)}`,
    ];
    if(f) return {
      lead: `入場券は1枚500円です。${L + Z}人の客が窓口に1列に並び、${Z}人は500円玉を1枚ずつ、${L}人は1000円札を1枚ずつ持っています。窓口にははじめおつりがありません。同じお金を持った人どうしは区別しないものとします。`,
      subs: [ { q: '1人ずつ順番に、全員がおつりをもらって入場券を買えるような並び方は何通りありますか。', a: tsu(ans), v: ans } ],
      steps: [`1000円札の人が買えるのは、それまでに500円玉の人が1000円札の人より多く来ているとき`].concat(steps, [`右上の点の数 → <b>${ans}通り</b>`]),
    };
    return {
      lead: `ライオンが${L}頭、シマウマが${Z}頭います。この${L + Z}頭を1頭ずつ1つのオリに入れていきます。ライオンどうし、シマウマどうしは区別しません。`,
      subs: [
        { q: '入れる順番は何通りありますか。', a: tsu(all), v: all },
        { q: '(1)のうち、オリの中のライオンの数が、いつもシマウマの数より多くならないような順番は何通りありますか。', a: tsu(ans), v: ans },
      ],
      steps: [`(1) ${L + Z}回のうち、ライオンを入れる${L}回を選ぶ → ${cT(L + Z, L)}＝<b>${all}通り</b>`, '(2) ' + steps[0], steps[1], `右上の点の数 → <b>${ans}通り</b>`],
    };
  },
};
TPL.jb5 = {
  sec: 'j2', src: '順列② 確認問題2', name: '白石と黒石（となり・区切り）', skill: ['組み合わせ', '書きこみ'],
  book: { W: 2, B: 5 },
  pick: rnd => ({ W: ri(rnd, 2, 3), B: ri(rnd, 4, 8) }),
  build({ W, B }){
    if(B <= W + 1) return null;
    const a1 = B + 1, a2 = nCr(B + W, W), w = walkTbl(W, B, (i, j) => (i === 0 && j === 0) || j > i), a3 = w[W][B];
    const head = ['白＼黒', ...[...Array(B + 1).keys()]], rows = [];
    for(let i = W; i >= 0; i--) rows.push([i, ...w[i].map((x, j) => (j > i || (i === 0 && j === 0)) ? x : '')]);
    return {
      lead: `白石が${W}個と黒石が${B}個あります。この${W + B}個の石を横1列に並べます。`,
      subs: [
        { q: `白石${W}個がすべてとなりあっている並べ方は何通りありますか。`, a: tsu(a1), v: a1 },
        { q: '並べ方は全部で何通りありますか。', a: tsu(a2), v: a2 },
        { q: '石と石の間のどこで区切っても、区切った左側では、いつも黒石が白石より多くなる並べ方は何通りありますか。', a: tsu(a3), v: a3 },
      ],
      steps: [
        `(1) 白石${W}個をまとめて1個とみると、黒石${B}個とのならべ方は、かたまりの場所を選ぶ${B + 1}通り → <b>${a1}通り</b>`,
        `(2) ${W + B}か所から白石の${W}か所を選ぶ → ${cT(W + B, W)}＝<b>${a2}通り</b>`,
        `(3) 黒石を右へ、白石を上へ進む道順と考える。左から見ていって、いつも 黒の数＞白の数 になる点だけを通る`,
        `通れる点に道順の数を書きこむ${tblH(head, rows)}`,
        `右上の点の数 → <b>${a3}通り</b>`,
      ],
    };
  },
};
// となりあわない並べ方（表で数える）
function jb6Tbl(f, m, n){
  // f=0：x＝右はしが1、y＝右はしが2〜（それぞれの合計）。f=1：z＝右はしが0、w＝右はしが1つの0でない数
  const R = [];
  if(!f){ let x = 1, y = m; R.push([x, y]); for(let k = 2; k <= n; k++){ [x, y] = [x + y, m * x]; R.push([x, y]); } }
  else { let z = 0, w = 1; R.push([z, w]); for(let k = 2; k <= n; k++){ [z, w] = [m * w, z + (m - 1) * w]; R.push([z, w]); } }
  return R;
}
TPL.jb6 = {
  sec: 'j2', src: '順列② 必修例題3・確認問題4', name: 'となりあわないカードの並べ方（表）', skill: ['表で数える'],
  book: { f: 0, m: 2, n1: 3, n2: 6 }, book2: { f: 1, m: 2, n1: 5, n2: 8 },
  pick: rnd => { const n1 = ri(rnd, 3, 5); return { f: ri(rnd, 0, 1), m: ri(rnd, 2, 3), n1, n2: ri(rnd, n1 + 2, 8) }; },
  build({ f, m, n1, n2 }){
    const R = jb6Tbl(f, m, n2), A = k => f ? R[k - 1][0] : R[k - 1][0] + R[k - 1][1];
    const a1 = A(n1), a2 = A(n2); if(a2 > 6000 || n2 - n1 < 2) return null;
    const ks = [...Array(n2).keys()].map(k => k + 1);
    if(!f){
      const ds = [...Array(m).keys()].map(k => k + 2), dT = ds.join('、');
      return {
        lead: `${[1, ...ds].join('、')}の数字が書かれたカードがたくさんあります。何枚かを選んで、左から1列に並べます。ただし、1のカードは何枚続けて並べてもよいですが、${dT}のカードはどれも、${dT}のカードのとなりに並べることはできません（たとえば ${ds[0]}${ds[m - 1]} や ${ds[0]}${ds[0]} と続けて並べることはできません）。`,
        subs: [ { q: `カードを${n1}枚並べるとき、並べ方は何通りありますか。`, a: tsu(a1), v: a1 }, { q: `カードを${n2}枚並べるとき、並べ方は何通りありますか。`, a: tsu(a2), v: a2 } ],
        steps: [
          `右はしのカードで分ける。右はしが1になるのは、1つ前までの並べ方のどれにでも1をつけたもの`,
          `右はしが${dT}になるのは、1つ前の右はしが1の並べ方に${dT}の${m}種類をつけたもの`,
          `枚数ごとに表にする${tblH(['枚数', ...ks], [['右はしが1', ...R.map(r => r[0])], [`右はしが${dT}`, ...R.map(r => r[1])], ['合計', ...R.map(r => r[0] + r[1])]])}`,
          `(1) <b>${a1}通り</b>　(2) <b>${a2}通り</b>`,
        ],
      };
    }
    const ds = [...Array(m + 1).keys()];
    return {
      lead: `${ds.join('、')}の数字が書かれたカードがたくさんあります。何枚かを選んで、同じ数字のカードがとなりあわないように1列に並べ、整数を作ります。ただし、左はしの数字は0でなく、右はしの数字は0とします。`,
      subs: [ { q: `${n1}けたの整数は何通りできますか。`, a: tsu(a1), v: a1 }, { q: `${n2}けたの整数は何通りできますか。`, a: tsu(a2), v: a2 } ],
      steps: [
        `右はしの数字で分ける。右はしが0になるのは、1つ前の右はしが0でない数に0をつけたもの`,
        `右はしが1になるのは、1つ前の右はしが1でないものに1をつけたもの（${ds.slice(1).join('、')}はどれも同じ数）`,
        `けたの数ごとに表にする（1けた目は${ds.slice(1).join('か')}）${tblH(['けた', ...ks], [['右はしが0', ...R.map(r => r[0])], ['右はしが1', ...R.map(r => r[1])]])}`,
        `右はしが0の数を読む → (1) <b>${a1}通り</b>　(2) <b>${a2}通り</b>`,
      ],
    };
  },
};

/* ── カードの並べ方（3けたの整数） ── */
const cardsOf = s => s.split(',').map(Number);
function cntOf(cards){ const c = {}; for(const x of cards) c[x] = (c[x] || 0) + 1; return c; }
function minus(c, ...xs){ const d = Object.assign({}, c); for(const x of xs){ if(!d[x]) return null; d[x]--; if(!d[x]) delete d[x]; } return d; }
const vals = c => Object.keys(c).map(Number).sort((a, b) => a - b);
// 残りのカードから「十の位・一の位」の並べ方：(ちがう数)×(ちがう数) − (1枚しかない数)
const pairN = c => { const v = vals(c); return v.length * v.length - v.filter(x => c[x] === 1).length; };
// 百の位ごとの個数 [[百の位, 個数]]
const byH = c => vals(c).filter(h => h).map(h => [h, pairN(minus(c, h))]);
// 3枚の組（同じ数もある）と、それで作れる3けたの数の個数
function trios(c){
  const v = vals(c), out = [];
  for(let i = 0; i < v.length; i++) for(let j = i; j < v.length; j++) for(let k = j; k < v.length; k++){
    const t = [v[i], v[j], v[k]]; if(!minus(c, ...t)) continue;
    const ct = cntOf(t), perm = c => 2 / Object.values(c).reduce((m, x) => m * fact(x), 1);
    const P = 6 / Object.values(ct).reduce((m, x) => m * fact(x), 1), z = ct[0] ? perm(minus(ct, 0)) : 0;   // z：百の位が0のもの
    out.push({ t, n: P - z });
  }
  return out;
}
// 組 t で作れる、一の位が偶数の3けたの数の個数
function evenOf(t){
  let s = 0;
  for(const u of vals(cntOf(t)).filter(x => x % 2 === 0)){
    const r = minus(cntOf(t), u), [x, y] = vals(r).length === 1 ? [vals(r)[0], vals(r)[0]] : vals(r);
    s += x === y ? (x ? 1 : 0) : 2 - (x === 0 || y === 0 ? 1 : 0);
  }
  return s;
}
const triH = t => `(${t.join(',')})`;
// 下2けたが4の倍数（00 は除く）。[[下2けた, 百の位の数]]
const by4 = c => { const out = []; for(const t of vals(c)) for(const u of vals(minus(c, t) || {})){ if((10 * t + u) % 4) continue; const r = minus(c, t, u); const h = r ? vals(r).filter(x => x).length : 0; if(h) out.push([`${t}${u}`, h]); } return out; };
// 小さい方から k 番目（百の位ごと → 十の位ごとに数える）
function kth(c, k){
  const lines = []; let r = k, pre = 0;
  for(const [h, n] of byH(c)){
    if(r > n){ r -= n; pre += n; lines.push(`百の位${h}：${n}個`); continue; }
    const c1 = minus(c, h), tl = [];
    for(const t of vals(c1)){
      const us = vals(minus(c1, t)); if(r > us.length){ r -= us.length; tl.push(`${h}${t}□：${us.length}個`); continue; }
      return { x: 100 * h + 10 * t + us[r - 1], lines, h, pre, tl };
    }
  }
  return null;
}
function kthSteps(c, k, no){
  const K = kth(c, k);
  return `${no} ${K.lines.length ? `${K.lines.join('、')} → ここまで${K.pre}個。` : ''}${k}番目は百の位が${K.h}の中の${k - K.pre}番目。${K.tl.length ? K.tl.join('、') + ' のつぎ' : 'その中で小さい順に'} → <b>${K.x}</b>`;
}
TPL.cr2 = {
  sec: 'cd', src: 'カードの並べ方 必修例題1', name: '5枚のカード（和・偶数・6と4の倍数）', skill: ['積の法則', '倍数'],
  book: { cards: '0,1,2,3,4' },
  pick: rnd => ({ cards: '0,' + shuffle(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort((a, b) => a - b).join(',') }),
  build({ cards }){
    const cs = cardsOf(cards), c = cntOf(cs), nz = cs.filter(x => x), S = nz.reduce((s, x) => s + x, 0);
    const a1 = 4 * 4 * 3, a2 = S * (12 * 100 + 9 * 10 + 9);
    const ev = nz.filter(x => x % 2 === 0), a3 = 12 + 9 * ev.length;
    const tr = trios(c).filter(o => o.t.reduce((s, x) => s + x, 0) % 3 === 0).map(o => [o.t, evenOf(o.t)]).filter(o => o[1]);
    const a4 = tr.reduce((s, o) => s + o[1], 0), f4 = by4(c), a5 = f4.reduce((s, o) => s + o[1], 0);
    if(!a4 || a5 < 4 || !ev.length || tr.length > 6) return null;
    return {
      lead: `${cs.map(x => `<span class="mr">${x}</span>`).join(' ')} の5枚のカードから3枚を並べて、3けたの整数を作ります。`,
      subs: [
        { q: '整数は全部で何通り作れますか。', a: tsu(a1), v: a1 },
        { q: '(1)で作った整数を全部たすと、いくつになりますか。', a: String(a2), v: a2 },
        { q: '偶数は何通り作れますか。', a: tsu(a3), v: a3 },
        { q: '6の倍数は何通り作れますか。', a: tsu(a4), v: a4 },
        { q: '4の倍数は何通り作れますか。', a: tsu(a5), v: a5 },
      ],
      steps: [
        `(1) 百の位は0以外の4通り、十の位は残り4通り、一の位は残り3通り → 4×4×3＝<b>48通り</b>`,
        `(2) 百の位には${nz.join('、')}が4×3＝12回ずつ。十の位・一の位には、0以外の数が3×3＝9回ずつ（0は12回）`,
        `(${nz.join('＋')})×(100×12＋10×9＋1×9)＝${S}×1299＝<b>${a2}</b>`,
        `(3) 一の位が0：4×3＝12通り。一の位が${ev.join('か')}：百の位3通り×十の位3通り＝9通りずつ → 12＋9×${ev.length}＝<b>${a3}通り</b>`,
        `(4) 6の倍数＝各位の和が3の倍数で、偶数。${tr.map(o => `${triH(o[0])}→${o[1]}通り`).join('、')} → <b>${a4}通り</b>`,
        `(5) 4の倍数＝下2けたが4の倍数。${f4.map(o => `□${o[0]}→${o[1]}通り`).join('、')} → <b>${a5}通り</b>`,
      ],
    };
  },
};
TPL.cr1 = {
  sec: 'cd', src: 'カードの並べ方 確認問題1', name: '6枚のカード（何番目・3と4と6の倍数）', skill: ['積の法則', '倍数'],
  book: { cards: '0,1,2,3,5,6', k: 30 },
  pick: rnd => ({ cards: '0,' + shuffle(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5).sort((a, b) => a - b).join(','), k: ri(rnd, 12, 70) }),
  build({ cards, k }){
    const cs = cardsOf(cards), c = cntOf(cs);
    const a1 = 5 * 5 * 4, K = kth(c, k); if(!K) return null;
    const t3 = trios(c).filter(o => o.t.reduce((s, x) => s + x, 0) % 3 === 0), a3 = t3.reduce((s, o) => s + o.n, 0);
    const f4 = by4(c), a4 = f4.reduce((s, o) => s + o[1], 0);
    const t6 = t3.map(o => [o.t, evenOf(o.t)]).filter(o => o[1]), a6 = t6.reduce((s, o) => s + o[1], 0);
    if(!a6 || t3.length > 7 || f4.length > 9 || K.lines.length > 3 || K.tl.length > 4) return null;
    return {
      lead: `${cs.map(x => `<span class="mr">${x}</span>`).join(' ')} の6枚のカードから3枚を並べて、3けたの整数を作ります。`,
      subs: [
        { q: '整数は全部で何通り作れますか。', a: tsu(a1), v: a1 },
        { q: `小さい方から${k}番目の整数はいくつですか。`, a: String(K.x), v: K.x },
        { q: '3の倍数は何通り作れますか。', a: tsu(a3), v: a3 },
        { q: '4の倍数は何通り作れますか。', a: tsu(a4), v: a4 },
        { q: '6の倍数は何通り作れますか。', a: tsu(a6), v: a6 },
      ],
      steps: [
        `(1) 百の位は0以外の5通り、十の位は残り5通り、一の位は残り4通り → 5×5×4＝<b>100通り</b>`,
        kthSteps(c, k, '(2)'),
        `(3) 各位の和が3の倍数になる組：${t3.map(o => `${triH(o.t)}→${o.n}`).join('、')} → <b>${a3}通り</b>（0をふくむ組は4通り、ふくまない組は6通り）`,
        `(4) 下2けたが4の倍数：${f4.map(o => `□${o[0]}→${o[1]}`).join('、')} → <b>${a4}通り</b>`,
        `(5) (3)の組のうち一の位が偶数のもの：${t6.map(o => `${triH(o[0])}→${o[1]}`).join('、')} → <b>${a6}通り</b>`,
      ],
    };
  },
};
// 同じ数字のカードをふくむ6枚
TPL.cr3 = {
  sec: 'cd', src: 'カードの並べ方 必修例題2・確認問題2・3', name: '同じ数字のカードをふくむ3けたの整数', skill: ['場合分け', '倍数'],
  book: { f: 0, cards: '0,1,2,3,3,4', k: 30 }, book2: { f: 1, cards: '0,1,1,1,2,3', k: 0 },
  pick: rnd => {
    const f = ri(rnd, 0, 2), z = ri(rnd, 1, 2), rest = [];
    while(rest.length < 6 - z){ const d = ri(rnd, 1, 7); if(rest.filter(x => x === d).length < 3) rest.push(d); }
    return { f, cards: [...Array(z).fill(0), ...rest.sort((a, b) => a - b)].join(','), k: f === 1 ? 0 : ri(rnd, 8, 50) };
  },
  build({ f, cards, k }){
    const cs = cardsOf(cards), c = cntOf(cs);
    if(Object.values(c).every(x => x === 1) || vals(c).length < 4) return null;
    const bh = byH(c), a1 = bh.reduce((s, o) => s + o[1], 0);
    const t3 = trios(c).filter(o => o.t.reduce((s, x) => s + x, 0) % 3 === 0 && o.n), a3 = t3.reduce((s, o) => s + o.n, 0);
    const evs = vals(c).filter(u => u % 2 === 0).map(u => { const r = minus(c, u); return [u, vals(r).filter(h => h).reduce((s, h) => s + vals(minus(r, h)).length, 0)]; }).filter(o => o[1]);
    const a2 = evs.reduce((s, o) => s + o[1], 0);
    const K = f !== 1 ? kth(c, k) : null;
    if(f !== 1 && (!K || k > a1 - 3 || K.lines.length > 3 || K.tl.length > 4)) return null;
    if(!a3 || t3.length > 8 || (f && !a2)) return null;
    const subs = [{ q: '整数は全部で何通り作れますか。', a: tsu(a1), v: a1 }], steps = [`(1) 百の位ごとに、十の位と一の位の並べ方を数える。残りのカードの「ちがう数×ちがう数」から、1枚しかない数を2回使うものを引く：${bh.map(o => { const r = minus(c, o[0]), D = vals(r).length, D1 = vals(r).filter(x => r[x] === 1).length; return `${o[0]}□□→${D}×${D}−${D1}＝${o[1]}`; }).join('、')} → <b>${a1}通り</b>`];
    const s3 = no => `${no} 各位の和が3の倍数になる3枚の組：${t3.map(o => `${triH(o.t)}→${o.n}`).join('、')} → <b>${a3}通り</b>`;
    const s2 = no => `${no} 一の位の数ごとに数える：${evs.map(o => `□□${o[0]}→${o[1]}`).join('、')} → <b>${a2}通り</b>`;
    if(f === 0){ subs.push({ q: '3の倍数は何通り作れますか。', a: tsu(a3), v: a3 }, { q: `小さい方から${k}番目の整数はいくつですか。`, a: String(K.x), v: K.x }); steps.push(s3('(2)'), kthSteps(c, k, '(3)')); }
    if(f === 1){ subs.push({ q: '偶数は何通り作れますか。', a: tsu(a2), v: a2 }, { q: '3の倍数は何通り作れますか。', a: tsu(a3), v: a3 }); steps.push(s2('(2)'), s3('(3)')); }
    if(f === 2){ subs.push({ q: '偶数は何通り作れますか。', a: tsu(a2), v: a2 }, { q: `小さい方から${k}番目の整数はいくつですか。`, a: String(K.x), v: K.x }); steps.push(s2('(2)'), kthSteps(c, k, '(3)')); }
    return {
      lead: `${cs.map(x => `<span class="mr">${x}</span>`).join(' ')} の6枚のカードから3枚を並べて、3けたの整数を作ります。`,
      subs, steps,
    };
  },
};

/* ── 組み合わせ① ── */
const LET12 = 'ABCDEFGHIJKL';
const names = n => n <= 4 ? LET12.slice(0, n).split('').join('、') : `A、B、C、…、${LET12[n - 1]}`;
TPL.ka1 = {
  sec: 'k1', src: '組み合わせ① 必修例題1', name: '2つの部屋に泊まる（同じ部屋・別々）', skill: ['組み合わせ'],
  book: { a: 4, b: 5 },
  pick: rnd => { const a = ri(rnd, 3, 5); return { a, b: ri(rnd, a + 1, 7) }; },
  build({ a, b }){
    const N = a + b; if(a < 3 || b <= a || N > 12) return null;
    const a1 = nCr(N, a), x = nCr(N - 3, a - 3), y = nCr(N - 3, b - 3), a2 = x + y, z = nCr(N - 2, a - 1), a3 = 2 * z;
    const ks = []; for(let k = N - 2 - b; k <= a; k++) ks.push(k);
    const a4 = ks.reduce((s, k) => s + nCr(N - 2, k), 0);
    return {
      lead: `${names(N)}の${N}人が旅館に泊まります。部屋は、${a}人まで入れる部屋が1つと、${b}人まで入れる部屋が1つです。`,
      subs: [
        { q: `${N}人の泊まり方は何通りありますか。`, a: tsu(a1), v: a1 },
        { q: `A、B、Cの3人が同じ部屋に泊まるとすると、${N}人の泊まり方は何通りありますか。`, a: tsu(a2), v: a2 },
        { q: `AとBが別々の部屋に泊まるとすると、${N}人の泊まり方は何通りありますか。`, a: tsu(a3), v: a3 },
        { q: `AとBが急用で帰りました。残りの${N - 2}人がこの2部屋に泊まるとき、泊まり方は何通りありますか。`, a: tsu(a4), v: a4 },
      ],
      steps: [
        `(1) ${N}人で2部屋がちょうどいっぱい。${a}人部屋に入る${a}人を選べば決まる → ${cT(N, a)}＝<b>${a1}通り</b>`,
        `(2) 3人が${a}人部屋：残り${N - 3}人から${a - 3}人 → ${x}通り。3人が${b}人部屋：残り${N - 3}人から${b - 3}人 → ${y}通り → ${x}＋${y}＝<b>${a2}通り</b>`,
        `(3) Aが${a}人部屋でBが${b}人部屋：${a}人部屋にあと${a - 1}人を${N - 2}人から選ぶ → ${z}通り。AとBが逆のときも同じ数 → ${z}×2＝<b>${a3}通り</b>`,
        `(4) ${b}人部屋に入りきらないので、${a}人部屋には${ks[0]}〜${a}人が入る`,
        `${ks.map(k => `${k}人：${nCr(N - 2, k)}`).join('、')} → <b>${a4}通り</b>`,
      ],
    };
  },
};
TPL.ka2 = {
  sec: 'k1', src: '組み合わせ① 確認問題1', name: '2つの部屋に大人が必ず入る', skill: ['組み合わせ', '引く'],
  book: { n: 3, m: 3 },
  pick: rnd => { const n = ri(rnd, 3, 5); return { n, m: ri(rnd, 2, n) }; },
  build({ n, m }){
    const N = 2 * n, K = N - m; if(m < 2 || m > n) return null;
    const a1 = nCr(N - 2, n - 1), all = nCr(N, n), bad = nCr(K, n), a2 = all - 2 * bad;
    const ad = LET12.slice(0, m).split('').join('、');
    return {
      lead: `${names(N)}の${N}人が、アとイの2つの部屋に${n}人ずつ分かれて泊まります。${ad}の${m}人は大人で、ほかは子どもです。どちらの部屋にも必ず大人が泊まるようにします。`,
      subs: [
        { q: 'Aがアの部屋に、Bがイの部屋に泊まるとき、残りの人の泊まり方は何通りありますか。', a: tsu(a1), v: a1 },
        { q: '(1)の場合もふくめて、泊まり方は全部で何通りありますか。', a: tsu(a2), v: a2 },
      ],
      steps: [
        `(1) どちらの部屋にも大人がいる。残り${N - 2}人から、アの部屋のあと${n - 1}人を選ぶ → ${cT(N - 2, n - 1)}＝<b>${a1}通り</b>`,
        `(2) 大人のことを考えないと、アの${n}人を選ぶ ${cT(N, n)}通り`,
        bad ? `そのうち、アが子どもだけになるのは子ども${K}人から${n}人を選ぶ${bad}通り。イが子どもだけも${bad}通り` : `子どもは${K}人なので、子どもだけの部屋はできない`,
        `${all}${bad ? `−${bad}×2` : ''}＝<b>${a2}通り</b>`,
      ],
    };
  },
};
TPL.ka3 = {
  sec: 'k1', src: '組み合わせ① 必修例題2', name: 'グループ分け（区別あり・なし）', skill: ['組み合わせ'],
  book: { n: 4, N: 7, p: 3, q: 1 },
  pick: rnd => { const p = ri(rnd, 2, 4), q = ri(rnd, 1, 3); return { n: pick(rnd, [4, 6]), N: 2 * p + q, p, q }; },
  build({ n, N, p, q }){
    if(N !== 2 * p + q || p === q || N > 10) return null;
    const a1 = nCr(n, n / 2), a2 = 2 ** n - 2, a3 = a2 / 2, x = nCr(N, q), y = nCr(N - q, p), a4 = x * y / 2;
    return {
      lead: '生徒をいくつかのグループに分けます。',
      subs: [
        { q: `${n}人の生徒を${n / 2}人ずつ、A、Bの2つのグループに分ける方法は何通りありますか。`, a: tsu(a1), v: a1 },
        { q: `${n}人の生徒をA、Bの2つのグループに分ける方法は何通りありますか。ただし、どちらのグループにも1人以上入ります。`, a: tsu(a2), v: a2 },
        { q: `${n}人の生徒を2つのグループに分ける方法は何通りありますか。ただし、どちらのグループにも1人以上入ります。`, a: tsu(a3), v: a3 },
        { q: `${N}人の生徒を${p}人、${p}人、${q}人の3つのグループに分ける方法は何通りありますか。`, a: tsu(a4), v: a4 },
      ],
      steps: [
        `(1) Aに入る${n / 2}人を選ぶ → ${cT(n, n / 2)}＝<b>${a1}通り</b>`,
        `(2) 1人ずつAかBの2通り → ${Array(n).fill(2).join('×')}＝${2 ** n}通り。全員A・全員Bの2通りを引く → <b>${a2}通り</b>`,
        `(3) AとBの区別がないと、(2)では同じ分け方を2回ずつ数えている → ${a2}÷2＝<b>${a3}通り</b>`,
        `(4) ${q}人のグループ：${cT(N, q)}通り。残り${N - q}人を${p}人ずつ：${cT(N - q, p)}通り`,
        `${p}人のグループ2つには区別がないので2でわる → ${x}×${y}÷2＝<b>${a4}通り</b>`,
      ],
    };
  },
};
// 3つの組に分ける人数の分け方（x≦y≦z）
function parts3(n){ const out = []; for(let x = 1; 3 * x <= n; x++) for(let y = x; x + 2 * y <= n; y++) out.push([x, y, n - x - y]); return out; }
TPL.ka4 = {
  sec: 'k1', src: '組み合わせ① 確認問題2', name: 'グループ分け（3つのグループ）', skill: ['組み合わせ', '場合分け'],
  book: { n: 6, s: 2 },
  pick: rnd => ({ n: ri(rnd, 4, 7), s: ri(rnd, 2, 3) }),
  build({ n, s }){
    const a1 = (2 ** n - 2) / 2;
    const P = parts3(n).map(([x, y, z]) => { const w = nCr(n, x) * nCr(n - x, y), lab = new Set([[x, y, z], [x, z, y], [y, x, z], [y, z, x], [z, x, y], [z, y, x]].map(t => t.join())).size; return { t: [x, y, z], w, lab }; });
    const a2 = P.reduce((m, o) => m + o.w * o.lab, 0), N = 3 * s, a3 = nCr(N, s) * nCr(2 * s, s) / 6;
    if(P.length > 4) return null;
    return {
      lead: '生徒をいくつかのグループに分けます。ただし、どのグループにも1人以上入ります。',
      subs: [
        { q: `${n}人の生徒を2つのグループに分ける方法は何通りありますか。`, a: tsu(a1), v: a1 },
        { q: `${n}人の生徒をA、B、Cの3つのグループに分ける方法は何通りありますか。`, a: tsu(a2), v: a2 },
        { q: `${N}人の生徒を${s}人ずつ3つのグループに分ける方法は何通りありますか。`, a: tsu(a3), v: a3 },
      ],
      steps: [
        `(1) 1人ずつ2つのどちらかで ${2 ** n}通り、全員が同じグループの2通りを引き、グループの区別がないので2でわる → (${2 ** n}−2)÷2＝<b>${a1}通り</b>`,
        `(2) 人数の分け方：${P.map(o => `(${o.t.join(',')})`).join('、')}`,
        `それぞれ、人の選び方×A・B・Cへのわりあて方：${P.map(o => `(${o.t.join(',')})→${o.w}×${o.lab}`).join('、')} → <b>${a2}通り</b>`,
        `(3) A、B、Cの区別をつけると、Aの${s}人 ${nCr(N, s)}通り×Bの${s}人 ${nCr(2 * s, s)}通り＝${nCr(N, s) * nCr(2 * s, s)}通り。区別をなくすと3×2×1＝6回ずつ同じ → ÷6＝<b>${a3}通り</b>`,
      ],
    };
  },
};
TPL.ka5 = {
  sec: 'k1', src: '組み合わせ① 確認問題3', name: 'ボートに乗る（先生が必ず乗る）', skill: ['組み合わせ', '引く'],
  book: { T: 4, S: 4 },
  pick: rnd => ({ T: ri(rnd, 3, 5), S: ri(rnd, 3, 6) }),
  build({ T, S }){
    const N = T + S, c = N / 2; if(N % 2 || T - 1 > c || N > 10) return null;
    const a1 = 2 ** T - 2, b1 = nCr(S, c), a2 = nCr(N, c) - 2 * b1;
    const ks = []; for(let k = N - c - 1; k <= c; k++) if(k >= 1) ks.push(k);
    const row = k => ({ k, all: nCr(N, k), s1: nCr(S, k), s3: nCr(S, N - k) });
    const R = ks.map(row), a3 = R.reduce((m, o) => m + o.all - o.s1 - o.s3, 0);
    return {
      lead: `先生${T}人と生徒${S}人の合計${N}人がボートに乗ります。1号ボートと2号ボートは${c}人まで、3号ボートは${c + 1}人まで乗れます。ただし、生徒だけでボートに乗ることはできません。先生も生徒も1人ずつ区別します。`,
      subs: [
        { q: `1号ボートと2号ボートだけを使うとき、先生${T}人の分かれ方は何通りありますか。ただし、どちらのボートにも先生が1人以上乗ります。`, a: tsu(a1), v: a1 },
        { q: `${N}人全員が1号ボートと2号ボートに分かれて乗るとき、分かれ方は何通りありますか。`, a: tsu(a2), v: a2 },
        { q: `${N}人全員が1号ボートと3号ボートに分かれて乗るとき、分かれ方は何通りありますか。`, a: tsu(a3), v: a3 },
      ],
      steps: [
        `(1) 先生1人ずつ1号か2号の2通り → ${2 ** T}通り。全員が同じボートの2通りを引く → <b>${a1}通り</b>`,
        b1 ? `(2) ${c}人ずつに分かれる。1号の${c}人を選ぶ ${cT(N, c)}通りから、生徒だけのボートができる ${b1}×2通りを引く → <b>${a2}通り</b>` : `(2) ${c}人ずつに分かれる。生徒は${S}人なので生徒だけのボートはできない → 1号の${c}人を選ぶ ${cT(N, c)}＝<b>${a2}通り</b>`,
        `(3) 1号に乗る人数は${ks[0]}〜${c}人。それぞれ、選び方から「1号が生徒だけ」「3号が生徒だけ」を引く`,
        `${R.map(o => `${o.k}人：${o.all}${o.s1 ? `−${o.s1}` : ''}${o.s3 ? `−${o.s3}` : ''}＝${o.all - o.s1 - o.s3}`).join('、')} → <b>${a3}通り</b>`,
      ],
    };
  },
};

/* ── 組み合わせ② ── */
TPL.kb1 = {
  sec: 'k2', src: '組み合わせ② 必修例題1・確認問題1', name: '硬貨を必ず1枚は使って払う金額', skill: ['組み合わせ'],
  book: { A: 2, B: 3, C: 3 }, book2: { A: 3, B: 2, C: 4 },
  pick: rnd => ({ A: ri(rnd, 1, 4), B: ri(rnd, 2, 5), C: ri(rnd, 1, 4) }),
  build({ A, B, C }){
    const hb = 2 * A + B - 2, a = hb * C;
    if(a < 6) return null;
    return {
      lead: `100円玉が${A}枚、50円玉が${B}枚、10円玉が${C}枚あります。`,
      subs: [ { q: 'これらの硬貨を使っておつりがないように払える金額は、全部で何通りありますか。ただし、どの硬貨も1枚は使います。', a: tsu(a), v: a } ],
      steps: [
        `10円玉は1〜${C}枚の${C}通り（${C}枚で${10 * C}円なので、50円玉の代わりにはならない）`,
        `100円玉1枚は50円玉2枚と同じ。100円玉と50円玉で、50円玉何枚分になるかを考える`,
        `いちばん少ないのは 2＋1＝3枚分、いちばん多いのは ${2 * A}＋${B}＝${2 * A + B}枚分で、その間は全部作れる → ${2 * A + B}−3＋1＝${hb}通り`,
        `${hb}×${C}＝<b>${a}通り</b>`,
      ],
    };
  },
};
TPL.kb2 = {
  sec: 'k2', src: '組み合わせ② 必修例題2・確認問題2', name: '硬貨で払える金額（使わない硬貨があってよい）', skill: ['組み合わせ'],
  book: { o: 1, x: 2, y: 2, z: 2, w: 0 }, book2: { o: 0, x: 3, y: 2, z: 3, w: 2 },
  pick: rnd => ({ o: ri(rnd, 0, 1), x: ri(rnd, 1, 4), y: ri(rnd, 0, 3), z: ri(rnd, 1, 4), w: ri(rnd, 0, 3) }),
  build({ o, x, y, z, w }){
    const lowMax = o + 5 * x + 10 * y; if(lowMax >= 50 || x < 1 || z < 1) return null;
    const m5 = x + 2 * y + 1, low = (o + 1) * m5, high = z + 2 * w + 1, a = low * high - 1;
    const cs = [o && '1円玉1枚', `5円玉${x}枚`, y && `10円玉${y}枚`, `50円玉${z}枚`, w && `100円玉${w}枚`].filter(Boolean);
    return {
      lead: `${cs.join('、')}があります。`,
      subs: [ { q: 'これらの硬貨を1枚以上使ってちょうど払える金額は、全部で何通りありますか。ただし、使わない硬貨があってもかまいません。', a: tsu(a), v: a } ],
      steps: [
        `5円玉${y ? 'と10円玉' : ''}で、5円きざみに0円〜${5 * x + 10 * y}円の${m5}通りが作れる${y ? '（10円玉1枚＝5円玉2枚）' : ''}${o ? `。1円玉を使うかどうかで2倍 → ${m5}×2＝${low}通り` : ''}`,
        `50円玉${w ? 'と100円玉' : ''}で、50円きざみに0円〜${50 * z + 100 * w}円の${high}通り`,
        `小さい硬貨だけで作れる金額は${lowMax}円までで50円より少ないので、組み合わせても同じ金額にならない`,
        `${low}×${high}−1（0円）＝<b>${a}通り</b>`,
      ],
    };
  },
};
TPL.kb3 = {
  sec: 'k2', src: '組み合わせ② 確認問題3', name: '5円・10円・50円の枚数と払える金額', skill: ['つるかめ算', '組み合わせ'],
  book: { T: 190, N: 10 },
  pick: rnd => { const a = ri(rnd, 1, 7), b = ri(rnd, 1, 3), c = ri(rnd, 1, 5); return { T: 5 * a + 10 * b + 50 * c, N: a + b + c }; },
  build({ T, N }){
    const tries = [];
    for(let c = 1; c < N; c++){ const r = T - 50 * c, n = N - c; if(r <= 0) break; const d = r - 5 * n; if(d % 5) continue; const b = d / 5; tries.push({ c, b, a: n - b, ok: b >= 1 && n - b >= 1 }); }
    const ok = tries.filter(o => o.ok); if(ok.length !== 1) return null;
    const { a, b, c } = ok[0]; if(5 * a + 10 * b >= 50) return null;
    const m5 = a + 2 * b + 1, ans = m5 * (c + 1) - 1;
    return {
      lead: `A君は、5円玉、10円玉、50円玉の硬貨を合わせて${T}円持っています。どの硬貨も1枚以上あります。`,
      subs: [
        { q: `硬貨の枚数が全部で${N}枚のとき、それぞれの硬貨を何枚持っていますか。`, a: `5円玉${a}枚、10円玉${b}枚、50円玉${c}枚`, v: [a, b, c] },
        { q: '(1)の硬貨で、おつりがないように払える金額は、全部で何通りありますか。ただし、0円は考えません。', a: tsu(ans), v: ans },
      ],
      steps: [
        `(1) 50円玉の枚数を決めて、残りの5円玉と10円玉をつるかめ算で求める（5円玉を10円玉1枚にかえると5円ふえる）`,
        `${tries.filter(o => o.b >= 0 && o.a >= 0).map(o => `50円玉${o.c}枚 → 残り${N - o.c}枚で${T - 50 * o.c}円 → 10円玉${o.b}枚${o.ok ? '' : '（合わない）'}`).join('、')}`,
        `→ <b>5円玉${a}枚、10円玉${b}枚、50円玉${c}枚</b>`,
        `(2) 5円玉と10円玉で、5円きざみに0〜${5 * a + 10 * b}円の${m5}通り。50円玉で0〜${50 * c}円の${c + 1}通り（${5 * a + 10 * b}円は50円より少ないので重ならない）`,
        `${m5}×${c + 1}−1＝<b>${ans}通り</b>`,
      ],
    };
  },
};
TPL.kb4 = {
  sec: 'k2', src: '組み合わせ② 必修例題3・確認問題4', name: 'じゃんけん（あいこ・勝つ人数）', skill: ['積の法則'],
  book: { n: 3, k: 1 }, book2: { n: 4, k: 1 },
  pick: rnd => { const n = ri(rnd, 3, 5); return { n, k: ri(rnd, 1, n - 1) }; },
  build({ n, k }){
    const L = LET12.slice(0, n).split('').join('、'), all = 3 ** n, two = 3 * (2 ** n - 2), a1 = all - two, a2 = nCr(n, k) * 3, a3 = nCr(n, 2) * 3 * 6;
    return {
      lead: `${L}の${n}人がじゃんけんをします。次のようになる手の出し方は、それぞれ何通りありますか。`,
      subs: [
        { q: '1回のじゃんけんであいこになる。', a: tsu(a1), v: a1 },
        { q: `1回のじゃんけんで${k}人が勝つ。`, a: tsu(a2), v: a2 },
        { q: '1回目のじゃんけんで2人が勝ち、勝った2人が2回目のじゃんけんをして、どちらかが勝つ。', a: tsu(a3), v: a3 },
      ],
      steps: [
        `(1) 全員の出し方は ${Array(n).fill(3).join('×')}＝${all}通り。勝負がつくのは、2種類の手だけが出るとき`,
        `2種類の手の選び方3通り×(${n}人がその2種類を出す ${2 ** n}通り−全員同じ手の2通り)＝${two}通り → ${all}−${two}＝<b>${a1}通り</b>`,
        `(2) 勝つ${k}人の選び方 ${cT(n, k)}通り×勝つ手（グー・チョキ・パー）3通り → <b>${a2}通り</b>`,
        `(3) 1回目：勝つ2人の選び方${nCr(n, 2)}通り×勝つ手3通り＝${nCr(n, 2) * 3}通り。2回目：2人の出し方3×3＝9通りから、あいこの3通りを引いて6通り`,
        `${nCr(n, 2) * 3}×6＝<b>${a3}通り</b>`,
      ],
    };
  },
};

/* ── 和分解 ── */
// 区別のない3つの皿に、どの皿にも1個以上（いちばん少ない皿の数で分ける）
const plates3 = N => { const out = []; for(let s = 1; 3 * s <= N; s++) out.push([s, Math.floor((N - s) / 2) - s + 1]); return out; };
const FRUIT = [['クリ', '個'], ['ミカン', '個'], ['リンゴ', '個'], ['アメ', '個'], ['えんぴつ', '本']];
TPL.wd1 = {
  sec: 'wb', src: '和分解 必修例題1・確認問題1・2', name: '分け方（皿・人に1個以上・0個もよい）', skill: ['和分解'],
  book: { f: 0, N: 10, p: 3, M: 8, q: 3 }, book2: { f: 1, N: 6, p: 3, M: 10, q: 4 },
  pick: rnd => { const f = ri(rnd, 0, 1); return { f, N: ri(rnd, 6, 14), p: f ? ri(rnd, 3, 4) : 3, M: ri(rnd, 5, 12), q: ri(rnd, 3, 4) }; },
  build({ f, N, p, M, q }){
    const P = plates3(N), a0 = P.reduce((s, o) => s + o[1], 0), a1 = nCr(N - 1, p - 1), a2 = nCr(M + q - 1, q - 1);
    if(N < p + 2 || a2 > 600 || P.length > 5) return null;
    const pp = ['一郎君', '二郎君', '三郎君', '四郎君'].slice(0, p).join('、'), qq = ['さくらさん', 'ゆりさん', 'あやめさん', 'すみれさん'].slice(0, q).join('、');
    const s1 = (no, X) => `${no} ${N}個を1列に並べ、${N - 1}か所のすき間から${p - 1}か所を選んで仕切る（どの人にも1個以上） → ${cT(N - 1, p - 1)}＝<b>${a1}通り</b>`;
    const s2 = no => `${no} ${M}個の○と${q - 1}本の仕切りを並べる（仕切りがとなりあえば0個の人）。${M + q - 1}か所から仕切りの${q - 1}か所を選ぶ → ${cT(M + q - 1, q - 1)}＝<b>${a2}通り</b>`;
    if(f) return {
      lead: '次の問いに答えなさい。',
      subs: [
        { q: `${N}個のミカンを、${pp}の${p}人に分ける方法は何通りありますか。ただし、どの人にも1個以上分けます。`, a: tsu(a1), v: a1 },
        { q: `${M}個のリンゴを、${qq}の${q}人に分ける方法は何通りありますか。ただし、1個ももらわない人がいてもよいものとします。`, a: tsu(a2), v: a2 },
      ],
      steps: [s1('(1)'), s2('(2)')],
    };
    return {
      lead: '次の問いに答えなさい。',
      subs: [
        { q: `${N}個のクリを、3枚の皿に盛り分ける方法は何通りありますか。ただし、皿は区別せず、どの皿にも1個以上盛ります。`, a: tsu(a0), v: a0 },
        { q: `${N}個のミカンを、${pp}の3人に分ける方法は何通りありますか。ただし、どの人にも1個以上分けます。`, a: tsu(a1), v: a1 },
        { q: `${M}個のリンゴを、${qq}の${q}人に分ける方法は何通りありますか。ただし、1個ももらわない人がいてもよいものとします。`, a: tsu(a2), v: a2 },
      ],
      steps: [
        `(1) 皿に区別がないので、少ない順に (1,1,${N - 2}) のように書き出す。いちばん少ない皿の数で分けると`,
        `${P.map(o => `${o[0]}個：${o[1]}通り`).join('、')} → <b>${a0}通り</b>`,
        s1('(2)'), s2('(3)'),
      ],
    };
  },
};
TPL.wd3 = {
  sec: 'wb', src: '和分解 必修例題2・確認問題3', name: '2種類の果物を同じ数ずつ分ける', skill: ['和分解'],
  book: { B: 3, s: 6 }, book2: { B: 4, s: 6 },
  pick: rnd => { const s = ri(rnd, 4, 8); return { B: ri(rnd, 2, s + 3), s }; },
  build({ B, s }){
    const A = 3 * s - B; if(A < B || B < 2) return null;
    const all = nCr(B + 2, 2), over = B > s ? 3 * nCr(B - s - 1 + 2, 2) : 0, a = all - over;
    return {
      lead: `リンゴ${A}個とミカン${B}個を、A、B、Cの3人に${s}個ずつ分けます。`,
      subs: [ { q: '分け方は何通りありますか。', a: tsu(a), v: a } ],
      steps: [
        `ミカンの分け方が決まれば、リンゴは残り（${s}個になるまで）をわたすだけ → ミカン${B}個の分け方を数える`,
        `ミカン${B}個を3人に（0個の人がいてもよい）：${B}個の○と2本の仕切りを並べる → ${cT(B + 2, 2)}通り`,
        over ? `ただし1人が${s}個より多くもらうことはできない。ある1人が${s + 1}個以上になる分け方は、残り${B - s - 1}個を3人に分ける${nCr(B - s + 1, 2)}通り、それが3人分 → ${all}−${over}＝<b>${a}通り</b>`
             : `ミカンは${B}個で${s}個以下なので、だれも${s}個をこえない → <b>${a}通り</b>`,
      ],
    };
  },
};
// カードゲーム：x 以外の数を2枚までで合計 r にする組
function wd5Sets(m, x, r){
  const others = [...Array(m).keys()].map(k => k + 1).filter(k => k !== x), out = [];
  const go = (i, rest, cnt) => { if(rest === 0){ out.push(cnt.slice()); return; } if(i >= others.length) return; for(let c = 0; c <= 2 && c * others[i] <= rest; c++){ cnt.push(c); go(i + 1, rest - c * others[i], cnt); cnt.pop(); } };
  go(0, r, []);
  return out.map(cs => { const t = []; cs.forEach((c, i) => { for(let j = 0; j < c; j++) t.push(others[i]); }); const k = t.length, w = fact(k + 2) / (2 * cs.reduce((m, c) => m * fact(c), 1)); return { t: t.sort((a, b) => b - a), w }; });
}
TPL.wd5 = {
  sec: 'wb', src: '和分解 必修例題3', name: 'カードをめくるゲーム（最高点・めくる順番）', skill: ['和分解', '場合分け'],
  book: { m: 5, x: 5, S: 25 },
  pick: rnd => { const m = ri(rnd, 4, 6), x = ri(rnd, 2, m); return { m, x, S: 3 * x + ri(rnd, 3, 12) }; },
  build({ m, x, S }){
    const top = 2 * (m * (m + 1) / 2) + m, r = S - 3 * x; if(r <= 0) return null;
    const sets = wd5Sets(m, x, r), a = sets.reduce((s, o) => s + o.w, 0);
    if(!sets.length || sets.length > 7 || a > 9000 || a < 10) return null;
    return {
      lead: `1から${m}までの数字が書かれたカードが3枚ずつ、合計${3 * m}枚あります。裏にしたカードを1枚ずつ順に表にしていき、同じ数字のカードが3枚とも表になったらゲームは終わりです。そのときに表になっているカードの数字の合計を得点とします（たとえば 2→2→1→2 なら 2＋2＋1＋2＝7点）。`,
      subs: [
        { q: '考えられる得点のうち、もっとも高い得点は何点ですか。', a: `${top}点`, v: top },
        { q: `最後に${x}のカードを表にしてゲームが終わり、得点は${S}点でした。カードを表にした順番は何通り考えられますか。`, a: tsu(a), v: a },
      ],
      steps: [
        `(1) 終わる前は、どの数字も2枚までしか表にならない。全部の数字を2枚ずつ表にして、最後に${m}を出す → (1＋…＋${m})×2＋${m}＝<b>${top}点</b>`,
        `(2) ${x}は3枚で${3 * x}点。残り${S}−${3 * x}＝${r}点を、${x}以外の数字（それぞれ2枚まで）で作る`,
        `${x}以外のカードの組：${sets.map(o => `(${o.t.join(',')})`).join('、')}`,
        `最後の${x}の前に、その組と${x}を2枚並べる（同じ数字は区別しない）：${sets.map(o => `${o.w}`).join('＋')}＝<b>${a}通り</b>`,
      ],
    };
  },
};
// サイコロ：r回目で終わり、合計 S（それまでの目はちがい、r回目はそのどれかと同じ）
function diceSets(r, S){ const out = []; const go = (lo, t) => { if(t.length === r - 1){ for(const d of t) if(t.reduce((s, x) => s + x, 0) + d === S) out.push([t.slice(), d]); return; } for(let v = lo; v <= 6; v++){ t.push(v); go(v + 1, t); t.pop(); } }; go(1, []); return out; }
TPL.wd6 = {
  sec: 'wb', src: '和分解 確認問題5', name: 'サイコロで同じ目が出たら終わり', skill: ['和分解', '場合分け'],
  book: { r: 4, S: 10 },
  pick: rnd => ({ r: ri(rnd, 3, 5), S: ri(rnd, 6, 22) }),
  build({ r, S }){
    const A = diceSets(r, S), a2 = A.length * fact(r - 1);
    const per = []; for(let k = 2; k <= 7; k++){ const n = diceSets(k, S).length * fact(k - 1); if(n) per.push([k, n]); }
    const a3 = per.reduce((s, o) => s + o[1], 0);
    if(a2 < 6 || per.length < 2 || per.length > 4 || A.length > 6) return null;
    return {
      lead: '1つのサイコロをくり返し振ります。同じ目が2回出たら終わりにし、それまでに出た目（最後の目もふくむ）の合計を得点とします。',
      subs: [
        { q: '最大で何回まで振ることができますか。', a: '7回', v: 7 },
        { q: `${r}回目で終わり、得点が${S}点になる目の出方は何通りありますか。`, a: tsu(a2), v: a2 },
        { q: `得点が${S}点で終わる目の出方は、(2)もふくめて何通りありますか。`, a: tsu(a3), v: a3 },
      ],
      steps: [
        `(1) 目は6種類なので、6回目まで全部ちがう目が出ても、7回目は必ずどれかと同じ → <b>7回</b>`,
        `(2) ${r - 1}回目までは全部ちがう目、${r}回目はそのどれかと同じ目。${A.map(([t, d]) => `{${t.join(',')}}と${d}`).join('、')} の${A.length}組`,
        `${r - 1}回目までの順番が ${factT(r - 1)}通りずつ → ${A.length}×${fact(r - 1)}＝<b>${a2}通り</b>`,
        `(3) 終わる回ごとに同じように数える：${per.map(o => `${o[0]}回目→${o[1]}通り`).join('、')} → <b>${a3}通り</b>`,
      ],
    };
  },
};

/* ── 道順 ── */
const svgOpen = (w, h, mm) => `<svg viewBox="0 0 ${w} ${h}" width="${mm}mm" xmlns="http://www.w3.org/2000/svg">`;
const ln = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="${w || 1}"/>`;
const tx = (x, y, s, fs) => `<text x="${x}" y="${y}" font-size="${fs || 11}" text-anchor="middle">${s}</text>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r || 2.6}" fill="${fill || '#000'}" stroke="#000"/>`;
// ごばん目（ななめつき）。marks：[[x, y, 'P'], …]
function gridSvg(W, H, diag, marks){
  const u = 26, ox = 14, oy = 16, X = x => ox + x * u, Y = y => oy + y * u;
  let s = svgOpen(2 * ox + W * u + 4, 2 * oy + H * u, Math.min(58, 11 * W + 6));
  for(let y = 0; y <= H; y++) s += ln(X(0), Y(y), X(W), Y(y));
  for(let x = 0; x <= W; x++) s += ln(X(x), Y(0), X(x), Y(H));
  if(diag) for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) s += ln(X(x), Y(y), X(x + 1), Y(y + 1), 0.8);
  s += dot(X(0), Y(0)) + dot(X(W), Y(H)) + tx(X(0) - 7, Y(0) - 5, 'A') + tx(X(W) + 7, Y(H) + 12, 'B');
  for(const [x, y, n] of marks || []) s += dot(X(x), Y(y)) + tx(X(x) + (x === W ? 9 : -8), Y(y) + (y === 0 ? -5 : 13), n);
  return s + '</svg>';
}
// 書きこみの表（y＝上から、x＝左から）
const ptTbl = (w, W, H, bad) => `<table class="tb">${w.map((r, y) => '<tr>' + r.map((v, x) => `<td>${bad && bad(x, y) ? '×' : v}</td>`).join('') + '</tr>').join('')}</table>`;
function walkDiag(W, H, bad){
  const w = []; for(let y = 0; y <= H; y++){ w.push([]); for(let x = 0; x <= W; x++){ let v = 0; if(bad && bad(x, y)) v = 0; else if(!x && !y) v = 1; else v = (x ? w[y][x - 1] : 0) + (y ? w[y - 1][x] : 0) + (x && y ? w[y - 1][x - 1] : 0); w[y].push(v); } }
  return w;
}
TPL.rd1 = {
  sec: 'mc', src: '道順 必修例題1', name: 'ごばん目の道順（ななめ・通らない点）', skill: ['書きこみ'],
  book: { W: 4, H: 2, px: 1, py: 1, qx: 4, qy: 1 },
  pick: rnd => { const W = ri(rnd, 3, 5), H = ri(rnd, 2, 3); return { W, H, px: ri(rnd, 0, W), py: ri(rnd, 0, H), qx: ri(rnd, 0, W), qy: ri(rnd, 0, H) }; },
  build({ W, H, px, py, qx, qy }){
    const end = (x, y) => (!x && !y) || (x === W && y === H);
    if(end(px, py) || end(qx, qy) || (px === qx && py === qy) || px > qx || (px === qx && py > qy)) return null;
    const a1 = nCr(W + H, H), w2 = walkDiag(W, H), a2 = w2[H][W], bad = (x, y) => (x === px && y === py) || (x === qx && y === qy), w3 = walkDiag(W, H, bad), a3 = w3[H][W];
    if(a3 < 3 || a3 === a2) return null;
    return {
      lead: '右の図のようなごばん目の道があり、正方形の1つ1つに右下向きのななめの道がついています。',
      fig: gridSvg(W, H, true, [[px, py, 'P'], [qx, qy, 'Q']]),
      subs: [
        { q: 'ななめの道を使わずに、右か下へ進むとき、AからBへの道順は何通りありますか。', a: tsu(a1), v: a1 },
        { q: '右、下、右下（ななめ）へ進むとき、AからBへの道順は何通りありますか。', a: tsu(a2), v: a2 },
        { q: '右、下、右下へ進むとき、PとQのどちらも通らない、AからBへの道順は何通りありますか。', a: tsu(a3), v: a3 },
      ],
      steps: [
        `(1) 右へ${W}回、下へ${H}回の合わせて${W + H}回のうち、下へ進む${H}回を選ぶ → ${cT(W + H, H)}＝<b>${a1}通り</b>`,
        `(2) それぞれの点に、そこまでの道順の数を書きこむ（左の数＋上の数＋左上の数）。(3) はPとQに0を書いて（×）同じように書きこむ`,
        `<span style="display:inline-flex;gap:5mm;align-items:center">(2)${ptTbl(w2, W, H)}(3)${ptTbl(w3, W, H, bad)}</span>`,
        `Bの数を読む → (2) <b>${a2}通り</b>　(3) <b>${a3}通り</b>`,
      ],
    };
  },
};
// ななめ2種類（右下へ1つ・2つ右へ1つ下）の道
function net2Svg(W, H){
  const u = 30, ox = 12, oy = 14, X = x => ox + x * u, Y = y => oy + y * u;
  let s = svgOpen(2 * ox + W * u + 6, 2 * oy + H * u, Math.min(60, 13 * W + 6));
  for(let y = 0; y <= H; y++) for(let x = 0; x <= W; x++){
    if(x < W) s += ln(X(x), Y(y), X(x + 1), Y(y), 0.9); if(y < H) s += ln(X(x), Y(y), X(x), Y(y + 1), 0.9);
    if(x < W && y < H) s += ln(X(x), Y(y), X(x + 1), Y(y + 1), 0.7); if(x + 2 <= W && y < H) s += ln(X(x), Y(y), X(x + 2), Y(y + 1), 0.7);
  }
  for(let y = 0; y <= H; y++) for(let x = 0; x <= W; x++) s += dot(X(x), Y(y), 3.6, '#fff');
  return s + tx(X(0) - 4, Y(0) - 6, 'A') + tx(X(W) + 4, Y(H) + 13, 'B') + '</svg>';
}
// 秒数 T でAからBへ：→a ↓b ↘c ⇘d
function net2Ways(W, H, T){
  const out = [];
  for(let d = 0; 2 * d <= W && d <= H; d++) for(let c = 0; c + 2 * d <= W && c + d <= H; c++){
    const a = W - c - 2 * d, b = H - c - d; if(a + b + c + d !== T) continue;
    out.push({ a, b, c, d, n: fact(T) / (fact(a) * fact(b) * fact(c) * fact(d)) });
  }
  return out;
}
const mvH = o => [o.a && `右${o.a}`, o.b && `下${o.b}`, o.c && `短${o.c}`, o.d && `長${o.d}`].filter(Boolean).join(' ');
TPL.rd2 = {
  sec: 'mc', src: '道順 確認問題1', name: 'ななめ2種類の道（かかる秒数）', skill: ['場合分け', '組み合わせ'],
  book: { W: 4, H: 2 },
  pick: rnd => ({ W: ri(rnd, 3, 5), H: ri(rnd, 2, 3) }),
  build({ W, H }){
    const Ts = [W + H, W + H - 1, W + H - 2], R = Ts.map(T => net2Ways(W, H, T)), A = R.map(r => r.reduce((s, o) => s + o.n, 0));
    if(A.some(x => !x) || R.flat().length > 9) return null;
    return {
      lead: `右の図のように、○を道で結びました。AからBまで、次の決まりで進みます。進めるのは右、下、右ななめ下（1つ右へ1つ下の短いななめと、2つ右へ1つ下の長いななめの2種類）だけで、向きを変えられるのは○のところだけです。となりあう○の間は、どの道を通っても1秒かかります。`,
      fig: net2Svg(W, H),
      subs: Ts.map((T, i) => ({ q: `AからBまで${T}秒かかる道の選び方は何通りありますか。`, a: tsu(A[i]), v: A[i] })),
      steps: [
        `右へ${W}つ、下へ${H}つ進む。右・下の道、短いななめ（右1と下1）、長いななめ（右2と下1）を何本ずつ使うかで分ける。使う道の数が秒数`,
      ].concat(Ts.map((T, i) => `(${i + 1}) ${T}秒：${R[i].map(o => `(${mvH(o)})→${o.n}`).join('、')} → <b>${A[i]}通り</b>`), [
        (() => { const o = R[1].find(o => [o.a, o.b, o.c, o.d].filter(x => x).length >= 2) || R[1][0], T = Ts[1], ks = [o.b, o.c, o.d].filter(x => x); let rest = T; const fs = ks.map(k => { const v = nCr(rest, k); rest -= k; return v; });
          return `並べ方は同じ記号をふくむ並べ方で数える。例：(${mvH(o)})は、${T}本の道のうち${[o.b && '下', o.c && '短', o.d && '長'].filter(Boolean).join('・')}の場所を順に選ぶ → ${fs.join('×')}＝${o.n}通り`; })(),
      ]),
    };
  },
};
function hexSvg(){
  const c = 60, r = 46, P = k => [c + r * Math.sin(k * Math.PI / 3), c - r * Math.cos(k * Math.PI / 3)], N = ['A', 'F', 'E', 'D', 'C', 'B'];
  let s = svgOpen(120, 120, 34);
  for(let k = 0; k < 6; k++){ const [x, y] = P(k), [x2, y2] = P(k + 1); s += ln(x, y, x2, y2) + ln(c, c, x, y) + tx(c + (r + 9) * Math.sin(k * Math.PI / 3), c - (r + 9) * Math.cos(k * Math.PI / 3) + 4, N[k]); }
  return s + tx(c + 9, c + 13, 'O') + '</svg>';
}
TPL.rd3 = {
  sec: 'mc', src: '道順 必修例題3', name: '正六角形の上を動く点（何秒後）', skill: ['書きこみ'],
  book: { t: 4, e: 0 },
  pick: rnd => ({ t: ri(rnd, 3, 6), e: ri(rnd, 0, 1) }),
  build({ t, e }){
    if(e === 1 && t < 3) return null;
    const R = [[1, 0]]; for(let k = 1; k <= t; k++){ const [o, v] = R[k - 1]; R.push([6 * v, o + 2 * v]); }
    const a = e ? R[t][0] : R[t][1];
    return {
      lead: '正六角形ABCDEFとその中心Oが、右の図のように直線で結ばれています。点PはOを出発して、1秒ごとにとなりの点（線で結ばれた点）へ動きます。同じ点や同じ線を何回通ってもかまいません。',
      fig: hexSvg(),
      subs: [ { q: `出発してから${t}秒後に、点Pが${e ? '中心O' : '頂点A'}にあるような動き方は何通りありますか。`, a: tsu(a), v: a } ],
      steps: [
        `Oからは6つの頂点へ、頂点からはOととなりの2つの頂点へ行ける。6つの頂点は同じ形なので、どの頂点にいる数も同じ`,
        `Oにいる数＝1秒前の頂点の数×6、ある頂点（たとえばA）にいる数＝1秒前のOの数＋1秒前のとなり2つの頂点の数`,
        `1秒ごとに書きこむ${tblH(['秒', ...[...Array(t + 1).keys()]], [['O', ...R.map(r => r[0])], ['A', ...R.map(r => r[1])]])}`,
        `${t}秒後に${e ? 'O' : 'A'}にいる数 → <b>${a}通り</b>`,
      ],
    };
  },
};
function tetSvg(){
  const p = { A: [60, 10], B: [14, 92], C: [70, 112], D: [112, 88] };
  let s = svgOpen(126, 124, 32);
  for(const [u, v] of [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D']]) s += ln(...p[u], ...p[v]);
  s += `<line x1="${p.B[0]}" y1="${p.B[1]}" x2="${p.D[0]}" y2="${p.D[1]}" stroke="#000" stroke-dasharray="3,2"/>`;
  return s + tx(p.A[0] + 8, p.A[1] + 3, 'A') + tx(p.B[0] - 7, p.B[1] + 4, 'B') + tx(p.C[0], p.C[1] + 11, 'C') + tx(p.D[0] + 7, p.D[1] + 4, 'D') + '</svg>';
}
TPL.rd4 = {
  sec: 'mc', src: '道順 確認問題3', name: '正四面体の頂点を動く点', skill: ['書きこみ'],
  book: { t: 3, e: 0 },
  pick: rnd => ({ t: ri(rnd, 2, 5), e: ri(rnd, 0, 1) }),
  build({ t, e }){
    const R = [[1, 0]]; for(let k = 1; k <= t + 2; k++){ const [a, b] = R[k - 1]; R.push([3 * b, a + 2 * b]); }
    const ans = [t, t + 1, t + 2].map(k => R[k][e]);
    const tg = e ? 'B' : 'A';
    return {
      lead: '右の図のような、正三角形4つで囲まれた立体があります。点Pははじめ頂点Aにあり、1秒ごとに、ほかの3つの頂点のどれかに移ります。たとえば、2秒後にAにあるような動き方は A→B→A、A→C→A、A→D→A の3通りです。',
      fig: tetSvg(),
      subs: [t, t + 1, t + 2].map((k, i) => ({ q: `${k}秒後に点Pが頂点${tg}にあるような動き方は何通りありますか。`, a: tsu(ans[i]), v: ans[i] })),
      steps: [
        `Aにいる数＝1秒前のB、C、Dにいる数の和。B、C、Dは同じ形なので、どれにいる数も同じ`,
        `Bにいる数＝1秒前のAの数＋1秒前のCの数＋Dの数`,
        `1秒ごとに書きこむ${tblH(['秒', ...[...Array(t + 3).keys()]], [['A', ...R.slice(0, t + 3).map(r => r[0])], ['B', ...R.slice(0, t + 3).map(r => r[1])]])}`,
        `(1) <b>${ans[0]}通り</b>　(2) <b>${ans[1]}通り</b>　(3) <b>${ans[2]}通り</b>`,
      ],
    };
  },
};

/* ── 図形と場合の数 ── */
function tileSvg(m, n){
  const u = 16, o = 2;
  let s = svgOpen(2 * o + n * u, 2 * o + m * u, Math.min(46, 8 * n + 2));
  for(let y = 0; y <= m; y++) s += ln(o, o + y * u, o + n * u, o + y * u);
  for(let x = 0; x <= n; x++) s += ln(o + x * u, o, o + x * u, o + m * u);
  return s + '</svg>';
}
TPL.zf1 = {
  sec: 'zk', src: '図形と場合の数 必修例題1・確認問題1', name: 'タイルの中の正方形・長方形', skill: ['組み合わせ'],
  book: { f: 0, m: 4, n: 4 }, book2: { f: 1, m: 3, n: 5 },
  pick: rnd => ({ f: ri(rnd, 0, 1), m: ri(rnd, 2, 5), n: ri(rnd, 3, 6) }),
  build({ f, m, n }){
    if(m > n) return null;
    const all = nCr(m + 1, 2) * nCr(n + 1, 2), sq = []; for(let k = 1; k <= m; k++) sq.push((m - k + 1) * (n - k + 1));
    const S = sq.reduce((s, x) => s + x, 0);
    const tile = f ? '長方形' : '正方形';
    const s0 = `縦の線${n + 1}本から2本、横の線${m + 1}本から2本を選ぶと長方形が1つ決まる → ${nCr(n + 1, 2)}×${nCr(m + 1, 2)}＝${all}個`;
    if(f) return {
      lead: `長方形のタイルを、右の図のように、たて${m}枚、横${n}枚並べました。`, fig: tileSvg(m, n),
      subs: [ { q: 'この図の中に、長方形（正方形もふくむ）は全部で何個ありますか。', a: `${all}個`, v: all } ],
      steps: [`${s0.replace(/＝\d+個$/, '')}＝<b>${all}個</b>`],
    };
    return {
      lead: `1辺が1cmの正方形のタイルを、右の図のように、たて${m}個、横${n}個並べました。`, fig: tileSvg(m, n),
      subs: [
        { q: 'この図の中に、大小合わせて何個の正方形がありますか。', a: `${S}個`, v: S },
        { q: 'この図の中に、大小合わせて何個の正方形以外の長方形がありますか。', a: `${all - S}個`, v: all - S },
      ],
      steps: [
        `(1) 1辺の長さごとに数える：${sq.map((x, i) => `${i + 1}cm：${m - i}×${n - i}＝${x}個`).join('、')} → <b>${S}個</b>`,
        `(2) ${s0}`,
        `正方形を引く → ${all}−${S}＝<b>${all - S}個</b>`,
      ],
    };
  },
};
function circSvg(n, c){
  const C = 54, r = 44;
  let s = svgOpen(108, 108, 30) + `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="#000"/>`;
  for(let k = 0; k < n; k++) s += dot(C + r * Math.sin(2 * k * Math.PI / n), C - r * Math.cos(2 * k * Math.PI / n), 2.4);
  if(c) s += dot(C, C, 2.4);
  return s + '</svg>';
}
TPL.zf3 = {
  sec: 'zk', src: '図形と場合の数 必修例題3・確認問題4', name: '円周の等分点（と中心）で作る三角形', skill: ['組み合わせ'],
  book: { n: 8, c: 0 }, book2: { n: 12, c: 1 },
  pick: rnd => ({ n: pick(rnd, [6, 7, 8, 9, 10, 12]), c: ri(rnd, 0, 1) }),
  build({ n, c }){
    const P = []; for(let a = 1; 3 * a <= n; a++) for(let b = a; a + 2 * b <= n; b++) P.push([a, b, n - a - b]);
    const dia = c && n % 2 === 0 ? n / 2 : 0, a1 = nCr(n + c, 3) - dia;
    const cen = c ? Math.floor((n - 1) / 2) : 0, dup = c && n % 6 === 0 ? 1 : 0, a2 = P.length + cen - dup;
    const steps = [
      c ? `(1) ${n + 1}個から3個を選ぶ ${cT(n + 1, 3)}通り${dia ? `。中心を通る直径の両はし（${dia}組）と中心を選ぶと一直線で三角形にならない → ${nCr(n + 1, 3)}−${dia}＝` : ' → '}<b>${a1}通り</b>`
        : `(1) ${n}個の点から3個を選ぶ → ${cT(n, 3)}＝<b>${a1}通り</b>`,
      `(2) 円周上の3点は、円周を3つの弧に分ける。弧の中の区切りの数の組で形が決まる（${n}を3つに分ける）：${P.map(t => `(${t.join(',')})`).join('、')} の${P.length}種類`,
    ];
    if(c) steps.push(`中心を使う三角形は、2辺が半径の二等辺三角形。残りの2点の間の区切りが1〜${cen}つの${cen}種類${dup ? `。そのうち区切り${n / 3}つのものは、(${n / 6},${n / 6},${2 * n / 3})の三角形と3辺の長さが同じ（合同）` : ''}`,
      `${P.length}＋${cen}${dup ? '−1' : ''}＝<b>${a2}種類</b>`);
    return {
      lead: c ? `右の図のように、円周を${n}等分する点と円の中心の、合わせて${n + 1}個の点があります。このうちの3個を結んで三角形を作ります。` : `右の図のように、円周を${n}等分しました。${n}個の等分点のうちの3個を結んで三角形を作ります。`,
      fig: circSvg(n, c),
      subs: [
        { q: '三角形は全部で何通りできますか。', a: tsu(a1), v: a1 },
        { q: '合同な三角形は同じ種類と考えると、全部で何種類の三角形ができますか。', a: `${a2}種類`, v: a2 },
      ],
      steps,
    };
  },
};
function triSvg(p, q, r){
  const A = [62, 8], B = [8, 96], C = [124, 96];
  const on = (U, V, k, i) => [U[0] + (V[0] - U[0]) * i / (k + 1), U[1] + (V[1] - U[1]) * i / (k + 1)];
  let s = svgOpen(134, 112, 38) + ln(...A, ...B) + ln(...B, ...C) + ln(...C, ...A);
  for(let i = 1; i <= p; i++) s += dot(...on(A, B, p, i));
  for(let i = 1; i <= q; i++) s += dot(...on(B, C, q, i));
  for(let i = 1; i <= r; i++) s += dot(...on(C, A, r, i));
  return s + tx(A[0] + 9, A[1] + 4, 'A') + tx(B[0] - 1, B[1] + 13, 'B') + tx(C[0] + 1, C[1] + 13, 'C') + '</svg>';
}
TPL.zf4 = {
  sec: 'zk', src: '図形と場合の数 確認問題3', name: '三角形の辺の上の点で作る三角形', skill: ['組み合わせ', '引く'],
  book: { p: 2, q: 3, r: 1 },
  pick: rnd => ({ p: ri(rnd, 1, 5), q: ri(rnd, 2, 5), r: ri(rnd, 1, 4) }),
  build({ p, q, r }){
    const T = p + q + r; if(T < 5 || T > 12 || (p === q && q === r)) return null;
    const a1 = p * q * r, all = nCr(T, 3), bad = [p, q, r].map(k => nCr(k, 3)), a2 = all - bad.reduce((s, x) => s + x, 0);
    const nm = ['AB', 'BC', 'CA'];
    return {
      lead: `右の図のように、三角形ABCの3辺AB、BC、CAの上に、点をそれぞれ${p}個、${q}個、${r}個とります（頂点はふくみません）。この${T}個の点から3個を選び、結んで三角形を作ります。`,
      fig: triSvg(p, q, r),
      subs: [
        { q: '各辺から点を1個ずつ選ぶとき、三角形は何個できますか。', a: `${a1}個`, v: a1 },
        { q: '三角形は全部で何個できますか。', a: `${a2}個`, v: a2 },
      ],
      steps: [
        `(1) ${p}×${q}×${r}＝<b>${a1}個</b>`,
        `(2) ${T}個から3個を選ぶ ${cT(T, 3)}通り。ただし、同じ辺の上の3個を選ぶと一直線で三角形にならない`,
        `${[p, q, r].map((k, i) => `${nm[i]}の上：${bad[i]}通り`).join('、')} → ${all}${bad.filter(x => x).map(x => `−${x}`).join('')}＝<b>${a2}個</b>`,
      ],
    };
  },
};

/* ════════ 数の性質 ════════ */
const nrng = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
function nfac(n){
  const out = [];
  for(let p = 2; p * p <= n; p++) if(n % p === 0){ let e = 0; while(n % p === 0){ n /= p; e++; } out.push([p, e]); }
  if(n > 1) out.push([n, 1]);
  return out;
}
const nft = n => nfac(n).map(([p, e]) => Array(e).fill(p).join('×')).join('×') || '1';
const ndc = n => nfac(n).reduce((s, [, e]) => s * (e + 1), 1);
function nds(n){ let a = [1]; for(const [p, e] of nfac(n)){ const b = a.slice(); for(let k = 1; k <= e; k++) a.push(...b.map(x => x * p ** k)); } return a.sort((x, y) => x - y); }
const nsub = (q, v, u = '') => ({ q, a: Array.isArray(v) ? v.map(x => Array.isArray(x) ? `(${x.join('、')})` : x).join('、') + u : v + u, v });
const ntbl = (heads, rows) => '<table style="border-collapse:collapse;font-size:90%">' + [heads, ...rows].map(r => '<tr>' + r.map(x => `<td style="border:1px solid #888;padding:2px 5px;text-align:center">${x}</td>`).join('') + '</tr>').join('') + '</table>';
TPL.yd1 = {
  sec: 'yd', src: '約数 必修例題1', name: '約数の個数から整数を探す', skill: ['素因数分解', '書き出し'],
  book: { a: 20, b: 40, c: 20, d: 50 },
  pick: r => { const a = ri(r, 10, 65), c = ri(r, 10, 65); return { a, b: a + ri(r, 20, 45), c, d: c + ri(r, 25, 50) }; },
  build({ a, b, c, d }){
    const X = nrng(a, b).filter(n => ndc(n) === 4), Y = nrng(c, d).filter(n => ndc(n) === 6);
    if(!X.length || !Y.length) return null;
    return { lead: '整数を素数の積に分けて考え、指定された約数の個数になる数を探しましょう。',
      subs: [nsub(`${a}以上${b}以下で、約数が4個ある整数は何個ですか。`, X.length, '個'), nsub(`${c}以上${d}以下で、約数が6個ある整数は何個ですか。`, Y.length, '個')],
      steps: ['約数4個の形は「同じ素数3個の積」か「異なる素数2個の積」。約数6個の形は「同じ素数5個の積」か「同じ素数2個と別の素数1個の積」。', `前半：${X.map(n => `${n}＝${nft(n)}`).join('、')} → <b>${X.length}個</b>`, `後半：${Y.map(n => `${n}＝${nft(n)}`).join('、')} → <b>${Y.length}個</b>`] };
  },
};
TPL.yd2 = {
  sec: 'yd', src: '約数 必修例題2・確認問題2', name: '約数全部と偶数・奇数の約数', skill: ['素因数分解'],
  book: { n: 600, odd: 0 }, book2: { n: 300, odd: 1 },
  pick: r => ({ n: 2 ** ri(r, 1, 4) * 3 ** ri(r, 1, 3) * pick(r, [5, 7, 25]), odd: ri(r, 0, 1) }),
  build({ n, odd }){
    if(n > 6000 || n % 2) return null;
    const F = nfac(n), total = ndc(n), o = F.filter(x => x[0] !== 2).reduce((s, x) => s * (x[1] + 1), 1), ans = odd ? o : total - o;
    return { lead: `${n}を割り切る正の整数について調べます。`, subs: [nsub('約数は全部で何個ですか。', total, '個'), nsub(`${odd ? '奇数' : '偶数'}の約数は何個ですか。`, ans, '個')],
      steps: [`${n}＝${nft(n)}`, `各素数を使う個数を選ぶ → ${F.map(x => `(${x[1]}＋1)`).join('×')}＝${total}個`, `奇数には2を使わない → ${F.filter(x => x[0] !== 2).map(x => `(${x[1]}＋1)`).join('×')}＝${o}個`, odd ? `答えは <b>${o}個</b>` : `偶数は全部から奇数を引く → ${total}−${o}＝<b>${ans}個</b>`] };
  },
};
TPL.yd3 = {
  sec: 'yd', src: '約数 必修例題3', name: '倍数のカードを順に裏返す', skill: ['約数', '平方数'],
  book: { n: 300, x: 288, k: 3 },
  pick: r => { const n = ri(r, 120, 500); return { n, x: ri(r, 30, n), k: ri(r, 2, 12) }; },
  build({ n, x, k }){
    const list = nrng(1, n).filter(y => ndc(y) === 6); if(list.length < k) return null;
    const a = ndc(x), b = n - Math.floor(Math.sqrt(n)), c = list[k - 1];
    return { lead: `1から${n}のカードを表向きに置きます。1回目は1の倍数、2回目は2の倍数、…と、${n}回目まで、その回の数で割り切れる番号のカードを裏返します。`,
      subs: [nsub(`${x}のカードを裏返すのは何回ですか。`, a, '回'), nsub('最後に表向きのカードは何枚ですか。', b, '枚'), nsub(`6回裏返すカードを小さい順に並べたとき、${k}番目の番号はいくつですか。`, c)],
      steps: [`裏返す回数は番号の約数の個数。${x}＝${nft(x)} → ${a}回`, `約数が奇数個なのは平方数だけ。${Math.floor(Math.sqrt(n))}²までの${Math.floor(Math.sqrt(n))}枚が裏向き → 表は ${n}−${Math.floor(Math.sqrt(n))}＝<b>${b}枚</b>`, `約数6個の形は素数の5乗、または素数の2乗×別の素数。小さい順に ${list.slice(0, k).join('、')} → <b>${c}</b>`] };
  },
};
TPL.yd4 = {
  sec: 'yd', src: '約数 確認問題3', name: '指定した数の倍数になる約数', skill: ['素因数分解'],
  book: { n: 540, a: 5, b: 12 },
  pick: r => { const n = 2 ** ri(r, 2, 4) * 3 ** ri(r, 1, 3) * pick(r, [5, 7]); const ds = nds(n).filter(x => x > 1 && x < n); return { n, a: pick(r, ds), b: pick(r, ds) }; },
  build({ n, a, b }){
    if(a === b || n > 6000 || n % a || n % b) return null;
    const count = m => nfac(n).reduce((s, [p, e]) => s * (e - (nfac(m).find(x => x[0] === p) || [0, 0])[1] + 1), 1);
    return { lead: `${n}の約数の中から、条件に合うものを数えます。`, subs: [nsub(`${a}の倍数はいくつありますか。`, count(a), '個'), nsub(`${b}の倍数はいくつありますか。`, count(b), '個')], steps: [`${n}＝${nft(n)}`, ...[a, b].map(m => `${m}＝${nft(m)}の素因数を先に取り分ける。残った ${n}÷${m}＝${n / m} の約数を選べばよい → ${nfac(n / m).map(x => `(${x[1]}＋1)`).join('×') || '1'}＝<b>${count(m)}個</b>`)] };
  },
};
TPL.yd5 = {
  sec: 'yd', src: '約数 確認問題4', name: '倍数の電球を途中まで切り替える', skill: ['平方数', '逆から考える'],
  book: { n: 100, stop: 90 },
  pick: r => { const n = ri(r, 60, 300); return { n, stop: n - ri(r, 5, 20) }; },
  build({ n, stop }){
    if(stop <= n / 2) return null;
    const sq = Math.floor(Math.sqrt(n)), tailSq = nrng(stop + 1, n).filter(x => Number.isInteger(Math.sqrt(x))).length, ans = sq + n - stop - 2 * tailSq;
    return { lead: `1〜${n}番の電球は最初すべて消えています。1の倍数、2の倍数、…の順に、その番号の電球の点灯・消灯を切り替えます。`, subs: [nsub(`${n}の倍数の操作まで終えたとき、点灯しているのは何個ですか。`, sq, '個'), nsub(`${stop}の倍数の操作まで終えたとき、点灯しているのは何個ですか。`, ans, '個')], steps: [`最後まで行うと平方数の番号だけが点灯 → <b>${sq}個</b>`, `${stop}の後の操作は自分の番号1個だけを変える。${stop + 1}〜${n}の${n - stop}個のうち平方数は${tailSq}個`, `最後の状態から逆に戻す → ${sq}＋${n - stop - tailSq}−${tailSq}＝<b>${ans}個</b>`] };
  },
};
// 倍数①：桁の和と下2桁で判定する。
TPL.mb1 = {
  sec: 'm1', src: '倍数① 必修例題1', name: '空欄1個の倍数判定', skill: ['倍数判定'],
  book: { pat: '2342342□4', m: 12 },
  pick: r => ({ pat: String(ri(r, 10000, 99999)) + '□' + ri(r, 0, 9), m: pick(r, [12, 36]) }),
  build({ pat, m }){
    const hits = nrng(0, 9).filter(d => { const s = pat.replace('□', d); return +s.slice(-2) % 4 === 0 && s.split('').reduce((a, c) => a + +c, 0) % (m / 4) === 0; });
    if(!hits.length) return null;
    return { lead: `整数「${pat}」が${m}で割り切れるように、□へ0〜9の数字を入れます。`, subs: [nsub('使える数字をすべて答えましょう。', hits)], steps: [`${m}＝4×${m / 4}なので、下2桁が4の倍数、各桁の和が${m / 4}の倍数になる必要がある。`, `0〜9をこの2条件でしぼる → <b>${hits.join('、')}</b>`] };
  },
};
TPL.mb2 = {
  sec: 'm1', src: '倍数① 確認問題1・確認問題2', name: '空欄が複数ある倍数判定', skill: ['倍数判定', '場合分け'],
  book: { f: 0, h: 5, k: 3, t: 2 }, book2: { f: 1, h: 6, k: 4, t: 0 },
  pick: r => ({ f: ri(r, 0, 1), h: ri(r, 1, 9), k: ri(r, 0, 9), t: pick(r, [0, 2, 4, 6, 8]) }),
  build({ f, h, k, t }){
    const rows = [];
    if(f){ for(let c = 0; c <= 9; c++) if((10 * k + c) % 4 === 0){ let count = 0; for(let a = 0; a <= 9; a++) for(let b = 0; b <= 9; b++) if((h + a + b + k + c) % 9 === 0) count++; rows.push([c, count]); } }
    else { for(let b = 0; b <= 9; b++) if((10 * b + t) % 4 === 0){ const as = nrng(0, 9).filter(a => (h + a + k + b + t) % 3 === 0); rows.push([b, as.length]); } }
    const ans = rows.reduce((s, x) => s + x[1], 0), pat = f ? `${h}AB${k}C` : `${h}A${k}B${t}`, m = f ? 36 : 12;
    return { lead: `5桁の数「${pat}」を${m}の倍数にします。文字には0〜9を入れ、同じ数字を何回使ってもよいものとします。`, subs: [nsub('条件に合う数字の入れ方は何通りですか。', ans, '通り')], steps: [`下2桁を4の倍数にし、各桁の和を${f ? 9 : 3}の倍数にする。`, ntbl([f ? 'C' : 'B', '残りの入れ方'], rows), `表の個数を合計する → ${rows.map(x => x[1]).join('＋')}＝<b>${ans}通り</b>`] };
  },
};
TPL.mb3 = {
  sec: 'm1', src: '倍数① 必修例題2・確認問題3', name: '倍数の重なりと除外', skill: ['集合', '公倍数'],
  book: { f: 0, n: 1000, a: 3, b: 5, c: 6 }, book2: { f: 1, n: 360, a: 4, b: 6, c: 8 },
  pick: r => ({ f: ri(r, 0, 1), n: ri(r, 200, 1500), a: ri(r, 3, 5), b: ri(r, 6, 9), c: ri(r, 10, 14) }),
  build({ f, n, a, b, c }){
    if(new Set([a, b, c]).size < 3) return null;
    const C = d => Math.floor(n / d), x = C(a) + C(b) - C(lcm(a, b)), y = C(a) - C(lcm(a, b)) - C(lcm(a, c)) + C(lcm(lcm(a, b), c)); if(y < 1) return null;
    return { lead: `1から${n}までの整数を対象に、倍数の個数を調べます。`, subs: f ? [nsub(`${a}または${b}の倍数は何個ですか。`, x, '個'), nsub(`そのうち${b}の倍数でも${c}の倍数でもない数は何個ですか。`, y, '個')] : [nsub(`${a}の倍数のうち、${b}の倍数でも${c}の倍数でもない数は何個ですか。`, y, '個')], steps: [`${[a, b, c].join('、')}の倍数の重なりは、最小公倍数の倍数として数える。${n}以下の${a}の倍数は ${n}÷${a} の商の${C(a)}個。`, ...(f ? [`「または」は重複を1回引く → ${C(a)}＋${C(b)}−${C(lcm(a, b))}＝${x}個`] : []), `${a}の倍数から${lcm(a, b)}と${lcm(a, c)}の倍数を引き、二重に引いた${lcm(lcm(a, b), c)}の倍数を戻す → ${C(a)}−${C(lcm(a, b))}−${C(lcm(a, c))}＋${C(lcm(lcm(a, b), c))}＝<b>${y}個</b>`] };
  },
};
function flipCycle(n, ds){
  const L = ds.reduce(lcm, 1), red = nrng(1, L).filter(x => ds.filter(d => x % d === 0).length % 2 === 1), q = Math.floor(n / L), r = n % L;
  return { L, red, q, r, ans: red.length * q + red.filter(x => x <= r).length };
}
TPL.mb4 = {
  sec: 'm1', src: '倍数① 確認問題4', name: 'さいころの倍数を裏返す', skill: ['周期', '表'],
  book: { n: 200, a: 5, b: 3, c: 2, d: 3, e: 4 },
  pick: r => ({ n: ri(r, 100, 500), a: ri(r, 2, 6), b: ri(r, 2, 6), c: ri(r, 2, 6), d: ri(r, 2, 6), e: ri(r, 2, 6) }),
  build({ n, a, b, c, d, e }){
    const X = flipCycle(n, [a, b]), Y = flipCycle(n, [c, d, e]); if(a === b || new Set([c, d, e]).size < 3 || Y.L > 60) return null;
    return { lead: `1〜${n}のカードには白と赤の面があり、はじめは白が上です。さいころの目の倍数の番号をすべて裏返します。それぞれ白から始めて考えましょう。`, subs: [nsub(`目が${a}、${b}の順に出た後、赤は何枚ですか。`, X.ans, '枚'), nsub(`目が${c}、${d}、${e}の順に出た後、赤は何枚ですか。`, Y.ans, '枚'), nsub('3回の目がどのようでも、必ず赤になるカードは何枚ですか。', Math.floor(n / 60), '枚')], steps: [...[X, Y].map((z, i) => `(${i + 1}) 最小公倍数の${z.L}枚を1組にして、奇数回裏返す番号を表で数える：${z.red.join('、')}。${n}÷${z.L}＝${z.q}あまり${z.r} → ${z.red.length}×${z.q}＋${z.red.filter(x => x <= z.r).length}＝<b>${z.ans}枚</b>`), `必ず赤なのは1〜6のすべての倍数。最小公倍数60の倍数なら3回とも裏返す → <b>${Math.floor(n / 60)}枚</b>。それ以外は、割り切れない目を3回出せば白のまま。`] };
  },
};
// 倍数②：音の重なりは公倍数、点灯時間は1周期の表で調べる。
TPL.mt1 = {
  sec: 'm2', src: '倍数② 必修例題1', name: '3つのアラームと重なる回数', skill: ['公倍数', '集合'],
  book: { a: 40, b: 50, c: 60, time: 3600 },
  pick: r => { const a = 5 * ri(r, 2, 8), b = 5 * ri(r, 3, 10), c = 5 * ri(r, 4, 12); return { a, b, c, time: lcm(lcm(a, b), c) * ri(r, 2, 8) }; },
  build({ a, b, c, time }){
    if(new Set([a, b, c]).size < 3 || time > 12000) return null;
    const ds = [a, b, c], L = ds.reduce(lcm, 1), C = d => Math.floor(time / d), pairs = [lcm(a, b), lcm(a, c), lcm(b, c)], ans = ds.reduce((s, d) => s + C(d), 0) - pairs.reduce((s, d) => s + C(d), 0) + C(L);
    return { lead: `3台のアラームが、開始後それぞれ${a}秒、${b}秒、${c}秒おきに鳴ります。開始時には鳴らしません。開始から${time}秒後までを数え、同じ時刻の音は1回とします。`, subs: [nsub('3台とも鳴るのは何回ですか。', C(L), '回'), nsub('音が聞こえる時刻は全部で何回ありますか。', ans, '回')], steps: [`3台がそろう間隔は最小公倍数の${L}秒 → ${time}÷${L}＝${C(L)}回`, `各台の回数：${ds.map(C).join('、')}。2台の重なり：${pairs.map(C).join('、')}。`, `全部を足して2台の重なりを引き、3台の重なりを戻す → ${ds.map(C).join('＋')}−(${pairs.map(C).join('＋')})＋${C(L)}＝<b>${ans}回</b>`] };
  },
};
function lampTable(on, off, time, need){
  const ps = on.map((x, i) => x + off[i]), L = ps.reduce(lcm, 1), good = nrng(0, L - 1).filter(t => on.filter((x, i) => t % ps[i] < x).length === need), q = Math.floor(time / L), rem = time % L;
  return { L, good, ans: q * good.length + good.filter(x => x < rem).length, ps };
}
TPL.mt2 = {
  sec: 'm2', src: '倍数② 必修例題2', name: '2つの電球の点灯時間', skill: ['周期', '表'],
  book: { a: 3, b: 2, x: 1, y: 1, time: 60 },
  pick: r => ({ a: ri(r, 2, 5), b: ri(r, 1, 4), x: ri(r, 1, 3), y: ri(r, 1, 3), time: pick(r, [60, 90, 120, 150]) }),
  build({ a, b, x, y, time }){
    const z = lampTable([a, b], [x, y], time, 2); if(z.L > 12 || z.ps[0] === z.ps[1]) return null;
    return { lead: `電球Aは${a}秒ついて${x}秒消え、電球Bは${b}秒ついて${y}秒消える動きを続けます。2つを同時に点灯させて始めます。`, subs: [nsub('次に2つが同時に点灯を始めるのは何秒後ですか。', z.L, '秒後'), nsub(`最初の${time}秒間に、両方がついている時間は合計何秒ですか。`, z.ans, '秒間')], steps: [`点灯開始の周期はAが${a + x}秒、Bが${b + y}秒 → 次の同時開始は最小公倍数の<b>${z.L}秒後</b>`, ntbl(['経過秒', ...nrng(0, z.L - 1)], [['A', ...nrng(0, z.L - 1).map(t => t % (a + x) < a ? '○' : '−')], ['B', ...nrng(0, z.L - 1).map(t => t % (b + y) < b ? '○' : '−')]]), `1周期で両方がつくのは${z.good.length}秒。${time}÷${z.L}＝${Math.floor(time / z.L)}あまり${time % z.L} → <b>${z.ans}秒間</b>`] };
  },
};
TPL.mt3 = {
  sec: 'm2', src: '倍数② 確認問題1', name: '本数が決まった花火の音', skill: ['公倍数', '集合'],
  book: { a: 3, b: 5, c: 6, n: 20 },
  pick: r => ({ a: ri(r, 2, 6), b: ri(r, 3, 8), c: ri(r, 4, 10), n: ri(r, 12, 30) }),
  build({ a, b, c, n }){
    if(new Set([a, b, c]).size < 3) return null;
    const ds = [a, b, c], end = ds.map(d => d * (n - 1)), pair = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => Math.floor(Math.min(end[i], end[j]) / lcm(ds[i], ds[j])) + 1), triple = Math.floor(Math.min(...end) / ds.reduce(lcm, 1)) + 1, all = 3 * n - pair.reduce((s, x) => s + x, 0) + triple;
    return { lead: `A・B・Cの花火を、最初は同時に打ち上げます。その後はAが${a}分、Bが${b}分、Cが${c}分おきで、どれも最初を含め${n}発で終了します。同時の音は1回と数えます。`, subs: [...['AとB', 'AとC', 'BとC'].map((s, i) => nsub(`${s}が同時に鳴る回数は何回ですか。`, pair[i], '回')), nsub('3種類が同時に鳴る回数は何回ですか。', triple, '回'), nsub('聞こえる音は全部で何回ですか。', all, '回')], steps: [`最後の発射は${end.join('、')}分後。2種類の重なりは、先に終了する方の時刻までで数え、最初の1回も足す → ${pair.join('、')}回`, `3種類の重なりは${Math.min(...end)}分後まで → ${triple}回`, `各${n}回を足し、2種類の重複を引き、3種類を戻す → ${3 * n}−(${pair.join('＋')})＋${triple}＝<b>${all}回</b>`] };
  },
};
TPL.mt4 = {
  sec: 'm2', src: '倍数② 確認問題2', name: '同時花火の間隔と単独の発射', skill: ['公倍数', '集合'],
  book: { a: 8, b: 12, c: 20, n: 21 },
  pick: r => ({ a: 2 * ri(r, 3, 7), b: 2 * ri(r, 4, 9), c: 2 * ri(r, 5, 12), n: ri(r, 5, 25) }),
  build({ a, b, c, n }){
    if(new Set([a, b, c]).size < 3) return null;
    const L = lcm(lcm(a, b), c); if(L > 1200) return null;
    const single = L / a + L / b + L / c - 2 * (L / lcm(a, b) + L / lcm(a, c) + L / lcm(b, c)) + 3, ans = single * (n - 1);
    return { lead: `午後7時に3種類の花火を同時に打ち上げ、その後Aは${a}秒、Bは${b}秒、Cは${c}秒おきに続けます。`, subs: [nsub('次の3種類同時発射は、午後7時から何秒後ですか。', L, '秒後'), nsub(`最初を1回目として、${n}回目の3種類同時発射までに、1種類だけで打ち上がる花火は全部で何発ですか。`, ans, '発')], steps: [`最小公倍数は${L} → <b>${L}秒後</b>`, `1周期の各台の回数から、2台の重なりを2回ずつ引く。3台同時を引きすぎた分は3回戻す → ${L / a}＋${L / b}＋${L / c}−2×(${L / lcm(a, b)}＋${L / lcm(a, c)}＋${L / lcm(b, c)})＋3＝${single}発`, `周期は ${n}−1＝${n - 1}回 → ${single}×${n - 1}＝<b>${ans}発</b>`] };
  },
};
TPL.mt5 = {
  sec: 'm2', src: '倍数② 確認問題3', name: '4つの電球で2つだけつく時間', skill: ['周期', '表'],
  book: { k: 1, time: 60 },
  pick: r => ({ k: ri(r, 1, 3), time: ri(r, 30, 180) }),
  build({ k, time }){
    const on = [k, 2 * k, 4 * k, 8 * k], z = lampTable(on, on, time, 2);
    return { lead: `4つの電球が、点灯と消灯をそれぞれ${on.join('秒、')}秒ずつ繰り返します。4つとも点灯させて始めます。`, subs: [nsub('次に4つが同時に点灯を始めるのは何秒後ですか。', z.L, '秒後'), nsub(`最初の${time}秒間で、ちょうど2つだけついている時間は合計何秒ですか。`, z.ans, '秒間')], steps: [`周期は${z.ps.join('、')}秒 → 同時開始は<b>${z.L}秒後</b>`, `1周期を${k}秒ごとに表で調べると、2つだけつくのは開始から ${z.good.filter(t => t % k === 0).join('、')} 秒の各${k}秒間 → 合計${z.good.length}秒`, `${time}÷${z.L}＝${Math.floor(time / z.L)}あまり${time % z.L}。余りの中は${z.good.filter(t => t < time % z.L).length}秒 → <b>${z.ans}秒間</b>`] };
  },
};
// あまり：条件を満たす最初の数を探し、最小公倍数ずつ並べる。
function remData(ms, rs){
  const L = ms.reduce(lcm, 1), first = nrng(1, L).find(x => ms.every((m, i) => x % m === rs[i])); return { L, first };
}
function remBuild(g, offset){
  const { ms, rs, mode, lo, hi, k } = g, { L, first } = remData(ms, rs);
  if(!first || L > 1500) return null;
  const start = first + Math.max(0, Math.ceil((lo - first) / L)) * L, last = first + Math.floor((hi - first) / L) * L;
  let ans = mode === 0 ? last : mode === 1 ? start : mode === 2 ? first + Math.max(0, Math.round((k - first) / L)) * L : start + L * (k - 1);
  if(ans < lo || ans > hi || (mode === 2 && Math.abs(ans - k) * 2 === L)) return null;
  const cond = offset ? ms.map((m, i) => `${Math.abs(offset[i])}を${offset[i] < 0 ? '引く' : '足す'}と${m}の倍数`).join('、') : ms.map((m, i) => `${m}で割ると${rs[i]}余る`).join('、');
  const ask = mode === 0 ? `${lo}以上${hi}以下で最大の数` : mode === 1 ? `${lo}以上${hi}以下で最小の数` : mode === 2 ? `${k}に最も近い数（${lo}以上${hi}以下）` : `${lo}以上${hi}以下の数を小さい順に数えた${k}番目`;
  const samples = nrng(0, Math.min(7, Math.floor((hi - first) / L))).map(i => first + L * i);
  return { lead: `ある正の整数は、${cond}という条件をすべて満たします。`, subs: [nsub(`${ask}を求めましょう。`, ans)], steps: [`最初の条件に合う数を順に書き、ほかの条件でも調べると、最初にそろう数は${first}。`, `同じ条件は最小公倍数の${L}ごとに現れる → ${samples.join('、')}、…`, `範囲・順番に合わせて選ぶ → <b>${ans}</b>${mode === 3 ? `（範囲内の最初は${start}、そこから${L}を${k - 1}回足す）` : ''}`] };
}
TPL.am1 = {
  sec: 'am', src: 'あまりに関する問題 必修例題1', name: '不足が同じあまりの最大値', skill: ['公倍数', '不足'],
  book: { ms: [6, 7, 11], rs: [2, 3, 7], mode: 0, lo: 100, hi: 999, k: 1 },
  pick: r => { const ms = shuffle(r, [5, 6, 7, 8, 9, 11]).slice(0, 3), d = ri(r, 1, 4); return { ms, rs: ms.map(m => m - d), mode: 0, lo: 100, hi: 999, k: 1 }; },
  build(g){ const p = remBuild(g); if(!p) return null; const d = g.ms[0] - g.rs[0], L = g.ms.reduce(lcm, 1); p.steps = [`どの割り算でも、あと${d}を足すと割り切れる → 求める数は公倍数から${d}を引いた数。`, `最小公倍数は${L}。上限${g.hi}をこえない公倍数を選ぶ → ${L}×${Math.floor((g.hi + d) / L)}−${d}＝<b>${p.subs[0].v}</b>`]; return p; },
};
TPL.am2 = {
  sec: 'am', src: 'あまりに関する問題 必修例題2・確認問題1・確認問題3', name: '異なるあまりと整数の並び', skill: ['書き出し', '公倍数'],
  book: { ms: [4, 5, 7], rs: [1, 2, 2], mode: 2, lo: 1, hi: 1000, k: 500 }, book2: { ms: [3, 4, 5], rs: [1, 3, 2], mode: 1, lo: 500, hi: 1500, k: 1 },
  pick: r => { const ms = shuffle(r, [3, 4, 5, 6, 7, 8, 11]).slice(0, 3), x = ri(r, 1, 100), mode = pick(r, [1, 2, 3]); return { ms, rs: ms.map(m => x % m), mode, lo: mode === 1 ? ri(r, 300, 600) : 1, hi: 4000, k: mode === 2 ? ri(r, 400, 1500) : mode === 3 ? ri(r, 2, 5) : 1 }; },
  build: g => remBuild(g),
};
TPL.am3 = {
  sec: 'am', src: 'あまりに関する問題 必修例題3・確認問題2・確認問題4', name: '足す・引くと倍数になる整数', skill: ['書き出し', '公倍数'],
  book: { ms: [12, 5], rs: [7, 3], os: [5, 12], mode: 3, lo: 100, hi: 999, k: 3 }, book2: { ms: [11, 7], rs: [4, 3], os: [7, 11], mode: 0, lo: 100, hi: 999, k: 1 },
  pick: r => { const ms = shuffle(r, [5, 7, 8, 11, 12, 15]).slice(0, 2), os = [ri(r, 2, 12), ri(r, 2, 12) * pick(r, [-1, 1])]; return { ms, rs: ms.map((m, i) => ((-os[i] % m) + m) % m), os, mode: pick(r, [0, 3]), lo: 100, hi: 999, k: ri(r, 2, 4) }; },
  build: g => remBuild(g, g.os),
};
// 素因数分解
TPL.pf1 = {
  sec: 'pf', src: '素因数分解 必修例題1・確認問題1', name: '積と最小公倍数から2数の組', skill: ['最大公約数', '素因数分解'],
  book: { p: 3888, l: 216, ordered: 1 }, book2: { p: 7350, l: 210, ordered: 0 },
  pick: r => { const g = ri(r, 3, 40), a = pick(r, [6, 10, 12, 14, 15, 18, 20, 30]); return { p: g * g * a, l: g * a, ordered: ri(r, 0, 1) }; },
  build({ p, l, ordered }){
    const g = p / l, z = l / g; if(!Number.isInteger(z) || !Number.isInteger(g) || z < 2) return null;
    const pairs = nds(z).filter(a => gcd(a, z / a) === 1 && (ordered || a < z / a)).map(a => [g * a, g * z / a]);
    return { lead: `正の整数AとBは、積が${p}、最小公倍数が${l}です。${ordered ? 'AとBを入れ替えた組も区別します。' : 'AはBより小さいものとします。'}`, subs: [nsub('AとBの組をすべて求めましょう。', pairs)], steps: [`積は最大公約数×最小公倍数 → 最大公約数は ${p}÷${l}＝${g}`, `AとBを${g}で割った2数は互いに素で、積は ${l}÷${g}＝${z}。${z}＝${nft(z)}の素因数を2組に分ける。`, `元の数に戻す → <b>${pairs.map(x => `(${x.join('、')})`).join('、')}</b>`] };
  },
};
TPL.pf2 = {
  sec: 'pf', src: '素因数分解 必修例題2・確認問題2', name: '3数の最大公約数と最小公倍数', skill: ['素因数分解'],
  book: { a: 24, b: 72, g: 12, l: 360 }, book2: { a: 42, b: 70, g: 14, l: 420 },
  pick: r => { const g = ri(r, 2, 20), a = g * ri(r, 2, 6), b = g * ri(r, 3, 9), x = g * ri(r, 2, 15); return { a, b, g: gcd(gcd(a, b), x), l: lcm(lcm(a, b), x) }; },
  build({ a, b, g, l }){
    if(a === b || l > 6000) return null;
    const F = nfac(l), out = [1];
    for(const [p, e] of F){ const ge = (nfac(g).find(x => x[0] === p) || [0, 0])[1], ae = (nfac(gcd(a, b)).find(x => x[0] === p) || [0, 0])[1], le = (nfac(lcm(a, b)).find(x => x[0] === p) || [0, 0])[1]; const es = nrng(0, e).filter(k => Math.min(ae, k) === ge && Math.max(le, k) === e), prev = out.splice(0); for(const k of es) out.push(...prev.map(x => x * p ** k)); }
    out.sort((x, y) => x - y); if(!out.length || out.length > 8) return null;
    return { lead: `${a}、${b}、□の3つの整数の最大公約数は${g}、最小公倍数は${l}です。`, subs: [nsub('□に入る正の整数をすべて答えましょう。', out)], steps: [`${a}＝${nft(a)}、${b}＝${nft(b)}、${g}＝${nft(g)}、${l}＝${nft(l)}`, `各素数について、3数に共通する個数は最大公約数と同じ、一番多い個数は最小公倍数と同じにする。`, `この条件で素因数を選んでかけ合わせる → <b>${out.join('、')}</b>`] };
  },
};
function prodPrime(lo, hi, p){ let n = 0; for(let d = p; d <= hi; d *= p) n += Math.floor(hi / d) - Math.floor((lo - 1) / d); return n; }
function prodDivide(lo, hi, d){ return Math.min(...nfac(d).map(([p, e]) => Math.floor(prodPrime(lo, hi, p) / e))); }
TPL.pf3 = {
  sec: 'pf', src: '素因数分解 必修例題3・確認問題4', name: '連続した整数の積を繰り返し割る', skill: ['素因数分解', '倍数'],
  book: { lo: 51, hi: 100, a: 6, b: 8 }, book2: { lo: 101, hi: 200, a: 15, b: 24 },
  pick: r => { const lo = ri(r, 10, 100); return { lo, hi: lo + ri(r, 30, 100), a: pick(r, [6, 9, 12, 15]), b: pick(r, [8, 16, 18, 24, 25]) }; },
  build({ lo, hi, a, b }){
    const ans = [a, b].map(d => prodDivide(lo, hi, d) + 1);
    return { lead: `${lo}から${hi}までのすべての整数をかけた数をPとします。`, subs: [a, b].map((d, i) => nsub(`Pを${d}で繰り返し割ると、何回目で初めて商が整数でなくなりますか。`, ans[i], '回目')), steps: [a, b].map((d, i) => `${d}＝${nft(d)}。積の中の素数の個数は ${nfac(d).map(([p, e]) => `${p}が${prodPrime(lo, hi, p)}個（${p}、${p * p}、…の倍数を数えて足す）→ ${e}個ずつで${Math.floor(prodPrime(lo, hi, p) / e)}組`).join('、')}。一番少ない組数は${ans[i] - 1} → 次の<b>${ans[i]}回目</b>。`) };
  },
};
TPL.pf4 = {
  sec: 'pf', src: '素因数分解 確認問題3', name: '積の末尾の0と繰り返す割り算', skill: ['素因数分解'],
  book: { lo: 51, hi: 100, d: 9 },
  pick: r => { const lo = ri(r, 5, 90); return { lo, hi: lo + ri(r, 30, 110), d: pick(r, [9, 16, 25, 27]) }; },
  build({ lo, hi, d }){
    const z = prodDivide(lo, hi, 10), ans = prodDivide(lo, hi, d) + 1;
    return { lead: `${lo}から${hi}までの整数をすべてかけます。`, subs: [nsub('積の一の位から、0は続けて何個並びますか。', z, '個'), nsub(`その積を${d}で割り続けると、何回目で初めて商が整数でなくなりますか。`, ans, '回目')], steps: [`0を1個作るには2と5が1個ずつ必要。2は${prodPrime(lo, hi, 2)}個、5は${prodPrime(lo, hi, 5)}個 → <b>${z}個</b>`, `${d}＝${nft(d)}。${nfac(d).map(([p, e]) => `${p}は${prodPrime(lo, hi, p)}個あり、${e}個で1組`).join('、')} → 割り切れるのは${ans - 1}回 → <b>${ans}回目</b>`] };
  },
};
// 小数
TPL.dc1 = {
  sec: 'dc', src: '小数 必修例題1・確認問題1・確認問題2', name: '丸めた商からもとの整数を探す', skill: ['四捨五入', '範囲'],
  book: { a10: 70, b10: 30, x: 7, y: 15, cut: 0 }, book2: { a10: 35, b10: 28, x: 9, y: 12, cut: 0 },
  pick: r => { const a10 = ri(r, 20, 90), b10 = ri(r, 15, 70), n = ri(r, 15, 150), cut = ri(r, 0, 1); return { a10, b10, x: Math.round(10 * n / a10), y: cut ? Math.floor(10 * n / b10) : Math.round(10 * n / b10), cut }; },
  build({ a10, b10, x, y, cut }){
    const low1 = Q(a10 * (2 * x - 1), 20), hi1 = Q(a10 * (2 * x + 1), 20), low2 = Q(b10 * (cut ? 2 * y : 2 * y - 1), 20), hi2 = Q(b10 * (cut ? 2 * y + 2 : 2 * y + 1), 20), low = Math.max(val(low1), val(low2)), hi = Math.min(val(hi1), val(hi2)), out = nrng(Math.ceil(low), Math.ceil(hi) - 1);
    if(out.length !== 1) return null;
    return { lead: `ある正の整数を${a10 / 10}で割り、商を小数第1位で四捨五入すると${x}です。同じ整数を${b10 / 10}で割った商を${cut ? '小数第1位以下で切り捨てる' : '小数第1位で四捨五入する'}と${y}になります。`, subs: [nsub('もとの整数はいくつですか。', out[0])], steps: [`前半の商は${x - .5}以上${x + .5}未満 → もとの数は${decS(low1)}以上${decS(hi1)}未満`, `後半の商は${cut ? y : y - .5}以上${cut ? y + 1 : y + .5}未満 → もとの数は${decS(low2)}以上${decS(hi2)}未満`, `両方の範囲に入る整数は<b>${out[0]}</b>`] };
  },
};
TPL.dc2 = {
  sec: 'dc', src: '小数 必修例題2・確認問題3', name: '循環する小数を分数にする', skill: ['循環小数', '分数'],
  book: { reps: ['6', '36', '6', '42'], cuts: [0, 0, 3, 40], lens: [0, 0, 1, 2] }, book2: { reps: ['21', '345', '6'], cuts: [0, 0, 62], lens: [0, 0, 2] },
  pick: r => ({ reps: [String(ri(r, 2, 8)), String(ri(r, 11, 88)), String(ri(r, 100, 899))], cuts: [0, 0, ri(r, 1, 8)], lens: [0, 0, 1] }),
  build({ reps, cuts, lens }){
    const vs = reps.map((s, i) => sub(Q(+s, 10 ** s.length - 1), Q(cuts[i], 10 ** lens[i]))); if(vs.some(x => val(x) <= 0 || val(x) >= 1)) return null;
    const texts = reps.map((s, i) => { const L = 10, digits = Math.floor(vs[i].n * 10 ** L / vs[i].d); return '0.' + String(digits).padStart(L, '0') + '…'; });
    return { lead: '小数点以下で同じ並びがいつまでも続きます。各小数を、約分した分数で表しましょう。', subs: vs.map((v, i) => ({ q: `${texts[i]} を分数にしてください。`, a: qH(v), v: val(v) })), steps: vs.map((v, i) => `0.${reps[i].repeat(3)}…は ${frH(+reps[i], 10 ** reps[i].length - 1)}${cuts[i] ? `。そこから${frH(cuts[i], 10 ** lens[i])}を引く` : ' を約分する'} → <b>${qH(v)}</b>`) };
  },
};
TPL.dc3 = {
  sec: 'dc', src: '小数 確認問題4', name: '整数の範囲と各位の数字', skill: ['範囲', '書き出し'],
  book: { d: 7, m: 3, lo: 500, hi: 600 },
  pick: r => ({ d: ri(r, 4, 9), m: ri(r, 2, 5), lo: 50 * ri(r, 6, 12), hi: 50 * ri(r, 13, 18) }),
  build({ d, m, lo, hi }){
    const a = Math.max(10, Math.floor(lo / (d * m)) + 1), b = Math.min(99, Math.ceil(hi / (d * m)) - 1), all = nrng(a, b).map(x => d * x), out = all.filter(x => x % 10 > Math.floor(x / 10) % 10);
    if(!out.length || all.length > 16) return null;
    return { lead: `ある整数を${d}で割ると2桁の整数になります。また、もとの整数の${m}倍は${lo}より大きく${hi}より小さくなります。`, subs: [nsub('もとの整数で、一の位の数字が十の位の数字より大きいものをすべて答えましょう。', out)], steps: [`割った商は${a}〜${b}なので、もとの数は ${all.join('、')}`, `各位の数字を比べる → <b>${out.join('、')}</b>`] };
  },
};
// 分数
function copCount(n){ return nfac(n).reduce((s, [p]) => s / p * (p - 1), n); }
TPL.fr1 = {
  sec: 'fr', src: '分数 必修例題1・確認問題1', name: '既約分数の個数と和', skill: ['互いに素', '対称'],
  book: { n: 360 }, book2: { n: 756 },
  pick: r => ({ n: pick(r, [30, 42, 70, 105, 210]) * ri(r, 2, 15) }),
  build({ n }){
    const count = Math.round(copCount(n));
    return { lead: `分母を${n}にそろえた分数を、分子1から${n}まで順に並べます。`, subs: [nsub('これ以上約分できない分数は何個ですか。', count, '個'), nsub('その分数をすべて足すといくつですか。', count / 2)], steps: [`${n}＝${nft(n)}。分子が${nfac(n).map(x => x[0]).join('、')}のどれとも共通の素因数を持たないものを数える。`, `各素数の倍数を取り除く → ${n}${nfac(n).map(([p]) => `×${frH(p - 1, p)}`).join('')}＝${count}個`, `分子が両端から対応する2つの分数の和は1。${count}÷2＝<b>${count / 2}</b>`] };
  },
};
TPL.fr2 = {
  sec: 'fr', src: '分数 必修例題2・確認問題3', name: '2つの分数の間にある分数', skill: ['範囲', '約分'],
  book: { ln: 1, ld: 4, hn: 7, hd: 8, n1: 20, d2: 54, f: 0 }, book2: { ln: 3, ld: 7, hn: 20, hd: 21, n1: 24, d2: 45, f: 1 },
  pick: r => ({ ln: 1, ld: ri(r, 3, 6), hn: ri(r, 5, 8), hd: 9, n1: ri(r, 12, 30), d2: pick(r, [30, 42, 45, 54, 60, 72]), f: ri(r, 0, 1) }),
  build({ ln, ld, hn, hd, n1, d2, f }){
    const loD = Math.floor(n1 * hd / hn) + 1, hiD = Math.ceil(n1 * ld / ln) - 1, loN = Math.floor(ln * d2 / ld) + 1, hiN = Math.ceil(hn * d2 / hd) - 1;
    const dc = nrng(loD, hiD).filter(d => gcd(d, n1) === 1), nc = nrng(loN, hiN).filter(n => gcd(n, d2) === 1), ans = f ? [hiN - loN + 1, dc.length] : [hiD - loD + 1, nc.length]; if(ans.some(x => x <= 0)) return null;
    return { lead: `${frH(ln, ld)}より大きく、${frH(hn, hd)}より小さい分数を調べます。`, subs: f ? [nsub(`分母が${d2}の分数は何個ですか（約分できるものも含む）。`, ans[0], '個'), nsub(`分子が${n1}の既約分数は何個ですか。`, ans[1], '個')] : [nsub(`分子が${n1}の分数は何個ですか（約分できるものも含む）。`, ans[0], '個'), nsub(`分母が${d2}の既約分数は何個ですか。`, ans[1], '個')], steps: [`分子${n1}にそろえて比べると、分母は${loD}〜${hiD} → ${hiD - loD + 1}個${f ? `。${n1}と互いに素なのは ${dc.join('、')} の${dc.length}個` : ''}`, `分母${d2}にそろえると、分子は${loN}〜${hiN} → ${hiN - loN + 1}個${!f ? `。${d2}と互いに素なのは ${nc.join('、')} の${nc.length}個` : ''}`] };
  },
};
TPL.fr3 = {
  sec: 'fr', src: '分数 確認問題2', name: '等分点で新しく増える点', skill: ['既約分数'],
  book: { n: 120 }, pick: r => ({ n: pick(r, [30, 42, 60, 70, 84, 90, 105, 120, 150, 180, 210, 240, 270, 300, 330]) }),
  build({ n }){
    const ans = Math.round(copCount(n));
    return { lead: `線分を2等分、3等分、…と順に${n}等分までし、端点以外の等分点に印をつけます。同じ位置の印は重ねます。`, subs: [nsub(`${n}等分の段階で、初めて現れる印は何個ですか。`, ans, '個')], steps: [`位置を分数で表す。${n}を分母とする分数が約分できれば、もっと前の段階で同じ位置に印がある。`, `分子と${n}が互いに素なものだけが新しい → ${n}${nfac(n).map(([p]) => `×${frH(p - 1, p)}`).join('')}＝<b>${ans}個</b>`] };
  },
};
// N進数：位取りを通常の整数として計算する。
function baseDigits(n, b){ const a = []; do { a.unshift(n % b); n = Math.floor(n / b); } while(n); return a; }
const baseValue = (s, b) => String(s).split('').reduce((n, c) => n * b + +c, 0);
TPL.nb1 = {
  sec: 'nb', src: 'N進数 必修例題1', name: '3段階のライトで数を表す', skill: ['3進数', '位取り'],
  book: { n: 15, code: 2102 }, pick: r => ({ n: ri(r, 10, 80), code: +Array.from({ length: 4 }, (_, i) => ri(r, i ? 0 : 1, 2)).join('') }),
  build({ n, code }){
    const sym = ['●', '○', '◎'], a = +baseDigits(n, 3).join(''), b = baseValue(code, 3), text = baseDigits(n, 3).join('').padStart(4, '0').split('').map(x => sym[+x]).join('');
    return { lead: `4個のライトを左から並べ、●を0、○を1、◎を2として数を表します。右から順に1、3、9、27の位です。たとえば●●○◎は5を表します。`, subs: [{ q: `${n}を4個の記号で表しましょう。`, a: text, v: a }, nsub(`${String(code).padStart(4, '0').split('').map(x => sym[+x]).join('')}が表す数はいくつですか。`, b)], steps: [`${n}を3で順に割り、余りを逆に読むと${a}。足りない左の位を0にして記号へ置き換える → <b>${text}</b>`, `${String(code).split('').map((c, i, cs) => `${3 ** (cs.length - i - 1)}×${c}`).join('＋')}＝<b>${b}</b>`] };
  },
};
TPL.nb2 = {
  sec: 'nb', src: 'N進数 必修例題2・確認問題2', name: '使える数字を限った桁数と順番', skill: ['N進数', '位取り'],
  book: { b: 5, len: 5, k: 42, f: 0, code: 0, m: 9 }, book2: { b: 4, len: 4, k: 1, f: 1, code: 2020, m: 9 },
  pick: r => { const b = ri(r, 3, 6), len = ri(r, 3, 5), f = ri(r, 0, 1), k = ri(r, 10, 100), code = +baseDigits(b ** (len - 1) + k - 1, b).join(''); return { b, len, k, f, code, m: pick(r, [3, 9]) }; },
  build({ b, len, k, f, code, m }){
    const start = b ** (len - 1), count = (b - 1) * start, kth = +baseDigits(start + k - 1, b).join(''), rank = baseValue(code, b) - start + 1;
    if(k > count || (f && String(code).length !== len) || (f && len > 4)) return null;
    const digitRows = [];
    if(f){ for(let sum = m; sum <= len * (b - 1); sum += m){ let countS = 0; const walk = (s, left, lead) => { if(!left){ if(!s) countS++; return; } for(let d = lead ? 1 : 0; d < b; d++) if(d <= s) walk(s - d, left - 1, false); }; walk(sum, len, true); digitRows.push([sum, countS]); } }
    const mult = digitRows.reduce((s, x) => s + x[1], 0);
    return { lead: `数字0〜${b - 1}だけを使った${len}桁の整数を、小さい順に並べます。同じ数字は繰り返し使えます。`, subs: f ? [nsub(`${code}は左から何番目ですか。`, rank, '番目'), nsub(`${m}の倍数は全部で何個ありますか。`, mult, '個')] : [nsub('整数は全部で何個ですか。', count, '個'), nsub(`左から${k}番目の数はいくつですか。`, kth)], steps: [`${b}進数の並びと同じ。先頭は${b - 1}通り、残りはそれぞれ${b}通り → ${(Array(len - 1).fill(b)).join('×')}×${b - 1}＝${count}個`, f ? `${code}を位取りで読むと${baseValue(code, b)}。最初の数は${start}に当たる → ${baseValue(code, b)}−${start}＋1＝${rank}番目` : `${start}＋${k}−1＝${start + k - 1}を${b}進数に直す → <b>${kth}</b>`, ...(f ? [`各桁の和が${m}の倍数となる並べ方を、先頭の0を除いて数える。`, ntbl(['桁の和', '並べ方'], digitRows), `合計<b>${mult}個</b>`] : [])] };
  },
};
TPL.nb3 = {
  sec: 'nb', src: 'N進数 必修例題3・確認問題3・確認問題4', name: '数字を抜いた番号と順位', skill: ['N進数', '対応表'],
  book: { digits: '01235678', k: 85, code: 378, limit: 9999, f: 0 }, book2: { digits: '01234689', k: 143, code: 419, limit: 500, f: 0 },
  pick: r => { const digits = pick(r, ['01235678', '01234689', '0135', '01246', '01256789']), b = digits.length, k = ri(r, 30, 200), rank = ri(r, 40, 250); return { digits, k, code: +baseDigits(rank, b).map(x => digits[x]).join(''), limit: 9999, f: digits === '0135' ? 1 : 0 }; },
  build({ digits, k, code, limit, f }){
    const b = digits.length, a = +baseDigits(k, b).map(x => digits[x]).join(''), ds = String(code).split('').map(c => digits.indexOf(c)); if(ds.includes(-1) || a > limit || code > limit) return null;
    const rank = ds.reduce((s, x) => s * b + x, 0);
    return { lead: `1〜${limit}の整数から、数字${digits.split('').join('、')}だけで書けるものを取り出し、小さい順に並べます。`, subs: f ? [nsub(`${code}は何番目ですか。`, rank, '番目'), nsub(`${k}番目の数はいくつですか。`, a)] : [nsub(`${k}番目の数はいくつですか。`, a), nsub(`${code}は何番目ですか。`, rank, '番目')], steps: [ntbl(['普通の' + b + '進数', ...nrng(0, b - 1)], [['番号の数字', ...digits.split('')]]), `${k}を${b}進数にすると${baseDigits(k, b).join('')}。対応表で置き換える → <b>${a}</b>`, `${code}を対応表で戻すと${ds.join('')}。位取りで ${ds.map((x, i) => `${b ** (ds.length - i - 1)}×${x}`).join('＋')}＝<b>${rank}番目</b>`] };
  },
};

/* ════════ 規則性 ════════ */
const triN = n => n * (n + 1) / 2;
const cmLen = n => n >= 100 ? `${Math.floor(n / 100)}m${n % 100 ? n % 100 + 'cm' : ''}` : `${n}cm`;
TPL.ue1 = {
  sec: 'ue', src: '植木算 必修例題1・確認問題1', name: '輪のくさりの長さと周期', skill: ['植木算', '周期'],
  book: { t: 1, a: 9, b: 14, na: 7, nb: 10, ma: 9, mc: 6, length: 155, pat: 'ABC', total: 259 },
  book2: { t: 1, a: 10, b: 16, na: 10, nb: 12, ma: 8, mc: 6, length: 210, pat: 'ABCB', total: 468 },
  pick: r => {
    const t = ri(r, 1, 2), a = ri(r, 7, 12) + 2 * t, b = ri(r, 13, 18) + 2 * t, c = ri(r, 19, 26) + 2 * t, ma = ri(r, 5, 12), mc = ri(r, 4, 9), pat = pick(r, ['ABC', 'ABCB']), cnt = ri(r, 5, 12) * pat.length + ri(r, 1, pat.length - 1), ds = { A: a, B: b, C: c };
    return { t, a, b, na: ri(r, 5, 12), nb: ri(r, 6, 15), ma, mc, length: (a - 2 * t) * ma + (c - 2 * t) * mc + 2 * t, pat, total: nrng(0, cnt - 1).reduce((s, i) => s + ds[pat[i % pat.length]] - 2 * t, 2 * t) };
  },
  build({ t, a, b, na, nb, ma, mc, length, pat, total }){
    const ia = a - 2 * t, ib = b - 2 * t, ic = (length - 2 * t - ma * ia) / mc, c = ic + 2 * t, first = ia * na + ib * nb + 2 * t;
    if(ic <= 0 || !Number.isInteger(ic) || new Set([a, b, c]).size < 3) return null;
    const ds = { A: ia, B: ib, C: ic }, cyc = pat.split('').reduce((s, k) => s + ds[k], 0), q = Math.floor((total - 2 * t) / cyc), rem = (total - 2 * t) % cyc;
    let sum = 0, extraB = 0, used = 0; for(const k of pat){ if(sum === rem) break; sum += ds[k]; used++; if(k === 'B') extraB++; }
    if(sum !== rem || q < 1) return null;
    const countB = q * pat.split('').filter(k => k === 'B').length + extraB;
    return { lead: `太さ${t}cmの輪A・B・Cをつないで、まっすぐ伸ばしたくさりを考えます。Aの外径は${a}cm、Bの外径は${b}cmです。`,
      subs: [{ q: `Aを${na}個、Bを${nb}個つないだ長さは何m何cmですか。`, a: cmLen(first), v: first }, nsub(`Aを${ma}個、Cを${mc}個つないだ長さが${length}cmなら、Cの外径は何cmですか。`, c, 'cm'), nsub(`${pat.split('').join('→')}を繰り返す順につないで${total}cmになったとき、Bは何個ありますか。`, countB, '個')],
      steps: [`輪を${na + nb}個つなぐと、つなぎ目は${na + nb - 1}か所。1か所で太さの2倍が重なる → ${a}×${na}＋${b}×${nb}−${2 * t}×${na + nb - 1}＝<b>${cmLen(first)}</b>`, `内径で考えると、全体は「内径の和＋${2 * t}cm」。Cの内径は (${length}−${2 * t}−${ia}×${ma})÷${mc}＝${ic}cm → 外径は<b>${c}cm</b>`, `1周期の内径の和は${cyc}cm。(${total}−${2 * t})÷${cyc}＝${q}あまり${rem}。余りは${used}個分 → Bは<b>${countB}個</b>`] };
  },
};
TPL.ue2 = {
  sec: 'ue', src: '植木算 必修例題2', name: '紙を重ねて作る最小の正方形', skill: ['植木算', '公倍数'],
  book: { a: 11, b: 13, t: 1 }, pick: r => ({ a: ri(r, 5, 15), b: ri(r, 7, 20), t: ri(r, 1, 2) }),
  build({ a, b, t }){
    if(a === b) return null; const x = a - t, y = b - t, L = lcm(x, y), ans = L + t;
    return { lead: `縦${a}cm、横${b}cmの紙を、同じ向きのまま縦横に重ねて1枚の正方形を作ります。紙をつなぐ部分は、どこも幅${t}cm重ねます。`, subs: [nsub('できるだけ小さく作ると、正方形の1辺は何cmですか。', ans, 'cm')], steps: [`最後の紙の先の${t}cmをいったん除くと、縦は${a}−${t}＝${x}cm、横は${b}−${t}＝${y}cmずつ増える。`, `同じ長さになる最小の値は最小公倍数の${L}cm`, `最後の${t}cmを戻す → ${L}＋${t}＝<b>${ans}cm</b>`] };
  },
};
TPL.ue3 = {
  sec: 'ue', src: '植木算 確認問題2', name: '重ねた正方形の紙と面積の最大・最小', skill: ['植木算', '約数'],
  book: { side: 5, t: 1, n: 144, rows: 4 },
  pick: r => { const k = ri(r, 6, 16), n = k * k; return { side: ri(r, 4, 9), t: ri(r, 1, 2), n, rows: pick(r, nds(n).filter(x => x > 1 && x < k)) }; },
  build({ side, t, n, rows }){
    if(!rows || n % rows || !Number.isInteger(Math.sqrt(n))) return null;
    const u = side - t, cols = n / rows, h = rows * u + t, w = cols * u + t, k = Math.sqrt(n), max = side * (n * u + t), min = (k * u + t) ** 2;
    return { lead: `1辺${side}cmの正方形の紙${n}枚を、縦横に並べて1つの長方形にします。隣り合う紙は幅${t}cmずつ重ね、すべての紙を使います。`, subs: [nsub(`縦${rows}枚、横${cols}枚なら、面積は何cm²ですか。`, h * w, 'cm²'), nsub('最大の面積と最小の面積の差は何cm²ですか。', max - min, 'cm²')], steps: [`1枚増えると${u}cm伸びる。縦 ${u}×${rows}＋${t}＝${h}cm、横 ${u}×${cols}＋${t}＝${w}cm → <b>${h * w}cm²</b>`, `最大は1列：${side}×${n * u + t}＝${max}cm²。最小は縦横${k}枚の正方形：${k * u + t}×${k * u + t}＝${min}cm²`, `差は ${max}−${min}＝<b>${max - min}cm²</b>`] };
  },
};
// 周期算
function bottleTotal(n, a, b){ return n < a ? n : n + b * Math.floor((n - b) / (a - b)); }
TPL.cy1 = {
  sec: 'cy', src: '周期算 必修例題1・確認問題1', name: '空き瓶を交換して飲める本数', skill: ['周期'],
  book: { a: 5, b: 2, n: 100, target: 200 }, book2: { a: 3, b: 1, n: 30, target: 100 },
  pick: r => { const b = ri(r, 1, 3); return { a: b + ri(r, 2, 5), b, n: ri(r, 20, 120), target: ri(r, 100, 250) }; },
  build({ a, b, n, target }){
    const U = target - b, q = Math.floor(U / a), rem = U % a, buy = target < a ? target : b + q * (a - b) + Math.min(rem, a - b), out = bottleTotal(n, a, b), exchanges = Math.floor((n - b) / (a - b));
    return { lead: `空き瓶${a}本で、新しい飲み物${b}本をもらえます。もらった分も飲んで、空き瓶が足りなくなるまで交換します。瓶を借りることはできません。`, subs: [nsub(`${n}本買ったとき、合計何本飲めますか。`, out, '本'), nsub(`${target}本以上飲むには、少なくとも何本買えばよいですか。`, buy, '本')], steps: [`最初は空き瓶${a}本が必要。交換した${b}本を飲むと瓶が戻るため、2回目以降は${a - b}本分ずつの購入で次の交換につながる。`, `交換は (${n}−${a})÷${a - b} の商に1を足した${exchanges}回 → ${n}＋${b}×${exchanges}＝<b>${out}本</b>`, `周期をもとに必要な購入本数を求めると${buy}本。${buy - 1}本では${bottleTotal(buy - 1, a, b)}本、${buy}本では${bottleTotal(buy, a, b)}本飲める → 最少は<b>${buy}本</b>`] };
  },
};
const weekJ = ['月', '火', '水', '木', '金', '土', '日'];
function workOffset(n, w, skip){ const p = 7 - skip.length, q = Math.floor((n - 1) / p); let left = (n - 1) % p, day = 7 * q; for(;; day++) if(!skip.includes((w + day) % 7)){ if(left === 0) return day; left--; } }
function dateJ(month, offset, w){ let day = 1 + offset; while(day > ([4, 6, 9, 11].includes(month) ? 30 : 31)){ day -= [4, 6, 9, 11].includes(month) ? 30 : 31; month++; } return `${month}月${day}日${weekJ[(w + offset) % 7]}曜日`; }
TPL.cy2 = {
  sec: 'cy', src: '周期算 必修例題2・確認問題2', name: '休みのある当番と日付', skill: ['周期', '公倍数'],
  book: { N: 40, p: 6, person: 31, turn: 2, w: 0, skip: [6] }, book2: { N: 36, p: 8, person: 26, turn: 5, w: 2, skip: [5, 6] },
  pick: r => { const N = ri(r, 25, 45), p = ri(r, 4, 9); return { N, p, person: ri(r, 1, N), turn: ri(r, 2, 5), w: ri(r, 0, 4), skip: r() < .5 ? [6] : [5, 6] }; },
  build({ N, p, person, turn, w, skip }){
    const pos = N * (turn - 1) + person, ith = Math.ceil(pos / p), back = lcm(N, p) / p + 1, d1 = workOffset(ith, w, skip), d2 = workOffset(back, w, skip);
    return { lead: `9月1日${weekJ[w]}曜日から、${N}人が番号順に毎回${p}人ずつ当番をします。${skip.map(x => weekJ[x] + '曜日').join('と')}は休み、${N}番の次は1番へ戻ります。`, subs: [{ q: `${person}番の人の${turn}回目の当番は何月何日の何曜日ですか。`, a: dateJ(9, d1, w), v: d1 }, { q: `最初の1〜${p}番の人が、次に同じ組で当番になる日はいつですか。`, a: dateJ(9, d2, w), v: d2 }], steps: [`${turn}回目の${person}番は、のべ ${N}×${turn - 1}＋${person}＝${pos}人目 → ${Math.ceil(pos / p)}回目の当番`, `1週間に${7 - skip.length}回。休みを除いて${ith}回目の日は<b>${dateJ(9, d1, w)}</b>`, `最初の組に戻るには、のべ人数が${N}と${p}の公倍数になる → ${lcm(N, p)}÷${p}＋1＝${back}回目 → <b>${dateJ(9, d2, w)}</b>`] };
  },
};
TPL.cy3 = {
  sec: 'cy', src: '周期算 確認問題3', name: '当番の回数から日付・指定日の班', skill: ['周期'],
  book: { N: 56, p: 10, person: 13, turn: 4, offset: 38 },
  pick: r => { const N = ri(r, 35, 65); return { N, p: ri(r, 5, 12), person: ri(r, 1, N), turn: ri(r, 2, 5), offset: pick(r, nrng(25, 50).filter(d => (4 + d) % 7 !== 6)) }; },
  build({ N, p, person, turn, offset }){
    const ith = Math.ceil((N * (turn - 1) + person) / p), d = workOffset(ith, 4, [6]), days = offset + 1, work = Math.floor(days / 7) * 6 + nrng(0, days % 7 - 1).filter(i => (4 + i) % 7 !== 6).length, start = ((work - 1) * p) % N + 1, end = (work * p - 1) % N + 1;
    return { lead: `4月1日金曜日から、${N}人が1番から順に${p}人ずつ当番をします。日曜日は休み、${N}番まで進んだら1番へ戻ります。`, subs: [{ q: `${person}番が${turn}回目の当番になる日は何月何日ですか。`, a: dateJ(4, d, 4).replace(/[月火水木金土日]曜日$/, ''), v: d }, { q: `${dateJ(4, offset, 4)}の当番は、何番から何番までですか。`, a: `${start}番から${end}番まで${end < start ? '（途中で1番へ戻る）' : ''}`, v: [start, end] }], steps: [`のべ ${N}×${turn - 1}＋${person}＝${N * (turn - 1) + person}人目 → ${ith}回目の当番 → <b>${dateJ(4, d, 4)}</b>`, `指定日まで${days}日。その中の日曜日を引くと当番は${work}回。前日までの${(work - 1) * p}人分を${N}で割った余りから続ける。`, `<b>${start}番から${end}番まで</b>`] };
  },
};
// 数列①
TPL.sq1 = {
  sec: 's1', src: '数列① 必修例題1・確認問題1', name: '足す記号が抜けた等差数列', skill: ['等差数列', '位取り'],
  book: { a: 11, b: 99, d: 2, wrong: 7920 }, book2: { a: 10, b: 98, d: 2, wrong: 5796 },
  pick: r => { const a = ri(r, 10, 30), d = ri(r, 2, 4), n = ri(r, 12, Math.floor((99 - a) / d)), b = a + d * (n - 1), x = a + d * ri(r, 1, n - 2); return { a, b, d, wrong: (a + b) * n / 2 + 99 * x }; },
  build({ a, b, d, wrong }){
    const n = (b - a) / d + 1, sum = (a + b) * n / 2, x = (wrong - sum) / 99, y = x + d; if(!Number.isInteger(x) || x < a || y > b || (x - a) % d) return null;
    return { lead: `${a}から${b}まで${d}ずつ増える整数を、すべて足す式を作りました。隣り合う2数の間の「＋」を1つ落とし、2つを続けた4桁の整数として計算したら${wrong}になりました。`, subs: [nsub('つなげてしまった2数を、小さい順に答えましょう。', [x, y])], steps: [`数の個数：(${b}−${a})÷${d}＋1＝${n}個。正しい和：(${a}＋${b})×${n}÷2＝${sum}`, `2数をつなぐと、前の2桁の数だけ100倍になる → 正しい計算との差は前の数の99倍`, `(${wrong}−${sum})÷99＝${x} → <b>${x}と${y}</b>`] };
  },
};
TPL.sq2 = {
  sec: 's1', src: '数列① 必修例題2', name: '直線で円を分ける部分の数', skill: ['階差', '表'],
  book: { n: 10 }, pick: r => ({ n: ri(r, 6, 25) }),
  build({ n }){ const a = 1 + triN(n); return { lead: `円の紙に${n}本の直線を引きます。部分の数が最も多くなるよう、すべての線が円の中で交わり、3本が1点に集まらないようにします。`, subs: [nsub('紙は最大でいくつの部分に分かれますか。', a, '個')], steps: ['線が0、1、2、3本のとき、部分は1、2、4、7個。新しい線は、それまでの線との交点で区切られる。', `${n}本目で${n}個増える → 1＋(1＋2＋…＋${n})＝1＋${n}×${n + 1}÷2＝<b>${a}個</b>`] }; },
};
TPL.sq3 = {
  sec: 's1', src: '数列① 必修例題3・確認問題3', name: '等差と奇数ずつ増える2つの数列', skill: ['等差数列', '階差'],
  book: { b: 71, d: 3, c: 3, n: 25, m: 19 }, book2: { b: 51, d: 2, c: 2, n: 25, m: 18 },
  pick: r => ({ b: ri(r, 20, 90), d: ri(r, 2, 6), c: ri(r, 2, 10), n: ri(r, 15, 40), m: ri(r, 10, 30) }),
  build({ b, d, c, n, m }){
    const v = b + d * (n - 1), sum = (b + v) * n / 2, z = c + (m - 1) ** 2;
    return { lead: `B列は${b}から${d}ずつ増え、C列は${c}から、1、3、5、7、…と続く奇数を順に足して作ります。`, subs: [nsub(`B列の${n}番目はいくつですか。`, v), nsub(`B列の最初から${n}番目までの和はいくつですか。`, sum), nsub(`C列の${m}番目はいくつですか。`, z)], steps: [`B列：${b}＋${d}×(${n}−1)＝${v}`, `和：(${b}＋${v})×${n}÷2＝<b>${sum}</b>`, `C列は奇数を${m - 1}個足す。1から最初の${m - 1}個の奇数の和は${m - 1}×${m - 1} → ${c}＋${(m - 1) ** 2}＝<b>${z}</b>`] };
  },
};
TPL.sq4 = {
  sec: 's1', src: '数列① 確認問題2', name: '頂点から引く直線と三角形', skill: ['三角数', '表'],
  book: { n: 3, target: 45 }, pick: r => ({ n: ri(r, 3, 10), target: triN(ri(r, 6, 18)) }),
  build({ n, target }){
    const x = Math.round((Math.sqrt(8 * target + 1) - 1) / 2) - 1, ans = triN(n + 1); if(triN(x + 1) !== target) return null;
    return { lead: '三角形ABCの頂点Aから、辺BCの内部へ直線を引きます。直線の行き先はすべて異なる点にし、大小すべての三角形を数えます。', subs: [nsub(`直線を${n}本引くと三角形は何個できますか。`, ans, '個'), nsub(`三角形が${target}個になるとき、内部へ引いた直線は何本ですか。`, x, '本')], steps: ['内部の線が0、1、2本なら、三角形は1、3、6個。1本増えるたびに、増える個数も1ずつ大きくなる。', `${n}本では 1＋2＋…＋${n + 1}＝<b>${ans}個</b>`, `${target}＝1＋2＋…＋${x + 1} → 内部の線は ${x + 1}−1＝<b>${x}本</b>`] };
  },
};
// 数列②：群の長さと群の中の順番。
function descAt(start, k){ let n = start; while((start + n) * (n - start + 1) / 2 < k) n++; const before = (start + n - 1) * (n - start) / 2; return { n, j: k - before, v: n - (k - before) + 1 }; }
TPL.gs1 = {
  sec: 's2', src: '数列② 必修例題1', name: '1ずつ長くなる降順の群', skill: ['群数列'],
  book: { start: 3, k: 30, x: 15, times: 2 }, pick: r => ({ start: ri(r, 2, 5), k: ri(r, 30, 180), x: ri(r, 10, 25), times: ri(r, 2, 5) }),
  build({ start, k, x, times }){
    const z = descAt(start, k), n = x + times - 1, rank = (start + n - 1) * (n - start) / 2 + times;
    return { lead: `${nrng(start, start + 2).map(n => nrng(1, n).reverse().join('、')).join(' ／ ')} ／ … のように、群の最初の数を1ずつ増やし、1まで降順に並べます。`, subs: [nsub(`最初から${k}番目の数はいくつですか。`, z.v), nsub(`${x}が${times}回目に現れるのは、最初から何番目ですか。`, rank, '番目')], steps: [`長さ${start}から${z.n - 1}までの群で${k - z.j}個。${k}番目は長さ${z.n}の群の${z.j}番目 → <b>${z.v}</b>`, `${x}が${times}回目に出るのは長さ${n}の群の${times}番目 → (${start}＋${n - 1})×${n - start}÷2＋${times}＝<b>${rank}番目</b>`] };
  },
};
TPL.gs2 = {
  sec: 's2', src: '数列② 必修例題2', name: '分母が増える分数の群と和', skill: ['群数列', '分数'],
  book: { k: 50, d: 3, times: 4 }, pick: r => ({ k: ri(r, 30, 150), d: ri(r, 3, 6), times: ri(r, 2, 5) }),
  build({ k, d, times }){
    const z = descAt(2, k), v = Q(z.v, z.n), n = d * times, j = n - times + 1, rank = triN(n - 1) - 1 + j, prev = Q((3 + n) * (n - 2), 4), tail = Q((n + times) * j, 2 * n), sum = add(prev, tail);
    return { lead: '分母2、3、4、…の順に群を作り、それぞれ分子を分母と同じ数から1まで減らして並べます。約分して書くと、1、1/2 ／ 1、2/3、1/3 ／ 1、3/4、1/2、1/4 ／ …となります。', subs: [{ q: `${k}番目の数はいくつですか。`, a: qH(v), v: val(v) }, nsub(`${frH(1, d)}が${times}回目に現れるのは何番目ですか。`, rank, '番目'), { q: '最初から、その数までの和はいくつですか。', a: qH(sum), v: val(sum) }], steps: [`${k}番目は分母${z.n}の群の${z.j}番目 → <b>${qH(v)}</b>`, `${frH(1, d)}の${times}回目は${frH(times, n)}。分母${n}の群の${j}番目 → ${triN(n - 1) - 1}＋${j}＝${rank}番目`, `1群の和は3/2、2、5/2、…と1/2ずつ増える。直前までの和 (${qH(Q(3, 2))}＋${qH(Q(n, 2))})×${n - 2}÷2＝${qH(prev)}`, `最後の群は${n}/${n}から${times}/${n}までの${j}個 → ${qH(tail)}。合計<b>${qH(sum)}</b>`] };
  },
};
TPL.gs3 = {
  sec: 's2', src: '数列② 必修例題3・確認問題3', name: '倍数を選ぶ数列・除く数列', skill: ['周期', '群数列'],
  book: { a: 3, b: 4, n: 100, k: 25, exclude: 0 }, book2: { a: 3, b: 5, n: 99, k: 85, exclude: 1 },
  pick: r => ({ a: ri(r, 3, 6), b: ri(r, 4, 9), n: ri(r, 80, 200), k: ri(r, 20, 100), exclude: ri(r, 0, 1) }),
  build({ a, b, n, k, exclude }){
    if(a === b) return null; const L = lcm(a, b), ns = nrng(1, L).filter(x => exclude ? x % a !== 0 && x % b !== 0 : x % a === 0 || x % b === 0), size = ns.length, q = Math.floor((k - 1) / size), rem = (k - 1) % size, kth = q * L + ns[rem], count = Math.floor(n / L) * size + ns.filter(x => x <= n % L).length;
    const full = q * ns.reduce((s, x) => s + x, 0) + L * size * q * (q - 1) / 2, tail = ns.slice(0, rem + 1).reduce((s, x) => s + x + q * L, 0);
    if(!exclude && kth > n) return null;
    return { lead: `正の整数を小さい順に調べ、${exclude ? `${a}の倍数と${b}の倍数を除いた数` : `${a}または${b}の倍数`}だけを並べます。重なる数は1回だけ書きます。`, subs: [nsub(`${n}以下の数は全部で何個並びますか。`, count, '個'), nsub(`${k}番目の数はいくつですか。`, kth), ...(!exclude ? [nsub(`最初から${k}番目までの和はいくつですか。`, full + tail)] : [])], steps: [`最小公倍数${L}を1周期とする。最初の周期は ${ns.join('、')} の${size}個。`, `${n}÷${L}＝${Math.floor(n / L)}あまり${n % L} → <b>${count}個</b>`, `${k}番目は${q + 1}周期目の${rem + 1}番目 → ${q}×${L}＋${ns[rem]}＝<b>${kth}</b>`, ...(!exclude ? [`群の和は毎回${L * size}ずつ増える。完全な${q}周期の和は${full}、残りは${tail} → <b>${full + tail}</b>`] : [])] };
  },
};
TPL.gs4 = {
  sec: 's2', src: '数列② 確認問題1', name: '山型の群数列と出現回数', skill: ['群数列', '平方数'],
  book: { n: 100, x: 3, k: 1000 }, pick: r => ({ n: ri(r, 80, 300), x: ri(r, 2, 6), k: ri(r, 400, 1800) }),
  build({ n, x, k }){
    const g = Math.ceil(Math.sqrt(n)), j = n - (g - 1) ** 2, full = Math.max(0, 2 * (g - 1 - x) + 1), tail = (x <= g && x <= j ? 1 : 0) + (x < g && 2 * g - x <= j ? 1 : 0), h = Math.ceil(Math.sqrt(k)), pos = k - (h - 1) ** 2, v = pos <= h ? pos : 2 * h - pos;
    return { lead: '1 ／ 1、2、1 ／ 1、2、3、2、1 ／ … のように、1から群の番号まで上がり、再び1まで下がる山型の群を続けます。', subs: [nsub(`最初の${n}個までに、${x}は何回現れますか。`, full + tail, '回'), nsub(`${k}番目の数はいくつですか。`, v)], steps: [`群の長さは1、3、5、…なので、${g - 1}群までで${(g - 1) ** 2}個。${n}個目は${g}群の${j}番目。`, `${x}は${x}群で1回、その後の完成した群で2回ずつ。最後の途中の群では${tail}回 → <b>${full + tail}回</b>`, `${k}番目は${h}群の${pos}番目。${pos <= h ? '上り側' : '下り側'}なので<b>${v}</b>`] };
  },
};
TPL.gs5 = {
  sec: 's2', src: '数列② 確認問題2', name: '分子と分母の和で分ける群', skill: ['群数列', '三角数'],
  book: { a: 6, b: 7, k: 83 }, pick: r => ({ a: ri(r, 3, 12), b: ri(r, 4, 13), k: ri(r, 40, 200) }),
  build({ a, b, k }){
    const g = a + b - 1, rank = triN(g - 1) + a, h = Math.ceil((Math.sqrt(8 * k + 1) - 1) / 2), j = k - triN(h - 1), v = Q(j, h + 1 - j);
    return { lead: '約分する前の分子・分母の和が2、3、4、…となる群を作ります。各群では分子を1から増やします。並びは1/1 ／ 1/2、2/1 ／ 1/3、2/2、3/1 ／ …です。', subs: [nsub(`約分前の${frH(a, b)}は何番目ですか。`, rank, '番目'), { q: `${k}番目の分数を約分して答えましょう。`, a: qH(v), v: val(v) }], steps: [`${a}＋${b}＝${a + b} → 第${g}群の${a}番目。前の群まで ${g - 1}×${g}÷2＝${triN(g - 1)}個 → <b>${rank}番目</b>`, `${triN(h - 1)}＜${k}≦${triN(h)} → 第${h}群の${j}番目。分子${j}、分母${h + 1 - j} → <b>${qH(v)}</b>`] };
  },
};
// 段階を追って調べる問題
function stepWays(n, max){ const a = [1]; for(let i = 1; i <= n; i++) a[i] = nrng(1, max).reduce((s, k) => s + (a[i - k] || 0), 0); return a; }
TPL.dp1 = {
  sec: 'dp', src: '段階を追って調べる問題 必修例題1・確認問題2', name: '階段の上り方と踏まない段', skill: ['表', '場合分け'],
  book: { n: 10, f: 0, bad: 0 }, book2: { n: 9, f: 1, bad: 6 },
  pick: r => { const n = ri(r, 7, 13); return { n, f: ri(r, 0, 1), bad: ri(r, 3, n - 2) }; },
  build({ n, f, bad }){
    const a = stepWays(n, 2), b = stepWays(n, 3), avoid = b[n] - b[bad] * b[n - bad];
    return { lead: `${n}段の階段の下から上まで進みます。途中で下がることはありません。`, subs: f ? [nsub('1歩で1・2・3段進めるとき、上り方は何通りですか。', b[n], '通り'), nsub(`さらに${bad}段目を踏まないときは何通りですか。`, avoid, '通り')] : [nsub('1歩で1段か2段進めるときは何通りですか。', a[n], '通り'), nsub('1歩で1・2・3段進めるときは何通りですか。', b[n], '通り')], steps: ['各段に着く方法は、最後の1歩の直前にいた段の方法を足して求める。床から床へは1通りとする。', ntbl(['段', ...nrng(1, n)], f ? [['1・2・3段', ...b.slice(1)]] : [['1・2段', ...a.slice(1)], ['1・2・3段', ...b.slice(1)]]), ...(f ? [`${bad}段目を踏む方法は、そこまで${b[bad]}通り×そこから先${b[n - bad]}通り。全体から引く → ${b[n]}−${b[bad]}×${b[n - bad]}＝<b>${avoid}通り</b>`] : [])] };
  },
};
function inverseOps(k){ let a = [1], all = [a]; for(let i = 1; i <= k; i++){ const next = []; for(const n of a){ next.push(n * 2); if(n % 2 === 0 && n > 2) next.push(n - 1); } a = next.sort((x, y) => x - y); all.push(a); } return all; }
TPL.dp2 = {
  sec: 'dp', src: '段階を追って調べる問題 必修例題2', name: '偶数は半分・奇数は1を足す操作', skill: ['逆から考える', '表'],
  book: { x: 15, k: 6, oddk: 8 }, pick: r => ({ x: ri(r, 10, 100), k: ri(r, 5, 9), oddk: ri(r, 6, 11) }),
  build({ x, k, oddk }){
    const all = inverseOps(Math.max(oddk, k, 15)), count = all.findIndex(a => a.includes(x)); if(count < 0) return null;
    const odd = all[oddk].filter(v => v % 2).length, diff = all[k].length - all[k - 1].length;
    return { lead: '正の整数が1になるまで、偶数なら2で割り、奇数なら1を足す操作をします。1になったら止めます。', subs: [nsub(`${x}から始めると何回操作しますか。`, count, '回'), nsub(`ちょうど${k}回必要な数は、${k - 1}回必要な数より何個多いですか。`, diff, '個'), nsub(`ちょうど${oddk}回必要な整数のうち、奇数は何個ですか。`, odd, '個')], steps: [`1から逆にたどる。前の数は2倍した数。また、偶数で2より大きい数なら1を引いた数も候補になる。`, `${x}は逆向きの${count}段階目に現れる → <b>${count}回</b>`, ntbl(['操作回数', ...nrng(1, Math.max(k, oddk))], [['全部の個数', ...all.slice(1, Math.max(k, oddk) + 1).map(a => a.length)], ['奇数の個数', ...all.slice(1, Math.max(k, oddk) + 1).map(a => a.filter(v => v % 2).length)]]), `${all[k].length}−${all[k - 1].length}＝<b>${diff}個</b>。奇数は表より<b>${odd}個</b>`] };
  },
};
TPL.dp3 = {
  sec: 'dp', src: '段階を追って調べる問題 必修例題3・確認問題3', name: '3種類の細胞の増え方', skill: ['表'],
  book: { f: 0, a: 1, b: 1, c: 1, n: 4, m: 4 }, book2: { f: 1, a: 1, b: 2, c: 3, n: 5, m: 7 },
  pick: r => ({ f: ri(r, 0, 1), a: ri(r, 1, 4), b: ri(r, 1, 4), c: ri(r, 1, 4), n: ri(r, 3, 6), m: ri(r, 5, 8) }),
  build({ f, a, b, c, n, m }){
    const table = [[a, b, c]]; for(let t = 1; t <= Math.max(n, m); t++){ const [A, B, C] = table[t - 1]; table.push(f ? [A + C, A, A + B] : [A + B + C, A + C, A + B]); }
    const total = table[n].reduce((s, x) => s + x, 0);
    return { lead: `1分ごとに、AはA・B・Cを1個ずつ作り、${f ? 'BはC1個、CはA1個に変わります' : 'BはA・Cを1個ずつ、CはA・Bを1個ずつ作ります'}。もとの細胞は残らず、できた細胞すべてが次の1分にも同じ規則で変化します。初めはA${a}個、B${b}個、C${c}個です。`, subs: [nsub(`${n}分後の細胞の合計は何個ですか。`, total, '個'), ...(f ? [nsub(`${m}分後のAは何個ですか。`, table[m][0], '個')] : [])], steps: [`次のAは${f ? '前のAとC' : '前のA・B・C'}の合計、次のBは${f ? '前のA' : '前のAとC'}、次のCは前のAとBの合計。`, ntbl(['分後', ...nrng(0, Math.max(n, m))], [0, 1, 2].map((i) => ['ABC'[i], ...table.map(t => t[i])]).concat([['合計', ...table.map(t => t.reduce((s, x) => s + x, 0))]]))] };
  },
};
TPL.dp4 = {
  sec: 'dp', src: '段階を追って調べる問題 確認問題1', name: '2対1のタイルを並べる', skill: ['表', '場合分け'],
  book: { n: 5, h: 4 }, pick: r => ({ n: ri(r, 5, 13), h: 2 * ri(r, 1, 4) }),
  build({ n, h }){ const a = stepWays(n, 2); return { lead: `縦${h}cm、横${h / 2}cmのタイル${n}枚を、回転してもよいものとして、すき間なく縦${h}cm、横${n * h / 2}cmの長方形に敷きます。`, subs: [nsub('タイルの並べ方は何通りですか。', a[n], '通り')], steps: ['左端を縦1枚で埋めるか、横2枚で埋めるかに分ける。残りはそれぞれ1枚少ない場合、2枚少ない場合と同じ。', ntbl(['枚数', ...nrng(1, n)], [['並べ方', ...a.slice(1)]]), `答えは<b>${a[n]}通り</b>`] }; },
};
// 数表：問題には最初の部分を示し、解説では群の形を使う。
function squareVal(r, c){ const n = Math.max(r, c); return n % 2 ? (r === n ? (n - 1) ** 2 + c - 1 : n * n - r) : (c === n ? (n - 1) ** 2 + r - 1 : n * n - c); }
function squarePos(v){ const n = Math.floor(Math.sqrt(v)) + 1, j = v - (n - 1) ** 2; return n % 2 ? (j < n ? [n, j + 1] : [2 * n - 1 - j, n]) : (j < n ? [j + 1, n] : [n, 2 * n - 1 - j]); }
function gridFig(fn){ return ntbl(['行＼列', 1, 2, 3, 4, 5], nrng(1, 5).map(r => [r, ...nrng(1, 5).map(c => fn(r, c))])); }
const rcSub = (q, v) => ({ q, a: `${v[0]}行${v[1]}列`, v });
TPL.hy1 = {
  sec: 'hy', src: '数表 必修例題1・確認問題2', name: '正方形に折り返す数表', skill: ['数表', '平方数'],
  book: { f: 0, r1: 11, c1: 1, r2: 13, c2: 16, v: 393 }, book2: { f: 1, r1: 6, c1: 6, r2: 3, c2: 8, v: 853 },
  pick: r => { const f = ri(r, 0, 1); return { f, r1: ri(r, 5, 20), c1: ri(r, 1, 15), r2: ri(r, 4, 20), c2: ri(r, 5, 22), v: f ? 2 * ri(r, 80, 500) + 1 : ri(r, 80, 500) }; },
  build({ f, r1, c1, r2, c2, v }){
    const fn = (r, c) => f ? 2 * squareVal(r, c) + 1 : squareVal(r, c), pos = squarePos(f ? (v - 1) / 2 : v);
    return { lead: `${f ? '1から始まる奇数' : '0から始まる整数'}を、下の表のように正方形の外側へ折り返しながら並べ続けます。`, fig: gridFig(fn), subs: [nsub(`${r1}行${c1}列の数はいくつですか。`, fn(r1, c1)), nsub(`${r2}行${c2}列の数はいくつですか。`, fn(r2, c2)), rcSub(`${v}は何行何列にありますか。`, pos)], steps: [`行と列の大きい方の番号を群番号とする。第N群は${f ? '奇数の順位で考えると' : ''}、直前までに(N−1)×(N−1)個が並んでいる。偶数群は右上から左下、奇数群は左下から右上へ進む。`, `${r1}行${c1}列は第${Math.max(r1, c1)}群 → <b>${fn(r1, c1)}</b>。${r2}行${c2}列は第${Math.max(r2, c2)}群 → <b>${fn(r2, c2)}</b>`, `${f ? `${v}は${(v + 1) / 2}番目の奇数（0始まりの表では${(v - 1) / 2}）。` : ''}平方数を境に群を決め、進む向きに位置を数える → <b>${pos[0]}行${pos[1]}列</b>`] };
  },
};
function diagVal(r, c){ const d = r + c - 1; return triN(d - 1) + (d % 2 ? c : r); }
function diagPos(v){ const d = Math.ceil((Math.sqrt(8 * v + 1) - 1) / 2), j = v - triN(d - 1); return d % 2 ? [d + 1 - j, j] : [j, d + 1 - j]; }
TPL.hy2 = {
  sec: 'hy', src: '数表 必修例題2', name: '斜めに折り返す数表', skill: ['数表', '三角数'],
  book: { v: 83, r: 5, c: 10, z: 10 }, pick: r => ({ v: ri(r, 50, 300), r: ri(r, 4, 15), c: ri(r, 5, 16), z: ri(r, 6, 16) }),
  build({ v, r, c, z }){ const pos = diagPos(v); return { lead: '1から始め、斜めの列ごとに向きを交互に変えて、下の表のように整数を並べます。', fig: gridFig(diagVal), subs: [rcSub(`${v}の位置は何行何列ですか。`, pos), nsub(`${r}行${c}列の数はいくつですか。`, diagVal(r, c)), nsub(`${z}行${z}列の数はいくつですか。`, diagVal(z, z))], steps: ['行＋列−1が群番号。各群の終わりまでの個数は1、3、6、10、…の三角数。奇数群は右上へ、偶数群は左下へ進む。', `${v}の前後の三角数から群を決める → <b>${pos[0]}行${pos[1]}列</b>`, ...[[r, c], [z, z]].map(([a, b]) => { const d = a + b - 1; return `${a}行${b}列は第${d}群の${d % 2 ? b : a}番目 → ${triN(d - 1)}＋${d % 2 ? b : a}＝<b>${diagVal(a, b)}</b>`; })] }; },
};
function finiteVal(r, c, rows){ const d = r + c - 1, before = d <= rows ? triN(d - 1) : triN(rows) + (d - rows - 1) * rows; return before + Math.min(d, rows) - r + 1; }
TPL.hy3 = {
  sec: 'hy', src: '数表 確認問題1', name: '行数が限られた斜めの数表', skill: ['数表', '等差数列'],
  book: { rows: 10, r1: 5, c1: 12, r2: 9, c2: 7, v: 253 },
  pick: r => { const rows = ri(r, 6, 12); return { rows, r1: ri(r, 2, rows), c1: ri(r, rows, 20), r2: ri(r, 2, rows), c2: ri(r, 3, 15), v: ri(r, 100, 400) }; },
  build({ rows, r1, c1, r2, c2, v }){
    let d = 1; while((d < rows ? triN(d) : triN(rows) + (d - rows) * rows) < v) d++;
    const before = d <= rows ? triN(d - 1) : triN(rows) + (d - rows - 1) * rows, rr = Math.min(d, rows) - (v - before) + 1, cc = d + 1 - rr;
    return { lead: `${rows}行で、右へ十分長く続く表を使います。左上に1を置き、各斜め列の左下から右上へ進んで整数を並べます。下は表の左上の一部です。`, fig: gridFig((r, c) => finiteVal(r, c, rows)), subs: [nsub(`${r1}行${c1}列の数はいくつですか。`, finiteVal(r1, c1, rows)), nsub(`${r2}行${c2}列の数はいくつですか。`, finiteVal(r2, c2, rows)), rcSub(`${v}の位置は何行何列ですか。`, [rr, cc])], steps: [`第${rows}群までは長さ1、2、…、${rows}。その後の各群は${rows}個ずつ。行＋列−1で群番号を決め、群の直前の個数と群内の位置を足す。`, `${r1}行${c1}列 → <b>${finiteVal(r1, c1, rows)}</b>、${r2}行${c2}列 → <b>${finiteVal(r2, c2, rows)}</b>`, `${v}は第${d}群の${v - before}番目 → 下から位置を数えると<b>${rr}行${cc}列</b>`] };
  },
};
const oddDiag = (r, c) => 2 * (triN(r + c - 2) + r) - 1;
TPL.hy4 = {
  sec: 'hy', src: '数表 確認問題3', name: '奇数を斜めに並べた数表', skill: ['数表', '三角数'],
  book: { r: 20, c: 15, top: 20, ar: 8, ac: 3, col: 2, product: 21735 },
  pick: r => { const ar = ri(r, 4, 10), ac = ri(r, 2, 6), col = ri(r, 2, 5), x = ri(r, 6, 18); return { r: ri(r, 10, 25), c: ri(r, 8, 20), top: ri(r, 10, 30), ar, ac, col, product: oddDiag(ar, ac) * oddDiag(x, col) }; },
  build({ r, c, top, ar, ac, col, product }){
    const target = product / oddDiag(ar, ac); let x = 1; while(oddDiag(x, col) < target) x++; if(oddDiag(x, col) !== target) return null;
    return { lead: '奇数を1から、斜め列の右上から左下へ向かって順に並べます。(行、列)でその位置の数を表します。', fig: gridFig(oddDiag), subs: [nsub(`(1、${top})の数はいくつですか。`, oddDiag(1, top)), nsub(`(${r}、${c})の数はいくつですか。`, oddDiag(r, c)), nsub(`(${ar}、${ac})×(□、${col})＝${product}となる□はいくつですか。`, x)], steps: ['行＋列−1が群番号。直前の群までの三角数に行の番号を足すと、奇数の順位になる。奇数は順位×2−1で求める。', `最初の2問はそれぞれ<b>${oddDiag(1, top)}</b>、<b>${oddDiag(r, c)}</b>`, `(${ar}、${ac})＝${oddDiag(ar, ac)}なので、もう一方は${product}÷${oddDiag(ar, ac)}＝${target}。${(target + 1) / 2}番目の奇数の位置を逆にたどる → <b>${x}行${col}列</b>`] };
  },
};
// 図形と規則
TPL.fg1 = {
  sec: 'fg', src: '図形と規則 必修例題1・確認問題1', name: '正方形に並べる個数と余り・不足', skill: ['平方数', '面積図'],
  book: { add: 2, rem1: 29, rem2: -11 }, book2: { add: 3, rem1: 69, rem2: 6 },
  pick: r => { const n = ri(r, 5, 18), add = ri(r, 2, 4), rem1 = ri(r, 10, 120); return { add, rem1, rem2: rem1 - (2 * n * add + add * add) }; },
  build({ add, rem1, rem2 }){
    const increase = rem1 - rem2, n = (increase - add * add) / (2 * add), total = n * n + rem1; if(!Number.isInteger(n) || n < 1 || rem2 === 0) return null;
    return { lead: `同じ数ずつ縦横に石を並べて正方形を作ったところ、${rem1}個余りました。縦横とも${add}列ずつ増やすと、${Math.abs(rem2)}個${rem2 < 0 ? '不足しました' : '余りました'}。`, subs: [nsub('石は全部で何個ありますか。', total, '個')], steps: [`増やした部分は${rem1}${rem2 < 0 ? '＋' + (-rem2) : '−' + rem2}＝${increase}個。`, `増えた角の${add}×${add}＝${add * add}個を除くと、元の1辺の${2 * add}列分 → (${increase}−${add * add})÷${2 * add}＝${n}個（元の1辺）`, `${n}×${n}＋${rem1}＝<b>${total}個</b>`] };
  },
};
function checkerFig(n){ let s = svgOpen(90, 90, 24), u = 80 / (2 * n - 1); for(let r = 0; r < 2 * n - 1; r++) for(let c = 0; c < 2 * n - 1; c++) if((r + c) % 2 === 0) s += `<rect x="${5 + c * u}" y="${5 + r * u}" width="${u}" height="${u}" fill="#ddd" stroke="#555" stroke-width=".5"/>`; return s + '</svg>'; }
TPL.fg2 = {
  sec: 'fg', src: '図形と規則 必修例題2', name: '市松模様に増えるタイル', skill: ['平方数', '階差'],
  book: { n: 5, tiles: 181 }, pick: r => { const m = ri(r, 7, 20); return { n: ri(r, 4, 12), tiles: m * m + (m - 1) ** 2 }; },
  build({ n, tiles }){
    let m = 1; while(m * m + (m - 1) ** 2 < tiles) m++; if(m * m + (m - 1) ** 2 !== tiles) return null;
    return { lead: '1辺1マス、3マス、5マス、…の正方形を順に作り、左上から1マスおきにタイルを置きます。1番目は1枚、2番目は5枚、3番目は13枚です。図は1〜3番目を表します。', fig: '<div style="display:flex;gap:2mm;align-items:flex-end">' + [1, 2, 3].map(checkerFig).join('') + '</div>', subs: [nsub(`${n}番目にはタイルを何枚使いますか。`, n * n + (n - 1) ** 2, '枚'), nsub(`${tiles}枚使うのは何番目ですか。`, m, '番目')], steps: [`奇数の行・列に並ぶ${n}×${n}枚と、間の偶数の行・列に並ぶ${n - 1}×${n - 1}枚に分ける → <b>${n * n + (n - 1) ** 2}枚</b>`, `${tiles}＝${m}×${m}＋${m - 1}×${m - 1} → <b>${m}番目</b>`] };
  },
};
TPL.fg3 = {
  sec: 'fg', src: '図形と規則 必修例題3', name: '格子の対角線が通るマス', skill: ['最大公約数', '規則'],
  book: { dims: [[3, 5], [8, 12], [39, 65]] },
  pick: r => ({ dims: [[ri(r, 3, 8), ri(r, 9, 15)], [ri(r, 6, 15), ri(r, 16, 25)], [ri(r, 20, 50), ri(r, 51, 80)]] }),
  build({ dims }){
    return { lead: '1辺1cmの正方形を並べて長方形を作り、左下から右上へ対角線を引きます。対角線が内部を通る正方形の枚数を数えます（頂点だけに触れるマスは数えません）。', subs: dims.map(([a, b]) => nsub(`縦${a}cm、横${b}cmなら何枚ですか。`, a + b - gcd(a, b), '枚')), steps: dims.map(([a, b]) => `縦の区切りと横の区切りを越すたびに次のマスへ進む。格子の頂点で同時に越す分は重複する。縦横の最大公約数${gcd(a, b)}を引く → ${a}＋${b}−${gcd(a, b)}＝<b>${a + b - gcd(a, b)}枚</b>`) };
  },
};
// シャッフル：生成側は1枚の移動先と巡回の長さを利用する。
const shufflePos = (i, n) => i <= n / 2 ? 2 * i - 1 : 2 * (i - n / 2);
function permCycles(p){ const seen = new Set(), out = []; for(let x = 0; x < p.length; x++) if(!seen.has(x)){ const c = []; let j = x; do { c.push(j); seen.add(j); j = p[j]; } while(j !== x); out.push(c); } return out; }
TPL.sf1 = {
  sec: 'sf', src: 'シャッフル 必修例題1', name: '半分ずつ交互に混ぜるカード', skill: ['周期', '巡回'],
  book: { n: 16, card: 3, times: 2, rounds: 19, pos: 4 }, pick: r => ({ n: pick(r, [10, 12, 16, 18, 20, 24, 28, 32]), card: ri(r, 2, 9), times: ri(r, 2, 5), rounds: ri(r, 15, 60), pos: ri(r, 2, 8) }),
  build({ n, card, times, rounds, pos }){
    const p = nrng(1, n).map(i => shufflePos(i, n) - 1), cycles = permCycles(p), period = cycles.reduce((s, c) => lcm(s, c.length), 1), c1 = cycles.find(c => c.includes(card - 1)), where = c1[(c1.indexOf(card - 1) + times) % c1.length] + 1, c2 = cycles.find(c => c.includes(pos - 1)), value = c2[(c2.indexOf(pos - 1) - rounds % c2.length + c2.length) % c2.length] + 1;
    return { lead: `1〜${n}のカードを順に置き、前半と後半の${n / 2}枚ずつに分けます。前半の先頭、後半の先頭、前半の2枚目、後半の2枚目、…の順に交互に並べ直します。この操作を繰り返します。`, subs: [nsub(`${times}回後、${card}のカードは左から何番目ですか。`, where, '番目'), nsub('最初の並びへ戻るには、最少で何回操作しますか。', period, '回'), nsub(`${rounds}回後、左から${pos}番目のカードの数はいくつですか。`, value)], steps: [`前半のi番目は2×i−1番目、後半のi番目は2×i番目へ移る。`, `各カードの移動を矢印でつなぐ：${cycles.map(c => c.map(x => x + 1).join('→') + '→' + (c[0] + 1)).join(' ／ ')}`, `巡回の長さ${cycles.map(c => c.length).join('、')}の最小公倍数 → <b>${period}回</b>。${card}の巡回を${times}回たどると${where}番目。`, `${pos}番目へ来るカードの巡回を逆に${rounds % c2.length}回たどる → <b>${value}</b>`] };
  },
};
TPL.sf2 = {
  sec: 'sf', src: 'シャッフル 確認問題1', name: '席の移動と全員が戻る周期', skill: ['巡回', '公倍数'],
  book: { p: [5, 4, 9, 8, 7, 10, 1, 11, 6, 2, 0, 3], k: 3 },
  pick: r => { const ns = shuffle(r, nrng(0, 11)), p = Array(12); let i = 0; for(const len of pick(r, [[2, 3, 7], [2, 4, 6], [2, 5, 5], [2, 2, 3, 5]])){ const c = ns.slice(i, i + len); c.forEach((x, j) => p[x] = c[(j + 1) % len]); i += len; } return { p, k: pick(r, [3, 4, 5, 6]) }; },
  build({ p, k }){
    const cycles = permCycles(p), pairs = cycles.filter(c => c.length === 2).map(c => c.map(x => x + 1).sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]), stays = cycles.filter(c => k % c.length === 0).flat().sort((a, b) => a - b).map(x => x + 1), period = cycles.reduce((s, c) => lcm(s, c.length), 1), nm = i => String.fromCharCode(65 + i);
    if(!stays.length) return null;
    return { lead: `12人A〜Lが席を移ります。表の上の人は、その下に書かれた人が最初にいた席へ移るものとし、毎回同じ移動先の規則を使います。`, fig: ntbl(nrng(0, 11).map(nm), [p.map(nm)]), subs: [{ q: '1回で互いの席を交換する2人の組をすべて答えましょう。', a: pairs.map(c => c.map(x => nm(x - 1)).join('と')).join('、'), v: pairs }, { q: `${k}回後に最初の席にいる人をすべて答えましょう。`, a: stays.map(x => nm(x - 1)).join('、'), v: stays }, nsub('全員が最初の席に戻る最少の移動回数は何回ですか。', period, '回')], steps: [`移動をつなぐと ${cycles.map(c => c.map(nm).join('→') + '→' + nm(c[0])).join(' ／ ')}`, `長さ2の輪が席を交換する組。${k}回で戻るのは、輪の長さが${k}を割り切る人。`, `全員の周期は${cycles.map(c => c.length).join('、')}の最小公倍数 → <b>${period}回</b>`] };
  },
};
TPL.sf3 = {
  sec: 'sf', src: 'シャッフル 確認問題2', name: 'カードの移動から総枚数を求める', skill: ['逆から考える', '位取り'],
  book: { card: 20, dest: 16, x: 35 },
  pick: r => { const half = ri(r, 8, 25), i = ri(r, 2, half - 1), x = 4 * ri(r, 4, 18) - 1; return { card: half + i, dest: 2 * i, x }; },
  build({ card, dest, x }){
    if(dest % 2 || x % 4 !== 3) return null;
    const n = 2 * (card - dest / 2), first = (x + 1) / 2, n2 = 2 * (x - first / 2);
    return { lead: '偶数枚のカードを上半分と下半分に分け、上の束の先頭から1枚ずつ交互に重ね直します。元の先頭は新しい束でも先頭です。', subs: [nsub(`1回の操作で、上から${card}枚目が${dest}枚目へ移りました。全体は何枚ですか。`, n, '枚'), nsub(`別の束で、${x}枚目のカードが2回後に同じ位置へ初めて戻りました。全体は何枚ですか（1回では戻りません）。`, n2, '枚')], steps: [`移動後が偶数の${dest}番目なので下半分の${dest / 2}番目。上半分は${card}−${dest / 2}＝${n / 2}枚 → <b>${n}枚</b>`, `2回で戻る2枚は互いの位置を交換する。${x}番目へ来るカードは上半分の (${x}＋1)÷2＝${first}番目。`, `次に${first}番目へ行く${x}番目のカードは、下半分の${first / 2}番目 → 上半分は${x}−${first / 2}枚 → <b>${n2}枚</b>`] };
  },
};

/* ══ 保留分の追加。既存ひな形は変更しない ══ */
const atSub = (q, v, unit = '') => ({
  q,
  v,
  a: Array.isArray(v) ? v.join('、') + unit : `${Number.isInteger(v) ? v : decOk(Q(Math.round(v * 10000), 10000)) ? v : qH(Q(Math.round(v * 10000), 10000))}${unit}`
});
const atSvg = (w, h, body, mm = 45) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${mm}mm" height="${mm * h / w}mm" style="font:12px sans-serif;overflow:visible">${body}</svg>`;
const atLine = (x, y, X, Y, extra = '') => `<path d="M${x},${y}L${X},${Y}" fill="none" stroke="#333" ${extra}/>`;
const atText = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
const atPoly = (pts, fill = 'white') => `<path d="M${pts.map(p => p.join(',')).join('L')}Z" fill="${fill}" stroke="#333"/>`;
const atRow = figs => `<div class="at-figs">${figs.join('')}</div>`;
// 約数の個数は素因数の指数から求め、候補を小さい順に整理する。
function atDcount(n) {
  let z = n,
    c = 1;
  for (let p = 2; p * p <= z; p++) {
    let e = 0;
    while (z % p === 0) {
      z /= p;
      e++;
    }
    c *= e + 1;
  }
  return c * (z > 1 ? 2 : 1);
}
function atDivList(c, k) {
  const a = [];
  for (let n = 1; a.length < k && n <= 10000; n++) if (atDcount(n) === c) a.push(n);
  return a;
}
TPL.yd6 = {
  sec: 'yd',
  src: '約数 確認問題1',
  name: '約数の個数から整数を小さい順に探す',
  skill: ['素因数分解', '書き出し'],
  book: {
    c: 8,
    k: 3,
    d: 12
  },
  pick: r => ({
    c: pick(r, [4, 6, 8, 9, 10, 12]),
    k: ri(r, 2, 5),
    d: pick(r, [6, 8, 9, 10, 12, 16])
  }),
  build({
    c,
    k,
    d
  }) {
    const a = atDivList(c, k),
      b = atDivList(d, 1)[0];
    return {
      lead: '約数の個数を手がかりに、正の整数を探します。',
      subs: [atSub(`約数が${c}個ある整数のうち、小さい方から${k}番目はいくつですか。`, a[k - 1]), atSub(`約数が${d}個ある整数のうち、最小はいくつですか。`, b)],
      steps: [`素因数を同じものごとにまとめる。指数に1を足した数の積が約数の個数。${c}を2以上の数の積に分け、指数の組を考える。`, `その形に小さい素数を入れ、小さい順に整理すると ${a.join('、')} → <b>${a[k - 1]}</b>`, `同様に約数${d}個の候補を比べる。最小は${b}。素因数の指数から数えると約数は${atDcount(b)}個。`]
    };
  }
};
function atBaseFig(n, label, mm = 12) {
  let b = '';
  for (let j = 0; j < 3; j++) {
    const y = 3 + j * 25,
      d = Math.floor(n / 5 ** j) % 5;
    const ps = [[], [[25, y], [25, y + 25], [12.5, y + 12.5]], [[0, y + 25], [25, y + 25], [12.5, y + 12.5]], [[0, y], [0, y + 25], [12.5, y + 12.5]], [[0, y], [25, y], [12.5, y + 12.5]]];
    if (d) b += atPoly(ps[d], '#888');
    b += `<rect x="0" y="${y}" width="25" height="25" fill="none" stroke="#333"/>` + atLine(0, y, 25, y + 25) + atLine(25, y, 0, y + 25);
  }
  return atSvg(35, 94, `<g transform="translate(5 0)">${b}</g>` + atText(17.5, 92, label), mm);
}
TPL.nb4 = {
  sec: 'nb',
  src: 'N進数 確認問題1',
  name: '5進数を3段のぬり分けで表す',
  skill: ['位取り'],
  book: {
    x: 76,
    y: 108
  },
  pick: r => ({
    x: ri(r, 26, 124),
    y: ri(r, 26, 124)
  }),
  build({
    x,
    y
  }) {
    const digs = [y % 5, Math.floor(y / 5) % 5, Math.floor(y / 25)],
      dir = ['なし', '右', '下', '左', '上'];
    return {
      lead: '3段の各正方形を対角線で4つに分けました。各段は「ぬらない・右・下・左・上」の5通りです。下の1〜5、17、39の表し方から規則を見つけなさい。上の段が最も小さい位です。',
      fig: atRow([1, 2, 3, 4, 5, 17, 39].map(n => atBaseFig(n, n, 9)).concat([atBaseFig(x, 'X', 9), atBaseFig(0, '記入用', 9)])),
      subs: [atSub('Xの図が表す整数はいくつですか。', x), {
        q: `${y}を表すように「記入用」の図をぬりなさい。`,
        v: Number(y.toString(5)),
        a: atBaseFig(y, '', 10) + `上から${digs.map(d => dir[d]).join('・')}`
      }],
      steps: ['1〜4は上の段の右・下・左・上。5で次の段へ繰り上がる。上から1、5、25の位。', `${x}の図は 1×${x % 5}＋5×${Math.floor(x / 5) % 5}＋25×${Math.floor(x / 25)}＝${x}`, `${y}を5で繰り返し割り、余りを上の段から入れる → ${digs.join('、')}。上から${digs.map(d => dir[d]).join('・')}をぬる。`]
    };
  }
};
// 八角形は回転した格子上に置く。黒いすき間は実際に辺を共有する正方形。
function atOctFig(n, s) {
  const R = Math.SQRT1_2,
    a = 1 - R,
    u = 22,
    off = 20;
  const p = (x, y) => [off + x * u, off + y * u],
    v = [[-a, -R], [a, -R], [R, -a], [R, a], [a, R], [-a, R], [-R, a], [-R, -a]];
  let b = '';
  for (let y = 0; y <= 2 * n; y++) for (let x = 0; x <= 2 * n; x++) if ((x + y) % 2 === 0) b += atPoly(v.map(([dx, dy]) => p(x + dx, y + dy)));else if (x > 0 && y > 0 && x < 2 * n && y < 2 * n) b += atPoly([[-a, -a], [a, -a], [a, a], [-a, a]].map(([dx, dy]) => p(x + dx, y + dy)), '#555');
  const W = 40 + 2 * n * u;
  return atSvg(W, W + 20, b + atText(W / 2, W + 15, `${n}番目・辺${s}cm`), 29);
}
TPL.fg4 = {
  sec: 'fg',
  src: '図形と規則 確認問題2',
  name: '正八角形の並びと黒い正方形',
  skill: ['表', '規則'],
  book: {
    n: 10,
    m: 20,
    s: 1
  },
  pick: r => ({
    n: ri(r, 5, 14),
    m: ri(r, 15, 25),
    s: ri(r, 1, 3)
  }),
  build({
    n,
    m,
    s
  }) {
    return {
      lead: `1辺${s}cmの正八角形を、図の1・2・3番目のように外へ増やします。八角形にはさまれた正方形のすき間を黒くぬります。`,
      fig: atRow([1, 2, 3].map(k => atOctFig(k, s))),
      subs: [atSub(`${n}番目の黒い正方形は何個ですか。`, 2 * n * (n - 1), '個'), atSub(`${n}番目の正八角形は何個ですか。`, n * n + (n + 1) ** 2, '個'), atSub(`${n}番目の図形全体の周の長さは何cmですか。`, (24 * n + 8) * s, 'cm'), atSub(`黒い正方形が${2 * m * (m - 1)}個ある図形の正八角形は何個ですか。`, m * m + (m + 1) ** 2, '個')],
      steps: [ntbl(['番目', 1, 2, 3, 4], [['黒', 0, 4, 12, 24], ['八角形', 5, 13, 25, 41], ['周(cm)', 32 * s, 56 * s, 80 * s, 104 * s]]), `黒は4、8、12、…と増す → 4×(1＋…＋${n - 1})＝${2 * n * (n - 1)}個。八角形は${n}×${n}＋${n + 1}×${n + 1}＝${n * n + (n + 1) ** 2}個。`, `周は初め${32 * s}cm、1回につき${24 * s}cm増す → ${32 * s}＋${24 * s}×${n - 1}＝${(24 * n + 8) * s}cm。`, `黒の個数を4で割ると${m * (m - 1) / 2}。1から${m - 1}までの和なので${m}番目 → 八角形${m * m + (m + 1) ** 2}個。`]
    };
  }
};
TPL.fg5 = {
  sec: 'fg',
  src: '図形と規則 確認問題3',
  name: '直角三角形の中の正方形タイル',
  skill: ['対角線', '対称'],
  book: {
    w: 17,
    h: 8
  },
  pick: r => ({
    w: ri(r, 10, 23),
    h: ri(r, 5, 12)
  }),
  build({
    w,
    h
  }) {
    if (gcd(w, h) !== 1) return null;
    let b = atPoly([[10, 95], [190, 95], [190, 10]]);
    for (let i = 1; i < w; i++) b += atLine(10 + 180 * i / w, 95, 10 + 180 * i / w, 95 - 85 * i / w, 'stroke="#bbb"');
    for (let j = 1; j < h; j++) b += atLine(10 + 180 * j / h, 95 - 85 * j / h, 190, 95 - 85 * j / h, 'stroke="#bbb"');
    b += atText(100, 112, `${w}cm`) + atText(213, 55, `${h}cm`);
    const ans = (w * h - w - h + 1) / 2;
    return {
      lead: '図の直角三角形に、1辺1cmの正方形のタイルを、辺が底辺・高さに平行になるように敷きます。切ったタイルは使いません。',
      fig: atSvg(235, 120, b, 52),
      subs: [atSub('最も多く敷くと何枚入りますか。', ans, '枚')],
      steps: [`同じ三角形をもう1枚合わせ、${w}×${h}の長方形にする。斜辺が内部を通るマスは、${w}＋${h}−1＝${w + h - 1}枚（たて・横の分割数に共通の約数がないため）。`, `それを除くマスは2つの三角形に同数ずつ入る → (${w * h}−${w + h - 1})÷2＝<b>${ans}枚</b>`]
    };
  }
};
TPL.wa4 = {
  sec: 'wa',
  src: '和差算・分配算 確認問題3',
  name: '5人の旅行代を段階に分けて清算',
  skill: ['線分図'],
  book: {
    a: 23000,
    c: 4000,
    e: 6000,
    t: 500,
    hotel: 8200
  },
  pick: r => ({
    a: 1000 * ri(r, 12, 28),
    c: 1000 * ri(r, 2, 5),
    e: 1000 * ri(r, 4, 8),
    t: 100 * ri(r, 2, 8),
    hotel: 100 * ri(r, 70, 100)
  }),
  build({
    a,
    c,
    e,
    t,
    hotel
  }) {
    const base = hotel * 5 - c - e,
      mid = base + 5 * t,
      plane = (mid + a) / 5;
    if (!Number.isInteger(plane) || base < e || mid < a) return null;
    return {
      lead: `5人A〜Eで旅行し、Aは全員の航空券、Bはレンタカー、Cは食事、Dは宿、Eは土産の代金を立て替えました。次の順で1人の負担を等しくします。①BがAへ${a}円渡してA・Bの負担をそろえる。②CがDへ${c}円、EがDへ${e}円渡してC・D・Eの負担をそろえる。③C・D・Eが、それぞれAへ${t}円、Bへ${t}円渡す。宿代は1人${hotel}円でした。`,
      subs: [atSub('航空券は1人分いくらですか。', plane, '円')],
      steps: [`宿代全体は${hotel}×5＝${hotel * 5}円。②の後、Dの負担は${hotel * 5}−${c}−${e}＝${base}円。`, `③ではC・D・Eは各${2 * t}円払って負担が増し、A・Bは各${3 * t}円受け取って負担が減る。①の後のA・Bの負担は、②の後のC・D・Eより${5 * t}円多い。`, `①の後のAの負担は${base}＋${5 * t}＝${mid}円。もとの航空券代は${mid}＋${a}＝${mid + a}円 → 1人<b>${plane}円</b>`]
    };
  }
};
TPL.tc5 = {
  sec: 't3',
  src: 'つるかめ算③ 確認問題3',
  name: '4種類の硬貨と50円・100円のセット',
  skill: ['表', 'セット'],
  book: {
    N: 23,
    M: 3340,
    k: 2
  },
  pick: r => {
    const a = ri(r, 2, 9),
      b = ri(r, 1, 5),
      d = ri(r, 2, 7),
      k = 2;
    return {
      N: a + (k + 1) * b + d,
      M: 10 * a + (50 + 100 * k) * b + 500 * d,
      k
    };
  },
  build({
    N,
    M,
    k
  }) {
    if (N >= 25 || k !== 2) return null;
    const rows = [];
    for (let d = 1; d < N; d++) {
      const b = (M - 10 * N - 490 * d) / (40 + 90 * k),
        a = N - (k + 1) * b - d;
      if (Number.isInteger(b) && b > 0 && a > 0) rows.push([a, b, k * b, d]);
    }
    if (rows.length !== 1) return null;
    const v = rows[0], rest = M - 10 * v[0], ds = nrng(0, Math.floor(rest / 500)), sets = ds.map(d => (rest - 500 * d) / 250);
    return {
      lead: `10円・50円・100円・500円の硬貨をそれぞれ1枚以上使って、合計${N}枚、${M}円にします。100円玉は50円玉の${k}倍の枚数です。`,
      subs: [atSub('10円、50円、100円、500円の順に、枚数を答えなさい。', v, '枚')],
      steps: [`50円1枚と100円${k}枚を1セットにする。1セットは${k + 1}枚で${50 + 100 * k}円。`, `500円玉とセットの個数を表にし、金額と枚数の両方を確かめる。${k === 2 ? `総額を250円で割った余りは${M % 250}円。10円玉は${v[0]}枚と分かる（25枚増やすと全体の枚数を超える）。` : ''}`, ntbl(['500円玉', ...ds], [['250円セット', ...sets], ['枚数（10円を除く）', ...sets.map((b,i) => b * 3 + ds[i])]]), `セット${v[1]}つと500円玉${v[3]}枚、10円玉${v[0]}枚で、${v[0]}＋${v[1]}＋${v[2]}＋${v[3]}＝${N}枚、金額も${M}円になる。`]
    };
  }
};
function atAreaFig(g, h, k) {
  const {
      l,
      b,
      c,
      r
    } = g,
    W = l + b + c + r,
    u = 170 / Math.max(W, h + k),
    x = 15 + (l + b) * u,
    top = 12,
    mid = top + h * u,
    bot = mid + k * u;
  return atSvg(W * u + 45, bot + 28, atPoly([[15, mid], [x, top], [x, mid]], '#ddd') + atPoly([[15 + l * u, mid], [x, bot], [x, mid]], '#ddd') + atPoly([[x, top], [x + c * u, mid], [x, mid]]) + atPoly([[x, bot], [15 + W * u, mid], [x, mid]]) + atLine(x, top, x, bot, 'stroke-dasharray="3 2"') + atText(x + 10, (top + mid) / 2, 'ア') + atText(x + 10, (mid + bot) / 2, 'イ') + [[l, 15 + l * u / 2, mid + 18], [b, 15 + (l + b / 2) * u, mid - 5], [c, x + c * u / 2, mid + 18], [r, x + (c + r / 2) * u, mid - 5]].map(([v, X, Y]) => atText(X, Y, v + 'cm')).join(''), 51);
}
TPL.sd6 = {
  sec: 'sk',
  src: '消去算 確認問題2',
  name: '4つの直角三角形の面積から高さ',
  skill: ['面積図', '消去'],
  book: {
    l: 3,
    b: 6,
    c: 7,
    r: 5,
    S: 49.5,
    W: 55
  },
  pick: r => {
    const l = ri(r, 2, 5),
      b = ri(r, 4, 8),
      c = ri(r, 5, 9),
      rr = ri(r, 3, 6),
      h = ri(r, 5, 12),
      k = ri(r, 4, 14) / 2;
    return {
      l,
      b,
      c,
      r: rr,
      S: ((l + b) * h + b * k) / 2,
      W: (c * h + (c + rr) * k) / 2
    };
  },
  build(g) {
    const {
        l,
        b,
        c,
        r,
        S,
        W
      } = g,
      det = (l + b) * (c + r) - b * c;
    if (!det) return null;
    const h = (2 * S * (c + r) - 2 * W * b) / det,
      k = (2 * W * (l + b) - 2 * S * c) / det;
    if (h <= 0 || k <= 0 || !decOk(Q(Math.round(h * 100), 100)) || Math.abs(h * 2 - Math.round(h * 2)) > 1e-8 || Math.abs(k * 2 - Math.round(k * 2)) > 1e-8) return null;
    return {
      lead: `図は4つの直角三角形を組み合わせたものです。灰色の面積の和は${S}cm²、白の面積の和は${W}cm²です。ア・イはそれぞれ上と下の高さです。`,
      fig: atAreaFig(g, h, k),
      subs: [atSub('アの長さを求めなさい。', h, 'cm'), atSub('イの長さを求めなさい。', k, 'cm')],
      steps: [`面積を2倍して比べる。灰色は「アを${l + b}つ分＋イを${b}つ分」で${2 * S}、白は「アを${c}つ分＋イを${c + r}つ分」で${2 * W}。`, `灰色を${c + r}倍、白を${b}倍するとイの部分がそろう。差は${2 * S * (c + r) - 2 * W * b}、アは${det}つ分 → ア＝<b>${h}cm</b>`, `灰色の2倍からアの部分を引く → (${2 * S}−${l + b}×${h})÷${b}＝<b>${k}cm</b>`]
    };
  }
};
TPL.bs6 = {
  sec: 'bs',
  src: '倍数算 確認問題2',
  name: '分子と分母の差をそろえる',
  skill: ['比', '差一定'],
  book: {
    a: 4,
    b: 3,
    p: 1,
    q: 2,
    r: 2,
    s: 5,
    t: 3,
    u: 7,
    k: 2
  },
  pick: r => {
    const a = ri(r, 2, 7),
      b = ri(r, 1, 5),
      n = 4 * a + 3 * b,
      d = 2 * (n + a),
      x = ri(r, 1, 5),
      f = Q(n - x, d - 2 * x);
    return {
      a,
      b,
      p: 1,
      q: 2,
      r: 2,
      s: 5,
      t: f.n,
      u: f.d,
      k: 2
    };
  },
  build(g) {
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
      n = (r * q * a + p * b * (s - r)) / (s * p - r * q),
      d = (n + a) * q / p,
      x = (u * n - t * d) / (u - t * k);
    if (![n, d, x].every(Number.isInteger) || n <= x || d <= k * x || x <= 0) return null;
    const v = Q(n, d);
    return {
      lead: `ある分数の分子に${a}を足すと、約分して${qH(Q(p, q))}になります。もとの分子と分母の両方から${b}ずつ引くと、約分して${qH(Q(r, s))}になります。`,
      subs: [{
        q: 'もとの分数を答えなさい（約分せずに）。',
        a: frH(n, d),
        v: [n, d]
      }, atSub(`もとの分子から□、分母からその${k}倍を引くと${qH(Q(t, u))}になります。□はいくつですか。`, x)],
      steps: [`分子と分母から同じ数を引くと差は変わらない。分子に${a}を足したときと比べると、分子は${a + b}減り、分母は${b}減っている。`, `分子に${a}を足した形の分子・分母を、比の${p}・${q}つ分とする。後の比で分子を${s}倍、分母を${r}倍して比べると、比の${s * p - r * q}つ分が${s * (a + b) - r * b}。比の1つ分は${(s * (a + b) - r * b) / (s * p - r * q)} → もとの分子${n}、分母${d}。`, `分母から分子の${k}倍を引いた差は、□を引く前後で同じ。${d}−${n}×${k}＝${d - n * k}。新しい分母：分子＝${u}：${t}なので、比の1は${d - n * k}÷(${u}−${t * k})＝${(d - n * k) / (u - t * k)}。分子の減った数は${n}−${t * (d - n * k) / (u - t * k)}＝${x}。`]
    };
  }
};
TPL.st5 = {
  sec: 'st',
  src: '相当算 確認問題3',
  name: '3人のお金が等しくなる渡し方',
  skill: ['比', '差'],
  book: {
    a: 10,
    c: 40,
    m: 600,
    d: 600
  },
  pick: r => ({
    a: 10,
    c: 40,
    m: 100 * ri(r, 3, 9),
    d: 100 * ri(r, 2, 8)
  }),
  build({
    a,
    c,
    m,
    d
  }) {
    const C = (2 * m + d) * 100 / (2 * c),
      common = C * (100 - c) / 100,
      A = common * 100 / (100 - a),
      B = common - A * a / 100 - C * c / 100;
    if (![A, B, C].every(Number.isInteger) || B <= 0) return null;
    return {
      lead: `Aが所持金の${a}%、Cが所持金の${c}%をそれぞれBへ渡すと、3人の残金が等しくなります。別の渡し方として、Aは所持金の${a}%、Cは${m}円をBへ渡すと、Cの残金はBより${d}円多くなります。`,
      subs: [atSub('初めのBの所持金はいくらですか。', B, '円')],
      steps: [`最初の渡し方ではAの${100 - a}%とCの${100 - c}%が等しい。A：C＝${R(ratio([100 - c, 100 - a]))}。`, `最初の渡し方の後から、Cの渡す額を減らすと、Cは減らした分だけ増え、Bはその分減る。差${d}円の半分${d / 2}円だけ渡す額が減った。`, `Cの${c}%は${m}＋${d / 2}＝${m + d / 2}円 → Cは${C}円。等しくなる額${common}円から、Aが渡す${A * a / 100}円とCが渡す${C * c / 100}円を引く → <b>${B}円</b>`]
    };
  }
};
TPL.mi3 = {
  sec: 'mi',
  src: 'マルイチ算 必修例題3',
  name: '弟が生まれる前の5人家族の年令',
  skill: ['年令', 'マルイチ'],
  book: {
    now: 120,
    past: 72,
    y: 10,
    k: 3,
    m: 5
  },
  pick: r => {
    const y = pick(r, [8, 10, 12]),
      B = pick(r, [15, 20]),
      k = 3,
      m = 5,
      F = k * B,
      H = (F - y) / m - B + 2 * y,
      M = F - B + y,
      D = ri(r, 3, y - 1);
    return {
      now: F + M + B + H + D,
      past: F + M + B + H - 4 * y,
      y,
      k,
      m
    };
  },
  build({
    now,
    past,
    y,
    k,
    m
  }) {
    const B = (m * past + (m + 1) * y) / (m * (2 * k - 1) + k),
      F = k * B,
      M = F - B + y,
      H = (F - y) / m - B + 2 * y,
      D = now - past - 4 * y;
    if (![B, F, M, H, D].every(Number.isInteger) || !(D > 0 && D < y && H > y && B > H && M > 0)) return null;
    return {
      lead: `父・母・兄・妹・弟の5人の年令の合計は今${now}才で、父は兄の${k}倍です。${y}年前は弟が生まれておらず、4人の合計は${past}才でした。そのとき、兄と妹の合計の${m}倍が父の年令で、母と兄の合計も父と同じでした。`,
      subs: [atSub('現在の父・母・兄・妹・弟の年令を順に答えなさい。', [F, M, B, H, D], '才')],
      steps: [`弟を除いた現在の和は${past}＋${y}×4＝${past + 4 * y}才 → 弟は${now}−${past + 4 * y}＝${D}才。`, `現在の兄を①とすると、父は${k}個分。${y}年前の母は父と兄の差だから①の${k - 1}個分。兄と妹の合計は「①の${k / m}個分から${y / m}才を引いた年令」。`, `${y}年前の4人を合わせると①の${2 * k - 1 + k / m}個分から${y + y / m}才を引いた年令 → ①は(${past}＋${y + y / m})÷${2 * k - 1 + k / m}＝${B}才。`, `父${F}才、母${M}才、妹${H}才。弟${D}才と合わせて${now}才。`]
    };
  }
};
TPL.mi4 = {
  sec: 'mi',
  src: 'マルイチ算 確認問題3',
  name: '4人家族の過去と未来の年令',
  skill: ['年令', '差一定'],
  book: {
    y: 19,
    b: 6,
    total: 181
  },
  pick: r => {
    const y = ri(r, 15, 20),
      b = pick(r, [3, 6, 9]),
      F = 3 * y,
      sum = (F - b) * 2 / 3 + 2 * b,
      B = ri(r, 20, Math.floor((F - 1) / 2)),
      M = 2 * B,
      Y = sum - B;
    return {
      y,
      b,
      total: F + M + sum + 4 * (F - M)
    };
  },
  build({
    y,
    b,
    total
  }) {
    const F = 3 * y,
      sum = (F - b) * 2 / 3 + 2 * b,
      base = F + sum,
      dt = (total - F - base) / 3,
      M = F - dt,
      B = M / 2,
      Y = sum - B;
    if (![sum, dt, M, B, Y].every(Number.isInteger) || !(dt > 0 && Y > b && B > Y && M < F)) return null;
    return {
      lead: `父・母・長男・次男の4人家族です。母は今、長男の2倍の年令です。現在の4人の年令の合計は、${y}年後の母・長男・次男の合計と同じです。${b}年前の父は、当時の兄弟の合計の1.5倍でした。母が現在の父と同じ年令になるとき、4人の合計は${total}才です。母は父より年下です。`,
      subs: [atSub('現在の父は何才ですか。', F, '才'), atSub('現在の次男は何才ですか。', Y, '才')],
      steps: [`母と兄弟の合計は${y}年で${y * 3}才増す。それが現在の父の年令 → <b>${F}才</b>。`, `${b}年前の父${F - b}才÷1.5＝兄弟の和${(F - b) / 1.5}才 → 現在の兄弟の和${sum}才。`, `今の父と兄弟の合計は${base}才。その未来では母は${F}才だから、父と兄弟の合計は${total - F}才。3人で${total - F - base}才増えた → ${dt}年後。`, `今の母${F}−${dt}＝${M}才。長男${M}÷2＝${B}才 → 次男${sum}−${B}＝<b>${Y}才</b>。`]
    };
  }
};
function atGearFig(a, b, c) {
  const sizes = [a, b, c],
    sum = a + 2 * b + c,
    sc = 40 / Math.max(...sizes);
  let x = 8;
  let s = '';
  sizes.forEach((v, i) => {
    const r = v * sc,
      x0 = x + r;
    let pts = [];
    const teeth = 3 * v / gcd(gcd(a,b),c);
    for (let j = 0; j < 4 * teeth; j++) {
      const rr = r * (j % 4 < 2 ? 1 : .91),
        t = j * Math.PI / (2 * teeth);
      pts.push([x0 + rr * Math.cos(t), 65 + rr * Math.sin(t)]);
    }
    s += atPoly(pts) + atLine(x0, 65, x0 + (i === 1 ? -1 : 1) * r * .65, 65, 'stroke-width="2"') + atText(x0 + (i === 1 ? -1 : 1) * r * .65, 68, i === 1 ? '◀' : '▶') + atText(x0, 16, 'ABC'[i]) + atText(x0, 115, `${v}秒`);
    x += 2 * r;
  });
  return atSvg(16 + 2 * (a + b + c) * sc, 130, s, 58);
}
TPL.pr5 = {
  sec: 'pr',
  src: '正比例・反比例 確認問題1',
  name: '歯車の矢印が同じ向き・向かい合う時刻',
  skill: ['周期', '最小公倍数'],
  book: {
    a: 84,
    b: 36,
    c: 48
  },
  pick: r => {
    const k = ri(r, 1, 4);
    return {
      a: 21 * k,
      b: 9 * k,
      c: 12 * k
    };
  },
  build({
    a,
    b,
    c
  }) {
    const all = lcm(lcm(a, b), c);
    let t = a;
    while (t <= all && t % c !== c / 2) t += a;
    if (t > all) return null;
    return {
      lead: `歯車A・B・Cが順にかみ合い、AとCは時計回り、Bは反時計回りに回ります。初めは図のようにAとCの矢印が右、Bが左を向いています。1周にAは${a}秒、Bは${b}秒、Cは${c}秒かかります。`,
      fig: atGearFig(a, b, c),
      subs: [atSub('3本の矢印が初めの向きにそろって戻るのは何秒後ですか。', all, '秒後'), atSub('Aの矢印が右、Cの矢印が左を初めて同時に向くのは何秒後ですか。', t, '秒後')],
      steps: [`初めの向きに戻るのは各歯車の1周の秒数の公倍数。${a}、${b}、${c}の最小公倍数 → <b>${all}秒後</b>。`, `Aが右を向くのは${a}秒ごと。Cが左を向くのは${c / 2}秒後から${c}秒ごと。それぞれ書き出すと、最初にそろうのは<b>${t}秒後</b>。`]
    };
  }
};
TPL.pr6 = {
  sec: 'pr',
  src: '正比例・反比例 確認問題3',
  name: 'ドルとユーロを使った旅行の両替',
  skill: ['比例', '単位をそろえる'],
  book: {
    yen: 130000,
    left: 47284,
    dollar: 250,
    change: 1000,
    euro: 768,
    spend: 540
  },
  pick: r => {
    const rate = ri(r, 90, 150),
      spend = 10 * ri(r, 35, 65),
      used = (192 + spend) * rate,
      yen = 10000 * ri(r, 13, 18);
    return {
      yen,
      left: yen - used,
      dollar: 250,
      change: 1000,
      euro: 768,
      spend
    };
  },
  build({
    yen,
    left,
    dollar,
    change,
    euro,
    spend
  }) {
    const equiv = dollar * euro / change,
      rate = (yen - left) / (equiv + spend);
    if (!Number.isInteger(rate) || left <= 0 || spend > euro || Math.floor(yen / (rate * euro / change)) < dollar + change) return null;
    return {
      lead: `${yen}円をできるだけ多く整数ドルに替え、余りは円で持ちます。旅行中に${dollar}ドル使い、次に${change}ドルを両替すると${euro}ユーロになりました。そのうち${spend}ユーロ使い、最後に残ったドルとユーロをすべて円へ戻すと、手持ちは${left}円でした。交換比率は一定、手数料は0円です。`,
      subs: [atSub('1ユーロは何円ですか。', rate, '円')],
      steps: [`使った金額は${yen}−${left}＝${yen - left}円。途中の両替は金額を変えない。`, `${change}ドル＝${euro}ユーロなので、${dollar}ドルは${equiv}ユーロ。使った合計は${equiv}＋${spend}＝${equiv + spend}ユーロ。`, `${yen - left}÷${equiv + spend}＝<b>${rate}円</b>。`]
    };
  }
};
// 速さ。時刻は秒または分を明示し、割り切れる候補だけ採用する。
TPL.tr7 = {
  sec: 'tr',
  src: '旅人算と比 確認問題2',
  name: '追いついた後に引き返す3人',
  skill: ['比', '旅人算'],
  book: {
    d: 5,
    b: 5,
    a: 10,
    run: 5
  },
  pick: r => ({
    d: ri(r, 3, 9),
    b: ri(r, 3, 9),
    a: ri(r, 6, 14),
    run: ri(r, 3, 9)
  }),
  build({
    d,
    b,
    a,
    run
  }) {
    const C = Q(1),
      B = Q(b, d + b),
      A = Q(a + b, d + a + b),
      vs = ratio([A, B, C]),
      [vA, vB, vC] = vs,
      t0 = d + a + b,
      gap = (vA - vB) * t0,
      back = Q(gap, vC + vB),
      end = add(t0, div(mul(2 * vC, back), vC - vA)),
      D = vA * val(end),
      total = vC * (val(end) - d),
      dist = div(mul(run, mul(vA, end)), mul(vC, sub(end, d)));
    if (!secOk(back) || !Number.isInteger(val(mul(end, 60))) || !decOk(dist) || val(end) <= t0 + val(back)) return null;
    return {
      lead: `AとBがXからYへ同時に歩き始め、Cは${d}分遅れてXを出発しました。Cは出発${b}分後にBへ、その${a}分後にAへ追いつきました。CはAに追いつくとすぐXの方へ引き返し、Bに出会うとすぐYへ向きを変え、Aと同時にYへ着きました。各人の速さは一定で、Cが走った道のりの合計は${run}kmです。`,
      subs: [{
        q: 'A：B：Cの速さの比を答えなさい。',
        a: R(vs),
        v: vs
      }, {
        q: 'Aに追いついてからBに会うまでの時間を答えなさい。',
        a: minAns(back),
        v: val(back)
      }, atSub('XからYまで何kmありますか。', val(dist), 'km')],
      steps: [`同じ道のりなので速さは時間の逆比。A：C＝${a + b}：${d + a + b}、B：C＝${b}：${d + b}。そろえて<b>${R(vs)}</b>。`, `Cが引き返すときのAとBの間は、速さの差${vA - vB}×${t0}＝${gap}。向かい合うので${gap}÷${vC + vB}＝${minH(back)}。`, `Cは引き返した道を2回余分に走る。その道のりは${qH(mul(vC, back))}×2。最後にAへ追いつくまでの時間を、2人の速さの差で求めると、出発から${qH(end)}分。`, `Aの道のり：Cの道のり＝${R(ratio([Q(Math.round(D * 60), 60), Q(Math.round(total * 60), 60)]))}。${run}kmをこの比で直すと<b>${qH(dist)}km</b>。`]
    };
  }
};
TPL.sh6 = {
  sec: 'sh',
  src: '周回の旅人算 確認問題3(1)〜(4)',
  name: '円周上の3点と時間差のある重なり（完全版）',
  skill: ['周回', '書き出し'],
  book: {
    a: 10,
    P: 30,
    U: 45,
    d: 6
  },
  pick: r => {
    const k = ri(r, 1, 5);
    return {
      a: 10 * k,
      P: 30 * k,
      U: 45 * k,
      d: 6 * k
    };
  },
  build(g) {
    const p = TPL.sh4.build(g);
    if (!p) return null;
    const {
        P,
        U,
        d
      } = g,
      ac = P * U / (P + U);
    let first = ac;
    while ((first + d) % P !== 0 && first <= lcm(P, U)) first += ac;
    if (first > lcm(P, U)) return null;
    const times = nrng(1, Math.ceil((first + d) / ac)).map(n => n * ac + d);
    p.subs.push(atSub(`AとCが重なり、そのちょうど${d}秒後にAとBが重なることが初めて起こります。そのAとCの重なりは、出発何秒後ですか。`, first, '秒後'));
    p.steps.push(`A・Cが重なる${d}秒後の時刻を並べると${times.join('、')}秒。A・Bの${P}秒ごとの重なりと初めて一致するのは${first + d}秒 → その${d}秒前の<b>${first}秒後</b>。`);
    return p;
  }
};
TPL.ou4 = {
  sec: 'ou',
  src: '往復の旅人算 確認問題2',
  name: '向かい合う2人が中央で初めて追いこす',
  skill: ['線分図', '比'],
  book: {
    t: 18
  },
  pick: r => ({
    t: ri(r, 8, 24)
  }),
  build({
    t
  }) {
    return {
      lead: `PはA、QはBを同時に出て、AB間を一定の速さで何度も往復します。端に着いたらすぐ折り返します。初めてすれちがったのは${t}分後です。2回目にすれちがった後、ABの中央で初めてQがPを同じ向きに追いこしました。`,
      subs: [{
        q: 'P：Qの速さの比はいくつですか。',
        a: '3：5',
        v: [3, 5]
      }, atSub('初めのすれちがいから、2回目のすれちがいまで何分ですか。', 2 * t, '分'), atSub('初めの追いこしから、次の追いこしまで何分ですか。', 8 * t, '分')],
      steps: ['中央の追いこしまでの道を線分図にすると、Pは片道の1.5倍、Qは2.5倍進む。速さの比は3：5。', `すれちがいは、2人の進んだ道のりの和が片道1つ分、3つ分、5つ分となるとき → 間は${t}×2＝${2 * t}分。`, `Pの速さを3、Qを5とすると片道は(3＋5)×${t}＝${8 * t}。次の追いこしにはQが1往復分多く進む → ${8 * t}×2÷(5−3)＝${8 * t}分。`]
    };
  }
};
function atTripFig(T) {
  const a = T,
    b = 7 * T / 4,
    pts = t => [[0, 100], [t, 0], [t * 1.5, 100], [t * 2.5, 0], [t * 3, 100], [t * 4, 0]];
  const W = b * 4,
    conv = ps => ps.map(([x, y]) => [18 + x / W * 190, 12 + y]);
  return atSvg(225, 140, atLine(18, 12, 18, 112) + atLine(18, 112, 215, 112) + atText(8, 15, 'B') + atText(8, 115, 'A') + atText(190, 133, '時間') + `<polyline points="${conv(pts(a)).map(p => p.join(',')).join(' ')}" fill="none" stroke="#333"/><polyline points="${conv(pts(b)).map(p => p.join(',')).join(' ')}" fill="none" stroke="#333" stroke-dasharray="4 2"/>`, 46);
}
TPL.ou5 = {
  sec: 'ou',
  src: '往復の旅人算 確認問題3',
  name: '帰りの速さが2倍の往復',
  skill: ['比', 'ダイヤグラム'],
  book: {
    D: 1680,
    d: 6
  },
  pick: r => ({
    D: 120 * ri(r, 8, 20),
    d: 3 * ri(r, 1, 4)
  }),
  build({
    D,
    d
  }) {
    const T = 4 * d / 3,
      M = 7 * T / 6,
      O = 7 * T / 2,
      last = 7 * T;
    if (!secOk(Q(M)) || D / T > 500) return null;
    return {
      lead: `AとBは${D}m離れています。太郎と次郎はAから同時に出発し、何度も往復します。Bへ向かう速さは太郎が次郎の1.75倍で、BからAへ戻るときは各自の行きの2倍の速さになります。初めは、太郎がBで折り返して${d}分後に次郎がBを折り返しました。端では止まらず、2人が同時にBに着くまで続けます。実線が太郎、破線が次郎です。`,
      fig: atTripFig(T),
      subs: [atSub('太郎が初めてBに着くのは出発何分後ですか。', T, '分後'), {
        q: '2人が初めて出会うのは出発からどれだけ後ですか。',
        a: minAns(Q(M)) + '後',
        v: M
      }, atSub('太郎が次郎を初めて追いこすのは出発何分後ですか。', O, '分後'), atSub('2人が同時にBに着くのは出発何分後ですか。', last, '分後')],
      steps: [`行きの速さは7：4、時間は4：7。その差3つ分が${d}分 → 太郎は${d}÷3×4＝${T}分。`, `片道の時間は、太郎：行き${T}・帰り${T / 2}、次郎：行き${7 * T / 4}・帰り${7 * T / 8}。図に折り返す時刻を書きこむ。`, `太郎がBに着いたときの間を、太郎の帰りと次郎の行きの速さの和でつめる → 初めの出会いは<b>${minH(Q(M))}後</b>。`, `到着の時刻を書き出す。太郎は${T}、${2.5 * T}、${4 * T}、…分。次郎は${1.75 * T}、${4.375 * T}、${7 * T}、…分。途中で同じ向きの線が交わる最初の時刻は${O}分、Bでそろう最初は${last}分。`]
    };
  }
};
TPL.hr5 = {
  sec: 'hr',
  src: '速さと比の利用 確認問題2',
  name: '平地と峠を通る自転車の往復',
  skill: ['平均の速さ', 'つるかめ算'],
  book: {
    D: 41,
    out: 170,
    back: 166,
    f: 15,
    u: 12,
    d: 18
  },
  pick: r => {
    const f = 15,
      u = 12,
      d = 18,
      flat = ri(r, 8, 22),
      up = 1.2 * ri(r, 6, 14),
      down = 1.2 * ri(r, 5, 12);
    return {
      D: Math.round((flat + up + down) * 10) / 10,
      out: 4 * flat + 5 * up + 10 * down / 3,
      back: 4 * flat + 5 * down + 10 * up / 3,
      f,
      u,
      d
    };
  },
  build({
    D,
    out,
    back,
    f,
    u,
    d
  }) {
    const avg = 2 * u * d / (u + d),
      hills = (out + back - 120 * D / f) / (60 / u + 60 / d - 120 / f),
      flat = D - hills,
      diff = (out - back) / (60 / u - 60 / d),
      up = (hills + diff) / 2;
    if (![out, back].every(Number.isInteger) || flat <= 0 || up <= 0 || up >= hills || [flat, up].some(x => Math.abs(x * 10 - Math.round(x * 10)) > 1e-7)) return null;
    const ff = Math.round(flat * 10) / 10,
      uu = Math.round(up * 10) / 10;
    return {
      lead: `A町からD町へ、A〜Bは平地、B〜Cは上り坂、C〜Dは下り坂の道を自転車で往復します。平地は時速${f}km、上りは${u}km、下りは${d}kmで、行きは${out}分、帰りは${back}分かかりました。片道の長さは${D}kmです。`,
      fig: atSvg(220, 78, atLine(10, 55, 85, 55) + atLine(85, 55, 150, 15) + atLine(150, 15, 205, 55) + atText(10, 72, 'A') + atText(85, 72, 'B') + atText(150, 12, 'C') + atText(205, 72, 'D'), 48),
      subs: [atSub('B〜Dを往復したときの平均の速さは時速何kmですか。', avg, 'km/時'), atSub('A〜Bは何kmですか。', ff, 'km'), atSub('B〜Cは何kmですか。', uu, 'km')],
      steps: [`坂を同じ距離ずつ往復する。例えば${lcm(u, d)}kmずつなら、${lcm(u, d) / u}＋${lcm(u, d) / d}時間 → 平均は${2 * lcm(u, d)}÷${lcm(u, d) / u + lcm(u, d) / d}＝${avg}km/時。`, `全行程を平地と坂に分ける。往復${2 * D}kmを全部平地の速さで進む時間と、実際の${out + back}分との差から坂の距離を求める。片道の坂は${Math.round(hills * 10) / 10}km、平地は${D}−${Math.round(hills * 10) / 10}＝${ff}km。`, `行きと帰りの差${out - back}分は上りと下りの距離の差による。同じ1kmの上りと下りの時間差で割ると距離差${Math.round(diff * 10) / 10}km。和差算で上りは(${Math.round(hills * 10) / 10}＋${Math.round(diff * 10) / 10})÷2＝${uu}km。`]
    };
  }
};
TPL.tu5 = {
  sec: 'tu',
  src: '通過算 確認問題4',
  name: '貨物列車を速くすると追いこす時間が倍',
  skill: ['速さの差'],
  book: {
    L: 110,
    K: 130,
    t: 10,
    p: 4,
    q: 5,
    k: 2
  },
  pick: r => ({
    L: 10 * ri(r, 8, 18),
    K: 10 * ri(r, 10, 20),
    t: pick(r, [10, 12, 15, 20]),
    p: 4,
    q: 5,
    k: 2
  }),
  build({
    L,
    K,
    t,
    p,
    q,
    k
  }) {
    const diff = Q(L + K, t),
      v = div(mul(diff, Q(k - 1, k)), Q(p, q)),
      w = add(v, diff);
    if (!decOk(mul(v, Q(18, 5))) || !decOk(mul(w, Q(18, 5))) || !isInt(v) || !isInt(w)) return null;
    return {
      lead: `長さ${L}mの貨物列車を、長さ${K}mの急行列車が同じ向きに追いこします。追いつき始めてから追いこし終えるまで${t}秒です。貨物の速さだけを${qH(Q(p, q))}だけ速くすると、追いこす時間が${k}倍になります。`,
      subs: [atSub('貨物列車の速さは時速何kmですか。', val(mul(v, Q(18, 5))), 'km/時'), atSub('急行列車の速さは時速何kmですか。', val(mul(w, Q(18, 5))), 'km/時')],
      steps: [`追いこしに必要な距離は${L}＋${K}＝${L + K}m。初めの速さの差は${L + K}÷${t}＝${qH(diff)}m/秒。`, `時間が${k}倍なら速さの差は${qH(div(diff, k))}m/秒。減った差${qH(sub(diff, div(diff, k)))}m/秒が貨物の速さの${qH(Q(p, q))}に当たる → 貨物は${qH(v)}m/秒。`, `急行は${qH(v)}＋${qH(diff)}＝${qH(w)}m/秒。毎秒のmを3.6倍すると時速のkm → ${val(mul(v, Q(18, 5)))}km/時、${val(mul(w, Q(18, 5)))}km/時。`]
    };
  }
};
TPL.tu6 = {
  sec: 'tu',
  src: '通過算 確認問題5',
  name: 'トンネルの途中で半分の速さになる列車',
  skill: ['速さと時間'],
  book: {
    L: 80,
    D: 1000,
    x: 300,
    T: 93
  },
  pick: r => {
    const L = 20 * ri(r, 3, 7),
      D = 100 * ri(r, 6, 14),
      x = 100 * ri(r, 2, 4),
      v = pick(r, [15, 20, 25, 30]);
    return {
      L,
      D,
      x,
      T: (x + 2 * (D + L - x)) / v
    };
  },
  build({
    L,
    D,
    x,
    T
  }) {
    const v = (x + 2 * (D + L - x)) / T;
    if (!Number.isInteger(T) || !Number.isInteger(v) || x >= D) return null;
    return {
      lead: `長さ${L}mの列車が、${D}mのトンネルに入ります。先頭が入口から${x}m進んだ瞬間に速さを半分にしました。先頭が入ってから最後尾が出口を抜けるまで、${T}秒かかりました。`,
      subs: [atSub('初めの速さは時速何kmですか。', v * 3.6, 'km/時')],
      steps: [`最後尾まで抜けるには先頭が${D}＋${L}＝${D + L}m進む。減速後の道のりは${D + L - x}m。`, `全部を半分の速さで進んだと考えると、初めの区間は${x}÷2＝${x / 2}mと同じ時間。合計${x / 2 + D + L - x}mを${T}秒 → 半分の速さは${v / 2}m/秒。`, `初めは${v}m/秒 → <b>時速${v * 3.6}km</b>。`]
    };
  }
};
TPL.ry4 = {
  sec: 'ry',
  src: '流水算 確認問題2',
  name: '静水時の速さの比が分かる3人の船',
  skill: ['比', '差一定'],
  book: {
    D: 20,
    a: 4,
    b: 5,
    p: 10,
    q: 7,
    r: 4
  },
  pick: r => {
    const k = ri(r, 1, 5);
    return {
      D: 20 * k,
      a: 4,
      b: 5,
      p: 10,
      q: 7,
      r: 4
    };
  },
  build({
    D,
    a,
    b,
    p,
    q,
    r
  }) {
    const da = D / a,
      db = D / b,
      one = (da - db) / (p - q),
      flow = da - p * one,
      dc = r * one + flow,
      T = Q(D * 60, dc);
    if (flow <= 0 || !Number.isInteger(dc) || !isInt(T)) return null;
    return {
      lead: `長さ${D}kmの川をAは${a}時間、Bは${b}時間で下りました。A・B・Cの静水時の速さは${p}：${q}：${r}です。流れの速さは一定です。`,
      subs: [atSub('Cの下りの速さは時速何kmですか。', dc, 'km/時'), {
        q: 'Cが下り終えるのに何時間何分かかりますか。',
        a: `${Math.floor(T.n / 60)}時間${T.n % 60 ? T.n % 60 + '分' : ''}`,
        v: T.n
      }],
      steps: [`Aの下りは${da}km/時、Bは${db}km/時。共通の流れを加えても2人の差は変わらない。`, `比の${p - q}つ分が${da - db}km/時 → 1つ分は${one}km/時。Aの静水時は${p * one}、流れは${flow}km/時。`, `Cの下りは${r}×${one}＋${flow}＝${dc}km/時 → ${D}÷${dc}時間＝${T.n}分。`]
    };
  }
};
TPL.ry5 = {
  sec: 'ry',
  src: '流水算 確認問題4',
  name: '帰りに故障して静水時の速さが落ちる船',
  skill: ['比', '和一定'],
  book: {
    v: 20,
    p: 3,
    q: 5,
    down: 3,
    up: 9
  },
  pick: r => {
    const down = ri(r, 2, 5);
    return {
      v: 5 * ri(r, 3, 7),
      p: 3,
      q: 5,
      down,
      up: 3 * down
    };
  },
  build(g) {
    let {
      v,
      p,
      q,
      down,
      up
    } = g;
    if (!up) up = down * 3; // 出題条件には実際の所要時間を保持する
    const slow = v * p / q,
      unit = (v + slow) / (up + down),
      flow = up * unit - v,
      D = up * unit * down;
    if (flow <= 0 || !Number.isInteger(flow) || !Number.isInteger(D)) return null;
    return {
      lead: `静水時に時速${v}kmで進む船が、上流Aから下流Bへ${down}時間かけて下りました。帰りは故障で静水時の速さが元の${qH(Q(p, q))}になり、BからAへ${up}時間かかりました。流れは一定です。`,
      subs: [atSub('流れの速さは時速何kmですか。', flow, 'km/時'), atSub('AとBは何km離れていますか。', D, 'km')],
      steps: [`同じ距離なので、下り：上りの速さは${up}：${down}。`, `下りに足した流れと上りから引いた流れは同じ。2つの速さの和は、静水時の${v}＋${slow}＝${v + slow}km/時。比の1つ分は${v + slow}÷${up + down}＝${unit}。`, `下り${up * unit}から静水時${v}を引く → 流れ${flow}km/時。距離は${up * unit}×${down}＝${D}km。`]
    };
  }
};
TPL.ug5 = {
  sec: 'ug',
  src: '動く歩道・エスカレーター 確認問題3',
  name: '動く歩道と隣の通路を歩く2人',
  skill: ['比', '速さの和'],
  book: {
    m: 130,
    d: 52,
    p: 4,
    q: 3
  },
  pick: r => {
    const k = ri(r, 1, 4);
    return {
      m: 130 * k,
      d: 52 * k,
      p: 4,
      q: 3
    };
  },
  build({
    m,
    d,
    p,
    q
  }) {
    const T = m + d,
      H = T * m / d,
      walkH = T / H,
      walkA = walkH * p / q,
      belt = 1 - walkA,
      B = T / (walkH + belt);
    if (!Number.isInteger(H) || !Number.isInteger(B) || belt <= 0) return null;
    const [ground, walking, flower] = ratio([m*q, d*p, d*q]), moving = ground - walking;
    return {
      lead: `AからBへ動く歩道があります。太郎はその上をAからBへ歩き、花子は隣の普通の通路をBからAへ歩きます。同時に出発して${secH(m)}後にすれちがい、その${d}秒後に太郎がBへ着きました。普通に歩く速さは太郎：花子＝${p}：${q}です。`,
      subs: [{
        q: '花子が普通の通路でBからAへ歩く時間を答えなさい。',
        a: secH(H),
        v: H
      }, {
        q: '花子が動く歩道に乗ってAからBへ歩く時間を答えなさい。',
        a: secH(B),
        v: B
      }],
      steps: [`太郎が歩道で全体を進む時間は${T}秒。太郎が残りを${d}秒で進む間に、花子は出会うまで${m}秒進んだ。太郎の歩道上：花子の速さは${m}：${d}。`, `花子の全体の時間は${T}×${m}÷${d}＝${H}秒。`, `太郎の歩道上・普通の太郎・普通の花子の速さの比をそろえると${ground}：${walking}：${flower}。歩道は${ground}−${walking}＝${moving}。花子の歩道上は${flower}＋${moving}＝${flower+moving} → ${ground}×${T}÷${flower+moving}＝${B}秒。`]
    };
  }
};
TPL.ug6 = {
  sec: 'ug',
  src: '動く歩道・エスカレーター 確認問題4(1)〜(2)',
  name: '歩道でのすれちがいと故障（完全版）',
  skill: ['比', 'つるかめ算'],
  book: {
    m: 72,
    n: 27,
    D: 60,
    T: 40,
    p: 6,
    q: 5,
    f: 3
  },
  pick: r => {
    const k = ri(r, 1, 5);
    return {
      m: 72,
      n: 27,
      D: 60 * k,
      T: 40 * k,
      p: 6,
      q: 5,
      f: 3
    };
  },
  build({
    m,
    n,
    D,
    T,
    p,
    q,
    f
  }) {
    const a = Q(D * n, m - n),
      [v, belt] = ratio([m, n]),
      walk = v - belt,
      slow = Q(belt, f),
      broken = add(slow, Q(walk * p, q)),
      x = div(mul(sub(T, a), v), sub(v, broken));
    if (!isInt(a) || !isInt(x) || val(x) <= 0 || val(x) >= T) return null;
    return {
      lead: `駅と会場の間に、両方向とも同じ速さの動く歩道があります。よしおは駅から歩道上を歩き、あきこは会場から歩道上で立ったまま、同時に出発しました。よしおが${m}歩で出会い、さらに${n}歩で会場に着き、その${D}秒後にあきこが駅に着きました。帰りによしおは会場から歩道上を歩きました。初めは歩道が通常の${qH(Q(1, f))}の速さだったため歩く速さを${baiH(Q(p, q))}倍にし、歩道が直ったら通常の歩く速さに戻しました。帰り全体は${T}秒です。`,
      subs: [atSub('行きによしおが駅から会場まで進んだ時間は何秒ですか。', a.n, '秒'), atSub('帰りに故障中の歩道を歩いた時間は何秒ですか。', x.n, '秒')],
      steps: [`同じ時間に進む距離に注目すると、よしおの歩道上：歩道＝${m}：${n}＝${v}：${belt}。かかる時間は逆比 → 行きは${D}×${belt}÷${v - belt}＝${a.n}秒。`, `歩く速さ：歩道＝${walk}：${belt}。正常時は合計${v}、故障中は${walk}×${qH(Q(p, q))}＋${belt}÷${f}＝${qH(broken)}。`, `全部正常なら${a.n}秒、実際は${T}秒。全部を正常時の速さで${T}秒進む場合の余分な距離を、1秒あたりの不足分で割る → (${T}−${a.n})×${v}÷(${v}−${qH(broken)})＝${x.n}秒。`]
    };
  }
};
// 固定図形。数を変えても問う内容が変わらないものは原本の条件を保持する。
function atFanFig() {
  const pts = [[10, 85], [58, 12], [120, 8], [175, 5], [182, 105], [100, 98]],
    O = [117, 51];
  return atSvg(195, 115, atPoly(pts) + pts.map(p => atLine(...O, ...p)).join(''), 39);
}
TPL.ja3 = {
  sec: 'j1',
  src: '順列① 必修例題2',
  name: '6領域を4色すべてでぬり分ける',
  skill: ['場合分け'],
  fixed: true,
  book: {
    n: 6,
    c: 4
  },
  build() {
    return {
      lead: '図の6つの部分を、青・赤・黄・白の4色すべてを使ってぬります。辺を共有する部分には異なる色を使います。点だけで接する部分は同じ色でもよく、回転したものも区別します。',
      fig: atFanFig(),
      subs: [atSub('青を3か所に使う方法は何通りですか。', 2 * fact(3), '通り'), atSub('青と赤をそれぞれ2か所に使う方法は何通りですか。', 6 * 4 * 2 + 3 * 4 * 2, '通り'), atSub('ぬり方は全部で何通りですか。', 12 * 4 + 72 * nCr(4, 2), '通り')],
      steps: ['青3か所は1つおきの2通り。残り3か所を他の3色でぬる → 2×3×2×1＝12通り。', '青2か所の間が1領域なら6組、赤2か所は各4組。間が2領域なら3組、赤は各4組。残り2色を入れ替える → (6×4＋3×4)×2＝72通り。', '全部では、3回使う色を4色から選ぶ場合と、2回ずつ使う2色を選ぶ場合に分ける → 12×4＋72×6＝480通り。']
    };
  }
};
function atPatterns(n, edges) {
  const out = [],
    a = [0];
  function rec() {
    if (a.length === n) {
      out.push(a.slice());
      return;
    }
    for (let c = 0; c <= Math.max(...a) + 1; c++) {
      const i = a.length;
      if (edges.some(([x, y]) => y === i && a[x] === c || x === i && a[y] === c)) continue;
      a.push(c);
      rec();
      a.pop();
    }
  }
  rec();
  return out;
}
const atPerm = (n, k) => k > n ? 0 : fact(n) / fact(n - k);
function atBoardsFig() {
  let a = atPoly([[5, 15], [105, 15], [105, 85], [5, 85]]) + atLine(25, 15, 75, 85) + atLine(5, 65, 105, 40) + atText(55, 105, '図1');
  let b = atPoly([[125, 15], [225, 15], [225, 85], [125, 85]]) + atLine(145, 15, 165, 85) + atLine(205, 15, 195, 85) + atLine(125, 65, 225, 40) + atText(175, 105, '図2');
  return atSvg(235, 110, a + b, 58);
}
TPL.ja4 = {
  sec: 'j1',
  src: '順列① 確認問題2',
  name: '交差する線で分けた板のぬり方',
  skill: ['場合分け', '表'],
  book: {
    c: 3
  },
  pick: r => ({
    c: ri(r, 3, 5)
  }),
  build({
    c
  }) {
    const es1 = [[0, 1], [0, 2], [1, 3], [2, 3]],
      es2 = [[0, 1], [2, 3], [4, 5], [0, 2], [2, 4], [1, 3], [3, 5]],
      p1 = atPatterns(4, es1),
      p2 = atPatterns(6, es2),
      rows = nrng(2, Math.max(6, c)).map(k => [k, p1.filter(a => Math.max(...a) + 1 === k).length, p2.filter(a => Math.max(...a) + 1 === k).length]),
      a = p1.reduce((s, x) => s + atPerm(c, Math.max(...x) + 1), 0),
      b = p2.filter(x => Math.max(...x) + 1 === c).length * fact(c);
    return {
      lead: `図1・図2の板を、用意した異なる${c}色でぬります。辺を共有する部分は異なる色にし、回転や裏返しは区別します。`,
      fig: atBoardsFig(),
      subs: [atSub(`図1は${c}色のうち使わない色があってもよいとすると、何通りですか。`, a, '通り'), atSub(`図2は${c}色をすべて使うとすると、何通りですか。`, b, '通り')],
      steps: ['同じ色にする部分をひとまとめにし、まとまりの個数で場合分けする。となり合う部分が同じまとまりにならないようにする。', ntbl(['使う色数', '図1のまとめ方', '図2のまとめ方'], rows), `図1では、各まとめ方に${c}色から順に異なる色を割り当てて足す → ${a}通り。図2では${c}つにまとめた場合だけを使い、${c}色の並べ方を掛ける → ${b}通り。`]
    };
  }
};
TPL.ja5 = {
  sec: 'j1',
  src: '順列① 確認問題3',
  name: '中央と4つの外側をぬる円形模様',
  skill: ['回転', '場合分け'],
  fixed: true,
  book: {
    outer: 4,
    colors: 5
  },
  build() {
    let b = '<circle cx="65" cy="65" r="52" fill="white" stroke="#333"/><circle cx="65" cy="65" r="27" fill="white" stroke="#333"/>';
    [[65, 13, 65, 38], [65, 92, 65, 117], [13, 65, 38, 65], [92, 65, 117, 65]].forEach(p => b += atLine(...p));
    return {
      lead: '中央の円と、外側の4つの部分をぬり分けます。辺を共有する部分には違う色を使います。回して同じになる模様は1通りとし、裏返して同じになるだけの模様は別に数えます。',
      fig: atSvg(130, 130, b, 34),
      subs: [atSub('異なる5色をすべて使うと何通りですか。', fact(5) / 4, '通り'), atSub('異なる3色でぬると何通りですか。', 3, '通り')],
      steps: ['5色を1か所ずつ割り当てると5×4×3×2×1＝120通り。同じ模様を4回数えるので120÷4＝30通り。', '3色では、中央の色を決めると、外側は残り2色を交互に置くしかない。回転で重なるので、中央の色の選び方の3通り。']
    };
  }
};
// 区別しない皿は、どの果物が同じ皿かで分ける。
TPL.wd7 = {
  sec: 'wb',
  src: '和分解 確認問題4',
  name: '異なる果物を皿と人に分ける',
  skill: ['書き出し', '区別'],
  book: {
    n: 3,
    p: 3
  },
  pick: r => ({
    n: ri(r, 3, 5),
    p: ri(r, 2, 4)
  }),
  build({
    n,
    p
  }) {
    const patterns = atPatterns(n, []).filter(a => Math.max(...a) < p),
      groups = {};
    for (const a of patterns) {
      const sizes = Array.from({
        length: Math.max(...a) + 1
      }, (_, i) => a.filter(x => x === i).length).sort((a, b) => b - a).join('・');
      groups[sizes] = (groups[sizes] || 0) + 1;
    }
    const names = ['ミカン', 'リンゴ', 'モモ', 'ナシ', 'カキ'].slice(0, n);
    return {
      lead: `${names.join('・')}が1個ずつあり、同じ種類の果物はありません。すべてを分けます。`,
      subs: [atSub(`区別のつかない${p}枚の皿に分けます。空の皿があってもよいとすると何通りですか。`, patterns.length, '通り'), atSub(`区別できる${p}人に分けます。何ももらわない人がいてもよいとすると何通りですか。`, p ** n, '通り')],
      steps: ['皿は置く順を区別しない。皿に入る個数の組ごとに、同じ皿に入れる果物の組を選ぶ。', ntbl(['空でない皿の個数の組', '果物の分け方'], Object.entries(groups).map(([k, v]) => [k, v])), `皿の場合は表の合計${patterns.length}通り。人の場合は果物1個ごとにもらう人を${p}人から選べる → ${Array(n).fill(p).join('×')}＝${p ** n}通り。`]
    };
  }
};
function atSolidEdges(cubes) {
  const edges = new Map();
  for (const [x, y, z] of cubes) for (let dx = 0; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) for (let dz = 0; dz <= 1; dz++) {
    const p = [x + dx, y + dy, z + dz];
    for (let k = 0; k < 3; k++) if ([dx, dy, dz][k] === 0) {
      const q = p.slice();
      q[k]++;
      edges.set(p.join(',') + '|' + q.join(','), [p, q]);
    }
  }
  return [...edges.values()];
}
function atSolidFig(cubes, labels) {
  const es = atSolidEdges(cubes),
    proj = ([x, y, z]) => [20 + 40 * x + 16 * y, 140 - 40 * z - 16 * y];
  let s = es.map(([p, q]) => atLine(...proj(p), ...proj(q), p[1] && q[1] ? 'stroke-dasharray="3 2"' : '')).join('');
  for (const [name, p] of Object.entries(labels)) {
    const [x, y] = proj(p);
    s += `<circle cx="${x}" cy="${y}" r="2.5" fill="#333"/>` + atText(x + (name === 'A' ? -9 : 10), y + (name === 'A' ? 14 : -5), name);
  }
  return atSvg(190, 160, s, 48);
}
const atStairs = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 0, 1]],
  atCube = [];
for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) atCube.push([x, y, z]);
function atWays3(es, end, skip, blocked) {
  const ways = new Map([['0,0,0', 1]]);
  const verts = new Set(es.flat().map(p => p.join(',')));
  for (let sum = 1; sum <= end.reduce((a, b) => a + b, 0); sum++) for (const key of verts) {
    const p = key.split(',').map(Number);
    if (p.reduce((a, b) => a + b, 0) !== sum || p.some((v, i) => v > end[i]) || skip && key === skip.join(',')) continue;
    let n = 0;
    for (const [a, b] of es) if (b.join(',') === key && (!blocked || a.join(',') + '|' + key !== blocked)) n += ways.get(a.join(',')) || 0;
    ways.set(key, n);
  }
  return {
    n: ways.get(end.join(',')),
    ways
  };
}
TPL.rd5 = {
  sec: 'mc',
  src: '道順 必修例題2',
  name: '段差のある立体の辺を通る最短経路',
  skill: ['書きこみ'],
  fixed: true,
  book: {
    cubes: 4
  },
  build() {
    const {
      n,
      ways
    } = atWays3(atSolidEdges(atStairs), [3, 1, 2]);
    return {
      lead: '同じ大きさの小立方体4個を、下に横3個、右端の上に1個重ねました。図のAからBへ、小立方体の辺だけを通り、最短距離で進みます。',
      fig: atSolidFig(atStairs, {
        A: [0, 0, 0],
        B: [3, 1, 2]
      }),
      subs: [atSub('最短経路は何通りですか。', n, '通り')],
      steps: ['最短経路では、右・奥・上へだけ進む。Aに1を書き、各頂点へ来る方法は、その直前の頂点に書いた数の和にする。', ntbl(['高さ', '手前（左→右）', '奥（左→右）'], [0, 1, 2].map(z => [z, [0, 1, 2, 3].map(x => ways.get([x, 0, z].join(',')) || '—').join('・'), [0, 1, 2, 3].map(x => ways.get([x, 1, z].join(',')) || '—').join('・')])), `Bでは15＋7＋20＝<b>${n}通り</b>。`]
    };
  }
};
TPL.rd6 = {
  sec: 'mc',
  src: '道順 確認問題2',
  name: '8個の小立方体の最短経路と通れない点・辺',
  skill: ['全体から引く'],
  fixed: true,
  book: {
    n: 2
  },
  build() {
    const all = nCr(6, 2) * nCr(4, 2),
      pass = fact(3) ** 2,
      edge = fact(3) * 2;
    return {
      lead: '小立方体8個を2×2×2に積みました。Aは手前・左・下、Cは奥・右・上の頂点、Bは立体の中心、Dは右側面の中心です。小立方体の辺に沿って、AからCへ最短距離で進みます。内部の辺も通れます。',
      fig: atSolidFig(atCube, {
        A: [0, 0, 0],
        B: [1, 1, 1],
        C: [2, 2, 2],
        D: [2, 1, 1]
      }),
      subs: [atSub('Bを通らない経路は何通りですか。', all - pass, '通り'), atSub('辺BDを通らない経路は何通りですか。', all - edge, '通り')],
      steps: ['最短では右・奥・上を各2回進む。右2回の位置を6か所から選び、奥2回を残り4か所から選ぶ → 15×6＝90通り。', 'Bを通ると、A→Bが6通り、B→Cも6通り → 90−6×6＝54通り。', '辺BDを通ると、A→Bが6通り、D→Cは奥と上を1回ずつの2通り → 90−6×2＝78通り。']
    };
  }
};
TPL.zf2 = {
  sec: 'zk',
  src: '図形と場合の数 必修例題2',
  name: '正方形の頂点と中点で作る三角形',
  skill: ['形ごとに数える', '全体から引く'],
  fixed: true,
  book: {
    side: 4
  },
  build() {
    let s = atPoly([[15, 15], [115, 15], [115, 115], [15, 115]]);
    const pts = {
      A: [15, 15],
      B: [15, 115],
      C: [115, 115],
      D: [115, 15],
      E: [15, 65],
      F: [65, 115],
      G: [115, 65],
      H: [65, 15]
    };
    for (const [k, [x, y]] of Object.entries(pts)) s += `<circle cx="${x}" cy="${y}" r="2"/>` + atText(x + (x === 15 ? -10 : x === 115 ? 10 : 0), y + (y === 15 ? -6 : 14), k);
    return {
      lead: '1辺4cmの正方形ABCDで、E・F・G・HはそれぞれAB・BC・CD・DAの中点です。この8点から3点を選んで、三角形の頂点にします。',
      fig: atSvg(138, 135, s, 35),
      subs: [atSub('直角二等辺三角形は何個できますか。', 3 * 4, '個'), atSub('三角形は全部で何個できますか。', nCr(8, 3) - 4, '個')],
      steps: ['直角二等辺三角形は、角の小さい三角形、正方形の半分、3つの中点を結ぶものの3種類。各4個ずつ → 3×4＝12個。', '8点から3点を選ぶ組は8×7×6÷(3×2×1)＝56通り。同じ辺の上の3点は三角形にならず、4組ある → 56−4＝52個。']
    };
  }
};
TPL.zf5 = {
  sec: 'zk',
  src: '図形と場合の数 確認問題2',
  name: 'でこぼこの正方形タイルの長方形',
  skill: ['場合分け', '表'],
  fixed: true,
  book: {
    width: 4,
    height: 3,
    cap: 2
  },
  build() {
    let b = '';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (y > 0 || x === 1 || x === 2) b += `<rect x="${10 + 25 * x}" y="${10 + 25 * y}" width="25" height="25" fill="white" stroke="#333"/>`;
    return {
      lead: '同じ正方形のタイルを、下の長方形に横4枚・縦3枚、さらに上の中央に2枚並べました。タイルの辺と平行な線を辺にする長方形を数えます。正方形も含めます。',
      fig: atSvg(120, 120, b, 33),
      subs: [atSub('図の中の長方形は全部で何個ですか。', nCr(5, 2) * nCr(4, 2) + nCr(3, 2) * 4, '個')],
      steps: ['下の4×3の部分だけでできる長方形は、縦の線5本から2本・横の線4本から2本を選ぶ → 10×6＝60個。', '一番上の2枚を含むものは、中央の縦線3本から2本を選び、下の辺を4段階から選ぶ → 3×4＝12個。', '60＋12＝72個。']
    };
  }
};
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJuYW1lcyI6WyJhdFN1YiIsInEiLCJ2IiwidW5pdCIsImEiLCJBcnJheSIsImlzQXJyYXkiLCJqb2luIiwiTnVtYmVyIiwiaXNJbnRlZ2VyIiwiZGVjT2siLCJRIiwiTWF0aCIsInJvdW5kIiwicUgiLCJhdFN2ZyIsInciLCJoIiwiYm9keSIsIm1tIiwiYXRMaW5lIiwieCIsInkiLCJYIiwiWSIsImV4dHJhIiwiYXRUZXh0IiwidCIsImF0UG9seSIsInB0cyIsImZpbGwiLCJtYXAiLCJwIiwiYXRSb3ciLCJmaWdzIiwiYXREY291bnQiLCJuIiwieiIsImMiLCJlIiwiYXREaXZMaXN0IiwiayIsImxlbmd0aCIsInB1c2giLCJUUEwiLCJ5ZDYiLCJzZWMiLCJzcmMiLCJuYW1lIiwic2tpbGwiLCJib29rIiwiZCIsInBpY2siLCJyIiwicmkiLCJidWlsZCIsImIiLCJsZWFkIiwic3VicyIsInN0ZXBzIiwiYXRCYXNlRmlnIiwibGFiZWwiLCJqIiwiZmxvb3IiLCJwcyIsIm5iNCIsImRpZ3MiLCJkaXIiLCJmaWciLCJjb25jYXQiLCJ0b1N0cmluZyIsImF0T2N0RmlnIiwicyIsIlIiLCJTUVJUMV8yIiwidSIsIm9mZiIsImR4IiwiZHkiLCJXIiwiZmc0IiwibSIsIm50YmwiLCJmZzUiLCJnY2QiLCJpIiwiYW5zIiwid2E0IiwiaG90ZWwiLCJiYXNlIiwibWlkIiwicGxhbmUiLCJ0YzUiLCJOIiwiTSIsInJvd3MiLCJhdEFyZWFGaWciLCJnIiwibCIsIm1heCIsInRvcCIsImJvdCIsInNkNiIsIlMiLCJyciIsImRldCIsImFicyIsImJzNiIsImYiLCJldmVyeSIsImZySCIsInN0NSIsIkMiLCJjb21tb24iLCJBIiwiQiIsInJhdGlvIiwibWkzIiwibm93IiwicGFzdCIsIkYiLCJIIiwiRCIsIm1pNCIsInRvdGFsIiwic3VtIiwiZHQiLCJhdEdlYXJGaWciLCJzaXplcyIsInNjIiwiZm9yRWFjaCIsIngwIiwiUEkiLCJjb3MiLCJzaW4iLCJwcjUiLCJhbGwiLCJsY20iLCJwcjYiLCJ5ZW4iLCJsZWZ0IiwiZG9sbGFyIiwiY2hhbmdlIiwiZXVybyIsInNwZW5kIiwicmF0ZSIsInVzZWQiLCJlcXVpdiIsInRyNyIsInJ1biIsInZzIiwidkEiLCJ2QiIsInZDIiwidDAiLCJnYXAiLCJiYWNrIiwiZW5kIiwiYWRkIiwiZGl2IiwibXVsIiwidmFsIiwiZGlzdCIsInN1YiIsInNlY09rIiwibWluQW5zIiwibWluSCIsInNoNiIsIlAiLCJVIiwic2g0IiwiYWMiLCJmaXJzdCIsInRpbWVzIiwibnJuZyIsImNlaWwiLCJvdTQiLCJhdFRyaXBGaWciLCJUIiwiY29udiIsIm91NSIsIk8iLCJsYXN0IiwiaHI1Iiwib3V0IiwiZmxhdCIsInVwIiwiZG93biIsImF2ZyIsImhpbGxzIiwiZGlmZiIsInNvbWUiLCJmZiIsInV1IiwidHU1IiwiTCIsIksiLCJpc0ludCIsInR1NiIsInJ5NCIsImRhIiwiZGIiLCJvbmUiLCJmbG93IiwiZGMiLCJyeTUiLCJzbG93IiwidWc1IiwicmF0aW9BIiwid2Fsa0giLCJ3YWxrQSIsImJlbHQiLCJzZWNIIiwidWc2Iiwid2FsayIsImJyb2tlbiIsImJhaUgiLCJhdEZhbkZpZyIsImphMyIsImZpeGVkIiwiZmFjdCIsIm5DciIsImF0UGF0dGVybnMiLCJlZGdlcyIsInJlYyIsInNsaWNlIiwicG9wIiwiYXRQZXJtIiwiYXRCb2FyZHNGaWciLCJqYTQiLCJlczEiLCJlczIiLCJwMSIsInAyIiwiZmlsdGVyIiwicmVkdWNlIiwiamE1Iiwib3V0ZXIiLCJjb2xvcnMiLCJ3ZDciLCJwYXR0ZXJucyIsImdyb3VwcyIsImZyb20iLCJfIiwic29ydCIsIm5hbWVzIiwiT2JqZWN0IiwiZW50cmllcyIsImF0U29saWRFZGdlcyIsImN1YmVzIiwiTWFwIiwiZHoiLCJzZXQiLCJ2YWx1ZXMiLCJhdFNvbGlkRmlnIiwibGFiZWxzIiwiZXMiLCJwcm9qIiwiYXRTdGFpcnMiLCJhdEN1YmUiLCJhdFdheXMzIiwic2tpcCIsImJsb2NrZWQiLCJ3YXlzIiwidmVydHMiLCJTZXQiLCJrZXkiLCJzcGxpdCIsImdldCIsInJkNSIsInJkNiIsInBhc3MiLCJlZGdlIiwiemYyIiwic2lkZSIsIkUiLCJHIiwiemY1Iiwid2lkdGgiLCJoZWlnaHQiLCJjYXAiXSwic291cmNlcyI6WyLov73liqDllY/poYwuanMiXSwic291cmNlc0NvbnRlbnQiOlsiLyog4pWQ4pWQIOS/neeVmeWIhuOBrui/veWKoOOAguaXouWtmOOBsuOBquW9ouOBr+WkieabtOOBl+OBquOBhCDilZDilZAgKi9cbmNvbnN0IGF0U3ViID0gKHEsIHYsIHVuaXQgPSAnJykgPT4gKHsgcSwgdiwgYTogQXJyYXkuaXNBcnJheSh2KSA/IHYuam9pbign44CBJykgKyB1bml0IDogYCR7TnVtYmVyLmlzSW50ZWdlcih2KSA/IHYgOiBkZWNPayhRKE1hdGgucm91bmQodiAqIDEwMDAwKSwgMTAwMDApKSA/IHYgOiBxSChRKE1hdGgucm91bmQodiAqIDEwMDAwKSwgMTAwMDApKX0ke3VuaXR9YCB9KTtcbmNvbnN0IGF0U3ZnID0gKHcsaCxib2R5LG1tPTQ1KSA9PiBgPHN2ZyB4bWxucz1cImh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnXCIgdmlld0JveD1cIjAgMCAke3d9ICR7aH1cIiB3aWR0aD1cIiR7bW19bW1cIiBoZWlnaHQ9XCIke21tKmgvd31tbVwiIHN0eWxlPVwiZm9udDoxMnB4IHNhbnMtc2VyaWY7b3ZlcmZsb3c6dmlzaWJsZVwiPiR7Ym9keX08L3N2Zz5gO1xuY29uc3QgYXRMaW5lID0gKHgseSxYLFksZXh0cmE9JycpID0+IGA8cGF0aCBkPVwiTSR7eH0sJHt5fUwke1h9LCR7WX1cIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiMzMzNcIiAke2V4dHJhfS8+YDtcbmNvbnN0IGF0VGV4dCA9ICh4LHksdCkgPT4gYDx0ZXh0IHg9XCIke3h9XCIgeT1cIiR7eX1cIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiPiR7dH08L3RleHQ+YDtcbmNvbnN0IGF0UG9seSA9IChwdHMsZmlsbD0nd2hpdGUnKSA9PiBgPHBvbHlnb24gcG9pbnRzPVwiJHtwdHMubWFwKHA9PnAuam9pbignLCcpKS5qb2luKCcgJyl9XCIgZmlsbD1cIiR7ZmlsbH1cIiBzdHJva2U9XCIjMzMzXCIvPmA7XG5jb25zdCBhdFJvdyA9IGZpZ3MgPT4gYDxkaXYgY2xhc3M9XCJhdC1maWdzXCI+JHtmaWdzLmpvaW4oJycpfTwvZGl2PmA7XG4vLyDntITmlbDjga7lgIvmlbDjga/ntKDlm6DmlbDjga7mjIfmlbDjgYvjgonmsYLjgoHjgIHlgJnoo5zjgpLlsI/jgZXjgYTpoIbjgavmlbTnkIbjgZnjgovjgIJcbmZ1bmN0aW9uIGF0RGNvdW50KG4peyBsZXQgej1uLCBjPTE7IGZvcihsZXQgcD0yO3AqcDw9ejtwKyspe2xldCBlPTA7d2hpbGUoeiVwPT09MCl7ei89cDtlKys7fWMqPWUrMTt9cmV0dXJuIGMqKHo+MT8yOjEpOyB9XG5mdW5jdGlvbiBhdERpdkxpc3QoYyxrKXsgY29uc3QgYT1bXTtmb3IobGV0IG49MTthLmxlbmd0aDxrJiZuPD0xMDAwMDtuKyspaWYoYXREY291bnQobik9PT1jKWEucHVzaChuKTtyZXR1cm4gYTsgfVxuVFBMLnlkNj17c2VjOid5ZCcsc3JjOifntITmlbAg56K66KqN5ZWP6aGMMScsbmFtZTon57SE5pWw44Gu5YCL5pWw44GL44KJ5pW05pWw44KS5bCP44GV44GE6aCG44Gr5o6i44GZJyxza2lsbDpbJ+e0oOWboOaVsOWIhuinoycsJ+abuOOBjeWHuuOBlyddLGJvb2s6e2M6OCxrOjMsZDoxMn0scGljazpyPT4oe2M6cGljayhyLFs0LDYsOCw5LDEwLDEyXSksazpyaShyLDIsNSksZDpwaWNrKHIsWzYsOCw5LDEwLDEyLDE2XSl9KSxidWlsZCh7YyxrLGR9KXtjb25zdCBhPWF0RGl2TGlzdChjLGspLGI9YXREaXZMaXN0KGQsMSlbMF07cmV0dXJuIHtsZWFkOifntITmlbDjga7lgIvmlbDjgpLmiYvjgYzjgYvjgorjgavjgIHmraPjga7mlbTmlbDjgpLmjqLjgZfjgb7jgZnjgIInLHN1YnM6W2F0U3ViKGDntITmlbDjgYwke2N95YCL44GC44KL5pW05pWw44Gu44GG44Gh44CB5bCP44GV44GE5pa544GL44KJJHtrfeeVquebruOBr+OBhOOBj+OBpOOBp+OBmeOBi+OAgmAsYVtrLTFdKSxhdFN1Yihg57SE5pWw44GMJHtkfeWAi+OBguOCi+aVtOaVsOOBruOBhuOBoeOAgeacgOWwj+OBr+OBhOOBj+OBpOOBp+OBmeOBi+OAgmAsYildLHN0ZXBzOltg57Sg5Zug5pWw44KS5ZCM44GY44KC44Gu44GU44Go44Gr44G+44Go44KB44KL44CC5oyH5pWw44GrMeOCkui2s+OBl+OBn+aVsOOBruepjeOBjOe0hOaVsOOBruWAi+aVsOOAgiR7Y33jgpIy5Lul5LiK44Gu5pWw44Gu56mN44Gr5YiG44GR44CB5oyH5pWw44Gu57WE44KS6ICD44GI44KL44CCYCxg44Gd44Gu5b2i44Gr5bCP44GV44GE57Sg5pWw44KS5YWl44KM44CB5bCP44GV44GE6aCG44Gr5pW055CG44GZ44KL44GoICR7YS5qb2luKCfjgIEnKX0g4oaSIDxiPiR7YVtrLTFdfTwvYj5gLGDlkIzmp5jjgavntITmlbAke2R95YCL44Gu5YCZ6KOc44KS5q+U44G544KL44CC5pyA5bCP44GvJHtifeOAgue0oOWboOaVsOOBruaMh+aVsOOBi+OCieaVsOOBiOOCi+OBqOe0hOaVsOOBryR7YXREY291bnQoYil95YCL44CCYF19O319O1xuZnVuY3Rpb24gYXRCYXNlRmlnKG4sbGFiZWwsbW09MTIpe2xldCBiPScnO2ZvcihsZXQgaj0wO2o8MztqKyspe2NvbnN0IHk9MytqKjI1LGQ9TWF0aC5mbG9vcihuLzUqKmopJTU7IGNvbnN0IHBzPVtbXSxbWzI1LHldLFsyNSx5KzI1XSxbMTIuNSx5KzEyLjVdXSxbWzAseSsyNV0sWzI1LHkrMjVdLFsxMi41LHkrMTIuNV1dLFtbMCx5XSxbMCx5KzI1XSxbMTIuNSx5KzEyLjVdXSxbWzAseV0sWzI1LHldLFsxMi41LHkrMTIuNV1dXTtpZihkKWIrPWF0UG9seShwc1tkXSwnIzg4OCcpO2IrPWA8cmVjdCB4PVwiMFwiIHk9XCIke3l9XCIgd2lkdGg9XCIyNVwiIGhlaWdodD1cIjI1XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMzMzXCIvPmArYXRMaW5lKDAseSwyNSx5KzI1KSthdExpbmUoMjUseSwwLHkrMjUpO31yZXR1cm4gYXRTdmcoMzUsOTQsYDxnIHRyYW5zZm9ybT1cInRyYW5zbGF0ZSg1IDApXCI+JHtifTwvZz5gK2F0VGV4dCgxNy41LDkyLGxhYmVsKSxtbSk7fVxuVFBMLm5iND17c2VjOiduYicsc3JjOidO6YCy5pWwIOeiuuiqjeWVj+mhjDEnLG5hbWU6JzXpgLLmlbDjgpIz5q6144Gu44Gs44KK5YiG44GR44Gn6KGo44GZJyxza2lsbDpbJ+S9jeWPluOCiiddLGJvb2s6e3g6NzYseToxMDh9LHBpY2s6cj0+KHt4OnJpKHIsMjYsMTI0KSx5OnJpKHIsMjYsMTI0KX0pLGJ1aWxkKHt4LHl9KXtjb25zdCBkaWdzPVt5JTUsTWF0aC5mbG9vcih5LzUpJTUsTWF0aC5mbG9vcih5LzI1KV0sZGlyPVsn44Gq44GXJywn5Y+zJywn5LiLJywn5bemJywn5LiKJ107cmV0dXJuIHtsZWFkOicz5q6144Gu5ZCE5q2j5pa55b2i44KS5a++6KeS57ea44GnNOOBpOOBq+WIhuOBkeOBvuOBl+OBn+OAguWQhOauteOBr+OAjOOBrOOCieOBquOBhOODu+WPs+ODu+S4i+ODu+W3puODu+S4iuOAjeOBrjXpgJrjgorjgafjgZnjgILkuIvjga4x44CcNeOAgTE344CBMznjga7ooajjgZfmlrnjgYvjgonopo/liYfjgpLopovjgaTjgZHjgarjgZXjgYTjgILkuIrjga7mrrXjgYzmnIDjgoLlsI/jgZXjgYTkvY3jgafjgZnjgIInLGZpZzphdFJvdyhbMSwyLDMsNCw1LDE3LDM5XS5tYXAobj0+YXRCYXNlRmlnKG4sbiw5KSkuY29uY2F0KFthdEJhc2VGaWcoeCwnWCcsOSksYXRCYXNlRmlnKDAsJ+iomOWFpeeUqCcsOSldKSksc3ViczpbYXRTdWIoJ1jjga7lm7PjgYzooajjgZnmlbTmlbDjga/jgYTjgY/jgaTjgafjgZnjgYvjgIInLHgpLHtxOmAke3l944KS6KGo44GZ44KI44GG44Gr44CM6KiY5YWl55So44CN44Gu5Zuz44KS44Gs44KK44Gq44GV44GE44CCYCx2Ok51bWJlcih5LnRvU3RyaW5nKDUpKSxhOmF0QmFzZUZpZyh5LCcnLDEwKStg5LiK44GL44KJJHtkaWdzLm1hcChkPT5kaXJbZF0pLmpvaW4oJ+ODuycpfWB9XSxzdGVwczpbJzHjgJw044Gv5LiK44Gu5q6144Gu5Y+z44O75LiL44O75bem44O75LiK44CCNeOBp+asoeOBruauteOBuOe5sOOCiuS4iuOBjOOCi+OAguS4iuOBi+OCiTHjgIE144CBMjXjga7kvY3jgIInLGAke3h944Gu5Zuz44GvIDHDlyR7eCU1fe+8izXDlyR7TWF0aC5mbG9vcih4LzUpJTV977yLMjXDlyR7TWF0aC5mbG9vcih4LzI1KX3vvJ0ke3h9YCxgJHt5feOCkjXjgafnubDjgorov5TjgZflibLjgorjgIHkvZnjgorjgpLkuIrjga7mrrXjgYvjgonlhaXjgozjgosg4oaSICR7ZGlncy5qb2luKCfjgIEnKX3jgILkuIrjgYvjgokke2RpZ3MubWFwKGQ9PmRpcltkXSkuam9pbign44O7Jyl944KS44Gs44KL44CCYF19O319O1xuLy8g5YWr6KeS5b2i44Gv5Zue6Lui44GX44Gf5qC85a2Q5LiK44Gr572u44GP44CC6buS44GE44GZ44GN6ZaT44Gv5a6f6Zqb44Gr6L6644KS5YWx5pyJ44GZ44KL5q2j5pa55b2i44CCXG5mdW5jdGlvbiBhdE9jdEZpZyhuLHMpe2NvbnN0IFI9TWF0aC5TUVJUMV8yLGE9MS1SLHU9MjIsb2ZmPTIwO2NvbnN0IHA9KHgseSk9PltvZmYreCp1LG9mZit5KnVdLHY9W1stYSwtUl0sW2EsLVJdLFtSLC1hXSxbUixhXSxbYSxSXSxbLWEsUl0sWy1SLGFdLFstUiwtYV1dO2xldCBiPScnO2ZvcihsZXQgeT0wO3k8PTIqbjt5KyspZm9yKGxldCB4PTA7eDw9MipuO3grKylpZigoeCt5KSUyPT09MCliKz1hdFBvbHkodi5tYXAoKFtkeCxkeV0pPT5wKHgrZHgseStkeSkpKTtlbHNlIGlmKHg+MCYmeT4wJiZ4PDIqbiYmeTwyKm4pYis9YXRQb2x5KFtbLWEsLWFdLFthLC1hXSxbYSxhXSxbLWEsYV1dLm1hcCgoW2R4LGR5XSk9PnAoeCtkeCx5K2R5KSksJyM1NTUnKTtjb25zdCBXPTQwKzIqbip1O3JldHVybiBhdFN2ZyhXLFcrMjAsYithdFRleHQoVy8yLFcrMTUsYCR7bn3nlarnm67jg7vovroke3N9Y21gKSwyOSk7fVxuVFBMLmZnND17c2VjOidmZycsc3JjOiflm7PlvaLjgajopo/liYcg56K66KqN5ZWP6aGMMicsbmFtZTon5q2j5YWr6KeS5b2i44Gu5Lim44Gz44Go6buS44GE5q2j5pa55b2iJyxza2lsbDpbJ+ihqCcsJ+imj+WJhyddLGJvb2s6e246MTAsbToyMCxzOjF9LHBpY2s6cj0+KHtuOnJpKHIsNSwxNCksbTpyaShyLDE1LDI1KSxzOnJpKHIsMSwzKX0pLGJ1aWxkKHtuLG0sc30pe3JldHVybiB7bGVhZDpgMei+uiR7c31jbeOBruato+WFq+inkuW9ouOCkuOAgeWbs+OBrjHjg7sy44O7M+eVquebruOBruOCiOOBhuOBq+WkluOBuOWil+OChOOBl+OBvuOBmeOAguWFq+inkuW9ouOBq+OBr+OBleOBvuOCjOOBn+ato+aWueW9ouOBruOBmeOBjemWk+OCkum7kuOBj+OBrOOCiuOBvuOBmeOAgmAsZmlnOmF0Um93KFsxLDIsM10ubWFwKGs9PmF0T2N0RmlnKGsscykpKSxzdWJzOlthdFN1YihgJHtufeeVquebruOBrum7kuOBhOato+aWueW9ouOBr+S9leWAi+OBp+OBmeOBi+OAgmAsMipuKihuLTEpLCflgIsnKSxhdFN1YihgJHtufeeVquebruOBruato+WFq+inkuW9ouOBr+S9leWAi+OBp+OBmeOBi+OAgmAsbipuKyhuKzEpKioyLCflgIsnKSxhdFN1YihgJHtufeeVquebruOBruWbs+W9ouWFqOS9k+OBruWRqOOBrumVt+OBleOBr+S9lWNt44Gn44GZ44GL44CCYCwoMjQqbis4KSpzLCdjbScpLGF0U3ViKGDpu5LjgYTmraPmlrnlvaLjgYwkezIqbSoobS0xKX3lgIvjgYLjgovlm7PlvaLjga7mraPlhavop5LlvaLjga/kvZXlgIvjgafjgZnjgYvjgIJgLG0qbSsobSsxKSoqMiwn5YCLJyldLHN0ZXBzOltudGJsKFsn55Wq55uuJywxLDIsMyw0XSxbWyfpu5InLDAsNCwxMiwyNF0sWyflhavop5LlvaInLDUsMTMsMjUsNDFdLFsn5ZGoKGNtKScsMzIqcyw1NipzLDgwKnMsMTA0KnNdXSksYOm7kuOBrzTjgIE444CBMTLjgIHigKbjgajlopfjgZkg4oaSIDTDlygx77yL4oCm77yLJHtuLTF9Ke+8nSR7MipuKihuLTEpfeWAi+OAguWFq+inkuW9ouOBryR7bn3DlyR7bn3vvIske24rMX3DlyR7bisxfe+8nSR7bipuKyhuKzEpKioyfeWAi+OAgmAsYOWRqOOBr+WIneOCgSR7MzIqc31jbeOAgTHlm57jgavjgaTjgY0kezI0KnN9Y23lopfjgZkg4oaSICR7MzIqc33vvIskezI0KnN9w5cke24tMX3vvJ0keygyNCpuKzgpKnN9Y23jgIJgLGDpu5Ljga7lgIvmlbDjgpI044Gn5Ymy44KL44GoJHttKihtLTEpLzJ944CCMeOBi+OCiSR7bS0xfeOBvuOBp+OBruWSjOOBquOBruOBpyR7bX3nlarnm64g4oaSIOWFq+inkuW9oiR7bSptKyhtKzEpKioyfeWAi+OAgmBdfTt9fTtcblRQTC5mZzU9e3NlYzonZmcnLHNyYzon5Zuz5b2i44Go6KaP5YmHIOeiuuiqjeWVj+mhjDMnLG5hbWU6J+ebtOinkuS4ieinkuW9ouOBruS4reOBruato+aWueW9ouOCv+OCpOODqycsc2tpbGw6Wyflr77op5Lnt5onLCflr77np7AnXSxib29rOnt3OjE3LGg6OH0scGljazpyPT4oe3c6cmkociwxMCwyMyksaDpyaShyLDUsMTIpfSksYnVpbGQoe3csaH0pe2lmKGdjZCh3LGgpIT09MSlyZXR1cm4gbnVsbDtsZXQgYj1hdFBvbHkoW1sxMCw5NV0sWzE5MCw5NV0sWzE5MCwxMF1dKTtmb3IobGV0IGk9MTtpPHc7aSsrKWIrPWF0TGluZSgxMCsxODAqaS93LDk1LDEwKzE4MCppL3csOTUtODUqaS93LCdzdHJva2U9XCIjYmJiXCInKTtmb3IobGV0IGo9MTtqPGg7aisrKWIrPWF0TGluZSgxMCsxODAqai9oLDk1LTg1KmovaCwxOTAsOTUtODUqai9oLCdzdHJva2U9XCIjYmJiXCInKTtiKz1hdFRleHQoMTAwLDExMixgJHt3fWNtYCkrYXRUZXh0KDIxMyw1NSxgJHtofWNtYCk7Y29uc3QgYW5zPSh3Kmgtdy1oKzEpLzI7cmV0dXJuIHtsZWFkOiflm7Pjga7nm7Top5LkuInop5LlvaLjgavjgIEx6L66MWNt44Gu5q2j5pa55b2i44Gu44K/44Kk44Or44KS44CB6L6644GM5bqV6L6644O76auY44GV44Gr5bmz6KGM44Gr44Gq44KL44KI44GG44Gr5pW344GN44G+44GZ44CC5YiH44Gj44Gf44K/44Kk44Or44Gv5L2/44GE44G+44Gb44KT44CCJyxmaWc6YXRTdmcoMjM1LDEyMCxiLDUyKSxzdWJzOlthdFN1Yign5pyA44KC5aSa44GP5pW344GP44Go5L2V5p6a5YWl44KK44G+44GZ44GL44CCJyxhbnMsJ+aemicpXSxzdGVwczpbYOWQjOOBmOS4ieinkuW9ouOCkuOCguOBhjHmnprlkIjjgo/jgZvjgIEke3d9w5cke2h944Gu6ZW35pa55b2i44Gr44GZ44KL44CC5pac6L6644GM5YaF6YOo44KS6YCa44KL44Oe44K544Gv44CBJHt3fe+8iyR7aH3iiJIx77ydJHt3K2gtMX3mnprvvIjjgZ/jgabjg7vmqKrjga7liIblibLmlbDjgavlhbHpgJrjga7ntITmlbDjgYzjgarjgYTjgZ/jgoHvvInjgIJgLGDjgZ3jgozjgpLpmaTjgY/jg57jgrnjga8y44Gk44Gu5LiJ6KeS5b2i44Gr5ZCM5pWw44Ga44Gk5YWl44KLIOKGkiAoJHt3Kmh94oiSJHt3K2gtMX0pw7cy77ydPGI+JHthbnN95p6aPC9iPmBdfTt9fTtcblRQTC53YTQ9e3NlYzond2EnLHNyYzon5ZKM5beu566X44O75YiG6YWN566XIOeiuuiqjeWVj+mhjDMnLG5hbWU6JzXkurrjga7ml4XooYzku6PjgpLmrrXpmo7jgavliIbjgZHjgabmuIXnrpcnLHNraWxsOlsn57ea5YiG5ZuzJ10sYm9vazp7YToyMzAwMCxjOjQwMDAsZTo2MDAwLHQ6NTAwLGhvdGVsOjgyMDB9LHBpY2s6cj0+KHthOjEwMDAqcmkociwxMiwyOCksYzoxMDAwKnJpKHIsMiw1KSxlOjEwMDAqcmkociw0LDgpLHQ6MTAwKnJpKHIsMiw4KSxob3RlbDoxMDAqcmkociw3MCwxMDApfSksYnVpbGQoe2EsYyxlLHQsaG90ZWx9KXtjb25zdCBiYXNlPWhvdGVsKjUtYy1lLG1pZD1iYXNlKzUqdCxwbGFuZT0obWlkK2EpLzU7aWYoIU51bWJlci5pc0ludGVnZXIocGxhbmUpfHxiYXNlPGV8fG1pZDxhKXJldHVybiBudWxsO3JldHVybiB7bGVhZDpgNeS6ukHjgJxF44Gn5peF6KGM44GX44CBQeOBr+WFqOWToeOBruiIquepuuWIuOOAgULjga/jg6zjg7Pjgr/jgqvjg7zjgIFD44Gv6aOf5LqL44CBROOBr+Wuv+OAgUXjga/lnJ/nlKPjga7ku6Pph5HjgpLnq4vjgabmm7/jgYjjgb7jgZfjgZ/jgILmrKHjga7poIbjgacx5Lq644Gu6LKg5ouF44KS562J44GX44GP44GX44G+44GZ44CC4pGgQuOBjEHjgbgke2F95YaG5rih44GX44GmQeODu0Ljga7osqDmi4XjgpLjgZ3jgo3jgYjjgovjgILikaFD44GMROOBuCR7Y33lhobjgIFF44GMROOBuCR7ZX3lhobmuKHjgZfjgaZD44O7ROODu0Xjga7osqDmi4XjgpLjgZ3jgo3jgYjjgovjgILikaJD44O7ROODu0XjgYzjgIHjgZ3jgozjgZ7jgoxB44G4JHt0feWGhuOAgULjgbgke3R95YaG5rih44GZ44CC5a6/5Luj44GvMeS6uiR7aG90ZWx95YaG44Gn44GX44Gf44CCYCxzdWJzOlthdFN1Yign6Iiq56m65Yi444GvMeS6uuWIhuOBhOOBj+OCieOBp+OBmeOBi+OAgicscGxhbmUsJ+WGhicpXSxzdGVwczpbYOWuv+S7o+WFqOS9k+OBryR7aG90ZWx9w5c177ydJHtob3RlbCo1feWGhuOAguKRoeOBruW+jOOAgUTjga7osqDmi4Xjga8ke2hvdGVsKjV94oiSJHtjfeKIkiR7ZX3vvJ0ke2Jhc2V95YaG44CCYCxg4pGi44Gn44GvQ+ODu0Tjg7tF44Gv5ZCEJHsyKnR95YaG5omV44Gj44Gm6LKg5ouF44GM5aKX44GX44CBQeODu0Ljga/lkIQkezMqdH3lhoblj5fjgZHlj5bjgaPjgabosqDmi4XjgYzmuJvjgovjgILikaDjga7lvozjga5B44O7QuOBruiyoOaLheOBr+OAgeKRoeOBruW+jOOBrkPjg7tE44O7ReOCiOOCiiR7NSp0feWGhuWkmuOBhOOAgmAsYOKRoOOBruW+jOOBrkHjga7osqDmi4Xjga8ke2Jhc2V977yLJHs1KnR977ydJHttaWR95YaG44CC44KC44Go44Gu6Iiq56m65Yi45Luj44GvJHttaWR977yLJHthfe+8nSR7bWlkK2F95YaGIOKGkiAx5Lq6PGI+JHtwbGFuZX3lhoY8L2I+YF19O319O1xuVFBMLnRjNT17c2VjOid0Mycsc3JjOifjgaTjgovjgYvjgoHnrpfikaIg56K66KqN5ZWP6aGMMycsbmFtZTonNOeorumhnuOBruehrOiyqOOBqDUw5YaG44O7MTAw5YaG44Gu44K744OD44OIJyxza2lsbDpbJ+ihqCcsJ+OCu+ODg+ODiCddLGJvb2s6e046MjMsTTozMzQwLGs6Mn0scGljazpyPT57Y29uc3QgYT1yaShyLDIsOSksYj1yaShyLDEsNSksZD1yaShyLDIsNyksaz1waWNrKHIsWzEsMiwzXSk7cmV0dXJuIHtOOmErKGsrMSkqYitkLE06MTAqYSsoNTArMTAwKmspKmIrNTAwKmQsa307fSxidWlsZCh7TixNLGt9KXtjb25zdCByb3dzPVtdO2ZvcihsZXQgZD0xO2Q8TjtkKyspe2NvbnN0IGI9KE0tMTAqTi00OTAqZCkvKDQwKzkwKmspLGE9Ti0oaysxKSpiLWQ7aWYoTnVtYmVyLmlzSW50ZWdlcihiKSYmYj4wJiZhPjApcm93cy5wdXNoKFthLGIsaypiLGRdKTt9aWYocm93cy5sZW5ndGghPT0xKXJldHVybiBudWxsO2NvbnN0IHY9cm93c1swXTtyZXR1cm4ge2xlYWQ6YDEw5YaG44O7NTDlhobjg7sxMDDlhobjg7s1MDDlhobjga7noazosqjjgpLjgZ3jgozjgZ7jgowx5p6a5Lul5LiK5L2/44Gj44Gm44CB5ZCI6KiIJHtOfeaemuOAgSR7TX3lhobjgavjgZfjgb7jgZnjgIIxMDDlhobnjonjga81MOWGhueOieOBriR7a33lgI3jga7mnprmlbDjgafjgZnjgIJgLHN1YnM6W2F0U3ViKCcxMOWGhuOAgTUw5YaG44CBMTAw5YaG44CBNTAw5YaG44Gu6aCG44Gr44CB5p6a5pWw44KS562U44GI44Gq44GV44GE44CCJyx2LCfmnponKV0sc3RlcHM6W2A1MOWGhjHmnprjgagxMDDlhoYke2t95p6a44KSMeOCu+ODg+ODiOOBq+OBmeOCi+OAgjHjgrvjg4Pjg4jjga8ke2srMX3mnprjgackezUwKzEwMCprfeWGhuOAgmAsYDUwMOWGhueOieOBqOOCu+ODg+ODiOOBruWAi+aVsOOCkuihqOOBq+OBl+OAgemHkemhjeOBqOaemuaVsOOBruS4oeaWueOCkueiuuOBi+OCgeOCi+OAgiR7az09PTI/YOe3j+mhjeOCkjI1MOWGhuOBp+WJsuOBo+OBn+S9meOCiuOBryR7TSUyNTB95YaG44CCMTDlhobnjonjga8ke3ZbMF195p6a44Go5YiG44GL44KL77yIMjXmnprlopfjgoTjgZnjgajlhajkvZPjga7mnprmlbDjgpLotoXjgYjjgovvvInjgIJgOicnfWAsbnRibChbJzEw5YaGJywnNTDlhoYnLCcxMDDlhoYnLCc1MDDlhoYnXSxbdl0pLGDjgrvjg4Pjg4gke3ZbMV1944Gk44GoNTAw5YaG546JJHt2WzNdfeaemuOAgTEw5YaG546JJHt2WzBdfeaemuOBp+OAgSR7dlswXX3vvIske3ZbMV1977yLJHt2WzJdfe+8iyR7dlszXX3vvJ0ke0595p6a44CB6YeR6aGN44KCJHtNfeWGhuOBq+OBquOCi+OAgmBdfTt9fTtcbmZ1bmN0aW9uIGF0QXJlYUZpZyhnLGgsayl7Y29uc3Qge2wsYixjLHJ9PWcsVz1sK2IrYytyLHU9MTcwL01hdGgubWF4KFcsaCtrKSx4PTE1KyhsK2IpKnUsdG9wPTEyLG1pZD10b3AraCp1LGJvdD1taWQrayp1O3JldHVybiBhdFN2ZyhXKnUrNDUsYm90KzI4LGF0UG9seShbWzE1LG1pZF0sW3gsdG9wXSxbeCxtaWRdXSwnI2RkZCcpK2F0UG9seShbWzE1K2wqdSxtaWRdLFt4LGJvdF0sW3gsbWlkXV0sJyNkZGQnKSthdFBvbHkoW1t4LHRvcF0sW3grYyp1LG1pZF0sW3gsbWlkXV0pK2F0UG9seShbW3gsYm90XSxbMTUrVyp1LG1pZF0sW3gsbWlkXV0pK2F0TGluZSh4LHRvcCx4LGJvdCwnc3Ryb2tlLWRhc2hhcnJheT1cIjMgMlwiJykrYXRUZXh0KHgrMTAsKHRvcCttaWQpLzIsJ+OCoicpK2F0VGV4dCh4KzEwLChtaWQrYm90KS8yLCfjgqQnKStbW2wsMTUrbCp1LzIsbWlkKzE4XSxbYiwxNSsobCtiLzIpKnUsbWlkLTVdLFtjLHgrYyp1LzIsbWlkKzE4XSxbcix4KyhjK3IvMikqdSxtaWQtNV1dLm1hcCgoW3YsWCxZXSk9PmF0VGV4dChYLFksdisnY20nKSkuam9pbignJyksNTEpO31cblRQTC5zZDY9e3NlYzonc2snLHNyYzon5raI5Y67566XIOeiuuiqjeWVj+mhjDInLG5hbWU6JzTjgaTjga7nm7Top5LkuInop5LlvaLjga7pnaLnqY3jgYvjgonpq5jjgZUnLHNraWxsOlsn6Z2i56mN5ZuzJywn5raI5Y67J10sYm9vazp7bDozLGI6NixjOjcscjo1LFM6NDkuNSxXOjU1fSxwaWNrOnI9Pntjb25zdCBsPXJpKHIsMiw1KSxiPXJpKHIsNCw4KSxjPXJpKHIsNSw5KSxycj1yaShyLDMsNiksaD1yaShyLDUsMTIpLGs9cmkociw0LDE0KS8yO3JldHVybiB7bCxiLGMscjpycixTOigobCtiKSpoK2IqaykvMixXOihjKmgrKGMrcnIpKmspLzJ9O30sYnVpbGQoZyl7Y29uc3Qge2wsYixjLHIsUyxXfT1nLGRldD0obCtiKSooYytyKS1iKmM7aWYoIWRldClyZXR1cm4gbnVsbDtjb25zdCBoPSgyKlMqKGMrciktMipXKmIpL2RldCxrPSgyKlcqKGwrYiktMipTKmMpL2RldDtpZihoPD0wfHxrPD0wfHwhZGVjT2soUShNYXRoLnJvdW5kKGgqMTAwKSwxMDApKXx8TWF0aC5hYnMoaCoyLU1hdGgucm91bmQoaCoyKSk+MWUtOHx8TWF0aC5hYnMoayoyLU1hdGgucm91bmQoayoyKSk+MWUtOClyZXR1cm4gbnVsbDtyZXR1cm4ge2xlYWQ6YOWbs+OBrzTjgaTjga7nm7Top5LkuInop5LlvaLjgpLntYTjgb/lkIjjgo/jgZvjgZ/jgoLjga7jgafjgZnjgILngbDoibLjga7pnaLnqY3jga7lkozjga8ke1N9Y23CsuOAgeeZveOBrumdouepjeOBruWSjOOBryR7V31jbcKy44Gn44GZ44CC44Ki44O744Kk44Gv44Gd44KM44Ge44KM5LiK44Go5LiL44Gu6auY44GV44Gn44GZ44CCYCxmaWc6YXRBcmVhRmlnKGcsaCxrKSxzdWJzOlthdFN1Yign44Ki44Gu6ZW344GV44KS5rGC44KB44Gq44GV44GE44CCJyxoLCdjbScpLGF0U3ViKCfjgqTjga7plbfjgZXjgpLmsYLjgoHjgarjgZXjgYTjgIInLGssJ2NtJyldLHN0ZXBzOltg6Z2i56mN44KSMuWAjeOBl+OBpuavlOOBueOCi+OAgueBsOiJsuOBr+OAjOOCouOCkiR7bCtifeOBpOWIhu+8i+OCpOOCkiR7Yn3jgaTliIbjgI3jgackezIqU33jgIHnmb3jga/jgIzjgqLjgpIke2N944Gk5YiG77yL44Kk44KSJHtjK3J944Gk5YiG44CN44GnJHsyKld944CCYCxg54Gw6Imy44KSJHtjK3J95YCN44CB55m944KSJHtifeWAjeOBmeOCi+OBqOOCpOOBrumDqOWIhuOBjOOBneOCjeOBhuOAguW3ruOBryR7MipTKihjK3IpLTIqVypifeOAgeOCouOBryR7ZGV0feOBpOWIhiDihpIg44Ki77ydPGI+JHtofWNtPC9iPmAsYOeBsOiJsuOBrjLlgI3jgYvjgonjgqLjga7pg6jliIbjgpLlvJXjgY8g4oaSICgkezIqU33iiJIke2wrYn3DlyR7aH0pw7cke2J977ydPGI+JHtrfWNtPC9iPmBdfTt9fTtcblRQTC5iczY9e3NlYzonYnMnLHNyYzon5YCN5pWw566XIOeiuuiqjeWVj+mhjDInLG5hbWU6J+WIhuWtkOOBqOWIhuavjeOBruW3ruOCkuOBneOCjeOBiOOCiycsc2tpbGw6Wyfmr5QnLCflt67kuIDlrponXSxib29rOnthOjQsYjozLHA6MSxxOjIscjoyLHM6NSx0OjMsdTo3LGs6Mn0scGljazpyPT57Y29uc3QgYT1yaShyLDIsNyksYj1yaShyLDEsNSksbj00KmErMypiLGQ9MioobithKSx4PXJpKHIsMSw1KSxmPVEobi14LGQtMip4KTtyZXR1cm4ge2EsYixwOjEscToyLHI6MixzOjUsdDpmLm4sdTpmLmQsazoyfTt9LGJ1aWxkKGcpe2NvbnN0IHthLGIscCxxLHIscyx0LHUsa309ZyxuPShyKnEqYStwKmIqKHMtcikpLyhzKnAtcipxKSxkPShuK2EpKnEvcCx4PSh1Km4tdCpkKS8odS10KmspO2lmKCFbbixkLHhdLmV2ZXJ5KE51bWJlci5pc0ludGVnZXIpfHxuPD14fHxkPD1rKnh8fHg8PTApcmV0dXJuIG51bGw7Y29uc3Qgdj1RKG4sZCk7cmV0dXJuIHtsZWFkOmDjgYLjgovliIbmlbDjga7liIblrZDjgaske2F944KS6Laz44GZ44Go44CB57SE5YiG44GX44GmJHtxSChRKHAscSkpfeOBq+OBquOCiuOBvuOBmeOAguOCguOBqOOBruWIhuWtkOOBqOWIhuavjeOBruS4oeaWueOBi+OCiSR7Yn3jgZrjgaTlvJXjgY/jgajjgIHntITliIbjgZfjgaYke3FIKFEocixzKSl944Gr44Gq44KK44G+44GZ44CCYCxzdWJzOlt7cTon44KC44Go44Gu5YiG5pWw44KS562U44GI44Gq44GV44GE77yI57SE5YiG44Gb44Ga44Gr77yJ44CCJyxhOmZySChuLGQpLHY6W24sZF19LGF0U3ViKGDjgoLjgajjga7liIblrZDjgYvjgonilqHjgIHliIbmr43jgYvjgonjgZ3jga4ke2t95YCN44KS5byV44GP44GoJHtxSChRKHQsdSkpfeOBq+OBquOCiuOBvuOBmeOAguKWoeOBr+OBhOOBj+OBpOOBp+OBmeOBi+OAgmAseCldLHN0ZXBzOltg5YiG5a2Q44Go5YiG5q+N44GL44KJ5ZCM44GY5pWw44KS5byV44GP44Go5beu44Gv5aSJ44KP44KJ44Gq44GE44CC5YiG5a2Q44GrJHthfeOCkui2s+OBl+OBn+OBqOOBjeOBqOavlOOBueOCi+OBqOOAgeWIhuWtkOOBryR7YStifea4m+OCiuOAgeWIhuavjeOBryR7Yn3muJvjgaPjgabjgYTjgovjgIJgLGDliIblrZDjgaske2F944KS6Laz44GX44Gf5b2i44Gu5YiG5a2Q44O75YiG5q+N44KS44CB5q+U44GuJHtwfeODuyR7cX3jgaTliIbjgajjgZnjgovjgILlvozjga7mr5TjgafliIblrZDjgpIke3N95YCN44CB5YiG5q+N44KSJHtyfeWAjeOBl+OBpuavlOOBueOCi+OBqOOAgeavlOOBriR7cypwLXIqcX3jgaTliIbjgYwke3MqKGErYiktcipifeOAguavlOOBrjHjgaTliIbjga8keyhzKihhK2IpLXIqYikvKHMqcC1yKnEpfSDihpIg44KC44Go44Gu5YiG5a2QJHtufeOAgeWIhuavjSR7ZH3jgIJgLGDliIbmr43jgYvjgonliIblrZDjga4ke2t95YCN44KS5byV44GE44Gf5beu44Gv44CB4pah44KS5byV44GP5YmN5b6M44Gn5ZCM44GY44CCJHtkfeKIkiR7bn3DlyR7a33vvJ0ke2QtbiprfeOAguaWsOOBl+OBhOWIhuavje+8muWIhuWtkO+8nSR7dX3vvJoke3R944Gq44Gu44Gn44CB5q+U44GuMeOBryR7ZC1uKmt9w7coJHt1feKIkiR7dCprfSnvvJ0keyhkLW4qaykvKHUtdCprKX3jgILliIblrZDjga7muJvjgaPjgZ/mlbDjga8ke2594oiSJHt0KihkLW4qaykvKHUtdCprKX3vvJ0ke3h944CCYF19O319O1xuVFBMLnN0NT17c2VjOidzdCcsc3JjOifnm7jlvZPnrpcg56K66KqN5ZWP6aGMMycsbmFtZTonM+S6uuOBruOBiumHkeOBjOetieOBl+OBj+OBquOCi+a4oeOBl+aWuScsc2tpbGw6Wyfmr5QnLCflt64nXSxib29rOnthOjEwLGM6NDAsbTo2MDAsZDo2MDB9LHBpY2s6cj0+KHthOjEwLGM6NDAsbToxMDAqcmkociwzLDkpLGQ6MTAwKnJpKHIsMiw4KX0pLGJ1aWxkKHthLGMsbSxkfSl7Y29uc3QgQz0oMiptK2QpKjEwMC8oMipjKSxjb21tb249QyooMTAwLWMpLzEwMCxBPWNvbW1vbioxMDAvKDEwMC1hKSxCPWNvbW1vbi1BKmEvMTAwLUMqYy8xMDA7aWYoIVtBLEIsQ10uZXZlcnkoTnVtYmVyLmlzSW50ZWdlcil8fEI8PTApcmV0dXJuIG51bGw7cmV0dXJuIHtsZWFkOmBB44GM5omA5oyB6YeR44GuJHthfSXjgIFD44GM5omA5oyB6YeR44GuJHtjfSXjgpLjgZ3jgozjgZ7jgoxC44G45rih44GZ44Go44CBM+S6uuOBruaui+mHkeOBjOetieOBl+OBj+OBquOCiuOBvuOBmeOAguWIpeOBrua4oeOBl+aWueOBqOOBl+OBpuOAgUHjga/miYDmjIHph5Hjga4ke2F9JeOAgUPjga8ke2195YaG44KSQuOBuOa4oeOBmeOBqOOAgUPjga7mrovph5Hjga9C44KI44KKJHtkfeWGhuWkmuOBj+OBquOCiuOBvuOBmeOAgmAsc3ViczpbYXRTdWIoJ+WIneOCgeOBrkLjga7miYDmjIHph5Hjga/jgYTjgY/jgonjgafjgZnjgYvjgIInLEIsJ+WGhicpXSxzdGVwczpbYOacgOWIneOBrua4oeOBl+aWueOBp+OBr0Hjga4kezEwMC1hfSXjgahD44GuJHsxMDAtY30l44GM562J44GX44GE44CCQe+8mkPvvJ0ke1IocmF0aW8oWzEwMC1jLDEwMC1hXSkpfeOAgmAsYOacgOWIneOBrua4oeOBl+aWueOBruW+jOOBi+OCieOAgUPjga7muKHjgZnpoY3jgpLmuJvjgonjgZnjgajjgIFD44Gv5rib44KJ44GX44Gf5YiG44Gg44GR5aKX44GI44CBQuOBr+OBneOBruWIhua4m+OCi+OAguW3riR7ZH3lhobjga7ljYrliIYke2QvMn3lhobjgaDjgZHmuKHjgZnpoY3jgYzmuJvjgaPjgZ/jgIJgLGBD44GuJHtjfSXjga8ke21977yLJHtkLzJ977ydJHttK2QvMn3lhoYg4oaSIEPjga8ke0N95YaG44CC562J44GX44GP44Gq44KL6aGNJHtjb21tb2595YaG44GL44KJ44CBQeOBjOa4oeOBmSR7QSphLzEwMH3lhobjgahD44GM5rih44GZJHtDKmMvMTAwfeWGhuOCkuW8leOBjyDihpIgPGI+JHtCfeWGhjwvYj5gXX07fX07XG5UUEwubWkzPXtzZWM6J21pJyxzcmM6J+ODnuODq+OCpOODgeeulyDlv4Xkv67kvovpoYwzJyxuYW1lOiflvJ/jgYznlJ/jgb7jgozjgovliY3jga415Lq65a625peP44Gu5bm05LukJyxza2lsbDpbJ+W5tOS7pCcsJ+ODnuODq+OCpOODgSddLGJvb2s6e25vdzoxMjAscGFzdDo3Mix5OjEwLGs6MyxtOjV9LHBpY2s6cj0+e2NvbnN0IHk9cGljayhyLFs4LDEwLDEyXSksQj1waWNrKHIsWzE1LDIwXSksaz0zLG09NSxGPWsqQixIPShGLXkpL20tQisyKnksTT1GLUIreSxEPXJpKHIsMyx5LTEpO3JldHVybiB7bm93OkYrTStCK0grRCxwYXN0OkYrTStCK0gtNCp5LHksayxtfTt9LGJ1aWxkKHtub3cscGFzdCx5LGssbX0pe2NvbnN0IEI9KG0qcGFzdCsobSsxKSp5KS8obSooMiprLTEpK2spLEY9aypCLE09Ri1CK3ksSD0oRi15KS9tLUIrMip5LEQ9bm93LXBhc3QtNCp5O2lmKCFbQixGLE0sSCxEXS5ldmVyeShOdW1iZXIuaXNJbnRlZ2VyKXx8IShEPjAmJkQ8eSYmSD55JiZCPkgmJk0+MCkpcmV0dXJuIG51bGw7cmV0dXJuIHtsZWFkOmDniLbjg7vmr43jg7vlhYTjg7vlprnjg7vlvJ/jga415Lq644Gu5bm05Luk44Gu5ZCI6KiI44Gv5LuKJHtub3d95omN44Gn44CB54i244Gv5YWE44GuJHtrfeWAjeOBp+OBmeOAgiR7eX3lubTliY3jga/lvJ/jgYznlJ/jgb7jgozjgabjgYrjgonjgZrjgIE05Lq644Gu5ZCI6KiI44GvJHtwYXN0feaJjeOBp+OBl+OBn+OAguOBneOBruOBqOOBjeOAgeWFhOOBqOWmueOBruWQiOioiOOBriR7bX3lgI3jgYzniLbjga7lubTku6TjgafjgIHmr43jgajlhYTjga7lkIjoqIjjgoLniLbjgajlkIzjgZjjgafjgZfjgZ/jgIJgLHN1YnM6W2F0U3ViKCfnj77lnKjjga7niLbjg7vmr43jg7vlhYTjg7vlprnjg7vlvJ/jga7lubTku6TjgpLpoIbjgavnrZTjgYjjgarjgZXjgYTjgIInLFtGLE0sQixILERdLCfmiY0nKV0sc3RlcHM6W2DlvJ/jgpLpmaTjgYTjgZ/nj77lnKjjga7lkozjga8ke3Bhc3R977yLJHt5fcOXNO+8nSR7cGFzdCs0Knl95omNIOKGkiDlvJ/jga8ke25vd33iiJIke3Bhc3QrNCp5fe+8nSR7RH3miY3jgIJgLGDnj77lnKjjga7lhYTjgpLikaDjgajjgZnjgovjgajjgIHniLbjga8ke2t95YCL5YiG44CCJHt5feW5tOWJjeOBruavjeOBr+eItuOBqOWFhOOBruW3ruOBoOOBi+OCieKRoOOBriR7ay0xfeWAi+WIhuOAguWFhOOBqOWmueOBruWQiOioiOOBr+OAjOKRoOOBriR7ay9tfeWAi+WIhuOBi+OCiSR7eS9tfeaJjeOCkuW8leOBhOOBn+W5tOS7pOOAjeOAgmAsYCR7eX3lubTliY3jga405Lq644KS5ZCI44KP44Gb44KL44Go4pGg44GuJHsyKmstMStrL2195YCL5YiG44GL44KJJHt5K3kvbX3miY3jgpLlvJXjgYTjgZ/lubTku6Qg4oaSIOKRoOOBrygke3Bhc3R977yLJHt5K3kvbX0pw7ckezIqay0xK2svbX3vvJ0ke0J95omN44CCYCxg54i2JHtGfeaJjeOAgeavjSR7TX3miY3jgIHlprkke0h95omN44CC5byfJHtEfeaJjeOBqOWQiOOCj+OBm+OBpiR7bm93feaJjeOAgmBdfTt9fTtcblRQTC5taTQ9e3NlYzonbWknLHNyYzon44Oe44Or44Kk44OB566XIOeiuuiqjeWVj+mhjDMnLG5hbWU6JzTkurrlrrbml4/jga7pgY7ljrvjgajmnKrmnaXjga7lubTku6QnLHNraWxsOlsn5bm05LukJywn5beu5LiA5a6aJ10sYm9vazp7eToxOSxiOjYsdG90YWw6MTgxfSxwaWNrOnI9Pntjb25zdCB5PXJpKHIsMTUsMjApLGI9cGljayhyLFszLDYsOV0pLEY9Myp5LHN1bT0oRi1iKSoyLzMrMipiLEI9cmkociwyMCxNYXRoLmZsb29yKChGLTEpLzIpKSxNPTIqQixZPXN1bS1CO3JldHVybiB7eSxiLHRvdGFsOkYrTStzdW0rNCooRi1NKX07fSxidWlsZCh7eSxiLHRvdGFsfSl7Y29uc3QgRj0zKnksc3VtPShGLWIpKjIvMysyKmIsYmFzZT1GK3N1bSxkdD0odG90YWwtRi1iYXNlKS8zLE09Ri1kdCxCPU0vMixZPXN1bS1CO2lmKCFbc3VtLGR0LE0sQixZXS5ldmVyeShOdW1iZXIuaXNJbnRlZ2VyKXx8IShkdD4wJiZZPmImJkI+WSYmTTxGKSlyZXR1cm4gbnVsbDtyZXR1cm4ge2xlYWQ6YOeItuODu+avjeODu+mVt+eUt+ODu+asoeeUt+OBrjTkurrlrrbml4/jgafjgZnjgILmr43jga/ku4rjgIHplbfnlLfjga4y5YCN44Gu5bm05Luk44Gn44GZ44CC54++5Zyo44GuNOS6uuOBruW5tOS7pOOBruWQiOioiOOBr+OAgSR7eX3lubTlvozjga7mr43jg7vplbfnlLfjg7vmrKHnlLfjga7lkIjoqIjjgajlkIzjgZjjgafjgZnjgIIke2J95bm05YmN44Gu54i244Gv44CB5b2T5pmC44Gu5YWE5byf44Gu5ZCI6KiI44GuMS415YCN44Gn44GX44Gf44CC5q+N44GM54++5Zyo44Gu54i244Go5ZCM44GY5bm05Luk44Gr44Gq44KL44Go44GN44CBNOS6uuOBruWQiOioiOOBryR7dG90YWx95omN44Gn44GZ44CC5q+N44Gv54i244KI44KK5bm05LiL44Gn44GZ44CCYCxzdWJzOlthdFN1Yign54++5Zyo44Gu54i244Gv5L2V5omN44Gn44GZ44GL44CCJyxGLCfmiY0nKSxhdFN1Yign54++5Zyo44Gu5qyh55S344Gv5L2V5omN44Gn44GZ44GL44CCJyxZLCfmiY0nKV0sc3RlcHM6W2Dmr43jgajlhYTlvJ/jga7lkIjoqIjjga8ke3l95bm044GnJHt5KjN95omN5aKX44GZ44CC44Gd44KM44GM54++5Zyo44Gu54i244Gu5bm05LukIOKGkiA8Yj4ke0Z95omNPC9iPuOAgmAsYCR7Yn3lubTliY3jga7niLYke0YtYn3miY3DtzEuNe+8neWFhOW8n+OBruWSjCR7KEYtYikvMS41feaJjSDihpIg54++5Zyo44Gu5YWE5byf44Gu5ZKMJHtzdW195omN44CCYCxg5LuK44Gu54i244Go5YWE5byf44Gu5ZCI6KiI44GvJHtiYXNlfeaJjeOAguOBneOBruacquadpeOBp+OBr+avjeOBryR7Rn3miY3jgaDjgYvjgonjgIHniLbjgajlhYTlvJ/jga7lkIjoqIjjga8ke3RvdGFsLUZ95omN44CCM+S6uuOBpyR7dG90YWwtRi1iYXNlfeaJjeWil+OBiOOBnyDihpIgJHtkdH3lubTlvozjgIJgLGDku4rjga7mr40ke0Z94oiSJHtkdH3vvJ0ke0195omN44CC6ZW355S3JHtNfcO3Mu+8nSR7Qn3miY0g4oaSIOasoeeUtyR7c3VtfeKIkiR7Qn3vvJ08Yj4ke1l95omNPC9iPuOAgmBdfTt9fTtcbmZ1bmN0aW9uIGF0R2VhckZpZyhhLGIsYyl7Y29uc3Qgc2l6ZXM9W2EsYixjXSxzdW09YSsyKmIrYyxzYz00MC9NYXRoLm1heCguLi5zaXplcyk7bGV0IHg9ODtsZXQgcz0nJztzaXplcy5mb3JFYWNoKCh2LGkpPT57Y29uc3Qgcj12KnNjLHgwPXgrcjtsZXQgcHRzPVtdO2ZvcihsZXQgaj0wO2o8NDg7aisrKXtjb25zdCBycj1yKihqJTQ8Mj8xOi45MSksdD1qKk1hdGguUEkvMjQ7cHRzLnB1c2goW3gwK3JyKk1hdGguY29zKHQpLDY1K3JyKk1hdGguc2luKHQpXSk7fXMrPWF0UG9seShwdHMpK2F0TGluZSh4MCw2NSx4MCsoaT09PTE/LTE6MSkqciouNjUsNjUsJ3N0cm9rZS13aWR0aD1cIjJcIicpK2F0VGV4dCh4MCsoaT09PTE/LTE6MSkqciouNjUsNjgsaT09PTE/J+KXgCc6J+KWticpK2F0VGV4dCh4MCwxNiwnQUJDJ1tpXSkrYXRUZXh0KHgwLDExNSxgJHt2feenki/lkahgKTt4Kz0yKnI7fSk7cmV0dXJuIGF0U3ZnKDE2KzIqKGErYitjKSpzYywxMzAscyw1OCk7fVxuVFBMLnByNT17c2VjOidwcicsc3JjOifmraPmr5Tkvovjg7vlj43mr5Tkvosg56K66KqN5ZWP6aGMMScsbmFtZTon5q2v6LuK44Gu55+i5Y2w44GM5ZCM44GY5ZCR44GN44O75ZCR44GL44GE5ZCI44GG5pmC5Yi7Jyxza2lsbDpbJ+WRqOacnycsJ+acgOWwj+WFrOWAjeaVsCddLGJvb2s6e2E6ODQsYjozNixjOjQ4fSxwaWNrOnI9Pntjb25zdCBrPXJpKHIsMSw0KTtyZXR1cm4ge2E6MjEqayxiOjkqayxjOjEyKmt9O30sYnVpbGQoe2EsYixjfSl7Y29uc3QgYWxsPWxjbShsY20oYSxiKSxjKTtsZXQgdD1hO3doaWxlKHQ8PWFsbCYmdCVjIT09Yy8yKXQrPWE7aWYodD5hbGwpcmV0dXJuIG51bGw7cmV0dXJuIHtsZWFkOmDmra/ou4pB44O7QuODu0PjgYzpoIbjgavjgYvjgb/lkIjjgYTjgIFB44GoQ+OBr+aZguioiOWbnuOCiuOAgULjga/lj43mmYLoqIjlm57jgorjgavlm57jgorjgb7jgZnjgILliJ3jgoHjga/lm7Pjga7jgojjgYbjgatB44GoQ+OBruefouWNsOOBjOWPs+OAgULjgYzlt6bjgpLlkJHjgYTjgabjgYTjgb7jgZnjgIIx5ZGo44GrQeOBryR7YX3np5LjgIFC44GvJHtifeenkuOAgUPjga8ke2N956eS44GL44GL44KK44G+44GZ44CCYCxmaWc6YXRHZWFyRmlnKGEsYixjKSxzdWJzOlthdFN1YignM+acrOOBruefouWNsOOBjOWIneOCgeOBruWQkeOBjeOBq+OBneOCjeOBo+OBpuaIu+OCi+OBruOBr+S9leenkuW+jOOBp+OBmeOBi+OAgicsYWxsLCfnp5LlvownKSxhdFN1YignQeOBruefouWNsOOBjOWPs+OAgUPjga7nn6LljbDjgYzlt6bjgpLliJ3jgoHjgablkIzmmYLjgavlkJHjgY/jga7jga/kvZXnp5LlvozjgafjgZnjgYvjgIInLHQsJ+enkuW+jCcpXSxzdGVwczpbYOWIneOCgeOBruWQkeOBjeOBq+aIu+OCi+OBruOBr+WQhOatr+i7iuOBrjHlkajjga7np5LmlbDjga7lhazlgI3mlbDjgIIke2F944CBJHtifeOAgSR7Y33jga7mnIDlsI/lhazlgI3mlbAg4oaSIDxiPiR7YWxsfeenkuW+jDwvYj7jgIJgLGBB44GM5Y+z44KS5ZCR44GP44Gu44GvJHthfeenkuOBlOOBqOOAgkPjgYzlt6bjgpLlkJHjgY/jga7jga8ke2MvMn3np5LlvozjgYvjgokke2N956eS44GU44Go44CC44Gd44KM44Ge44KM5pu444GN5Ye644GZ44Go44CB5pyA5Yid44Gr44Gd44KN44GG44Gu44GvPGI+JHt0feenkuW+jDwvYj7jgIJgXX07fX07XG5UUEwucHI2PXtzZWM6J3ByJyxzcmM6J+ato+avlOS+i+ODu+WPjeavlOS+iyDnorroqo3llY/poYwzJyxuYW1lOifjg4njg6vjgajjg6bjg7zjg63jgpLkvb/jgaPjgZ/ml4XooYzjga7kuKHmm78nLHNraWxsOlsn5q+U5L6LJywn5Y2Y5L2N44KS44Gd44KN44GI44KLJ10sYm9vazp7eWVuOjEzMDAwMCxsZWZ0OjQ3Mjg0LGRvbGxhcjoyNTAsY2hhbmdlOjEwMDAsZXVybzo3Njgsc3BlbmQ6NTQwfSxwaWNrOnI9Pntjb25zdCByYXRlPXJpKHIsOTAsMTUwKSxzcGVuZD0xMCpyaShyLDM1LDY1KSx1c2VkPSgxOTIrc3BlbmQpKnJhdGUseWVuPTEwMDAwKnJpKHIsMTMsMTgpO3JldHVybiB7eWVuLGxlZnQ6eWVuLXVzZWQsZG9sbGFyOjI1MCxjaGFuZ2U6MTAwMCxldXJvOjc2OCxzcGVuZH07fSxidWlsZCh7eWVuLGxlZnQsZG9sbGFyLGNoYW5nZSxldXJvLHNwZW5kfSl7Y29uc3QgZXF1aXY9ZG9sbGFyKmV1cm8vY2hhbmdlLHJhdGU9KHllbi1sZWZ0KS8oZXF1aXYrc3BlbmQpO2lmKCFOdW1iZXIuaXNJbnRlZ2VyKHJhdGUpfHxsZWZ0PD0wfHxzcGVuZD5ldXJvfHxNYXRoLmZsb29yKHllbi8ocmF0ZSpldXJvL2NoYW5nZSkpPGRvbGxhcitjaGFuZ2UpcmV0dXJuIG51bGw7cmV0dXJuIHtsZWFkOmAke3llbn3lhobjgpLjgafjgY3jgovjgaDjgZHlpJrjgY/mlbTmlbDjg4njg6vjgavmm7/jgYjjgIHkvZnjgorjga/lhobjgafmjIHjgaHjgb7jgZnjgILml4XooYzkuK3jgaske2RvbGxhcn3jg4njg6vkvb/jgYTjgIHmrKHjgaske2NoYW5nZX3jg4njg6vjgpLkuKHmm7/jgZnjgovjgagke2V1cm9944Om44O844Ot44Gr44Gq44KK44G+44GX44Gf44CC44Gd44Gu44GG44GhJHtzcGVuZH3jg6bjg7zjg63kvb/jgYTjgIHmnIDlvozjgavmrovjgaPjgZ/jg4njg6vjgajjg6bjg7zjg63jgpLjgZnjgbnjgablhobjgbjmiLvjgZnjgajjgIHmiYvmjIHjgaHjga8ke2xlZnR95YaG44Gn44GX44Gf44CC5Lqk5o+b5q+U546H44Gv5LiA5a6a44CB5omL5pWw5paZ44GvMOWGhuOBp+OBmeOAgmAsc3ViczpbYXRTdWIoJzHjg6bjg7zjg63jga/kvZXlhobjgafjgZnjgYvjgIInLHJhdGUsJ+WGhicpXSxzdGVwczpbYOS9v+OBo+OBn+mHkemhjeOBryR7eWVufeKIkiR7bGVmdH3vvJ0ke3llbi1sZWZ0feWGhuOAgumAlOS4reOBruS4oeabv+OBr+mHkemhjeOCkuWkieOBiOOBquOBhOOAgmAsYCR7Y2hhbmdlfeODieODq++8nSR7ZXVyb33jg6bjg7zjg63jgarjga7jgafjgIEke2RvbGxhcn3jg4njg6vjga8ke2VxdWl2feODpuODvOODreOAguS9v+OBo+OBn+WQiOioiOOBryR7ZXF1aXZ977yLJHtzcGVuZH3vvJ0ke2VxdWl2K3NwZW5kfeODpuODvOODreOAgmAsYCR7eWVuLWxlZnR9w7cke2VxdWl2K3NwZW5kfe+8nTxiPiR7cmF0ZX3lhoY8L2I+44CCYF19O319O1xuLy8g6YCf44GV44CC5pmC5Yi744Gv56eS44G+44Gf44Gv5YiG44KS5piO56S644GX44CB5Ymy44KK5YiH44KM44KL5YCZ6KOc44Gg44GR5o6h55So44GZ44KL44CCXG5UUEwudHI3PXtzZWM6J3RyJyxzcmM6J+aXheS6uueul+OBqOavlCDnorroqo3llY/poYwyJyxuYW1lOifov73jgYTjgaTjgYTjgZ/lvozjgavlvJXjgY3ov5TjgZkz5Lq6Jyxza2lsbDpbJ+avlCcsJ+aXheS6uueulyddLGJvb2s6e2Q6NSxiOjUsYToxMCxydW46NX0scGljazpyPT4oe2Q6cmkociwzLDkpLGI6cmkociwzLDkpLGE6cmkociw2LDE0KSxydW46cmkociwzLDkpfSksYnVpbGQoe2QsYixhLHJ1bn0pe2NvbnN0IEM9USgxKSxCPVEoYixkK2IpLEE9UShhK2IsZCthK2IpLHZzPXJhdGlvKFtBLEIsQ10pLFt2QSx2Qix2Q109dnMsdDA9ZCthK2IsZ2FwPSh2QS12QikqdDAsYmFjaz1RKGdhcCx2Qyt2QiksZW5kPWFkZCh0MCxkaXYobXVsKDIqdkMsYmFjayksdkMtdkEpKSxEPXZBKnZhbChlbmQpLHRvdGFsPXZDKih2YWwoZW5kKS1kKSxkaXN0PWRpdihtdWwocnVuLG11bCh2QSxlbmQpKSxtdWwodkMsc3ViKGVuZCxkKSkpO2lmKCFzZWNPayhiYWNrKXx8IU51bWJlci5pc0ludGVnZXIodmFsKG11bChlbmQsNjApKSl8fCFkZWNPayhkaXN0KXx8dmFsKGVuZCk8PXQwK3ZhbChiYWNrKSlyZXR1cm4gbnVsbDtyZXR1cm4ge2xlYWQ6YEHjgahC44GMWOOBi+OCiVnjgbjlkIzmmYLjgavmranjgY3lp4vjgoHjgIFD44GvJHtkfeWIhumBheOCjOOBpljjgpLlh7rnmbrjgZfjgb7jgZfjgZ/jgIJD44Gv5Ye655m6JHtifeWIhuW+jOOBq0LjgbjjgIHjgZ3jga4ke2F95YiG5b6M44GrQeOBuOi/veOBhOOBpOOBjeOBvuOBl+OBn+OAgkPjga9B44Gr6L+944GE44Gk44GP44Go44GZ44GQWOOBruaWueOBuOW8leOBjei/lOOBl+OAgULjgavlh7rkvJrjgYbjgajjgZnjgZBZ44G45ZCR44GN44KS5aSJ44GI44CBQeOBqOWQjOaZguOBq1njgbjnnYDjgY3jgb7jgZfjgZ/jgILlkITkurrjga7pgJ/jgZXjga/kuIDlrprjgafjgIFD44GM6LWw44Gj44Gf6YGT44Gu44KK44Gu5ZCI6KiI44GvJHtydW59a23jgafjgZnjgIJgLHN1YnM6W3txOidB77yaQu+8mkPjga7pgJ/jgZXjga7mr5TjgpLnrZTjgYjjgarjgZXjgYTjgIInLGE6Uih2cyksdjp2c30se3E6J0Hjgavov73jgYTjgaTjgYTjgabjgYvjgolC44Gr5Lya44GG44G+44Gn44Gu5pmC6ZaT44KS562U44GI44Gq44GV44GE44CCJyxhOm1pbkFucyhiYWNrKSx2OnZhbChiYWNrKX0sYXRTdWIoJ1jjgYvjgolZ44G+44Gn5L2Va23jgYLjgorjgb7jgZnjgYvjgIInLHZhbChkaXN0KSwna20nKV0sc3RlcHM6W2DlkIzjgZjpgZPjga7jgorjgarjga7jgafpgJ/jgZXjga/mmYLplpPjga7pgIbmr5TjgIJB77yaQ++8nSR7YStife+8miR7ZCthK2J944CBQu+8mkPvvJ0ke2J977yaJHtkK2J944CC44Gd44KN44GI44GmPGI+JHtSKHZzKX08L2I+44CCYCxgQ+OBjOW8leOBjei/lOOBmeOBqOOBjeOBrkHjgahC44Gu6ZaT44Gv44CB6YCf44GV44Gu5beuJHt2QS12Qn3DlyR7dDB977ydJHtnYXB944CC5ZCR44GL44GE5ZCI44GG44Gu44GnJHtnYXB9w7cke3ZDK3ZCfe+8nSR7bWluSChiYWNrKX3jgIJgLGBD44Gv5byV44GN6L+U44GX44Gf6YGT44KSMuWbnuS9meWIhuOBq+i1sOOCi+OAguOBneOBrumBk+OBruOCiuOBryR7cUgobXVsKHZDLGJhY2spKX3DlzLjgILmnIDlvozjgatB44G46L+944GE44Gk44GP44G+44Gn44Gu5pmC6ZaT44KS44CBMuS6uuOBrumAn+OBleOBruW3ruOBp+axguOCgeOCi+OBqOOAgeWHuueZuuOBi+OCiSR7cUgoZW5kKX3liIbjgIJgLGBB44Gu6YGT44Gu44KK77yaQ+OBrumBk+OBruOCiu+8nSR7UihyYXRpbyhbUShNYXRoLnJvdW5kKEQqNjApLDYwKSxRKE1hdGgucm91bmQodG90YWwqNjApLDYwKV0pKX3jgIIke3J1bn1rbeOCkuOBk+OBruavlOOBp+ebtOOBmeOBqDxiPiR7cUgoZGlzdCl9a208L2I+44CCYF19O319O1xuVFBMLnNoNj17c2VjOidzaCcsc3JjOiflkajlm57jga7ml4Xkurrnrpcg56K66KqN5ZWP6aGMMygxKeOAnCg0KScsbmFtZTon5YaG5ZGo5LiK44GuM+eCueOBqOaZgumWk+W3ruOBruOBguOCi+mHjeOBquOCiu+8iOWujOWFqOeJiO+8iScsc2tpbGw6Wyflkajlm54nLCfmm7jjgY3lh7rjgZcnXSxib29rOnthOjEwLFA6MzAsVTo0NSxkOjZ9LHBpY2s6cj0+e2NvbnN0IGs9cmkociwxLDUpO3JldHVybiB7YToxMCprLFA6MzAqayxVOjQ1KmssZDo2Kmt9O30sYnVpbGQoZyl7Y29uc3QgcD1UUEwuc2g0LmJ1aWxkKGcpO2lmKCFwKXJldHVybiBudWxsO2NvbnN0IHtQLFUsZH09ZyxhYz1QKlUvKFArVSk7bGV0IGZpcnN0PWFjO3doaWxlKChmaXJzdCtkKSVQIT09MCYmZmlyc3Q8PWxjbShQLFUpKWZpcnN0Kz1hYztpZihmaXJzdD5sY20oUCxVKSlyZXR1cm4gbnVsbDtjb25zdCB0aW1lcz1ucm5nKDEsTWF0aC5jZWlsKChmaXJzdCtkKS9hYykpLm1hcChuPT5uKmFjK2QpO3Auc3Vicy5wdXNoKGF0U3ViKGBB44GoQ+OBjOmHjeOBquOCiuOAgeOBneOBruOBoeOCh+OBhuOBqSR7ZH3np5LlvozjgatB44GoQuOBjOmHjeOBquOCi+OBk+OBqOOBjOWIneOCgeOBpui1t+OBk+OCiuOBvuOBmeOAguOBneOBrkHjgahD44Gu6YeN44Gq44KK44Gv44CB5Ye655m65L2V56eS5b6M44Gn44GZ44GL44CCYCxmaXJzdCwn56eS5b6MJykpO3Auc3RlcHMucHVzaChgQeODu0PjgYzph43jgarjgoske2R956eS5b6M44Gu5pmC5Yi744KS5Lim44G544KL44GoJHt0aW1lcy5qb2luKCfjgIEnKX3np5LjgIJB44O7QuOBriR7UH3np5LjgZTjgajjga7ph43jgarjgorjgajliJ3jgoHjgabkuIDoh7TjgZnjgovjga7jga8ke2ZpcnN0K2R956eSIOKGkiDjgZ3jga4ke2R956eS5YmN44GuPGI+JHtmaXJzdH3np5Llvow8L2I+44CCYCk7cmV0dXJuIHA7fX07XG5UUEwub3U0PXtzZWM6J291JyxzcmM6J+W+gOW+qeOBruaXheS6uueulyDnorroqo3llY/poYwyJyxuYW1lOiflkJHjgYvjgYTlkIjjgYYy5Lq644GM5Lit5aSu44Gn5Yid44KB44Gm6L+944GE44GT44GZJyxza2lsbDpbJ+e3muWIhuWbsycsJ+avlCddLGJvb2s6e3Q6MTh9LHBpY2s6cj0+KHt0OnJpKHIsOCwyNCl9KSxidWlsZCh7dH0pe3JldHVybiB7bGVhZDpgUOOBr0HjgIFR44GvQuOCkuWQjOaZguOBq+WHuuOBpuOAgUFC6ZaT44KS5LiA5a6a44Gu6YCf44GV44Gn5L2V5bqm44KC5b6A5b6p44GX44G+44GZ44CC56uv44Gr552A44GE44Gf44KJ44GZ44GQ5oqY44KK6L+U44GX44G+44GZ44CC5Yid44KB44Gm44GZ44KM44Gh44GM44Gj44Gf44Gu44GvJHt0feWIhuW+jOOBp+OBmeOAgjLlm57nm67jgavjgZnjgozjgaHjgYzjgaPjgZ/lvozjgIFBQuOBruS4reWkruOBp+WIneOCgeOBplHjgYxQ44KS5ZCM44GY5ZCR44GN44Gr6L+944GE44GT44GX44G+44GX44Gf44CCYCxzdWJzOlt7cTonUO+8mlHjga7pgJ/jgZXjga7mr5Tjga/jgYTjgY/jgaTjgafjgZnjgYvjgIInLGE6JzPvvJo1Jyx2OlszLDVdfSxhdFN1Yign5Yid44KB44Gu44GZ44KM44Gh44GM44GE44GL44KJ44CBMuWbnuebruOBruOBmeOCjOOBoeOBjOOBhOOBvuOBp+S9leWIhuOBp+OBmeOBi+OAgicsMip0LCfliIYnKSxhdFN1Yign5Yid44KB44Gu6L+944GE44GT44GX44GL44KJ44CB5qyh44Gu6L+944GE44GT44GX44G+44Gn5L2V5YiG44Gn44GZ44GL44CCJyw4KnQsJ+WIhicpXSxzdGVwczpbJ+S4reWkruOBrui/veOBhOOBk+OBl+OBvuOBp+OBrumBk+OCkue3muWIhuWbs+OBq+OBmeOCi+OBqOOAgVDjga/niYfpgZPjga4xLjXlgI3jgIFR44GvMi415YCN6YCy44KA44CC6YCf44GV44Gu5q+U44GvM++8mjXjgIInLGDjgZnjgozjgaHjgYzjgYTjga/jgIEy5Lq644Gu6YCy44KT44Gg6YGT44Gu44KK44Gu5ZKM44GM54mH6YGTMeOBpOWIhuOAgTPjgaTliIbjgIE144Gk5YiG44Go44Gq44KL44Go44GNIOKGkiDplpPjga8ke3R9w5cy77ydJHsyKnR95YiG44CCYCxgUOOBrumAn+OBleOCkjPjgIFR44KSNeOBqOOBmeOCi+OBqOeJh+mBk+OBrygz77yLNSnDlyR7dH3vvJ0kezgqdH3jgILmrKHjga7ov73jgYTjgZPjgZfjgavjga9R44GMMeW+gOW+qeWIhuWkmuOBj+mAsuOCgCDihpIgJHs4KnR9w5cyw7coNeKIkjMp77ydJHs4KnR95YiG44CCYF19O319O1xuZnVuY3Rpb24gYXRUcmlwRmlnKFQpe2NvbnN0IGE9VCxiPTcqVC80LHB0cz10PT5bWzAsMTAwXSxbdCwwXSxbdCoxLjUsMTAwXSxbdCoyLjUsMF0sW3QqMywxMDBdLFt0KjQsMF1dO2NvbnN0IFc9Yio0LGNvbnY9cHM9PnBzLm1hcCgoW3gseV0pPT5bMTgreC9XKjE5MCwxMit5XSk7cmV0dXJuIGF0U3ZnKDIyNSwxNDAsYXRMaW5lKDE4LDEyLDE4LDExMikrYXRMaW5lKDE4LDExMiwyMTUsMTEyKSthdFRleHQoOCwxNSwnQicpK2F0VGV4dCg4LDExNSwnQScpK2F0VGV4dCgxOTAsMTMzLCfmmYLplpMnKStgPHBvbHlsaW5lIHBvaW50cz1cIiR7Y29udihwdHMoYSkpLm1hcChwPT5wLmpvaW4oJywnKSkuam9pbignICcpfVwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiIzMzM1wiLz48cG9seWxpbmUgcG9pbnRzPVwiJHtjb252KHB0cyhiKSkubWFwKHA9PnAuam9pbignLCcpKS5qb2luKCcgJyl9XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMzMzXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjQgMlwiLz5gLDQ2KTt9XG5UUEwub3U1PXtzZWM6J291JyxzcmM6J+W+gOW+qeOBruaXheS6uueulyDnorroqo3llY/poYwzJyxuYW1lOifluLDjgorjga7pgJ/jgZXjgYwy5YCN44Gu5b6A5b6pJyxza2lsbDpbJ+avlCcsJ+ODgOOCpOODpOOCsOODqeODoCddLGJvb2s6e0Q6MTY4MCxkOjZ9LHBpY2s6cj0+KHtEOjEyMCpyaShyLDgsMjApLGQ6MypyaShyLDEsNCl9KSxidWlsZCh7RCxkfSl7Y29uc3QgVD00KmQvMyxNPTcqVC82LE89NypULzIsbGFzdD03KlQ7aWYoIXNlY09rKFEoTSkpfHxEL1Q+NTAwKXJldHVybiBudWxsO3JldHVybiB7bGVhZDpgQeOBqELjga8ke0R9bembouOCjOOBpuOBhOOBvuOBmeOAguWkqumDjuOBqOasoemDjuOBr0HjgYvjgonlkIzmmYLjgavlh7rnmbrjgZfjgIHkvZXluqbjgoLlvoDlvqnjgZfjgb7jgZnjgIJC44G45ZCR44GL44GG6YCf44GV44Gv5aSq6YOO44GM5qyh6YOO44GuMS43NeWAjeOBp+OAgULjgYvjgolB44G45oi744KL44Go44GN44Gv5ZCE6Ieq44Gu6KGM44GN44GuMuWAjeOBrumAn+OBleOBq+OBquOCiuOBvuOBmeOAguWIneOCgeOBr+OAgeWkqumDjuOBjELjgafmipjjgorov5TjgZfjgaYke2R95YiG5b6M44Gr5qyh6YOO44GMQuOCkuaKmOOCiui/lOOBl+OBvuOBl+OBn+OAguerr+OBp+OBr+atouOBvuOCieOBmuOAgTLkurrjgYzlkIzmmYLjgatC44Gr552A44GP44G+44Gn57aa44GR44G+44GZ44CC5a6f57ea44GM5aSq6YOO44CB56C057ea44GM5qyh6YOO44Gn44GZ44CCYCxmaWc6YXRUcmlwRmlnKFQpLHN1YnM6W2F0U3ViKCflpKrpg47jgYzliJ3jgoHjgaZC44Gr552A44GP44Gu44Gv5Ye655m65L2V5YiG5b6M44Gn44GZ44GL44CCJyxULCfliIblvownKSx7cTonMuS6uuOBjOWIneOCgeOBpuWHuuS8muOBhuOBruOBr+WHuueZuuOBi+OCieOBqeOCjOOBoOOBkeW+jOOBp+OBmeOBi+OAgicsYTptaW5BbnMoUShNKSkrJ+W+jCcsdjpNfSxhdFN1Yign5aSq6YOO44GM5qyh6YOO44KS5Yid44KB44Gm6L+944GE44GT44GZ44Gu44Gv5Ye655m65L2V5YiG5b6M44Gn44GZ44GL44CCJyxPLCfliIblvownKSxhdFN1YignMuS6uuOBjOWQjOaZguOBq0LjgavnnYDjgY/jga7jga/lh7rnmbrkvZXliIblvozjgafjgZnjgYvjgIInLGxhc3QsJ+WIhuW+jCcpXSxzdGVwczpbYOihjOOBjeOBrumAn+OBleOBrzfvvJo044CB5pmC6ZaT44GvNO+8mjfjgILjgZ3jga7lt64z44Gk5YiG44GMJHtkfeWIhiDihpIg5aSq6YOO44GvJHtkfcO3M8OXNO+8nSR7VH3liIbjgIJgLGDniYfpgZPjga7mmYLplpPjga/jgIHlpKrpg47vvJrooYzjgY0ke1R944O75biw44KKJHtULzJ944CB5qyh6YOO77ya6KGM44GNJHs3KlQvNH3jg7vluLDjgookezcqVC84feOAguWbs+OBq+aKmOOCiui/lOOBmeaZguWIu+OCkuabuOOBjeOBk+OCgOOAgmAsYOWkqumDjuOBjELjgavnnYDjgYTjgZ/jgajjgY3jga7plpPjgpLjgIHlpKrpg47jga7luLDjgorjgajmrKHpg47jga7ooYzjgY3jga7pgJ/jgZXjga7lkozjgafjgaTjgoHjgosg4oaSIOWIneOCgeOBruWHuuS8muOBhOOBrzxiPiR7bWluSChRKE0pKX3lvow8L2I+44CCYCxg5Yiw552A44Gu5pmC5Yi744KS5pu444GN5Ye644GZ44CC5aSq6YOO44GvJHtUfeOAgSR7Mi41KlR944CBJHs0KlR944CB4oCm5YiG44CC5qyh6YOO44GvJHsxLjc1KlR944CBJHs0LjM3NSpUfeOAgSR7NypUfeOAgeKApuWIhuOAgumAlOS4reOBp+WQjOOBmOWQkeOBjeOBrue3muOBjOS6pOOCj+OCi+acgOWIneOBruaZguWIu+OBryR7T33liIbjgIFC44Gn44Gd44KN44GG5pyA5Yid44GvJHtsYXN0feWIhuOAgmBdfTt9fTtcblRQTC5ocjU9e3NlYzonaHInLHNyYzon6YCf44GV44Go5q+U44Gu5Yip55SoIOeiuuiqjeWVj+mhjDInLG5hbWU6J+W5s+WcsOOBqOWzoOOCkumAmuOCi+iHqui7oui7iuOBruW+gOW+qScsc2tpbGw6WyflubPlnYfjga7pgJ/jgZUnLCfjgaTjgovjgYvjgoHnrpcnXSxib29rOntEOjQxLG91dDoxNzAsYmFjazoxNjYsZjoxNSx1OjEyLGQ6MTh9LHBpY2s6cj0+e2NvbnN0IGY9MTUsdT0xMixkPTE4LGZsYXQ9cmkociw4LDIyKSx1cD0xLjIqcmkociw2LDE0KSxkb3duPTEuMipyaShyLDUsMTIpO3JldHVybiB7RDpNYXRoLnJvdW5kKChmbGF0K3VwK2Rvd24pKjEwKS8xMCxvdXQ6NCpmbGF0KzUqdXArMTAqZG93bi8zLGJhY2s6NCpmbGF0KzUqZG93bisxMCp1cC8zLGYsdSxkfTt9LGJ1aWxkKHtELG91dCxiYWNrLGYsdSxkfSl7Y29uc3QgYXZnPTIqdSpkLyh1K2QpLGhpbGxzPShvdXQrYmFjay0xMjAqRC9mKS8oNjAvdSs2MC9kLTEyMC9mKSxmbGF0PUQtaGlsbHMsZGlmZj0ob3V0LWJhY2spLyg2MC91LTYwL2QpLHVwPShoaWxscytkaWZmKS8yO2lmKCFbb3V0LGJhY2tdLmV2ZXJ5KE51bWJlci5pc0ludGVnZXIpfHxmbGF0PD0wfHx1cDw9MHx8dXA+PWhpbGxzfHxbZmxhdCx1cF0uc29tZSh4PT5NYXRoLmFicyh4KjEwLU1hdGgucm91bmQoeCoxMCkpPjFlLTcpKXJldHVybiBudWxsO2NvbnN0IGZmPU1hdGgucm91bmQoZmxhdCoxMCkvMTAsdXU9TWF0aC5yb3VuZCh1cCoxMCkvMTA7cmV0dXJuIHtsZWFkOmBB55S644GL44KJROeUuuOBuOOAgUHjgJxC44Gv5bmz5Zyw44CBQuOAnEPjga/kuIrjgorlnYLjgIFD44CcROOBr+S4i+OCiuWdguOBrumBk+OCkuiHqui7oui7iuOBp+W+gOW+qeOBl+OBvuOBmeOAguW5s+WcsOOBr+aZgumAnyR7Zn1rbeOAgeS4iuOCiuOBryR7dX1rbeOAgeS4i+OCiuOBryR7ZH1rbeOBp+OAgeihjOOBjeOBryR7b3V0feWIhuOAgeW4sOOCiuOBryR7YmFja33liIbjgYvjgYvjgorjgb7jgZfjgZ/jgILniYfpgZPjga7plbfjgZXjga8ke0R9a23jgafjgZnjgIJgLGZpZzphdFN2ZygyMjAsNzgsYXRMaW5lKDEwLDU1LDg1LDU1KSthdExpbmUoODUsNTUsMTUwLDE1KSthdExpbmUoMTUwLDE1LDIwNSw1NSkrYXRUZXh0KDEwLDcyLCdBJykrYXRUZXh0KDg1LDcyLCdCJykrYXRUZXh0KDE1MCwxMiwnQycpK2F0VGV4dCgyMDUsNzIsJ0QnKSw0OCksc3ViczpbYXRTdWIoJ0LjgJxE44KS5b6A5b6p44GX44Gf44Go44GN44Gu5bmz5Z2H44Gu6YCf44GV44Gv5pmC6YCf5L2Va23jgafjgZnjgYvjgIInLGF2Zywna20v5pmCJyksYXRTdWIoJ0HjgJxC44Gv5L2Va23jgafjgZnjgYvjgIInLGZmLCdrbScpLGF0U3ViKCdC44CcQ+OBr+S9lWtt44Gn44GZ44GL44CCJyx1dSwna20nKV0sc3RlcHM6W2DlnYLjgpLlkIzjgZjot53pm6LjgZrjgaTlvoDlvqnjgZnjgovjgILkvovjgYjjgbAke2xjbSh1LGQpfWtt44Ga44Gk44Gq44KJ44CBJHtsY20odSxkKS91fe+8iyR7bGNtKHUsZCkvZH3mmYLplpMg4oaSIOW5s+Wdh+OBryR7MipsY20odSxkKX3DtyR7bGNtKHUsZCkvdStsY20odSxkKS9kfe+8nSR7YXZnfWttL+aZguOAgmAsYOWFqOihjOeoi+OCkuW5s+WcsOOBqOWdguOBq+WIhuOBkeOCi+OAguW+gOW+qSR7MipEfWtt44KS5YWo6YOo5bmz5Zyw44Gu6YCf44GV44Gn6YCy44KA5pmC6ZaT44Go44CB5a6f6Zqb44GuJHtvdXQrYmFja33liIbjgajjga7lt67jgYvjgonlnYLjga7ot53pm6LjgpLmsYLjgoHjgovjgILniYfpgZPjga7lnYLjga8ke01hdGgucm91bmQoaGlsbHMqMTApLzEwfWtt44CB5bmz5Zyw44GvJHtEfeKIkiR7TWF0aC5yb3VuZChoaWxscyoxMCkvMTB977ydJHtmZn1rbeOAgmAsYOihjOOBjeOBqOW4sOOCiuOBruW3riR7b3V0LWJhY2t95YiG44Gv5LiK44KK44Go5LiL44KK44Gu6Led6Zui44Gu5beu44Gr44KI44KL44CC5ZCM44GYMWtt44Gu5LiK44KK44Go5LiL44KK44Gu5pmC6ZaT5beu44Gn5Ymy44KL44Go6Led6Zui5beuJHtNYXRoLnJvdW5kKGRpZmYqMTApLzEwfWtt44CC5ZKM5beu566X44Gn5LiK44KK44GvKCR7TWF0aC5yb3VuZChoaWxscyoxMCkvMTB977yLJHtNYXRoLnJvdW5kKGRpZmYqMTApLzEwfSnDtzLvvJ0ke3V1fWtt44CCYF19O319O1xuVFBMLnR1NT17c2VjOid0dScsc3JjOifpgJrpgY7nrpcg56K66KqN5ZWP6aGMNCcsbmFtZTon6LKo54mp5YiX6LuK44KS6YCf44GP44GZ44KL44Go6L+944GE44GT44GZ5pmC6ZaT44GM5YCNJyxza2lsbDpbJ+mAn+OBleOBruW3riddLGJvb2s6e0w6MTEwLEs6MTMwLHQ6MTAscDo0LHE6NSxrOjJ9LHBpY2s6cj0+KHtMOjEwKnJpKHIsOCwxOCksSzoxMCpyaShyLDEwLDIwKSx0OnBpY2socixbMTAsMTIsMTUsMjBdKSxwOjQscTo1LGs6Mn0pLGJ1aWxkKHtMLEssdCxwLHEsa30pe2NvbnN0IGRpZmY9UShMK0ssdCksdj1kaXYobXVsKGRpZmYsUShrLTEsaykpLFEocCxxKSksdz1hZGQodixkaWZmKTtpZighZGVjT2sobXVsKHYsUSgxOCw1KSkpfHwhZGVjT2sobXVsKHcsUSgxOCw1KSkpfHwhaXNJbnQodil8fCFpc0ludCh3KSlyZXR1cm4gbnVsbDtyZXR1cm4ge2xlYWQ6YOmVt+OBlSR7TH1t44Gu6LKo54mp5YiX6LuK44KS44CB6ZW344GVJHtLfW3jga7mgKXooYzliJfou4rjgYzlkIzjgZjlkJHjgY3jgavov73jgYTjgZPjgZfjgb7jgZnjgILov73jgYTjgaTjgY3lp4vjgoHjgabjgYvjgonov73jgYTjgZPjgZfntYLjgYjjgovjgb7jgacke3R956eS44Gn44GZ44CC6LKo54mp44Gu6YCf44GV44Gg44GR44KSJHtxSChRKHAscSkpfeOBoOOBkemAn+OBj+OBmeOCi+OBqOOAgei/veOBhOOBk+OBmeaZgumWk+OBjCR7a33lgI3jgavjgarjgorjgb7jgZnjgIJgLHN1YnM6W2F0U3ViKCfosqjnianliJfou4rjga7pgJ/jgZXjga/mmYLpgJ/kvZVrbeOBp+OBmeOBi+OAgicsdmFsKG11bCh2LFEoMTgsNSkpKSwna20v5pmCJyksYXRTdWIoJ+aApeihjOWIl+i7iuOBrumAn+OBleOBr+aZgumAn+S9lWtt44Gn44GZ44GL44CCJyx2YWwobXVsKHcsUSgxOCw1KSkpLCdrbS/mmYInKV0sc3RlcHM6W2Dov73jgYTjgZPjgZfjgavlv4XopoHjgarot53pm6Ljga8ke0x977yLJHtLfe+8nSR7TCtLfW3jgILliJ3jgoHjga7pgJ/jgZXjga7lt67jga8ke0wrS33DtyR7dH3vvJ0ke3FIKGRpZmYpfW0v56eS44CCYCxg5pmC6ZaT44GMJHtrfeWAjeOBquOCiemAn+OBleOBruW3ruOBryR7cUgoZGl2KGRpZmYsaykpfW0v56eS44CC5rib44Gj44Gf5beuJHtxSChzdWIoZGlmZixkaXYoZGlmZixrKSkpfW0v56eS44GM6LKo54mp44Gu6YCf44GV44GuJHtxSChRKHAscSkpfeOBq+W9k+OBn+OCiyDihpIg6LKo54mp44GvJHtxSCh2KX1tL+enkuOAgmAsYOaApeihjOOBryR7cUgodil977yLJHtxSChkaWZmKX3vvJ0ke3FIKHcpfW0v56eS44CC5q+O56eS44GubeOCkjMuNuWAjeOBmeOCi+OBqOaZgumAn+OBrmttIOKGkiAke3ZhbChtdWwodixRKDE4LDUpKSl9a20v5pmC44CBJHt2YWwobXVsKHcsUSgxOCw1KSkpfWttL+aZguOAgmBdfTt9fTtcblRQTC50dTY9e3NlYzondHUnLHNyYzon6YCa6YGO566XIOeiuuiqjeWVj+mhjDUnLG5hbWU6J+ODiOODs+ODjeODq+OBrumAlOS4reOBp+WNiuWIhuOBrumAn+OBleOBq+OBquOCi+WIl+i7iicsc2tpbGw6WyfpgJ/jgZXjgajmmYLplpMnXSxib29rOntMOjgwLEQ6MTAwMCx4OjMwMCxUOjkzfSxwaWNrOnI9Pntjb25zdCBMPTIwKnJpKHIsMyw3KSxEPTEwMCpyaShyLDYsMTQpLHg9MTAwKnJpKHIsMiw0KSx2PXBpY2socixbMTUsMjAsMjUsMzBdKTtyZXR1cm4ge0wsRCx4LFQ6KHgrMiooRCtMLXgpKS92fTt9LGJ1aWxkKHtMLEQseCxUfSl7Y29uc3Qgdj0oeCsyKihEK0wteCkpL1Q7aWYoIU51bWJlci5pc0ludGVnZXIoVCl8fCFOdW1iZXIuaXNJbnRlZ2VyKHYpfHx4Pj1EKXJldHVybiBudWxsO3JldHVybiB7bGVhZDpg6ZW344GVJHtMfW3jga7liJfou4rjgYzjgIEke0R9beOBruODiOODs+ODjeODq+OBq+WFpeOCiuOBvuOBmeOAguWFiOmgreOBjOWFpeWPo+OBi+OCiSR7eH1t6YCy44KT44Gg556s6ZaT44Gr6YCf44GV44KS5Y2K5YiG44Gr44GX44G+44GX44Gf44CC5YWI6aCt44GM5YWl44Gj44Gm44GL44KJ5pyA5b6M5bC+44GM5Ye65Y+j44KS5oqc44GR44KL44G+44Gn44CBJHtUfeenkuOBi+OBi+OCiuOBvuOBl+OBn+OAgmAsc3ViczpbYXRTdWIoJ+WIneOCgeOBrumAn+OBleOBr+aZgumAn+S9lWtt44Gn44GZ44GL44CCJyx2KjMuNiwna20v5pmCJyldLHN0ZXBzOltg5pyA5b6M5bC+44G+44Gn5oqc44GR44KL44Gr44Gv5YWI6aCt44GMJHtEfe+8iyR7TH3vvJ0ke0QrTH1t6YCy44KA44CC5rib6YCf5b6M44Gu6YGT44Gu44KK44GvJHtEK0wteH1t44CCYCxg5YWo6YOo44KS5Y2K5YiG44Gu6YCf44GV44Gn6YCy44KT44Gg44Go6ICD44GI44KL44Go44CB5Yid44KB44Gu5Yy66ZaT44GvJHt4fcO3Mu+8nSR7eC8yfW3jgajlkIzjgZjmmYLplpPjgILlkIjoqIgke3gvMitEK0wteH1t44KSJHtUfeenkiDihpIg5Y2K5YiG44Gu6YCf44GV44GvJHt2LzJ9bS/np5LjgIJgLGDliJ3jgoHjga8ke3Z9bS/np5Ig4oaSIDxiPuaZgumAnyR7diozLjZ9a208L2I+44CCYF19O319O1xuVFBMLnJ5ND17c2VjOidyeScsc3JjOifmtYHmsLTnrpcg56K66KqN5ZWP6aGMMicsbmFtZTon6Z2Z5rC05pmC44Gu6YCf44GV44Gu5q+U44GM5YiG44GL44KLM+S6uuOBruiIuScsc2tpbGw6Wyfmr5QnLCflt67kuIDlrponXSxib29rOntEOjIwLGE6NCxiOjUscDoxMCxxOjcscjo0fSxwaWNrOnI9Pntjb25zdCBrPXJpKHIsMSw1KTtyZXR1cm4ge0Q6MjAqayxhOjQsYjo1LHA6MTAscTo3LHI6NH07fSxidWlsZCh7RCxhLGIscCxxLHJ9KXtjb25zdCBkYT1EL2EsZGI9RC9iLG9uZT0oZGEtZGIpLyhwLXEpLGZsb3c9ZGEtcCpvbmUsZGM9cipvbmUrZmxvdyxUPVEoRCo2MCxkYyk7aWYoZmxvdzw9MHx8IU51bWJlci5pc0ludGVnZXIoZGMpfHwhaXNJbnQoVCkpcmV0dXJuIG51bGw7cmV0dXJuIHtsZWFkOmDplbfjgZUke0R9a23jga7lt53jgpJB44GvJHthfeaZgumWk+OAgULjga8ke2J95pmC6ZaT44Gn5LiL44KK44G+44GX44Gf44CCQeODu0Ljg7tD44Gu6Z2Z5rC05pmC44Gu6YCf44GV44GvJHtwfe+8miR7cX3vvJoke3J944Gn44GZ44CC5rWB44KM44Gu6YCf44GV44Gv5LiA5a6a44Gn44GZ44CCYCxzdWJzOlthdFN1YignQ+OBruS4i+OCiuOBrumAn+OBleOBr+aZgumAn+S9lWtt44Gn44GZ44GL44CCJyxkYywna20v5pmCJykse3E6J0PjgYzkuIvjgorntYLjgYjjgovjga7jgavkvZXmmYLplpPkvZXliIbjgYvjgYvjgorjgb7jgZnjgYvjgIInLGE6YCR7TWF0aC5mbG9vcihULm4vNjApfeaZgumWkyR7VC5uJTYwP1QubiU2MCsn5YiGJzonJ31gLHY6VC5ufV0sc3RlcHM6W2BB44Gu5LiL44KK44GvJHtkYX1rbS/mmYLjgIFC44GvJHtkYn1rbS/mmYLjgILlhbHpgJrjga7mtYHjgozjgpLliqDjgYjjgabjgoIy5Lq644Gu5beu44Gv5aSJ44KP44KJ44Gq44GE44CCYCxg5q+U44GuJHtwLXF944Gk5YiG44GMJHtkYS1kYn1rbS/mmYIg4oaSIDHjgaTliIbjga8ke29uZX1rbS/mmYLjgIJB44Gu6Z2Z5rC05pmC44GvJHtwKm9uZX3jgIHmtYHjgozjga8ke2Zsb3d9a20v5pmC44CCYCxgQ+OBruS4i+OCiuOBryR7cn3DlyR7b25lfe+8iyR7Zmxvd33vvJ0ke2RjfWttL+aZgiDihpIgJHtEfcO3JHtkY33mmYLplpPvvJ0ke1Qubn3liIbjgIJgXX07fX07XG5UUEwucnk1PXtzZWM6J3J5JyxzcmM6J+a1geawtOeulyDnorroqo3llY/poYw0JyxuYW1lOifluLDjgorjgavmlYXpmpzjgZfjgabpnZnmsLTmmYLjga7pgJ/jgZXjgYzokL3jgaHjgovoiLknLHNraWxsOlsn5q+UJywn5ZKM5LiA5a6aJ10sYm9vazp7djoyMCxwOjMscTo1LGRvd246Myx1cDo5fSxwaWNrOnI9Pntjb25zdCBkb3duPXJpKHIsMiw1KTtyZXR1cm4ge3Y6NSpyaShyLDMsNykscDozLHE6NSxkb3duLHVwOjMqZG93bn07fSxidWlsZChnKXtsZXQge3YscCxxLGRvd24sdXB9PWc7aWYoIXVwKXVwPWRvd24qMzsgLy8g5Ye66aGM5p2h5Lu244Gr44Gv5a6f6Zqb44Gu5omA6KaB5pmC6ZaT44KS5L+d5oyB44GZ44KLXG5jb25zdCBzbG93PXYqcC9xLHVuaXQ9KHYrc2xvdykvKHVwK2Rvd24pLGZsb3c9dXAqdW5pdC12LEQ9dXAqdW5pdCpkb3duO2lmKGZsb3c8PTB8fCFOdW1iZXIuaXNJbnRlZ2VyKGZsb3cpfHwhTnVtYmVyLmlzSW50ZWdlcihEKSlyZXR1cm4gbnVsbDtyZXR1cm4ge2xlYWQ6YOmdmeawtOaZguOBq+aZgumAnyR7dn1rbeOBp+mAsuOCgOiIueOBjOOAgeS4iua1gUHjgYvjgonkuIvmtYFC44G4JHtkb3dufeaZgumWk+OBi+OBkeOBpuS4i+OCiuOBvuOBl+OBn+OAguW4sOOCiuOBr+aVhemanOOBp+mdmeawtOaZguOBrumAn+OBleOBjOWFg+OBriR7cUgoUShwLHEpKX3jgavjgarjgorjgIFC44GL44KJQeOBuCR7dXB95pmC6ZaT44GL44GL44KK44G+44GX44Gf44CC5rWB44KM44Gv5LiA5a6a44Gn44GZ44CCYCxzdWJzOlthdFN1Yign5rWB44KM44Gu6YCf44GV44Gv5pmC6YCf5L2Va23jgafjgZnjgYvjgIInLGZsb3csJ2ttL+aZgicpLGF0U3ViKCdB44GoQuOBr+S9lWtt6Zui44KM44Gm44GE44G+44GZ44GL44CCJyxELCdrbScpXSxzdGVwczpbYOWQjOOBmOi3nembouOBquOBruOBp+OAgeS4i+OCiu+8muS4iuOCiuOBrumAn+OBleOBryR7dXB977yaJHtkb3dufeOAgmAsYOS4i+OCiuOBq+i2s+OBl+OBn+a1geOCjOOBqOS4iuOCiuOBi+OCieW8leOBhOOBn+a1geOCjOOBr+WQjOOBmOOAgjLjgaTjga7pgJ/jgZXjga7lkozjga/jgIHpnZnmsLTmmYLjga4ke3Z977yLJHtzbG93fe+8nSR7ditzbG93fWttL+aZguOAguavlOOBrjHjgaTliIbjga8ke3Yrc2xvd33DtyR7dXArZG93bn3vvJ0ke3VuaXR944CCYCxg5LiL44KKJHt1cCp1bml0feOBi+OCiemdmeawtOaZgiR7dn3jgpLlvJXjgY8g4oaSIOa1geOCjCR7Zmxvd31rbS/mmYLjgILot53pm6Ljga8ke3VwKnVuaXR9w5cke2Rvd25977ydJHtEfWtt44CCYF19O319O1xuVFBMLnVnNT17c2VjOid1Zycsc3JjOifli5XjgY/mranpgZPjg7vjgqjjgrnjgqvjg6zjg7zjgr/jg7wg56K66KqN5ZWP6aGMMycsbmFtZTon5YuV44GP5q2p6YGT44Go6Zqj44Gu6YCa6Lev44KS5q2p44GPMuS6uicsc2tpbGw6Wyfmr5QnLCfpgJ/jgZXjga7lkownXSxib29rOnttOjEzMCxkOjUyLHA6NCxxOjN9LHBpY2s6cj0+e2NvbnN0IGs9cmkociwxLDQpO3JldHVybiB7bToxMzAqayxkOjUyKmsscDo0LHE6M307fSxidWlsZCh7bSxkLHAscX0pe2NvbnN0IFQ9bStkLEg9VCptL2QscmF0aW9BPUgvVCxvbmU9MSx3YWxrSD1UL0gsd2Fsa0E9d2Fsa0gqcC9xLGJlbHQ9MS13YWxrQSxCPVQvKHdhbGtIK2JlbHQpO2lmKCFOdW1iZXIuaXNJbnRlZ2VyKEgpfHwhTnVtYmVyLmlzSW50ZWdlcihCKXx8YmVsdDw9MClyZXR1cm4gbnVsbDtyZXR1cm4ge2xlYWQ6YEHjgYvjgolC44G45YuV44GP5q2p6YGT44GM44GC44KK44G+44GZ44CC5aSq6YOO44Gv44Gd44Gu5LiK44KSQeOBi+OCiULjgbjmranjgY3jgIHoirHlrZDjga/pmqPjga7mma7pgJrjga7pgJrot6/jgpJC44GL44KJQeOBuOatqeOBjeOBvuOBmeOAguWQjOaZguOBq+WHuueZuuOBl+OBpiR7c2VjSChtKX3lvozjgavjgZnjgozjgaHjgYzjgYTjgIHjgZ3jga4ke2R956eS5b6M44Gr5aSq6YOO44GMQuOBuOedgOOBjeOBvuOBl+OBn+OAguaZrumAmuOBq+atqeOBj+mAn+OBleOBr+WkqumDju+8muiKseWtkO+8nSR7cH3vvJoke3F944Gn44GZ44CCYCxzdWJzOlt7cTon6Iqx5a2Q44GM5pmu6YCa44Gu6YCa6Lev44GnQuOBi+OCiUHjgbjmranjgY/mmYLplpPjgpLnrZTjgYjjgarjgZXjgYTjgIInLGE6c2VjSChIKSx2Okh9LHtxOifoirHlrZDjgYzli5XjgY/mranpgZPjgavkuZfjgaPjgaZB44GL44KJQuOBuOatqeOBj+aZgumWk+OCkuetlOOBiOOBquOBleOBhOOAgicsYTpzZWNIKEIpLHY6Qn1dLHN0ZXBzOltg5aSq6YOO44GM5q2p6YGT44Gn5YWo5L2T44KS6YCy44KA5pmC6ZaT44GvJHtUfeenkuOAguWkqumDjuOBjOaui+OCiuOCkiR7ZH3np5LjgafpgLLjgoDplpPjgavjgIHoirHlrZDjga/lh7rkvJrjgYbjgb7jgacke21956eS6YCy44KT44Gg44CC5aSq6YOO44Gu5q2p6YGT5LiK77ya6Iqx5a2Q44Gu6YCf44GV44GvJHttfe+8miR7ZH3jgIJgLGDoirHlrZDjga7lhajkvZPjga7mmYLplpPjga8ke1R9w5cke219w7cke2R977ydJHtIfeenkuOAgmAsYOWkqumDjuOBruatqemBk+S4iuOBrumAn+OBleOCkiR7cCptfeOBqOOBmeOCi+OBqOOAgeiKseWtkOOBruatqeOBj+mAn+OBleOBryR7cCpkfeOAgeWkqumDjuOBruatqeOBj+mAn+OBleOBryR7cCpwKmQvcX3jgILmranpgZPjga7pgJ/jgZXjga/jgZ3jga7lt67jgILoirHlrZDjga7mranpgZPkuIrjga7pgJ/jgZXjgpLmsYLjgoHjgIHlkIzjgZjot53pm6LjgpLlibLjgovjgagke0J956eS44CCYF19O319O1xuVFBMLnVnNj17c2VjOid1Zycsc3JjOifli5XjgY/mranpgZPjg7vjgqjjgrnjgqvjg6zjg7zjgr/jg7wg56K66KqN5ZWP6aGMNCgxKeOAnCgyKScsbmFtZTon5q2p6YGT44Gn44Gu44GZ44KM44Gh44GM44GE44Go5pWF6Zqc77yI5a6M5YWo54mI77yJJyxza2lsbDpbJ+avlCcsJ+OBpOOCi+OBi+OCgeeulyddLGJvb2s6e206NzIsbjoyNyxEOjYwLFQ6NDAscDo2LHE6NSxmOjN9LHBpY2s6cj0+e2NvbnN0IGs9cmkociwxLDUpO3JldHVybiB7bTo3MixuOjI3LEQ6NjAqayxUOjQwKmsscDo2LHE6NSxmOjN9O30sYnVpbGQoe20sbixELFQscCxxLGZ9KXtjb25zdCBhPVEoRCpuLG0tbiksW3YsYmVsdF09cmF0aW8oW20sbl0pLHdhbGs9di1iZWx0LHNsb3c9UShiZWx0LGYpLGJyb2tlbj1hZGQoc2xvdyxRKHdhbGsqcCxxKSkseD1kaXYobXVsKHN1YihULGEpLHYpLHN1Yih2LGJyb2tlbikpO2lmKCFpc0ludChhKXx8IWlzSW50KHgpfHx2YWwoeCk8PTB8fHZhbCh4KT49VClyZXR1cm4gbnVsbDtyZXR1cm4ge2xlYWQ6YOmnheOBqOS8muWgtOOBrumWk+OBq+OAgeS4oeaWueWQkeOBqOOCguWQjOOBmOmAn+OBleOBruWLleOBj+atqemBk+OBjOOBguOCiuOBvuOBmeOAguOCiOOBl+OBiuOBr+mnheOBi+OCieatqemBk+S4iuOCkuatqeOBjeOAgeOBguOBjeOBk+OBr+S8muWgtOOBi+OCieatqemBk+S4iuOBp+eri+OBo+OBn+OBvuOBvuOAgeWQjOaZguOBq+WHuueZuuOBl+OBvuOBl+OBn+OAguOCiOOBl+OBiuOBjCR7bX3mranjgaflh7rkvJrjgYTjgIHjgZXjgonjgaske2595q2p44Gn5Lya5aC044Gr552A44GN44CB44Gd44GuJHtEfeenkuW+jOOBq+OBguOBjeOBk+OBjOmnheOBq+edgOOBjeOBvuOBl+OBn+OAguW4sOOCiuOBq+OCiOOBl+OBiuOBr+S8muWgtOOBi+OCieatqemBk+S4iuOCkuatqeOBjeOBvuOBl+OBn+OAguWIneOCgeOBr+atqemBk+OBjOmAmuW4uOOBriR7cUgoUSgxLGYpKX3jga7pgJ/jgZXjgaDjgaPjgZ/jgZ/jgoHmranjgY/pgJ/jgZXjgpIke2JhaUgoUShwLHEpKX3lgI3jgavjgZfjgIHmranpgZPjgYznm7TjgaPjgZ/jgonpgJrluLjjga7mranjgY/pgJ/jgZXjgavmiLvjgZfjgb7jgZfjgZ/jgILluLDjgorlhajkvZPjga8ke1R956eS44Gn44GZ44CCYCxzdWJzOlthdFN1Yign6KGM44GN44Gr44KI44GX44GK44GM6aeF44GL44KJ5Lya5aC044G+44Gn6YCy44KT44Gg5pmC6ZaT44Gv5L2V56eS44Gn44GZ44GL44CCJyxhLm4sJ+enkicpLGF0U3ViKCfluLDjgorjgavmlYXpmpzkuK3jga7mranpgZPjgpLmranjgYTjgZ/mmYLplpPjga/kvZXnp5LjgafjgZnjgYvjgIInLHgubiwn56eSJyldLHN0ZXBzOltg5ZCM44GY5pmC6ZaT44Gr6YCy44KA6Led6Zui44Gr5rOo55uu44GZ44KL44Go44CB44KI44GX44GK44Gu5q2p6YGT5LiK77ya5q2p6YGT77ydJHttfe+8miR7bn3vvJ0ke3Z977yaJHtiZWx0feOAguOBi+OBi+OCi+aZgumWk+OBr+mAhuavlCDihpIg6KGM44GN44GvJHtEfcOXJHtiZWx0fcO3JHt2LWJlbHR977ydJHthLm5956eS44CCYCxg5q2p44GP6YCf44GV77ya5q2p6YGT77ydJHt3YWxrfe+8miR7YmVsdH3jgILmraPluLjmmYLjga/lkIjoqIgke3Z944CB5pWF6Zqc5Lit44GvJHt3YWxrfcOXJHtxSChRKHAscSkpfe+8iyR7YmVsdH3DtyR7Zn3vvJ0ke3FIKGJyb2tlbil944CCYCxg5YWo6YOo5q2j5bi444Gq44KJJHthLm5956eS44CB5a6f6Zqb44GvJHtUfeenkuOAguWFqOmDqOOCkuato+W4uOaZguOBrumAn+OBleOBpyR7VH3np5LpgLLjgoDloLTlkIjjga7kvZnliIbjgarot53pm6LjgpLjgIEx56eS44GC44Gf44KK44Gu5LiN6Laz5YiG44Gn5Ymy44KLIOKGkiAoJHtUfeKIkiR7YS5ufSnDlyR7dn3Dtygke3Z94oiSJHtxSChicm9rZW4pfSnvvJ0ke3gubn3np5LjgIJgXX07fX07XG4vLyDlm7rlrprlm7PlvaLjgILmlbDjgpLlpInjgYjjgabjgoLllY/jgYblhoXlrrnjgYzlpInjgo/jgonjgarjgYTjgoLjga7jga/ljp/mnKzjga7mnaHku7bjgpLkv53mjIHjgZnjgovjgIJcbmZ1bmN0aW9uIGF0RmFuRmlnKCl7Y29uc3QgcHRzPVtbMTAsODVdLFs1OCwxMl0sWzEyMCw4XSxbMTc1LDVdLFsxODIsMTA1XSxbMTAwLDk4XV0sTz1bMTE3LDUxXTtyZXR1cm4gYXRTdmcoMTk1LDExNSxhdFBvbHkocHRzKStwdHMubWFwKHA9PmF0TGluZSguLi5PLC4uLnApKS5qb2luKCcnKSwzOSk7fVxuVFBMLmphMz17c2VjOidqMScsc3JjOifpoIbliJfikaAg5b+F5L+u5L6L6aGMMicsbmFtZTonNumgmOWfn+OCkjToibLjgZnjgbnjgabjgafjgazjgorliIbjgZHjgosnLHNraWxsOlsn5aC05ZCI5YiG44GRJ10sZml4ZWQ6dHJ1ZSxib29rOntuOjYsYzo0fSxidWlsZCgpe3JldHVybiB7bGVhZDon5Zuz44GuNuOBpOOBrumDqOWIhuOCkuOAgemdkuODu+i1pOODu+m7hOODu+eZveOBrjToibLjgZnjgbnjgabjgpLkvb/jgaPjgabjgazjgorjgb7jgZnjgILovrrjgpLlhbHmnInjgZnjgovpg6jliIbjgavjga/nlbDjgarjgovoibLjgpLkvb/jgYTjgb7jgZnjgILngrnjgaDjgZHjgafmjqXjgZnjgovpg6jliIbjga/lkIzjgZjoibLjgafjgoLjgojjgY/jgIHlm57ou6LjgZfjgZ/jgoLjga7jgoLljLrliKXjgZfjgb7jgZnjgIInLGZpZzphdEZhbkZpZygpLHN1YnM6W2F0U3ViKCfpnZLjgpIz44GL5omA44Gr5L2/44GG5pa55rOV44Gv5L2V6YCa44KK44Gn44GZ44GL44CCJywyKmZhY3QoMyksJ+mAmuOCiicpLGF0U3ViKCfpnZLjgajotaTjgpLjgZ3jgozjgZ7jgowy44GL5omA44Gr5L2/44GG5pa55rOV44Gv5L2V6YCa44KK44Gn44GZ44GL44CCJyw2KjQqMiszKjQqMiwn6YCa44KKJyksYXRTdWIoJ+OBrOOCiuaWueOBr+WFqOmDqOOBp+S9lemAmuOCiuOBp+OBmeOBi+OAgicsMTIqNCs3MipuQ3IoNCwyKSwn6YCa44KKJyldLHN0ZXBzOlsn6Z2SM+OBi+aJgOOBrzHjgaTjgYrjgY3jga4y6YCa44KK44CC5q6L44KKM+OBi+aJgOOCkuS7luOBrjPoibLjgafjgazjgosg4oaSIDLDlzPDlzLDlzHvvJ0xMumAmuOCiuOAgicsJ+mdkjLjgYvmiYDjga7plpPjgYwx6aCY5Z+f44Gq44KJNue1hOOAgei1pDLjgYvmiYDjga/lkIQ057WE44CC6ZaT44GMMumgmOWfn+OBquOCiTPntYTjgIHotaTjga/lkIQ057WE44CC5q6L44KKMuiJsuOCkuWFpeOCjOabv+OBiOOCiyDihpIgKDbDlzTvvIszw5c0KcOXMu+8nTcy6YCa44KK44CCJywn5YWo6YOo44Gn44Gv44CBM+WbnuS9v+OBhuiJsuOCkjToibLjgYvjgonpgbjjgbbloLTlkIjjgajjgIEy5Zue44Ga44Gk5L2/44GGMuiJsuOCkumBuOOBtuWgtOWQiOOBq+WIhuOBkeOCiyDihpIgMTLDlzTvvIs3MsOXNu+8nTQ4MOmAmuOCiuOAgiddfTt9fTtcbmZ1bmN0aW9uIGF0UGF0dGVybnMobixlZGdlcyl7Y29uc3Qgb3V0PVtdLGE9WzBdO2Z1bmN0aW9uIHJlYygpe2lmKGEubGVuZ3RoPT09bil7b3V0LnB1c2goYS5zbGljZSgpKTtyZXR1cm47fWZvcihsZXQgYz0wO2M8PU1hdGgubWF4KC4uLmEpKzE7YysrKXtjb25zdCBpPWEubGVuZ3RoO2lmKGVkZ2VzLnNvbWUoKFt4LHldKT0+eT09PWkmJmFbeF09PT1jfHx4PT09aSYmYVt5XT09PWMpKWNvbnRpbnVlO2EucHVzaChjKTtyZWMoKTthLnBvcCgpO319cmVjKCk7cmV0dXJuIG91dDt9XG5jb25zdCBhdFBlcm09KG4sayk9Pms+bj8wOmZhY3QobikvZmFjdChuLWspO1xuZnVuY3Rpb24gYXRCb2FyZHNGaWcoKXtsZXQgYT1hdFBvbHkoW1s1LDE1XSxbMTA1LDE1XSxbMTA1LDg1XSxbNSw4NV1dKSthdExpbmUoMjUsMTUsNzUsODUpK2F0TGluZSg1LDY1LDEwNSw0MCkrYXRUZXh0KDU1LDEwNSwn5ZuzMScpO2xldCBiPWF0UG9seShbWzEyNSwxNV0sWzIyNSwxNV0sWzIyNSw4NV0sWzEyNSw4NV1dKSthdExpbmUoMTQ1LDE1LDE2NSw4NSkrYXRMaW5lKDIwNSwxNSwxOTUsODUpK2F0TGluZSgxMjUsNjUsMjI1LDQwKSthdFRleHQoMTc1LDEwNSwn5ZuzMicpO3JldHVybiBhdFN2ZygyMzUsMTEwLGErYiw1OCk7fVxuVFBMLmphND17c2VjOidqMScsc3JjOifpoIbliJfikaAg56K66KqN5ZWP6aGMMicsbmFtZTon5Lqk5beu44GZ44KL57ea44Gn5YiG44GR44Gf5p2/44Gu44Gs44KK5pa5Jyxza2lsbDpbJ+WgtOWQiOWIhuOBkScsJ+ihqCddLGJvb2s6e2M6M30scGljazpyPT4oe2M6cmkociwzLDUpfSksYnVpbGQoe2N9KXtjb25zdCBlczE9W1swLDFdLFswLDJdLFsxLDNdLFsyLDNdXSxlczI9W1swLDFdLFsyLDNdLFs0LDVdLFswLDJdLFsyLDRdLFsxLDNdLFszLDVdXSxwMT1hdFBhdHRlcm5zKDQsZXMxKSxwMj1hdFBhdHRlcm5zKDYsZXMyKSxyb3dzPW5ybmcoMixNYXRoLm1heCg2LGMpKS5tYXAoaz0+W2sscDEuZmlsdGVyKGE9Pk1hdGgubWF4KC4uLmEpKzE9PT1rKS5sZW5ndGgscDIuZmlsdGVyKGE9Pk1hdGgubWF4KC4uLmEpKzE9PT1rKS5sZW5ndGhdKSxhPXAxLnJlZHVjZSgocyx4KT0+cythdFBlcm0oYyxNYXRoLm1heCguLi54KSsxKSwwKSxiPXAyLmZpbHRlcih4PT5NYXRoLm1heCguLi54KSsxPT09YykubGVuZ3RoKmZhY3QoYyk7cmV0dXJuIHtsZWFkOmDlm7Mx44O75ZuzMuOBruadv+OCkuOAgeeUqOaEj+OBl+OBn+eVsOOBquOCiyR7Y33oibLjgafjgazjgorjgb7jgZnjgILovrrjgpLlhbHmnInjgZnjgovpg6jliIbjga/nlbDjgarjgovoibLjgavjgZfjgIHlm57ou6LjgoToo4/ov5TjgZfjga/ljLrliKXjgZfjgb7jgZnjgIJgLGZpZzphdEJvYXJkc0ZpZygpLHN1YnM6W2F0U3ViKGDlm7Mx44GvJHtjfeiJsuOBruOBhuOBoeS9v+OCj+OBquOBhOiJsuOBjOOBguOBo+OBpuOCguOCiOOBhOOBqOOBmeOCi+OBqOOAgeS9lemAmuOCiuOBp+OBmeOBi+OAgmAsYSwn6YCa44KKJyksYXRTdWIoYOWbszLjga8ke2N96Imy44KS44GZ44G544Gm5L2/44GG44Go44GZ44KL44Go44CB5L2V6YCa44KK44Gn44GZ44GL44CCYCxiLCfpgJrjgoonKV0sc3RlcHM6WyflkIzjgZjoibLjgavjgZnjgovpg6jliIbjgpLjgbLjgajjgb7jgajjgoHjgavjgZfjgIHjgb7jgajjgb7jgorjga7lgIvmlbDjgafloLTlkIjliIbjgZHjgZnjgovjgILjgajjgarjgorlkIjjgYbpg6jliIbjgYzlkIzjgZjjgb7jgajjgb7jgorjgavjgarjgonjgarjgYTjgojjgYbjgavjgZnjgovjgIInLG50YmwoWyfkvb/jgYboibLmlbAnLCflm7Mx44Gu44G+44Go44KB5pa5Jywn5ZuzMuOBruOBvuOBqOOCgeaWuSddLHJvd3MpLGDlm7Mx44Gn44Gv44CB5ZCE44G+44Go44KB5pa544GrJHtjfeiJsuOBi+OCiemghuOBq+eVsOOBquOCi+iJsuOCkuWJsuOCiuW9k+OBpuOBpui2s+OBmSDihpIgJHthfemAmuOCiuOAguWbszLjgafjga8ke2N944Gk44Gr44G+44Go44KB44Gf5aC05ZCI44Gg44GR44KS5L2/44GE44CBJHtjfeiJsuOBruS4puOBueaWueOCkuaOm+OBkeOCiyDihpIgJHtifemAmuOCiuOAgmBdfTt9fTtcblRQTC5qYTU9e3NlYzonajEnLHNyYzon6aCG5YiX4pGgIOeiuuiqjeWVj+mhjDMnLG5hbWU6J+S4reWkruOBqDTjgaTjga7lpJblgbTjgpLjgazjgovlhoblvaLmqKHmp5gnLHNraWxsOlsn5Zue6LuiJywn5aC05ZCI5YiG44GRJ10sZml4ZWQ6dHJ1ZSxib29rOntvdXRlcjo0LGNvbG9yczo1fSxidWlsZCgpe2xldCBiPSc8Y2lyY2xlIGN4PVwiNjVcIiBjeT1cIjY1XCIgcj1cIjUyXCIgZmlsbD1cIndoaXRlXCIgc3Ryb2tlPVwiIzMzM1wiLz48Y2lyY2xlIGN4PVwiNjVcIiBjeT1cIjY1XCIgcj1cIjI3XCIgZmlsbD1cIndoaXRlXCIgc3Ryb2tlPVwiIzMzM1wiLz4nO1tbNjUsMTMsNjUsMzhdLFs2NSw5Miw2NSwxMTddLFsxMyw2NSwzOCw2NV0sWzkyLDY1LDExNyw2NV1dLmZvckVhY2gocD0+Yis9YXRMaW5lKC4uLnApKTtyZXR1cm4ge2xlYWQ6J+S4reWkruOBruWGhuOBqOOAgeWkluWBtOOBrjTjgaTjga7pg6jliIbjgpLjgazjgorliIbjgZHjgb7jgZnjgILovrrjgpLlhbHmnInjgZnjgovpg6jliIbjgavjga/pgZXjgYboibLjgpLkvb/jgYTjgb7jgZnjgILlm57jgZfjgablkIzjgZjjgavjgarjgovmqKHmp5jjga8x6YCa44KK44Go44GX44CB6KOP6L+U44GX44Gm5ZCM44GY44Gr44Gq44KL44Gg44GR44Gu5qih5qeY44Gv5Yil44Gr5pWw44GI44G+44GZ44CCJyxmaWc6YXRTdmcoMTMwLDEzMCxiLDM0KSxzdWJzOlthdFN1Yign55Ww44Gq44KLNeiJsuOCkuOBmeOBueOBpuS9v+OBhuOBqOS9lemAmuOCiuOBp+OBmeOBi+OAgicsZmFjdCg1KS80LCfpgJrjgoonKSxhdFN1Yign55Ww44Gq44KLM+iJsuOBp+OBrOOCi+OBqOS9lemAmuOCiuOBp+OBmeOBi+OAgicsMywn6YCa44KKJyldLHN0ZXBzOlsnNeiJsuOCkjHjgYvmiYDjgZrjgaTlibLjgorlvZPjgabjgovjgag1w5c0w5czw5cyw5cx77ydMTIw6YCa44KK44CC5ZCM44GY5qih5qeY44KSNOWbnuaVsOOBiOOCi+OBruOBpzEyMMO3NO+8nTMw6YCa44KK44CCJywnM+iJsuOBp+OBr+OAgeS4reWkruOBruiJsuOCkuaxuuOCgeOCi+OBqOOAgeWkluWBtOOBr+aui+OCijLoibLjgpLkuqTkupLjgavnva7jgY/jgZfjgYvjgarjgYTjgILlm57ou6Ljgafph43jgarjgovjga7jgafjgIHkuK3lpK7jga7oibLjga7pgbjjgbPmlrnjga4z6YCa44KK44CCJ119O319O1xuLy8g5Yy65Yil44GX44Gq44GE55q/44Gv44CB44Gp44Gu5p6c54mp44GM5ZCM44GY55q/44GL44Gn5YiG44GR44KL44CCXG5UUEwud2Q3PXtzZWM6J3diJyxzcmM6J+WSjOWIhuinoyDnorroqo3llY/poYw0JyxuYW1lOifnlbDjgarjgovmnpznianjgpLnmr/jgajkurrjgavliIbjgZHjgosnLHNraWxsOlsn5pu444GN5Ye644GXJywn5Yy65YilJ10sYm9vazp7bjozLHA6M30scGljazpyPT4oe246cmkociwzLDUpLHA6cmkociwyLDQpfSksYnVpbGQoe24scH0pe2NvbnN0IHBhdHRlcm5zPWF0UGF0dGVybnMobixbXSkuZmlsdGVyKGE9Pk1hdGgubWF4KC4uLmEpPHApLGdyb3Vwcz17fTtmb3IoY29uc3QgYSBvZiBwYXR0ZXJucyl7Y29uc3Qgc2l6ZXM9QXJyYXkuZnJvbSh7bGVuZ3RoOk1hdGgubWF4KC4uLmEpKzF9LChfLGkpPT5hLmZpbHRlcih4PT54PT09aSkubGVuZ3RoKS5zb3J0KChhLGIpPT5iLWEpLmpvaW4oJ+ODuycpO2dyb3Vwc1tzaXplc109KGdyb3Vwc1tzaXplc118fDApKzE7fWNvbnN0IG5hbWVzPVsn44Of44Kr44OzJywn44Oq44Oz44K0Jywn44Oi44OiJywn44OK44K3Jywn44Kr44KtJ10uc2xpY2UoMCxuKTtyZXR1cm4ge2xlYWQ6YCR7bmFtZXMuam9pbign44O7Jyl944GMMeWAi+OBmuOBpOOBguOCiuOAgeWQjOOBmOeorumhnuOBruaenOeJqeOBr+OBguOCiuOBvuOBm+OCk+OAguOBmeOBueOBpuOCkuWIhuOBkeOBvuOBmeOAgmAsc3ViczpbYXRTdWIoYOWMuuWIpeOBruOBpOOBi+OBquOBhCR7cH3mnprjga7nmr/jgavliIbjgZHjgb7jgZnjgILnqbrjga7nmr/jgYzjgYLjgaPjgabjgoLjgojjgYTjgajjgZnjgovjgajkvZXpgJrjgorjgafjgZnjgYvjgIJgLHBhdHRlcm5zLmxlbmd0aCwn6YCa44KKJyksYXRTdWIoYOWMuuWIpeOBp+OBjeOCiyR7cH3kurrjgavliIbjgZHjgb7jgZnjgILkvZXjgoLjgoLjgonjgo/jgarjgYTkurrjgYzjgYTjgabjgoLjgojjgYTjgajjgZnjgovjgajkvZXpgJrjgorjgafjgZnjgYvjgIJgLHAqKm4sJ+mAmuOCiicpXSxzdGVwczpbJ+eav+OBr+e9ruOBj+mghuOCkuWMuuWIpeOBl+OBquOBhOOAgueav+OBq+WFpeOCi+WAi+aVsOOBrue1hOOBlOOBqOOBq+OAgeWQjOOBmOeav+OBq+WFpeOCjOOCi+aenOeJqeOBrue1hOOCkumBuOOBtuOAgicsbnRibChbJ+epuuOBp+OBquOBhOeav+OBruWAi+aVsOOBrue1hCcsJ+aenOeJqeOBruWIhuOBkeaWuSddLE9iamVjdC5lbnRyaWVzKGdyb3VwcykubWFwKChbayx2XSk9PltrLHZdKSksYOeav+OBruWgtOWQiOOBr+ihqOOBruWQiOioiCR7cGF0dGVybnMubGVuZ3RofemAmuOCiuOAguS6uuOBruWgtOWQiOOBr+aenOeJqTHlgIvjgZTjgajjgavjgoLjgonjgYbkurrjgpIke3B95Lq644GL44KJ6YG444G544KLIOKGkiAke0FycmF5KG4pLmZpbGwocCkuam9pbignw5cnKX3vvJ0ke3AqKm596YCa44KK44CCYF19O319O1xuZnVuY3Rpb24gYXRTb2xpZEVkZ2VzKGN1YmVzKXtjb25zdCBlZGdlcz1uZXcgTWFwKCk7Zm9yKGNvbnN0IFt4LHksel1vZiBjdWJlcylmb3IobGV0IGR4PTA7ZHg8PTE7ZHgrKylmb3IobGV0IGR5PTA7ZHk8PTE7ZHkrKylmb3IobGV0IGR6PTA7ZHo8PTE7ZHorKyl7Y29uc3QgcD1beCtkeCx5K2R5LHorZHpdO2ZvcihsZXQgaz0wO2s8MztrKyspaWYoW2R4LGR5LGR6XVtrXT09PTApe2NvbnN0IHE9cC5zbGljZSgpO3Fba10rKztlZGdlcy5zZXQocC5qb2luKCcsJykrJ3wnK3Euam9pbignLCcpLFtwLHFdKTt9fXJldHVybiBbLi4uZWRnZXMudmFsdWVzKCldO31cbmZ1bmN0aW9uIGF0U29saWRGaWcoY3ViZXMsbGFiZWxzKXtjb25zdCBlcz1hdFNvbGlkRWRnZXMoY3ViZXMpLHByb2o9KFt4LHksel0pPT5bMjArNDAqeCsxNip5LDEyMC00MCp6LTE2KnldO2xldCBzPWVzLm1hcCgoW3AscV0pPT5hdExpbmUoLi4ucHJvaihwKSwuLi5wcm9qKHEpLHBbMV0mJnFbMV0/J3N0cm9rZS1kYXNoYXJyYXk9XCIzIDJcIic6JycpKS5qb2luKCcnKTtmb3IoY29uc3QgW25hbWUscF1vZiBPYmplY3QuZW50cmllcyhsYWJlbHMpKXtjb25zdFt4LHldPXByb2oocCk7cys9YDxjaXJjbGUgY3g9XCIke3h9XCIgY3k9XCIke3l9XCIgcj1cIjIuNVwiIGZpbGw9XCIjMzMzXCIvPmArYXRUZXh0KHgrKG5hbWU9PT0nQSc/LTk6MTApLHkrKG5hbWU9PT0nQSc/MTQ6LTUpLG5hbWUpO31yZXR1cm4gYXRTdmcoMTkwLDE0MCxzLDQ4KTt9XG5jb25zdCBhdFN0YWlycz1bWzAsMCwwXSxbMSwwLDBdLFsyLDAsMF0sWzIsMCwxXV0sYXRDdWJlPVtdO2ZvcihsZXQgeD0wO3g8Mjt4KyspZm9yKGxldCB5PTA7eTwyO3krKylmb3IobGV0IHo9MDt6PDI7eisrKWF0Q3ViZS5wdXNoKFt4LHksel0pO1xuZnVuY3Rpb24gYXRXYXlzMyhlcyxlbmQsc2tpcCxibG9ja2VkKXtjb25zdCB3YXlzPW5ldyBNYXAoW1snMCwwLDAnLDFdXSk7Y29uc3QgdmVydHM9bmV3IFNldChlcy5mbGF0KCkubWFwKHA9PnAuam9pbignLCcpKSk7Zm9yKGxldCBzdW09MTtzdW08PWVuZC5yZWR1Y2UoKGEsYik9PmErYiwwKTtzdW0rKylmb3IoY29uc3Qga2V5IG9mIHZlcnRzKXtjb25zdCBwPWtleS5zcGxpdCgnLCcpLm1hcChOdW1iZXIpO2lmKHAucmVkdWNlKChhLGIpPT5hK2IsMCkhPT1zdW18fHAuc29tZSgodixpKT0+dj5lbmRbaV0pfHxza2lwJiZrZXk9PT1za2lwLmpvaW4oJywnKSljb250aW51ZTtsZXQgbj0wO2Zvcihjb25zdFthLGJdb2YgZXMpaWYoYi5qb2luKCcsJyk9PT1rZXkmJighYmxvY2tlZHx8YS5qb2luKCcsJykrJ3wnK2tleSE9PWJsb2NrZWQpKW4rPXdheXMuZ2V0KGEuam9pbignLCcpKXx8MDt3YXlzLnNldChrZXksbik7fXJldHVybiB7bjp3YXlzLmdldChlbmQuam9pbignLCcpKSx3YXlzfTt9XG5UUEwucmQ1PXtzZWM6J21jJyxzcmM6J+mBk+mghiDlv4Xkv67kvovpoYwyJyxuYW1lOifmrrXlt67jga7jgYLjgovnq4vkvZPjga7ovrrjgpLpgJrjgovmnIDnn63ntYzot68nLHNraWxsOlsn5pu444GN44GT44G/J10sZml4ZWQ6dHJ1ZSxib29rOntjdWJlczo0fSxidWlsZCgpe2NvbnN0IHtuLHdheXN9PWF0V2F5czMoYXRTb2xpZEVkZ2VzKGF0U3RhaXJzKSxbMywxLDJdKTtyZXR1cm4ge2xlYWQ6J+WQjOOBmOWkp+OBjeOBleOBruWwj+eri+aWueS9kzTlgIvjgpLjgIHkuIvjgavmqKoz5YCL44CB5Y+z56uv44Gu5LiK44GrMeWAi+mHjeOBreOBvuOBl+OBn+OAguWbs+OBrkHjgYvjgolC44G444CB5bCP56uL5pa55L2T44Gu6L6644Gg44GR44KS6YCa44KK44CB5pyA55+t6Led6Zui44Gn6YCy44G/44G+44GZ44CCJyxmaWc6YXRTb2xpZEZpZyhhdFN0YWlycyx7QTpbMCwwLDBdLEI6WzMsMSwyXX0pLHN1YnM6W2F0U3ViKCfmnIDnn63ntYzot6/jga/kvZXpgJrjgorjgafjgZnjgYvjgIInLG4sJ+mAmuOCiicpXSxzdGVwczpbJ+acgOefree1jOi3r+OBp+OBr+OAgeWPs+ODu+WlpeODu+S4iuOBuOOBoOOBkemAsuOCgOOAgkHjgasx44KS5pu444GN44CB5ZCE6aCC54K544G45p2l44KL5pa55rOV44Gv44CB44Gd44Gu55u05YmN44Gu6aCC54K544Gr5pu444GE44Gf5pWw44Gu5ZKM44Gr44GZ44KL44CCJyxudGJsKFsn6auY44GVJywn5omL5YmN77yI5bem4oaS5Y+z77yJJywn5aWl77yI5bem4oaS5Y+z77yJJ10sWzAsMSwyXS5tYXAoej0+W3osWzAsMSwyLDNdLm1hcCh4PT53YXlzLmdldChbeCwwLHpdLmpvaW4oJywnKSl8fCfigJQnKS5qb2luKCfjg7snKSxbMCwxLDIsM10ubWFwKHg9PndheXMuZ2V0KFt4LDEsel0uam9pbignLCcpKXx8J+KAlCcpLmpvaW4oJ+ODuycpXSkpLGBC44Gn44GvMTXvvIs377yLMjDvvJ08Yj4ke2596YCa44KKPC9iPuOAgmBdfTt9fTtcblRQTC5yZDY9e3NlYzonbWMnLHNyYzon6YGT6aCGIOeiuuiqjeWVj+mhjDInLG5hbWU6JzjlgIvjga7lsI/nq4vmlrnkvZPjga7mnIDnn63ntYzot6/jgajpgJrjgozjgarjgYTngrnjg7vovronLHNraWxsOlsn5YWo5L2T44GL44KJ5byV44GPJ10sZml4ZWQ6dHJ1ZSxib29rOntuOjJ9LGJ1aWxkKCl7Y29uc3QgYWxsPW5Dcig2LDIpKm5Dcig0LDIpLHBhc3M9ZmFjdCgzKSoqMixlZGdlPWZhY3QoMykqMjtyZXR1cm4ge2xlYWQ6J+Wwj+eri+aWueS9kzjlgIvjgpIyw5cyw5cy44Gr56mN44G/44G+44GX44Gf44CCQeOBr+aJi+WJjeODu+W3puODu+S4i+OAgUPjga/lpaXjg7vlj7Pjg7vkuIrjga7poILngrnjgIFC44Gv56uL5L2T44Gu5Lit5b+D44CBROOBr+WPs+WBtOmdouOBruS4reW/g+OBp+OBmeOAguWwj+eri+aWueS9k+OBrui+uuOBq+ayv+OBo+OBpuOAgUHjgYvjgolD44G45pyA55+t6Led6Zui44Gn6YCy44G/44G+44GZ44CC5YaF6YOo44Gu6L6644KC6YCa44KM44G+44GZ44CCJyxmaWc6YXRTb2xpZEZpZyhhdEN1YmUse0E6WzAsMCwwXSxCOlsxLDEsMV0sQzpbMiwyLDJdLEQ6WzIsMSwxXX0pLHN1YnM6W2F0U3ViKCdC44KS6YCa44KJ44Gq44GE57WM6Lev44Gv5L2V6YCa44KK44Gn44GZ44GL44CCJyxhbGwtcGFzcywn6YCa44KKJyksYXRTdWIoJ+i+ukJE44KS6YCa44KJ44Gq44GE57WM6Lev44Gv5L2V6YCa44KK44Gn44GZ44GL44CCJyxhbGwtZWRnZSwn6YCa44KKJyldLHN0ZXBzOlsn5pyA55+t44Gn44Gv5Y+z44O75aWl44O75LiK44KS5ZCEMuWbnumAsuOCgOOAguWPszLlm57jga7kvY3nva7jgpI244GL5omA44GL44KJ6YG444Gz44CB5aWlMuWbnuOCkuaui+OCijTjgYvmiYDjgYvjgonpgbjjgbYg4oaSIDE1w5c277ydOTDpgJrjgorjgIInLCdC44KS6YCa44KL44Go44CBQeKGkkLjgYw26YCa44KK44CBQuKGkkPjgoI26YCa44KKIOKGkiA5MOKIkjbDlzbvvJ01NOmAmuOCiuOAgicsJ+i+ukJE44KS6YCa44KL44Go44CBQeKGkkLjgYw26YCa44KK44CBROKGkkPjga/lpaXjgajkuIrjgpIx5Zue44Ga44Gk44GuMumAmuOCiiDihpIgOTDiiJI2w5cy77ydNzjpgJrjgorjgIInXX07fX07XG5UUEwuemYyPXtzZWM6J3prJyxzcmM6J+Wbs+W9ouOBqOWgtOWQiOOBruaVsCDlv4Xkv67kvovpoYwyJyxuYW1lOifmraPmlrnlvaLjga7poILngrnjgajkuK3ngrnjgafkvZzjgovkuInop5LlvaInLHNraWxsOlsn5b2i44GU44Go44Gr5pWw44GI44KLJywn5YWo5L2T44GL44KJ5byV44GPJ10sZml4ZWQ6dHJ1ZSxib29rOntzaWRlOjR9LGJ1aWxkKCl7bGV0IHM9YXRQb2x5KFtbMTUsMTVdLFsxMTUsMTVdLFsxMTUsMTE1XSxbMTUsMTE1XV0pO2NvbnN0IHB0cz17QTpbMTUsMTVdLEI6WzE1LDExNV0sQzpbMTE1LDExNV0sRDpbMTE1LDE1XSxFOlsxNSw2NV0sRjpbNjUsMTE1XSxHOlsxMTUsNjVdLEg6WzY1LDE1XX07Zm9yKGNvbnN0W2ssW3gseV1db2YgT2JqZWN0LmVudHJpZXMocHRzKSlzKz1gPGNpcmNsZSBjeD1cIiR7eH1cIiBjeT1cIiR7eX1cIiByPVwiMlwiLz5gK2F0VGV4dCh4Kyh4PT09MTU/LTEwOng9PT0xMTU/MTA6MCkseSsoeT09PTE1Py02OjE0KSxrKTtyZXR1cm4ge2xlYWQ6JzHovro0Y23jga7mraPmlrnlvaJBQkNE44Gn44CBReODu0bjg7tH44O7SOOBr+OBneOCjOOBnuOCjEFC44O7QkPjg7tDROODu0RB44Gu5Lit54K544Gn44GZ44CC44GT44GuOOeCueOBi+OCiTPngrnjgpLpgbjjgpPjgafjgIHkuInop5LlvaLjga7poILngrnjgavjgZfjgb7jgZnjgIInLGZpZzphdFN2ZygxMzgsMTM1LHMsMzUpLHN1YnM6W2F0U3ViKCfnm7Top5LkuoznrYnovrrkuInop5LlvaLjga/kvZXlgIvjgafjgY3jgb7jgZnjgYvjgIInLDMqNCwn5YCLJyksYXRTdWIoJ+S4ieinkuW9ouOBr+WFqOmDqOOBp+S9leWAi+OBp+OBjeOBvuOBmeOBi+OAgicsbkNyKDgsMyktNCwn5YCLJyldLHN0ZXBzOlsn55u06KeS5LqM562J6L665LiJ6KeS5b2i44Gv44CB6KeS44Gu5bCP44GV44GE5LiJ6KeS5b2i44CB5q2j5pa55b2i44Gu5Y2K5YiG44CBM+OBpOOBruS4reeCueOCkue1kOOBtuOCguOBruOBrjPnqK7poZ7jgILlkIQ05YCL44Ga44GkIOKGkiAzw5c077ydMTLlgIvjgIInLCc454K544GL44KJM+eCueOCkumBuOOBtue1hOOBrzjDlzfDlzbDtygzw5cyw5cxKe+8nTU26YCa44KK44CC5ZCM44GY6L6644Gu5LiK44GuM+eCueOBr+S4ieinkuW9ouOBq+OBquOCieOBmuOAgTTntYTjgYLjgosg4oaSIDU24oiSNO+8nTUy5YCL44CCJ119O319O1xuVFBMLnpmNT17c2VjOid6aycsc3JjOiflm7PlvaLjgajloLTlkIjjga7mlbAg56K66KqN5ZWP6aGMMicsbmFtZTon44Gn44GT44G844GT44Gu5q2j5pa55b2i44K/44Kk44Or44Gu6ZW35pa55b2iJyxza2lsbDpbJ+WgtOWQiOWIhuOBkScsJ+ihqCddLGZpeGVkOnRydWUsYm9vazp7d2lkdGg6NCxoZWlnaHQ6MyxjYXA6Mn0sYnVpbGQoKXtsZXQgYj0nJztmb3IobGV0IHk9MDt5PDQ7eSsrKWZvcihsZXQgeD0wO3g8NDt4KyspaWYoeT4wfHx4PT09MXx8eD09PTIpYis9YDxyZWN0IHg9XCIkezEwKzI1Knh9XCIgeT1cIiR7MTArMjUqeX1cIiB3aWR0aD1cIjI1XCIgaGVpZ2h0PVwiMjVcIiBmaWxsPVwid2hpdGVcIiBzdHJva2U9XCIjMzMzXCIvPmA7cmV0dXJuIHtsZWFkOiflkIzjgZjmraPmlrnlvaLjga7jgr/jgqTjg6vjgpLjgIHkuIvjga7plbfmlrnlvaLjgavmqKo05p6a44O757imM+aemuOAgeOBleOCieOBq+S4iuOBruS4reWkruOBqzLmnprkuKbjgbnjgb7jgZfjgZ/jgILjgr/jgqTjg6vjga7ovrrjgajlubPooYzjgarnt5rjgpLovrrjgavjgZnjgovplbfmlrnlvaLjgpLmlbDjgYjjgb7jgZnjgILmraPmlrnlvaLjgoLlkKvjgoHjgb7jgZnjgIInLGZpZzphdFN2ZygxMjAsMTIwLGIsMzMpLHN1YnM6W2F0U3ViKCflm7Pjga7kuK3jga7plbfmlrnlvaLjga/lhajpg6jjgafkvZXlgIvjgafjgZnjgYvjgIInLG5Dcig1LDIpKm5Dcig0LDIpK25DcigzLDIpKjQsJ+WAiycpXSxzdGVwczpbJ+S4i+OBrjTDlzPjga7pg6jliIbjgaDjgZHjgafjgafjgY3jgovplbfmlrnlvaLjga/jgIHnuKbjga7nt5o15pys44GL44KJMuacrOODu+aoquOBrue3mjTmnKzjgYvjgoky5pys44KS6YG444G2IOKGkiAxMMOXNu+8nTYw5YCL44CCJywn5LiA55Wq5LiK44GuMuaemuOCkuWQq+OCgOOCguOBruOBr+OAgeS4reWkruOBrue4pue3mjPmnKzjgYvjgoky5pys44KS6YG444Gz44CB5LiL44Gu6L6644KSNOautemajuOBi+OCiemBuOOBtiDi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QyxFQUFDLEVBQUUsRUFBQyxFQUFFLENBQUM7SUFBQ3BDLENBQUMsRUFBQ3FDLEVBQUUsQ0FBQ0QsQ0FBQyxFQUFDLENBQUMsRUFBQyxFQUFFO0VBQUMsQ0FBQyxDQUFDO0VBQUNFLEtBQUtBLENBQUM7SUFBQ3ZDLENBQUM7SUFBQ0M7RUFBQyxDQUFDLEVBQUM7SUFBQyxJQUFHbUUsR0FBRyxDQUFDcEUsQ0FBQyxFQUFDQyxDQUFDLENBQUMsS0FBRyxDQUFDLEVBQUMsT0FBTyxJQUFJO0lBQUMsSUFBSXVDLENBQUMsR0FBQzVCLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxFQUFDLEVBQUUsQ0FBQyxFQUFDLENBQUMsR0FBRyxFQUFDLEVBQUUsQ0FBQyxFQUFDLENBQUMsR0FBRyxFQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFBQyxLQUFJLElBQUl5RCxDQUFDLEdBQUMsQ0FBQyxFQUFDQSxDQUFDLEdBQUNyRSxDQUFDLEVBQUNxRSxDQUFDLEVBQUUsRUFBQzdCLENBQUMsSUFBRXBDLE1BQU0sQ0FBQyxFQUFFLEdBQUMsR0FBRyxHQUFDaUUsQ0FBQyxHQUFDckUsQ0FBQyxFQUFDLEVBQUUsRUFBQyxFQUFFLEdBQUMsR0FBRyxHQUFDcUUsQ0FBQyxHQUFDckUsQ0FBQyxFQUFDLEVBQUUsR0FBQyxFQUFFLEdBQUNxRSxDQUFDLEdBQUNyRSxDQUFDLEVBQUMsZUFBZSxDQUFDO0lBQUMsS0FBSSxJQUFJOEMsQ0FBQyxHQUFDLENBQUMsRUFBQ0EsQ0FBQyxHQUFDN0MsQ0FBQyxFQUFDNkMsQ0FBQyxFQUFFLEVBQUNOLENBQUMsSUFBRXBDLE1BQU0sQ0FBQyxFQUFFLEdBQUMsR0FBRyxHQUFDMEMsQ0FBQyxHQUFDN0MsQ0FBQyxFQUFDLEVBQUUsR0FBQyxFQUFFLEdBQUM2QyxDQUFDLEdBQUM3QyxDQUFDLEVBQUMsR0FBRyxFQUFDLEVBQUUsR0FBQyxFQUFFLEdBQUM2QyxDQUFDLEdBQUM3QyxDQUFDLEVBQUMsZUFBZSxDQUFDO0lBQUN1QyxDQUFDLElBQUU5QixNQUFNLENBQUMsR0FBRyxFQUFDLEdBQUcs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

/* ── 図形編1・平面図形（追加分） ── */
const HPI = 3.14, hd = a => a * Math.PI / 180;
const hp = (x, y) => [x, y];
const hv = (a, b) => [a[0] + b[0], a[1] + b[1]];
const hm = (a, k) => a.map(x => x * k);
const hr = (a, d) => [a[0] * Math.cos(hd(d)) - a[1] * Math.sin(hd(d)), a[0] * Math.sin(hd(d)) + a[1] * Math.cos(hd(d))];
const hpolar = (r, a, c = [0, 0]) => hv(c, hr([r, 0], a));
const hcross = (a, b) => a[0] * b[1] - a[1] * b[0];
function hmeet(a, b, c, d){
  const u = hv(b, hm(a, -1)), v = hv(d, hm(c, -1)), den = hcross(u, v);
  if(Math.abs(den) < 1e-8) throw new Error('直線が交わらない');
  return hv(a, hm(u, hcross(hv(c, hm(a, -1)), v) / den));
}
const hnum = n => Math.round(n * 1e8) / 1e8;
function htxt(n){
  const v=typeof n==='object'?val(n):n;
  // 割り切れる値は冊子と同じ小数表記。分数を小数へ丸める処理はしない。
  if(Math.abs(v*100-Math.round(v*100))<1e-7)return String(Math.round(v*100)/100);
  if(typeof n==='object')return qH(n);
  for(let d=1;d<=1000;d++)if(Math.abs(n*d-Math.round(n*d))<1e-7)return qH(Q(Math.round(n*d),d));
  throw new Error('答えが簡単な数でない');
}
const hsub = (q, v, u = 'cm²', exact) => ({ q, v: val(v), a: htxt(exact || v) + u });
function hfig(draw, w = 210, h = 180, printWidth = 48){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${printWidth}mm" height="${printWidth*h/w}mm" style="max-width:100%;overflow:visible"><g stroke="#111" stroke-width="1.2" stroke-linejoin="round" fill="none">${draw}</g></svg>`;
}
// 角度・寸法・等辺の印を、その回の座標に配置する。補助点には不要な点名を出さない。
let hcontext = null;
const hvisible = {
 p16a:['AB'],p16b:['APQ'],p16c:[' ',' '],p16d:['AB'],p16e:['AB'],p16f:['AB'],
 p15a:[' ',' ',' '],p15c:[' ',' '],p15d:[' ',' '],
 p14d:[' '],p13c:[' '],p13f:[' '],
 p22:['ABCD'],p25:['ABC'],p64:['AB'],p65:['ABCD'],p68:['AB'],
 p82:['ABCDEF'],p85:['ABCDEF'],p72:['ABC'],p73:['ABC'],p76:['ABC'],p81:['ABCDEFG'],p83:['ABCDEFG'],p84:['ABCD','ACD']
};
function hcanvas(points, action){
  const ps=Object.values(points),xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]);
  const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  if(!(xmax>xmin&&ymax>ymin))throw new Error('図の幅か高さがない');
  // 小さい角を含む図にも、文字用の外側の余白を確保する。
  const adaptive=!!hcontext&&/^p(?:9|1[0-6])[a-z]/.test(hcontext.code);
  const canvasWidth=adaptive?Math.min(380,Math.max(210,90+125*(xmax-xmin)/(ymax-ymin))):210;
  const wideMargin=!!hcontext&&!(hcontext.code.startsWith('p1')||['p63','p67','p75'].includes(hcontext.code));
  const z=Math.min((adaptive?canvasWidth-90:wideMargin?120:150)/(xmax-xmin),125/(ymax-ymin));
  const map=p=>[(adaptive||wideMargin?45:30)+(p[0]-xmin)*z,150-(p[1]-ymin)*z];
  const P=Object.fromEntries(Object.entries(points).map(([k,p])=>[k,map(p)]));
  const index=hcontext?hcontext.figures.length:0,code=hcontext?.code;
  const names=(hvisible[code]?.[index]||Object.keys(P).filter(k=>/^[A-T]$/.test(k)).join('')).split('');
  const audit={points:P,names,scale:z,edges:[],labels:[],angles:[],lengths:[],equalSides:[]};
  if(adaptive){audit.width=canvasWidth;audit.height=180;}
  const line=(a,b,more='')=>{audit.edges.push([a,b]);return `<path d="M${P[a]} L${P[b]}" ${more}/>`;};
  const poly=(ns,fill='#ddd')=>`<polygon points="${Array.from(ns).map(k=>P[k].join(',')).join(' ')}" fill="${fill}"/>`;
  const segmentDistance=(p,a,b)=>{const u=hv(b,hm(a,-1)),v=hv(p,hm(a,-1)),t=Math.max(0,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(u[0]**2+u[1]**2||1)));return Math.hypot(...hv(v,hm(u,-t)));};
  function textAt(p,t,offsets=[[0,0]],kind='条件',free=true){
    if(t==='')return '';
    if(free)offsets=offsets.concat([[0,-12],[0,12],[-14,0],[14,0],[0,-24],[0,24],[-26,0],[26,0],[-18,-16],[18,-16],[-18,16],[18,16]]);
    const w=Array.from(String(t)).reduce((s,c)=>s+(/[A-Za-z0-9.°′]/.test(c)?5.8:10),0)+3,h=12;
    let best;
    for(const [dx,dy]of offsets){
      const q=hv(p,[dx,dy]),box=[q[0]-w/2,q[1]-9,w,h];
      let cost=Math.hypot(dx,dy)*.15;
      if(box[0]<3||box[0]+w>canvasWidth-3||box[1]<3||box[1]+h>177)cost+=10000;
      for(const l of audit.labels){const b=l.box,ox=Math.min(box[0]+w,b[0]+b[2]+2)-Math.max(box[0],b[0]-2),oy=Math.min(box[1]+h,b[1]+b[3]+2)-Math.max(box[1],b[1]-2);if(ox>0&&oy>0)cost+=200+ox*oy;}
      for(const [a,b]of audit.edges){for(const x of [-w*.35,0,w*.35])if(segmentDistance([q[0]+x,q[1]-3],P[a],P[b])<5)cost+=18;}
      if(!best||cost<best.cost)best={q,box,cost};
    }
    audit.labels.push({text:String(t),box:best.box,kind});
    return hlabel(...best.q,t);
  }
  const text=(a,t,dx=0,dy=0,free=true)=>textAt(hv(P[a],[dx,dy]),t,[[0,0]],'条件',free);
  const mid=(a,b,t=.5)=>hv(hm(P[a],1-t),hm(P[b],t));
  function length(a,b,n,side=1,t=.5,unit='cm',printed=n){
    const u=hv(P[b],hm(P[a],-1)),l=Math.hypot(...u),normal=[-u[1]/l*side,u[0]/l*side];
    const label=`${hnum(printed)}${unit}`,width=label.length*5.8+3;
    const at=hcontext?.code==='p64'?[190,120]:hv(mid(a,b,t),hm(normal,9+Math.abs(normal[0])*width/2+Math.abs(normal[1])*6));
    audit.lengths.push({a,b,value:n});
    // 寸法線を辺の外側に置く。本文に書いた寸法も必ずこの線に対応させる。
    const q=hv(P[a],hm(normal,8)),r=hv(P[b],hm(normal,8));
    return `<path d="M${q} L${r}" stroke-width=".6"/>`+textAt(at,label,[[0,0],hm(normal,4),hm(normal,8),hm(u,10/l),hm(u,-10/l),hm(u,20/l),hm(u,-20/l)],'寸法',false);
  }
  function angle(a,v,b,t,kind='角度',radius=13){
    const u=hv(P[a],hm(P[v],-1)),w=hv(P[b],hm(P[v],-1));
    let d1=Math.atan2(u[1],u[0])*180/Math.PI,d2=Math.atan2(w[1],w[0])*180/Math.PI,delta=(d2-d1+540)%360-180;
    const measured=Math.abs(delta),m=d1+delta/2;
    audit.angles.push({a,v,b,value:measured,text:String(t),kind});
    if(kind==='等角'){const r=Math.min(36,.55*Math.min(Math.hypot(...u),Math.hypot(...w))),dot=Math.min(2.1,r*Math.sin(hd(measured)/2)*.7);const c=hpolar(r,m,P[v]),extent=dot+.5;audit.labels.push({text:t+'の印',box:[c[0]-extent,c[1]-extent,2*extent,2*extent],kind:'印'});return hcircle(c,dot,t==='●'?'#111':'white');}
    const arc=harc(P[v],radius,d1,d1+delta);
    const anchor=hpolar(radius+12,m,P[v]),label=textAt(anchor,t,[[0,0],hpolar(6,m),hpolar(12,m),hpolar(18,m),hpolar(24,m),hpolar(12,m+90),hpolar(12,m-90),hpolar(24,m+90),hpolar(24,m-90),hpolar(24,m+180)],'条件',false);
    const box=audit.labels[audit.labels.length-1].box,q=[box[0]+box[2]/2,box[1]+9];
    const leader=Math.hypot(...hv(q,hm(anchor,-1)))>7?`<path d="M${hpolar(radius+1,m,P[v])} L${q}" stroke="#777" stroke-width=".6"/>`:'';
    return arc+leader+label;
  }
  function equal(a,b,count=1){
    audit.equalSides.push({a,b,count});
    const u=hv(P[b],hm(P[a],-1)),l=Math.hypot(...u),normal=[-u[1]/l*3,u[0]/l*3];let out='';
    for(let i=0;i<count;i++){const p=mid(a,b,.5+(i-(count-1)/2)*4/l);out+=`<path d="M${hv(p,normal)} L${hv(p,hm(normal,-1))}"/>`;}
    return out;
  }
  const api={P,line,poly,text,z,map,length,angle,equal,textAt,mid};
  let body=action(api);
  if(hcontext){hcontext.figures.push(audit);body+=hannotations(code,hcontext.g,index,api);}
  const center=[(Math.min(...Object.values(P).map(p=>p[0]))+Math.max(...Object.values(P).map(p=>p[0])))/2,(Math.min(...Object.values(P).map(p=>p[1]))+Math.max(...Object.values(P).map(p=>p[1])))/2];
  for(const k of names){
    const p=P[k];if(!p)continue;
    const d=Math.atan2(p[1]-center[1],p[0]-center[0])*180/Math.PI;
    const offsets=[0,-35,35,-70,70,180,-110,110].flatMap(a=>[12,20,28].map(r=>hpolar(r,d+a)));
    const label=textAt(hv(p,[0,3]),k,offsets,'点名'),box=audit.labels[audit.labels.length-1].box,q=[box[0]+box[2]/2,box[1]+9];
    const distance=Math.hypot(...hv(q,hm(p,-1)));
    if(distance>17){const v=hm(hv(q,hm(p,-1)),1/distance);body+=`<path d="M${hv(p,hm(v,2))} L${hv(q,hm(v,-6))}" stroke="#777" stroke-width=".6"/>`;}
    body+=label;
  }
  // 折り返しの長方形（p82・p85）は点と寸法が混むので大きく描く（2026-12-12 ユーザーの指示）
  return hfig(body,canvasWidth,180,adaptive?Math.min(90,canvasWidth*42/180):['p82','p85'].includes(code)?72:48);
}
function hpolyFig(points,edges,fills=[],notes=[]){
  return hcanvas(points,({P,line,poly,text,angle})=>{
    let marks='';
    for(const name of hcontext?.code==='p68'||/^p15[a-z]$/.test(hcontext?.code||'')?[]:Object.keys(points)){
      const near=edges.map(e=>e[0]===name?e[1]:e[1]===name?e[0]:null).filter(Boolean);
      for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){
        const u=hv(P[near[i]],hm(P[name],-1)),v=hv(P[near[j]],hm(P[name],-1)),lu=Math.hypot(...u),lv=Math.hypot(...v);
        if(lu>18&&lv>18&&Math.abs(u[0]*v[0]+u[1]*v[1])<lu*lv*1e-7){
          const a=hv(P[name],hm(u,5/lu)),b=hv(a,hm(v,5/lv)),c=hv(P[name],hm(v,5/lv));
          marks+=`<path d="M${a} L${b} L${c}" stroke-width=".8"/>`;
        }
      }
    }
    return fills.map(a=>typeof a==='string'?poly(a):poly(a.names,a.fill)).join('')+edges.map(e=>line(e[0],e[1],e[2]||'')).join('')+marks+notes.map(a=>text(...a)).join('');
  });
}
// 原本にある角の弧、数、○●、等辺の印。配列の順は複数図の順。
function hannotations(code,g,i,{P,line,length:L,angle:A,equal:E,textAt:T,mid:M}){
  const cm=(a,b,k,side=1)=>L(a,b,g[k],side),ag=(a,v,b,n)=>A(a,v,b,typeof n==='number'?`${hnum(n)}°`:n);
  const eq=(pairs,n=1)=>pairs.map(x=>E(...x,n)).join('');
  const bis=(v,rays,mark)=>rays.slice(1).map((b,j)=>A(rays[j],v,b,mark,'等角',16)).join('');
  switch(code){
   case 'p16a':case 'p16d':return L('A','C',g.a,1,.5,'m')+L('B','E',g.b,-1,.5,'m')+(code==='p16a'?L('H','G',g.h,1,.5,'m'):'')+(code==='p16d'?L('F','D',g.S,1,.5,'m'):'');
   case 'p16b':{
    const audit=hcontext.figures[i];
    const dim=(a,b,n,at,rail,vertical)=>{audit.lengths.push({a,b,value:n});const x=P[a],y=P[b],q=vertical?[rail,x[1]]:[x[0],rail],r=vertical?[rail,y[1]]:[y[0],rail];return `<path d="M${x} L${q} L${r} L${y}" stroke-width=".6"/>`+T(at,`${hnum(n)}cm`,[[0,0]],'寸法',false);};
    return L('B','K',g.w,1,.5,'m',g.w/100)
     +dim('K','L',g.r,[P.K[0]-42,(P.K[1]+P.L[1])/2],P.K[0]-24,true)
     +dim('M','N',g.r,[P.M[0]+40,(P.M[1]+P.N[1])/2],P.M[0]+24,true)
     +dim('L','P',g.p,[(P.L[0]+P.P[0])/2,P.L[1]+29],P.L[1]+17,false)
     +dim('P','M',g.t-g.p,[(P.P[0]+P.M[0])/2,P.M[1]-25],P.M[1]-17,false)
     +dim('N','Q',g.q,[(P.N[0]+P.Q[0])/2,P.N[1]-25],P.N[1]-17,false);
   }
   case 'p16c':return L('A','C',g.H,1,.5,'m')+L('H','G',i===0?g.a:g.b,-1,.5,'m');
   case 'p16e':case 'p16f':{const sy=hcontext.shadowVerticalScale;return L('A','C',g.H*sy,1,.5,'m',g.H)+L('B','E',g.H*sy,-1,.5,'m',g.H)+L('A','B',g.L,1,.5,'m')+T(P.C,'㋐',[[0,-12]])+T(P.E,'㋑',[[0,-12]])+T(P.K,code==='p16f'?'井上君':'花子さん',[[0,-15],[-18,-15],[18,-15]])+T(P.N,code==='p16f'?'田中さん':'太郎君',[[0,-15],[-18,-15],[18,-15]]);}
   case 'p15a':if(i===0)return L('B','P',g.a,1)+L('P','C',g.s-g.a,1);if(i===1)return L('C','P',g.b,1)+L('P','D',g.s-g.b,1)+L('F','Q',g.b,-1)+L('Q','E',g.s-g.b,-1);return L('C','P',g.c,1)+L('P','D',g.s-g.c,1)+L('D','Q',g.d,1)+L('Q','E',g.s-g.d,1);
   case 'p15b':return L('B','A',g.ba,-1)+L('A','F',g.af,-1)+L('F','E',g.fe,-1)+L('E','D',g.ed,-1);
   case 'p15c':return (i===0?['BP','PQ','QC']:['CP','PD']).map(e=>hcircle(M(...e),1.8,'#111')).join('')+['FR','RE'].map(e=>hcircle(M(...e),1.8,'white')).join('');
   case 'p15d':return (i===0?['AG','BH','CI','DJ','EK','FL']:['AP','CQ','ER']).map(e=>L(...e,g.s/2,1)).join('');
   case 'p15e':return L('A','P',g.a,1)+L('C','Q',g.c,1)+L('E','R',g.d,1);
   case 'p15f':return L('A','B',g.ba,1)+L('C','D',g.dc,1)+L('E','F',g.fe,1)+L('F','A',g.af,1)+A('E','F','A','120°')+'ABCDE'.split('').map((v,j)=>{const ns='ABCDEF',a=P[ns[(j+5)%6]],b=P[v],c=P[ns[(j+1)%6]],d1=Math.atan2(a[1]-b[1],a[0]-b[0])*180/Math.PI,d2=Math.atan2(c[1]-b[1],c[0]-b[0])*180/Math.PI,delta=(d2-d1+540)%360-180;return harc(b,8,d1,d1+delta)+harc(b,11,d1,d1+delta);}).join('');
   case 'p14a':case 'p14c':return L('A','D',g.u,-1)+L('B','C',g.v,1);
   case 'p14d':return ['AD','BC','AB','DC'].flatMap(e=>[1/3,2/3].map(t=>hcircle(M(...e,t),1.8,'#111'))).join('');
   case 'p13c':case 'p13f':{const parts=code==='p13c'?4:3;return ['AD','BC'].flatMap(e=>Array.from({length:parts-1},(_,j)=>hcircle(M(...e,(j+1)/parts),1.8,'#111'))).join('')+['AB','DC'].flatMap(e=>[1/3,2/3].map(t=>hcircle(M(...e,t),1.8,'#111'))).join('')+(code==='p13c'?L('A','D',g.w,-1)+L('A','B',g.h,1):L('A','D',g.s,-1));}
   case 'p12a':return (g.a===g.b?eq(['AD','DC']):'')+(g.c===g.d?eq(['BF','FD'],2):'');
   case 'p12b':return L('A','F',g.l,-1)+(g.a===g.b&&g.b===g.c?eq(['AD','DE','EB']):'')+hcircle(M('B','F'),2,'#111')+hcircle(M('F','C'),2,'#111');
   case 'p12e':return (g.a===g.b&&g.b===g.c?eq(['AF','FE','EC']):'')+[1/6,1/2,5/6].map(t=>hcircle(M('B','C',t),2,'#111')).join('');
   case 'p10e':return T(M('B','D'),'x',[[-12,-6]],'条件',false)+T(M('D','E'),'y',[[-12,-6]],'条件',false)+T(M('E','A'),'z',[[-12,-6]],'条件',false);
   case 'p10f':return L('G','H',g.l,1);
   case 'p10g':return L('A','D',g.u,-1)+L('B','C',g.v,1);
   case 'p9b':return L('A','B',g.s,1);
   case 'p9e':return L('A','B',g.s,1);
   case 'p9c':case 'p9f':return cm('A','B','a',1)+cm('D','E','d',-1)+(code==='p9c'?cm('B','C','b',1):cm('F','E','e',1));
   case 'p11':return ag('A','B','E',g.b-30)+ag('E','B','C',30)+ag('C','A','D',g.b/2)+ag('D','A','E',60-g.b/2)+ag('A','C','E','ア')+ag('A','D','E','イ')+eq(['AB','AC']);
   case 'p12':return bis('B',['A','D','C'],'○')+bis('C',['A','F','E','B'],'●')+ag('B','E','C',180-2*g.o-g.d)+ag('B','I','C',180-g.o-2*g.d)+ag('B','A','C','x');
   case 'p14':return ag('D','A','C',g.a)+ag('B','C','A',30)+ag('D','F','C',g.a+60)+ag('B','G','E',75+g.a/2)+ag('D','E','C','ア')+ag('B','A','E','イ')+eq(['AD','CD']);
   case 'p15':return bis('B',['A','D','C'],'●')+bis('C',['A','E','F','B'],'○')+ag('B','A','C',g.a)+ag('B','F','C',g.f)+ag('B','E','C','x');
   case 'p16':return bis('F',['A','P','B'],'●')+bis('E',['C','P','B'],'○')+ag('A','D','C',g.d)+ag('E','B','C',g.b)+ag('E','P','F','x');
   case 'p22':return cm('A','D','s',-1)+['DAH','ABE','BCF','CDG'].map(x=>ag(...x,15)).join('');
   case 'p23':return hrightMark(P.H,P.I,P.F)+cm('H','I','u',-1)+cm('I','F','v',-1)+eq(['AH','CG']);
   case 'p24':return cm('C','D','s',1);
   case 'p25':return cm('A','B','s',-1)+eq(['AB','BC','CA']);
   case 'p27':return cm('R','T','u',1)+cm('T','P','v',1)+cm('T','S','w',1)+ag('A','P','Q',45)+ag('B','S','R',45);
   case 'p61':return hrightMark(P.F,P.j,P.H)+hrightMark(P.E,P.k,P.C)+cm('B','A','h',-1)+cm('A','D','w',-1)+L('G','k',g.u,1)+L('j','H',g.v,1);
   case 'p62':return eq(['AB','AD'],2)+T(M('C','D'),'ア',[[15,0]])+T(M('B','C'),'イ',[[0,15]]);
   case 'p63':return ag('B','A','C',g.a)+ag('C','D','E',g.d)+ag('A','B','C','x')+eq(['AB','DE'])+eq(['AC','CD'],2);
   case 'p64':return cm('A','B','l',-1);
   case 'p65':return cm('X','W','s',-1)+T(M('X','A'),'ア',[[-14,0]])+T(M('C','V'),'イ',[[14,0]])+T(M('U','B'),'ウ',[[0,15]])+T(M('D','W'),'エ',[[0,-12]]);
   case 'p66':return cm('B','D','l',-1)+ag('A','D','B',15)+ag('B','D','C',15)+eq(['AB','BC']);
   case 'p67':return ag('B','A','C',g.a)+ag('C','D','E',g.d)+ag('D','E','C','x')+eq(['AB','DE'])+eq(['AC','DC'],2);
   case 'p71':return hrightMark(P.A,P.H,P.C)+(i===0?cm('A','H','h',1)+cm('A','C','c',-1)+cm('H','C','t',1):cm('B','A','a',-1)+cm('A','C','b',-1));
   case 'p72':return cm('B','A','a',-1)+cm('B','C','b',1)+cm('A','C','c',-1);
   case 'p73':return cm('B','A','h',-1)+cm('B','C','b',1)+ag('A','E','D',45);
   case 'p74':return cm('A','P','a',1)+cm('A','Q','b',-1)+eq(['PQ','QR'])+eq(['PR','RC'],2);
   case 'p75':return hrightMark(P.A,P.D,P.C)+hrightMark(P.D,P.E,P.B)+hrightMark(P.E,P.F,P.D);
   case 'p76':return cm('B','A','a',-1)+cm('A','C','b',-1)+cm('B','C','c',1);
   case 'p77':return cm('B','D','u',-1)+cm('D','A','v',-1)+cm('B','E','t',1);
   case 'p78':return cm('B','E','e',-1)+cm('B','F','f',1)+eq(['AB','BC'])+eq(['DE','EF'],2);
   case 'p81':return cm('B','A','b',1)+cm('B','E','e',-1)+L('U','V',g.s,-1);
   case 'p82':return cm('A','D','w',-1)+cm('F','E','e',1);
   case 'p83':return cm('C','F','f',-1)+L('U','V',g.s,1)+eq(['AC','CD']);
   case 'p84':return i===0?cm('A','B','a',1)+cm('B','C','b',1)+cm('C','A','c',1):hrightMark(P.A,P.e,P.D);
   case 'p85':return cm('B','C','w',1)+cm('F','E','e',1);
   default:return '';
  }
}
function harc(c,r,a,b,close=false,fill='none'){
  const p=hpolar(r,a,c), q=hpolar(r,b,c);
  return `<path d="M${close?c+' L':''}${p} A${r},${r} 0 ${Math.abs(b-a)>180?1:0} ${b>a?1:0} ${q}${close?' Z':''}" fill="${fill}"/>`;
}
function hcircle(c,r,fill='none',more=''){return `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${fill}" ${more}/>`;}
function hshapePath(ps, fill='#ddd'){return `<polygon points="${ps.map(p=>p.join(',')).join(' ')}" fill="${fill}"/>`;}
const hdot=p=>hcircle(p,1.9,'#111');
const hlabel=(x,y,t)=>{const a=`x="${x}" y="${y}" font-family="sans-serif" font-size="11" text-anchor="middle"`;return `<text ${a} fill="none" stroke="white" stroke-width="3" stroke-linejoin="round" aria-hidden="true">${t}</text><text ${a} fill="#111" stroke="none">${t}</text>`;};
// 座標を保って独立に選べる寸法は別々に選ぶ。候補数より数のきれいさを優先する。
function hrational(n){for(let d=1;d<=100000;d++)if(Math.abs(n*d-Math.round(n*d))<1e-7)return Q(Math.round(n*d),d);throw Error('有理数にできない');}
const hratio=arr=>ratio(arr.map(hrational));
function hreflect(p,a,b){const u=hv(b,hm(a,-1)),v=hv(p,hm(a,-1)),t=(u[0]*v[0]+u[1]*v[1])/(u[0]**2+u[1]**2);return hv(hm(hv(a,hm(u,t)),2),hm(p,-1));}
const htriples=[];
for(let a=2;a<=29;a++)for(let b=a;b<=29;b++){const c=Math.hypot(a,b);if(Number.isInteger(c)&&c<=30)htriples.push([a,b,c]);}
function hpick(code,book,r){
  const n=(a=2,b=25)=>ri(r,a,b),half=(a=4,b=50)=>ri(r,a,b)/2;
  const triple=()=>{const t=pick(r,htriples).slice();if(r()<.5)[t[0],t[1]]=[t[1],t[0]];return{a:t[0],b:t[1],c:t[2]};};
  switch(code){
   case 'p16a':return{a:n(8,16),b:n(7,15),h:3,l:1.5*n(2,6)};
   case 'p16b':return{w:20*n(4,8),r:10*n(2,4),t:20*n(2,4),p:20,q:20,b:30,s:40};
   case 'p16c':return{H:3,a:1.5,b:1,v:pick(r,[.5,1]),t:n(4,10),q:n(2,5),delay:5*n(1,6)};
   case 'p16d':{const L=3*n(8,20),x=3*n(1,L/3-1);return{a:6,b:9,h:1.5,L,S:hnum(x/3+(L-x)/5)};}
   case 'p16e':case 'p16f':{const x=pick(r,h16Variants[code]);return{...x.g,t:n(2,Math.min(6,x.meet-1))};}
   case 'p15a':{const s=n(4,8);return{s,a:n(1,s-1),b:n(1,s-1),c:n(1,s-1),d:n(1,s-1)};}
   case 'p15b':return{ba:n(4,10),af:n(4,10),fe:n(4,10),ed:n(3,8)};
   case 'p15c':return{area:18*n(3,15)};
   case 'p15d':return{s:2*n(3,8)};
   case 'p15e':{const s=n(4,8);return{s,a:n(1,s-1),c:n(1,s-1),d:n(1,s-1)};}
   case 'p15f':return{ba:n(4,10),af:n(4,10),fe:n(6,13),dc:n(4,12)};
   case 'p14a':{const u=n(4,14),v=u+5*n(1,3);return{u,v,a:2,b:1,k:hnum(u+(v-u)*pick(r,[.2,.25,.4,.5,.6,.75,.8]))};}
   case 'p14b':return{a:1,b:1,p:n(2,5),q:1,area:22*n(2,8)};
   case 'p14c':{const u=n(6,15);return{u,v:u+5*n(1,3),a:3,b:2};}
   case 'p14e':return{p:n(1,5),q:n(1,3)};
   case 'p13a':return{a:n(1,3),b:n(1,4)};
   case 'p13b':return{a:n(1,4),b:n(3,6)};
   case 'p13c':return{w:13*n(1,2),h:n(5,15)};
   case 'p13d':return{a:n(1,4),b:n(1,4),p:n(1,4),q:n(1,4),area:6*n(3,30)};
   case 'p13e':{const m=n(1,4);return{m,n:4*m+8*n(2,8)};}
   case 'p13f':return{s:n(5,20)};
   case 'p13g':return{a:n(1,5),b:n(2,8),p:n(1,5),q:n(1,5)};
   case 'p12a':return{a:1,b:1,c:n(1,3),d:n(1,3)};
   case 'p12b':return{a:n(1,3),b:n(1,3),c:n(1,3),u:1,v:1,l:5*n(3,8)};
   case 'p12c':return{a:n(1,4),b:n(2,5),u:2,v:1,area:9*n(5,20)};
   case 'p12d':return{a:n(2,5),b:n(1,3),area:30*n(3,10)};
   case 'p12e':return{a:n(1,3),b:n(1,3),c:n(1,3),u:1,v:2};
   case 'p11a':return{a:3,b:1,c:5,d:3,e:2,f:1,area:n(10,40),small:n(3,12)};
   case 'p11b':return{a:n(1,3),b:n(1,3),c:n(1,3),area:6*n(4,20)};
   case 'p11c':return{a:5,b:3,u:5*n(3,15),v:n(8,40)};
   case 'p11d':return {...pick(r,h11dVariants)};
   case 'p11e':return{a:n(2,4),b:n(2,4),c:n(2,4)};
   case 'p11f':return{a:6,b:5,u:6*n(3,10),v:2*n(2,12)};
   case 'p10a':return{a:n(1,5),b:n(2,6),c:n(1,5),d:n(1,4),e:n(1,4),f:n(1,4),area:5*n(3,16)};
   case 'p10d':return{a:n(1,5),b:n(2,7),c:n(1,5),d:n(1,4),e:n(1,4),f:n(1,4),area:5*n(3,16)};
   case 'p10b':return{a:n(1,4),b:n(1,4),c:n(1,4),d:n(1,4),e:n(1,4)};
   case 'p10c':return{a:n(2,5),b:2*n(1,4),c:n(4,10)};
   case 'p10e':return{a:n(1,4),b:n(1,4),c:n(1,4),d:n(1,4)};
   case 'p10f':return{l:n(3,20)};
   case 'p10g':return{u:4*n(3,7),v:4*n(5,10),p:2*n(2,6),a:5,b:3};
   case 'p9a':case 'p9d':return{a:n(1,7),b:n(1,7),c:n(1,7),d:n(1,7)};
   case 'p9b':case 'p9e':return{s:n(3,24)};
   case 'p9c':{const d=n(4,18);return{a:n(4,16),b:n(5,20),d,f:n(2,10),e:d};}
   case 'p9f':{const a=n(4,16);return{a,b:a,d:n(4,18),f:n(2,10),e:n(5,20)};}
   case 'p23':return{u:n(3,16),v:n(3,16)};
   case 'p27':return{u:n(2,9),v:n(5,17),w:n(5,17)};
   case 'p37':return{r:n(2,12),k:n(2,20)};
   case 'p46':return{r:n(4,18),b:n(2,15)};
   case 'p53':case 'p57':case 'p72':case 'p84':return triple();
   case 'p61':return{w:n(10,25),h:n(10,25),u:n(2,6),v:n(2,6)};
   case 'p65':return{s:n(7,20),u:n(3,15),v:n(3,15)};
   case 'p71':{
    const [t,h,c]=pick(r,htriples),k=pick(r,[.5,1]);
    return{h:h*k,c:c*k,t:t*k,a:n(6,25),b:n(4,20)};
   }
   case 'p73':return{h:n(4,20),b:n(5,24)};
   case 'p74':return{a:n(3,10),b:n(2,8)};
   // 2〜30cm・0.1刻みの直角三角形を全列挙すると、分母49以下で残る数値替えはこの1組。
   case 'p76':return{a:14.8,b:11.1,c:18.5};
   case 'p77':{const u=n(3,12);return{u,v:u,t:n(2,u-1)};}
   case 'p78':return{e:n(2,8),f:n(4,16)};
   case 'p81':{
    const t=triple(),k=pick(r,[.5,1]),s=(t.b+t.c)*k;
    return{s,b:t.a*k,e:t.b*k};
   }
   case 'p82':case 'p85':return{w:n(8,28),e:n(3,24)};
   case 'p83':{const k=pick(r,[1,2,3,4]);return{s:6*k,f:3.75*k};}
   case 'p56':return{area:5*n(4,80)};
   case 'p31':case 'p34':{return{s:r()<.8?n(2,30):half(4,60)};}
   default:{const key=Object.keys(book)[0];return key?{[key]:n(2,30)}:{};}
  }
}
const hfractionSubs={p9c:[7],p9e:[0,0,7],p10a:[20,0],p10d:[4,3],p11e:[0,30],p12a:[0,12],p13a:[0,0,60],p14a:[0,45,0],p14d:[72],p15a:[24,32,48],p15d:[4,8],p15e:[96]};
const hfractionLimit={p68:17,p72:37,p76:49,p85:13,p9c:7,p9e:7,p10a:20,p10d:4,p11e:30,p12a:12,p13a:60,p14a:45,p14d:72,p15a:48,p15d:8,p15e:96};
function hquality(ctx,b){
  // 原本は呼び出し元で別扱い。数値替えは整数の長さを基本にする。
  const code=ctx.code,limit=hfractionLimit[code]||0;
  if(hnewCode(code))return hnewQuality(ctx,b);
  for(const [k,v]of Object.entries(ctx.g)){
    if(code.startsWith('p1')||code==='p63'||code==='p67'||['p9a','p9d'].includes(code))continue;
    if(k==='area'){if(v>1000)return false;}
    else{
      if(v<2||v>30)return false;
      // p76だけは原本の辺にある小数第1位を許す。それ以外は整数か0.5刻み。
      if(Math.abs(v*(code==='p76'?10:2)-Math.round(v*(code==='p76'?10:2)))>1e-7)return false;
    }
  }
  if(code==='p11'&&new Set([ctx.g.b-30,30,ctx.g.b/2,60-ctx.g.b/2]).size<4)return false;
  for(const [i,sub] of b.subs.entries()){
    const subLimit=hfractionSubs[code]?.[i]??limit;
    if(Array.isArray(sub.v)){if(sub.v.some(x=>!Number.isInteger(x)||x<1||x>99))return false;}
    else{
      if(!Number.isFinite(sub.v)||sub.v<=0||sub.a.endsWith('cm²')&&sub.v>1000)return false;
      const q=hrational(sub.v);
      if(!decOk(q)&&(!subLimit||q.d>subLimit))return false;
    }
  }
  // 解説の長い小数も選別。分数を許す種類でも原本程度の分母に限る。
  const explanation=b.steps.join(' ');
  const decimalLength=['p31','p33','p34','p35','p37','p51','p71','p76','p82'].includes(code)||code.startsWith('p9')||limit;
  if(!decimalLength)for(const m of (explanation+' '+b.subs.map(s=>s.a).join(' ')).matchAll(/(\d+(?:\.\d+)?)cm(?!²)/g))if(Math.abs(+m[1]*2-Math.round(+m[1]*2))>1e-7)return false;
  for(const m of explanation.matchAll(/class="de">(\d+)</g))if(!limit||+m[1]>limit)return false;
  for(const m of explanation.replace(/<[^>]*>/g,' ').matchAll(/\d+\.(\d+)/g))if(m[1].length>2)return false;
  for(const m of explanation.matchAll(/(\d+)[：:](\d+)/g))if(+m[1]>99||+m[2]>99)return false;
  for(const fig of ctx.figures){
    const ps=fig.names.map(k=>fig.points[k]).filter(Boolean),w=Math.max(...Object.values(fig.points).map(p=>p[0]))-Math.min(...Object.values(fig.points).map(p=>p[0]));
    // 横に並ぶ正方形の内側の交点は、原本の間隔を保ち、点名を離して引き出し線で示す。
    for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(Math.hypot(...hv(ps[i],hm(ps[j],-1)))<(code==='p9e'?.03:code==='p9b'?.05:.06)*w-1e-7)return false;
    for(const a of fig.angles){if(a.value<12-1e-7)return false;if(a.text.endsWith('°')&&Math.abs(parseFloat(a.text)-a.value)>1e-6)return false;}
    // 端点で交わる実線の角も検査（直線の180°は除く）。
    for(const k of ctx.code==='p68'?[]:fig.names){
      const rays=fig.edges.flatMap(([a,b])=>a===k?[b]:b===k?[a]:[]);
      for(let i=0;i<rays.length;i++)for(let j=i+1;j<rays.length;j++){
        const u=hv(fig.points[rays[i]],hm(fig.points[k],-1)),v=hv(fig.points[rays[j]],hm(fig.points[k],-1));
        const a=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/Math.hypot(...u)/Math.hypot(...v))))*180/Math.PI;
        if(a>1e-5&&a<12-1e-7)return false;
      }
    }
    for(let i=0;i<fig.labels.length;i++){
      const a=fig.labels[i].box;if(a[0]<1||a[1]<1||a[0]+a[2]>(fig.width||210)-1||a[1]+a[3]>179)return false;
      for(const l of fig.labels.slice(i+1)){const b=l.box;if(Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>0&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>0)return false;}
    }
  }
  return true;
}

function hnewQuality(ctx,b){
 const limits=hfractionSubs[ctx.code]||[];
 for(const [i,s]of b.subs.entries()){
   if(Array.isArray(s.v)){if(s.v.some(n=>!Number.isInteger(n)||n<=0||n>99))return false;}
   else{const q=hrational(s.v);if(s.frac&&(!limits[i]||q.d>limits[i]))return false;if(q.n<=0||!Number.isFinite(s.v)||(!decOk(q)&&(!limits[i]||q.d>limits[i])))return false;}
 }
 for(const t of b.steps){
   if(/NaN|undefined|Infinity/.test(t))return false;
   for(const m of t.replace(/<[^>]*>/g,' ').matchAll(/\d+\.(\d+)/g))if(m[1].length>2)return false;
   for(const m of t.matchAll(/\d+(?:：\d+)+/g))if(m[0].split('：').some(n=>+n>99))return false;
 }
 for(const f of ctx.figures){
   for(let i=0;i<f.labels.length;i++){
     const a=f.labels[i].box;if(a[0]<1||a[1]<1||a[0]+a[2]>(f.width||210)-1||a[1]+a[3]>179)return false;
     for(const l of f.labels.slice(i+1)){const b=l.box;if(Math.min(a[0]+a[2],b[0]+b[2])>Math.max(a[0],b[0])&&Math.min(a[1]+a[3],b[1]+b[3])>Math.max(a[1],b[1]))return false;}
   }
 }
 return true;
}

function hradius(c,r,n,d=-90,side=1){
 const end=hpolar(r,d,c),m=hpolar(r*.52,d,c),off=hpolar(10,d-90*side);
 return `<path d="M${c} L${end}" stroke-width=".8"/>`+hdot(c)+hlabel(...hv(m,off),`${hnum(n)}cm`);
}
function hsideTicks(a,b){const u=hv(b,hm(a,-1)),l=Math.hypot(...u),m=hm(hv(a,b),.5),n=[-u[1]*3/l,u[0]*3/l];return `<path d="M${hv(m,n)} L${hv(m,hm(n,-1))}"/>`;}
function hsideNote(a,b,n,offset=12){
 const u=hv(b,hm(a,-1)),l=Math.hypot(...u),m=hm(hv(a,b),.5),normal=[-u[1]/l*offset,u[0]/l*offset];
 return hlabel(...hv(m,normal),`${hnum(n)}cm`);
}
function hrightMark(a,v,b){
 const u=hv(a,hm(v,-1)),w=hv(b,hm(v,-1)),p=hv(v,hm(u,5/Math.hypot(...u))),q=hv(v,hm(w,5/Math.hypot(...w)));
 return `<path d="M${p} L${hv(p,hm(w,5/Math.hypot(...w)))} L${q}" stroke-width=".8"/>`;
}
const hbookAns={};
function hreg(code,sec,src,name,book,build,skill=['面積の分割']){
  TPL[code]={sec,src:`平面図形${sec.slice(1)} ${src}`,name,skill,book,
    pick:r=>hpick(code,book,r),
    build(g){
      if(Object.values(g).some(x=>!Number.isFinite(x)||x<=0))return null;
      const original=JSON.stringify(g)===JSON.stringify(book),ctx={code,g,figures:[],arcs:[]};
      hcontext=ctx;
      try{
        const b=build(g);if(!b)return null;
        if(!original&&!hquality(ctx,b))return null;
        // 9〜16節は、数がちがっても答えが原本と同じになる数を出さない（答えを覚えて解けないように）
        if(!original&&/^p(?:9|1[0-6])[a-z]$/.test(code)){
          if(!hbookAns[code]){const keep=hcontext;hcontext={code,g:book,figures:[],arcs:[]};try{hbookAns[code]=JSON.stringify(build(book).subs.map(s=>s.v));}finally{hcontext=keep;}}
          if(JSON.stringify(b.subs.map(s=>s.v))===hbookAns[code])return null;
        }
        b.figureAudit=ctx.figures;b.arcAudit=ctx.arcs;
        if(!b.lead.startsWith('右の図'))b.lead='右の図で、'+b.lead;
        return b;
      }finally{hcontext=null;}
    }};
}
const HORDER=[];
function hadd(code,sec,src,name,book,build,skill){hreg(code,sec,src,name,book,build,skill);HORDER.push(code);}
// 第1節：角度。二等辺三角形と外角の関係を保つ整数の角度だけを採る。
hadd('p11','p1','必修例題1','二等辺から正三角形を見つける',{b:80},({b})=>{
 if(b<42||b>84||b%2)return null;
 const B=[0,0],C=[1,0],A=[.5,.5*Math.tan(hd(b))],D=hmeet(A,hv(A,hpolar(1,-b+b/2)),B,C),E=hmeet(A,hv(A,hpolar(1,60-b)),B,hpolar(1,30));
 if(!(D[0]>C[0]&&E[1]>0))return null;
 const F=hmeet(A,C,B,E),G=hmeet(A,D,B,E),H=hmeet(A,D,C,E);
 return {lead:`B、C、Dは一直線上で、AB＝ACです。図の角は、∠ABE＝${b-30}°、∠EBC＝30°、∠CAD＝${b/2}°、∠DAE＝${60-b/2}°です。`,fig:hpolyFig({A,B,C,D,E,F,G,H},['AB','AD','AE','AC','BD','BE','CE','DE']),subs:[hsub('∠ACE（ア）は何度ですか。',60,'°'),hsub('∠ADE（イ）は何度ですか。',30,'°')],steps:[`三角形ABCは二等辺。∠BAC＝180−${b}×2＝${180-2*b}°。`,`∠BAE＝${180-2*b}＋${b/2}＋${60-b/2}＝${240-2*b}°。三角形ABEの残りの角は${b-30}°なので、AB＝AE。`,`AC＝AE、∠CAE＝60°より、三角形ACEは正三角形。ア＝60°。`,`三角形ACDの底角はともに${b/2}°なのでAC＝CD。CE＝CDより三角形CDEも二等辺。イ＝(180−${120-b})÷2−${b/2}＝30°。`]};
},['二等辺三角形','正三角形']);
TPL.p11.pick=r=>({b:2*ri(r,21,38)});
hadd('p12','p1','必修例題2','二等分と三等分の角',{o:29,d:24},({o,d})=>{
 const B=[0,0],C=[1,0],A=hmeet(B,hpolar(1,2*o),C,hv(C,hpolar(1,180-3*d)));
 if(o<12||d<12||2*o+3*d>156)return null;
 const E=hmeet(B,A,C,hv(C,hpolar(1,180-d))),F=hmeet(B,A,C,hv(C,hpolar(1,180-2*d))),D=hmeet(B,hpolar(1,o),A,C),I=hmeet(B,D,C,F);
 return {lead:`図の白丸の角は互いに等しく、黒丸の角も互いに等しくなっています。∠BEC＝${180-2*o-d}°、∠BIC＝${180-o-2*d}°です。`,fig:hpolyFig({A,B,C,D,E,F,I},['AB','AC','BC','BD','CE','CF']),subs:[hsub('頂点Aの角は何度ですか。',180-2*o-3*d,'°')],steps:[`白丸2個＋黒丸1個＝${2*o+d}°、白丸1個＋黒丸2個＝${o+2*d}°。`,`2つを合わせると、白丸3個＋黒丸3個＝${3*(o+d)}°。白丸＋黒丸＝${o+d}°。`,`黒丸＝${o+2*d}−${o+d}＝${d}°、白丸＝${o+d}−${d}＝${o}°。`,`∠A＝180−${o}×2−${d}×3＝${180-2*o-3*d}°。`]};
},['三角形の内角']);
TPL.p12.pick=r=>({o:ri(r,16,42),d:ri(r,12,36)});
// 黒い印の入り組んだ模様は原本の図だけを切り出す。
function hcut(code){return typeof STD_FIGS==='undefined'?'':`<img alt="黒い印の角を示した原本の図" src="${STD_FIGS[code]}" width="180" height="${code==='p13'?157:172}" style="max-width:100%;height:auto">`;}
hadd('p13','p1','必修例題3','交差した模様の角の和',{},()=>({lead:'図に黒く示した角を、すべて足すと何度になりますか。',fig:hcut('p13'),subs:[hsub('黒い角の合計を求めましょう。',1620,'°')],steps:['BC、DE、FGに当たる3本の補助線を引いて八角形を作る。','交差した部分は三角形の外角を使って移すと、八角形・三角形・四角形の内角の和になる。','180×(8−2)＋180＋180×(4−2)＝1620°。']}),['三角形の外角','多角形の内角']);TPL.p13.fixed=true;
hadd('p14','p1','確認問題1','外角と二等辺をつなぐ',{a:46},({a})=>{
 if(a<24||a>54||a%2)return null;
 const E=[0,0],B=[-1,0],D=hpolar(1,a+30),A=hpolar(1,a+90),C=[2*Math.cos(hd(a+30)),0],F=hmeet(A,C,D,E),G=hmeet(A,E,B,D);
 if(!(C[0]>0&&F[1]>0))return null;
 return {lead:`AD＝CDの四角形です。EはBC上、FはACとDEの交点、GはAEとBDの交点です。∠DAC＝${a}°、∠BCA＝30°、∠DFC＝${a+60}°、∠BGE＝${75+a/2}°です。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CD','DA','AC','DE','AE','BD']),subs:[hsub('∠DEC（ア）を求めましょう。',a+30,'°'),hsub('∠BAE（イ）を求めましょう。',(90+a)/2,'°')],steps:[`三角形ECFの外角から、ア＝${a+60}−30＝${a+30}°。`,`AD＝CDより∠ACD＝${a}°。∠DCE＝${a}＋30＝${a+30}°だからDC＝DE。`,`AD＝DE、∠ADF＝${a+60}−${a}＝60°より、三角形AEDは正三角形。`,`∠GAH＝60−${a}＝${60-a}°（HはACとBDの交点）。∠AHG＝180−(${60-a}＋${75+a/2})＝${45+a/2}°。`,`∠DFC＝${a+60}°なので∠DFH＝${120-a}°。∠BDE＝180−(${45+a/2}＋${120-a})＝${(a+30)/2}°。`, `外角を順に使うと∠DBE＝∠BDE＝${(a+30)/2}°なのでBE＝DE＝AE。∠AEB＝${90-a}°、イ＝(180−${90-a})÷2＝${(90+a)/2}°。`]};
},['三角形の外角','二等辺三角形']);TPL.p14.pick=r=>({a:2*ri(r,12,24)});
hadd('p15','p1','確認問題2','二等分線と三等分線の交点',{a:110,f:150},({a,f})=>{
 const c=6*f-3*a-540,b=180-a-c;
 if(a<80||c<18||b<20||c>90)return null;
 const B=[0,0],C=[1,0],A=hmeet(B,hpolar(1,b),C,hv(C,hpolar(1,180-c))),D=hmeet(B,hpolar(1,b/2),A,C),F=hmeet(B,D,C,hv(C,hpolar(1,180-c/3))),E=hmeet(B,D,C,hv(C,hpolar(1,180-2*c/3)));
 return {lead:`三角形ABCで∠A＝${a}°です。BDは∠Bを2等分し、CFとCEは∠Cを3等分します。∠BFC＝${f}°です。`,fig:hpolyFig({A,B,C,D,E,F},['AB','AC','BC','BD','CE','CF']),subs:[hsub('∠BECは何度ですか。',f-c/3,'°')],steps:[`白丸をCの3等分の1つ、黒丸をBの半分とする。白丸3個＋黒丸2個＝180−${a}＝${180-a}°。`,`白丸＋黒丸＝180−${f}＝${180-f}°。前の式からこれを2組取り除くと、白丸＝${180-a}−${180-f}×2＝${c/3}°。`,`三角形の外角より、∠BEC＝${f}−${c/3}＝${f-c/3}°。`]};
},['三角形の外角']);TPL.p15.pick=r=>{const b=2*ri(r,12,27),c=3*ri(r,12,26);return{a:180-b-c,f:180-b/2-c/3};};
hadd('p16','p1','確認問題3','2本の二等分線と外角',{b:80,d:110},({b,d})=>{
 if(d<=b||d-b>88||b<48||b>90||d>=165)return null;
 const f=(d-b)/4,e=f,B=[1,0],F=[0,0];
 // 頂点Eは、Bからの線とCからの線を先に定めて作る。
 const C=[.7,0],V=hmeet(B,hv(B,hpolar(1,180-b)),C,hv(C,hpolar(1,180-b-2*e))),A=hmeet(F,hpolar(1,2*f),B,V),D=hmeet(F,A,C,V),P=hmeet(F,hpolar(1,f),V,hv(V,hpolar(1,-b-e)));
 if(!(V[1]>0&&P[1]>0))return null;
 return {lead:`F、C、Bは一直線上です。FPは∠AFBを2等分し、EPは∠CEBを2等分します。∠ADC＝${d}°、∠EBC＝${b}°です。`,fig:hpolyFig({F,C,B,E:V,A,D,P},['FB','BE','CE','FA','FP','EP']),subs:[hsub('∠EPFを求めましょう。',(d+b)/2,'°')],steps:[`三角形の外角を使うと、白丸2個＋黒丸2個＋${b}＝${d}°。`,`白丸＋黒丸＝(${d}−${b})÷2＝${(d-b)/2}°。`,`凹んだ四角形の角を外角で整理する。∠EPF＝${d}−${(d-b)/2}＝${(d+b)/2}°。`]};
},['三角形の外角']);TPL.p16.pick=r=>{const b=2*ri(r,24,44);return{b,d:b+4*ri(r,12,22)};};
hadd('p17','p1','確認問題4','輪状の模様の角の和',{},()=>({lead:'黒い印がついた角全部の和を求めましょう。',fig:hcut('p17'),subs:[hsub('角の合計は何度ですか。',2880,'°')],steps:['6本の補助線で外側を十二角形にする。','三角形の外角を使って、交差した部分の角を外側へ移す。十二角形と三角形6個の内角の和になる。','180×(12−2)＋180×6＝2880°。']}),['三角形の外角','多角形の内角']);TPL.p17.fixed=true;
// 円の共通部分をSVGのクリップで表す。図だけに使い、答えは冊子の分割で求める。
let hserial=0;
function hclip(shapes,body){let defs='',out=body;for(const s of shapes){const id='平面'+(++hserial);defs+=`<clipPath id="${id}">${s}</clipPath>`;out=`<g clip-path="url(#${id})">${out}</g>`;}return `<defs>${defs}</defs>${out}`;}
function hminus(shapes,body){const id='差'+(++hserial);return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000"><rect x="-500" y="-500" width="1000" height="1000" fill="white"/>${shapes.join('').replace(/fill="[^"]*"/g,'fill="black"')}</mask></defs><g mask="url(#${id})">${body}</g>`;}
function hcirclesFig(cs,shade,caption=''){
 const shapes=cs.map(([x,y,r])=>hcircle([x,y],r,'white'));
 return hfig(shade(shapes)+cs.map(([x,y,r])=>hcircle([x,y],r)).join('')+caption);
}
function hpent(s,top=false){
 const pts=Array.from({length:5},(_,i)=>hpolar(70,-90+i*72,[105,86])),r=Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]);
 const disks=pts.map(p=>hcircle(p,r,'white'));
 const grey='<rect x="0" y="0" width="210" height="180" fill="#ddd" stroke="none"/>';
 const fill=top?hminus([disks[2],disks[3]],hclip([disks[1],disks[4]],grey)):hclip(disks,grey);
 // 円弧は正五角形の内側だけに描く。
 return hfig(fill+hshapePath(pts,'none')+hclip([hshapePath(pts,'white')],pts.map(p=>hcircle(p,r)).join(''))+hsideNote(pts[2],pts[3],s,-13));
}
function hregular(n,r,filled=[],semi=false){
 const O=[105,90],rad=66,ps=Array.from({length:n},(_,i)=>hpolar(rad,-90+i*360/n,O));
 return hfig(hshapePath(ps,'none')+(filled.length?hshapePath(filled.map(i=>ps[i])):'')+ps.map((p,i)=>hlabel(p[0]+(p[0]-105)*.13,p[1]+(p[1]-90)*.13,String.fromCharCode(65+i))).join('')+hdot(O)+hlabel(96,96,'O')+`<path d="M${O} L${ps[0]}"/>`+hlabel(130,59,`${r}cm`));
}
// 第2節：30度定規、45度定規と等積変形。
hadd('p21','p2','必修例題1(1)(2)','正十二角形の中の面積',{r:6},({r})=>({lead:`中心がOの正十二角形ABCDEFGHIJKLです。AO＝${r}cmとします。`,fig:hregular(12,r),subs:[hsub('長方形AHGBの面積を求めましょう。',r*r),hsub('台形ADCBの面積を求めましょう。',r*r/4)],steps:[`長方形の対角線で4等分する。三角形AOBにAから垂線APを引くと、30度定規よりAP＝${r}÷2＝${r/2}cm。`,`三角形AOB＝${r}×${r/2}÷2＝${r*r/4}cm²。長方形AHGB＝${r*r/4}×4＝${r*r}cm²。`,`台形ADCBは、三角形AOB3個分から直角二等辺三角形AODを引く。${r*r/4}×3−${r}×${r}÷2＝${r*r/4}cm²。`]}),['30度定規','面積の分割']);
hadd('p22','p2','必修例題2','15度ずつ傾いた正方形',{s:20},({s})=>{
 const t=Math.tan(hd(15)),P={A:[0,s],B:[0,0],C:[s,0],D:[s,s],E:[s*t,s],F:[0,s*t],G:[s*(1-t),0],H:[s,s*(1-t)]};
 const U=hmeet(P.A,P.H,P.B,P.E),V=hmeet(P.B,P.E,P.C,P.F),W=hmeet(P.C,P.F,P.D,P.G),X=hmeet(P.D,P.G,P.A,P.H);
 return {lead:`1辺が${s}cmの正方形で、各頂点から図のように辺と15°をなす線を引きました。中央の正方形の面積を求めましょう。`,fig:hpolyFig({...P,U,V,W,X},['AB','BC','CD','DA','AH','BE','CF','DG'],['UVWX']),subs:[hsub('中央のかげの面積は何cm²ですか。',s*s/2)],steps:[`周囲の4個の直角三角形は合同。2個を合わせると、等しい2辺が${s}cmで頂角30°の二等辺三角形になる。`,`高さは30度定規から${s/2}cm。2個分＝${s}×${s/2}÷2＝${s*s/4}cm²。`,`正方形全体からこの2組を引く。${s*s}−${s*s/4}×2＝${s*s/2}cm²。`]};
},['30度定規','組み替え']);
hadd('p23','p2','必修例題3','対角線と同じ長さを作る',{u:5,v:6},({u,v})=>{
 const s=(u+v)/Math.SQRT2,h=(u+.35*Math.min(u,v))/Math.SQRT2,I=[u/Math.SQRT2,h-u/Math.SQRT2],F=hv(I,[v/Math.SQRT2,v/Math.SQRT2]),J=hv(I,[-u/Math.SQRT2,-u/Math.SQRT2]);
 if(!(F[1]>0&&F[1]<s&&J[1]<0))return null;
 return {lead:`正方形ABCDでAH＝CG、JFとHGは直角に交わります。HI＝${u}cm、IF＝${v}cmです。`,fig:hpolyFig({A:[0,s],B:[0,0],C:[s,0],D:[s,s],H:[0,h],G:[h,0],I,F,J,E:[-J[1],0]},['AB','BC','CD','DA','HG','JF']),subs:[hsub('正方形ABCDの面積を求めましょう。',(u+v)**2/2)],steps:['AH＝CGからHB＝GB。三角形HBGは直角二等辺三角形。','三角形HJIも直角二等辺三角形なのでJI＝HI。',`JF＝${u}＋${v}＝${u+v}cm。JFは正方形の対角線BDと同じ長さ。`,`正方形の面積＝対角線×対角線÷2＝${u+v}×${u+v}÷2＝${(u+v)**2/2}cm²。`]}},['直角二等辺三角形','対角線']);
hadd('p24','p2','確認問題1','正方形に正三角形をつなぐ',{s:12},({s})=>({lead:`1辺が${s}cmの正方形と正三角形を、1辺を共有させてつなぎました。`,fig:hpolyFig({A:[0,s],B:[0,0],C:[s,0],D:[s,s],E:[-s*Math.sqrt(3)/2,s/2]},['AB','BC','CD','DA','AE','EB','EC'],['EBC']),subs:[hsub('かげの三角形の面積を求めましょう。',s*s/4)],steps:['かげの三角形は頂角150°の二等辺三角形。底辺BCを左へ延ばし、Eから垂線を下ろすと、外角が30°の定規の形になる。',`高さを求めると${s}÷2＝${s/2}cm。等積変形で底辺を正方形の辺に移すと、面積＝${s}×${s/2}÷2＝${s*s/4}cm²。`]}),['等積変形','30度定規']);
hadd('p25','p2','確認問題2','正三角形が入った正方形',{s:8},({s})=>{
 const L=s*Math.cos(hd(15)),A=[0,L],B=[s*Math.sin(hd(15)),0],C=[L,L-s*Math.sin(hd(15))];
 return {lead:`1辺が${s}cmの正三角形が、図のように正方形の3辺に接しています。`,fig:hpolyFig({A,B,C,U:[0,0],V:[L,0],W:[L,L]},['AU','UV','VW','WA','AB','BC','CA'],['AUVW',{names:'ABC',fill:'#fff'}]),subs:[hsub('正方形の中で三角形の外にある部分の面積の合計を求めましょう。',s*s/2)],steps:['周りの三角形は合同な2つの直角三角形と1つの直角二等辺三角形に分かれる。','合同な2つを合わせると、頂角30°で等しい辺が正三角形の1辺に等しい二等辺三角形になる。',`それぞれの組の面積は${s}×${s/2}÷2＝${s*s/4}cm²。合計＝${s*s/4}×2＝${s*s/2}cm²。`]};
},['30度定規','組み替え']);
hadd('p26','p2','確認問題3','15度のおうぎ形の重なり',{r:6},({r})=>{
 const R=165/Math.cos(hd(15))/2,A=[20,140],B=[185,140],T=[102.5,140-R*Math.sin(hd(15))];
 return {lead:`半径がともに${r}cm、中心角15°のおうぎ形を2つ重ねました。`,fig:hfig(hclip([harc(A,R,345,360,true,'white'),harc(B,R,180,195,true,'white')],'<rect width="210" height="180" fill="#ddd"/>')+harc(A,R,345,360,false)+harc(B,R,180,195,false)+hshapePath([A,B,T],'none')+hsideNote(A,T,r,-14)+hsideNote(T,B,r,-14)+harc(A,30,345,360)+harc(B,30,180,195)+hlabel(61,136,'15°')+hlabel(146,136,'15°')),subs:[hsub('重なった小さな部分の面積を求めましょう。',r*r*HPI/12-r*r/4)],steps:['重なりの面積は、中心角30°のおうぎ形から頂角30°の二等辺三角形を引いた面積に移せる。',`二等辺三角形の高さは${r}÷2＝${r/2}cm。`,`${r}×${r}×3.14×30÷360−${r}×${r/2}÷2＝${hnum(r*r*HPI/12-r*r/4)}cm²。`]}},['等積変形','30度定規']);
hadd('p27','p2','確認問題4(1)(2)','45度の交差線と対角線',{u:6,v:12,w:10},({u,v,w})=>{
 const s=(v+w)/Math.SQRT2,T=[u/Math.SQRT2,w/Math.SQRT2],R=hv(T,[-u/Math.SQRT2,u/Math.SQRT2]),Q=hv(T,[-u/Math.SQRT2,-u/Math.SQRT2]),P=hv(T,[v/Math.SQRT2,v/Math.SQRT2]),S=hv(T,[w/Math.SQRT2,-w/Math.SQRT2]);
 if(!(u<w&&R[1]<s&&S[0]<s&&P[0]<s))return null;
 return {lead:`正方形ABCD内でPQとRSがTで交わり、∠APQ＝∠BSR＝45°です。RT＝${u}cm、TP＝${v}cm、TS＝${w}cmです。`,fig:hpolyFig({A:[0,s],B:[0,0],C:[s,0],D:[s,s],P,Q,R,S,T},['AB','BC','CD','DA','PQ','RS']),subs:[hsub('四角形TQBSの面積を求めましょう。',(u+w)**2/4-u*u/2),hsub('正方形ABCDの面積を求めましょう。',(v+w)**2/2)],steps:[`PQとBCをそれぞれ延ばし、その交点をEとする。45度定規からTE＝${w}cm、TQ＝${u}cmなのでQE＝${w-u}cm。`,`四角形TQBS＝三角形ETS−三角形ETQ＝${w}×${w}÷2−${w-u}×${w-u}÷4＝${(u+w)**2/4-u*u/2}cm²。`,`PEBDは平行四辺形。PE＝${v}＋${w}＝${v+w}cmは対角線DBと同じ長さ。`,`正方形の面積＝${v+w}×${v+w}÷2＝${(v+w)**2/2}cm²。`]};
},['直角二等辺三角形','平行四辺形']);
hadd('p28','p2','確認問題5','半円の等分点でできる多角形',{r:10},({r})=>{
 const ps=Array.from({length:7},(_,i)=>hpolar(73,180+i*30,[105,140]));
 return {lead:`半径${r}cmの半円です。弧を6等分する点を順に結び、左から1つ目の点と右端も結びました。`,fig:hfig(harc([105,140],73,180,360)+hshapePath(ps.slice(1),'#ddd')+`<path d="M32,140 L178,140"/>`+ps.map(hdot).join('')+hradius([105,140],73,r,0,-1)),subs:[hsub('かげの多角形の面積を求めましょう。',r*r)],steps:[`中心と弧上の各点を結ぶ。頂角30°の二等辺三角形の面積は${r}×${r/2}÷2＝${r*r/4}cm²。`,`かげはこの三角形5個分から、頂角150°で2辺が半径の二等辺三角形1個を引いたもの。`,`頂角150°の三角形の高さも${r/2}cm。よって${r*r/4}×(5−1)＝${r*r}cm²。`]}},['30度定規','面積の分割']);
// 第3節：円弧、面積の移動、接線。
hadd('p31','p3','必修例題1','正五角形の中央の円弧',{s:9},({s})=>({lead:`1辺${s}cmの正五角形で、各頂点を中心に、半径を1辺の長さとする円弧を描きました。`,fig:hpent(s),subs:[hsub('中央のかげの周りの長さを求めましょう。',s*HPI/3,'cm')],steps:['対称な5本の弧は同じ長さ。円の中心と交点を結ぶと、半径3本で正三角形ができる。','正五角形の内角108°を使うと、1本の弧の中心角＝60×2−108＝12°。',`${s}×2×3.14×12÷360×5＝${hnum(s*HPI/3)}cm。`]}),['正三角形','円弧']);
function hvenn(r,kind){
 const cs=[[80,65,48],[128,65,48],[104,65+24*Math.sqrt(3),48]];
 return hcirclesFig(cs,d=>{
 const grey='<rect width="210" height="180" fill="#ddd" stroke="none"/>';
 if(kind===1)return [[0,1],[1,2],[2,0]].map(ij=>hminus([d[3-ij[0]-ij[1]]],hclip(ij.map(i=>d[i]),grey))).join('');
 return hclip([d[0],d[1]],grey)+hminus([d[0],d[1]],hclip([d[2]],grey));
 },hradius([80,65],48,r,-135));
}
hadd('p32','p3','必修例題2(1)(2)','3円の面積を移す',{r:6},({r})=>({lead:`同じ半径${r}cmの円が3つあります。それぞれの中心は他の2円の円周上です。図1、図2のかげの面積をそれぞれ求めましょう。`,fig:`<div class="at-figs">${hvenn(r,1)}${hvenn(r,2)}</div>`,subs:[hsub('図1のかげの合計は何cm²ですか。',r*r*HPI/2),hsub('図2のかげの合計は何cm²ですか。',r*r*HPI*5/6)],steps:['円の中心を結ぶと正三角形。図1の3つのかげを移すと、中心角60°のおうぎ形3個になる。',`図1＝${r}×${r}×3.14×60÷360×3＝${hnum(r*r*HPI/2)}cm²。`,'図2は中心角60°のおうぎ形2個と半円に組み替えられる。',`図2＝${r}×${r}×3.14×(60×2＋180)÷360＝${hnum(r*r*HPI*5/6)}cm²。`]}),['等積変形','正三角形']);
function hribbon(r,n,knot=0){
 const radius=n===6?25:30,R=radius/Math.sin(Math.PI/n),cs=Array.from({length:n},(_,i)=>hpolar(R,-90+i*360/n,[105,90]));
 let path=`M${hpolar(radius,-90-180/n,cs[0])}`;
 for(let i=0;i<n;i++){
   const a=-90+i*360/n+180/n;
   path+=` A${radius},${radius} 0 0 1 ${hpolar(radius,a,cs[i])} L${hpolar(radius,a,cs[(i+1)%n])}`;
 }
 return hfig(cs.map(p=>hcircle(p,radius)).join('')+`<path d="${path} Z" stroke-width="2"/>`+`<path d="M${cs[0]} L${hpolar(radius,-90,cs[0])}" stroke-width=".8"/>`+hdot(cs[0])+hlabel(cs[0][0],cs[0][1]+13,`${r}cm`)+(knot?hlabel(105,177,`結び目 ${knot}cm`):''));
}
hadd('p33','p3','必修例題3','6本の筒に巻くリボン',{r:5},({r})=>({lead:`半径${r}cmの同じ筒6本を正六角形状に並べ、すき間なく外側にリボンを巻きました。`,fig:hribbon(r,6),subs:[hsub('リボンの長さは何cmですか。',12*r+2*r*HPI,'cm')],steps:['接点へ半径を引くと接線に垂直。6本の直線部分はそれぞれ直径と同じ長さ。','曲線6本を合わせると円1周。',`${r}×2×3.14＋${2*r}×6＝${hnum(12*r+2*r*HPI)}cm。`]}),['接線','円周']);
hadd('p34','p3','確認問題1','正五角形の先の円弧',{s:15},({s})=>({lead:`1辺${s}cmの正五角形の各頂点を中心に、1辺と同じ半径の円弧を描きました。上の花びら状の部分に注目します。`,fig:hpent(s,true),subs:[hsub('かげの周りの長さを求めましょう。',s*HPI*8/15,'cm')],steps:['円の中心と交点を結ぶ。3辺が半径の三角形は正三角形なので、正五角形の108°との差は108−60＝48°。','対称な弧を移すと、求める周りは中心角48°の弧2本分。',`${s}×2×3.14×48÷360×2＝${hnum(s*HPI*8/15)}cm。`]}),['正三角形','円弧']);
hadd('p35','p3','確認問題2','3円の太い円弧',{r:6},({r})=>({lead:`半径${r}cmの円3つで、各中心は他の2円の円周上にあります。各円の中心側の60°の弧だけを細線、残りを太線としました。`,fig:hcirclesFig([[80,104,48],[128,104,48],[104,104-24*Math.sqrt(3),48]],()=>{const cs=[[80,104],[128,104],[104,104-24*Math.sqrt(3)]];return cs.map((c,i)=>{let a=Math.atan2(cs[(i+1)%3][1]-c[1],cs[(i+1)%3][0]-c[0])*180/Math.PI,b=Math.atan2(cs[(i+2)%3][1]-c[1],cs[(i+2)%3][0]-c[0])*180/Math.PI;if((b-a+360)%360>180)[a,b]=[b,a];return '<g stroke-width="2.3">'+harc(c,48,a+60,a+360)+'</g>';}).join('');},hradius([80,104],48,r,180)),subs:[hsub('太い弧の長さの合計を求めましょう。',5*r*HPI,'cm')],steps:['中心を結ぶと正三角形になるので、細い弧の中心角は60°。','各円の太い弧は360−60＝300°。',`${r}×2×3.14×300÷360×3＝${hnum(5*r*HPI)}cm。`]}),['正三角形','円弧']);
hadd('p36','p3','確認問題3','正三角形と半円を重ねる',{s:12},({s})=>{
 const A=[105,20],B=[35,141.24],C=[175,141.24],tri=hshapePath([A,B,C],'white'),sem=harc([105,141.24],70,180,360,true,'white');
 return {lead:`1辺${s}cmの正三角形と、その1辺を直径とする半円があります。両方に共通する部分は白、それ以外をかげにしました。`,fig:hfig(hminus([sem],hshapePath([A,B,C]))+hminus([tri],harc([105,141.24],70,180,360,true,'#ddd'))+hshapePath([A,B,C],'none')+harc([105,141.24],70,180,360)+hsideNote(B,C,s,16)),subs:[hsub('かげの面積の合計を求めましょう。',s*s*HPI/24)],steps:['円の中心と交点を結ぶ。小さな三角形も正三角形になる。','三角形のかげを左右の弓形と組み替えると、半径が元の辺の半分で中心角60°のおうぎ形になる。',`${s/2}×${s/2}×3.14×60÷360＝${hnum(s*s*HPI/24)}cm²。`]};
},['等積変形','正三角形']);
hadd('p37','p3','確認問題4','3本の筒と結び目',{r:5,k:10},({r,k})=>({lead:`半径${r}cmの同じ筒3本を図のように寄せ、外側へリボンを巻きました。結び目にはさらに${k}cm使います。`,fig:hribbon(r,3,k),subs:[hsub('使うリボンの全長を求めましょう。',6*r+2*r*HPI+k,'cm')],steps:['曲線部分を集めると半径が筒と同じ円1周になる。','直線は直径と等しい部分が3本。最後に結び目を足す。',`${r}×2×3.14＋${2*r}×3＋${k}＝${hnum(6*r+2*r*HPI+k)}cm。`]}),['接線','円周']);
// 第4節：中心へ補助線を引き、弓形をおうぎ形と三角形に分ける。
function hchain(c,r,angles,arcEdges=[],fill='#ddd'){
 const ps=angles.map(a=>Array.isArray(a)?a:hpolar(r,a,c));let d=`M${ps[0]}`;
 for(let i=1;i<=ps.length;i++){const j=i%ps.length,da=arcEdges.find(e=>e[0]===i-1);d+=da?` A${r},${r} 0 ${Math.abs(da[1])>180?1:0} ${da[1]>0?1:0} ${ps[j]}`:` L${ps[j]}`;}
 return `<path d="${d} Z" fill="${fill}"/>`;
}
function hsemiBand(r,kind){
 const c=[105,140],R=73,ang=kind===1?[180,210,300,330]:kind===2?[210,240,300,330]:[202.5,247.5,292.5,337.5];
 let body=hchain(c,R,ang,[[0,ang[1]-ang[0]],[2,ang[3]-ang[2]]]);
 if(kind===2){const cc=[105,89];body=hchain(cc,66,[210,240,300,330],[[0,30],[2,30]])+hchain(cc,66,[30,60,120,150],[[0,30],[2,30]])+hcircle(cc,66)+Array.from({length:12},(_,i)=>hdot(hpolar(66,i*30,cc))).join('');}
 else body+=harc(c,R,180,360)+`<path d="M32,140 L178,140"/>`+Array.from({length:kind===3?9:7},(_,i)=>hdot(hpolar(R,180+i*(kind===3?22.5:30),c))).join('');
 return hfig(body+(kind===2?hradius([105,89],66,r,0):hradius(c,R,r,0)));
}
hadd('p41','p4','必修例題1','半円の弧を6等分する',{r:6},({r})=>({lead:`半径${r}cmの半円の弧を6等分し、図のように結びました。`,fig:hsemiBand(r,1),subs:[hsub('かげの部分の面積を求めましょう。',r*r*HPI/6+r*r/4)],steps:['中心Oと弧上の点を結ぶ。かげは30°のおうぎ形2個と直角二等辺三角形の和から、頂角150°の二等辺三角形を引いたもの。',`150°の三角形の高さは30度定規より${r/2}cm。`,`${r}×${r}×3.14×30÷360×2＋${r}×${r}÷2−${r}×${r/2}÷2＝${hnum(r*r*HPI/6+r*r/4)}cm²。`]}),['30度定規','面積の分割']);
hadd('p42','p4','必修例題2','円の上下の帯の面積',{r:6},({r})=>({lead:`半径${r}cmの円周を12等分し、図のように上下2か所をかげにしました。`,fig:hsemiBand(r,2),subs:[hsub('かげの面積の合計を求めましょう。',r*r*HPI/3)],steps:['円を上下の半円に分け、片方について中心と4点を結ぶ。','おうぎ形2個と正三角形の和から、頂角120°の二等辺三角形を引く。','正三角形と120°の二等辺三角形は、垂線で分けて組み替えると面積が等しい。',`残るのは30°のおうぎ形4個分。${r}×${r}×3.14×30÷360×4＝${hnum(r*r*HPI/3)}cm²。`]}),['等積変形','おうぎ形']);
hadd('p43','p4','確認問題1','半円の弧を8等分する',{r:2},({r})=>({lead:`半径${r}cmの半円で、弧を8等分する点を図のように結びました。`,fig:hsemiBand(r,3),subs:[hsub('かげの面積を求めましょう。',r*r*HPI/4)],steps:['中心と弧上の4点を結ぶ。おうぎ形2個と二等辺三角形の和から別の二等辺三角形を引く。','引く二等辺三角形を垂線で分けて組み替えると、足した二等辺三角形と合同になる。',`残る中心角は45°×2。${r}×${r}×3.14×45÷360×2＝${hnum(r*r*HPI/4)}cm²。`]}),['等積変形','おうぎ形']);
hadd('p44','p4','確認問題2','四分円の中のかげ',{r:12},({r})=>{
 const c=[32,146],R=124,A=[94,146],D=[32,84],C=hpolar(R,300,c),B=hpolar(R,330,c);
 const shade=`<path d="M${D} L${C} A${R},${R} 0 0 1 ${B} L${A} A62,62 0 0 0 ${D} Z" fill="#ddd"/>`;
 return {lead:`半径${r}cm、中心角90°のおうぎ形です。黒い点は弧を3等分し、2本の半径をそれぞれ2等分しています。`,fig:hfig(shade+harc(c,R,270,360)+`<path d="M32,22 L32,146 L156,146"/>`+harc(c,R/2,270,360)+[A,D,C,B].map(hdot).join('')+hsideNote([32,22],c,r,15)+hsideNote(c,[156,146],r,17)+hrightMark([32,22],c,[156,146])),subs:[hsub('かげの面積を求めましょう。',r*r*HPI/12+r*r/4-r*r*HPI/16)],steps:['中心Oと弧上の2点を結ぶ。かげは三角形2個と中心角30°のおうぎ形の和から、小さい四分円を引いたもの。',`30度定規より、2個の合同な三角形の高さは${r/2}cm、底辺も${r/2}cm。`,`${r}×${r}×3.14×30÷360＋${r/2}×${r/2}÷2×2−${r/2}×${r/2}×3.14÷4＝${hnum(r*r*HPI/12+r*r/4-r*r*HPI/16)}cm²。`]};
},['30度定規','面積の分割']);
hadd('p45','p4','確認問題3','円の中の2本の弦',{r:6},({r})=>({lead:`半径${r}cmの円周を12等分し、頂点の点から左端と右下の点へ線を引きました。`,fig:hfig(hchain([105,89],66,[270,180,60],[[1,-120]])+hcircle([105,89],66)+Array.from({length:12},(_,i)=>hdot(hpolar(66,i*30,[105,89]))).join('')+hradius([105,89],66,r,0)),subs:[hsub('かげの面積を求めましょう。',r*r*HPI/3+3*r*r/4)],steps:['円の中心と3点を結ぶと、直角二等辺三角形、中心角120°のおうぎ形、頂角150°の二等辺三角形に分かれる。',`最後の三角形は、底辺を${r}cmと見ると高さは${r/2}cm。`,`${r}×${r}÷2＋${r}×${r}×3.14×120÷360＋${r}×${r/2}÷2＝${hnum(r*r*HPI/3+3*r*r/4)}cm²。`]}),['30度定規','面積の分割']);
hadd('p46','p4','確認問題4','半径の途中から弦を引く',{r:6,b:3},({r,b})=>{
 if(b>=r)return null;
 return {lead:`半径${r}cmの半円です。弧の6等分点のうち真上と右から1つ目を、直径上の点Bと結びました。左端からBまでは${b}cmです。`,fig:hfig(hchain([105,140],73,[[105-73*(1-b/r),140],270,330],[[1,60]])+harc([105,140],73,180,360)+`<path d="M32,140 L178,140"/>`+hradius([105,140],73,r,0)+hdot([105-73*(1-b/r),140])+hlabel(99-73*(1-b/r),130,'B')+hlabel(113,153,'O')+hlabel(105,59,'A')+hlabel(178,102,'C')+hsideNote([32,140],[105-73*(1-b/r),140],b,15)),subs:[hsub('かげの面積を求めましょう。',r*r*HPI/6+(r-b)*r/4)],steps:['中心Oと弧上の2点を結ぶ。直角三角形ABOと60°のおうぎ形を足し、三角形BOCを引く。',`BO＝${r}−${b}＝${r-b}cm。三角形BOCの高さは30度定規より${r/2}cm。`,`${r-b}×${r}÷2＋${r}×${r}×3.14÷6−${r-b}×${r/2}÷2＝${hnum(r*r*HPI/6+(r-b)*r/4)}cm²。`]};
},['30度定規','面積の分割']);
// 第5節：共通部分を足して差を求める。
hadd('p51','p5','必修例題1','重なりとすき間の面積',{r:5},({r})=>{
 const cs=[[67,90,48],[142.36,90,48]],rect='<rect x="67" y="90" width="75.36" height="48" fill="white"/>';
 return {lead:`半径${r}cmの2円が長方形の各辺に接しています。共通部分アは、下の2接点A、Bの間のすき間イの2倍の面積です。`,fig:hcirclesFig(cs,d=>hclip(d,'<rect width="210" height="180" fill="#ccc"/>')+hminus(d,hclip([rect],'<rect width="210" height="180" fill="#ddd"/>')),'<rect x="19" y="42" width="171.36" height="96"/>'+hlabel(67,153,'A')+hlabel(142.36,153,'B')+hradius([67,90],48,r,-135)+hlabel(104,92,'ア')+hlabel(105,128,'イ')+`<path d="M67,138 L142.36,138" stroke-width="2"/>`),subs:[hsub('接点間の長さABを求めましょう。',r*HPI/2,'cm')],steps:['上のすき間もイと同じ面積。共通部分エを足すと、ア＋エ＝円1個、イ＋イ＋エも同じ面積。','下側の図形を移すと、横がAB、縦が円の直径の長方形になる。',`AB＝円1個の面積÷直径＝${r}×${r}×3.14÷${2*r}＝${hnum(r*HPI/2)}cm。`]}},['面積の差','等積変形']);
function hsquareCircle(r,mode){
 const c=[105,90],R=67,s=R*Math.SQRT2,A=[c[0]-s/2,c[1]-s/2],B=[c[0]-s/2,c[1]+s/2],C=[c[0]+s/2,c[1]+s/2],D=[c[0]+s/2,c[1]-s/2];
 const quarter=harc(B,s,270,360,true,'white'),small=harc([(B[0]+C[0])/2,B[1]],s/2,180,360,true,'white');
 let fill=mode===1?hminus([quarter],hchain(c,R,[225,315,45],[[0,90],[1,90]],'#ddd')):hminus([small],hclip([hcircle(c,R,'white')],quarter.replace('fill="white"','fill="#ddd"')));
 if(mode===2)fill+=hminus([hshapePath([A,B,C,D],'white')],hchain(c,R,[135,225],[[0,90]],'#ddd'));
 return hfig(fill+hcircle(c,R)+hshapePath([A,B,C,D],'none')+quarter.replace('fill="white"','fill="none"')+small.replace('fill="white"','fill="none"')+hlabel(A[0]-7,A[1]-5,'A')+hlabel(B[0]-8,B[1]+13,'B')+hlabel(C[0]+8,C[1]+13,'C')+hlabel(D[0]+8,D[1]-5,'D')+hradius(c,R,r,-90)+hlabel(mode===1?155:78,mode===1?80:95,mode===1?'ア':'イ'));
}
hadd('p52','p5','必修例題2(ア)(イ)','円内の正方形と大小のおうぎ形',{r:4},({r})=>({lead:`半径${r}cmの円に内接する正方形ABCDの中へ、Bを中心とする四分円とBCを直径とする半円を描きました。図1はア、図2はイを示します。`,fig:`<div class="at-figs">${hsquareCircle(r,1)}${hsquareCircle(r,2)}</div>`,subs:[hsub('アの面積を求めましょう。',r*r),hsub('イの面積を求めましょう。',r*r*(HPI/2-.5))],steps:[`正方形の対角線は${2*r}cm。三角形ABCの面積は${2*r}×${r}÷2＝${r*r}cm²なので、正方形の1辺×1辺＝${2*r*r}。`,`アは、三角形ABCとACを直径とする半円を足し、四分円を引く。半円と四分円の面積は同じなのでア＝${r*r}cm²。`,`イは円の4分の3から、アとBCの下の弓形を引く。小さい半円から三角形BOCを引くと弓形＝${r*r*HPI/4}−${r*r/2}。`,`イ＝${r*r}×3.14×3÷4−(${r*r}＋${r*r*HPI/4}−${r*r/2})＝${hnum(r*r*(HPI/2-.5))}cm²。`]}),['面積の差','対角線']);
function hright(a,b){return {A:[0,b],B:[0,0],C:[a,0]};}
function hlunes(a,b,kind){
 // 7:24:25の半円も下へはみ出さない基線の高さにする。
 const A=[27,120],B=[178,120],k=151/Math.hypot(a,b),C=[27+a*a/Math.hypot(a,b)*k,120-a*b/Math.hypot(a,b)*k];
 const half=(P,Q,fill,sweep=1)=>{
  const r=Math.hypot(P[0]-Q[0],P[1]-Q[1])/2,c=hm(hv(P,Q),.5),start=Math.atan2(P[1]-c[1],P[0]-c[0])*180/Math.PI;
  const extrema=[P,Q];
  for(const a of [0,90,180,270])if(((sweep?a-start:start-a)%360+360)%360<=180+1e-7)extrema.push(hpolar(r,a,c));
  if(extrema.some(p=>p[0]<2||p[0]>208||p[1]<2||p[1]>176))throw Error('半円が図の枠外');
  if(hcontext)hcontext.arcs.push({from:P,to:Q,sweep});
  return `<path d="M${P} A${r},${r} 0 0 ${sweep} ${Q} Z" fill="${fill}"/>`;
 };
 const big=half(A,B,'white'),left=half(A,C,'white',kind===1?0:1),right=half(C,B,'white',kind===1?0:1),tri=hshapePath([A,C,B],'white');
 const grey='<rect width="210" height="180" fill="#ddd" stroke="none"/>';
 const fill=kind===1?hclip([left,right],grey)+hminus([big],left.replace('fill="white"','fill="#ddd"')+right.replace('fill="white"','fill="#ddd"')):hminus([big],left.replace('fill="white"','fill="#ddd"')+right.replace('fill="white"','fill="#ddd"'));
 return hfig(fill+big.replace('fill="white"','fill="none"')+left.replace('fill="white"','fill="none"')+right.replace('fill="white"','fill="none"')+hshapePath([A,C,B],'none')+hsideNote(A,C,a,kind===2&&a/Math.hypot(a,b)<.45?18:-12)+hsideNote(C,B,b,kind===2&&b/Math.hypot(a,b)<.45?18:-12)+hsideNote(A,B,Math.hypot(a,b),16)+hrightMark(A,C,B));
}
hadd('p53','p5','必修例題3','直角三角形と3つの半円',{a:40,b:30,c:50},({a,b,c})=>{
 if(Math.abs(a*a+b*b-c*c)>1e-7)return null;
 return {lead:`3辺が${a}cm、${b}cm、${c}cmの直角三角形の各辺を直径とする半円を描きました。かげは図の3か所です。`,fig:hlunes(a,b,1),subs:[hsub('かげの面積の合計を求めましょう。',(a*a+b*b)*HPI/8-a*b/2)],steps:['図の重なりを1枚、2枚と数えると、かげは小さい半円2つの和から直角三角形を引けば求まる。',`${a/2}×${a/2}×3.14÷2＋${b/2}×${b/2}×3.14÷2−${a}×${b}÷2＝${hnum((a*a+b*b)*HPI/8-a*b/2)}cm²。`]};
},['面積の差']);
hadd('p54','p5','確認問題1','共通の三角形を足した面積差',{r:6},({r})=>{
 const O=[35,146],A=[35,28],C=hpolar(118,330,O),B=hv(O,hm(hv(C,hm(O,-1)),.5)),D=[C[0],146];
 return {lead:`半径${r}cm、中心角90°のおうぎ形です。OCの中点をBとし、ABはOCに垂直、CDは底辺に垂直です。アは弧ACとAB・BCで囲まれた部分、イは弧CEとCD・DEで囲まれた部分です。`,fig:hfig(harc(O,118,270,360)+hchain(O,118,[270,330,B],[[0,60]])+hchain(O,118,[330,360,D],[[0,30]])+`<path d="M${A} L${O} L153,146 M${O} L${C} M${A} L${B} M${C} L${D}"/>`+hlabel(O[0]-8,O[1]+12,'O')+hlabel(A[0]-8,A[1]-3,'A')+hlabel(B[0]+5,B[1]-4,'B')+hlabel(C[0]+8,C[1]-4,'C')+hlabel(D[0],D[1]+12,'D')+hlabel(160,158,'E')+hsideNote(A,O,r,16)+hsideNote(O,[153,146],r,17)+hlabel(85,65,'ア')+hlabel(144,132,'イ')+hrightMark(A,O,[153,146])+hrightMark(A,B,C)+hrightMark(C,D,[153,146])+hsideTicks(O,B)+hsideTicks(B,C)),subs:[hsub('アとイの面積の差を求めましょう。',r*r*HPI/12)],steps:[`AO＝${r}cm、OB＝${r/2}cmより三角形AOBは30度定規。三角形CODもこれと合同。`,'アとイに合同な三角形をそれぞれ足すと、差は中心角60°と30°のおうぎ形の差になる。',`${r}×${r}×3.14×(60−30)÷360＝${hnum(r*r*HPI/12)}cm²。`]};
},['共通部分','30度定規']);
hadd('p55','p5','確認問題2','円からレンズ形を引く',{s:4},({s})=>{
 const c=[105,90],R=67,A=[105,23],C=[105,157],B=[38,90],D=[172,90],r=67*Math.SQRT2,disks=[hcircle(B,r,'white'),hcircle(D,r,'white')];
 return {lead:`1辺${s}cmの正方形ABCDが円に内接しています。B、Dを中心としA、Cを通る円弧に囲まれたレンズ形以外をかげにしました。`,fig:hfig(hminus([hclip([disks[0]],disks[1])],hcircle(c,R,'#ddd'))+hcircle(c,R)+hshapePath([A,B,C,D],'none')+hclip([hcircle(c,R,'white')],disks.map(x=>x.replace('fill="white"','fill="none"')).join(''))+hlabel(A[0],A[1]-5,'A')+hlabel(B[0]-8,B[1]+4,'B')+hlabel(C[0]+9,C[1]+4,'C')+hlabel(D[0]+8,D[1]+4,'D')+hsideNote(A,B,s,13)),subs:[hsub('かげの面積を求めましょう。',s*s)],steps:[`円の中心Oを結ぶと、半径×半径＝${s}×${s}÷2＝${s*s/2}。`,`レンズ形は、半径${s}cmの四分円から直角二等辺三角形を引いたもの2個分。`,`円−レンズ＝${s*s/2}×3.14−(${s*s}×3.14÷4−${s*s/2})×2＝${s*s}cm²。`]};
},['面積の差']);
hadd('p56','p5','確認問題3','同じ半径の円と四分円',{area:60},({area})=>{
 const r=31.5,L=2*Math.SQRT2*r,cs=[[105,90,r],[105-L/2,90-L/2,r],[105+L/2,90-L/2,r],[105-L/2,90+L/2,r],[105+L/2,90+L/2,r]],square=`<rect x="${105-L/2}" y="${90-L/2}" width="${L}" height="${L}" fill="white"/>`;
 return {lead:`面積${area}cm²の正方形に、同じ半径の円1個と、四すみを中心とする四分円4個を入れました。円とおうぎ形は互いに接しています。`,fig:hfig(hminus(cs.map(([x,y,r])=>hcircle([x,y],r,'white')),square.replace('fill="white"','fill="#ddd"'))+hclip([square],cs.map(([x,y,r])=>hcircle([x,y],r)).join(''))+square.replace('fill="white"','fill="none"')+hlabel(105,175,`正方形 ${area}cm²`)),subs:[hsub('かげの面積の合計を求めましょう。',area*(1-HPI/4))],steps:['対角線上に半径が4本並ぶ。正方形の面積は対角線×対角線÷2。',`半径×半径＝${area}÷8＝${area/8}。円1個と四分円4個で円2個分。`,`${area}−${area/8}×3.14×2＝${hnum(area*(1-HPI/4))}cm²。`]};
},['対角線','面積の差']);
hadd('p57','p5','確認問題4','2つの三日月形の面積',{a:24,b:10,c:26},({a,b,c})=>{
 if(Math.abs(a*a+b*b-c*c)>1e-7)return null;
 return {lead:`直角三角形の3辺は${a}cm、${b}cm、${c}cmです。各辺を直径とする半円を図のように描きました。`,fig:hlunes(a,b,2),subs:[hsub('かげの三日月形2つの面積の合計を求めましょう。',a*b/2)],steps:['小さい半円2個と直角三角形を足し、大きい半円を引く。',`小さい半円の面積の和と大きい半円の面積は等しいので相殺される。残るのは直角三角形の面積。`,`${a}×${b}÷2＝${a*b/2}cm²。`]};
},['面積の差']);
// 第6節：面積の組み替え。
hadd('p61','p6','必修例題1','長方形に入った四角形',{w:15,h:12,u:3,v:4},({w,h,u,v})=>{
 const F=[0,h/3],E=[w*.6,h],G=[w*.6-u,0],H=[w,h/3+v];
 if(!(G[0]>0&&H[1]<h))return null;
 return {lead:`縦${h}cm、横${w}cmの長方形ABCDです。かげの四角形の上と下の頂点の横のずれは${u}cm、左と右の頂点の高さの差は${v}cmです。`,fig:hpolyFig({A:[0,h],B:[0,0],C:[w,0],D:[w,h],E,F,G,H,j:[w,h/3],k:[w*.6,0]},['AB','BC','CD','DA','EF','FG','GH','HE',['F','j','stroke-dasharray="3 3"'],['E','k','stroke-dasharray="3 3"']],['EFGH'],[['j','',0,0]]),subs:[hsub('かげの四角形の面積を求めましょう。',(w*h-u*v)/2)],steps:['上の頂点から下辺、左の頂点から右辺へ垂線を引く。周囲の4つの三角形を四角形の内側へ折り返す。',`周囲の三角形2組分は長方形全体と小長方形の和。(${w}×${h}＋${u}×${v})÷2＝${(w*h+u*v)/2}cm²。`,`全体から周囲を引く。${w*h}−${(w*h+u*v)/2}＝${(w*h-u*v)/2}cm²。`]};
},['折り返し','面積の分割']);
hadd('p62','p6','必修例題2','同じ四角形4つで正方形',{sum:10},({sum})=>{
 const b=sum*.6,a=sum*.4,P={B:[0,0],C:[b,0],D:[b,a],A:[(b-a)/2,(b+a)/2]};
 return {lead:`図の四角形は、AとCが直角でAB＝ADです。ア＋イ＝${sum}cmです。`,fig:hpolyFig(P,['AB','BC','CD','DA']),subs:[hsub('四角形の面積を求めましょう。',sum*sum/4)],steps:[`同じ四角形を4つ、向きを変えて並べると1辺がア＋イ＝${sum}cmの正方形になる。`,`${sum}×${sum}÷4＝${sum*sum/4}cm²。`]};
},['組み替え']);
hadd('p63','p6','必修例題3','三角形を移して二等辺を作る',{a:51,d:27},({a,d})=>{
 const x=(180-a-d)/2,t=a+x,C=[0,0],D=[1,0],A=hpolar(1,t),B=hmeet(A,hv(A,hpolar(1,180+x)),C,[-1,0]),E=hmeet(C,A,D,hv(D,hpolar(1,180-d)));
 if((a+d)%2||a<30||d<15||x<20||E[1]<=0||E[1]>=A[1])return null;
 return {lead:`B、C、Dは一直線上で、EはAC上です。AB＝DE、AC＝CD、∠BAC＝${a}°、∠CDE＝${d}°です。`,fig:hpolyFig({A,B,C,D,E},['AB','AC','BD','DE']),subs:[hsub('∠ABCを求めましょう。',x,'°')],steps:['AC＝CDで、∠ACBと∠DCEの和は180°。三角形CDEをA側へ移す。',`AB＝DEなので、頂角が${a}＋${d}＝${a+d}°の二等辺三角形ができる。`,`求める角＝(180−${a+d})÷2＝${x}°。`]};
},['組み替え','二等辺三角形']);TPL.p63.pick=r=>({a:ri(r,30,75),d:ri(r,15,55)});
hadd('p64','p6','必修例題4','5個の正方形と斜めの線',{l:5},({l})=>{
 const u=l/Math.sqrt(5),pts={A:[3*u,2*u],B:[2*u,0],U:[0,0],V:[3*u,0],W:[3*u,2*u],X:[u,2*u],Y:[u,u],Z:[0,u]};
 return {lead:`同じ大きさの正方形5個を図の形に組みました。線分AB＝${l}cmです。`,fig:hcanvas(pts,({line,map})=>['UV','VW','WX','XY','YZ','ZU','AB'].map(e=>line(...e)).join('')+[[[u,0],[u,2*u]],[[2*u,0],[2*u,2*u]],[[0,u],[3*u,u]]].map(([a,b])=>`<path d="M${map(a)} L${map(b)}"/>`).join('')),subs:[hsub('5個全体の面積を求めましょう。',l*l)],steps:['ABを対角線とする長方形を組み合わせ、ABを1辺とする大きな正方形を作る。','その正方形は小正方形3×3個分から、底辺1・高さ2の直角三角形4個分を引いた広さ。3×3−1×2÷2×4＝5個分。',`元の図形も5個分なので、面積は${l}×${l}＝${l*l}cm²。`]}},['組み替え']);
hadd('p65','p6','確認問題1','四すみの三角形を折り返す',{s:8,u:5,v:3},({s,u,v})=>{
 if(u>=s||v>=s)return null;
 const a=u*.7,i=u-a,e=v*.6,b=v-e;
 return {lead:`1辺${s}cmの正方形の各辺にA、B、C、Dを取りました。図のア＋イ＝${u}cm、ウ＋エ＝${v}cmです。`,fig:hpolyFig({A:[0,s-a],B:[b,0],C:[s,i],D:[s-e,s],U:[0,0],V:[s,0],W:[s,s],X:[0,s]},['UV','VW','WX','XU','AB','BC','CD','DA']),subs:[hsub('四角形ABCDの面積を求めましょう。',(s*s+(s-u)*(s-v))/2)],steps:['四すみの直角三角形を内側へ折り返すと、中央に長方形が残る。',`その縦は${s}−${u}＝${s-u}cm、横は${s}−${v}＝${s-v}cm。面積＝${(s-u)*(s-v)}cm²。`,`求める四角形＝(${s*s}−${(s-u)*(s-v)})÷2＋${(s-u)*(s-v)}＝${(s*s+(s-u)*(s-v))/2}cm²。`]};
},['折り返し','面積の分割']);
hadd('p66','p6','確認問題2','15度の四角形を組み替える',{l:8},({l})=>{
 const B=[0,0],D=[l,0],A=hmeet(B,hpolar(1,45),D,hv(D,hpolar(1,165))),C=hmeet(B,hpolar(1,255),D,hv(D,hpolar(1,195)));
 return {lead:`四角形ABCDでAB＝BC、∠ADB＝∠BDC＝15°、∠A＋∠C＝180°です。BD＝${l}cmとします。`,fig:hpolyFig({A,B,C,D},['AB','BC','CD','DA','BD']),subs:[hsub('四角形の面積を求めましょう。',l*l/4)],steps:['三角形ABDをBC側へ移すと、頂角150°の二等辺三角形になる。','これを組み替えると、等しい2辺がBDと同じで頂角30°の二等辺三角形になる。',`30度定規より高さは${l/2}cm。面積＝${l}×${l/2}÷2＝${l*l/4}cm²。`]}},['組み替え','30度定規']);
hadd('p67','p6','確認問題3','移動して底角を求める',{a:23,d:75},({a,d})=>{
 const x=(180-a-d)/2,E=[0,0],D=hpolar(1,x),C=hmeet(E,[1,0],D,hv(D,hpolar(1,x+180+d))),A=hv(C,[Math.hypot(D[0]-C[0],D[1]-C[1]),0]),B=hmeet(D,C,A,hv(A,hpolar(1,180-a)));
 if((a+d)%2||a<15||d<60||x<25||!(C[0]>0&&A[0]>C[0]))return null;
 return {lead:`A、C、EとD、B、Cはそれぞれ一直線上です。AB＝DE、AC＝DCで、∠BAC＝${a}°、∠CDE＝${d}°です。`,fig:hpolyFig({A,B,C,D,E},['EA','DC','AB','DE']),subs:[hsub('∠DECを求めましょう。',x,'°')],steps:['AC＝DCで、∠ACBと∠DCEの和が180°。三角形ABCをDの方へ移す。',`移した辺ABとDEが等しいので、頂角が${d}＋${a}＝${d+a}°の二等辺三角形になる。`,`求める角＝(180−${d+a})÷2＝${x}°。`]};
},['組み替え','二等辺三角形']);TPL.p67.pick=r=>({a:ri(r,15,45),d:ri(r,60,100)});
hadd('p68','p6','確認問題4','立方体を1周する最短のひも',{l:6},({l})=>({lead:`立方体の側面を1周して、同じ縦の辺の上端Aから下端Bまで最短になるようにひもをかけます。ひもの長さは${l}cmです。`,fig:hpolyFig({A:[3,3],B:[3,1],C:[2,0],D:[0,0],E:[0,2],F:[2,2],G:[1,3],H:[1,1],I:[2,1.5],J:[0,1],K:[1,1.5]},['AB','BC','CD','DE','EF','FA','AG','GE','GH','HB','CF','DH',['A','I','stroke-width="2.4"'],['I','J','stroke-width="2.4"'],['J','K','stroke-width="2.4" stroke-dasharray="3 3"'],['K','B','stroke-width="2.4" stroke-dasharray="3 3"']],[],[['F',`ひも ${l}cm`,-20,-20]]),subs:[hsub('立方体の表面積を求めましょう。',6*l*l/17,'cm²',Q(Math.round(6*l*l*100),1700))],steps:['側面を開くと、正方形4個が横に並んだ長方形。最短のひもはその対角線。','同じ長方形を組み合わせ、ひもを1辺とする正方形を作る。小正方形5×5個分から、底辺1・高さ4の直角三角形4個分を引くと17個分。',`立方体の表面積は小正方形6個分。${l}×${l}×6÷17＝${htxt(Q(Math.round(6*l*l*100),1700))}cm²。`]}),['展開図','組み替え']);
// 第7節：合同と相似。
hadd('p71','p7','必修例題1(1)(2)','直角から下ろした垂線',{h:6,c:6.5,t:2.5,a:20,b:8},({h,c,t,a,b})=>{
 if(Math.abs(c*c-h*h-t*t)>1e-7)return null;
 const r=hratio([a*a,b*b]);
 return {lead:`図1の三角形ABCはAが直角、AHは斜辺への垂線です。AH＝${h}cm、AC＝${c}cm、HC＝${t}cmです。図2もAが直角で、AB＝${a}cm、AC＝${b}cmです。`,fig:`<div class="at-figs">${hpolyFig({A:[0,h],B:[-h*h/t,0],C:[t,0],H:[0,0]},['AB','BC','CA','AH'])}${hpolyFig({A:[a*a/Math.hypot(a,b),a*b/Math.hypot(a,b)],B:[0,0],C:[Math.hypot(a,b),0],H:[a*a/Math.hypot(a,b),0]},['AB','BC','CA','AH'])}</div>`,subs:[hsub('図1のABの長さを求めましょう。',h*c/t,'cm'),{q:'図2のBH：CHを最も簡単な整数の比で答えましょう。',a:R(r),v:r}],steps:[`(1) 三角形ABC、HBA、HACは相似で、辺の比は${R(hratio([t,h,c]))}。AB：AH＝${R(hratio([c,t]))}より、AB＝${h}×${c}÷${t}＝${htxt(h*c/t)}cm。`,
 `(2) AB：AC＝${R(hratio([a,b]))}。BH：AHとAH：HCもこの比なので、AHをそろえてBH：HCを求める。`,
 `BH：AH：HC＝${R(hratio([a*a,a*b,b*b]))}より、BH：HC＝${R(r)}。`]};
},['相似比','面積比']);
hadd('p72','p7','必修例題2(1)','斜辺に沿う正方形',{a:3,b:4,c:5},({a,b,c})=>{
 if(Math.abs(a*a+b*b-c*c)>1e-7)return null;
 const s=a*b*c/(a*b+c*c),t=a*b-c*s,E=[0,t/b],F=[t/a,0],D=hv(E,[a*s/c,b*s/c]),G=hv(F,[a*s/c,b*s/c]),sq=Q(Math.round(a*b*c*1000),Math.round((a*b+c*c)*1000));
 return {lead:`3辺が${a}cm、${b}cm、${c}cmの直角三角形の中に、1辺が斜辺上にある正方形を入れました。`,fig:hpolyFig({A:[0,a],B:[0,0],C:[b,0],D,E,F,G},['AB','BC','CA','DE','EF','FG','GD']),subs:[hsub('正方形の1辺の長さを求めましょう。',s,'cm',sq)],steps:[`三角形ABCと、正方形のまわりの直角三角形は相似。辺の比は${R(hratio([a,b,c]))}。`,
 `ADを${hratio([a,b,c])[0]}個分とすると、正方形の1辺は${hratio([a,b,c])[1]}個分、GCは${hratio([a,b,c])[1]}×${hratio([a,b,c])[1]}÷${hratio([a,b,c])[0]}＝${htxt(Q(hratio([a,b,c])[1]**2,hratio([a,b,c])[0]))}個分。`,
 `ACは合わせて${htxt(Q(hratio([a,b,c])[0]**2+hratio([a,b,c])[0]*hratio([a,b,c])[1]+hratio([a,b,c])[1]**2,hratio([a,b,c])[0]))}個分で${c}cm。1個分を求め、${hratio([a,b,c])[1]}個分にする → ${htxt(sq)}cm。`]};
},['相似比']);
hadd('p73','p7','必修例題2(2)','45度に傾いた正方形',{h:4,b:6},({h,b})=>{
 const t=b*h/(2*b+h),E=[0,t],F=[t,0],D=[t,2*t],G=[2*t,t],ans=b*h/2-2*t*t-h*t/2;
 if(2*t>=b||2*t>=h)return null;
 return {lead:`直角をはさむ2辺が${h}cmと${b}cmの三角形に、辺が縦の辺となす角が45°の正方形を入れました。`,fig:hpolyFig({A:[0,h],B:[0,0],C:[b,0],D,E,F,G},['AB','BC','CA','DE','EF','FG','GD'],['DCFG']),subs:[hsub('右側のかげの面積を求めましょう。',ans)],steps:[`ABCとDFCは相似なのでDF：FC＝${R(hratio([h,b]))}。45度定規からBF＝DF÷2。`,
 `BCをこの比で分けるとFC＝${htxt(hrational(b-t))}cm、DF＝${htxt(hrational(2*t))}cm、BF＝${htxt(hrational(t))}cm。`,
 `かげは三角形DFCから正方形の右半分を引く。${htxt(hrational(b-t))}×${htxt(hrational(2*t))}÷2−${htxt(hrational(2*t))}×${htxt(hrational(t))}÷2＝${htxt(hrational(ans))}cm²。`]};
},['相似比','直角二等辺三角形']);
hadd('p74','p7','必修例題3(1)(2)','宙にある直角に補助線',{a:3,b:2},({a,b})=>{
 if(a<=b)return null;
 const P=[0,a],Q=[b,0],R=[a+b,b],C=[2*a,a+2*b],w=2*a,h=a+2*b;
 return {lead:`長方形ABCD内の三角形PQR、PRCは、それぞれQ、Rが直角の直角二等辺三角形です。AP＝${a}cm、AQ＝${b}cmです。`,fig:hpolyFig({A:[0,h],B:[0,0],C:[w,0],D:[w,h],P:[0,h-a],Q:[b,h],R:[a+b,h-b]},['AB','BC','CD','DA','PQ','QR','RP','RC','PC']),subs:[hsub('長方形ABCDの面積を求めましょう。',w*h),hsub('三角形CQRの面積を求めましょう。',(a*a+b*b)/2)],steps:[`RからADへ垂線REを引く。三角形APQとEQRは合同なのでQE＝${a}cm、ER＝${b}cm。`,`ADと平行なFGをP、Rの近くに引くと、三角形FPRとGRCが合同。FR＝GC＝${a+b}cm、FP＝GR＝${a-b}cm。`,`長方形＝(${b}＋${a+b})×(${a+b}＋${a-b})＝${w*h}cm²。`,`QRとPCは平行。等積変形より三角形CQR＝三角形PQR。面積＝(${b}＋${a})×${a+b}÷2−${a}×${b}÷2×2＝${(a*a+b*b)/2}cm²。`]};
},['合同','等積変形']);
hadd('p75','p7','確認問題1(1)(2)(3)','正三角形に垂線を順に引く',{},()=>{
 const B=[0,0],C=[8,0],A=[4,4*Math.sqrt(3)],D=[4,0],E=[1,Math.sqrt(3)],F=[1,0];
 return {lead:'正三角形ABCでAからBCへ垂線ADを引き、DからABへ垂線DE、EからBDへ垂線EFを引きました。',fig:hpolyFig({A,B,C,D,E,F},['AB','BC','CA','AD','DE','EF']),subs:[hsub('三角形BEFと相似で、大きさが異なる三角形は何個ありますか。',5,'個'),hsub('BCはBFの何倍ですか。',8,'倍'),hsub('三角形ABCの面積は三角形BEFの何倍ですか。',32,'倍')],steps:['角に印を付けると、三角形EDF、BDE、DAE、BAD、CADの5個が見つかる。','30度定規でBFを1とすると、BEは2、BDは4。BD＝DCよりBCは8。','BEFとBADの相似比は1：4、面積比は1：16。ABCはBADの2倍なので16×2＝32倍。']};
},['相似比','面積比']);TPL.p75.fixed=true;
hadd('p76','p7','確認問題2','直角三角形の中の2つの正方形',{a:11.1,b:14.8,c:18.5},({a,b,c})=>{
 if(Math.abs(a*a+b*b-c*c)>1e-7)return null;
 const h=a*b/c,s=c*h/(c+h),x=a*a/c,small=s*b/(a+b),left=s*x/h,right=left+s;
 const side=hrational(small),exact=mul(side,side);
 return {lead:`3辺が${a}cm、${b}cm、${c}cmの直角三角形に、底辺を共有する正方形を大小2つ入れました。`,fig:hpolyFig({A:[x,h],B:[0,0],C:[c,0],D:[left,s],E:[left,0],F:[right,0],G:[right,s],H:[right,small],I:[right+small,0],J:[right+small,small]},['AB','BC','CA','DE','EF','FG','GD','HF','FI','IJ','JH']),subs:[hsub('小さい正方形の面積を求めましょう。',small*small,'cm²',exact)],steps:[`三角形ABCの辺の比は${R(hratio([a,b,c]))}。ADを${hratio([a,b,c])[0]}個分、DGを${hratio([a,b,c])[2]}個分とすると、正方形のDEも${hratio([a,b,c])[2]}個分。`,
 `相似からDBは${hratio([a,b,c])[2]}×${hratio([a,b,c])[2]}÷${hratio([a,b,c])[1]}個分。ABの${a}cmをこの個数の和で割ると1個分は${htxt(hrational(a/(hratio([a,b,c])[0]+hratio([a,b,c])[2]**2/hratio([a,b,c])[1])))}cm。大きい正方形の1辺は${htxt(hrational(s))}cm。`,
 `残りの直角三角形も相似。小さい正方形の1辺＝${htxt(hrational(s))}×${hratio([a,b])[1]}÷(${hratio([a,b])[0]}＋${hratio([a,b])[1]})＝${htxt(side)}cm。`,
 `面積＝${htxt(side)}×${htxt(side)}＝${htxt(exact)}cm²。`]};
},['相似比']);
hadd('p77','p7','確認問題3','傾いた正方形の周りの面積',{u:3,v:3,t:1},({u,v,t})=>{
 if(v<=t)return null;
 const h=u+v,b=v*h/(v-t),D=[0,u],E=[t,0],F=[t+v,t],G=[v,u+t],ans=b*h/2-v*v/2-u*t/2-(v*v+t*t);
 if(Math.abs(u-v)>1e-7||b<=t+v)return null;
 return {lead:`直角三角形ABC内に傾いた正方形DEFGがあります。AD＝${v}cm、DB＝${u}cm、BE＝${t}cmです。`,fig:hpolyFig({A:[0,h],B:[0,0],C:[b,0],D,E,F,G},['AB','BC','CA','DE','EF','FG','GD'],['GCEF']),subs:[hsub('右側のかげの面積を求めましょう。',ans)],steps:[`正方形の各頂点から縦・横の辺へ垂線を引く。上の補助点をHとすると、合同な三角形からHG＝${v}cm、HD＝${t}cm、AH＝${v-t}cm。`,
 `AHGとABCは相似。BC＝${u+v}×${v}÷${v-t}＝${htxt(b)}cm。`,
 `全体から上の三角形と、正方形の左・下にできる台形2個を引く。${b}×${u+v}÷2−[${v}×${v-t}÷2＋(${u}＋${u+t})×${v}÷2＋(${u+t}＋${t})×${t}÷2]＝${htxt(ans)}cm²。`]};
},['合同','相似比']);
hadd('p78','p7','確認問題4','直角二等辺三角形を重ねる',{e:2,f:5},({e,f})=>{
 if(f<=e)return null;
 const E=[0,e],F=[f,0],D=[e,e+f],s=2*e+f;
 return {lead:`A、B、CとD、E、Fはそれぞれ直角二等辺三角形で、B、Eが直角です。EB＝${e}cm、BF＝${f}cmです。`,fig:hpolyFig({A:[0,s],B:[0,0],C:[s,0],D,E,F},['AB','BC','CA','DE','EF','FD']),subs:[hsub('三角形DEFの面積を求めましょう。',(e*e+f*f)/2)],steps:['DからABに垂線DGを引く。三角形GEDとBFEは3つの角が等しく、DE＝EFより合同。',`DG＝${e}cm、GE＝${f}cm。`,`三角形DEFは台形GDFBから合同な三角形2個を引く。(${e}＋${f})×${e+f}÷2−${e}×${f}÷2×2＝${(e*e+f*f)/2}cm²。`]};
},['合同','面積の分割']);
// 第8節：折り返す前後の合同と、直角の両側の相似。
function hfoldRect(w,e){
 const h=2*w*w*e/(w*w+e*e),fd=2*w*e*e/(w*w+e*e),af=w-fd;
 if(!(w>e&&h>e&&af>0&&af<w))return null;
 return {h,fd,af,points:{A:[0,h],B:[0,0],C:[w,0],D:[w,h],E:[w,e],F:[af,h]}};
}
hadd('p81','p8','必修例題1(1)(2)','正方形の頂点を底辺へ折る',{s:54,b:18,e:24},({s,b,e})=>{
 if(Math.abs(b*b+e*e-(s-e)**2)>1e-7)return null;
 const cf=e+s*b/(s-e+e),df=s-cf,gy=(s-b)*b/e,gap=cf-gy;
 if(!(df>0&&gy>0&&gy<cf))return null;
 const gd=s-(s-b)*(s-e)/e,ans=(df+s-e)*s/2-gd*df/2;
 return {lead:`1辺${s}cmの正方形ABCDをEFで折り、頂点AをBC上に重ねました。折った後のBA＝${b}cm、BE＝${e}cmです。元の上辺は破線で示しています。`,fig:hpolyFig({A:[b,0],B:[0,0],C:[s,0],D:[b+s*e/(s-e),s*b/(s-e)],E:[0,e],F:[s,cf],G:[s,gy],U:[0,s],V:[s,s]},['BC','CG','GF','FE','EA','AD','DF',['B','U','stroke-dasharray="3 3"'],['U','V','stroke-dasharray="3 3"'],['V','F','stroke-dasharray="3 3"']],['EAGF'],[['U','(A)',0,-7],['V','(D)',9,-7]]),subs:[hsub('折る前のDFの長さを求めましょう。',df,'cm'),hsub('紙が2枚重なる部分の面積を求めましょう。',ans)],steps:[`三角形ABEは${R(hratio([b,e,s-e]))}の直角三角形。直角の両側にある三角形GCA、FGDも相似。`,`GA＝${s-b}×${s-e}÷${e}＝${(s-b)*(s-e)/e}cm。GD＝${s}−${(s-b)*(s-e)/e}＝${s-(s-b)*(s-e)/e}cm。`,`相似比からDF＝${s-(s-b)*(s-e)/e}×${e}÷${b}＝${df}cm。`,`重なる面積は台形AEFDから三角形GFDを引く。(${df}＋${s-e})×${s}÷2−${gd}×${df}÷2＝${ans}cm²。`]};
},['相似比','合同']);
hadd('p82','p8','必修例題2(1)(2)','長方形を折って上辺に重ねる',{w:20,e:15},({w,e})=>{
 const g=hfoldRect(w,e);if(!g)return null;const r=hratio([w*w-e*e,2*e*e]);
 return {lead:`横AD＝${w}cmの長方形をBEで折り、Cを上辺AD上のFに重ねました。EF＝${e}cmです。`,fig:hpolyFig(g.points,['AB','AD','DE',['E','C','stroke-dasharray="3 3"'],['C','B','stroke-dasharray="3 3"'],'BE','BF','FE']),subs:[{q:'AF：FDを最も簡単な整数の比で求めましょう。',a:R(r),v:r},hsub('長方形ABCDの面積を求めましょう。',w*g.h)],steps:[`FCとBEの交点をGとする。直角三角形GBCとGCEの相似比は${w}：${e}。面積比は${R(hratio([w*w,e*e]))}。`,`四角形BCEF＝${w}×${e}＝${w*e}cm²。三角形CEFは${w*e}×${e*e}÷(${w*w}＋${e*e})＝${htxt(hrational(e*g.fd/2))}cm²。`,`FD＝${htxt(hrational(e*g.fd/2))}×2÷${e}＝${htxt(hrational(g.fd))}cm、AF＝${w}−${htxt(hrational(g.fd))}＝${htxt(hrational(g.af))}cm。AF：FD＝${R(r)}。`,`三角形ABFとDFEの相似比からAB＝${htxt(hrational(g.fd))}×${w}÷${e}＝${htxt(hrational(g.h))}cm。面積＝${w}×${htxt(hrational(g.h))}＝${hnum(w*g.h)}cm²。`]};
},['相似比','面積比']);
hadd('p83','p8','確認問題1(1)(2)','頂点を上辺の中点へ折る',{s:24,f:15},({s,f})=>{
 const dc=Math.sqrt(f*f-s*s/4),ag=(s/2)**2/dc,gc=f*s/(2*dc),be=(s-gc)*dc/(s/2),ans=(be+f)*s/2-(s-gc)*be/2;
 if(Math.abs(dc*10-Math.round(dc*10))>1e-7||Math.abs(f-5*s/8)>1e-7||!(be>0&&be<s&&ag<s&&f<s))return null;
 const C=[s/2,s],F=[s,f],E=[0,be],G=[0,ag],B=hreflect([0,0],E,F);
 return {lead:`1辺${s}cmの正方形をEFで折り、CをADの中点へ重ねました。折った後のCF＝${f}cmです。`,fig:hpolyFig({A:[0,s],B,C,D:[s,s],E,F,G:[0,s-ag],U:[0,0],V:[s,0]},['AD','DF','FC','CG','GB','BE','EF','AG',['G','U','stroke-dasharray="3 3"'],['U','V','stroke-dasharray="3 3"'],['V','F','stroke-dasharray="3 3"']],['EFCG'],[['U','(B)',-8,12],['V','(C)',8,12]]),subs:[hsub('折る前のBEの長さを求めましょう。',be,'cm'),hsub('紙が重なる部分の面積を求めましょう。',ans)],steps:[`三角形DCFではDC＝${s/2}cm、DF＝${hnum(dc)}cm、CF＝${f}cm。辺の比は${R(hratio([Math.round(dc*10),Math.round(s*5),Math.round(f*10)]))}。`,`三角形AGCとDCFは相似。AG＝${hnum(ag)}cm、GC＝${hnum(gc)}cm。BG＝${s}−${hnum(gc)}＝${hnum(s-gc)}cm。`,`三角形BGEも相似なのでBE＝${hnum(s-gc)}×${hnum(dc)}÷${s/2}＝${hnum(be)}cm。`,`重なる面積は台形BEFCから三角形BGEを引く。(${hnum(be)}＋${f})×${s}÷2−${hnum(be)}×${hnum(s-gc)}÷2＝${hnum(ans)}cm²。`]};
},['相似比','合同']);
hadd('p84','p8','確認問題2','直角三角形を折って残る部分',{a:3,b:4,c:5},({a,b,c})=>{
 if(Math.abs(a*a+b*b-c*c)>1e-7)return null;
 const A=[0,0],B=[a,0],C=[a,b],P=[a*a/c,a*b/c],D=[a,a*b/(a+c)],ans=a*b/2*((c-a)/b)**2;
 return {lead:`3辺が${a}cm、${b}cm、${c}cmの直角三角形ABCをADで折り、BをCA上に重ねました。`,fig:`<div class="at-figs">${hpolyFig({A,B,C,D},['AB','BC','CA',['A','D','stroke-dasharray="3 3"']])}${hpolyFig({A,C,D,e:P},['CA','CD','AD','De'],['eDC'],[['e','B′',-9,-7]])}</div>`,subs:[hsub('紙が重ならずに残る三角形の面積を求めましょう。',ans)],steps:[`折ったBをB′とするとAB′＝${a}cm、B′C＝${c}−${a}＝${c-a}cm。`,`ABCとDB′Cは相似。対応する辺の比は${R(hratio([b,c-a]))}、面積比は${R(hratio([b*b,(c-a)**2]))}。`,`残る三角形の面積＝${a}×${b}÷2×${(c-a)**2}÷${b*b}＝${hnum(ans)}cm²。`]};
},['相似比','面積比']);
hadd('p85','p8','確認問題3','折り返しの面積比から長方形',{w:12,e:8},({w,e})=>{
 const g=hfoldRect(w,e);if(!g)return null;const r=hratio([w,e]),exact=Q(Math.round(2*w*w*w*e*1000),Math.round((w*w+e*e)*1000));
 return {lead:`横BC＝${w}cmの長方形をBEで折り、Cを上辺AD上のFへ重ねました。EF＝${e}cmです。`,fig:hpolyFig(g.points,['AB','AD','DE',['E','C','stroke-dasharray="3 3"'],['C','B','stroke-dasharray="3 3"'],'BE','BF','FE']),subs:[hsub('長方形ABCDの面積を求めましょう。',w*g.h,'cm²',exact)],steps:[`FCとBEの交点をGとする。FBGとFGEは相似で、相似比は${R(r)}。面積比は${r[0]**2}：${r[1]**2}。`,'折り返しによりFBGとCBG、FGEとCGEはそれぞれ合同なので、面積も等しい。底辺BCが共通の三角形FBCとEBCを比べる。',`面積比＝${R(hratio([2*r[0]**2,r[0]**2+r[1]**2]))}だから、高さAB：ECもこの比。`,`AB＝${e}×${2*r[0]**2}÷${r[0]**2+r[1]**2}＝${htxt(Q(Math.round(g.h*(w*w+e*e)*1000),Math.round((w*w+e*e)*1000)))}cm。面積＝${htxt(exact)}cm²。`]};
},['相似比','面積比']);

// 第9節：平行線の連比、砂時計形、直角三角形の相似。
const h9ratioSub=(q,r)=>({q:q.replace(/。$/,'')+'（最も簡単な整数の比）。',a:R(r),v:r});
const h9smallRatio=r=>r.every(n=>n<=12)&&r.reduce((a,b)=>a+b,0)<=20;
hadd('p9a','p9','必修例題1(1)(2)','平行線で分けた三角形と台形',{a:3,b:2,c:7,d:3},({a,b,c,d})=>{
 const AF=d*(a+b),AD=a*(c+d),DB=b*(c+d),FD=AD-AF,BF=c*(a+b);
 if(FD<=0)return null;
 const r=hratio([AF,FD,DB]),t=hratio([AD,BF,FD]),ar=hratio([t[0]**2-t[2]**2,t[1]**2-t[2]**2]);
 if(!h9smallRatio(r)||!h9smallRatio(t))return null;
 const A=[11,15],B=[0,0],C=[16,0],D=hm(A,b/(a+b)),E=hv(hm(A,b/(a+b)),hm(C,a/(a+b))),F=hm(A,c/(c+d)),G=hm(C,c/(c+d)),H=hmeet(D,E,F,G);
 return {lead:`ACとFG、BCとDEはそれぞれ平行です。AE：EC＝${R(hratio([a,b]))}、BG：GC＝${R(hratio([c,d]))}です。`,fig:hpolyFig({A,B,C,D,E,F,G,H},['AB','BC','CA','DE','FG']),subs:[h9ratioSub('AF：FD：DBを求めましょう。',r),h9ratioSub('台形AFHEと台形DBGHの面積比を求めましょう。',ar)],steps:[`DEとBCが平行なのでAD：DB＝${R(hratio([a,b]))}。FGとACが平行なのでBF：FA＝${R(hratio([c,d]))}。`,`AB全体の比をそろえると、AF：FD：DB＝${R(r)}。`,`三角形ADE、FBG、FDHは相似で、相似比AD：FB：FD＝${R(t)}。面積比は${R(t.map(x=>x*x))}。`,`共通の三角形FDHを引くと、台形の面積比は(${t[0]**2}−${t[2]**2})：(${t[1]**2}−${t[2]**2})＝${R(ar)}。`]};
},['平行線','相似比','連比','面積比']);
hadd('p9b','p9','必修例題2(1)(2)(3)','正方形3個と砂時計形',{s:6},({s})=>{
 const ie=Q(s,3),hi=Q(2*s,3),kf=Q(2*s,3),lf=Q(s,2),kl=Q(s,6),height=Q(s,5),trap=Q(s*s,2),small=Q(s*s,60),ans=sub(trap,small);
 const P={A:[0,s],B:[0,0],H:[s,s],E:[s,0],G:[2*s,s],F:[2*s,0],D:[3*s,s],C:[3*s,0],I:[s,s/3],J:[9*s/5,3*s/5],K:[2*s,2*s/3],L:[2*s,s/2]};
 return {lead:`正方形ABEH、HEFG、GFCDは、どれも1辺${s}cmです。BDとHE、HC、GFの交点を順にI、J、K、HCとGFの交点をLとします。`,fig:hpolyFig(P,['AD','DC','CB','BA','HE','GF','BD','HC','BH']),subs:[hsub('HIの長さを求めましょう。',hi,'cm'),hsub('KLの長さを求めましょう。',kl,'cm'),hsub('五角形JIEFLの面積を求めましょう。',ans)],steps:[`(1) 直角三角形DBCとIBEは相似比3：1。IE＝${s}÷3＝${htxt(ie)}cm、HI＝${s}−${htxt(ie)}＝${htxt(hi)}cm。`,`(2) DBCとKBFは相似比3：2なのでKF＝${htxt(kf)}cm。HECとLFCは相似比2：1なのでLF＝${htxt(lf)}cm、KL＝${htxt(kf)}−${htxt(lf)}＝${htxt(kl)}cm。`,`(3) 台形IEFKの面積は(${htxt(ie)}＋${htxt(kf)})×${s}÷2＝${htxt(trap)}cm²。`,`砂時計形の三角形HIJとKLJは相似比4：1。JからKLへの高さは${s}÷5＝${htxt(height)}cm、三角形KJLの面積は${htxt(kl)}×${htxt(height)}÷2＝${htxt(small)}cm²。`,`求める五角形は台形から三角形を引いて、${htxt(trap)}−${htxt(small)}＝${htxt(ans)}cm²。`]};
},['相似比','砂時計形','台形の面積']);
hadd('p9c','p9','必修例題3','直角二等辺三角形と連比',{a:6,b:8,d:9,f:4,e:9},({a,b,d,f,e})=>{
 if(d!==e||f>=b||f>=e||!h9smallRatio(hratio([a,a,b])))return null;
 const r=hratio([a,b]),chain=hratio([a,a,b]),height=Q(f*a,a+b),ans=mul(Q(f,2),height),A=[0,a],B=[0,0],C=[b,0],F=[b-f,0],E=[b-f+e,0],D=[E[0],d],G=hmeet(A,C,F,D);
 return {lead:`三角形ABCはBが直角の直角三角形、三角形DEFはEが直角の直角二等辺三角形です。AB＝${a}cm、BC＝${b}cm、DE＝${d}cm、FC＝${f}cmです。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BE','CA','DE','DF'],['GFC']),subs:[hsub('かげの三角形GFCの面積を求めましょう。',ans)],steps:['GからBEに垂線GHを引き、かげを三角形GFHとGHCに分ける。',`GFHとDFEは相似で、ともに直角二等辺三角形だからGH：FH＝1：1。GHCとABCも相似なのでGH：HC＝${R(r)}。`,`GHをそろえるとFH：GH：HC＝${R(chain)}。FC＝${f}cmより、GH＝${f}×${chain[1]}÷(${chain[0]}＋${chain[2]})＝${htxt(height)}cm。`,`面積＝${f}×${htxt(height)}÷2＝${htxt(ans)}cm²。`]};
},['相似比','連比','直角二等辺三角形']);
hadd('p9d','p9','確認問題1(1)(2)','平行線と2つの台形の面積比',{a:5,b:3,c:1,d:3},({a,b,c,d})=>{
 const AF=a*(c+d),AG=c*(a+b),FC=b*(c+d),GF=AF-AG,GC=d*(a+b);if(GF<=0)return null;
 const r=hratio([AG,GF,FC]),t=hratio([AF,GC,GF]),ar=hratio([t[0]**2-t[2]**2,t[1]**2-t[2]**2]);
 if(!h9smallRatio(r)||!h9smallRatio(t))return null;
 const A=[10,15],B=[0,0],C=[16,0],D=hm(A,b/(a+b)),F=hv(hm(A,b/(a+b)),hm(C,a/(a+b))),E=hm(C,c/(c+d)),G=hv(hm(A,d/(c+d)),hm(C,c/(c+d))),H=hmeet(D,F,E,G);
 return {lead:`ABとGE、BCとDFはそれぞれ平行です。AD：DB＝${R(hratio([a,b]))}、BE：EC＝${R(hratio([c,d]))}です。`,fig:hpolyFig({A,B,C,D,E,F,G,H},['AB','BC','CA','DF','EG']),subs:[h9ratioSub('AG：GF：FCを求めましょう。',r),h9ratioSub('台形ADHGと台形HECFの面積比を求めましょう。',ar)],steps:[`DFとBCが平行なのでAF：FC＝${R(hratio([a,b]))}。GEとABが平行なのでAG：GC＝${R(hratio([c,d]))}。`,`AC全体の比をそろえると、AG：GF：FC＝${R(r)}。`,`三角形ADF、GEC、GHFは相似で、相似比AF：GC：GF＝${R(t)}。面積比は${R(t.map(x=>x*x))}。`,`共通の三角形GHFを引くと、台形の面積比は(${t[0]**2}−${t[2]**2})：(${t[1]**2}−${t[2]**2})＝${R(ar)}。`]};
},['平行線','相似比','連比','面積比']);
hadd('p9e','p9','確認問題2(1)(2)(3)','正方形4個と砂時計形',{s:12},({s})=>{
 const lo=Q(s,6),pn=Q(5*s,12),of=Q(s,3),pg=Q(2*s,3),ng=Q(s,4),io=Q(2*s,3),hp=Q(s,3),trap=Q(s*s,2),height=Q(2*s,7),small=Q(s*s,42),ans=sub(trap,small);
 const P={A:[0,s],B:[0,0],J:[s,s],E:[s,0],I:[2*s,s],F:[2*s,0],H:[3*s,s],G:[3*s,0],D:[4*s,s],C:[4*s,0],K:[s,3*s/4],L:[2*s,s/2],M:[16*s/7,3*s/7],N:[3*s,s/4],O:[2*s,s/3],P:[3*s,2*s/3]};
 return {lead:`正方形ABEJ、JEFI、IFGH、HGCDは、どれも1辺${s}cmです。ACとJE、IF、ED、HGの交点を順にK、L、M、N、EDとIF、HGの交点をO、Pとします。`,fig:hpolyFig(P,['AD','DC','CB','BA','JE','IF','HG','AC','ED','AE']),subs:[hsub('LOの長さを求めましょう。',lo,'cm'),hsub('PNの長さを求めましょう。',pn,'cm'),hsub('五角形ILMPHの面積を求めましょう。',ans)],steps:[`(1) 対角線ACよりIL＝${htxt(Q(s,2))}cm。三角形DECとOEFは相似比3：1なのでOF＝${s}÷3＝${htxt(of)}cm、LO＝${s}−(${htxt(Q(s,2))}＋${htxt(of)})＝${htxt(lo)}cm。`,`(2) DECとPEGは相似比3：2なのでPG＝${htxt(pg)}cm。ABCとNGCは相似比4：1なのでNG＝${htxt(ng)}cm、PN＝${htxt(pg)}−${htxt(ng)}＝${htxt(pn)}cm。`,`(3) IO＝${htxt(io)}cm、HP＝${htxt(hp)}cmだから、台形IOPHの面積＝(${htxt(io)}＋${htxt(hp)})×${s}÷2＝${htxt(trap)}cm²。`,`砂時計形の三角形LOMとPNMは相似比2：5。MからLOへの高さ＝${s}×2÷7＝${htxt(height)}cm、三角形LOMの面積＝${htxt(lo)}×${htxt(height)}÷2＝${htxt(small)}cm²。`,`五角形の面積＝${htxt(trap)}−${htxt(small)}＝${htxt(ans)}cm²。`]};
},['相似比','砂時計形','台形の面積']);
hadd('p9f','p9','確認問題3','直角二等辺三角形側から連比',{a:9,b:9,d:6,f:6,e:9},({a,b,d,f,e})=>{
 if(a!==b||f>=b||f>=e||!h9smallRatio(hratio([e,d,d])))return null;
 const r=hratio([d,e]),chain=hratio([e,d,d]),height=Q(f*d,d+e),ans=mul(Q(f,2),height),A=[0,a],B=[0,0],C=[b,0],F=[b-f,0],E=[b-f+e,0],D=[E[0],d],G=hmeet(A,C,F,D);
 return {lead:`三角形ABCはBが直角の直角二等辺三角形、三角形DEFはEが直角です。AB＝${a}cm、DE＝${d}cm、FE＝${e}cm、FC＝${f}cmです。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BE','CA','DE','DF'],['GFC']),subs:[hsub('かげの三角形GFCの面積を求めましょう。',ans)],steps:['GからBEへ垂線GHを引き、かげを三角形GFHとGHCに分ける。',`GHCとABCは相似で、ともに直角二等辺三角形だからGH：HC＝1：1。GFHとDFEも相似なのでGH：FH＝${R(r)}。`,`GHをそろえるとFH：GH：HC＝${R(chain)}。GH＝${f}×${chain[1]}÷(${chain[0]}＋${chain[2]})＝${htxt(height)}cm。`,`面積＝${f}×${htxt(height)}÷2＝${htxt(ans)}cm²。`]};
},['相似比','連比','直角二等辺三角形']);

// 第10節以降は図幅を縦横比に合わせ、小問ごとに答えの分母を制限する。
const hnewCode=code=>/^p1[0-6][a-z]$/.test(code);
const hpart=(a,b,n,d)=>hv(a,hm(hv(b,hm(a,-1)),n/d));
const harea=ps=>Math.abs(ps.reduce((s,p,i)=>s+hcross(p,ps[(i+1)%ps.length]),0))/2;
function hregions(P,edges,fills=[],regions=[]){
 const points={...P},notes=[];
 regions.forEach(([ns,label],i)=>{const k='r'+i;points[k]=hm([...ns].reduce((a,k)=>hv(a,P[k]),[0,0]),1/ns.length);notes.push([k,label,0,0,false]);});
 return hpolyFig(points,edges,fills,notes);
}
const hqsub=(q,v,u='cm²')=>hsub(q,v,u);
const hhexSub=(q,v,u='倍')=>({q,v:val(v),a:qH(v)+u,frac:true});
function h10nested(code,g){
 const {a,b,c,d,e,f,area}=g,confirm=code==='p10d';
 const r1=confirm?Q(b,a+b):Q(b,a+b),r2=confirm?mul(r1,Q(c,c+d)):mul(r1,Q(c,c+d)),r3=mul(r2,Q(confirm?f:e,e+f)),whole=div(area,r3),target=mul(whole,Q(confirm?a:b,a+b));
 const A=[5,13],B=[0,0],C=[15,0],D=confirm?hpart(A,B,a,a+b):hpart(B,C,a,a+b),E=confirm?hpart(C,D,c,c+d):hpart(A,C,c,c+d),F=confirm?hpart(B,E,e,e+f):hpart(A,D,e,e+f);
 return{lead:confirm?`AD：DB＝${a}：${b}、CE：ED＝${c}：${d}、BF：FE＝${e}：${f}で、三角形CEFの面積は${area}cm²です。`:`BD：DC＝${a}：${b}、AE：EC＝${c}：${d}、AF：FD＝${e}：${f}で、三角形AEFの面積は${area}cm²です。`,fig:hpolyFig({A,B,C,D,E,F},confirm?['AB','BC','CA','DC','BE','FC']:['AB','BC','CA','AD','DE','EF']),subs:[hqsub(`三角形${confirm?'CEF':'AEF'}の面積はABCの何倍ですか。`,r3,'倍'),hqsub('三角形ADCの面積を求めましょう。',target)],steps:[`ABCの面積を1とする。同じ高さの三角形の面積比は底辺比に等しいので、${confirm?'BDC':'ADC'}の面積は${b}÷(${a}＋${b})＝${htxt(r1)}。`,`次に${confirm?'CBE':'ADE'}は${htxt(r1)}×${c}÷(${c}＋${d})＝${htxt(r2)}。${confirm?'CEF':'AEF'}はさらに${confirm?f:e}÷${e+f}倍なので、${htxt(r3)}倍。`,`ABCの面積＝${area}÷${htxt(r3)}＝${htxt(whole)}cm²。ADCはその${confirm?a:b}÷${a+b}倍だから${htxt(target)}cm²。`]};
}
hadd('p10a','p10','必修例題1(1)(2)','底辺比を順にかける',{a:3,b:5,c:3,d:2,e:2,f:3,area:12},g=>h10nested('p10a',g),['底辺の比','面積比']);
hadd('p10b','p10','必修例題2(1)(2)','5つの面積から線分の比',{a:1,b:2,c:3,d:4,e:5},({a,b,c,d,e})=>{
 const S=a+b+c+d+e,T=S-e,U=a+b+c,A=[12,11],B=[0,0],C=[18,0],G=[18*T/S,0],E=[18*T/S*(a+b)/U,0],F=hm(A,U/T),D=hm(F,a/(a+b)),r=hratio([d*(a+b),b*U]),s=hratio([T*(a+b),T*c,e*U]);
 return{lead:`図の5つの三角形の面積比は、左から${[a,b,c,d,e].join('：')}です。`,fig:hregions({A,B,C,D,E,F,G},['AB','BC','CA','DE','EF','FG','AG'],[],[['BDE',String(a)],['DFE',String(b)],['FEG',String(c)],['AFG',String(d)],['AGC',String(e)]]),subs:[h9ratioSub('AF：FDを求めましょう。',r),h9ratioSub('BE：EG：GCを求めましょう。',s)],steps:[`三角形ABGに注目するとAF：FB＝${d}：${U}。三角形BEFではFD：DB＝${b}：${a}。`,`FB全体の比をそろえるとAF：FD＝${R(r)}。`,`三角形ABCではBG：GC＝${T}：${e}。FBGではBE：EG＝${a+b}：${c}。BGをそろえるとBE：EG：GC＝${R(s)}。`]};
},['底辺の比','連比']);
hadd('p10c','p10','必修例題3','平行四辺形の平行な切り口',{a:3,b:4,c:5},({a,b,c})=>{
 const total=a+b+c,bc=Q(total,2),fg=Q(b,2),gc=sub(bc,add(a,fg));if(val(gc)<=0)return null;
 const B=[0,0],C=[val(bc),0],A=[1.5,5],D=[1.5+val(bc),5],F=[a,0],G=[a+val(fg),0],E=[A[0]+val(fg),5],r=hratio([a,val(fg),val(gc)]);
 return{lead:`平行四辺形ABCDを、平行なAFとEGで3つに分けました。㋐：㋑：㋒の面積比は${a}：${b}：${c}です。`,fig:hregions({A,B,C,D,E,F,G},['AB','BC','CD','DA','AF','EG'],[],[['ABF','㋐'],['AEGF','㋑'],['EDCG','㋒']]),subs:[h9ratioSub('BF：FG：GCを求めましょう。',r)],steps:[`高さが等しいので、面積比はBF：(AE＋FG)：(ED＋GC)＝${a}：${b}：${c}。`,`BFを${a}個分とすると、AE＝FG＝${htxt(fg)}個分。AD＝BCは${htxt(bc)}個分。`,`GC＝${htxt(bc)}−(${a}＋${htxt(fg)})＝${htxt(gc)}個分。BF：FG：GC＝${R(r)}。`]};
},['台形の面積','平行線','比']);
hadd('p10d','p10','確認問題1(1)(2)','底辺の比で小三角形から戻す',{a:5,b:7,c:5,d:2,e:2,f:3,area:25},g=>h10nested('p10d',g),['底辺の比','面積比']);
hadd('p10e','p10','確認問題2','4つの面積から辺の3区間',{a:1,b:2,c:3,d:4},({a,b,c,d})=>{
 const S=a+b+c+d,T=b+c+d,r=hratio([T*d,T*c,a*(c+d)]),A=[12,12],B=[0,0],C=[18,0],E=hm(A,T/S),D=hm(E,d/(c+d)),F=[18*(c+d)/T,0];
 return{lead:`図の㋐、㋑、㋒、㋓の面積比は${a}：${b}：${c}：${d}です。AB上の3区間をBから順にx、y、zとします。`,fig:hregions({A,B,C,D,E,F},['AB','BC','CA','DF','EF','EC'],[],[['EAC','㋐'],['EFC','㋑'],['DEF','㋒'],['BDF','㋓']]),subs:[h9ratioSub('x：y：zを求めましょう。',r)],steps:[`三角形ABCでAE：EB＝${a}：${T}。三角形EBFでED：DB＝${c}：${d}。`,`EBを共通の個数にそろえ、DB：DE：EAを並べる。`,`x：y：z＝${R(r)}。`]};
},['底辺の比','連比']);
hadd('p10f','p10','確認問題3','等積の三角形6個',{l:2},({l})=>{
 const bc=Q(24*l,5),A=[val(bc)*.72,val(bc)*.78],B=[0,0],C=[val(bc),0],H=hm(C,5/6),G=hm(H,3/4),F=hm(G,.5),D=hm(A,2/5),E=hm(D,2/3),ans=Q(4*l,5);
 return{lead:`三角形ABCを、面積が等しい6つの三角形に分けました。同じ○の部分はすべて等しい面積で、GH＝${l}cmです。`,fig:hregions({A,B,C,D,E,F,G,H},['AB','BC','CA','EF','EG','DG','DH','AH'],[],['BEF','EFG','EDG','DGH','DAH','AHC'].map(ns=>[ns,'○'])),subs:[hqsub('HCの長さを求めましょう。',ans,'cm')],steps:['BC全体を1とする。三角形ABCでBH：HC＝5：1なのでBHは5/6。','三角形DBHでBG：GH＝3：1。GHはBC全体の5/6×1/4＝5/24。',`BC＝${l}÷${htxt(Q(5,24))}＝${htxt(bc)}cm。HC＝${htxt(bc)}÷6＝${htxt(ans)}cm。`]};
},['等積','底辺の比']);
hadd('p10g','p10','確認問題4(1)(2)(3)','台形を平行線で分ける',{u:20,v:28,p:8,a:5,b:3},({u,v,p,a,b})=>{
 if(u>=v||p>=u||(u+v)*a>=2*u*(a+b)||u+v>=4*u)return null;const total=u+v,r=hratio([2*p,total-2*p]),equal=Q(total,4),ans=Q(total*a,2*(a+b)),h=u*.65,A=[(v-u)/2,h],B=[0,0],C=[v,0],D=[(v+u)/2,h],P=hv(A,[p,0]),Qp=[p,0];
 return{lead:`AB＝DCの台形で、AD＝${u}cm、BC＝${v}cmです。ABに平行なPQで左の㋐と右の㋑に分けます。`,fig:hregions({A,B,C,D,P,Q:Qp},['AB','BC','CD','DA','PQ'],[],[['ABQP','㋐'],['PQCD','㋑']]),subs:[h9ratioSub(`AP＝${p}cmのとき、㋐：㋑の面積比を求めましょう。`,r),hqsub('㋐と㋑の面積が等しいときのAPを求めましょう。',equal,'cm'),hqsub(`㋐：㋑＝${a}：${b}のときのAPを求めましょう。`,ans,'cm')],steps:['㋐と㋑は高さが同じなので、面積比は(AP＋BQ)：(PD＋QC)。平行四辺形ABQPよりAP＝BQ。',`(1) AP＋BQ＝${2*p}cm、残りは${total-2*p}cm。面積比＝${R(r)}。`,`(2) 等面積ならAP＋BQ＝${total}÷2＝${total/2}cm。AP＝${htxt(equal)}cm。`,`(3) AP＋BQ＝${total}×${a}÷${a+b}＝${htxt(Q(total*a,a+b))}cm。半分にしてAP＝${htxt(ans)}cm。`]};
},['平行線','台形の面積','比']);

hadd('p11a','p11','必修例題1(1)(2)','一角を共有する三角形の面積',{a:3,b:1,c:5,d:3,e:2,f:1,area:20,small:10},({a,b,c,d,e,f,area,small})=>{
 const fraction=mul(Q(e,e+f),Q(d,c+d)),whole=div(area,fraction),ag=div(Q(small),mul(whole,Q(a,a+b))),af=Q(f,e+f);if(val(ag)>=val(af))return null;
 const r=ratio([ag,sub(af,ag)]),A=[5,13],B=[0,0],C=[15,0],D=hpart(A,B,a,a+b),E=hpart(B,C,c,c+d),F=hpart(A,C,f,e+f),G=hpart(A,C,ag.n,ag.d);
 return{lead:`AD：DB＝${a}：${b}、BE：EC＝${c}：${d}、CF：FA＝${e}：${f}です。三角形CEFの面積は${area}cm²です。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CA','DG','EF']),subs:[hqsub('三角形ABCの面積を求めましょう。',whole),h9ratioSub(`三角形ADGの面積が${small}cm²のとき、AG：GFを求めましょう。`,r)],steps:[`ABCの面積を1とする。CEFはCF：CAとCE：CBをかけて${e}÷${e+f}×${d}÷${c+d}＝${htxt(fraction)}。`,`ABC＝${area}÷${htxt(fraction)}＝${htxt(whole)}cm²。`,`ADGとABCは角Aを共有する。AD：AB＝${a}：${a+b}なので、AGはACの${htxt(ag)}倍。`,`AFはACの${htxt(af)}倍。AGとGFに分けるとAG：GF＝${R(r)}。`]};
},['隣辺比','面積比','連比']);
hadd('p11b','p11','必修例題2(1)(2)','3辺を延長した三角形',{a:3,b:2,c:1,area:30},({a,b,c,area})=>{
 const ade=a*(b+1),dcf=(a+1)*c,bef=b*(c+1),total=1+ade+dcf+bef,ans=Q(area*ade,total),A=[3,6],B=[0,0],C=[7,0],D=hv(A,hm(hv(A,hm(C,-1)),a)),E=hv(B,hm(hv(B,hm(A,-1)),b)),F=hv(C,hm(hv(C,hm(B,-1)),c));
 return{lead:`三角形ABCの辺を延長し、C、A、DとA、B、EとB、C、Fがそれぞれ一直線になるようにしました。CA：AD＝1：${a}、AB：BE＝1：${b}、BC：CF＝1：${c}です。`,fig:hpolyFig({A,B,C,D,E,F},['DE','EF','FD','DC','AE','BF']),subs:[hqsub('三角形ADEの面積はABCの何倍ですか。',ade,'倍'),hqsub(`三角形DEFの面積が${area}cm²のとき、ADEの面積を求めましょう。`,ans)],steps:[`三角形ADEとABCの底辺比は${b+1}：1、高さ比は${a}：1。面積比は${ade}：1なので${ade}倍。`,`同じようにDCFはABCの${dcf}倍、BEFは${bef}倍。DEF全体はABCの1＋${ade}＋${dcf}＋${bef}＝${total}倍。`,`ADEの面積＝${area}×${ade}÷${total}＝${htxt(ans)}cm²。`]};
},['底辺の比','高さの比','隣辺比']);
hadd('p11c','p11','必修例題3(1)(2)','正方形の周囲の面積から中央へ',{a:5,b:3,u:40,v:28},({a,b,u,v})=>{
 const whole=Q(2*u*(a+b),a),fc=div(2*v,whole);if(val(fc)>=1)return null;const df=sub(1,fc),r=ratio([df,fc]),corner=mul(mul(whole,Q(b,a+b)),div(df,2)),ans=sub(sub(sub(whole,u),v),corner),A=[0,10],B=[0,0],C=[10,0],D=[10,10],E=[10*a/(a+b),10],F=[10,10*val(fc)];
 return{lead:`正方形ABCDでAE：ED＝${a}：${b}です。三角形ABEの面積は${u}cm²、三角形BCFは${v}cm²です。`,fig:hpolyFig({A,B,C,D,E,F},['AB','BC','CD','DA','BE','EF','BF']),subs:[h9ratioSub('DF：FCを求めましょう。',r),hqsub('三角形EBFの面積を求めましょう。',ans)],steps:[`ABE：BCF＝${R(hratio([u,v]))}、底辺AE：BC＝${a}：${a+b}。面積比を底辺比で割るとAB：FC＝${R(ratio([Q(1),fc]))}、DF：FC＝${R(r)}。`,
`正方形の1辺を仮に${2*(a+b)}とすると、AE＝${2*a}、ED＝${2*b}。仮の面積は正方形が${4*(a+b)**2}、ABEが${2*(a+b)}×${2*a}÷2＝${2*a*(a+b)}。`,
`BCF＝${2*a*(a+b)}×${v}÷${u}＝${htxt(Q(2*a*(a+b)*v,u))}。FC＝${htxt(Q(2*a*(a+b)*v,u))}×2÷${2*(a+b)}＝${htxt(Q(2*a*v,u))}。`,
`DF＝${2*(a+b)}−${htxt(Q(2*a*v,u))}＝${htxt(sub(2*(a+b),Q(2*a*v,u)))}なので、DEF＝${2*b}×${htxt(sub(2*(a+b),Q(2*a*v,u)))}÷2＝${htxt(mul(corner,Q(2*a*(a+b),u)))}。`,
`仮のEBF＝${4*(a+b)**2}−(${2*a*(a+b)}＋${htxt(Q(2*a*(a+b)*v,u))}＋${htxt(mul(corner,Q(2*a*(a+b),u)))})＝${htxt(mul(ans,Q(2*a*(a+b),u)))}。実際のEBF＝${htxt(mul(ans,Q(2*a*(a+b),u)))}×${u}÷${2*a*(a+b)}＝${htxt(ans)}cm²。`]};
},['底辺の比','高さの比','面積の差']);
hadd('p11d','p11','確認問題1(1)(2)','直角三角形の面積を分ける',{a:6,b:8,c:10,d:4,e:3.5,u:7,v:8},({a,b,c,d,e,u,v})=>{
 if(d>=a||e>=a||a*a+b*b!==c*c)return null;const ae1=Q(c*a,2*d),ec=sub(c,ae1),ae2=Q(c*a*u,e*(u+v));if(val(ec)<=0||val(ae2)>=c)return null;
 const fig=(ad,ae)=>hregions({A:[0,a],B:[0,0],C:[b,0],D:[0,a-ad],E:hpart([0,a],[b,0],val(ae),c)},['AB','BC','CA','DE'],[],[['ADE','㋐'],['DBCE','㋑']]);
 return{lead:`図1・図2はAB＝${a}cm、BC＝${b}cm、AC＝${c}cmの直角三角形です。DEで上の㋐と下の㋑に分けます。`,fig:`<div class="at-figs">${fig(d,ae1)}${fig(e,ae2)}</div>`,subs:[hqsub(`図1でAD＝${d}cm、㋐と㋑が等面積のときのECを求めましょう。`,ec,'cm'),hqsub(`図2でAD＝${e}cm、㋐：㋑＝${u}：${v}のときのAEを求めましょう。`,ae2,'cm')],steps:[`(1) ADE：ABC＝1：2、AD：AB＝${R(hratio([d,a]))}。底辺比で面積比を割るとAE：AC＝${R(ratio([ae1,Q(c)]))}。`,`EC＝${c}−${htxt(ae1)}＝${htxt(ec)}cm。`,`(2) ADE：ABC＝${u}：${u+v}、AD：AB＝${R(hratio([e,a]))}。面積比を底辺比で割るとAE：AC＝${R(ratio([ae2,Q(c)]))}。`,`AE＝${htxt(ae2)}cm。`]};
},['隣辺比','面積比']);
hadd('p11e','p11','確認問題2(1)(2)','辺を整数倍に延長する',{a:3,b:4,c:4},({a,b,c})=>{
 if(Math.min(a,b,c)<2)return null;const factor=b*(c-1),total=1+factor+a*(b-1)+(a-1)*c,A=[3,6],B=[0,0],C=[7,0],D=hv(B,hm(hv(A,hm(B,-1)),a)),E=hv(C,hm(hv(B,hm(C,-1)),b)),F=hv(A,hm(hv(C,hm(A,-1)),c));
 return{lead:`BAを${a}倍に延長した先をD、CBを${b}倍に延長した先をE、ACを${c}倍に延長した先をFとし、三角形DEFを作りました。`,fig:hpolyFig({A,B,C,D,E,F},['DE','EF','FD','DB','EC','AF']),subs:[hqsub('三角形CEFの面積はABCの何倍ですか。',factor,'倍'),hqsub('三角形ABCの面積はDEFの何倍ですか。',Q(1,total),'倍')],steps:[`CEFとABCの底辺比は${b}：1、高さ比は${c-1}：1。面積比＝${factor}：1なので${factor}倍。`,`DBEはABCの${a*(b-1)}倍、DAFは${(a-1)*c}倍。`,`DEFはABCの1＋${factor}＋${a*(b-1)}＋${(a-1)*c}＝${total}倍。ABCはDEFの${htxt(Q(1,total))}倍。`]};
},['底辺の比','高さの比','隣辺比']);
hadd('p11f','p11','確認問題3(1)(2)','正方形の辺と中央の面積',{a:6,b:5,u:30,v:10},({a,b,u,v})=>{
 const whole=Q(2*u*(a+b),a),bf=Q(v*a,u*b);if(val(bf)>=1)return null;const fc=sub(1,bf),r=ratio([bf,fc]),dfc=div(mul(whole,fc),2),ans=sub(sub(sub(whole,u),v),dfc),A=[0,10],B=[0,0],C=[10,0],D=[10,10],E=[0,10*b/(a+b)],F=[10*val(bf),0];
 return{lead:`正方形ABCDでAE：EB＝${a}：${b}です。三角形AEDの面積は${u}cm²、EBFは${v}cm²です。`,fig:hpolyFig({A,B,C,D,E,F},['AB','BC','CD','DA','ED','EF','FD']),subs:[h9ratioSub('BF：FCを求めましょう。',r),hqsub('三角形EFDの面積を求めましょう。',ans)],steps:[`AED：EBF＝${R(hratio([u,v]))}、底辺AE：EB＝${a}：${b}。面積比を底辺比で割るとAD：BF＝${R(ratio([Q(1),bf]))}。`,`BF：FC＝${R(r)}。同じようにEBFとDFCを比べると、DFCの面積は${htxt(dfc)}cm²。`,`ABDはAEDの${htxt(Q(a+b,a))}倍なので、正方形の面積＝${htxt(whole)}cm²。`,`EFD＝${htxt(whole)}−(${u}＋${v}＋${htxt(dfc)})＝${htxt(ans)}cm²。`]};
},['隣辺比','面積比','面積の差']);

hadd('p12a','p12','必修例題1(1)(2)','中点を通る線と面積比',{a:1,b:1,c:1,d:1},({a,b,c,d})=>{
 const r=hratio([c*a,d*(a+b)]),fraction=Q(c*c*a*b,(c*a+d*(a+b))*(c+d)*(a+b)),A=[6,13],B=[0,0],C=[16,0],D=hpart(A,C,a,a+b),F=hpart(B,D,c,c+d),E=[16*r[0]/(r[0]+r[1]),0];
 return{lead:`DはAC上、FはBD上で、AD：DC＝${a}：${b}、BF：FD＝${c}：${d}です。AFの延長とBCの交点がEです。`,fig:hpolyFig({A,B,C,D,E,F},['AB','BC','CA','BD','AE']),subs:[h9ratioSub('BE：ECを求めましょう。',r),hqsub('三角形BEFの面積はABCの何倍ですか。',fraction,'倍')],steps:['補助線CFを引く。高さが等しい三角形の底辺比を面積比に移す。',`AFD：FCD＝${a}：${b}、ABF：AFD＝${c}：${d}なので、BE：EC＝ABF：AFC＝${R(r)}。`,`ABFの面積はABCの${htxt(Q(c*b,(c+d)*(a+b)))}倍。BEFはそのBE：BCの割合なので、${htxt(fraction)}倍。`]};
},['底辺の比','面積比','補助線']);
hadd('p12b','p12','必修例題2','2本の交点の間の長さ',{a:1,b:1,c:1,u:1,v:1,l:15},({a,b,c,u,v,l})=>{
 const T=a+b+c,ag=Q(a*(u+v),a*(u+v)+v*(b+c)),ah=Q((a+b)*(u+v),(a+b)*(u+v)+v*c),gap=sub(ah,ag),ans=mul(l,gap),A=[6,12],B=[0,0],C=[16,0],F=hpart(B,C,u,u+v),k=l/Math.hypot(...hv(A,hm(F,-1))),P=Object.fromEntries(Object.entries({A,B,C,D:hpart(A,B,a,T),E:hpart(A,B,a+b,T),F,G:hpart(A,F,ag.n,ag.d),H:hpart(A,F,ah.n,ah.d)}).map(([n,p])=>[n,hm(p,k)]));
 return{lead:`AB上をAからAD：DE：EB＝${a}：${b}：${c}に分け、BC上にBF：FC＝${u}：${v}となるFを取りました。AFとDC、ECの交点をG、Hとし、AF＝${l}cmです。`,fig:hpolyFig(P,['AB','BC','CA','AF','DC','EC']),subs:[hqsub('GHの長さを求めましょう。',ans,'cm')],steps:[`DFを結び、ABCの面積を1とする。ADC＝${a}÷${T}＝${htxt(Q(a,T))}、DFC＝${b+c}÷${T}×${v}÷${u+v}＝${htxt(Q((b+c)*v,T*(u+v)))}。`,
`ADCとDFCは底辺DCが共通なので、面積比はAG：GFに等しい。AG：GF＝${htxt(Q(a,T))}：${htxt(Q((b+c)*v,T*(u+v)))}＝${R(ratio([ag,sub(1,ag)]))}、AGはAFの${htxt(ag)}倍。`,
`EFも結ぶと、AEC＝${a+b}÷${T}＝${htxt(Q(a+b,T))}、EFC＝${c}÷${T}×${v}÷${u+v}＝${htxt(Q(c*v,T*(u+v)))}。底辺ECが共通なのでAH：HF＝${htxt(Q(a+b,T))}：${htxt(Q(c*v,T*(u+v)))}＝${R(ratio([ah,sub(1,ah)]))}。`,
`AHはAFの${htxt(ah)}倍なので、GHは${htxt(ah)}−${htxt(ag)}＝${htxt(gap)}倍。AG：GH：HF＝${R(ratio([ag,gap,sub(1,ah)]))}、GH＝${l}×${htxt(gap)}＝${htxt(ans)}cm。`]};
},['底辺の比','面積比','連比']);
hadd('p12c','p12','確認問題1(1)(2)','3つの三角形の面積比をそろえる',{a:2,b:3,u:2,v:1,area:63},({a,b,u,v,area})=>{
 const w=sub(Q(b*u,v),a);if(val(w)<=0)return null;const weights=ratio([Q(a),Q(b),w]),r=ratio([Q(a),w]),part=div(mul(Q(a),w),mul(add(add(a,b),w),add(w,b))),ans=mul(area,part),A=[6,13],B=[0,0],C=[16,0],D=[16*a*v/(b*u),0],G=hpart(A,D,u,u+v),E=hpart(A,C,a,a+b),F=hmeet(C,G,A,B);
 return{lead:`AD、BE、CFはGで交わります。AG：GD＝${u}：${v}、AE：EC＝${a}：${b}です。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CA','AD','BE','CF']),subs:[h9ratioSub('BD：DCを求めましょう。',r),hqsub(`ABCの面積が${area}cm²のとき、AFGの面積を求めましょう。`,ans)],steps:[`AE：EC＝${a}：${b}よりABG：BCG＝${a}：${b}。AG：GD＝${u}：${v}より(ABG＋ACG)：BCG＝${u}：${v}。`,`BCGをそろえると、ABG：BCG：ACG＝${R(weights)}。したがってBD：DC＝${R(r)}。`,`ABGの面積は${htxt(mul(area,div(a,add(add(a,b),w))))}cm²。AF：FB＝ACG：BCG＝${R(ratio([w,Q(b)]))}なので、AFG＝${htxt(ans)}cm²。`]};
},['面積比','連比','底辺の比']);
hadd('p12d','p12','確認問題2(1)(2)','三角形の外への延長と面積比',{a:3,b:2,area:210},({a,b,area})=>{
 {const gg=(x,y)=>y?gg(y,x%y):x;if(gg(a,b)>1)return null;}
 const r=hratio([a+b,b]),ans=Q(area*b*b,a*(a+2*b)),A=[6,13],B=[0,0],C=[15,0],D=hm(A,.5),E=[15*(a+b)/a,0],F=hmeet(D,E,A,C);
 return{lead:`DはABの中点です。BCをEまで延長し、BC：CE＝${a}：${b}としました。DEとACの交点はF、ABCの面積は${area}cm²です。`,fig:hpolyFig({A,B,C,D,E,F},['AB','BE','CA','DE']),subs:[h9ratioSub('AF：FCを求めましょう。',r),hqsub('三角形CEFの面積を求めましょう。',ans)],steps:['補助線AEとBFを引く。DはABの中点なので、FEを底辺とする三角形AFEとBFEの面積は等しい。',`BFEをBC：CE＝${a}：${b}で分けて、BFE＝${a+b}とするとCEF＝${b}、AFE＝${a+b}。AF：FC＝AFE：CEF＝${a+b}：${b}。`,`FC：AC＝${b}：${a+2*b}なので、BFC＝${area}×${b}÷${a+2*b}＝${htxt(Q(area*b,a+2*b))}cm²。CEFは底辺CE：BCの比をかけて${htxt(ans)}cm²。`]};
},['底辺の比','連比','補助線']);
hadd('p12e','p12','確認問題3','辺の等分点と2つの交点',{a:1,b:1,c:1,u:1,v:2},({a,b,c,u,v})=>{
 const T=a+b+c,ag=Q(a*(u+v),a*(u+v)+u*(b+c)),ah=Q((a+b)*(u+v),(a+b)*(u+v)+u*c),r=ratio([ag,sub(ah,ag),sub(1,ah)]),A=[6,13],B=[0,0],C=[16,0],D=hpart(B,C,u,u+v),F=hpart(A,C,a,T),E=hpart(A,C,a+b,T),G=hmeet(A,D,B,F),H=hmeet(A,D,B,E);
 return{lead:`AC上をAからAF：FE：EC＝${a}：${b}：${c}に分け、BC上にはBD：DC＝${u}：${v}となるDを取りました。ADとBF、BEの交点はG、Hです。`,fig:hpolyFig({A,B,C,D,E,F,G,H},['AB','BC','CA','AD','BF','BE']),subs:[h9ratioSub('AG：GH：HDを求めましょう。',r)],steps:[`DFを結び、ABCの面積を1とする。ABF＝${a}÷${T}＝${htxt(Q(a,T))}、BDF＝${b+c}÷${T}×${u}÷${u+v}＝${htxt(Q((b+c)*u,T*(u+v)))}。`,
`ABFとBDFは底辺BFが共通なので、AG：GD＝${htxt(Q(a,T))}：${htxt(Q((b+c)*u,T*(u+v)))}＝${R(ratio([ag,sub(1,ag)]))}。したがってAGはADの${htxt(ag)}倍。`,
`DEも結ぶと、ABE＝${a+b}÷${T}＝${htxt(Q(a+b,T))}、BDE＝${c}÷${T}×${u}÷${u+v}＝${htxt(Q(c*u,T*(u+v)))}。底辺BEが共通なのでAH：HD＝${htxt(Q(a+b,T))}：${htxt(Q(c*u,T*(u+v)))}＝${R(ratio([ah,sub(1,ah)]))}。`,
`AHはADの${htxt(ah)}倍なので、GHは${htxt(ah)}−${htxt(ag)}＝${htxt(sub(ah,ag))}倍、HDは1−${htxt(ah)}＝${htxt(sub(1,ah))}倍。AD全体をそろえるとAG：GH：HD＝${R(r)}。`]};
},['底辺の比','面積比','連比']);

hadd('p13a','p13','必修例題1(1)(2)(3)','平行四辺形の対角線と面積比',{a:1,b:2},({a,b})=>{
 const T=a+b,r=hratio([a+2*b,a,2*b]),ar=hratio([2*b*b,a*T]),fraction=Q(a*(a+3*b),4*T*(a+2*b)),A=[3,10],B=[0,0],C=[15,0],D=[18,10],E=hpart(A,D,a,T),F=hmeet(A,C,B,D),G=hmeet(E,C,B,D);
 return{lead:`平行四辺形ABCDで、AE：ED＝${a}：${b}です。FはACとBD、GはECとBDの交点です。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CD','DA','AC','BD','EC']),subs:[h9ratioSub('BF：FG：GDを求めましょう。',r),h9ratioSub('三角形EGDとFGCの面積比を求めましょう。',ar),hqsub('四角形AFGEの面積はABCDの何倍ですか。',fraction,'倍')],steps:[`BCFとDAFは合同なのでBF＝FD。BCGとDEGは相似なのでBG：GD＝${T}：${b}。BD全体をそろえてBF：FG：GD＝${R(r)}。`,`EGDとFGCは対頂角を共有するので、面積比は挟む辺の比の積。EGD：FGC＝${R(ar)}。`,`ABCDを1とするとACEは${htxt(Q(a,2*T))}、FGCは${htxt(Q(a,4*(a+2*b)))}。差をとりAFGE＝${htxt(fraction)}倍。`]};
},['相似比','対頂角','隣辺比','面積の差']);
hadd('p13b','p13','必修例題2(1)(2)','台形の対角線上の区間',{a:2,b:3},({a,b})=>{
 if(a>=b)return null;
 const be=Q(b,a+b),bf=Q(2*b,a+2*b),ef=sub(bf,be),r=ratio([Q(1),ef]),ebc=Q(b*b,(a+b)**2),quad=sub(Q(a,2*(a+b)),mul(Q(b,a+b),ef)),ar=ratio([ebc,quad]),A=[2*(b-a),3*b],B=[0,0],C=[4*b,0],D=[2*(a+b),3*b],G=hpart(A,D,1,2),E=hmeet(A,C,B,D),F=hmeet(G,C,B,D);
 return{lead:`ADとBCが平行な台形でAD：BC＝${a}：${b}です。GはADの中点、EはACとBD、FはGCとBDの交点です。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CD','DA','AC','BD','GC']),subs:[h9ratioSub('BD：EFを求めましょう。',r),h9ratioSub('三角形EBCと四角形EFGAの面積比を求めましょう。',ar)],steps:[`BCEとDAEは相似なのでBE：ED＝${b}：${a}。BCFとDGFも相似なのでBF：FD＝${2*b}：${a}。`,`BD全体をそろえると、BD：EF＝${R(r)}。`,`ABCDを1とするとEBC＝${htxt(ebc)}。EFGAはACGからECFを引き、${htxt(quad)}。面積比は${R(ar)}。`]};
},['相似比','連比','面積の差']);
function hgridShade(w,h,kind){
 if(kind===3){const A=[0,h],B=[0,0],C=[w,0],D=[w,h],E=[0,h/3],F=[2*w/3,0],G=[w,2*h/3],H=[w/3,h],P=hmeet(A,G,B,H),Q=hmeet(E,C,B,H),R=hmeet(E,C,F,D),S=hmeet(A,G,F,D);return hpolyFig({A,B,C,D,E,F,G,H,P,Q,R,S},['AB','BC','CD','DA','AG','EC','BH','FD'],['PQRS']);}
 const A=[0,h],B=[0,0],C=[w,0],D=[w,h],third=kind===3?1/3:1/4,E=[0,h*(kind===3?1/3:2/3)],F=[w*third,0],G=[w,h*(kind===3?2/3:1/3)],H=[w*(1-third),h],P=hmeet(A,F,E,D),Qp=hmeet(A,F,B,G),R=hmeet(H,C,B,G),S=hmeet(H,C,E,D);
 return hpolyFig({A,B,C,D,E,F,G,H,P,Q:Qp,R,S},['AB','BC','CD','DA','AF','HC','ED','BG'],['PQRS']);
}
hadd('p13c','p13','必修例題3','等分点を結んだ長方形の中央',{w:13,h:9},({w,h})=>({lead:`縦${h}cm、横${w}cmの長方形です。縦の辺を3等分、横の辺を4等分した点を図のように結びました。`,fig:hgridShade(w,h,4),subs:[hqsub('中央のかげの面積を求めましょう。',Q(6*w*h,13))],steps:['左上・左下・右下・右上をA、B、C、D、下辺の左から1/4の点をF、上辺の左から3/4の点をHとする。AF、HCを結ぶ平行四辺形AFCHの面積は、長方形の0.75倍。',
'左辺の上から1/3の点をE、右辺の下から1/3の点をGとし、P＝AFとEDの交点、Q＝AFとBGの交点とする。Fを通るABに平行な線とED、BGの交点をJ、Kとする。',
'縦を12個分とするとAE＝4、BE＝8、CG＝4。BFは横の1/4なので、FJ＝8＋4÷4＝9、FK＝4÷4＝1。',
'△AEPと△FJPは相似なのでAP：PF＝4：9。△ABQと△FKQも相似なのでAQ：QF＝12：1。',
'AFを13個分にそろえるとAP＝4、QF＝1、PQ＝13−4−1＝8。中央も平行四辺形なので、AFCHとの面積比はPQ：AF＝8：13。',
`中央の面積＝${w}×${h}×0.75×${htxt(Q(8,13))}＝${htxt(Q(6*w*h,13))}cm²。`]}),['相似比','平行四辺形','等分']);
hadd('p13d','p13','確認問題1(1)(2)(3)','長方形の対角線上の連比',{a:1,b:2,p:1,q:1,area:30},({a,b,p,q,area})=>{
 const bg=Q(p+q,p+2*q),bh=Q(b,a+2*b);if(val(bh)>=val(bg))return null;const r=ratio([bh,sub(bg,bh),sub(1,bg)]),first=mul(Q(area,2),bg),ebh=mul(Q(b,2*(a+b)),bh),gdf=mul(Q(q,2*(p+q)),sub(1,bg)),fraction=sub(sub(Q(1,2),ebh),gdf),ans=mul(area,fraction),A=[0,10],B=[0,0],C=[15,0],D=[15,10],E=hpart(A,B,a,a+b),F=hpart(A,D,p,p+q),G=hmeet(F,C,B,D),H=hmeet(E,C,B,D);
 return{lead:`面積${area}cm²の長方形ABCDで、AE：EB＝${a}：${b}、AF：FD＝${p}：${q}です。GはFCとBD、HはECとBDの交点です。`,fig:hpolyFig({A,B,C,D,E,F,G,H},['AB','BC','CD','DA','BD','FC','EC']),subs:[hqsub('三角形GBCの面積を求めましょう。',first),h9ratioSub('BH：HG：GDを求めましょう。',r),hqsub('五角形AEHGFの面積を求めましょう。',ans)],steps:[`GBCとGFDは相似なのでBG：GD＝${R(ratio([bg,sub(1,bg)]))}。GBCはBCDをこの比で分け、${htxt(first)}cm²。`,`EBHとCDHは相似なのでBH：HD＝${R(ratio([bh,sub(1,bh)]))}。BD全体をそろえてBH：HG：GD＝${R(r)}。`,`五角形は三角形ABDからEBHとGDFを引く。全体の割合は${htxt(Q(1,2))}−${htxt(ebh)}−${htxt(gdf)}＝${htxt(fraction)}。面積は${htxt(ans)}cm²。`]};
},['相似比','連比','面積の差']);
hadd('p13e','p13','確認問題2(1)(2)','小三角形の面積から対角線の比',{m:3,n:76},({m,n})=>{
 if(n<=4*m)return null;const r=hratio([n-4*m,n+4*m]),s=hratio([n-4*m,8*m]),A=[3,10],B=[0,0],C=[15,0],D=[18,10],F=hmeet(A,C,B,D),E=hpart(A,C,n-4*m,2*n),G=hmeet(B,E,A,D);if(G[0]>=D[0])return null;
 return{lead:`平行四辺形ABCDで、Fは対角線の交点、EはACとBGの交点です。かげの三角形BEFとABCDの面積比は${m}：${n}です。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CD','DA','AC','BD','BG'],['BEF']),subs:[h9ratioSub('AE：ECを求めましょう。',r),h9ratioSub('AG：GDを求めましょう。',s)],steps:[`ABCDの面積を${n}とすると、ABCは${htxt(Q(n,2))}、BEFは${m}。高さが等しいので、底辺の比AC：EF＝${htxt(Q(n,2))}：${m}。`,
`ACを${htxt(Q(n,2))}個分、EFを${m}個分とする。Fは中点なのでAF＝${n}÷2÷2＝${htxt(Q(n,4))}個分となり、全体の面積の数を4で割るのはこのため。`,
`AE＝${htxt(Q(n,4))}−${m}＝${htxt(sub(Q(n,4),m))}、EC＝${htxt(Q(n,4))}＋${m}＝${htxt(add(Q(n,4),m))}。AE：EC＝${htxt(sub(Q(n,4),m))}：${htxt(add(Q(n,4),m))}＝${R(r)}。`,
`△AEGと△CEBは相似なのでAG：BC＝${R(r)}。AD＝BCより、AG：GD＝${r[0]}：(${r[1]}−${r[0]})＝${R(s)}。`]};
},['底辺の比','相似比']);
hadd('p13f','p13','確認問題3','正方形の3等分点を結ぶ',{s:10},({s})=>({lead:`1辺${s}cmの正方形の各辺を3等分し、図のように結びました。`,fig:hgridShade(s,s,3),subs:[hqsub('中央のかげの面積を求めましょう。',Q(2*s*s,5))],steps:['左上・左下・右下・右上をA、B、C、D、左辺の下から1/3の点をE、下辺の右から1/3の点をF、右辺の上から1/3の点をG、上辺の左から1/3の点をHとする。HB、FDを結ぶ平行四辺形HBFDは正方形の2/3。',
'HからABに平行な線を引き、AG、ECとの交点をJ、K、HBとAG、ECの交点をP、Qとする。1辺を9個分とするとBA＝9、BE＝DG＝3。',
'AHは横の1/3なので、HJ＝3÷3＝1、HK＝9−(3−3÷3)＝7。△BAPと△HJPは相似なのでBP：PH＝9：1、△BEQと△HKQも相似なのでBQ：QH＝3：7。',
'HBを10個分にそろえるとHP＝1、QB＝3、PQ＝10−1−3＝6。中央も平行四辺形なので、HBFDとの面積比はPQ：HB＝6：10。',
`中央の面積＝${s}×${s}×${htxt(Q(2,3))}×0.6＝${htxt(Q(2*s*s,5))}cm²。`]}),['相似比','平行四辺形','等分']);
hadd('p13g','p13','確認問題4','台形の2つの交点と面積比',{a:3,b:4,p:1,q:2},({a,b,p,q})=>{
 if(a>=b)return null;
 const ag=Q(a,a+b),af=Q(a*p,a*p+b*(p+q)),fg=sub(ag,af),tri=Q(b*b,(a+b)**2),ebd=Q(a*q,(a+b)*(p+q)),quad=sub(ebd,mul(Q(b,a+b),fg)),r=ratio([tri,quad]),A=[2*(b-a),3*b],B=[0,0],C=[4*b,0],D=[2*(a+b),3*b],E=hpart(A,D,p,p+q),F=hmeet(B,E,A,C),G=hmeet(B,D,A,C);
 return{lead:`ADとBCが平行な台形でAD：BC＝${a}：${b}、AE：ED＝${p}：${q}です。FはBEとAC、GはBDとACの交点です。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CD','DA','AC','BD','BE']),subs:[h9ratioSub('三角形GBCと四角形EFGDの面積比を求めましょう。',r)],steps:[`GDAとGBCの相似、FEAとFBCの相似から、AG：GC＝${a}：${b}、AF：FC＝${R(ratio([af,sub(1,af)]))}。`,`AC全体をそろえAF：FG：GC＝${R(ratio([af,fg,sub(1,ag)]))}。`,`ABCDを1とする。GBC＝${htxt(tri)}。EFGDはEBDからFBGを引き、${htxt(ebd)}−${htxt(mul(Q(b,a+b),fg))}＝${htxt(quad)}。`,`面積比は${R(r)}。`]};
},['相似比','連比','面積の差']);

hadd('p14a','p14','必修例題1(1)(2)(3)','台形の平行な切り口',{u:6,v:9,a:2,b:1,k:7.2},({u,v,a,b,k})=>{
 if(u>=v||k<=u||k>=v)return null;const ef=Q(u*b+v*a,a+b),fraction=div(mul(add(u,ef),a),Q((u+v)*(a+b))),r=hratio([k-u,v-k]),A=[2*(v-u)/3,1.1*v],B=[0,0],C=[v,0],D=[2*(v-u)/3+u,1.1*v],E=hpart(A,B,a,a+b),F=hpart(D,C,a,a+b);
 return{lead:`ADとBCが平行な台形でAD＝${u}cm、BC＝${v}cmです。ADに平行なEFで上下に分けます。`,fig:hpolyFig({A,B,C,D,E,F},['AB','BC','CD','DA','EF']),subs:[hqsub(`AE：EB＝${a}：${b}のとき、EFを求めましょう。`,ef,'cm'),hqsub('(1)のとき、AEFDの面積はABCDの何倍ですか。',fraction,'倍'),h9ratioSub(`EF＝${k}cmのときのAE：EBを求めましょう。`,r)],steps:['対角線BDを補助線として引き、EFとの交点をGとする。相似な三角形からEGとGFを求める。',`EG＝${u}×${b}÷${a+b}、GF＝${v}×${a}÷${a+b}。和をとるとEF＝${htxt(ef)}cm。`,`台形の面積比より、AEFD：ABCD＝(${u}＋${htxt(ef)})×${a}：(${u}＋${v})×${a+b}。割合は${htxt(fraction)}倍。`,`(3) DCに平行な線をAから引く。相似を使うとAE：EB＝(${k}−${u})：(${v}−${k})＝${R(r)}。`]};
},['平行線','相似比','台形の面積']);
hadd('p14b','p14','必修例題2(1)(2)','長方形の切り口の比と面積',{a:1,b:1,p:3,q:1,area:44},({a,b,p,q,area})=>{
 const r=hratio([b*p,(a+b)*(p+q)]),whole=Q(p+2*q,2*(p+q)),tri=Q(b*r[1],2*(a+b)*(r[0]+r[1])),ans=mul(area,sub(whole,tri)),A=[0,10],B=[0,0],C=[15,0],D=[15,10],E=hpart(A,B,a,a+b),F=hpart(A,D,p,p+q),G=hmeet(E,C,B,F);
 return{lead:`面積${area}cm²の長方形ABCDで、AE：EB＝${a}：${b}、AF：FD＝${p}：${q}です。ECとBFの交点をGとします。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CD','DA','EC','BF']),subs:[h9ratioSub('EG：GCを求めましょう。',r),hqsub('四角形FGCDの面積を求めましょう。',ans)],steps:[`BFとCDを延長して交点Hを作る。ABFとDHFは相似だから、HDはCDの${htxt(Q(q,p))}倍。`,`EBGとCHGも相似。EB：HCからEG：GC＝${R(r)}。`,`台形FBCDの面積は全体の${htxt(whole)}倍。三角形GBCの面積は全体の${htxt(tri)}倍。`,`差を引いて、FGCD＝${area}×(${htxt(whole)}−${htxt(tri)})＝${htxt(ans)}cm²。`]};
},['補助線','相似比','面積の差']);
hadd('p14c','p14','確認問題1(1)(2)','台形の平行線でできる面積比',{u:11,v:16,a:3,b:2},({u,v,a,b})=>{
 if(u>=v)return null;const ef=Q(u*b+v*a,a+b),r=ratio([mul(add(u,ef),a),mul(add(v,ef),b)]),A=[2*(v-u)/3,1.1*v],B=[0,0],C=[v,0],D=[2*(v-u)/3+u,1.1*v],E=hpart(A,B,a,a+b),F=hpart(D,C,a,a+b);
 return{lead:`ADとBCが平行な台形でAD＝${u}cm、BC＝${v}cmです。EFはADと平行でDF：FC＝${a}：${b}です。`,fig:hpolyFig({A,B,C,D,E,F},['AB','BC','CD','DA','EF']),subs:[hqsub('EFの長さを求めましょう。',ef,'cm'),h9ratioSub('台形AEFDとEBCFの面積比を求めましょう。',r)],steps:['対角線BDを引き、EFとの交点をGとする。相似を利用してEGとGFに分けて求める。',`EF＝${u}×${b}÷${a+b}＋${v}×${a}÷${a+b}＝${htxt(ef)}cm。`,`台形の面積は(上底＋下底)×高さ÷2。高さ比が${a}：${b}なので、面積比は(${u}＋${htxt(ef)})×${a}：(${htxt(ef)}＋${v})×${b}＝${R(r)}。`]};
},['平行線','相似比','台形の面積']);
hadd('p14d','p14','確認問題2','正方形の3等分点と交点',{},()=>{
 const A=[0,12],B=[0,0],C=[12,0],D=[12,12],E=[0,8],F=[0,4],G=[8,0],H=[12,8],I=hmeet(E,G,F,H);
 return{lead:'正方形の辺上の点は、それぞれの辺を3等分する点です。図のように2本の線を引きました。',fig:hpolyFig({A,B,C,D,E,F,G,H,I},['AB','BC','CD','DA','EG','FH'],['BFIG']),subs:[hqsub('かげの面積は正方形全体の何分のいくつですか。',Q(13,72),'')],steps:['左上・左下・右下・右上をA、B、C、D、左辺の上から順に3等分点E、F、下辺の右寄りの3等分点をG、右辺の上寄りの3等分点をH、EGとFHの交点をIとする。GからABに平行な補助線を引き、FHとの交点をJとする。',
`1辺を3とするとBF＝EF＝1、EB＝BG＝2。GJ＝1＋(2−1)×2÷3＝${htxt(Q(5,3))}。`,
`△EFIと△GJIは相似なのでEI：IG＝EF：GJ＝1：${htxt(Q(5,3))}＝3：5。EIはEGの3÷(3＋5)＝0.375倍。`,
'かげBFIGは△EBGから△EFIを引いた形で、△EBGの面積は2×2÷2＝2。△EFIは底辺EFがEBの0.5倍、高さが0.375倍なので、面積は2×0.5×0.375＝0.375。',
`かげの面積は2−0.375＝1.625、正方形は3×3＝9。求める割合は1.625÷9＝${htxt(Q(13,72))}。`]};
},['相似比','等分','面積の差']);TPL.p14d.fixed=true;
hadd('p14e','p14','確認問題3','対頂角の面積比と四角形',{p:3,q:1},({p,q})=>{
 const T=p+q,bg=Q(2*T,2*T+p),gf=sub(1,bg),agf=mul(Q(p,2*T),gf),quad=sub(Q(1,4),agf),abg=mul(Q(p,2*T),bg),r=ratio([quad,abg]),A=[0,10],B=[0,0],C=[15,0],D=[15,10],E=hpart(D,C,1,2),F=hpart(A,D,p,T),G=hmeet(A,E,B,F);
 return{lead:`長方形ABCDで、EはCDの中点、AF：FD＝${p}：${q}です。AEとBFの交点をGとします。`,fig:hpolyFig({A,B,C,D,E,F,G},['AB','BC','CD','DA','AE','BF']),subs:[h9ratioSub('四角形FGEDと三角形ABGの面積比を求めましょう。',r)],steps:[`AEとBCを延長して交点Hを作る。AEDとHECの相似からCH＝AD。対頂角の相似でBG：GF＝${R(ratio([bg,gf]))}。`,`長方形全体を1とするとAED＝0.25、AGF＝${htxt(agf)}。FGED＝0.25−${htxt(agf)}＝${htxt(quad)}。`,`ABGはABFをBG：GFで分け、面積は${htxt(abg)}。したがって面積比は${R(r)}。`]};
},['補助線','相似比','面積の差']);

function hhex(s,flat=false){const h=Math.sqrt(3)*s/2;return flat?{A:[0,h],B:[-s/2,0],C:[0,-h],D:[s,-h],E:[1.5*s,0],F:[s,h]}:{A:[0,s],B:[-h,s/2],C:[-h,-s/2],D:[0,-s],E:[h,-s/2],F:[h,s/2]};}
const hhexEdges=['AB','BC','CD','DE','EF','FA'];
hadd('p15a','p15','必修例題1(1)(2)(3)','正六角形を小さい正三角形に分ける',{s:4,a:1,b:3,c:1,d:2},({s,a,b,c,d})=>{
 if(Math.max(a,b,c,d)>=s)return null;const first=Q(3*s-a,6*s),second=Q((s-b)*(3*s-b),6*s*s),third=Q(2*s*s-2*c*s+d*s+c*d,6*s*s),base=hhex(s),P=hpart(base.B,base.C,a,s),Qp=hpart(base.C,base.D,b,s),R=hpart(base.F,base.E,b,s),U=hpart(base.C,base.D,c,s),V=hpart(base.D,base.E,d,s);
 const figs=[hpolyFig({...base,P},[...hhexEdges,'PF','PD','DF'],['PFD']),hpolyFig({...base,P:Qp,Q:R},[...hhexEdges,'PQ'],['PDEQ']),hpolyFig({...base,P:U,Q:V},[...hhexEdges,'AP','AQ','PQ'],['APQ'])];
 return{lead:`どの図も1辺${s}cmの正六角形です。辺の途中の点は、図に書いた長さで分けています。`,fig:`<div class="at-figs">${figs.join('')}</div>`,subs:[hhexSub('図1のかげは全体の何倍ですか。',first,'倍'),hhexSub('図2のかげは全体の何倍ですか。',second,'倍'),hhexSub('図3のかげは全体の何倍ですか。',third,'倍')],steps:['正六角形を中心から6個の正三角形に分け、面積全体を1とする。辺に沿う小三角形は、底辺比・高さ比をかけて求める。',`(1) 外側の3つを引く。1−(${htxt(Q(s+2*a,6*s))}＋${htxt(Q(s-a,6*s))}＋${htxt(Q(1,6))})＝${htxt(first)}倍。`,`(2) 外へ正三角形を補う。大・小の辺の比は${2*s-b}：${s}なので、かげは小正三角形の[${2*s-b}×${2*s-b}−${s}×${s}]÷${s*s}倍。全体の${htxt(Q(1,6))}をかけて${htxt(second)}倍。`,`(3) 外側の3部分は、底辺比と高さ比から${htxt(Q(s+2*c,6*s))}、${htxt(Q(d*(s-c),6*s*s))}、${htxt(Q(3*s-2*d,6*s))}。1から引いて${htxt(third)}倍。`]};
},['正三角形への分割','底辺の比','面積比']);
function hequiHex({ba,af,fe,ed}){const cb=fe+ed-ba,dc=af+ba-ed;if(cb<=0||dc<=0)return null;const h=Math.sqrt(3)/2,A=[0,0],F=[af,0],E=hv(F,[fe/2,-fe*h]),D=hv(E,[-ed/2,-ed*h]),C=hv(D,[-dc,0]),B=hv(C,[-cb/2,cb*h]);return{points:{A,B,C,D,E,F},cb,dc};}
hadd('p15b','p15','必修例題2','等しい内角の六角形を正三角形で囲む',{ba:7,af:6,fe:5,ed:4},g=>{
 const z=hequiHex(g);if(!z)return null;const L=g.af+g.fe+g.ed;
 return{lead:`内角がすべて等しい六角形ABCDEFです。BA＝${g.ba}cm、AF＝${g.af}cm、FE＝${g.fe}cm、ED＝${g.ed}cmです。`,fig:hpolyFig(z.points,hhexEdges),subs:[hqsub('DCの長さを求めましょう。',z.dc,'cm'),hqsub('CBの長さを求めましょう。',z.cb,'cm')],steps:['外角がすべて60°なので、辺を延長して正三角形で囲む。',`大きい正三角形の1辺＝${g.af}＋${g.fe}＋${g.ed}＝${L}cm。`,`CB＝${L}−(${g.af}＋${g.ba})＝${z.cb}cm。DC＝${L}−(${z.cb}＋${g.ed})＝${z.dc}cm。`]};
},['外角','正三角形','辺の延長']);
hadd('p15c','p15','確認問題1(1)(2)','正六角形の帯と三角形',{area:36},({area})=>{
 const b=hhex(6),P=hpart(b.B,b.C,1,3),Qp=hpart(b.B,b.C,2,3),R=hpart(b.F,b.E,1,2),U=hpart(b.C,b.D,2,3),first=Q(5*area,18),second=Q(7*area,18);
 return{lead:`2つの正六角形の面積は、それぞれ${area}cm²です。●で示す辺は3等分、○で示す辺は2等分しています。`,fig:`<div class="at-figs">${hpolyFig({...b,P,Q:Qp,R},[...hhexEdges,'PF','QR'],['PFRQ'])}${hpolyFig({...b,P:U,R},[...hhexEdges,'BP','PR','RB'],['BPR'])}</div>`,subs:[hqsub('図1のかげの面積を求めましょう。',first),hqsub('図2のかげの面積を求めましょう。',second)],steps:[`(1) 左右の縦辺で囲む長方形は全体の${htxt(Q(2,3))}。帯はその${htxt(Q(5,12))}なので、${area}×${htxt(Q(2,3))}×${htxt(Q(5,12))}＝${htxt(first)}cm²。`,
'(2) 上の頂点から左回りにA、B、C、D、E、Fとし、CD上の点をP、FEの中点をRとする。PE、CR、BF、CEを補助線として引く。',
'CP：PD＝2：1、FR：RE＝1：1からPEとCRは平行。△PERと△PECは底辺PEが共通で高さが等しいので、△PERを△PECへ等積移動すると、四角形PDERは△CDEになる。',
`△BAF、△BFR、△CDEはそれぞれ全体の${htxt(Q(1,6))}。△BCPは△BCDの${htxt(Q(2,3))}なので、全体の${htxt(Q(1,6))}×${htxt(Q(2,3))}＝${htxt(Q(1,9))}。`,
`全体からこの4つを引き、${area}−(${htxt(Q(area,6))}×3＋${htxt(Q(area,9))})＝${htxt(second)}cm²。`]};
},['正三角形への分割','等分','面積の差']);
hadd('p15d','p15','確認問題2(1)(2)','正六角形の辺の中点を結ぶ',{s:4},({s})=>{
 const b=hhex(s),ms=hhexEdges.map(([a,c])=>hpart(b[a],b[c],1,2)),P=Object.fromEntries(ms.map((p,i)=>['GHIJKL'[i],p])),first=Q(3,4),second=Q(3,8);
 return{lead:`どちらも1辺${s}cmの正六角形で、図の点は辺の中点です。`,fig:`<div class="at-figs">${hpolyFig({...b,...P},[...hhexEdges,'GH','HI','IJ','JK','KL','LG'],['GHIJKL'])}${hpolyFig({...b,P:ms[0],Q:ms[2],R:ms[4]},[...hhexEdges,'PQ','QR','RP'],['PQR'])}</div>`,subs:[hhexSub('図1のかげは全体の何倍ですか。',first,'倍'),hhexSub('図2のかげは全体の何倍ですか。',second,'倍')],steps:[`(1) 頂点の小三角形は相似比1：2なので、1個の面積は全体の${htxt(Q(1,24))}。6個引いて1−${htxt(Q(1,24))}×6＝${htxt(first)}倍。`,
`(2) 上の頂点から左回りにA、B、C、D、E、Fとし、P、Q、RをAB、CD、EFの中点とする。AB、DCをB、Cの先へ延長し、交点Tを作ると△TBCは1辺${s}cmの正三角形。`,
`△TPQも正三角形で、TP＝TB＋BP＝${s}＋${htxt(Q(s,2))}＝${htxt(Q(3*s,2))}cm。△TPQと△TBCの相似比は3：2、面積比は9：4。`,
`差の四角形PBCQは△TBCの(9−4)÷4＝1.25倍。△TBCは六角形全体の${htxt(Q(1,6))}なので、PBCQは全体の${htxt(Q(1,6))}×1.25＝${htxt(Q(5,24))}倍。`,
`同じ面積の周囲の3部分を引くと、1−${htxt(Q(5,24))}×3＝${htxt(second)}倍。`]};
},['正三角形への分割','相似比','面積比']);TPL.p15d.fixed=true;
hadd('p15e','p15','確認問題3','正六角形の3辺上の点',{s:4,a:1,c:1,d:2},({s,a,c,d})=>{
 if(Math.max(a,c,d)>=s)return null;const ans=Q(3*s*s-s*(a+c+d)+a*c+c*d+a*d,6*s*s),top=s*s+2*a*s-d*s-a*d,left=s*s+2*c*s-a*s-a*c,right=s*s+2*d*s-c*s-c*d,b=hhex(s,true),P=hpart(b.A,b.B,a,s),Qp=hpart(b.C,b.D,c,s),R=hpart(b.E,b.F,d,s);
 return{lead:`1辺${s}cmの正六角形ABCDEFで、AB、CD、EF上にP、Q、Rを取り、AP＝${a}cm、CQ＝${c}cm、ER＝${d}cmとしました。`,fig:hpolyFig({...b,P,Q:Qp,R},[...hhexEdges,'PQ','QR','RP'],['PQR']),subs:[hhexSub('三角形PQRの面積は全体の何倍ですか。',ans,'倍')],steps:[`AB、CD、EFを延長し、ABとEFの交点をS、ABとCDの交点をT、CDとEFの交点をUとすると、大正三角形STUで囲める。1辺1cmの正三角形を1個分とすると、正六角形は6×${s}×${s}＝${6*s*s}個分。`,
`△SPRはSP＝${s}＋${a}、SR＝${2*s}−${d}で、60°をはさむ2辺の積より${(2*s-d)*(s+a)}個分。上のPAFRは△SAFを引いて、(${2*s}−${d})×(${s}＋${a})−${s*s}＝${top}個分。`,
`左の△TPQはTP＝${2*s}−${a}、TQ＝${s}＋${c}だから(${2*s}−${a})×(${s}＋${c})＝${(2*s-a)*(s+c)}個分。△TBCを引き、左のPBCQは(${2*s}−${a})×(${s}＋${c})−${s*s}＝${left}個分。`,
`右の△UQRはUQ＝${2*s}−${c}、UR＝${s}＋${d}だから(${2*s}−${c})×(${s}＋${d})＝${(2*s-c)*(s+d)}個分。△UDEを引き、右のQDERは(${2*s}−${c})×(${s}＋${d})−${s*s}＝${right}個分。`,
`PQRは${6*s*s}−(${top}＋${left}＋${right})＝${6*s*s-top-left-right}個分。全体で割って${htxt(ans)}倍。`]};
},['正三角形への分割','隣辺比','面積の差']);
hadd('p15f','p15','確認問題4(1)(2)','120度の六角形を外の三角形で囲む',{ba:7,af:6,fe:11,dc:8},({ba,af,fe,dc})=>{
 const ed=af+ba-dc,z=hequiHex({ba,af,fe,ed});if(!z||ed<=0)return null;const L=ba+af+fe,ans=L*L-ba*ba-dc*dc-fe*fe;
 return{lead:`内角がすべて120°の六角形ABCDEFで、AB＝${ba}cm、CD＝${dc}cm、EF＝${fe}cm、FA＝${af}cmです。`,fig:hpolyFig(z.points,hhexEdges),subs:[hqsub('BCの長さを求めましょう。',z.cb,'cm'),hqsub('この六角形の面積は、1辺1cmの正三角形の面積の何倍ですか。',ans,'倍')],steps:['外角60°を使い、BC・DE・FAを延長して正三角形で囲む。',`大正三角形の1辺＝${ba}＋${af}＋${fe}＝${L}cm。BC＝${L}−(${ba}＋${dc})＝${z.cb}cm。`,`正三角形の面積比は辺の比の2乗。大三角形から外側の3個を引き、${L}×${L}−(${ba}×${ba}＋${dc}×${dc}＋${fe}×${fe})＝${ans}倍。`]};
},['外角','正三角形','相似比','面積比']);

function hlightFigure(points,edges,shadows=[],lights=['C','E']){
 return hcanvas(points,({P,line})=>shadows.map(([a,b])=>line(a,b,'stroke="#bbb" stroke-width="5"')).join('')+edges.map(e=>line(e[0],e[1],e[2]||'')).join('')+lights.filter(k=>P[k]).map(k=>hcircle(P[k],2.3,'#111')).join(''));
}
const hray=(a,b)=>[a,b,'stroke-dasharray="3 3"'];
hadd('p16a','p16','必修例題1','2つの電灯と等しい長さの影',{a:12,b:10,h:3,l:4.5},({a,b,h,l})=>{
 if(Math.min(a,b)<=h)return null;const ad=div(mul(a,l),h),fb=div(mul(b,l),h),ans=sub(add(ad,fb),2*l),x=div(mul(a-h,l),h),A=[0,0],B=[val(ans),0],C=[0,a],E=[val(ans),b],H=[val(x),0],G=[val(x),h],F=[val(x)-l,0],D=[val(x)+l,0];
 return{lead:`高さ${a}m、${b}mの2つの電灯の間に、高さ${h}mの木があります。左右の影の長さはどちらも${l}mです。`,fig:hlightFigure({A,B,C,D,E,F,G,H},['AB','AC','BE','HG',hray('C','D'),hray('E','F')],[['F','D']]),subs:[hqsub('電灯の足元AとBの間の距離を求めましょう。',ans,'m')],steps:['木の先をG、足をH、影の両端をF、D、電灯の先をC、Eとする。FH＝HDなのでGFHとGHDは合同。',`CADとGHD、EFBとGFHは相似。直角をはさむ辺の比は${R(hratio([h,l]))}。`,`AD＝${a}×${l}÷${h}＝${htxt(ad)}m、FB＝${b}×${l}÷${h}＝${htxt(fb)}m。`,`AB＝${htxt(ad)}＋${htxt(fb)}−${l}×2＝${htxt(ans)}m。`]};
},['影の相似','合同','線分の和差']);
hadd('p16b','p16','必修例題2(1)(2)','階段に届く棒の影',{w:100,r:30,t:40,p:20,q:20,b:30,s:40},({w,r,t,p,q,b,s})=>{
 const first=add(Q((w+p)*b,s),r),second=add(Q((w+t+q)*b,s),2*r),A=[0,val(first)],B=[0,0],K=[w,0],L=[w,r],M=[w+t,r],N=[w+t,2*r],P=[w+p,r],Qp=[w+t+q,2*r],U=[w+t+q+t/3,2*r],fig1=hlightFigure({A,B,K,L,M,N,P,Q:Qp,U},['AB','BK','KL','LM','MN','NU',hray('A','P')],[],[]);
 return{lead:`棒から階段の最初の段まで${w/100}m、段の高さは各${r}cm、踏み面は${t}cmです。Pは1段目の左端から${p}cm、Qは2段目の左端から${q}cmです。同じ日差しで、高さ${b}cmの棒の影が${s}cmでした。`,fig:fig1,subs:[hqsub('影の先がPに届く棒Aの長さをmで求めましょう。',div(first,100),'m'),hqsub('同じ位置で影の先がQに届く棒Bの長さをmで求めましょう。',div(second,100),'m')],steps:[`Pから棒へ水平な補助線を引く。日差しの基準となる直角三角形は高さ：横＝${R(hratio([b,s]))}。`,`(1) 水平線より上の高さ＝(${w}＋${p})×${b}÷${s}＝${htxt(Q((w+p)*b,s))}cm。段の高さを足し${htxt(first)}cm＝${htxt(div(first,100))}m。`,`(2) Qからも水平線を引く。棒の高さ＝(${w}＋${t}＋${q})×${b}÷${s}＋${r}×2＝${htxt(second)}cm＝${htxt(div(second,100))}m。`]};
},['影の相似','補助線']);
hadd('p16c','p16','必修例題3(1)(2)(3)','歩く人と影の先端の速さ',{H:3,a:1.5,b:1,v:.5,t:4,q:3,delay:15},({H,a,b,v,t,q,delay})=>{
 if(H<=a||a<=b)return null;const first=Q(v*t*a*1000,(H-a)*1000),second=Q(q*(H-b)*1000,v*b*1000),va=Q(v*H*1000,(H-a)*1000),vb=Q(v*H*1000,(H-b)*1000),last=div(mul(vb,delay),sub(va,vb));
 const fig=(h,x)=>{const end=x*H/(H-h);return hlightFigure({A:[0,0],C:[0,H],H:[x,0],G:[x,h],D:[end,0]},['AD','AC','HG',hray('C','D')],[['H','D']],['C']);};
 return{lead:`高さ${H}mの街灯の真下から、身長${a*100}cmのA君と${b*100}cmのB君が、毎秒${v}mで同じ方向へ歩きます。図1はA君、図2はB君の影の例です。`,fig:`<div class="at-figs">${fig(a,v*t)}${fig(b,q*(H-b)/b)}</div>`,subs:[hqsub(`A君が出発${t}秒後の影の長さを求めましょう。`,first,'m'),hqsub(`B君の影が${q}mになるのは、出発から何秒後ですか。`,second,'秒後'),hqsub(`B君が${delay}秒先に出発したとき、影の先端がそろうのはA君の出発から何秒後ですか。`,last,'秒後')],steps:[`(1) A君の歩行距離は${v}×${t}＝${v*t}m。街灯と人の高さの比を使うと、影は${htxt(first)}m。`,`(2) B君の影が${q}mになるには${htxt(Q(q*(H-b)*1000,b*1000))}m歩く。${v}で割ると${htxt(second)}秒後。`,`(3) 影の先端の速さはA君が${htxt(va)}m/秒、B君が${htxt(vb)}m/秒。`,`先行する距離${htxt(mul(vb,delay))}mを、速さの差${htxt(sub(va,vb))}m/秒で追いつく。${htxt(last)}秒後。`]};
},['影の相似','速さの差']);
hadd('p16d','p16','確認問題1','前後の影の和から人の位置',{a:6,b:9,h:1.5,L:30,S:8.4},({a,b,h,L,S})=>{
 const left=Q(h*1000,(a-h)*1000),right=Q(h*1000,(b-h)*1000),x=div(sub(hrational(S),mul(L,right)),sub(left,right));if(val(x)<=0||val(x)>=L)return null;
 const A=[0,0],B=[L,0],C=[0,a],E=[L,b],H=[val(x),0],G=[val(x),h],F=[val(x)-val(mul(L-val(x),right)),0],D=[val(x)+val(mul(x,left)),0];
 return{lead:`A、Bは${L}m離れ、街灯の高さはAが${a}m、Bが${b}mです。身長${h*100}cmの人が間に立つと、前後の影の和は${S}mでした。`,fig:hlightFigure({A,B,C,D,E,F,G,H},['AB','AC','BE','HG',hray('C','D'),hray('E','F')],[['F','D']]),subs:[hqsub('Aから人までの距離を求めましょう。',x,'m')],steps:[`相似から、Aから人までの距離と右の影の比は${R(hratio([a-h,h]))}、左の影と人からBまでの距離の比は${R(hratio([h,b-h]))}。`,`右の影を①とするとAから人までは③。前後の影の和を3組分取り除くと、残るのは左の影2個分。`,`左の影＝(${L}−${S}×3)÷2＝${htxt(Q((L-S*3)*1000,2000))}m。右の影は${S}からこれを引き、Aから人までの距離はその3倍で${htxt(x)}m。`]};
},['影の相似','丸数字','線分の和差']);
function h16movingFigure(g){
 const {H,a,b,u,v,L,t}=g,x=u*t,y=L-v*t,sy=L/(1.7*H),points={A:[0,0],B:[L,0],C:[0,H],E:[L,H],J:[x,0],K:[x,a],M:[y,0],N:[y,b],D:[x*H/(H-a),0],R:[L-(L-y)*H/(H-b),0]};
 const scaled=Object.fromEntries(Object.entries(points).map(([k,p])=>[k,[p[0],p[1]*sy]]));
 hcontext.shadowVerticalScale=sy;
 const fig=hlightFigure(scaled,['AB','AC','BE','JK','MN',hray('C','D'),hray('E','R')],[['J','D'],['R','M']],['C','E']);
 const f=hcontext.figures[hcontext.figures.length-1];f.yScale=f.scale*sy;
 for(const d of f.lengths)if(d.a==='A'&&d.b==='C'||d.a==='B'&&d.b==='E')d.value/=sy;
 return fig;
}
function h16moving(g){
 const {H,a,b,u,v,L,t}=g;if(H<=Math.max(a,b)||u*t+v*t>=L||Math.min(u*t,v*t)<L*.08)return null;
 const Hc=Math.round(H*100),ac=Math.round(a*100),bc=Math.round(b*100),ut=Math.round(u*10),vt=Math.round(v*10),first=Q(L*ac,Hc-ac),va=Q(ut*Hc,10*(Hc-ac)),vb=Q(vt*Hc,10*(Hc-bc)),last=div(L,add(va,vb));
 const code=hcontext.code,original=JSON.stringify(g)===JSON.stringify(TPL[code].book);
 if(!original&&val(first)===(code==='p16e'?22:44)&&val(last)===9)return null;
 return{lead:`A、Bは${L}m離れ、高さ${H}mの街灯㋐、㋑が立っています。身長${a*100}cmの人がAから毎秒${u}m、身長${b*100}cmの人がBから毎秒${v}mで、同時に向かい合って歩き始めます。図は高さ方向を広げた模式図です。`,fig:h16movingFigure(g),subs:[hqsub(`${t}秒後、Aから歩いた人の前後の影の長さの和を求めましょう。`,first,'m'),hqsub('㋐による左の人の影と㋑による右の人の影が、重なり始めるのは何秒後ですか。',last,'秒後')],steps:[`${t}秒後、左の人は${htxt(hrational(u*t))}m、右の街灯からは${htxt(hrational(L-u*t))}m離れる。高さの比から前後の影は${htxt(Q(ut*t*ac,10*(Hc-ac)))}mと${htxt(Q((10*L-ut*t)*ac,10*(Hc-ac)))}m。`,`(1) 和は${htxt(first)}m。`,`(2) 左の人の影先端の速さは${htxt(va)}m/秒、右の人は${htxt(vb)}m/秒。影の先端が向かい合うので、${L}÷(${htxt(va)}＋${htxt(vb)})＝${htxt(last)}秒後。`]};
}
hadd('p16e','p16','確認問題2(1)(2)','向かい合う2人の影',{H:3,a:1.2,b:1.5,u:1,v:1,L:33,t:6},h16moving,['影の相似','速さの和']);
hadd('p16f','p16','確認問題3(1)(2)','速さが違う2人の影',{H:4,a:1.6,b:1.5,u:2,v:2.5,L:66,t:6},h16moving,['影の相似','速さの和']);


const h11dVariants=[];
for(const [leg1,leg2,c]of htriples)for(const [a,b]of [[leg1,leg2],[leg2,leg1]]){
 for(let d=Math.floor(a/2)+1;d<a;d++){
  const ec=sub(c,Q(c*a,2*d));if(!decOk(ec))continue;
  for(let e=Math.ceil(a*.55);e<a;e++)for(const [n,k]of [[1,2],[3,4],[4,5],[9,10]]){
   if(!decOk(Q(c*n,k)))continue;const [u,v]=ratio([Q(e*n),Q(a*k-e*n)]);
   if(u<=12&&v<=12&&u+v<=20)h11dVariants.push({a,b,c,d,e,u,v});
  }
 }
}
const h16Variants={p16e:[],p16f:[]};
for(const H of [300,350,400,450,500])for(const a of [120,140,150,160,180])for(const b of [120,140,150,160,180]){
 if(a===b)continue;
 for(const ut of [5,8,10,12,15,20,25])for(const vt of [5,8,10,12,15,20,25])for(const meet of [6,8,9,10,12]){
  const va=Q(ut*H,10*(H-a)),vb=Q(vt*H,10*(H-b)),L=mul(meet,add(va,vb));
  if(!isInt(L)||val(L)<18||val(L)>140)continue;
  const shadow=mul(L,Q(a,H-a));if(!decOk(shadow))continue;
  const code=ut===vt?'p16e':'p16f',originalFirst=code==='p16e'?22:44;
  if(val(shadow)===originalFirst&&meet===9)continue;
  h16Variants[code].push({g:{H:H/100,a:a/100,b:b/100,u:ut/10,v:vt/10,L:val(L)},meet});
 }
}

// 出題の順（原本の順）。sec ごとに例題→確認
const ORDER = [
  // 数の性質（原本の順）
  'yd1', 'yd2', 'yd3', 'yd6', 'yd4', 'yd5', 'mb1', 'mb3', 'mb2', 'mb4', 'mt1', 'mt2', 'mt3', 'mt4', 'mt5', 'am1', 'am2', 'am3', 'pf1', 'pf2', 'pf3', 'pf4', 'dc1', 'dc2', 'dc3', 'fr1', 'fr2', 'fr3', 'nb1', 'nb2', 'nb3', 'nb4',
  // 規則性（原本の順）
  'ue1', 'ue2', 'ue3', 'cy1', 'cy2', 'cy3', 'sq1', 'sq2', 'sq3', 'sq4', 'gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'dp1', 'dp2', 'dp3', 'dp4', 'hy1', 'hy2', 'hy3', 'hy4', 'fg1', 'fg2', 'fg3', 'fg4', 'fg5', 'sf1', 'sf2', 'sf3',
  // 和と差（原本の順）
  'wa1', 'wa2', 'wa3', 'wa4', 'ta1', 'ta4', 'ta2', 'ta3', 'tb1', 'tb2', 'tb3', 'tc1', 'tc2', 'tc3', 'tc5', 'tc4', 'sd1', 'sd2', 'sd6', 'sd3', 'sd4', 'sd5', 'se1', 'se2', 'se3', 'se4', 'se5', 'hi1', 'hi2', 'hi4', 'hi3', 'hi5', 'hi6', 'sx1', 'sx2', 'sx3', 'sx4',
  // 割合と比（原本の順）
  'ns1', 'ns2', 'ns3', 'ns4', 'ns5', 'bs1', 'bs3', 'bs4', 'bs2', 'bs6', 'bs5', 'st1', 'st2', 'st3', 'st4', 'st5', 'mi1', 'mi2', 'mi3', 'mi4', 'pr1', 'pr2', 'pr3', 'pr5', 'pr4', 'pr6', 'bb1', 'bb2', 'bb3', 'bb4', 'sg1', 'sg2', 'sg3', 'sg4', 'sg5', 'sg6', 'nt1', 'nt2', 'nt3', 'nt4',
  // 速さ（原本の順）
  'tr1', 'tr3', 'tr5', 'tr2', 'tr7', 'tr4', 'tr6', 'sh1', 'sh5', 'sh2', 'sh3', 'sh4', 'sh6', 'ou1', 'ou2', 'ou3', 'ou4', 'ou5', 'hr1', 'hr2', 'hr3', 'hr5', 'hr4', 'ck1', 'ck2', 'ck4', 'ck3', 'tu1', 'tu2', 'tu3', 'tu4', 'tu5', 'tu6', 'ry1', 'ry2', 'ry4', 'ry5', 'ry3', 'ug1', 'ug2', 'ug3', 'ug4', 'ug5', 'ug6',
  // 場合の数（原本の順）
  'ja1', 'ja3', 'ja2', 'ja4', 'ja5', 'jb1', 'jb4', 'jb6', 'jb3', 'jb5', 'cr2', 'cr3', 'cr1', 'ka1', 'ka3', 'ka2', 'ka4', 'ka5', 'kb1', 'kb2', 'kb4', 'kb3', 'wd1', 'wd3', 'wd5', 'wd7', 'wd6', 'rd1', 'rd5', 'rd3', 'rd2', 'rd6', 'rd4', 'zf1', 'zf2', 'zf3', 'zf5', 'zf4',
  ...HORDER,
];
const SECS = {
  yd: '約数', m1: '倍数①', m2: '倍数②', am: 'あまりに関する問題', pf: '素因数分解', dc: '小数', fr: '分数', nb: 'N進数',
  ue: '植木算', cy: '周期算', s1: '数列①', s2: '数列②', dp: '段階を追って調べる問題', hy: '数表', fg: '図形と規則', sf: 'シャッフル',
  wa: '和差算・分配算', t1: 'つるかめ算①', t2: 'つるかめ算②（3種類）', t3: 'つるかめ算③（決まらない個数）', sk: '消去算', sa: '差集め算', hk: '平均', sy: '集合',
  ns: '食塩水', bs: '倍数算', st: '相当算', mi: 'マルイチ算', pr: '正比例・反比例', bb: '売買損益', sg: '仕事算', nt: 'ニュートン算',
  tr: '旅人算と比', sh: '周回の旅人算', ou: '往復の旅人算', hr: '速さと比の利用', ck: '時計算', tu: '通過算', ry: '流水算', ug: '動く歩道・エスカレーター',
  j1: '順列①', j2: '順列②', cd: 'カードの並べ方', k1: '組み合わせ①', k2: '組み合わせ②', wb: '和分解', mc: '道順', zk: '図形と場合の数',
  p1: '角度', p2: '15度倍数の三角形', p3: '円①', p4: '円②', p5: '円③', p6: '求積の工夫', p7: '合同と相似①', p8: '折り返し', p9: '合同と相似②', p10: '三角形と比①', p11: '三角形と比②', p12: '三角形と比③', p13: '四角形と比①', p14: '四角形と比②', p15: '六角形と比', p16: '影',
};
// 単元（テキストの「数量編」の章）。sec をまとめたもの
const UNITS = [
  // テキストの章の順（数の性質→規則性→和と差→割合と比→速さ→場合の数）
  { key: 'kazu', name: '数の性質', secs: ['yd', 'm1', 'm2', 'am', 'pf', 'dc', 'fr', 'nb'] },
  { key: 'kisoku', name: '規則性', secs: ['ue', 'cy', 's1', 's2', 'dp', 'hy', 'fg', 'sf'] },
  { key: 'wasa', name: '和と差', secs: ['wa', 't1', 't2', 't3', 'sk', 'sa', 'hk', 'sy'] },
  { key: 'wariai', name: '割合と比', secs: ['ns', 'bs', 'st', 'mi', 'pr', 'bb', 'sg', 'nt'] },
  { key: 'hayasa', name: '速さ', secs: ['tr', 'sh', 'ou', 'hr', 'ck', 'tu', 'ry', 'ug'] },
  { key: 'baai', name: '場合の数', secs: ['j1', 'j2', 'cd', 'k1', 'k2', 'wb', 'mc', 'zk'] },
  { key: 'heimen', name: '平面図形', secs: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15', 'p16'] },
];

/* ── 問題を作る ──
   make(t, seed) → { t, s, g, lead, subs, steps }。原本の数のときは seed = 0 */
/* v（版）：2026-12-12 から、図が原本とかけはなれる数（nice が false）を出さない（版2）。
   版3（2026-12-12 夜から）は、さらに本文の条件に約分していない比（2：2・3：6 など）が出る数を出さない。
   それより前に印刷した用紙は記録の v（無ければ 1）で作り、数値を変えない。 */
const gcdN = (a, b) => b ? gcdN(b, a % b) : a;
function unreducedRatio(html){
  const txt = String(html).replace(/<[^>]+>/g, '');
  for(const m of txt.matchAll(/(?<![\d.])(\d+)：(\d+)(?:：(\d+))?(?![\d.])/g)) if(m.slice(1).filter(Boolean).map(Number).reduce(gcdN) > 1) return true;
  return false;
}
const VERSION = 3;
function make(t, seed, v = VERSION){
  const def = TPL[t];
  if(!def) throw new Error('ひな形がない: ' + t);
  if(seed === 0 || def.fixed){ const b = def.build(def.book); if(!b) throw new Error('原本の数で作れない: ' + t); return Object.assign(b, { t, s: seed, g: def.book }); }
  for(let bump = 0; bump < 20; bump++){
    const rnd = mulberry32((seed + bump * 0x9E3779B1) | 0);
    for(let i = 0; i < 4000; i++){
      const g = def.pick(rnd);
      // 原本と同じ数は出さない
      if(Object.keys(def.book).every(k => g[k] === def.book[k])) continue;
      if(v >= 2 && def.nice && !def.nice(g)) continue;
      let b = null;
      try { b = def.build(g); } catch(e){ b = null; }
      if(b && v >= 3 && unreducedRatio(b.lead)) continue;
      if(b) return Object.assign(b, { t, s: seed, g });
    }
  }
  throw new Error('問題を作れなかった: ' + t + ' ' + seed);
}

/* ── 用紙の番号 ──
   SD-（たね5文字）-（問題ごとに2文字：CODEKEYS の何番目か）。例 SD-K3F9Q-0A1C
   番号だけで、どの端末でも・tools/std_seed.js でも、同じ問題と数値を復元できる。
   CODEKEYS は「後ろに足すだけ」。並べかえ・削除をすると、前に刷った番号の意味が変わる。 */
const CODEKEYS = ['tr1', 'tr3', 'tr5', 'tr2', 'tr4', 'tr6', 'sh1', 'sh5', 'sh2', 'sh3', 'sh4',
  'ou1', 'ou2', 'ou3', 'hr1', 'hr2', 'hr3', 'hr4', 'ck1', 'ck2', 'ck4', 'ck3',
  'tu1', 'tu2', 'tu3', 'tu4', 'ry1', 'ry2', 'ry3', 'ug1', 'ug2', 'ug3', 'ug4',
  'ns1', 'ns2', 'ns3', 'ns4', 'ns5',
  'bs1', 'bs3', 'bs4', 'bs2', 'bs5', 'st1', 'st2', 'st3', 'st4', 'mi1', 'mi2', 'pr1', 'pr2', 'pr3', 'pr4',
  'bb1', 'bb2', 'bb3', 'bb4', 'sg1', 'sg2', 'sg3', 'sg4', 'sg5', 'sg6', 'nt1', 'nt2', 'nt3', 'nt4',
  // 和と差（2026-12-02 追加）
  'wa1', 'wa2', 'wa3', 'ta1', 'ta4', 'ta2', 'ta3', 'tb1', 'tb2', 'tb3', 'tc1', 'tc2', 'tc3', 'tc4',
  'sd1', 'sd2', 'sd3', 'sd4', 'sd5', 'se1', 'se2', 'se3', 'se4', 'se5', 'hi1', 'hi2', 'hi4', 'hi3', 'hi5', 'hi6', 'sx1', 'sx2', 'sx3', 'sx4',
  // 場合の数（2026-12-02 追加）
  'ja1', 'ja2', 'jb1', 'jb4', 'jb6', 'jb3', 'jb5', 'cr2', 'cr3', 'cr1',
  'ka1', 'ka3', 'ka2', 'ka4', 'ka5', 'kb1', 'kb2', 'kb4', 'kb3', 'wd1', 'wd3', 'wd5', 'wd6', 'rd1', 'rd3', 'rd2', 'rd4', 'zf1', 'zf3', 'zf4',
  // 数の性質（2026-12-02 追加。既存の番号は保持）
  'yd1', 'yd2', 'yd3', 'yd4', 'yd5', 'mb1', 'mb2', 'mb3', 'mb4', 'mt1', 'mt2', 'mt3', 'mt4', 'mt5', 'am1', 'am2', 'am3', 'pf1', 'pf2', 'pf3', 'pf4', 'dc1', 'dc2', 'dc3', 'fr1', 'fr2', 'fr3', 'nb1', 'nb2', 'nb3',
  // 規則性（2026-12-02 追加。既存の番号は保持）
  'ue1', 'ue2', 'ue3', 'cy1', 'cy2', 'cy3', 'sq1', 'sq2', 'sq3', 'sq4', 'gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'dp1', 'dp2', 'dp3', 'dp4', 'hy1', 'hy2', 'hy3', 'hy4', 'fg1', 'fg2', 'fg3', 'sf1', 'sf2', 'sf3',
  // 保留分（追加のみ。既存190種類の位置は保持）
  'yd6', 'nb4', 'fg4', 'fg5', 'wa4', 'tc5', 'sd6', 'bs6', 'st5', 'mi3', 'mi4', 'pr5', 'pr6', 'tr7', 'sh6', 'ou4', 'ou5', 'hr5', 'tu5', 'tu6', 'ry4', 'ry5', 'ug5', 'ug6', 'ja3', 'ja4', 'ja5', 'wd7', 'rd5', 'rd6', 'zf2', 'zf5', ...HORDER];
const C32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function itemSeed(seed, i){ return ((Math.imul(seed ^ 0x5bd1e995, 31) + Math.imul(i + 1, 0x9E3779B1)) >>> 0) || 1; }
function encodeCode(seed, ts){
  let s = ''; for(let i = 0, x = seed; i < 5; i++){ s = C32[x & 31] + s; x >>>= 5; }
  const body = ts.map(t => { const k = CODEKEYS.indexOf(t); if(k < 0) throw new Error('番号にできない: ' + t); return C32[k >> 5] + C32[k & 31]; }).join('');
  return `SD-${s}-${body}`;
}
// 番号 → { seed, items:[{t, s}] }（読めなければ null）
function decodeCode(code){
  const m = /^SD-([0-9A-Z]{5})-([0-9A-Z]{2,})$/.exec(String(code).trim().toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V'));
  if(!m || m[2].length % 2) return null;
  let seed = 0; for(const ch of m[1]){ const v = C32.indexOf(ch); if(v < 0) return null; seed = seed * 32 + v; }
  const items = [];
  for(let i = 0; i < m[2].length; i += 2){
    const a = C32.indexOf(m[2][i]), b = C32.indexOf(m[2][i + 1]), t = CODEKEYS[a * 32 + b];
    if(a < 0 || b < 0 || !t || !TPL[t]) return null;
    items.push({ t, s: itemSeed(seed, i / 2) });
  }
  return { seed, items, code: `SD-${m[1]}-${m[2]}` };
}

const API = { VERSION, TPL, ORDER, SECS, UNITS, CODEKEYS, itemSeed, encodeCode, decodeCode, make, mulberry32, Q, val };
// 版2の条件：原本の図の形に近い数だけ（2026-12-12 ユーザーの指摘）
// p11f：BFが辺の0.25〜0.75倍（Fが角に寄りすぎない）。p82・p85：EF÷横が0.5〜0.8（三角形FDEがつぶれない）
TPL.p11f.nice = ({a, b, u, v}) => { const bf = v * a / (u * b); return bf >= .25 && bf <= .75; };
TPL.p82.nice = TPL.p85.nice = ({w, e}) => e >= w * .5 && e <= w * .8;
if(typeof module !== 'undefined' && module.exports) module.exports = API;
else root.SG = API;
})(this);
