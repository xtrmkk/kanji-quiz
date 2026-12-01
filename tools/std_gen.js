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

// 出題の順（原本の順）。sec ごとに例題→確認
const ORDER = ['tr1', 'tr3', 'tr5', 'tr2', 'tr4', 'tr6', 'sh1', 'sh5', 'sh2', 'sh3', 'sh4'];
const SECS = { tr: '旅人算と比', sh: '周回の旅人算' };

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

const API = { TPL, ORDER, SECS, make, mulberry32, Q, val };
if(typeof module !== 'undefined' && module.exports) module.exports = API;
else root.SG = API;
})(this);
