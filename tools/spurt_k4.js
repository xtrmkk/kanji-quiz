/* 算数ラストスパート 夏期第4回「麻布の「誘導問題」を楽しむ」の大問（部品と決まりは spurt_gen.js） */
(function(f){ if(typeof module !== 'undefined' && module.exports) module.exports = f; else (self.LS_ROUNDS = self.LS_ROUNDS || []).push(f); })(function(H){
'use strict';
const { n, near, gcd, fr, U, disp, txt, box, ans, raw, svg, T, L, circ, shikaku, arc } = H;
const TPL = {};
const B = s => `<b>${s}</b>`, N = x => +n(x), rng = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const tl = (x, y, w, h) => txt(x, y, w, `<div style="line-height:7mm">${h}</div>`);
const ld = (y, no, h) => tl(14, y, 130, `<span class="no" style="margin-right:3mm">${no}</span>${h}`);
const frame = (x, y, w, h, s) => raw(x, y, w, h, `<div style="box-sizing:border-box;width:100%;height:100%;border:.3mm solid #000;padding:1mm 2.5mm;font-size:10.5pt;line-height:7mm">${s}</div>`);
// 計算欄の無い小問の解説（枠の外に、解答を出したときだけ見える）
const memo = (x, y, w, h, s) => raw(x, y, w, h, `<div class="sol" style="padding:0;font-size:8.2pt;line-height:1.42">${s}<!--sol--></div>`);
const tate = (x, y, h) => `<div class="pre" style="left:${x}mm;top:${y}mm;height:${h}mm">答</div>`;

/* ───── ウォーミングアップ [0] 1つおきに取り除く ───── */
const two = N0 => { let p = 1; while(p * 2 <= N0) p *= 2; return p; };
TPL.k4w0 = {
  round: 14, level: 'A', no: 0, field: '規則性', name: '1つおきに取り除く', src: '夏期第4回 ウォーミングアップ [0]', subs: 5,
  book: { p: 16, t: 13, q: 17, N: 2027 },
  pool(){
    const o = [], Ns = [2024, 2025, 2026, 2028, 2029, 2030, 2035, 1000, 1100, 1300, 1500, 700, 800, 900, 3000, 2500, 600, 1200], ts = [11, 6, 9, 14, 3, 12, 7, 10, 5];
    Ns.forEach((N0, i) => { o.push({ p: 16, t: ts[i % 9], q: 18 + i % 4, N: N0 }); if(i % 3 === 0) o.push({ p: 8, t: 2 + i % 5, q: 9 + (i / 3) % 3, N: N0 + 7 }); });
    return o;
  },
  ans({ p, t, q, N: N0 }){ return [p, t + 1, 2 * (q - p), 2 * p, 2 * (N0 - two(N0))]; },
  make(g){
    const { p, t, q, N: N0 } = g, a = this.ans(g), k = q - p, P = two(N0), d = N0 - P, last = 2 * d - 1, R = 20.5;
    const ring = svg(47, 48, `<circle cx="23.5" cy="24" r="${R}"/>` + rng(1, p).map(i => { const z = 2 * Math.PI * (i - 1) / p, x = 23.5 + R * Math.sin(z), y = 24 - R * Math.cos(z); return `<circle cx="${x}" cy="${y}" r="2" style="fill:#fff"/>` + T(x, y + 1.05, i, 'middle', 2.8); }).join(''));
    const lap = m => { const s = []; for(let j = 1; j < m; j *= 2) s.push([j, rng(0, m / (2 * j) - 1).map(i => circ(j + 2 * j * i))]); return s; };
    const first = p === 16 ? '1，3，5，7，9，…，15，2，6，…' : '1，3，5，7，2，6，…';
    const same = `＜取り除き始めた位置の数字から見て，反時計回りに1つ隣の位置にある数字が最後に残る＞`;
    const q1 = (y, no, h, i, s) => [tl(14, y, 130, `(${no}) ${h}（答えだけでよい．）`), ans(106.5, y + 14.5, 38, 14, '答', '', a[i]), memo(14, y + 14.6, 82, 22, s)];
    return [[
      ld(30, 0, `<span style="float:right;width:47mm;height:55mm;margin-left:2mm">${ring}</span>例えば，右図のように，円上に ${B(p)} 個の点を同じ間隔に並べ，右回りに ${B(1)} から ${B(p)} までの番号をつけます．ここで，次のような規則で番号を取り除いていきます．<br>（規則）　ある数から始めて右回りに，${B(1)} つおきに取り除いていく．引き続いて，${B(2)} 周目からも残った数について，${B(1)} つおきに取り除いていく．<br>　このとき，右の図では，${B(1)} から始めると取り除かれる数は，<span style="display:block;text-align:center">${B(first)}</span>です．このとき，次の問いに答えなさい．`),
      ...q1(116, 1, `円上に ${B(1)} から ${B(p)} までの ${B(p)} 個の点があります．${B(1)} から始めると，最後に残った数はいくつですか．`, 0,
        lap(p).map(([j, s], i) => `（${i + 1}周目）${s.length > 1 ? s.join('') : s[0]} ⇒ ${2 * j}の倍数が残る`).join('<br>') + `<br>したがって，最後に残った数は${U(a[0])}です。`),
      ...q1(154, 2, `円上に ${B(1)} から ${B(p)} までの ${B(p)} 個の点があります．残る数を ${B(t)} にしたいとき，どの数から始めればよいでしょうか．`, 1,
        `(1)で①から始めると${circ(p)}が残るので，${same}とわかります。${circ(t)}を残すには，時計回りに1個隣の${U(a[1])}から始めます。`),
      ...q1(192, 3, `円上に ${B(1)} から ${B(q)} までの ${B(q)} 個の点があります．${B(1)} から始めると，最後に残った数はいくつですか．`, 2,
        `${q}個から${rng(1, k).map(i => circ(2 * i - 1)).join('')}の${k}個を取り除くと${p}個になり，(1)と同じ状況になります。このとき${circ(2 * k + 1)}から始めるので，反時計回りに1個隣の${U(a[2])}が残ります。`),
      ...q1(230, 4, `円上に ${B(1)} から ${B(2 * p)} までの ${B(2 * p)} 個の点があります．${B(1)} から始めると，最後に残った数はいくつですか．`, 3,
        `1周目が終わると2の倍数の${p}個が残り，②から始めるので，(1)と同じ状況です。②から反時計回りに1個隣の${U(a[3])}が残ります。`),
    ], [
      tl(14, 22, 130, `(5) 円上に ${B(1)} から ${B(N0)} までの ${B(N0)} 個の点があります．${B(1)} から始めると，最後に残った数はいくつですか．`),
      box(14, 38, 130, 156, `(4)のしくみを逆に考えていくと，1周がどんどん2倍になっていく 64個，128個，256個，512個，1024個，… の場合でも，<br>${same}<br>ということになります。<br><br>${N0}以下で${N0}に近い数字は，64，128，256，512，1024，2048，… のうちで${P}になります。よって，${N0}から何個か取り除いて${P}個の状態を作ればよいのです。<br>${N0}−${P}＝${d}（個）…取り除く個数<br>1＋2×（${d}−1）＝${last}…${d}番目に取り除かれた数<br>いま，残された個数は${P}個で，この後${last + 2}の数字から取り除き始めることになります。以上より，求める答えは反時計回りに1個隣の${U(a[4])}だとわかります。`),
      ans(24, 195.5, 38.5, 14, '答', '', a[4]),
    ]];
  },
};

/* ───── レベルA [1] 交わらない弦 ───── */
// m 個の点の、交わらない弦の引き方をすべて書き出す（点は上から右回りに 0〜m-1）
const nets = p => { if(!p.length) return [[]]; const o = []; for(let i = 1; i < p.length; i += 2) for(const a of nets(p.slice(1, i))) for(const b of nets(p.slice(i + 1))) o.push([[p[0], p[i]], ...a, ...b]); return o; };
const disk = (cx, cy, R, m, ch, lab = '') => { const P = i => { const z = 2 * Math.PI * i / m; return [cx + R * Math.sin(z), cy - R * Math.cos(z)]; };
  return `<circle cx="${cx}" cy="${cy}" r="${R}"/>` + ch.map(([a, b]) => L(...P(a), ...P(b))).join('') + rng(0, m - 1).map(i => { const [x, y] = P(i); return `<circle cx="${x}" cy="${y}" r=".5" class="f"/>`; }).join('') + (lab ? T(cx - R, cy - R + .6, lab, 'middle', 2.9) : ''); };
const EX6 = [[[0, 5], [1, 4], [2, 3]], [[0, 5], [1, 2], [3, 4]], [[0, 3], [1, 2], [4, 5]], [[0, 1], [2, 3], [4, 5]], [[0, 1], [2, 5], [3, 4]]];
TPL.k4a1 = {
  round: 14, level: 'A', no: 1, field: '場合の数', name: '交わらない弦', src: '夏期第4回 レベルA [1]', subs: 3, lab: ['(1)①', '(1)②', '(2)'], hide: ['s'],
  book: { s: 0 },
  pool(){ return rng(1, 7).map(s => ({ s })); },
  ans(){ return ['図', 14, 42]; },
  make({ s }){
    const c0 = [s, (s + 7) % 8], all = nets(rng(1, 6).map(i => (s + i) % 8)), pos = [0, 1, 2, 3, 4, 5].map(i => [47.5 - 26 + 36.5 * (i % 3), i < 3 ? 26 : 76]);
    const small = (m, list, w) => svg(w, 19, list.map(([c, l], i) => disk(11 + i * (w - 6) / list.length, 10.5, 7, m, c, l)).join(''));
    return [[
      ld(30, 1, `円周上の ${B(2)} 点を結んでできるまっすぐな線のことを<ruby>弦<rt style="font-size:.5em">げん</rt></ruby>といいます．<br>　いま，円周上に偶数個の点があるとき，それらの点から ${B(2)} 点ずつ結んで内部で互いに交わらない弦を引いていきます．このとき，円周上のどの点も必ず ${B(1)} 回だけ選ぶものとします．<br>　例えば，円周上に ${B(6)} 個の点があるときは，下の例のように ${B(5)} 通りの引き方があります．`),
      raw(14, 73, 130, 58, svg(130, 58, EX6.map((c, i) => disk(18.8 + 41.7 * (i % 3), i < 3 ? 14 : 43, 13, 6, c)).join(''))),
      tl(14, 133, 92, `(1) 円周上に ${B(8)} 個の点があるとき，何通りの引き方があるかを考えます．`),
      tl(14, 150, 94, `① 右の図のように ${B(1)} 本の弦を引きました．<br>残りの弦の引き方を，答のらんに一つずつすべてかきなさい．ただし，答のらんはすべて使うとは限りません．`),
      raw(114, 137, 32, 32, svg(32, 32, disk(16, 16, 14, 8, [c0]))),
      tate(16, 180, 97),
      raw(26, 180, 116, 97, `<div style="position:absolute;inset:0;border:.3mm solid #000"></div>` + `<div style="position:absolute;left:0;top:0">${svg(116, 97, pos.map(([x, y]) => disk(x, y, 14.5, 8, [c0])).join(''))}</div>`
        + `<div class="sol" style="position:absolute;left:0;top:0;padding:0">${svg(116, 97, all.map((c, i) => `<g data-m="${c.map(z => z.join('-')).join(',')}">${disk(pos[i][0], pos[i][1], 14.5, 8, [c0, ...c])}</g>`).join('') + T(pos[5][0], pos[5][1] + 1, '（使わない）', 'middle', 3.6))}<!--sol--></div>`),
    ], [
      tl(14, 22, 130, `② ①の場合も含めて，全部で何通りの引き方がありますか．`),
      box(14, 30, 130, 74, `例で6個，(1)で8個，(2)で10個の点がある場合を調べるので，まず2個，4個の場合を求めておきます。　(ア) 2個 → 1通り　　(イ) 4個 → 2通り<br>(ウ) 8個の点のうち，いちばん上の点と結ぶ弦で場合分けをします。${small(8, [[[[0, 7]], '(エ)'], [[[0, 5]], '(オ)'], [[[0, 3]], '(カ)'], [[[0, 1]], '(キ)']], 104)}(エ)は，①と同じように残りの6個の点の引き方なので5通りです。<br>(オ)は左側の2点の引き方が(ア)より1通り，右側の4点の引き方が(イ)より2通りあるので 1×2＝2通りです。<br>(カ)は(オ)と対称なので2通り，(キ)は(エ)と対称なので5通りです。<br>したがって，8個の点があるとき，5×2＋2×2＝${U('14通り')}の引き方があることがわかります。`),
      ans(22, 105.5, 42.5, 14, '答', '通り', 14),
      tl(14, 124, 130, `(2) 円周上に ${B(10)} 個の点があるとき，何通りの引き方がありますか．`),
      box(14, 132, 130, 122, `10個の点のうち，いちばん上の点と結ぶ弦で場合分けをします。${small(10, [[[[0, 9]], '(ク)'], [[[0, 7]], '(ケ)'], [[[0, 5]], '(コ)'], [[[0, 3]], '(サ)'], [[[0, 1]], '(シ)']], 122)}(ク)と(シ)は，残りの8個の点の引き方なので14通り，<br>(ケ)と(サ)は，2個の点と6個の点に分かれるので 1×5＝5通り，<br>(コ)は，4個の点と4個の点に分かれるので 2×2＝4通りです。<br>したがって，10個の点があるとき，14×2＋5×2＋4＝${U('42通り')}の引き方があることがわかります。`),
      ans(22.5, 255.5, 43, 14, '答', '通り', 42),
    ]];
  },
};

/* ───── レベルB [2] 2つの箱のカード ───── */
const cnt = (a, b, M) => { let c = 0; for(let i = 1; i <= a; i++) for(let j = 1; j <= b; j++) if(i * j % M === 0) c++; return c; };
TPL.k4b2 = {
  round: 14, level: 'B', no: 2, field: '数の性質', name: '2つの箱のカード', src: '夏期第4回 レベルB [2]', subs: 3,
  book: { M: 6, a: 8, b: 18, N: 2027 },
  pool(){
    const o = [], Ns = [2024, 2025, 2026, 2028, 2029, 1000, 1003, 1500, 500, 2030, 2031, 3000, 604, 1205, 2006, 1507, 1108, 909];
    Ns.forEach((N0, i) => [6, 10].forEach((M, j) => { const r = N0 % M; if(!cnt(r, r, M)) return; o.push({ M, a: M === 6 ? [7, 9, 10, 11][(i + j) % 4] : [8, 9, 11, 12][(i + j) % 4], b: M * [4, 2, 5, 7, 6][(i + j) % 5], N: N0 }); }));
    return o;
  },
  ans({ M, a, b, N: N0 }){ const q = Math.floor(N0 / M), r = N0 % M; return [cnt(a, a, M), b / M, q * q * cnt(M, M, M) - q + 2 * q * cnt(M, r, M) + cnt(r, r, M)]; },
  make(g){
    const { M, a, b, N: N0 } = g, A = this.ans(g), q = Math.floor(N0 / M), r = N0 % M, c = cnt(M, M, M), e = cnt(M, r, M), f = cnt(r, r, M), qa = q * q * c - q;
    // たて i＝1..R（箱A）、よこ j＝1..C（箱B）の表。積が M の倍数なら○、同じ数どうしなら●
    const tab = (R, C, z, bl) => { const td = (s, h) => `<td style="border:.2mm solid;width:${z}mm;height:${z}mm;padding:0;text-align:center;line-height:1;font-size:${z * (h ? .62 : .78)}mm">${s}</td>`;
      return `<table style="border-collapse:collapse;color:inherit"><tr>${td('', 1)}${rng(1, C).map(j => td(j, 1)).join('')}</tr>${rng(1, R).map(i => `<tr>${td(i, 1)}${rng(1, C).map(j => td(i * j % M ? '' : bl && i === j ? '●' : '○')).join('')}</tr>`).join('')}</table>`; };
    const head = (t, w) => `<div style="display:inline-block;vertical-align:top;margin:0 2mm 1mm 0"><div style="text-align:center;font-size:7.4pt;line-height:1.3">箱B</div><div style="display:flex;align-items:center"><span style="writing-mode:vertical-rl;font-size:7.4pt">箱A</span>${t}</div></div>`;
    const c2 = b / M, S = 42, u = S / c2, dg = svg(56, 50, rng(0, c2).map(i => L(9, 5 + u * i, 9 + S, 5 + u * i, 'd') + L(9 + u * i, 5, 9 + u * i, 5 + S, 'd')).join('') + L(9, 5, 9 + S, 5 + S)
      + rng(1, c2).map(i => { const w = u / M; return `<rect x="${9 + u * (i - 1)}" y="${5 + u * (i - 1)}" width="${u}" height="${u}"/><circle cx="${9 + u * i - w / 2}" cy="${5 + u * i - w / 2}" r="${Math.max(.65, Math.min(.9, w / 2))}" class="f"/>` + T(9 + u * i - w / 2, 3.8, M * i, 'middle', 2.6) + T(8, 5 + u * i - w / 2 + 1, M * i, 'end', 2.6); }).join(''));
    const all = svg(58, 46, `<path d="M14 6H54V42H14ZM48 6V42M14 36.5H54"/>` + T(31, 4.4, `${q}周期（${q * M}枚）`, 'middle', 2.7) + T(51.5, 4.4, `${r}枚`, 'middle', 2.7) + T(13, 20, `${q}周期`, 'end', 2.7) + T(13, 23.4, `（${q * M}枚）`, 'end', 2.5) + T(13, 40.4, `${r}枚`, 'end', 2.7) + T(31, 22, 'ア') + T(51, 22, 'イ') + T(31, 40.6, 'ウ') + T(51, 40.6, 'エ'));
    const z = M === 6 ? 4 : 3.4, z1 = a > 10 ? 4.3 : 5;
    return [[
      ld(30, 2, `以下の問いに答えなさい．`),
      tl(14, 38, 130, `(1) 箱 ${B('A')}，${B('B')} の中にそれぞれ${shikaku(1)}から${shikaku(a)}の ${B(a)} 枚のカードが入っています．箱 ${B('A')} から ${B(1)} 枚，箱 ${B('B')} から ${B(1)} 枚カードを取り出します．取り出したカードに書かれた ${B(2)} つの数の積が ${B(M)} の倍数になるような取り出し方は全部で何通りありますか．`),
      box(14, 68, 130, 70, `表にまとめると下のようになります。全部で${U(A[0] + '通り')}です。<br>${head(tab(a, a, z1))}`),
      ans(101.7, 139.5, 29, 14, '答', '通り', A[0]),
      tl(14, 156, 130, `(2) 箱 ${B('A')}，${B('B')} の中にそれぞれ${shikaku(1)}から${shikaku(b)}の ${B(b)} 枚のカードが入っています．箱 ${B('A')} から ${B(1)} 枚，箱 ${B('B')} からは，${B('A')} から取り出したカードと<u>同じカード</u>を ${B(1)} 枚取り出します．取り出したカードに書かれた ${B(2)} つの数の積が ${B(M)} の倍数になるような取り出し方は全部で何通りありますか．`),
      box(14, 186, 130, 77, `周期は${M}×${M}の${M * M}マス分となります。下の左図で，1周期（${M * M}マス）の中で条件に当てはまるのは，箱Aと箱Bから「${M}」のカードをそれぞれ取り出したときの1通り（●の部分）のみであることがわかります。そして下の右図から，${shikaku(1)}から${shikaku(b)}までの範囲で考えると，全部で${U(A[1] + '通り')}あることがわかります。<br>${head(tab(M, M, z, 1))}<span style="display:inline-block;vertical-align:top">${dg}</span>`),
      ans(101.7, 264.5, 29, 14, '答', '通り', A[1]),
    ], [
      tl(14, 22, 130, `(3) 箱 ${B('A')}，${B('B')} の中にそれぞれ${shikaku(1)}から${shikaku(N0)}の ${B(N0)} 枚のカードが入っています．箱 ${B('A')} から ${B(1)} 枚，箱 ${B('B')} から，${B('A')} から取り出したカードとは<u>異なるカード</u>を ${B(1)} 枚取り出します．このとき，取り出したカードに書かれた ${B(2)} つの数の積が ${B(M)} の倍数になるような取り出し方は全部で何通りありますか．`),
      box(14, 52.5, 130, 151.5, `<div class="rt">${all}</div>${N0}÷${M}＝${q}周期あまり${r}より，右図のようにアからエに分けて全体を考えます。<br><b>ア</b>について<br>(2)の1周期の表に○と●を合わせると${c}個あるので，同じカードの${q}通りをのぞいて，<br>${q}×${q}×${c}−${q}＝<u>${qa}通り</u>あることがわかります。<div style="clear:both;padding-top:1mm"><div class="rt">${head(tab(M, r, z))}</div><b>イ</b>について<br>(2)の1周期の表から，右図の部分が${q}周期分たてに並んでいることがわかりますので，${e}通り×${q}周期＝<u>${e * q}通り</u>あります。<br>対称性から<b>ウ</b>についても同じ<u>${e * q}通り</u>あることもわかります。</div><div style="clear:both;padding-top:1mm"><div class="rt">${head(tab(r, r, z))}</div><b>エ</b>について<br>(2)の1周期の表から，右図の部分がエに当てはまります。${f ? `この中には<u>${f}通り</u>の○があります。` : 'この中に○はないので，<u>0通り</u>です。'}<br>以上より，${qa}＋${e * q}×2${f ? `＋${f}` : ''}＝${U(A[2] + '通り')}が求める答えです。</div>`),
      ans(21.5, 205.5, 33, 14, '答', '通り', A[2]),
    ]];
  },
};
/* ───── レベルC [3] 2をかけ続けた数の余り ───── */
const pw = (e, m) => { let r = 1; for(let i = 0; i < e; i++) r = r * 2 % m; return r; };
const per = m => { let k = 1, r = 2 % m; while(r !== 1){ r = r * 2 % m; k++; } return k; };
const BC = [7, 37, 714, 1276, 1895, 1913, 2013, 4045];
const picks = ({ p, q, r, E }) => { const m = p * q, R = m * r; if(R === 2023 && E === 2023) return BC;
  const v = pw(E, R), b = pw(E, m), o = [v]; [7 + E % 5, Math.round(.02 * R) + 3, 6 * m, Math.round(.41 * R), Math.round(.63 * R), Math.round(.86 * R), R - 10, 2 * R - 1].forEach(x => { while(x % m === b || o.includes(x)) x--; if(o.length < 8) o.push(x); });
  return o.sort((x, y) => x - y); };
TPL.k4c3 = {
  round: 14, level: 'C', no: 3, field: '数の性質', name: '2をかけ続けた数の余り', src: '夏期第4回 レベルC [3]', subs: 5, lab: ['(1)①', '(1)②', '(2)①', '(2)②', '(3)'], sep: ['，'],
  book: { p: 7, q: 17, r: 17, E: 2023 },
  pool(){
    const o = [];
    for(const [p, q, r] of [[7, 17, 17], [7, 31, 9], [5, 17, 23], [5, 31, 13], [7, 17, 11], [5, 17, 29]]) for(let E = 2020; E <= 2100; E++){
      const a = pw(E, p), b = pw(E, q), m = p * q, v = pw(E, m * r);
      if(b % p !== a || b === a || v < 2 * m || o.filter(x => x.p === p && x.q === q && x.r === r).length >= 5 || p === 7 && b === 9) continue;
      o.push({ p, q, r, E });
    }
    return o;
  },
  ans({ p, q, r, E }){ return [rng(1, 7).map(i => pw(i, p)), pw(E, p), pw(E, q), pw(E, p * q), pw(E, p * q * r)]; },
  make(g){
    const { p, q, r, E } = g, [ls, a, b, , v] = this.ans(g), m = p * q, R = m * r, tp = per(p), tq = per(q), ch = picks(g), P2 = `2<sup>${E}</sup>`;
    const kk = (x, y) => `[${x}，${y}]`, cy = rng(1, tp).map(i => pw(i, p));
    const cell = (i, j) => { const k = i * 4 + j - i, x = 29 + 27.7 * j, y = 142 + 18.5 * i; return `<div class="ab" style="left:${x}mm;top:${y}mm;width:28mm;height:6.8mm;font-size:10.5pt">${kk(k + 1, p)}</div><div class="ab" style="left:${x}mm;top:${y + 6.5}mm;width:28mm;height:12.3mm"><b class="av">${ls[k]}</b></div>`; };
    const X0 = 4, X1 = 116, up = (x1, x2, y, s) => arc(x1, y, x2, y, -4.4, s, 2.9), thick = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" style="stroke-width:.8"/>`;
    const xa = 107, xb = 90, sup = T(60, 6.6, `2<tspan font-size="2" dy="-1.1">${E}</tspan>`, 'middle', 3.1);
    const f1 = svg(122, 44, L(X0, 3, X0, 40) + L(X1, 3, X1, 40) + rng(0, 2).map(i => L(X0, 9 + 11 * i, X1, 9 + 11 * i)).join('') + up(X0, X1, 9, '　　　　') + sup + up(X0, xa, 20, `${p}の倍数`) + up(xa, X1, 20, a) + thick(xa, X1, 20) + T((xa + X1) / 2, 23.2, 'あまり', 'middle', 2.3)
      + up(X0, xb, 31, `${q}の倍数`) + up(xb, X1, 31, b) + thick(xb, X1, 31) + arc(X0, 31, xb, 31, 4.4, `　ここも${p}の倍数　`, 2.9) + arc(xb, 31, xa, 31, 4, b - a, 2.9) + arc(xa, 31, X1, 31, 4, a, 2.9) + L(xb, 24, xb, 40, 'd') + L(xa, 13, xa, 40, 'd') + T((X0 + xb) / 2, 41.6, `↓ ${p}と${q}の公倍数`, 'middle', 3));
    const yb = 104, ya = 74, f2 = svg(122, 42, L(X0, 3, X0, 38) + L(X1, 3, X1, 38) + rng(0, 2).map(i => L(X0, 9 + 11 * i, X1, 9 + 11 * i)).join('') + up(X0, X1, 9, '　　　　') + sup + up(X0, yb, 20, `${m}の倍数`) + up(yb, X1, 20, b) + thick(yb, X1, 20) + T((yb + X1) / 2, 23.2, 'あまり', 'middle', 2.3)
      + up(X0, ya, 31, `${R}の倍数`) + up(ya, X1, 31, `${R - 1}以下`) + thick(ya, X1, 31) + arc(ya, 31, yb, 31, 4, '★', 2.9) + arc(yb, 31, X1, 31, 4, b, 2.9) + L(yb, 13, yb, 38, 'd') + L(ya, 24, ya, 38) + T((ya + X1) / 2, 39.6, 'あまり', 'middle', 2.7));
    const td = (s, x = '') => `<td style="border:.2mm solid;text-align:center;padding:0 1mm;min-width:9mm;${x}">${s}</td>`;
    const tq1 = `<table style="border-collapse:collapse;color:inherit;font-size:inherit;margin:1mm 0"><tr>${td('')}${rng(1, tq + 1).map(i => td(i)).join('')}${td('…')}</tr><tr>${td('')}${rng(1, tq + 1).map(i => td(`2<sup>${i}</sup>`)).join('')}${td('…')}</tr><tr>${td(`÷${q}の<br>あまり`, 'line-height:1.25')}${rng(1, tq + 1).map(i => td(pw(i, q), i === 1 || i === tq + 1 ? 'font-weight:800' : '')).join('')}${td('…')}</tr></table>`;
    const am = (e, t) => `${e}÷${t}＝${Math.floor(e / t)}周期${e % t ? `あまり${e % t}` : 'でちょうどわりきれる（周期の最後の数）'}`;
    const bad = ch.filter(x => x !== v).map(x => `${x}＝${m}×${Math.floor(x / m)}＋<u>${x % m}</u>`).join('，');
    const ap = (y, x, k, w2) => `答　<span style="font:500 14pt 'Hiragino Mincho ProN',serif">${kk(E, k)} ＝</span>`;
    return [[
      ld(30, 3, `${B(2)} を ${B('P')} 個かけてできる数を ${B('Q')} で割ったときの余りを ${B('[P，Q]')} と表すことにします．<br>　例えば<br>　　${B('[8，3]')} は，${B('2×2×2×2×2×2×2×2＝256')}　${B('256÷3＝85')} あまり ${B(1)}<br>　　なので ${B('[8，3]＝1')}<br>　　${B('[8，21]')} は，${B('2×2×2×2×2×2×2×2＝256')}<br>　　　　　　　　　${B('256÷21＝12')} あまり ${B(4)}<br>　　なので ${B('[8，21]＝4')}<br>　となります．<br>　また，「${B(2)} を ${B(1)} 個かける」とは ${B(2)} を表すものとします．例えば，<br>　　${B('[1，6]＝2')} です．`),
      tl(14, 117, 130, `(1) 次の問いに答えなさい．<br>① ${rng(1, 6).map(i => B(kk(i, p))).join('，')}，<br>　${B(kk(7, p))} の値をそれぞれ答えなさい．`),
      tate(18, 142, 14), rng(0, 3).map(j => cell(0, j)).join('') + rng(1, 3).map(j => cell(1, j)).join(''),
      tl(14, 183, 130, `② ${B(kk(E, p))} の値を答えなさい．`),
      box(14, 191.5, 130, 39, `①を調べていくと，<br>${rng(1, 7).map(i => `${i === 1 ? 2 : pw(i - 1, p) + '×2'}÷${p}＝${Math.floor((i === 1 ? 2 : pw(i - 1, p) * 2) / p)}あまり${ls[i - 1]}`).join('，')}<br>（前の余りに2をかけて${p}で割れば，次の余りがわかります。）<br>となり，${cy.join('，')}が周期となってくり返すことがわかります。この規則性から，<br>${am(E, tp)}より，${U(a)}と判明します。`),
      ans(114.4, 232.5, 29.6, 14, ap(0, 0, p), '', a),
    ], [
      tl(14, 22, 130, `(2) 次の問いに答えなさい．<br>① ${B(kk(E, q))} の値を答えなさい．`),
      box(14, 38, 130, 79, `(1)①の作業を，今度は割る数を${q}として調べることになります。<br>「2を3回かける」計算を「2<sup>3</sup>」，「2を8回かける」ことを「2<sup>8</sup>」と表すことにします。${tq1}上の表から，${tq}個で1周期となることがわかります。<br>${am(E, tq)}より，求める答えは${U(b)}です。`),
      ans(63.3, 118.5, 29, 14, ap(0, 0, q), '', b),
      tl(14, 138, 130, `② ${B(`${m}＝${p}×${q}`)} です．${B(kk(E, m))} の値を答えなさい．`),
      box(14, 146.5, 130, 115.5, `ここまででわかったことを整理します。<br>(1)から ${P2} は，「${p}で割ると${a}あまる数」です。つまり「${p}の倍数＋${a}」です。<br>(2)①から ${P2} は，「${q}で割ると${b}あまる数」です。つまり「${q}の倍数＋${b}」です。<br>「${p}の倍数＋${a}」と「${q}の倍数＋${b}」のどちらも満たす数が ${P2} です。<br>この関係を下のような線分図に可視化します。（${b}−${a}＝${b - a} も${p}の倍数です。）<div style="margin:1mm 0">${f1}</div>図から，${P2} は「${p}と${q}の公倍数（＝${m}の倍数）より${b}大きい数」と言えることになりますので，${kk(E, m)}の値は${U(b)}となります。`),
      ans(71, 263.5, 29, 14, ap(0, 0, m), '', b),
    ], [
      tl(14, 22, 130, `(3) ${B(`${R}＝${m}×${r}`)} です．${B(kk(E, R))} の値を下の中から ${B(1)} つ選んで答えなさい．`),
      raw(14, 37.5, 130, 14, `<div style="box-sizing:border-box;width:100%;height:100%;border:.3mm solid #000;display:flex;align-items:center;justify-content:center;font-size:13pt">${ch.join('， ')}</div>`),
      box(14, 53, 130, 141, `${R}＝${p}×${q}×${r}です。(2)と同じように線分図で整理すると下のようになります。<div style="margin:1mm 0">${f2}</div>${P2} を${R}で割ったときのあまりは，${R}−1＝${R - 1}以下です。また，${R}の倍数は，すべて${m}の倍数ですから，上の図の★も${m}の倍数です。<br>つまり${kk(E, R)}の値は，「${m}の倍数＋${b}」となる数でかつ${R - 1}以下の数となります。言い換えると「${m}で割ると${b}余る数」です。<br>求める答えを選択肢の中から選ぶと，${v}＝${m}×${Math.floor(v / m)}＋${b}より，${U(v)}となります。<br>残りの選択肢は以下のようになり，どれも適しません。<br>${bad}`),
      ans(114, 195.5, 29.5, 14, '答', '', v),
    ]];
  },
};

/* ───── チャレンジテストⅣ [1] 逆数の和 ───── */
const dbl = s => `‖${s}‖`, kana = s => shikaku(s);
TPL.k4t1 = {
  round: 14, level: 'B', no: 1, field: '数の性質', name: '逆数の和と差', src: '夏期第4回 チャレンジテストⅣ [1]', subs: 4,
  book: { u: 7, w: 132, h: 10, K: 32 },
  pool(){ const o = []; [5, 8, 9, 11, 12, 13, 15, 16, 20].forEach((u, i) => [6, 8, 12, 14, 16, 18].forEach((e, j) => { if((i + j) % 2) return; o.push({ u, w: (e + 1) * (e + 2), h: [8, 12, 14, 6][(i * 2 + j) % 4], K: [16, 64, 128][(i + (j >> 1)) % 3] }); })); return o; },
  ans({ u, w, h, K }){ let e = 0; while((e + 1) * (e + 2) < w) e += 2; return [u - 1, e, h / 2, K]; },
  make(g){
    const { u, w, h, K } = g, [a, e, c, d] = this.ans(g), I = s => fr(1, s), inv = (m, f) => '1' + rng(2, m).map(i => f(i) + I(i)).join(''), pl = () => '＋', al = i => i % 2 ? '＋' : '−', ks = []; for(let i = 2; i <= K; i *= 2) ks.push(i);
    const i1 = kana('イ') + '＋1', i2 = kana('イ') + '＋2', row = (y, s) => tl(14, y, 132, s), k = B;
    return [[
      ld(30, 1, `整数 ${B('X')} に対して，${B('[X]')} を次のように定めます．`),
      row(38.5, `${k('[1]')}＝1，${k('[2]')}＝${inv(2, pl)}，${k('[3]')}＝${inv(3, pl)}，${k('[4]')}＝${inv(4, pl)}，`),
      row(48.5, `${k('[5]')}＝${inv(5, pl)}，…`),
      row(57.5, `　また，偶数 ${B('X')} に対して，${B(dbl('X'))} を次のように定めます．`),
      row(66, `${k(dbl(2))}＝${inv(2, al)}，${k(dbl(4))}＝${inv(4, al)}，`),
      row(76, `${k(dbl(6))}＝${inv(6, al)}，`),
      row(86, `${k(dbl(8))}＝${inv(8, al)}，…`),
      row(98, `　次の問いに答えなさい．`),
      row(109.5, `(1) [${kana('ア')}＋1]−[${kana('ア')}]＝${B(I(u))} となる整数${kana('ア')}を求めなさい．`),
      box(14, 120, 130, 41, `[${kana('ア')}＋1]は，1から${kana('ア')}＋1までの逆数の和，[${kana('ア')}]は1から${kana('ア')}までの逆数の和ですから，その差は，${fr(1, kana('ア') + '＋1')}で，これが${I(u)}と等しいので，${kana('ア')}＝${u}−1＝${U(a)}です。`),
      ans(114.8, 162.5, 29.2, 13.5, '答', '', a),
      row(180, `(2) ‖${i2}‖−‖${kana('イ')}‖＝${B(I(w))} となる整数${kana('イ')}を求めなさい．`),
      box(14, 190.5, 130, 72, `‖${i2}‖は，‖${kana('イ')}‖に続けて${fr(1, i1)}をたし，${fr(1, i2)}をひいたものなので，<br>‖${i2}‖−‖${kana('イ')}‖＝${fr(1, i1)}−${fr(1, i2)}となります。<br>${fr(1, i1)}−${fr(1, i2)}＝${fr(i2, `（${i1}）×（${i2}）`)}−${fr(i1, `（${i1}）×（${i2}）`)}<br>　　　　　　　＝${fr(1, `（${i1}）×（${i2}）`)}＝${I(w)}<br>となるので，${w}＝${e + 1}×${e + 2}から，${kana('イ')}＝${U(e)}となります。`),
      ans(113, 264, 29.5, 13.5, '答', '', e),
    ], [
      row(22, `(3) ${B(`[${h}]`)}＝${B(dbl(h))}＋[${kana('ウ')}] となる整数${kana('ウ')}を求めなさい．`),
      box(14, 31, 130, 74, `<span style="white-space:nowrap">[${h}]＝${inv(h, pl)}</span><br><span style="white-space:nowrap">${dbl(h)}＝${inv(h, al)}</span><br>これらを等しくするためには，${dbl(h)}に${rng(1, c).map(i => I(2 * i)).join('，')}を2個ずつ足せばよいことがわかります。したがって，[${kana('ウ')}]は，<br>2×（${rng(1, c).map(i => I(2 * i)).join('＋')}）<br>＝${inv(c, pl)}<br>となることがわかるので，${kana('ウ')}に入る数は${U(c)}とわかります。`),
      ans(21.6, 106.5, 30, 14, '答', '', c),
      row(129, `(4) ${ks.map(i => B(dbl(i))).join('＋')}＋${B(1)}＝[${kana('エ')}] となる整数${kana('エ')}を求めなさい．`),
      box(14, 145, 130, 78, `(3)では，[${h}]＝${dbl(h)}＋[${c}]となりました。つまり，${dbl(h)}＝[${h}]−[${c}]です。<br>これを一般化すると，<u>${dbl('N×2')}＝[N×2]−[N]</u>と表せます。これを使って，<br>${ks.map(dbl).join('＋')}＋1<br>＝${ks.map(i => `（[${i}]−[${i / 2}]）`).join('＋')}＋1<br>＝${ks.map(i => `（${i === K ? `[${i}]` : `<s>[${i}]</s>`}−<s>[${i / 2}]</s>）`).join('＋')}＋<s>1</s>　（[1]＝1です）<br>＝[${K}]<br>となることがわかります。したがって，${kana('エ')}にあてはまる数は${U(d)}です。`),
      ans(23, 224.5, 29.5, 14, '答', '', d),
    ]];
  },
};

/* ───── チャレンジテストⅣ [2] 座席の座り方 ───── */
// すわっている席の集まり s のとき、規則で次の人が座れる席
const seats = (S0, s) => { const on = i => s.includes(i), fr0 = rng(1, S0).filter(i => !on(i)), nb = i => (i > 1 && on(i - 1) ? 1 : 0) + (i < S0 && on(i + 1) ? 1 : 0);
  for(const f of [i => i === 1 || i === S0, i => nb(i) === 0, i => nb(i) === 1]){ const o = fr0.filter(f); if(o.length) return o; } return fr0; };
const ways = (S0, m, s = []) => m === 0 ? 1 : seats(S0, s).reduce((t, i) => t + ways(S0, m - 1, [...s, i]), 0);
TPL.k4t2 = {
  round: 14, level: 'C', no: 2, field: '場合の数', name: '電車の座席', src: '夏期第4回 チャレンジテストⅣ [2]', subs: 3,
  book: { S: 7, m: 4 },
  pool(){ return [{ S: 6, m: 4 }, { S: 6, m: 5 }, { S: 7, m: 5 }, { S: 8, m: 4 }, { S: 8, m: 5 }]; },
  ans({ S: Z, m }){ return [ways(Z, 3), ways(Z, m), ways(Z, Z)]; },
  make(g){
    const { S: Z, m } = g, A = this.ans(g), nm = 'ABCDEFGH', who = k => nm.slice(0, k).split('').map(B).join('，'), cs = seats(Z, [1, Z]), half = cs.slice(0, Math.ceil(cs.length / 2)), left = Z - 5, fact = k => k < 2 ? 1 : k * fact(k - 1);
    const strip = (w, mk = {}) => { const u = (w - 1) / Z; return svg(w, u + 4.2, rng(1, Z).map(i => `<rect x="${.5 + u * (i - 1)}" y="4" width="${u}" height="${u}"${mk[i] !== undefined ? ' style="fill:rgba(214,36,58,.2)"' : ''}/>` + T(.5 + u * (i - .5), 3, i, 'middle', 2.9) + (mk[i] ? T(.5 + u * (i - .5), 4 + u / 2 + 1.1, mk[i], 'middle', 3) : '')).join('')); };
    const info = half.map(c => { const D = seats(Z, [1, Z, c]), d = D[0], E = seats(Z, [1, Z, c, d]), rest = rng(1, Z).filter(i => ![1, Z, c, d].includes(i)); return { c, D, d, E, k: E.length, full: E.length === rest.length, mir: Z + 1 - c }; });
    const kn = 'アイウエ', DT = q => q.D.length === 1 ? `Dは${q.D[0]}に座ることになるので<u>1通り</u>` : `Dは${q.D.join('，')}のいずれかに座ることになるので<u>${q.D.length}通り</u>`;
    const ET = q => q.full ? `Eは，残りの席がどこも両隣に人が座っている席なので，${q.k}通り` : `Eは，片方だけ隣に人が座っていない席の${q.k}通り${q.D.length > 1 ? `（例えばDが${q.d}に座ったときは${q.E.join('か')}）` : `（${q.E.join('か')}）`}`;
    const tot = (q, f) => q.D.length * f(q), sum = f => info.map(q => tot(q, f) * (q.mir !== q.c ? 2 : 1)).reduce((x, y) => x + y, 0), parts = f => info.map(q => tot(q, f) + (q.mir !== q.c ? '×2' : '')).join('＋');
    const cols = f => `<div style="display:flex;gap:3mm;margin:.5mm 0">${info.map((q, i) => `<div style="flex:1;min-width:0"><u>${kn[i]}．Cが${q.c}に座ったとき</u><br>${strip(46, { 1: '', [Z]: '', [q.c]: 'C' })}${f(q)}</div>`).join('')}</div>`;
    const sm = info.filter(q => q.mir !== q.c), sym = `対称性から，${sm.map(q => `Cが${q.mir}のときは${q.c}のとき`).join('，')}と同じです。`;
    const f2 = q => m === 5 ? q.k : 1, f3 = q => q.k * fact(left), nx = nm.slice(5, Z).split('').join('，');
    return [[
      ld(30, 2, `<span style="float:right;width:57mm;height:20mm;margin:-1mm 5mm 0 2mm">${strip(57)}</span>ある電車には，図のような横 ${B(1)} 列の ${B(Z)} 人がけの座席があります．<br>この座席がすべて空席の状態から，次の ${B('1．')}から ${B('4．')}の規則にしたがって座っていきます．`),
      frame(14, 60, 127, 44.6, `1．<ruby>端<rt style="font-size:.5em">はし</rt></ruby>の席が空いていれば，端の席に座る．<br>2．端の席が空いていないときは，両隣に人が座っていない席に座る．<br>3．端の席も，両隣に人が座っていない席も空いていないときは，片方だけ隣に人が座っていない席に座る．<br>4．両隣とも人が座っている席しか空いていないときは，両隣とも人が座っている席に座る．`),
      tl(14, 105.5, 130, `　このとき，次の問いに答えなさい．`),
      tl(14, 113.5, 130, `(1) ${who(3)} の ${B(3)} 人がこの順番に座席に座っていくとき，その座り方は全部で何通りありますか．`),
      box(14, 129.5, 130, 43, `Aは1または${Z}の座席の2通り，BはAが座らなかった方の端の席となるので1通りとなります。Cは条件から${cs.join('，')}のいずれかに座ることになるので${cs.length}通りの座り方があります。<br>したがって，2×1×${cs.length}＝${U(A[0] + '通り')}が答えです。`),
      ans(100, 174, 29.5, 13.5, '答', '通り', A[0]),
      tl(14, 189, 130, `(2) ${who(m)} の ${B(m)} 人がこの順番に座席に座っていくとき，その座り方は全部で何通りありますか．`),
      box(14, 205, 130, 58.5, `A，Bが座ったあとのCの座り方によって場合分けをします。${cols(q => m === 5 ? `${DT(q)}。${ET(q)}。${q.D.length}×${q.k}＝<u>${q.D.length * q.k}通り</u>` : DT(q) + 'です。')}${sym}<br>以上とA，Bの座り方2通りを考えあわせて，（${parts(f2)}）×2＝${sum(f2)}×2＝${U(A[1] + '通り')}です。`),
      ans(100, 265, 29.5, 13.5, '答', '通り', A[1]),
    ], [
      tl(14, 22, 130, `(3) ${who(Z)} の ${B(Z)} 人がこの順番に座席に座っていくとき，その座り方は全部で何通りありますか．`),
      box(14, 38, 130, 113, `(2)と同じように，Cの座り方によって場合分けをします。${cols(q => `${DT(q)}。<br>${ET(q)}。<br>${nx}は，残った${left}席に座るので${fact(left) === 1 ? '1通り' : `${rng(1, left).reverse().join('×')}＝${fact(left)}通り`}。<br>よって，${q.D.length}×${q.k}×${fact(left)}＝<u>${tot(q, f3)}通り</u>`)}${sym}<br>以上とA，Bの座り方2通りを考えあわせて，<br>（${parts(f3)}）×2＝${sum(f3)}×2＝${U(A[2] + '通り')}が求める答えです。`),
      ans(21.7, 152.5, 30, 14, '答', '通り', A[2]),
    ]];
  },
};
return TPL;
});
