# -*- coding: utf-8 -*-
"""四字熟語テストのページを作る。

  python3 tools/build_yoji.py

tools/data_yoji.txt（語のデータ）を読み、tools/yoji_check.js の検算が通ったら
public/yoji/index.html に書き出す。
"""
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def rd(name):
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return f.read()


def load():
    Q, secs = [], []
    for ln in rd('data_yoji.txt').splitlines():
        if ln.startswith('## '):
            key, name = ln[3:].split(' ', 1)
            secs.append({'key': key, 'name': name, 'keys': []})
        elif ln.strip() and not ln.startswith('#'):
            r = ln.split('|')
            assert len(r) == 9, f'列の数がちがう: {ln}'
            Q.append({'w': r[0], 'y': r[1].split('/'), 'm': r[2], 'e': r[3], 'x': r[4],
                      'd': r[5].split(','), 'b': r[6].split('>') if r[6] else None, 's': r[7], 'o': r[8]})
            secs[-1]['keys'].append(r[0])
    return Q, secs


def main():
    Q, secs = load()
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as f:
        json.dump({'Q': Q, 'SECS': secs}, f, ensure_ascii=False)
    ng = subprocess.run(['node', os.path.join(HERE, 'yoji_check.js'), f.name]).returncode
    os.unlink(f.name)
    if ng:
        sys.exit('検算が通らないので作りません')
    out = rd('yoji_template.html')
    data = ('const Q=' + json.dumps(Q, ensure_ascii=False) + ';\n'
            'const SECS=' + json.dumps(secs, ensure_ascii=False) + ';')
    for mark, body in (('/*__QDATA__*/', data), ('/*__GEN__*/', rd('yoji_gen.js')), ('/*__HIST__*/', rd('test_history.js'))):
        assert out.count(mark) == 1, mark
        out = out.replace(mark, body)
    dst = os.path.join(ROOT, 'public', 'yoji', 'index.html')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, 'w', encoding='utf-8') as f:
        f.write(out)
    print(f'書き出し: public/yoji/index.html（{len(out) // 1024} KB）')


if __name__ == '__main__':
    main()
