# -*- coding: utf-8 -*-
"""社会の記述・口頭クイズのページを作る。

  python3 tools/build_kijutsu.py

tools/kijutsu_check.js の検算が通ったら、テンプレートに tools/kijutsu_data.js を
差しこんで public/kijutsu/index.html に書き出す。
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

if subprocess.run(['node', os.path.join(HERE, 'kijutsu_check.js')]).returncode:
    sys.exit('検算が通らないので作りません')
with open(os.path.join(HERE, 'kijutsu_template.html'), encoding='utf-8') as f:
    tpl = f.read()
with open(os.path.join(HERE, 'kijutsu_data.js'), encoding='utf-8') as f:
    data = f.read()
assert tpl.count('/*__DATA__*/') == 1
dst = os.path.join(ROOT, 'public', 'kijutsu', 'index.html')
os.makedirs(os.path.dirname(dst), exist_ok=True)
with open(dst, 'w', encoding='utf-8') as f:
    f.write(tpl.replace('/*__DATA__*/', data))
print('書き出し: public/kijutsu/index.html')
