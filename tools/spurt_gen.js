/* ── 算数ラストスパート：問題を作る（ブラウザ・Node 共通） ──
   ・大問1つ＝ひな形1つ（誘導を切らない）。用紙は原本と同じ位置・同じ大きさ（mm）で組む
   ・図は数に合わせて形が変わってよい。ただし点と線の並びは原本と同じで、問題が成り立ち、最後の小問まで誘導がつながる数だけを
     pool に並べ、たねで1つ選ぶ（原本の数は出さない。2026-12-23 ユーザーの指示）
   ・解説（sol）は原本の解答解説と同じ解き方・同じ言葉で書く
   ・KEYS は後ろに足すだけ（番号の意味が変わるため）。数の選び方を変えるときは VERSION を上げ、前の版の pool を残す */
(function(root){
'use strict';
const VERSION = 1;
const C32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const n = x => String(parseFloat(x.toFixed(6)));
const near = (x, k) => Math.abs(x * k - Math.round(x * k)) < 1e-7;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const ratio = (a, b) => { const p = Math.round(a * 1000), q = Math.round(b * 1000), g = gcd(p, q); return [p / g, q / g]; };
const fr = (a, b) => `<span class="fr"><span class="nu">${a}</span><span class="de">${b}</span></span>`;
const cm2 = 'cm<sup>2</sup>';
const U = s => `<u class="an">${s}</u>`;

/* 用紙の部品。単位はすべて mm（用紙の左上から） */
// 「図 1」は「図1」にそろえる。「答」だけの部品は答えの枠の「答」と同じ字にする
const zu = s => String(s).replace(/図 (<b>\d<\/b>|\d) ?/g, '図$1');
const txt = (x, y, w, h) => h === '答' ? `<div class="pre" style="left:${x}mm;top:${y}mm;height:8mm">答</div>` : `<div class="tx" style="left:${x}mm;top:${y}mm;width:${w}mm">${zu(h)}</div>`;
// 答えの枠の左に置く「答」。x＝字の右はし、(y,h)＝合わせる枠
const kotae = (x, y, h) => `<div class="pre" style="right:${210 - x}mm;top:${y}mm;height:${h}mm">答</div>`;
// 解説：答え（下線）の前後の空きはつめる
const tsume = s => s.replace(/([ぁ-んァ-ヶ一-龠]) (?=<u class="an">)/g, '$1').replace(/<\/u> (?=[ぁ-んァ-ヶ一-龠])/g, '</u>');
const box = (x, y, w, h, sol, inner = '') => `<div class="bx" style="left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm">${inner}<div class="sol">${tsume(sol)}<!--sol--></div></div>`;
const ans = (x, y, w, h, pre, unit, v) => `<div class="pre" style="right:${210 - x + 2.2}mm;top:${y}mm;height:${h}mm">${pre}</div>`
  + `<div class="ab" style="left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm"><b class="av">${disp(v)}</b></div>`
  + (unit ? `<div class="un" style="left:${x + w + 2.6}mm;top:${y}mm;height:${h}mm">${unit}</div>` : '');
const lead = (y, w, no, h) => txt(14, y, w, `<span class="no">${no}</span>${h}`);
const r3 = s => s.replace(/-?\d+\.\d{4,}(?:e-?\d+)?/g, m => String(+(+m).toFixed(3)));
const svg = (w, h, body, cls = '') => r3(`<svg class="${cls}" viewBox="0 0 ${w} ${h}" style="width:${w}mm;height:${h}mm" xmlns="http://www.w3.org/2000/svg">${body}</svg>`);
const T = (x, y, s, a = 'middle', z = 3.7) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}">${zu(s)}</text>`;
const L = (x1, y1, x2, y2, c = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;

function circ(k){ return k <= 20 ? String.fromCharCode(0x2460 + k - 1) : k <= 35 ? String.fromCharCode(0x3251 + k - 21) : k <= 50 ? String.fromCharCode(0x32B1 + k - 36) : `(${k})`; }
// 答えの書き方：'5 1/3' '7/2' のような文字列は分数の形で出す
const disp = v => { const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(String(v)); return m ? (m[1] || '') + fr(m[2], m[3]) : String(v); };
// 文字を ○・□ で囲む（文の中用）。図の中では Tc を使う
const maru = s => `<span class="mr">${s}</span>`, shikaku = s => `<span class="mr sq">${s}</span>`;
const Tc = (x, y, s, z = 3.4) => `<circle cx="${x}" cy="${y - z * .36}" r="${z * .68}"/>` + T(x, y, s, 'middle', z);
// 長さの弧（寸法線）。(x1,y1)→(x2,y2) に沿って外側へ h だけふくらみ、まん中に文字
const arc = (x1, y1, x2, y2, h, s, z = 3.2) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l * h, ny = dx / l * h, mx = (x1 + x2) / 2 + nx, my = (y1 + y2) / 2 + ny;
  const w = z * .34 * (String(s).length + 1) / l, a = Math.min(.42, .5 - w), b = 1 - a, px = t => x1 + dx * t, py = t => y1 + dy * t;
  return `<path d="M${x1} ${y1}Q${px(.08) + nx} ${py(.08) + ny} ${px(a) + nx} ${py(a) + ny}M${x2} ${y2}Q${px(.92) + nx} ${py(.92) + ny} ${px(b) + nx} ${py(b) + ny}"/>` + T(mx, my + z * .36, s, 'middle', z); };
// 自由な部品（表・図など）。HTML をそのまま、左上 (x,y) に幅 w で置く
const raw = (x, y, w, h, html) => `<div class="fg" style="left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm">${html}</div>`;
const H = { n, near, gcd, ratio, fr, cm2, U, disp, txt, box, ans, kotae, raw, lead, svg, T, L, circ, maru, shikaku, Tc, arc };

/* 回ごとのファイル（spurt_r1.js〜r6.js、夏期編は spurt_k1.js〜k4.js）から大問を集める */
const TPL = {};
const mods = typeof module !== 'undefined' && module.exports ? ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'k1', 'k2', 'k3', 'k4'].map(k => { try { require.resolve(`./spurt_${k}.js`); } catch(e){ return null; } return require(`./spurt_${k}.js`); }).filter(Boolean) : (root.LS_ROUNDS || []);
mods.forEach(f => Object.assign(TPL, f(H)));

