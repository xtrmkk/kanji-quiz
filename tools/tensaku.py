# -*- coding: utf-8 -*-
"""算数の添削PDFを作る（算数スタンダード・ラストスパート・NNOP で共通の形）。

  python3 tools/tensaku.py 採点/算数スタンダード/2026-12-20_添削.json   … 同じ場所に .html と .pdf を書き出す

形（2026-12-23 ユーザーの指示。NN麻布の「得点力強化の7つのモノサシ」をチャッピーと協議して紙の形にした）
  1ページ目    今日やること … 日付・点数・正答率（○÷書いた数）・減点と加点・直すこと2つ・解き直す問題と「最初の1行」
  2〜3ページ目  考え方カード … ✗・△の問題だけ。入口・誘導の乗り方・指さし点検。**正解は書かない**
  最後のページ  正解と解き方 … 冊子と同じ解き方。解き直したあとに、必要な所だけ見る
点数（2026-12-24 ユーザーの指示）：部分点ありで採点する。満点はラストスパート・NNOPが60点（本番と同じ）、算数スタンダードは100点（12/26から）。小問は ["(1)", 答え, 正解, 正誤, 得点, 配点]、
  ✗・△のある問には「部分点」（もらえた・もらえなかった理由）を書く。12/24より前のデータには無くてよい。
データの形は下の check() と CLAUDE.md「添削PDF」を見る。文の中に <b> などの簡単なHTMLを書いてよい。
"""
import html
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
# モノサシ：(−を減らす, ＋を増やす)
MONO = {'設定理解': (1, 1), '可視化': (1, 1), '誘導性の活用': (0, 1), '視点': (0, 1), '点検': (1, 0), '記述': (1, 0), '1問目': (1, 0)}
KATA = {'真似る': '同じやり方を使い、変わった所だけ直す', '併せる': '前に出した数や条件を、組み合わせる', 'かき写す': '前の図や表を写して、そこにかき足す'}
YUDO = json.load(open(os.path.join(HERE, 'spurt_yudo.json'), encoding='utf-8'))   # ラストスパート全60題の誘導の表
LIMIT = {'できた': 60, '止まった': 70, '入口': 130, '点検': 130, '一行': 60, '部分点': 46}
# 満点：算数スタンダードは100点（2026-12-26 ユーザーの指示）、ほかは本番と同じ60点
full = lambda d: 100 if 'スタンダード' in d['教材'] and d['日付'] >= '2026-12-26' else 60
plain = lambda s: re.sub(r'<[^>]+>', '', str(s))


