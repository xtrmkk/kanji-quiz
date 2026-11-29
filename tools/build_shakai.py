# -*- coding: utf-8 -*-
"""社会テスト（歴史）の完成版HTMLを生成する。

  python3 tools/build_shakai.py

tools/shakai_template.html（骨組み）に問題データと tools/figs/*.jpg を
埋め込んで public/shakai/index.html を出力する。
public/shakai/index.html が実際に使うファイルで、単体で開けるスタンドアロン版。
このディレクトリのファイルは素材なので直接ブラウザで開いても動かない。

問題データ:
  tools/data_kodai.py   第8節  古代（旧石器〜平安時代）  310-369
  tools/data_chusei.py  第9節  中世（鎌倉〜室町時代）    370-419
  tools/data_kinsei.py  第10節 近世（安土桃山〜江戸時代）420-486
  tools/data_kindai.py  第11節 近代（明治〜昭和・戦前）  487-546
  tools/data_gendai.py  第12節 現代（昭和・戦後〜現代）  547-566
  tools/data_shiryo.py  第13節 歴史重要史料のまとめ      567-580
  tools/data_koumin.py  第14〜17節 公民編                581-660
  tools/data_hatten.py  第1〜4節  発展知識編              661-720
  tools/data_chiri.py   第1〜7節  地理編                  1-309
"""
import base64, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FIG  = os.path.join(HERE, 'figs')
sys.path.insert(0, HERE)

import data_kodai, data_chusei, data_kinsei, data_kindai, data_gendai, data_shiryo, data_koumin, data_hatten, data_chiri

Q = (data_chiri.Q
     + data_kodai.Q + data_chusei.Q + data_kinsei.Q
     + data_kindai.Q + data_gendai.Q + data_shiryo.Q + data_koumin.Q + data_hatten.Q)

# ── 出題範囲（画面上のボタン） ─────────────────────────────────────────
RANGES = [
  {'key':'chiri',  'label':'地理', 'name':'地理すべて', 'range':[1,309], 'subs':[
      {'key':'t1','name':'国土・自然・人口', 'range':[1,60]},
      {'key':'t2','name':'都道府県・都市',   'range':[61,94]},
      {'key':'t3','name':'重要地名',         'range':[95,129]},
      {'key':'t4','name':'重要地名（半島・湾・ほか）', 'range':[130,164]},
      {'key':'t5','name':'第一次産業',       'range':[165,223]},
      {'key':'t6','name':'第二次産業・公害・環境問題', 'range':[224,268]},
      {'key':'t7','name':'貿易・交通・通信・世界地理', 'range':[269,309]},
  ]},
  {'key':'kodai',  'label':'古代', 'name':'古代すべて', 'range':[310,369], 'subs':[
      {'key':'k1','name':'旧石器〜古墳',  'range':[310,319]},
      {'key':'k2','name':'飛鳥・奈良',    'range':[320,346]},
      {'key':'k3','name':'平安',          'range':[347,369]},
  ]},
  {'key':'chusei', 'label':'中世', 'name':'中世すべて', 'range':[370,419], 'subs':[
      {'key':'c1','name':'鎌倉',          'range':[370,388]},
      {'key':'c2','name':'室町・戦国',    'range':[389,419]},
  ]},
  {'key':'kinsei', 'label':'近世', 'name':'近世すべて', 'range':[420,486], 'subs':[
      {'key':'s1','name':'安土桃山',      'range':[420,433]},
      {'key':'s2','name':'江戸前期',      'range':[434,457]},
      {'key':'s3','name':'江戸後期・幕末','range':[458,486]},
  ]},
  {'key':'kindai', 'label':'近代', 'name':'近代すべて', 'range':[487,546], 'subs':[
      {'key':'m1','name':'明治前期',      'range':[487,512]},
      {'key':'m2','name':'明治後期',      'range':[513,526]},
      {'key':'m3','name':'大正',          'range':[527,536]},
      {'key':'m4','name':'昭和・戦前',    'range':[537,546]},
  ]},
  {'key':'gendai', 'label':'現代', 'name':'現代すべて', 'range':[547,566], 'subs':[
      {'key':'g1','name':'戦後改革・占領','range':[547,556]},
      {'key':'g2','name':'高度成長〜現代','range':[557,566]},
  ]},
  {'key':'shiryo', 'label':'史料', 'name':'重要史料すべて', 'range':[567,580], 'subs':[
      {'key':'r1','name':'古代〜中世',    'range':[567,572]},
      {'key':'r2','name':'近世',          'range':[573,575]},
      {'key':'r3','name':'近代〜現代',    'range':[576,580]},
  ]},
  {'key':'koumin', 'label':'公民', 'name':'公民すべて', 'range':[581,660], 'subs':[
      {'key':'p1','name':'日本国憲法',        'range':[581,600]},
      {'key':'p2','name':'三権分立',          'range':[601,625]},
      {'key':'p3','name':'公民その他・現代日本','range':[626,645]},
      {'key':'p4','name':'国際連合・国際社会', 'range':[646,660]},
  ]},
  {'key':'hatten', 'label':'発展知識', 'name':'発展知識すべて', 'range':[661,720], 'subs':[
      {'key':'h1','name':'地理のプラス知識',            'range':[661,680]},
      {'key':'h2','name':'歴史のプラス知識',            'range':[681,700]},
      {'key':'h3','name':'公民・国際社会のプラス知識',  'range':[701,710]},
      {'key':'h4','name':'日本の伝統文化のプラス知識',  'range':[711,720]},
  ]},
]

