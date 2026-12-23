/* 算数ラストスパートの用紙を番号から復元する（答案の写真を採点するとき、先に走らせる）
   node tools/spurt_seed.js LS-XXXXX-0001 … 問題・正解・原本の解答解説と同じ言葉の解説 */
'use strict';
const G = require('./spurt_gen.js'), Y = require('./spurt_yudo.json'), d = G.decodeCode(process.argv[2] || '');
if (!d) { console.error('使い方: node tools/spurt_seed.js LS-XXXXX-0001（番号を読めませんでした）'); process.exit(1); }
const txt = h => h.replace(/<svg[\s\S]*?<\/svg>/g, '［図］').replace(/<span class="fr"><span class="nu">([^<]+)<\/span><span class="de">([^<]+)<\/span><\/span>/g, '($1)/($2)')
  .replace(/<sup>2<\/sup>/g, '²').replace(/<br>|<\/div>/g, '\n').replace(/<[^>]+>/g, '').replace(/\n{2,}/g, '\n').trim();
console.log(`番号 ${d.code}（大問${d.items.length}題）`);
d.items.forEach((it, i) => { const p = G.make(it.t, it.s), q = G.TPL[it.t];
  console.log(`\n■ ${i + 1}【${q.level}】${q.name}（${q.src}／${it.t}・たね ${it.s}）　正解：${p.ans.map((a, j) => `${G.lab(it.t, j)} ${txt(G.show(it.t, a, j))}`).join('　')}`);
  p.pages.flat().forEach(h => { if (/class="tx"/.test(h)) console.log(txt(h)); else if (/class="bx"/.test(h)) console.log('  〔解説〕' + txt(h).replace(/\n/g, '\n  ')); });
  const y = Y[it.t]; console.log(`  〔誘導：${y['有無']}〕` + (y['独立'].length ? `前の小問とつながらない：${y['独立'].join('・')}　` : '') + (y['メモ'] || ''));
  y['つながり'].forEach(x => console.log(`    ${x['から']}→${x['へ']}【${x['型']}】使う：${x['使う']}／変わる：${x['変わる']}${x['合図'] ? `／合図：${x['合図']}` : ''}`)); });