def check(d):
    err = []
    for k in ('日付', '教材', '番号', '問', 'よかった', 'へらす', 'ふやす', '本番'):
        if k not in d:
            err.append(f'「{k}」がない')
    if err:
        return err
    std, spurt = 'スタンダード' in d['教材'], 'スパート' in d['教材']
    if std and '誘導性の活用' in [d['へらす'][0], d['ふやす'][0]] + [x[0] for x in d['よかった']]:
        err.append('算数スタンダードに誘導は無い（1ページ目の「誘導性の活用」をほかのモノサシに）')
    front = json.dumps([d['よかった'], d['へらす'], d['ふやす'], d['本番']], ensure_ascii=False)
    if d['日付'] >= '2026-12-24':          # 部分点あり。満点は full()
        if any(len(s) != 6 for q in d['問'] for s in q['小問']):
            return err + ['小問に得点と配点がない（["(1)", 答え, 正解, 正誤, 得点, 配点]）']
        if sum(s[5] for q in d['問'] for s in q['小問']) != full(d):
            err.append(f'配点の合計が{full(d)}点でない（{sum(s[5] for q in d["問"] for s in q["小問"])}点）')
        for q in d['問']:
            for s in q['小問']:
                if not (s[4] == s[5] if s[3] == '○' else 0 <= s[4] < s[5]):
                    err.append(f'問{q["番"]}{s[0]}：得点がおかしい（○は満点、✗・△は0点以上で配点より小さく）')
            if any(s[3] != '○' for s in q['小問']) and not q.get('部分点'):
                err.append(f'問{q["番"]}：「部分点」（もらえた・もらえなかった理由）がない')
    for q in d['問']:
        n = f'問{q["番"]}'
        ng = [s for s in q['小問'] if s[3] != '○']
        if not ng:
            continue
        for k in ('できた', '止まった', 'モノサシ', '入口', '点検', '一行', '解き方', '原因', '種類'):
            if not q.get(k):
                err.append(f'{n}：「{k}」がない')
        if q.get('種類') not in ('−', '＋'):
            err.append(f'{n}：種類は「−」（解き方は合っていた＝取れたはず）か「＋」（これから取る）')
        if not 1 <= len(q.get('モノサシ', [])) <= 2 or any(m not in MONO for m in q.get('モノサシ', [])):
            err.append(f'{n}：モノサシは7つの中から1〜2個')
        for k, v in LIMIT.items():
            if len(plain(q.get(k, ''))) > v:
                err.append(f'{n}：「{k}」が長い（{len(plain(q[k]))}字。{v}字まで）')
        Y = q.get('誘導') or []
        for y in Y:
            if y.get('型') not in KATA or not all(y.get(k) for k in ('から', 'へ', '文')) or len(plain(y.get('文', ''))) > 130:
                err.append(f'{n}：誘導は から・へ・型（真似る・併せる・かき写す）・文（130字まで）')
        if std and (Y or '誘導性の活用' in q.get('モノサシ', [])):
            err.append(f'{n}：算数スタンダードに誘導は無い（誘導の欄・誘導性の活用は使わない）')
        if spurt:
            t = YUDO.get(q.get('記号'))
            if not t:
                err.append(f'{n}：「記号」（b11・k3a1 など）がない')
                continue
            for y in Y:
                if not any((x['から'], x['へ'], x['型']) == (y.get('から'), y.get('へ'), y.get('型')) for x in t['つながり']):
                    err.append(f'{n}：{y.get("から")}→{y.get("へ")}【{y.get("型")}】は誘導の表（tools/spurt_yudo.json）に無い')
            for s in ng:
                if any(x['へ'] in (s[0], s[0][:3]) for x in t['つながり']) and not any(y.get('へ') in (s[0], s[0][:3]) for y in Y):
                    err.append(f'{n}{s[0]}：前とつながる小問なのに、誘導が書いてない')
        card = plain(' '.join(str(q.get(k, '')) for k in ('できた', '止まった', '入口', '誘導', '点検', '一行', '部分点'))) + plain(front)
        for s in ng:                       # 解き直す前に読むページに正解を書かない
            key = re.sub(r'(番目|通り|cm²|cm³|cm|円|本|個|人|分|秒|％|%|度|点|km|m|枚|日)$', '', plain(s[2]))
            if len(key) >= 2 and re.search(r'(?<![\d.])' + re.escape(key) + r'(?![\d.])', card):
                err.append(f'{n}{s[0]}：解き直す前のページに正解「{key}」が書いてある')
    if not any(q.get('順') for q in d['問']) and any(s[3] != '○' for q in d['問'] for s in q['小問']):
        err.append('今日解き直す問題（順＝1〜3）が無い')
    if sum(1 for q in d['問'] if q.get('順')) > 4:
        err.append('今日解き直す問題は4つまで')
    return err


# 教材ごとの見た目（2026-12-26 ユーザーの指示。ぱっと見でどの教材か分かるように、色と帯の形を変える。白黒で刷っても帯の形で分かる）
LOOK = {'スタンダード': ('#0f766e', '#fff', '#0f766e'), 'スパート': ('#c2410c', '#c2410c', '#fff'), 'NNOP': ('#6d28d9', 'repeating-linear-gradient(135deg,#ede9fe 0 2mm,#fff 2mm 4mm)', '#6d28d9')}


def look(d):
    c, bg, fg = next((v for k, v in LOOK.items() if k in d['教材']), ('#1c2430', '#fff', '#1c2430'))
    return (f'@page{{@top-right{{content:"{d["教材"]}";font:700 9pt "Hiragino Kaku Gothic ProN",sans-serif;color:{c};vertical-align:bottom;padding-bottom:1mm}}}}@page:first{{@top-right{{content:none}}}}'
            f'.band{{background:{bg};color:{fg};border:1mm solid {c};border-radius:2mm;font-size:19pt;font-weight:800;letter-spacing:.06em;line-height:1.3;padding:0 5mm;margin-bottom:1.2mm;white-space:nowrap}}'
            f'.date{{display:flex;justify-content:space-between;align-items:flex-end;border-color:{c}}}h2{{border-left-color:{c}}}.k{{border-color:{c}}}')