# ── 図（切り出し画像と表示最大高さmm） ────────────────────────────────
FIGS = {
  # 地理（第1節 国土・自然・人口）
  'q1_compass8':32,'q2_compass16':32,'q4_symbols':14,'q5_symbols':14,'q6_symbols':14,
  'q9_symbols':16,'q10_symbols':16,'q11_symbols':16,
  'q12_symbols':16,'q13_symbols':12,'q14_symbols':14,'q15_symbols':16,
  'q18_symbols':14,'q22_topo':30,'q23_topo':34,'q24_globe':40,
  'q26_currentmap':64,'q40_climate':70,'q41_climate':70,'q44_yashikimori':32,
  'q47_disastermap':44,'q52_photos':56,'q53_photo':32,
  # 地理（第2節 都道府県・都市）
  'q65_shapes':56,'q69_shapes':52,'q73_shapes':60,'q77_shapes':56,'q81_shapes':60,
  'q86_citymap':56,'q90_citymap':56,
  # 地理（第3節 重要地名）
  'q95_mountains':66,'q106_rivers1':64,'q111_rivers2':66,'q114_rivers3':64,
  'q118_plains1':64,'q122_plains2':66,'q126_plains3':64,
  # 地理（第4節 重要地名：半島・湾・ほか）
  'q130_hantou1':60,'q133_hantou2':62,'q136_hantou3':60,'q139_bay1':60,'q143_bay2':60,
  'q145_bay3':58,'q148_islands':52,'q153_islands2':58,'q157_lakes':56,'q162_park':50,
  # 地理（第5節 第一次産業）
  'q174_map1':58,'q177_map2':70,'q186_map3':62,'q189_map4':60,'q191_map5':54,
  'q208_forest':60,'q213_gyoho':36,'q217_gyoko':56,'q219_fish':30,'q222_map6':56,
  # 地理（第6節 第二次産業・公害・環境問題）
  'q224_industry':58,'q238_distmap':70,'q239_map7':50,'q242_dentou':64,'q254_kougai':40,
  # 地理（第7節 貿易・交通・通信・世界地理）
  'q275_ports':34,'q279_shinkansen':44,'q284_highway':48,'q285_ships':22,'q286_container':36,
  'q291_worldmap':46,'q295_asia':40,'q297_asiamap':42,'q299_asiamap2':36,'q302_europemap':40,'q305_americamap':58,
  # 古代
  'q310':20,'q311':22,'q313':20,'q314':24,'q318':20,'q328':34,'q331':20,
  'q338':20,'q344':22,'q354':30,'q362':22,'q367':20,'q369':34,
  # 中世
  'q371':44,'q372':17,'q378':26,'q380':24,'q387':26,'q391':22,'q393':24,
  'q404':22,'q405':28,'q408':30,
  # 近世
  'q420':24,'q421':24,'q424':24,'q430':28,'q433':22,'q434':22,'q445':26,
  'q447':28,'q452':28,'q456':22,'q465':26,'q476':22,'q477':22,
  # 近代
  'q488':30,'q504':24,'q505':24,'q508':22,'q509':24,'q515':38,'q524':24,'q530':20,
  # 公民
  'q601_sanken':30,'q616_gyosei':52,'q643_heritage':52,
  # 発展知識
  'q661_symbols':18,'q662_map':58,'q663_world_japan':70,'q667_japan':58,
  'q672_aigamo':30,'q677_tokyo23':44,'q680_world':30,
  'q704_budget':40,'q705_gyosei':56,'q706_dhondt':46,'q708_table':28,'q709_table':40,
}


# ── 答えが2〜3つに分かれる問題（「都道府県名を答えなさい。また…記号で答えなさい」など）──
# 解答データは「神奈川県・ケ」のように「・」でつないである。解答欄が1本だと
# 読み落として記号だけ書いてしまうので、q['parts'] に欄の名前を入れ、
# JS側で「都道府県名＿＿ 記号＿＿」のように欄を分ける。本文の問いの部分には波線を引く。
KANA1 = re.compile(r'^[ア-ン]$')
ABBR  = re.compile(r'^[A-Z]{2,}$')
NAME_WORDS = [            # 本文の言い方 → 欄の名前（長いものから順に調べる）
    ('都道府県名', '都道府県名'), ('工業都市', '都市名'), ('都市名', '都市名'),
    ('用水の名前', '用水名'), ('区の名前', '区名'), ('国の名前', '国名'), ('地名', '地名'),
]
WAVY = re.compile(r'(都道府県名|工業都市|都市名|用水の名前|区の名前|国の名前|首都の名前|地名|'
                  r'正式名称|アルファベットの略称|記号で答えなさい|記号で答え)')


