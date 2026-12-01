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

// 出題の順（原本の順）。sec ごとに例題→確認
const ORDER = [
  // 数の性質（原本の順）
  'yd1', 'yd2', 'yd3', 'yd4', 'yd5', 'mb1', 'mb3', 'mb2', 'mb4', 'mt1', 'mt2', 'mt3', 'mt4', 'mt5', 'am1', 'am2', 'am3', 'pf1', 'pf2', 'pf3', 'pf4', 'dc1', 'dc2', 'dc3', 'fr1', 'fr2', 'fr3', 'nb1', 'nb2', 'nb3',
  // 規則性（原本の順）
  'ue1', 'ue2', 'ue3', 'cy1', 'cy2', 'cy3', 'sq1', 'sq2', 'sq3', 'sq4', 'gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'dp1', 'dp2', 'dp3', 'dp4', 'hy1', 'hy2', 'hy3', 'hy4', 'fg1', 'fg2', 'fg3', 'sf1', 'sf2', 'sf3',
  // 和と差（原本の順）
  'wa1', 'wa2', 'wa3', 'ta1', 'ta4', 'ta2', 'ta3', 'tb1', 'tb2', 'tb3', 'tc1', 'tc2', 'tc3', 'tc4', 'sd1', 'sd2', 'sd3', 'sd4', 'sd5', 'se1', 'se2', 'se3', 'se4', 'se5', 'hi1', 'hi2', 'hi4', 'hi3', 'hi5', 'hi6', 'sx1', 'sx2', 'sx3', 'sx4',
  // 割合と比（原本の順）
  'ns1', 'ns2', 'ns3', 'ns4', 'ns5', 'bs1', 'bs3', 'bs4', 'bs2', 'bs5', 'st1', 'st2', 'st3', 'st4', 'mi1', 'mi2', 'pr1', 'pr2', 'pr3', 'pr4', 'bb1', 'bb2', 'bb3', 'bb4', 'sg1', 'sg2', 'sg3', 'sg4', 'sg5', 'sg6', 'nt1', 'nt2', 'nt3', 'nt4',
  // 速さ（原本の順）
  'tr1', 'tr3', 'tr5', 'tr2', 'tr4', 'tr6', 'sh1', 'sh5', 'sh2', 'sh3', 'sh4', 'ou1', 'ou2', 'ou3', 'hr1', 'hr2', 'hr3', 'hr4', 'ck1', 'ck2', 'ck4', 'ck3', 'tu1', 'tu2', 'tu3', 'tu4', 'ry1', 'ry2', 'ry3', 'ug1', 'ug2', 'ug3', 'ug4',
  // 場合の数（原本の順）
  'ja1', 'ja2', 'jb1', 'jb4', 'jb6', 'jb3', 'jb5', 'cr2', 'cr3', 'cr1', 'ka1', 'ka3', 'ka2', 'ka4', 'ka5', 'kb1', 'kb2', 'kb4', 'kb3', 'wd1', 'wd3', 'wd5', 'wd6', 'rd1', 'rd3', 'rd2', 'rd4', 'zf1', 'zf3', 'zf4',
];
const SECS = {
  yd: '約数', m1: '倍数①', m2: '倍数②', am: 'あまりに関する問題', pf: '素因数分解', dc: '小数', fr: '分数', nb: 'N進数',
  ue: '植木算', cy: '周期算', s1: '数列①', s2: '数列②', dp: '段階を追って調べる問題', hy: '数表', fg: '図形と規則', sf: 'シャッフル',
  wa: '和差算・分配算', t1: 'つるかめ算①', t2: 'つるかめ算②（3種類）', t3: 'つるかめ算③（決まらない個数）', sk: '消去算', sa: '差集め算', hk: '平均', sy: '集合',
  ns: '食塩水', bs: '倍数算', st: '相当算', mi: 'マルイチ算', pr: '正比例・反比例', bb: '売買損益', sg: '仕事算', nt: 'ニュートン算',
  tr: '旅人算と比', sh: '周回の旅人算', ou: '往復の旅人算', hr: '速さと比の利用', ck: '時計算', tu: '通過算', ry: '流水算', ug: '動く歩道・エスカレーター',
  j1: '順列①', j2: '順列②', cd: 'カードの並べ方', k1: '組み合わせ①', k2: '組み合わせ②', wb: '和分解', mc: '道順', zk: '図形と場合の数',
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
];

/* ── 問題を作る ──
   make(t, seed) → { t, s, g, lead, subs, steps }。原本の数のときは seed = 0 */
function make(t, seed){
  const def = TPL[t];
  if(!def) throw new Error('ひな形がない: ' + t);
  if(seed === 0){ const b = def.build(def.book); if(!b) throw new Error('原本の数で作れない: ' + t); return Object.assign(b, { t, s: 0, g: def.book }); }
  for(let bump = 0; bump < 20; bump++){
    const rnd = mulberry32((seed + bump * 0x9E3779B1) | 0);
    for(let i = 0; i < 4000; i++){
      const g = def.pick(rnd);
      // 原本と同じ数は出さない
      if(Object.keys(def.book).every(k => g[k] === def.book[k])) continue;
      let b = null;
      try { b = def.build(g); } catch(e){ b = null; }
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
  'ue1', 'ue2', 'ue3', 'cy1', 'cy2', 'cy3', 'sq1', 'sq2', 'sq3', 'sq4', 'gs1', 'gs2', 'gs3', 'gs4', 'gs5', 'dp1', 'dp2', 'dp3', 'dp4', 'hy1', 'hy2', 'hy3', 'hy4', 'fg1', 'fg2', 'fg3', 'sf1', 'sf2', 'sf3'];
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

const API = { TPL, ORDER, SECS, UNITS, CODEKEYS, itemSeed, encodeCode, decodeCode, make, mulberry32, Q, val };
if(typeof module !== 'undefined' && module.exports) module.exports = API;
else root.SG = API;
})(this);
