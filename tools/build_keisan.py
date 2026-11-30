# -*- coding: utf-8 -*-
"""計算・逆算トレーニングのページを作る。

  python3 tools/build_keisan.py

1. node tools/keisan_check.js で、作った問題を別の計算器で検算する（通らなければ止まる）
2. tools/keisan_template.html の /*__GEN__*/ に tools/keisan_gen.js を差しこみ、
   public/keisan/index.html に書き出す
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

r = subprocess.run(['node', os.path.join(HERE, 'keisan_check.js'), '800'])
if r.returncode:
    sys.exit('検算が通らないので作りません')

with open(os.path.join(HERE, 'keisan_template.html'), encoding='utf-8') as f:
    tpl = f.read()
with open(os.path.join(HERE, 'keisan_gen.js'), encoding='utf-8') as f:
    gen = f.read()
assert tpl.count('/*__GEN__*/') == 1
out = tpl.replace('/*__GEN__*/', gen)
os.makedirs(os.path.join(ROOT, 'public', 'keisan'), exist_ok=True)
dst = os.path.join(ROOT, 'public', 'keisan', 'index.html')
with open(dst, 'w', encoding='utf-8') as f:
    f.write(out)
print(f'書き出し: {os.path.relpath(dst, ROOT)}（{len(out.encode("utf-8")) // 1024}KB）')