// 名前＝レベル・回・番号（a12 ＝ 第1回 レベルA [2]）。番号の復元に使うので、並びは変えず後ろに足すだけ
const KEYS = ['a11', 'b11', 'a12', 'b12', 'c11', 'c12', 'a21', 'a22', 'b21', 'b22', 'c21', 'c22', 'a31', 'a32', 'b31', 'b32', 'c31', 'c32', 'a41', 'a42', 'b41', 'b42', 'c41', 'c42', 'a51', 'a52', 'b51', 'b52', 'c51', 'c52', 'a61', 'a62', 'b61', 'b62', 'c61', 'c62'];
const NK = KEYS.length;   // ここまでが第1〜6回
// 夏期編：k＋回＋種類（w ウォーミングアップ・a・b・c・t チャレンジテスト。レベルは w＝A、t＝B・C に入れる）＋原本の番号（k1a1 ＝ 夏期第1回 レベルA [1]）。round は 11〜14
for(const k of [1, 2, 3, 4]) KEYS.push(...['w0', 'a1', 'b2', 'c3', 't1', 't2'].map(x => `k${k}${x}`));
const ORDER = [...KEYS.slice(0, NK)].sort((x, y) => x[1] - y[1] || (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[2] - y[2])).concat(KEYS.slice(NK)).filter(t => TPL[t]);   // 画面・出題の順（原本の順）
const lab = (t, j) => (TPL[t].lab || [])[j] || `(${j + 1})`;                                   // 小問の呼び方
const show = (t, a, j) => Array.isArray(a) ? a.filter(x => x !== '').map(disp).join((TPL[t].sep || [])[j] || '：') : disp(a);   // 答えを1行で
const ROUNDS = { 1: '麻布の「誘導性」を楽しむ①', 2: '周期を探り、活用する', 3: '事象を「和と差」と「比」で捉える', 4: '麻布の「誘導性」を楽しむ②', 5: '「対称性」という視点', 6: '麻布の「図形」を楽しむ',
  11: '麻布の「数の世界」を楽しむ', 12: '麻布の「図形」を楽しむ', 13: '麻布の「文章題」を制覇する', 14: '麻布の「誘導問題」を楽しむ' };
const rname = r => r > 10 ? `夏期 第${r - 10}回` : `第${r}回`;

const mix = s => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
const pools = {};
function params(t, s){ if(TPL[t].fixed) return TPL[t].book; const p = pools[t] || (pools[t] = TPL[t].pool()); return p[mix(s) % p.length]; }
function make(t, s, v = VERSION, book = false){ const d = TPL[t], g = book ? d.book : params(t, s); return { t, s, v, g, ans: d.ans(g), pages: d.make(g) }; }
function itemSeed(seed, i){ return ((Math.imul(seed ^ 0x5bd1e995, 31) + Math.imul(i + 1, 0x9E3779B1)) >>> 0) || 1; }
function encodeCode(seed, ts){ let s = ''; for(let i = 0, x = seed; i < 5; i++){ s = C32[x & 31] + s; x >>>= 5; }
  return `LS-${s}-` + ts.map(t => { const k = KEYS.indexOf(t); return C32[k >> 5] + C32[k & 31]; }).join(''); }
function decodeCode(code){
  const m = /^LS-([0-9A-Z]{5})-((?:[0-9A-Z]{2})+)$/.exec(String(code).trim().toUpperCase().replace(/(?!^)[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V'));
  if(!m) return null;
  let seed = 0; for(const c of m[1]) seed = seed * 32 + C32.indexOf(c);
  const items = []; for(let i = 0; i < m[2].length; i += 2){ const t = KEYS[C32.indexOf(m[2][i]) * 32 + C32.indexOf(m[2][i + 1])]; if(!t || !TPL[t]) return null; items.push({ t, s: itemSeed(seed, i / 2) }); }
  return { code: `LS-${m[1]}-${m[2]}`, seed, items };
}
const API = { VERSION, TPL, KEYS, ORDER, ROUNDS, rname, lab, show, disp, params, make, itemSeed, encodeCode, decodeCode };
if(typeof module !== 'undefined' && module.exports) module.exports = API; else root.LS = API;
})(typeof self !== 'undefined' ? self : this);
