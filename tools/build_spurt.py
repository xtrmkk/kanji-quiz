# -*- coding: utf-8 -*-
"""算数ラストスパートのページを作る。  python3 tools/build_spurt.py
検算（tools/spurt_check.js）が通らなければ書き出さない。"""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if subprocess.run(['node', os.path.join(HERE, 'spurt_check.js')]).returncode:
    sys.exit('検算が通らないので作りません')
def read(p):
    with open(os.path.join(HERE, p), encoding='utf-8') as f:
        return f.read()
tpl = read('spurt_template.html')
assert tpl.count('/*__GEN__*/') == 1 and tpl.count('/*__PLAN__*/') == 1
rounds = ''.join(read(f'spurt_{k}.js') + '\n' for k in ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'k1', 'k2', 'k3', 'k4'] if os.path.exists(os.path.join(HERE, f'spurt_{k}.js')))
out = tpl.replace('/*__GEN__*/', rounds + read('spurt_gen.js')).replace('/*__PLAN__*/', read('spurt_plan.js'))
os.makedirs(os.path.join(ROOT, 'public', 'spurt'), exist_ok=True)
with open(os.path.join(ROOT, 'public', 'spurt', 'index.html'), 'w', encoding='utf-8') as f:
    f.write(out)
print(f'書き出し: public/spurt/index.html（{len(out.encode()) // 1024}KB）')
