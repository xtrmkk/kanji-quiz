/* ── 算数スタンダード（上位校への算数STANDARD）の速さを、数値を替えて出す（ブラウザと Node で共通）──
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

// 出題の順（原本の順）。sec ごとに例題→確認
const ORDER = ['tr1', 'tr3', 'tr5', 'tr2', 'tr4', 'tr6', 'sh1', 'sh5', 'sh2', 'sh3', 'sh4',
  'ou1', 'ou2', 'ou3', 'hr1', 'hr2', 'hr3', 'hr4', 'ck1', 'ck2', 'ck4', 'ck3',
  'tu1', 'tu2', 'tu3', 'tu4', 'ry1', 'ry2', 'ry3', 'ug1', 'ug2', 'ug3', 'ug4',
  'ns1', 'ns2', 'ns3', 'ns4', 'ns5'];
const SECS = { tr: '旅人算と比', sh: '周回の旅人算', ou: '往復の旅人算', hr: '速さと比の利用', ck: '時計算', tu: '通過算', ry: '流水算', ug: '動く歩道・エスカレーター', ns: '食塩水' };
// 単元（テキストの「数量編」の章）。sec をまとめたもの
const UNITS = [
  { key: 'hayasa', name: '速さ', secs: ['tr', 'sh', 'ou', 'hr', 'ck', 'tu', 'ry', 'ug'] },
  { key: 'wariai', name: '割合と比（食塩水）', secs: ['ns'] },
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

const API = { TPL, ORDER, SECS, UNITS, make, mulberry32, Q, val };
if(typeof module !== 'undefined' && module.exports) module.exports = API;
else root.SG = API;
})(this);
