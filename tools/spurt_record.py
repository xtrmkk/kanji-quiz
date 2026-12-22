# -*- coding: utf-8 -*-
"""算数ラストスパートの採点の記録（採点/算数ラストスパート/記録.json）をまとめて見る。

  python3 tools/spurt_record.py            … 分野ごとの正答率・まちがえた大問・ミスの原因
  python3 tools/spurt_record.py --repeat   … 2回以上まちがえた大問だけ
  python3 tools/spurt_record.py b11        … その大問の履歴だけ

**答案を採点するときは、必ず先にこれを走らせて「前も同じ大問をまちがえていないか」を見ること。**
記録は .gitignore 済みの 採点/ に置く（息子さんの成績なので公開リポジトリに上げない）。

記録の形：
{"回": [{"日付": "2026-12-03", "番号": "LS-K3F9Q-000C",
         "items": [{"t": "b11", "名前": "...", "節": "レベルB・平面図形",
                    "小問": [{"q": "(1)", "答": "8.2%", "正解": "8.2%", "正誤": "○", "原因": ""}]}]}]}
正誤は ○・✗・△（△＝正解だが自信がない・答えの形がちがう・途中の図がかけない）。
原因は「比の取りちがえ」「単位換算」「計算」「読み落とし」「解き方がわからない」などの短い言葉。
"""
import argparse
import collections
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PATH = os.path.join(ROOT, '採点', '算数ラストスパート', '記録.json')


def load():
    if not os.path.exists(PATH):
        sys.exit(f'記録がまだ無い: {PATH}')
    with open(PATH, encoding='utf-8') as f:
        return json.load(f)


def main(argv=None):
    ap = argparse.ArgumentParser(description='算数ラストスパートの採点の記録をまとめる')
    ap.add_argument('t', nargs='?', help='大問（例 b11）')
    ap.add_argument('--repeat', action='store_true', help='2回以上まちがえた大問だけ')
    a = ap.parse_args(argv)
    data = load()
    tests = data.get('回', [])

    if a.t:
        print(f'=== {a.t} の履歴 ===')
        hit = False
        for t in tests:
            for it in t['items']:
                if it['t'] != a.t:
                    continue
                hit = True
                for s in it['小問']:
                    print(f"  {t['日付']}  {t['番号']}  {s['q'] or '答え'} {s['正誤']}  答 {s['答']} ／ 正解 {s['正解']}"
                          f"{'　原因：' + s['原因'] if s.get('原因') else ''}")
        if not hit:
            print('  まだ記録がない')
        return 0

    sec = collections.OrderedDict()
    miss = collections.Counter()
    name = {}
    cause = collections.Counter()
    for t in tests:
        for it in t['items']:
            name[it['t']] = f"{it['節']}・{it['名前']}"
            s0 = sec.setdefault(it['節'], [0, 0])
            for s in it['小問']:
                s0[1] += 1
                if s['正誤'] == '○':
                    s0[0] += 1
                else:
                    if s.get('原因'):
                        cause[s['原因']] += 1
            if any(s['正誤'] != '○' for s in it['小問']):
                miss[it['t']] += 1

    if a.repeat:
        print('=== 2回以上まちがえた大問 ===')
        rep = [(k, n) for k, n in miss.most_common() if n >= 2]
        for k, n in rep:
            print(f'  {k:4} {n}回  {name[k]}')
        if not rep:
            print('  まだない')
        return 0

    print(f'=== これまでの用紙（{len(tests)}枚）===')
    for t in tests:
        n = sum(len(it['小問']) for it in t['items'])
        ok = sum(1 for it in t['items'] for s in it['小問'] if s['正誤'] == '○')
        print(f"  {t['日付']}  {t['番号']}  {ok}/{n}")
    print('\n=== 分野ごとの正答率（小問）===')
    for k, (ok, n) in sec.items():
        print(f'  {k:12} {ok:3}/{n:3}  {round(ok / n * 100) if n else 0:3}%')
    print('\n=== まちがえた大問（回数の多い順）===')
    for k, n in miss.most_common():
        print(f'  {k:4} {n}回  {name[k]}{"  ← くり返し" if n >= 2 else ""}')
    if cause:
        print('\n=== ミスの原因 ===')
        for k, n in cause.most_common():
            print(f'  {k}  {n}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