CSS = '''
@page{size:A4;margin:11mm 12mm}*{box-sizing:border-box;margin:0;padding:0}
body{font:10.6pt/1.62 "Hiragino Kaku Gothic ProN","Hiragino Sans",sans-serif;color:#1c2430;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.p{break-after:page}.p:last-child{break-after:auto}
.date{font-size:23pt;font-weight:800;letter-spacing:.05em;border-bottom:.8mm solid #1c2430;line-height:1.35;margin-bottom:2mm}
.meta{font-size:9pt;color:#5b6472;margin-bottom:3mm}
h2{font-size:13pt;margin:4.5mm 0 1.8mm;padding-left:2.5mm;border-left:1.6mm solid #1c2430;line-height:1.3}h2 small{font-size:9pt;font-weight:500;color:#5b6472;margin-left:2mm}
.sc{display:flex;gap:6mm;align-items:center}.sc .n{font-size:25pt;font-weight:800;line-height:1.1;white-space:nowrap}.sc .n small{font-size:12pt}
.sc .r{white-space:nowrap;font-size:9.5pt;color:#5b6472}.sc .r b{font-size:15pt;color:#1c2430}
.bar{flex:1;display:flex;height:10mm;border:.3mm solid #1c2430;border-radius:1.2mm;overflow:hidden;font-size:9.5pt;font-weight:700;text-align:center;line-height:9.4mm;white-space:nowrap}
.bar i{font-style:normal}.bar .a{background:#dfe4ea}.bar .m{background:#c8202f;color:#fff}.bar .q{background:#2f6fd6;color:#fff}
.cap{font-size:9pt;color:#5b6472;margin-top:1.2mm}
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.do{border:.5mm solid;border-radius:2mm;padding:2.2mm 3.2mm}.do.m{border-color:#c8202f;background:#fdf3f3}.do.q{border-color:#2f6fd6;background:#f2f6fd}
.do h3{font-size:10pt}.do.m h3{color:#c8202f}.do.q h3{color:#2f6fd6}.do p{font-size:11.6pt;font-weight:700;line-height:1.5;margin-top:.6mm;text-wrap:balance}.do div{font-size:9.6pt;line-height:1.55;margin-top:.8mm}
ul{list-style:none}.good li{margin:1mm 0}
.tag{display:inline-block;font-size:8.4pt;font-weight:700;line-height:1.5;border:.3mm solid #2d7a3e;color:#2d7a3e;border-radius:1mm;padding:0 1.5mm;margin-right:1.5mm;white-space:nowrap}
table{border-collapse:collapse;width:100%}th,td{border:.25mm solid #9aa3b0;padding:1.3mm 2mm;text-align:left;vertical-align:middle}th{background:#eef1f5;font-size:9pt}
.redo td:first-child{font-size:14pt;font-weight:800;text-align:center;width:9mm}.redo .l{font-size:11.4pt;font-weight:700}.redo .c{font-size:9pt;white-space:nowrap;line-height:1.9;width:33mm}
.how{font-size:9.8pt;background:#f4f5f7;border-radius:1.5mm;padding:2mm 3mm;margin-top:2.4mm}
.last{margin-top:4mm;font-size:10.6pt;border-top:.3mm solid #9aa3b0;padding-top:2mm}
.k{border:.4mm solid #1c2430;border-radius:2mm;margin-bottom:4mm;break-inside:avoid;overflow:hidden}
.k>h3{display:flex;align-items:center;gap:2mm;font-size:12pt;background:#eef1f5;padding:1.4mm 3mm;line-height:1.5}.k>h3 .j{margin-left:auto;font-size:11pt;white-space:nowrap}
.k .b{padding:2mm 3mm 2.4mm}.k .row{display:grid;grid-template-columns:25mm 1fr;gap:2.5mm;padding:1.1mm 0}.k .row+.row{border-top:.2mm dashed #c3c9d2}
.k .row>b{font-size:9.6pt;line-height:1.7}.k .y>b,.ar{color:#2f6fd6}.k .t>b{color:#c8202f}
.k .y small{display:block;font-weight:500;font-size:8pt;line-height:1.4;color:#5b6472}
.o{color:#2d7a3e;font-weight:800;-webkit-text-stroke:.25mm}.x{color:#c8202f;font-weight:800}.d{color:#b45309;font-weight:800}
.ok{font-size:10pt}.ok li{margin:1.1mm 0;padding-left:1.2em;text-indent:-1.2em}
.a table{font-size:9pt;line-height:1.45}.a td,.a th{padding:.8mm 1.6mm}
.s{break-inside:avoid;margin-top:2.4mm;font-size:9.4pt;line-height:1.58}.s h3{font-size:10.4pt}.s ol{padding-left:5.5mm}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.15;font-size:.9em}.fr i{font-style:normal}.fr i+i{border-top:.25mm solid}
'''


