/* 四字熟語テストの検算。node tools/yoji_check.js <Qのjson>（build_yoji.py が呼ぶ） */
const fs = require('fs'), YG = require('./yoji_gen.js');
const { Q, SECS } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const BY = new Map(Q.map(q => [q.w, q]));
const bad = []; const ck = (ok, m) => { if(!ok) bad.push(m); };

// 教育漢字の表（学年ごとの字数で写しまちがいを見つける）
[80, 160, 200, 202, 193, 191].forEach((n, i) => ck([...YG.KY[i]].length === n, `教育漢字 ${i + 1}年が${[...YG.KY[i]].length}字（正しくは${n}字）`));
ck(YG.KYOIKU.size === 1026, '教育漢字に重なりがある ' + YG.KYOIKU.size);

ck(Q.length === 150, '語の数 ' + Q.length); ck(BY.size === Q.length, '同じ語が2回ある');
ck(SECS.reduce((a, s) => a + s.keys.length, 0) === Q.length, '節の合計');
Q.forEach(q => {
  const E = m => q.w + '：' + m;
  ck([...q.w].length === 4, E('四字でない'));
  ck(q.y.every(y => /^[ぁ-ゖー]+$/.test(y)), E('読み'));
  ck(q.e.split('〓').length === 2, E('例文の〓'));
  ck(q.m && q.x && q.m !== q.x, E('意味・わな'));
  ck(!q.e.includes(q.w) && !q.m.includes(q.w), E('例文か意味に答えが出ている'));
  Q.forEach(p => ck(!q.e.includes(p.w), E('例文に別の語 ' + p.w)));
  ck(q.d.length === 3 && new Set(q.d).size === 3 && !q.d.includes(q.w), E('ちがう意味の語'));
  q.d.forEach(w => ck(BY.has(w), E('一覧に無い語 ' + w)));
  // 似た語（似た語の似た語も）・反対の語は、ちがう意味の語に入れない
  const sim = w => [BY.get(w)?.s, ...Q.filter(p => p.s === w).map(p => p.w)].filter(Boolean);
  const s1 = sim(q.w), s2 = s1.flatMap(sim);
  [...s1, ...s2, q.o].filter(Boolean).forEach(w => {
    ck(BY.has(w), E('一覧に無い語 ' + w)); ck(!q.d.includes(w), E('選択肢に似た・反対の語 ' + w)); });
  if(q.o) sim(q.o).forEach(w => ck(!q.d.includes(w), E('反対の語の別解 ' + w)));
  if(q.b){
    ck([...q.w].filter(c => c === q.b[0]).length === 1 && !q.w.includes(q.b[1]), E('誤字'));
    ck(!BY.has(q.w.replace(q.b[0], q.b[1])), E('誤字が別の語になる'));
  }
  // 全部の形を、たねを変えて作り、刷る内容だけから答えをたしかめる
  YG.forms(q).forEach(f => { for(let i = 0; i < 60; i++){
    const p = YG.make(q, f + i.toString(36).padStart(2, '0'), BY), T = E(f + i);
    if(p.cells){
      ck(p.cells.map(c => c.c).join('') === q.w, T + 'ます');
      const n = p.cells.filter(c => c.blank).length;
      ck(f === 'a' ? n === 2 : n >= 2, T + '穴の数');
      if(f !== 'n') ck(p.cells.every(c => !c.blank || YG.KYOIKU.has(c.c)), T + '習わない字が穴');
      // 同じ穴の形に入る別の語が一覧にあれば、意味がちがう（似た語でない）こと
      const hit = Q.filter(z => z !== q && p.cells.every((c, k) => c.blank || z.w[k] === c.c));
      if(f === 'a' || f === 'n') hit.forEach(z => ck(!s1.includes(z.w) && !s2.includes(z.w), T + '別解 ' + z.w));
    }
    if(p.opts){
      ck(p.opts.length === 4 && new Set(p.opts).size === 4, T + '選択肢');
      const pick = p.opts['アイウエ'.indexOf(p.ans[0].v)];
      ck(pick === ({ m: q.m, y: q.w, s: q.s, t: q.o })[f], T + '正解の記号');
    }
    if(f === 'g'){
      const line = p.sent[1]; ck([...line].filter(c => c === p.ans[0].v).length === 1, T + '誤字の数');
      ck(line.replace(p.ans[0].v, p.ans[1].v) === q.w, T + '直した語');
    }
    if(f === 'k' || f === 'g' || f === 'y') ck(!p.sent.includes(q.w), T + '答えが見える');
  } });
});

// 用紙づくりをまねる：1枚10問×400枚、正解率7割。答えが見えないこと、定着までに書きの○があること
const r = YG.rng('sim'), tests = [], use = {}; 
for(let d = 0; d < 400; d++){
  const h = YG.history(tests);
  const list = Q.slice().sort(() => r() - .5).slice(0, 10), f = YG.assign(list, h, r), set = new Set(list.map(q => q.w));
  list.forEach(q => {
    const c = f[q.w]; ck(c && YG.forms(q).includes(c[0]), '形 ' + q.w + c);
    YG.shown(q, c[0]).forEach(w => ck(!set.has(w), '同じ用紙に答えが見える ' + q.w + ' ' + w));
    const s = h.get(q.w);
    if(s) ck(YG.core(q).includes(c[0]) !== (YG.core(q).includes(s.f) && s.ok), '書きの順 ' + q.w);
    use[c[0]] = (use[c[0]] || 0) + 1;
  });
  tests.unshift({ ids: list.map(q => q.w), f, w: list.filter(() => r() < .3).map(q => q.w), t: [] });
}
if(bad.length){ console.error([...new Set(bad)].slice(0, 40).join('\n')); console.error('検算NG ' + new Set(bad).size + '件'); process.exit(1); }
const nf = {}; Q.forEach(q => YG.forms(q).forEach(f => nf[f] = (nf[f] || 0) + 1));
console.log('検算OK：' + Q.length + '語　形ごとの問題数 ' + [...YG.ALL].map(f => YG.NAME[f] + nf[f]).join('・'));