def guess_parts(q):
    a = q.get('a') or []
    if not a or any('（順不同）' in x for x in a):
        return None
    sp = [x.split('・') for x in a]
    n = len(sp[0])
    if n < 2 or any(len(p) != n for p in sp):
        return None
    t = re.sub(r'<[^>]+>', '', q['t'])
    last = [p[-1] for p in sp]
    if n == 3 and '首都' in t and all(KANA1.match(x) for x in last):
        return ['国名', '首都名', '記号']
    if n == 2 and all(KANA1.match(x) for x in last):
        name = next((v for k, v in NAME_WORDS if k in t), None)
        if name is None and 61 <= q['n'] <= 94:   # 都市の問題の続き（説明だけで指示文がない）
            name = '都市名'
        return [name or '名前', '記号']
    if n == 2 and all(ABBR.match(x) for x in last):
        return ['正式名称', '略称']
    return None


def set_parts():
    for q in Q:
        p = guess_parts(q)
        if not p:
            continue
        q['parts'] = p
        # 指示文の問いの部分に波線（タグの中は書きかえない）
        q['t'] = re.sub(r'(<[^>]+>)|' + WAVY.pattern,
                        lambda m: m.group(1) or f'<span class="wv">{m.group(2)}</span>', q['t'])


def b64(name):
    with open(os.path.join(FIG, f'{name}.jpg'), 'rb') as f:
        return 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode()


def check():
    """データの整合性を確認する。"""
    nums = [q['n'] for q in Q]
    # 史料は1つの番号に複数の史料があるため n+sub で一意になる
    keys = [(q['n'], q.get('sub', '')) for q in Q]
    dup = [k for k in keys if keys.count(k) > 1]
    assert not dup, f'問題番号が重複している: {sorted(set(dup))}'

    # 範囲がすべての問題を覆っているか
    covered = set()
    for era in RANGES:
        lo, hi = era['range']
        covered |= {n for n in nums if lo <= n <= hi}
        sub = set()
        for s in era['subs']:
            a, b = s['range']
            sub |= {n for n in nums if a <= n <= b}
        era_nums = {n for n in nums if lo <= n <= hi}
        assert sub == era_nums, f"{era['label']}: 小範囲の合計が時代全体と一致しない {era_nums - sub}"
    assert covered == set(nums), f'範囲から漏れた問題: {set(nums) - covered}'

    # 図の参照先が実在するか
    used = set()
    for q in Q:
        for k in ('fig', 'figalt'):
            if q.get(k):
                used.add(q[k])
    missing = {f for f in used if not os.path.exists(os.path.join(FIG, f'{f}.jpg'))}
    assert not missing, f'画像ファイルがない: {missing}'
    unused = set(FIGS) - used
    assert not unused, f'FIGSに登録済みだが未使用: {unused}'
    assert not (used - set(FIGS)), f'FIGSに高さ未登録: {used - set(FIGS)}'

    # 参照関係の妥当性
    for q in Q:
        if q.get('dep'):
            assert q['dep'] in nums, f"{q['n']}: 参照先 {q['dep']} が存在しない"
            assert q.get('talt') or q.get('figalt'), f"{q['n']}: 代替文(talt)も代替図(figalt)もない"

    # 解答数とラベル数の一致
    for q in Q:
        if q.get('lab'):
            assert len(q['lab']) == len(q['a']), f"{q['n']}: ラベル数と解答数が違う"

    print(f'検証OK: {len(Q)}問 / 図{len(used)}点 / 番号 {min(nums)}-{max(nums)}')


def build():
    set_parts()
    check()
    figdata = {k: {'src': b64(k), 'mh': v} for k, v in FIGS.items()}

    tpl = open(os.path.join(HERE, 'shakai_template.html'), encoding='utf-8').read()
    assert '/*__QDATA__*/' in tpl, 'テンプレートにプレースホルダが見つからない'

    data = ('const Q='   + json.dumps(Q, ensure_ascii=False) + ';\n'
            'const FIGS=' + json.dumps(figdata, ensure_ascii=False) + ';\n'
            'const RANGES=' + json.dumps(RANGES, ensure_ascii=False) + ';')
    out = tpl.replace('/*__QDATA__*/', data)
    hist = open(os.path.join(HERE, 'test_history.js'), encoding='utf-8').read()
    assert '/*__HIST__*/' in out, 'テンプレートに記録部品のプレースホルダが見つからない'
    out = out.replace('/*__HIST__*/', hist)

    dest = os.path.join(ROOT, 'public', 'shakai', 'index.html')
    open(dest, 'w', encoding='utf-8').write(out)
    print(f'生成: {dest}  ({len(out)//1024} KB)')


if __name__ == '__main__':
    build()
