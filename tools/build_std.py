# -*- coding: utf-8 -*-
"""算数スタンダード（上位校への算数STANDARD）の数量編6単元と平面図形のページを作る。

  python3 tools/build_std.py

1. node tools/std_check.js で、作った問題を別のやり方（列挙・状態の再現・1秒きざみの調べ上げなど）で検算し、
   原本の数では解答冊子の答えと一致することを確かめる（通らなければ止まる）
2. tools/std_template.html の /*__GEN__*/ に tools/std_gen.js を差しこみ、
   public/standard/index.html に書き出す
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

r = subprocess.run(['node', os.path.join(HERE, 'std_check.js'), '200'])
if r.returncode:
    sys.exit('検算が通らないので作りません')

with open(os.path.join(HERE, 'std_template.html'), encoding='utf-8') as f:
    tpl = f.read()
with open(os.path.join(HERE, 'std_gen.js'), encoding='utf-8') as f:
    gen = f.read()
assert tpl.count('/*__GEN__*/') == 1
# 原本の本文を含まない固定図2枚だけを、生成したHTMLへ埋め込む。
figs = {}
for code in ('p13', 'p17'):
    with open(os.path.join(HERE, 'figs_std', code + '.png'), 'rb') as f:
        figs[code] = 'data:image/png;base64,' + base64.b64encode(f.read()).decode('ascii')
images = 'const STD_FIGS = ' + json.dumps(figs, ensure_ascii=False) + ';\n'
out = tpl.replace('/*__GEN__*/', images + gen)
os.makedirs(os.path.join(ROOT, 'public', 'standard'), exist_ok=True)
dst = os.path.join(ROOT, 'public', 'standard', 'index.html')
with open(dst, 'w', encoding='utf-8') as f:
    f.write(out)
print(f'書き出し: {os.path.relpath(dst, ROOT)}（{len(out.encode("utf-8")) // 1024}KB）')
