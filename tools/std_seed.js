/* ── 算数スタンダードの用紙を、番号から復元する ──
   node tools/std_seed.js SD-K3F9Q-0A1C          … 問題・正解・解き方を文字で出す（採点用）
   node tools/std_seed.js SD-K3F9Q-0A1C --json   … 記録の読みこみ用（items の t・s）
   node tools/std_seed.js SD-K3F9Q-0A1C --v1     … 2026-12-12 より前に印刷した用紙（版1。記録に v が無い）。版2は --v2

   用紙の右上の番号（SD-たね5文字-問題ごとに2文字）に、どの種類の問題をどのたねで作ったかが入っている。
   ブラウザ（public/standard/）と同じ std_gen.js を使うので、刷った用紙とまったく同じ数値になる。
   番号が「SD-XXXXX」だけの古い用紙（2026-12-02 より前）は、印刷した端末の記録にしかない。
*/
'use strict';
const G = require('./std_gen.js');

const code = process.argv[2], asJson = process.argv.includes('--json'), ver = process.argv.includes('--v1') ? 1 : process.argv.includes('--v2') ? 2 : G.VERSION;
if(!code){ console.error('使い方: node tools/std_seed.js SD-XXXXX-XXXX [--json]'); process.exit(2); }
const dc = G.decodeCode(code);
if(!dc){ console.error(`番号を読めませんでした: ${code}（SD-たね5文字-問題ごとに2文字 の形か確かめる）`); process.exit(1); }

if(asJson){
  console.log(JSON.stringify({ code: dc.code, v: ver, items: dc.items.map(x => ({ t: x.t, s: x.s })) }));
  process.exit(0);
}
// HTML を読める文字に（分数は a/b、帯分数は 3 1/3）
const txt = h => String(h)
  .replace(/(\d+)<span class="fr"><span class="nu">([^<]+)<\/span><span class="de">([^<]+)<\/span><\/span>/g, '$1 $2/$3')
  .replace(/<span class="fr"><span class="nu">([^<]+)<\/span><span class="de">([^<]+)<\/span><\/span>/g, '$1/$2')
  .replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');

console.log(`番号 ${dc.code}（${dc.items.length}問）`);
dc.items.forEach((it, i) => {
  const p = G.make(it.t, it.s, ver), d = G.TPL[it.t];
  console.log(`\n■ 問${i + 1}【${G.SECS[d.sec]}】${d.name}（原本：${d.src}／種類 ${it.t}）${p.fig ? '　※図あり' : ''}`);
  console.log('  ' + txt(p.lead));
  p.subs.forEach((s, j) => console.log(`  ${p.subs.length > 1 ? `(${j + 1}) ` : ''}${txt(s.q)}\n      正解：${txt(s.a)}`));
  console.log('  解き方：');
  p.steps.forEach((s, j) => console.log(`    ${'①②③④⑤⑥⑦⑧'[j] || '・'} ${txt(s)}`));
});
