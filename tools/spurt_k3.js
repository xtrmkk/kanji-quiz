/* 算数ラストスパート 夏期第3回「麻布の「文章題」を制覇する」の大問（部品と決まりは spurt_gen.js） */
(function(f){ if(typeof module !== 'undefined' && module.exports) module.exports = f; else (self.LS_ROUNDS = self.LS_ROUNDS || []).push(f); })(function(H){
'use strict';
const { n, near, gcd, ratio, fr, U, disp, txt, box, ans, raw, svg, T, L, circ, maru, shikaku, Tc, arc } = H;
const TPL = {};
const B = s => `<b>${s}</b>`, N = x => +n(x);
const mix = (a, b) => { const g = gcd(a, b), p = a / g, q = b / g; return q === 1 ? p : p > q ? `${Math.floor(p / q)} ${p % q}/${q}` : `${p}/${q}`; };
// 1行7mmの問題文（原本の行の高さ）
const tl = (x, y, w, h) => txt(x, y, w, `<div style="line-height:7mm">${h}</div>`);
const ld = (y, no, h) => tl(14, y, 130, `<span class="no" style="margin-right:3mm">${no}</span>${h}`);
const frame = (x, y, w, h, s) => raw(x, y, w, h, `<div style="box-sizing:border-box;width:100%;height:100%;border:.3mm solid #000;padding:1mm 2.5mm;font-size:10.5pt;line-height:7mm;text-align:justify">${s}</div>`);
// 見出しつきの答えの表。1ますの幅 w、見出しの高さ hh、答えの高さ h
const tbl = (x, y, w, hh, h, heads, vals) => `<div class="pre" style="right:${210 - x + 2.2}mm;top:${y}mm;height:${hh + h}mm">答</div>` + heads.map((s, i) =>
  `<div class="ab" style="left:${x + w * i}mm;top:${y}mm;width:${w + .3}mm;height:${hh + .3}mm;font-size:11pt">${s}</div><div class="ab" style="left:${x + w * i}mm;top:${y + hh}mm;width:${w + .3}mm;height:${h}mm"><b class="av">${vals[i]}</b></div>`).join('');
const Ts = (x, y, s, z = 3) => { const w = z * (.62 * String(s).length + .5); return `<rect x="${x - w / 2}" y="${y - z * 1.02}" width="${w}" height="${z * 1.35}"/>` + T(x, y, s, 'middle', z); };
const Tt = (x, y, s, z = 2.6) => { const w = z * (.45 * String(s).length + 1); return `<path d="M${x} ${y - z * 1.5}L${x + w} ${y + z * .3}H${x - w}Z"/>` + T(x, y, s, 'middle', z); };
const tri = (x, y, z = 2) => `<path d="M${x} ${y}l${z * .7} ${z * 1.2}h${-z * 1.4}z" class="f"/>`;

/* ───── ウォーミングアップ [0] ───── */
TPL.k3w0 = {
  round: 13, level: 'A', no: 0, field: '割合と比', name: '池のまわりと円柱のおもり', src: '夏期第3回 ウォーミングアップ [0]', subs: 2,
  book: { a: 10, b: 8, ma: '鉄', da: 7.8, mb: '銅', db: 8.9, c: 1.5, h: 0.8 },
  pool(){
    const o = [], mt = [['鉄', 7.8, '銅', 8.9], ['銅', 8.9, '鉄', 7.8], ['アルミ', 2.7, '鉄', 7.8], ['鉄', 7.8, 'アルミ', 2.7], ['アルミ', 2.7, '銅', 8.9], ['銅', 8.9, 'アルミ', 2.7]];
    const lap = [[12, 9], [9, 7], [15, 11], [14, 9], [11, 8], [13, 10], [8, 6], [16, 12]]; let k = 0;
    for(const [ma, da, mb, db] of mt) for(const c of [1.2, 1.5, 2, 2.5, 0.5]) for(const h of [0.4, 0.5, 0.6, 0.75, 0.8, 1.5]){
      const p = Math.round(c * c * h * db * 1e4), q = Math.round(da * 1e4), g = gcd(p, q);
      if(q / g > 130 || q / g === 1 || p / q < .4 || p / q > 9) continue;
      const [a, b] = lap[k++ % lap.length]; o.push({ a, b, ma, da, mb, db, c, h });
    }
    return o;
  },
  ans({ a, b, da, db, c, h }){ return [a + b - 1, mix(Math.round(c * c * h * db * 1e4), Math.round(da * 1e4))]; },
  make(g){
    const { a, b, ma, da, mb, db, c, h } = g, [x, y] = this.ans(g), p = Math.round(c * c * h * db * 1e4), q = Math.round(da * 1e4), k = gcd(p, q), im = p > q ? fr(p / k, q / k) + '＝' : '';
    return [[
      ld(30, 0, `以下の問いに答えなさい．（本問は，誘導問題ではありません．）`),
      tl(14, 39.5, 130, `(1) 太朗君と次朗君が円形の池の周りを地点 ${B('P')} から反対方向にそれぞれ一定の速さで同時に歩き始めました．太朗君がちょうど ${B(a)} 周して歩き終えたとき，次朗君は ${B(b)} 周目のちょうど真ん中の地点にいました．太朗君が歩き終えるまでの間に，${B(2)} 人は何回出会いましたか．`),
      box(14, 71, 130, 53.5, `太朗君は${a}周，次朗君は ${b}−1＝${b - 1}周とあと半周，2人あわせて合計 ${a}＋${b - 1}＝${a + b - 1}周とあと半周しています。<br>2人あわせてちょうど1周するごとに1回出会うので，2人は${U(x + '回')}出会っています。`),
      ans(111, 126, 23.3, 19.5, '答', '回', x),
      tl(14, 149, 130, `(2) ${B(2)} つの円柱形のおもり ${B('A')} と ${B('B')} があり，${B('A')} は${ma}，${B('B')} は${mb}でできています．${B('B')} の底面の円周の長さは ${B('A')} の底面の円周の長さの ${B(c)} 倍で，${B('B')} の高さは ${B('A')} の高さの ${B(h)} 倍になっています．${B('1cm<sup>3</sup>')} あたりの重さが${ma}＝${B(da + 'g')}，${mb}＝${B(db + 'g')} とすると，おもり ${B('B')} の重さはおもり ${B('A')} の重さの何倍になりますか．`),
      box(14, 187, 130, 72, `おもりBの底面の円周がおもりAの${c}倍ということは，底面積は ${c}×${c} 倍になります。<br>円柱の体積は 底面積×高さ なので，Bの体積はAの体積の ${c}×${c}×${h} 倍となり，さらに${mb}は${ma}の${fr(db, da)}倍の重さになるので，以上をまとめると，<br>${c}×${c}×${h}×${fr(db, da)}＝${im}${U(disp(y) + '倍')}`),
      ans(89, 260.5, 46, 17.5, '答', '倍', y),
    ]];
  },
};

/* ───── レベルA [1] すれちがい ───── */
const shop = ['本屋', '雑貨店', '薬局', 'ケーキ屋', 'パン屋', '文房具店'], KA = 'アイウエオカ';
const inShop = ({ D, m, s, x, e }) => { const v = x / (m - s), w = (D + x) / m, hi = D * v / (v + w), lo = (D - w * s) * v / (v + w); return [v, w, hi, lo, [1, 2, 3, 4, 5, 6].filter(k => k * e > lo && k * e < hi)]; };
TPL.k3a1 = {
  round: 13, level: 'A', no: 1, field: '速さ', name: '駅からの帰り道', src: '夏期第3回 レベルA [1]', subs: 3, hide: ['e'], sep: ['，', '', '，'],
  book: { D: 1800, m: 12, s: 4, x: 720, e: 100 },
  pool(){
    const o = [], seen = new Set();
    for(const v of [60, 65, 70, 75, 80, 90]) for(let w = 180; w <= 300; w += 5) for(let m = 10; m <= 20; m++) for(const s of [3, 4, 5, 6]) for(const e of [50, 60, 80, 100, 120, 150]){
      const x = v * (m - s), D = w * m - x; if(D % 50 || D < 1200 || D > 2800 || w % v === 0 && w / v > 4 || ratio(v, w)[1] > 15) continue;
      const g = { D, m, s, x, e }, [, , hi, lo, k] = inShop(g);
      if(!near(hi, 1) || !near(lo, 1) || 6 * e >= x || k.length < 2 || k.length > 4 || [1, 2, 3, 4, 5, 6].some(j => Math.abs(j * e - lo) < 16 || Math.abs(hi - j * e) < 16)) continue;
      if(D === 1800 && m === 12 || k.length === 3 && k[0] === 3 && k[2] === 5) continue;
      const id = [v, w, k].join(); if(seen.has(id)) continue; seen.add(id); o.push(g);
    }
    return o;
  },
  ans(g){ const [v, w, hi, , k] = inShop(g); return [[N(v), N(w)], N(hi), k.map(j => KA[j - 1]).join('，')]; },
  make(g){
    const { D, m, s, x, e } = g, [v0, w0, h0, l0, k] = inShop(g), v = N(v0), w = N(w0), hi = N(h0), lo = N(l0), [a, b] = ratio(v, w), kk = k.map(j => KA[j - 1]).join('，');
    // 冊子の図：たて＝駅から家まで、横＝時間。太朗君がお店に着いてから s 分後にちょうどお母さんが前を通る場合
    const X = 21, Y = 5, HH = 56, kt = 32 / (lo / v + s), py = d => Y + HH * (1 - d / D), xa = X + kt * lo / v, xb = xa + kt * s, ym = py(lo + w * s);
    const fig = svg(66, 70, T(X, 3.6, '家', 'middle', 3.2) + T(X, Y + HH + 4, '駅', 'middle', 3.2) + L(X, Y, X, Y + HH) + L(X, Y, xb, py(lo)) + L(X, Y + HH, xa, py(lo)) + L(xa, py(lo), xb, py(lo))
      + `<path d="M${xa} ${py(lo)}V${ym}H${X}M${xa} ${py(lo)}H${X}" class="d"/>`
      + arc(X, Y, X, Y + HH, 9, `${D}m`, 3) + T((xa + xb) / 2, py(lo) + 4.2, `${s}分`, 'middle', 3) + T(xa + 1, py(lo) - 1.6, `${w * s}m`, 'start', 2.8)
      + T(X + 3.2, (Y + ym) / 2 + 1.6, circ(b), 'middle', 3.6) + T(X + 3.2, (py(lo) + Y + HH) / 2 - .2, circ(a), 'middle', 3.6));
    const lbl = (y, s1) => `<div class="pre" style="right:${210 - 98.5}mm;top:${y}mm;height:13mm"><span style="font-weight:400;font-family:'Hiragino Mincho ProN',serif;margin-right:3mm">${s1}</span>分速</div>`;
    return [[
      ld(30, 1, `駅から太朗君の家までの道のりは ${B(D + 'm')} です．太朗君は，いつも夕方の ${B(5)} 時に駅を出て，家まで歩いて帰ります．<br>　ある日，お母さんは太朗君を迎えに，夕方の ${B(5)} 時に自転車で家を出ました．お母さんは，道の途中で太朗君と出会うつもりでしたが，太朗君と出会うことなく駅に着いてしまいました．そこで，すぐに引き返したところ，${B(5)} 時 ${B(m)} 分に，駅から ${B(x + 'm')} の地点で太朗君に追いつきました．この日は，太朗君が道の途中にあるお店のうちの ${B(1)} 軒だけに立ち寄り，太朗君がそのお店にいた ${B(s)} 分の間に，お母さんがその前を通り過ぎてしまったのです．<br>　このとき，以下の問いに答えなさい．ただし，太朗君の歩く速さとお母さんの自転車の速さは，それぞれ一定であるものとします．`),
      tl(14, 109, 137, `(1) 太朗君の歩く速さとお母さんの自転車の速さは，それぞれ分速何 ${B('m')} ですか．`),
      box(14, 118.5, 130, 34, `太朗君が歩いていた時間は ${m}−${s}＝${m - s}分間なので，太朗君の歩く速さは，<br>${x}÷（${m}−${s}）＝${U(`分速${v}m`)}となります。<br>お母さんは${m}分間で，家から駅までと，駅から${x}mもどった所まで進んだので，自転車の速さは，<br>（${D}＋${x}）÷${m}＝${U(`分速${w}m`)}となります。`),
      `<div class="pre" style="right:${210 - 53}mm;top:154mm;height:28mm">答</div>`, lbl(154, '太朗君'), lbl(169, 'お母さん'),
      ans(100.7, 154, 34, 13, '', 'm', v), ans(100.7, 169, 34, 13, '', 'm', w),
      tl(14, 185, 130, `(2) もし，太朗君がお店に立ち寄らなかったら，太朗君とお母さんは駅から何 ${B('m')} の地点で出会いましたか．`),
      box(14, 201, 130, 62, `太朗君とお母さんの速さの比は，${v}：${w}＝${a}：${b} なので，進む道のりの比も ${a}：${b} です。<br>したがって，求める答えは，${D}×${fr(a, `${a}＋${b}`)}＝${U(hi + 'm')}となります。`),
      ans(88, 264.5, 40.8, 14, '答', 'm', hi),
    ], [
      tl(14, 22, 130, `(3) 駅から太朗君の家までの道の途中には，次の${B('ア')}～${B('カ')}のお店があります．<br>太朗君が立ち寄ったお店として，問題文から考えられるものを${B('ア')}～${B('カ')}からすべて選び，記号で答えなさい．`
        + shop.map((q, i) => `<div style="padding-left:3mm">${B(KA[i])}　駅から ${B((i + 1) * e + 'm')} 離れている${q}</div>`).join('')),
      box(14, 88, 130, 89, `<div class="rt">${fig}</div>(2)より，<u>お店は駅から${hi}mまでにあった（①）</u>ことがわかります。（それより遠いお店だと，着く前にお母さんと出会ってしまいます。）<br>また，右の図は，太朗君がお店を出るときにちょうどお母さんが前を通る場合です。お母さんが${s}分間に進む道のりは ${w}×${s}＝${w * s}mなので，図より，<br>（${D}−${w}×${s}）×${fr(a, `${a}＋${b}`)}＝${lo}m<br>なので，<u>お店は駅から${lo}mより遠くにあった（②）</u>ことがわかります。<br>①，②より，求める答えは，${U(kk)}となります。`),
      ans(20.7, 178.5, 97.6, 14, '答', '', kk),
    ]];
  },
};

/* ───── レベルB [2] 点数と問題数 ───── */
// (2) E・G・I の場合ごとに、3×F＋2×H＝I×M−100 となる F, H（1以上）を F の大きい順に書き出す
const cases = M => { const o = []; for(let E = 1; E * M < 100; E++){ const I = E + 3, K = I * M - 100, c = []; if(K <= 0) continue; for(let F = Math.floor(K / 3); F >= 1; F--){ const h = K - 3 * F; if(h < 2 || h % 2) continue; const Hh = h / 2, J = M - F - Hh; if(J >= 1) c.push([F, Hh, J]); } o.push({ E, G: E + 1, I, K, c }); } return o; };
const bestOf = M => cases(M).filter(q => q.c.length).map(q => ({ E: q.E, r: q.c[0] })).sort((a, b) => b.r[2] - a.r[2]);
TPL.k3b2 = {
  round: 13, level: 'B', no: 2, field: '数の性質', name: 'テストの問題数', src: '夏期第3回 レベルB [2]', subs: 2, sep: ['，', '，'],
  book: { A: 29, M: 26 },
  pool(){
    const o = [], okA = [27, 28, 30, 31, 32, 34, 35, 36, 37, 38, 39, 41, 42, 43, 44, 45, 46], okM = [];
    for(let M = 21; M <= 45; M++){ if(M === 26 || 100 % M === 0) continue; const b = bestOf(M), cs = cases(M); if(b.length && (b.length < 2 || b[0].r[2] > b[1].r[2]) && cs.length <= 3) okM.push(M); }
    okM.forEach((M, i) => { for(let j = 0; j < 4; j++){ const A = okA[(i * 4 + j) % okA.length]; if(A !== M) o.push({ A, M }); } });
    return o;
  },
  ans({ A, M }){ const a = Math.floor(100 / A), d = 100 - A * a; return [[a, A - d, a + 1, d], bestOf(M)[0].r]; },
  make(g){
    const { A, M } = g, [[a, b, c, d], [F, Hh, J]] = this.ans(g), cs = cases(M), q0 = cs[0], best = bestOf(M)[0].E;
    const cut = (x, y) => { const s = String(x / y); return s.length > 3 ? s.slice(0, 3) + '…' : s; };
    // 冊子の図：いちばん高い I 点に全部そろえた長方形から、足りない分（網かけ）を引く
    const fx = 11, u = 6, top = 5, bot = 30, uh = (bot - top) / q0.I, hE = bot - q0.E * uh, hG = bot - q0.G * uh, x1 = fx + 12, x2 = fx + 24, x3 = fx + 34;
    const fig = svg(52, 40, `<path d="M${fx} ${top}H${x2}V${hG}H${x1}V${hE}H${fx}Z" style="fill:rgba(214,36,58,.13)"/>` + `<path d="M${fx} ${top}H${x2}M${fx} ${top}V${hE}M${x1} ${top}V${hG}" class="d"/>` + `<path d="M${fx} ${hE}H${x1}V${bot}H${fx}ZM${x1} ${hG}H${x2}V${bot}H${x1}ZM${x2} ${top}H${x3}V${bot}H${x2}Z"/>`
      + T((fx + x3) / 2, 3, '100点', 'middle', 2.9) + T(fx - 1, (top + hE) / 2 + 1, '3点', 'end', 2.8) + T(fx - 1, (hE + bot) / 2 + 1, `${q0.E}点`, 'end', 2.8) + T((x1 + x2) / 2, (top + hG) / 2 + 1, '2点', 'middle', 2.8) + T((x1 + x2) / 2, (hG + bot) / 2 + 1, `${q0.G}点`, 'middle', 2.8) + T(x3 + 1.5, (top + bot) / 2 + 1, `${q0.I}点`, 'start', 2.8)
      + T((fx + x1) / 2, bot + 3.6, 'F', 'middle', 2.8) + T((x1 + x2) / 2, bot + 3.6, 'H', 'middle', 2.8) + T((x2 + x3) / 2, bot + 3.6, 'J', 'middle', 2.8) + `<path d="M${fx} ${bot + 4.6}q0 1.4 1.4 1.4H${x3 - 1.4}q1.4 0 1.4 -1.4"/>` + T((fx + x3) / 2, bot + 9.4, `${M}問`, 'middle', 2.8));
    const cell = (s, hit) => `<td style="border:.2mm solid;width:8mm;text-align:center;padding:0;${hit ? 'background:rgba(214,36,58,.18);font-weight:800' : ''}">${s}</td>`;
    const table = q => { const w = q.c.slice(0, 5), more = q.c.length > 5; return `<table style="border-collapse:collapse;line-height:1.35;margin:.8mm 0 .8mm 4mm;color:inherit;font-size:inherit">` + ['F', 'H', 'J'].map((s, i) => `<tr>${cell(s)}${w.map((r, j) => cell(r[i], j === 0)).join('')}${more ? cell('…') : ''}</tr>`).join('') + '</table>'; };
    let done = 0, first = true; const parts = [];
    cs.forEach(q => {
      let s = `◆（E，G，I）＝（${q.E}，${q.G}，${q.I}）のとき<br>`;
      if(done && (!q.c.length || q.c[0][2] <= done)){
        const z = 100 - q.I * done, k = M - done;
        s += z <= 0 ? `${q.I}×${done}＝${q.I * done}点で，${q.I}点の問題を${done}問にするだけで100点${z < 0 ? 'をこえて' : 'になって'}しまいます。` : `${q.I}点の問題を${done}問にすると，残りは 100−${q.I}×${done}＝${z}点ですが，残りの${k}問が全部${q.E}点でも ${q.E}×${k}＝${q.E * k}点いるので，つくることはできません。`;
        s += `Jは${done}より小さくなるので，これ以上調べる必要はありません。`;
      } else {
        s += (first ? `右の図の網かけの部分は，${q.I}×${M}−100＝${q.K}点です。<br>これにより 3×F＋2×H＝${q.K} とわかります。` : `同様に解くと，${q.I}×${M}−100＝${q.K}点より，3×F＋2×H＝${q.K} となります。`);
        if(!q.c.length) s += `このときのF，Hを満たす1以上の整数はありませんので，適しません。`;
        else { s += `F，Hを満たす1以上の整数の組み合わせは，下の表の${q.c.length}通り見つかります。${table(q)}この場合，Jの最大値は${q.c[0][2]}となります。`; done = Math.max(done, q.c[0][2]); }
        first = false;
      }
      parts.push(`<div style="margin-top:1mm">${s}</div>`);
    });
    return [[
      ld(30, 2, `次の問いに答えなさい．`), tl(14, 38, 130, `(1) 次の ${B('A')} から ${B('D')} に入る ${B(1)} 以上の整数をそれぞれ答えなさい．`),
      frame(15, 46.5, 126, 23.6, `　問題総数が ${B(A)} 問で，${B(100)} 点満点の算数のテストがあります．${B(1)} 問 ${B('A')} 点の問題が ${B('B')} 問あり，残りの問題は ${B(1)} 問 ${B('C')} 点の問題が ${B('D')} 問あります．ただし，${B('A')} 点より ${B('C')} 点の方が ${B(1)} 点高いです．`),
      box(14, 72, 130, 90, `100÷${A}＝${cut(100, A)}より，A＝${U(a + '点')}，C＝${U(c + '点')}とわかります。あとはつるかめ算です。<br>Dは （100−${A}×${a}）÷（${c}−${a}）＝${U(d + '問')}，Bは ${A}−${d}＝${U(b + '問')}です。`),
      tbl(48.5, 163.5, 23.9, 7, 13.5, ['A', 'B', 'C', 'D'], [a, b, c, d]),
    ], [
      tl(14, 22, 130, `(2) 次のようなテストがあります．ただし，${B('E')} から ${B('J')} には ${B(1)} 以上の整数が入ります．`),
      frame(14, 37.5, 130, 23.6, `　問題総数が ${B(M)} 問で，${B(100)} 点満点の算数のテストがあります．${B(1)} 問 ${B('E')} 点の問題が ${B('F')} 問，${B(1)} 問 ${B('G')} 点の問題が ${B('H')} 問，${B(1)} 問 ${B('I')} 点の問題が ${B('J')} 問あります．ただし，${B('G')} 点は ${B('E')} 点より ${B(1)} 点高く，${B('I')} 点は ${B('G')} 点より ${B(2)} 点高いです．`),
      tl(14, 62.5, 130, `　このテストで ${B('J')} の値を最も大きくしたいとき，${B('F')}，${B('H')}，${B('J')} にあてはまる数を答えなさい．`),
      box(14, 78, 130, 151, `100÷${M}＝${cut(100, M)}より，E，G，Iは，（E，G，I）＝${cs.map(q => `（${q.E}，${q.G}，${q.I}）`).join('，')}${cs.length > 1 ? `の${cs.length}通りが` : 'だけが'}考えられます。<div class="rt" style="margin-top:2mm">${fig}</div>${parts.join('')}<div style="margin-top:1mm">以上から求める答えは，F＝${U(F)}，H＝${U(Hh)}，J＝${U(J)}となります。</div>`),
      tbl(25, 231, 26.4, 8, 14, ['F', 'H', 'J'], [F, Hh, J]),
    ]];
  },
};

/* ───── レベルC [3] 食塩水 ───── */
TPL.k3c3 = {
  round: 13, level: 'C', no: 3, field: '割合と比', name: '水と食塩を加えた食塩水', src: '夏期第3回 レベルC [3]', subs: 3, sep: ['', '', '% '],
  book: { m: 10, a: 0.25, b: 2.25 },
  pool(){
    const o = [];
    for(const s of [2, 2.5, 4, 5, 10]) for(let p = 5; p <= 20; p++) for(const m of [5, 10, 15, 20, 30]){
      const a = s * p / 100, b = s - a, W = 100 * m / s;
      if(!near(a, 100) || !near((b - a) / 2, 100) || p + b > 26 || W < 150 || W > 800 || p === 10 && s === 2.5 || !near(a, 20) || (p + m / 5 + s * 2) % 2) continue;
      o.push({ m, a: N(a), b: N(b) });
    }
    return o;
  },
  ans({ m, a, b }){ const s = a + b, W = 100 * m / s; return [N(s), N((W - m) * 2), [N((b - a) / 2), '高くなる']]; },
  make(g){
    const { m, a, b } = g, [s, all, [up]] = this.ans(g), W = N(100 * m / s), X = N(W - m), k = N(X / m), p = N(100 - b * (1 + k));
    const f2 = svg(50, 40, `<path d="M20 4H38V34H20Z"/><path d="M20 4H38V22H20Z" style="fill:rgba(214,36,58,.13)"/>` + L(20, 18, 38, 18) + L(20, 22, 38, 22) + `<path d="M39 4q2 0 2 2V16q0 2 -2 2M39 18.6q1.4 .2 1.4 1.4q0 1.2 -1.4 1.4"/>` + T(42, 12, b + '%', 'start', 2.9) + T(42, 21.2, a + '%', 'start', 2.9) + T(18.6, 17.2, '最初の食塩水', 'end', 2.5) + T(18.6, 20.8, 'の濃さ', 'end', 2.5) + arc(20, 34, 38, 34, 3.6, '☆g', 3));
    const cw = (x, y, q) => `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="3.6" style="fill:none;stroke:var(--red);stroke-width:.25"/>` + T(x, y + 1, q + 'g', 'middle', 2.7);
    const xs = [12, 46, 56, 90];
    const f3 = svg(104, 49, L(xs[0], 9, xs[2], 9) + L(xs[0], 9, xs[0], 14.4) + L(xs[2], 9, xs[2], 14.4) + cw(xs[0], 18, m) + cw(xs[2], 18, X) + tri(xs[1], 9) + T(xs[1], 15, 'C', 'middle', 3)
      + T(xs[0], 7, '0%', 'middle', 2.8) + T(xs[0] - 2, 10.8, '水', 'end', 2.9) + T((xs[1] + xs[2]) / 2 - 1, 3.6, a + '%', 'middle', 2.8) + `<path d="M${xs[1]} 8.4q5 -6 10 0"/>` + T(xs[2] + 2, 7, '？%', 'start', 2.8) + T(xs[2] + 2, 11, '食塩水A', 'start', 2.9) + Ts((xs[0] + xs[1]) / 2, 13.6, n(k), 2.7) + Ts((xs[1] + xs[2]) / 2, 13.6, 1, 2.7)
      + L(xs[2], 35, xs[3], 35) + L(xs[2], 35, xs[2], 40.4) + L(xs[3], 35, xs[3], 40.4) + cw(xs[2], 44, X) + cw(xs[3], 44, m) + tri(xs[2] + 14, 35) + T(xs[2] + 14, 41, 'D', 'middle', 3)
      + `<path d="M${xs[2]} 21.6V35" class="d"/>` + T(xs[2] - 2, 33, '？%', 'end', 2.8) + T(xs[2] - 2, 37, '食塩水B', 'end', 2.9) + T(xs[2] + 7.5, 30.4, b + '%', 'middle', 2.8) + `<path d="M${xs[2]} 34.4q7 -5.6 14 0"/>` + T(xs[3], 33, '100%', 'middle', 2.8) + T(xs[3] + 2, 37, '食塩', 'start', 2.9) + Tt(xs[2] + 8.4, 40.2, 1, 2.2) + Tt((xs[2] + 14 + xs[3]) / 2, 40.6, n(k), 2.3));
    const hl = `<div class="ab" style="left:73mm;top:167.5mm;width:63mm;height:17.5mm;font:500 15pt/6mm 'Hiragino Kaku Gothic ProN',sans-serif"><span style="position:relative">高くなる<div class="sol" style="position:absolute;left:-2mm;top:-1.6mm;width:25mm;height:9.4mm;padding:0;border:.5mm solid var(--red);border-radius:50%"><!--sol--></div><span style="position:absolute;left:0;top:0;white-space:nowrap"><b class="av">高くなる</b></span></span>・低くなる</div>`;
    return [[
      ld(30, 3, `大容器に入っている食塩水を，容器アと容器イに等しく分けます．<br>このとき，次のようになります．<br>① 容器アの食塩水 ${B('A')} に ${B(m + 'g')} の水を加えたら，濃さが ${B(a + '%')} 薄い食塩水 ${B('C')} ができます．<br>② 容器イの食塩水 ${B('B')} に ${B(m + 'g')} の食塩を加えたら，濃さが ${B(b + '%')} 濃い食塩水 ${B('D')} ができます．<br>　次の問いに答えなさい．ただし，食塩水の濃さとは，食塩水の重さに対する食塩の重さの割合のことです．`),
      tl(14, 91, 130, `(1) 食塩水 ${B('C')} と食塩水 ${B('D')} の濃さの差は何 ${B('%')} ですか．`),
      box(14, 99, 130, 35, `${b}＋${a}＝${U(s + '%')}`),
      ans(96, 135.5, 37, 16.5, '答', '%', s),
      tl(14, 156.5, 130, `(2) 大容器に入っていた食塩水は何 ${B('g')} ですか．`),
      box(14, 164.5, 130, 60, `<div class="rt">${f2}</div>問題文①②を比べると，食塩水CとDは重さが同じで，食塩水Cに対して食塩水Dの方が食塩が${m}g多いことがわかります。<br>よって，食塩水C・Dの2つの面積図を重ねた右の図の色をつけた部分を考えると，<br>${m}÷${N(s / 100)}＝${W}g…☆<br>以上より，大容器に入っていた食塩水の量は，<br>（${W}−${m}）×2＝${U(all + 'g')}`),
      ans(96, 226, 37, 17.5, '答', 'g', all),
    ], [
      tl(14, 22, 130, `(3) 食塩水 ${B('C')} と食塩水 ${B('D')} を混ぜてできた食塩水 ${B('E')} の濃さは，最初大容器に入っていた食塩水の濃さに比べて何 ${B('%')} 変化しますか．高くなる・低くなるのどちらかに○をつけて，答えなさい．`),
      box(14, 45.5, 130, 120.5, `(2)より，食塩水A・Bはともに重さが${X}gですから，以下の天びんが描けます。${f3}これより，食塩水A（B）の濃さは，<br>100−${b}×${fr(`1＋${k}`, 1)}（または ${a}×${fr(`${k}＋1`, 1)}）＝${p}（%）<br>とわかります。この結果，食塩水Cは${W}gで${N(p - a)}%，食塩水Dは${W}gで${N(p + b)}%となりますから，この2つの食塩水を混ぜ合わせてできた濃さを求めればよいことになります。以上より，<br>（${W}×${fr(N(p - a), 100)}＋${W}×${fr(N(p + b), 100)}）÷（${W}＋${W}）×100＝${N(p + up)}（%）<br>となりますから，大容器の食塩水の濃さに比べて ${U(up + '%高くなります')}。<br>※食塩水C，Dの重さは1：1ですから，(2)の面積図から（${b}＋${a}）×${fr(1, 2)}−${a}＝${up}（%）高くなります，としてもOKです。`),
      ans(22.7, 167.5, 39, 17.5, '答', '%', up), hl,
    ]];
  },
};

/* ───── チャレンジテストⅢ [1] 新道と旧道 ───── */
const hm = t => t >= 0 ? `${B(8)} 時${t ? ` ${B(t)} 分` : ''}` : `${B(7)} 時 ${B(60 + t)} 分`;
const roads = ({ k, t, w, c, e, d }) => { const [p, q] = ratio(k * c, t), nw = p * e, od = q * (t + w); return { p, q, nw, od, v: d * nw / (od - nw) / e * 60 }; };
TPL.k3t1 = {
  round: 13, level: 'B', no: 1, field: '速さ', name: '新道と旧道', src: '夏期第3回 チャレンジテストⅢ [1]', subs: 3, hide: ['w', 'e'],
  book: { k: 0.8, t: 16, w: 4, c: 5, e: 60, d: 3 },
  pool(){
    const o = [], seen = {};
    for(const k of [0.6, 0.7, 0.75, 0.8, 0.9]) for(let t = 10; t <= 24; t++) for(let w = 2; w <= 10; w++) for(let c = 4; c <= 9; c++) for(const e of [40, 45, 48, 50, 60, 72]) for(const d of [1, 1.5, 2, 2.4, 3, 4, 5]){
      const { p, q, nw, od, v } = roads({ k, t, w, c, e, d }), g = gcd(nw, od);
      if(q > 7 || q <= 2 * p || nw >= od || nw / od < .6 || od / g > 9 || !near(v, 1) || v < 8 || v > 18 || v * q / p > 60 || !near(v * (t + e) / 60, 10) || !near(v * e / 60, 10) || v === 9) continue;
      const id = [p, q].join() + v; if(seen[id]) continue; seen[id] = 1; o.push({ k, t, w, c, e, d });
    }
    return o;
  },
  ans(g){ const { p, q, v } = roads(g); return [[p, q], N(v), N(v * (g.t + g.e) / 60)]; },
  make(g){
    const { k, t, w, c, e, d } = g, { p, q, nw, od } = roads(g), [, v, all] = this.ans(g), [a, b] = ratio(k, 1), j = gcd(nw, od), x = nw / j, y = od / j, u = N(d / (y - x));
    const fig = svg(46, 21, L(4, 11.5, 42, 9.5) + `<path d="M4 11.5C9 2 14 5 20 10.6S33 22 42 9.5"/>` + T(2.4, 12.8, 'A', 'middle', 3.4) + T(43.8, 10.6, 'B', 'middle', 3.4) + T(18.6, 15.2, 'C', 'middle', 3.4) + T(10.6, 4.2, 'P', 'middle', 3.4) + T(30.6, 20.6, 'Q', 'middle', 3.4));
    const tb = rows => `<table style="border-collapse:collapse;color:inherit;font-size:inherit;line-height:1.55;margin:0 0 0 6mm;text-align:center"><tr><td></td><td>一郎</td><td></td><td>二郎</td></tr>${rows.map(([h, x1, x2], i) => `<tr${i === 2 ? ' style="border-top:.25mm solid"' : ''}><td style="padding:0 3mm">${h}</td><td style="min-width:9mm">${x1}</td><td>${x1 === '' ? '' : '：'}</td><td style="min-width:9mm">${x2}</td></tr>`).join('')}</table>`;
    const et = e === 60 ? `${B(1)} 時間後` : e > 60 ? `${B(1)} 時間 ${B(e - 60)} 分後` : `${B(e)} 分後`;
    return [[
      ld(30, 1, `<span style="float:right;width:46mm;height:27mm;margin-left:2mm;text-indent:0">${fig}</span>${B('A')} 町と ${B('B')} 町を結ぶ旧道 ${B('A−P−C−Q−B')} と，新道 ${B('A−C−B')} があります．一郎君は午前 ${B(8)} 時に ${B('A')} 町より新道に沿って ${B('B')} 町へ出発し，二郎君は ${B('B')} 町より午前 ${hm(-w)}発のバスに乗り，旧道に沿って ${B('A')} 町へ向かいました．一郎君と二郎君は午前 ${hm(t)}に途中の ${B('C')} 地点ですれ違い，その後バスは ${B(c)} 分で ${B('A')} 町に，一郎君は ${et}に ${B('B')} 町に着きました．新道 ${B('A−C')} は旧道 ${B('A−P−C')} の ${B(k)} 倍の長さで，新道 ${B('C−B')} は旧道 ${B('C−Q−B')} より ${B(d + 'km')} 短いことがわかっています．次の問いに答えなさい．`),
      tl(14, 94, 130, `(1) 一郎君と二郎君の速さの比を求めなさい．`),
      box(14, 102, 130, 46, `<div class="rt">${tb([['速さ', '', ''], ['時間', t, c], ['道のり', a, b]])}</div>新道A−Cと旧道A−P−Cとの間で考えます。<br>道のりの比は ${k}：1＝${a}：${b}，かかった時間は，一郎君が${t}分，二郎君が${c}分です。<br>よって，${fr(a, t)}：${fr(b, c)}＝${U(`${p}：${q}`)}です。`),
      ans(57, 149.5, 38.6, 16, '答', '', p), ans(104, 149.5, 40, 16, '', '', q), `<div class="un" style="left:98mm;top:149.5mm;height:16mm">：</div>`,
      tl(14, 169, 130, `(2) 一郎君の速さは，毎時何 ${B('km')} ですか．`),
      box(14, 177, 130, 84, `<div class="rt">${tb([['速さ', p, q], ['時間', e, t + w], ['道のり', maru(x), maru(y)]])}</div>新道C−Bと旧道C−Q−Bとの間で考えます。<br>二郎君がBからCまでかかった時間は，午前7時${60 - w}分から午前8時${t}分までの${t + w}分です。<br>（${p}×${e}）：（${q}×${t + w}）＝${maru(x)}：${maru(y)}<br>${y - x === 1 ? '' : `${maru(y)}−${maru(x)}＝${maru(y - x)}が${d}kmなので，`}${maru(1)}＝${u}km なので，${maru(x)}＝${N(u * x)}km。<br>よって，${N(u * x)}km÷${fr(e, 60)}＝${U(`毎時${v}km`)}です。`),
      ans(92, 262.5, 39.6, 16, '答 毎時', 'km', v),
    ], [
      tl(14, 22, 130, `(3) 新道 ${B('A−C−B')} の長さは何 ${B('km')} ですか．`),
      box(14, 30.5, 130, 51, `一郎君はAからBまで ${t}＋${e}＝${t + e}分かかったので，<br>毎時${v}km×${fr(t + e, 60)}時間＝${U(all + 'km')}が求める答えです。`),
      ans(86.5, 83, 40, 17, '答', 'km', all),
    ]];
  },
};

/* ───── チャレンジテストⅢ [2] くり上がり合格 ───── */
TPL.k3t2 = {
  round: 13, level: 'C', no: 2, field: '割合と比', name: 'くり上がり合格と平均点', src: '夏期第3回 チャレンジテストⅢ [2]', subs: 1,
  book: { S: 960, P: 360, u: 40, f: 2, r: 1 },
  pool(){
    const o = [];
    for(const u of [20, 25, 30, 40, 50]) for(let q = 5; q <= 12; q++) for(let r = 8; r <= 24; r++) for(const f of [1, 1.5, 2, 2.5, 3]) for(const h of [0.5, 1, 1.5, 2]){
      const P = q * u, S = P + u + r * u, z = (q + 1) * f + r * h;
      if(!near(z, 1) || z < 22 || z > 42 || (q + 1) * f > 26 || S < 400 || S > 1200 || r < q + 2 || P === 360 || z === 34 || (q * 5 + r * 3 + f * 4 + h * 6 + u) % 7) continue;
      o.push({ S, P, u, f, r: h });
    }
    return o;
  },
  ans({ S, P, u, f, r }){ return [N(f * (P + u) / u + r * (S - P - u) / u)]; },
  make(g){
    const { S, P, u, f, r } = g, [z] = this.ans(g), F = S - P - u, q = P / u, k = F / u, X = [12, 28, 62, 92, 108], y = 21, bx = (x, s) => `<rect x="${x - 7.5}" y="${y + 6.5}" width="15" height="5.4"/>` + T(x, y + 10.4, s + '人', 'middle', 2.9) + L(x, y, x, y + 6.5);
    const up = (i, a, b, yy) => T(X[i], yy, a, 'middle', 2.5) + T(X[i], yy + 3, b, 'middle', 2.5) + `<path d="M${X[i]} ${yy + 4}V${y - .6}m-.8 -1.6l.8 1.6l.8 -1.6"/>`;
    const seg = (i, h) => `<path d="M${X[i]} ${y}Q${(X[i] + X[i + 1]) / 2} ${y - 6} ${X[i + 1]} ${y}"/>` + h((X[i] + X[i + 1]) / 2);
    const bow = (i, j, h) => { const m = (X[i] + X[j]) / 2; return `<path d="M${X[i] + 8.5} ${y + 9.5}Q${m} ${y + 13} ${m + (j > i ? 6 : -6)} ${y + 3.5}M${X[j] - 8.5} ${y + 9.5}Q${m} ${y + 13} ${m - 6} ${y + 3.5}"/>`; };
    const fig = svg(122, 35, L(X[0], y, X[4], y) + bx(X[0], F) + bx(X[2], u) + bx(X[4], P)
      + up(0, '繰り上がり後の', '不合格者平均点', 8) + up(1, '最初の', '不合格者平均点', 1.6) + up(2, '繰り上がった', `${u}人の平均点`, 8) + up(3, '繰り上がり後の', '合格者平均点', 1.6) + up(4, '最初の', '合格者平均点', 8)
      + seg(0, x => Ts(x, y + 4.4, 1, 2.7)) + seg(1, x => Ts(x, y - 4, n(k), 2.7)) + seg(2, x => T(x, y - 3.6, circ(q), 'middle', 3.6)) + seg(3, x => T(x, y + 4.4, circ(1), 'middle', 3.6)));
    return [[
      ld(30, 2, `${B(S)} 人の受験生が ${B('A')} 中学の入学試験を受けました．最初，合格発表があったとき合格者は ${B(P)} 人でしたが，その後で繰り上がり合格者が ${B(u)} 人出て，合格者は全部で ${B(P + u)} 人になりました．平均点を調べたところ，合格者の平均点は繰り上がり前に比べて繰り上がり合格者を加えた後は点数が ${B(f)} 点下がることがわかりました．また，不合格者の平均点も繰り上がり前に比べて繰り上がり後は ${B(r)} 点下がることがわかりました．このとき，繰り上がり前の合格者の平均点と不合格者の平均点の差は何点ですか．`),
      box(14, 89, 130, 128, `この問題のポイントは，繰り上がった${u}人を合格者に加えるのか不合格者に加えるのかの違いで平均点に差が生じていることなので，真ん中にこの${u}人の平均点をはさんで，その両側に合格者の平均点と不合格者の平均点の天びん図を書くことで問題が整理されます。<br>最初の合格者${P}人，繰り上がった${u}人，繰り上がり後の不合格者${F}人の3種類に分けて，<br>・最初の合格者${P}人と繰り上がった${u}人を加えた${P + u}人の平均点＝繰り上がり後の合格者平均点<br>・繰り上がり後の不合格者${F}人と繰り上がった${u}人を加えた${F + u}人の平均点＝最初の不合格者平均点<br>と考えると，下の図のような天びん図になります。<div style="margin:1.5mm 0 1mm">${fig}</div>${P}人：${u}人＝${q}：1，${F}人：${u}人＝${N(k)}：1 なので，うでの長さの比はその逆です。<br>この図で ${maru(1)}＝繰り上がり合格者を加えることによって下がった${f}点，${shikaku(1)}＝繰り上がり合格者が抜けたことによって下がった${r}点です。したがって，繰り上がり前の合格者平均点と不合格者平均点の差は，<br>${maru(1)}＋${maru(q)}＋${shikaku(N(k))}＝${f}×${q + 1}＋${r}×${N(k)}＝${N(f * (q + 1))}＋${N(r * k)}＝${U(z + '点')}となります。`),
      ans(93, 218.5, 40, 18, '答', '点', z),
    ]];
  },
};
return TPL;
});