def render(d):
    e = html.escape
    mk = lambda r: {'○': '<span class="o">○</span>', '△': '<span class="d">△</span>'}.get(r, '<span class="x">✗</span>')
    tag = lambda m: f'<span class="tag">{e(m)}</span>'
    Q = d['問']
    sub = [s for q in Q for s in q['小問']]
    ok = sum(s[3] == '○' for s in sub)
    wrote = sum('空らん' not in str(s[1]) for s in sub)
    pts = all(len(s) == 6 for s in sub)     # 点数があるか
    got, part = (sum(s[4] for s in sub), sum(s[4] for s in sub if s[3] != '○')) if pts else (0, 0)
    head = (f'<div class="n">{got}<small>／{full(d)}点</small></div><div class="r">小問 {ok}／{len(sub)}・部分点 {part}点<br>正答率 <b>{round(ok / wrote * 100) if wrote else 0}%</b>　目標 90%</div>' if pts else
            f'<div class="n">{ok}<small>／{len(sub)}</small></div><div class="r">正答率（○÷書いた数）<br><b>{round(ok / wrote * 100) if wrote else 0}%</b>　目標 90%</div>')
    lost = {k: sum(s[3] != '○' for q in Q if q.get('種類') == k for s in q['小問']) for k in '−＋'}
    ng = [q for q in Q if any(s[3] != '○' for s in q['小問'])]
    good = [q for q in Q if q not in ng]
    y, m, dd = d['日付'].split('-')
    seg = lambda c, n, s: f'<i class="{c}" style="flex:{n}">{s}</i>' if n else ''
    h = [f'<section class="p"><div class="date"><span>{int(y)}年{int(m)}月{int(dd)}日</span><span class="band">{e(d["教材"])}</span></div>'
         f'<div class="meta">{e(d["教材"])}　添削　番号 {e(d["番号"])}　かかった時間 {e(str(d.get("時間") or "記入なし"))}{"　配点は仮のもの" if pts else ""}{"<br>これまで " + e(d["推移"]) if d.get("推移") else ""}</div>',
         f'<div class="sc">{head}'
         f'<div class="bar">{seg("a", ok, f"取れた {ok}")}{seg("m", lost["−"], "取れたはず " + str(lost["−"]))}{seg("q", lost["＋"], "これから取る " + str(lost["＋"]))}</div></div>',
         '<div class="cap">赤＝考え方は合っていて、読み方や点検で取れる小問。まず赤をなくす。青＝考え方を身につけて、これから増やす小問。</div>' if ng else '',
         '<h2>よかったところ</h2><ul class="good">' + ''.join(f'<li>{tag(a)}{b}</li>' for a, b in d['よかった']) + '</ul>']
    h.append('<h2>今日なおすのは、この2つだけ</h2><div class="two">')
    for c, t, k in (('m', '− 減点をへらす', 'へらす'), ('q', '＋ 加点をふやす', 'ふやす')):
        v = d[k]
        h.append(f'<div class="do {c}"><h3>{t}　{e(v[0])}</h3><p>{v[1]}</p><div>{v[2]}</div></div>')
    h.append('</div>')
    redo = sorted((q for q in ng if q.get('順')), key=lambda q: q['順'])
    if redo:
        t = d.get('解き直し時間', 5 * len(redo))
        h.append(f'<h2>今日の解き直し<small>{len(redo)}問・{t}分。白い紙に、何も見ないで「最初の1行」から書く</small></h2>'
                 '<table class="redo"><tr><th>順</th><th>問題</th><th>最初の1行</th><th>できたら✓</th></tr>'
                 + ''.join(f'<tr><td>{q["順"]}</td><td>問{q["番"]}<br>{e(q["名前"])}</td><td class="l">{q["一行"]}</td><td class="c">□ 1行目を書いた<br>□ 指さし点検した<br>結果 ○・✗　　　分</td></tr>' for q in redo) + '</table>'
                 '<div class="how"><b>止まったら</b>：考え方カード（つぎのページ）を見て、紙をとじてまた解く。<b>最後の「正解と解き方」は、解き終わってから</b>、ちがった所だけ見る。写さない。</div>')
        rest = [q for q in ng if not q.get('順')]
        if rest:
            h.append('<div class="cap">' + '・'.join(f'問{q["番"]} {e(q["名前"])}' for q in rest) + ' は、今日はカードを読むだけ。数を変えた用紙が出たときに解き直す。</div>')
    h.append(f'<div class="last"><b>麻布の本番では</b>：{d["本番"]}</div></section>')

    if ng:
        h.append('<section class="p"><h2>考え方カード<small>正解は書いていない。どう考え始めるかを読む</small></h2>')
        for q in ng:
            r = [('', 'できていた', q['できた']), ('', '止まった所', q['止まった']), ('', '考え方の入口', q['入口'])]
            for v in q.get('誘導') or []:
                r.append(('y', f'誘導に乗る<small>{v["型"]}：{KATA[v["型"]]}</small>', f'<b class="ar">{e(v["から"])} → {e(v["へ"])}</b>　{v["文"]}'))
            if q.get('部分点'):
                r.append(('', 'もらえた点', q['部分点']))
            r.append(('t', '指さし点検', q['点検']))
            if not q.get('順'):
                r.append(('', '最初の1行', f'<b>{q["一行"]}</b>'))
            h.append(f'<div class="k"><h3>問{q["番"]}　{e(q["名前"])}{"".join(tag(m) for m in q["モノサシ"])}<span class="j">' + '　'.join(e(s[0]) + mk(s[3]) for s in q['小問']) + '</span></h3><div class="b">'
                     + ''.join(f'<div class="row {c}"><b>{t}</b><div>{v}</div></div>' for c, t, v in r) + '</div></div>')
        if good:
            h.append('<h2>○だった問題<small>なぜ取れたか。次も同じことをする</small></h2><ul class="ok">' + ''.join(f'<li><span class="o">○</span> <b>問{q["番"]} {e(q["名前"])}</b>：{q["できた"]}</li>' for q in good) + '</ul>')
        h.append('</section>')

    h.append('<section class="p a"><h2>正解と解き方<small>解き直したあとに見る。解く前は、この紙をふせておく</small></h2>'
             '<table><tr><th>問</th><th>問題</th><th>小問</th><th>きみの答え</th><th>正解</th><th>判定</th>' + ('<th>点</th>' if pts else '') + '<th>まちがいの原因</th></tr>')
    for q in Q:
        for i, s in enumerate(q['小問']):
            n = len(q['小問'])
            h.append('<tr>' + (f'<td rowspan="{n}">{q["番"]}</td><td rowspan="{n}">{e(q["名前"])}</td>' if not i else '') + f'<td>{e(s[0])}</td><td>{s[1]}</td><td><b>{s[2]}</b></td><td>{mk(s[3])}</td>' + (f'<td style="white-space:nowrap">{s[4]}／{s[5]}</td>' if pts else '')
                     + (f'<td rowspan="{n}">{q.get("原因", "")}</td>' if not i else '') + '</tr>')
    h.append('</table>')
    for q in ng:
        h.append(f'<div class="s"><h3>問{q["番"]}　{e(q["名前"])}</h3><ol>' + ''.join(f'<li>{x}</li>' for x in q['解き方']) + '</ol></div>')
    h.append('</section>')
    return f'<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><title>{d["日付"]} {e(d["教材"])} 添削</title><style>{CSS}{look(d)}</style></head><body>{"".join(h)}</body></html>'


def main(p):
    with open(p, encoding='utf-8') as f:
        d = json.load(f)
    err = check(d)
    if err:
        sys.exit('直してください：\n  ' + '\n  '.join(err))
    out = os.path.splitext(p)[0] + '.html'
    with open(out, 'w', encoding='utf-8') as f:
        f.write(render(d))
    subprocess.run([os.path.join(HERE, 'to_pdf.sh'), out], check=True)
    import fitz
    n = len(fitz.open(out[:-5] + '.pdf'))
    print(f'{n}ページ' + ('（4ページをこえた。文をへらす）' if n > 4 else ''))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
