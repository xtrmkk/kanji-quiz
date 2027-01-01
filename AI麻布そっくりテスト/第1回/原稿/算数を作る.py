#!/usr/bin/env python3
"""算数の問題用紙（A3たて3枚＋表紙）を作る。"""
import math,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def fr(a,b,w=''): return f'{w}<span class="fr"><i>{a}</i><i>{b}</i></span>'
def box(h,inner=''): return f'<div class="box" style="height:{h}mm">{inner}</div>'
def ans(*p): return '<div class="ans"><b>答</b>'+''.join(p)+'</div>'
def a(w=30): return f'<span class="a" style="width:{w}mm"></span>'
def u(t): return f'<span class="u">{t}</span>'
def big(n): return f'<span class="big">{n}</span>'
def T(x,y,s,sz=4.2,an='middle'): return f'<text x="{x:.2f}" y="{y:.2f}" font-size="{sz}" text-anchor="{an}">{s}</text>'
def poly(P,**k):
    st=k.get('st','fill:none;stroke:#111;stroke-width:.3'); return '<polygon points="'+' '.join(f'{x:.2f},{y:.2f}' for x,y in P)+f'" style="{st}"/>'
# 大問2の図
def fig2(s,hexa=False):
    A,B,C=(6,8),(0,0),(21,0)
    def sq(P,Q):
        dx,dy=Q[0]-P[0],Q[1]-P[1]; return (P[0]+dy,P[1]-dx),(Q[0]+dy,Q[1]-dx)
    F,G=sq(B,C); H,I=sq(C,A); D,E=sq(A,B)   # D:A側 E:B側
    pts=dict(A=A,B=B,C=C,D=D,E=E,F=F,G=G,H=H,I=I)
    xs=[p[0] for p in pts.values()]; ys=[p[1] for p in pts.values()]; m=5.2/s
    x0,y1=min(xs)-m,max(ys)+m; W,Hh=(max(xs)-min(xs)+2*m)*s,(max(ys)-min(ys)+2*m)*s
    f=lambda p:((p[0]-x0)*s,(y1-p[1])*s)
    q={k:f(v) for k,v in pts.items()}
    o=poly([q['D'],q['I'],q['A']],st='fill:#ccc;stroke:#111;stroke-width:.3') if not hexa else ''
    for P in (['A','B','C'],['A','D','E','B'],['B','F','G','C'],['C','H','I','A']): o+=poly([q[k] for k in P])
    if hexa:
        o+=''.join(f'<path d="M{q[a][0]:.2f} {q[a][1]:.2f}L{q[b][0]:.2f} {q[b][1]:.2f}" stroke="#111" stroke-width=".9"/>' for a,b in ('DI','EF','GH'))
    off=dict(A=(.4,6.2),B=(-2.6,3.8),C=(2.8,3.6),D=(-1,-1.4),E=(-2.8,1.5),F=(-2.6,3),G=(2.6,3),H=(3,1.6),I=(1,-1.4))
    for k,(dx,dy) in off.items(): o+=T(q[k][0]+dx,q[k][1]+dy,k,3.8)
    return f'<svg width="{W:.1f}mm" height="{Hh:.1f}mm" viewBox="0 0 {W:.1f} {Hh:.1f}">{o}</svg>'
# 大問5の図
def shelf(n,balls,c=7,cap=''):
    o=''
    for i in range(n):
        for r in range(2): o+=f'<rect x="{i*c+.3}" y="{r*c+.3}" width="{c}" height="{c}" fill="none" stroke="#111" stroke-width=".3"/>'
    for i,r in balls: o+=f'<circle cx="{i*c+c/2+.3}" cy="{r*c+c/2+.3}" r="{c*.33}" fill="#777" stroke="#111" stroke-width=".25"/>'
    return f'<div class="cap"><svg width="{n*c+.6}mm" height="{2*c+.6}mm" viewBox="0 0 {n*c+.6} {2*c+.6}">{o}</svg><br>{cap}</div>'
def ring(n,R=17,m=10.5,r=4):
    c=R+1; o=''.join(f'<circle cx="{c}" cy="{c}" r="{k}" fill="none" stroke="#111" stroke-width=".3"/>' for k in(R,m,r))
    for i in range(n):
        t=2*math.pi*i/n-math.pi/2; o+=f'<path d="M{c+r*math.cos(t):.2f} {c+r*math.sin(t):.2f}L{c+R*math.cos(t):.2f} {c+R*math.sin(t):.2f}" stroke="#111" stroke-width=".3"/>'
        t+=math.pi/n; q=(R+m)/2; o+=T(c+q*math.cos(t),c+q*math.sin(t)+1.1,str(i+1),3.6)
    return f'<svg width="{2*c}mm" height="{2*c}mm" viewBox="0 0 {2*c} {2*c}">{o}</svg>'
line3='<svg width="126mm" height="14mm" viewBox="0 0 126 14"><path d="M8 7H118" stroke="#111" stroke-width=".4"/><circle cx="8" cy="7" r="1"/><circle cx="118" cy="7" r="1"/>'+T(8,4,'A町')+T(118,4,'B町')+'<path d="M14 11h14m-2.4 -1.4l2.4 1.4l-2.4 1.4M112 11h-14m2.4 -1.4l-2.4 1.4l2.4 1.4" fill="none" stroke="#111" stroke-width=".35"/>'+T(37,12.4,'太郎君',3.8)+T(90,12.4,'バス',3.8)+'</svg>'
p1L=f'''<div class="q">{big(1)}次の式の<span class="sq"></span>に当てはまる数を分数で答えなさい．</div>
<div class="siki">{{( <span class="sq"></span> + {fr(3,4,1)} ) × 2.4 − 3.6}} ÷ {fr(1,3,1)} = 2.55</div>
{box(46)}{ans(a())}
<div class="q" style="margin-top:7mm"><div class="fl">{fig2(1.28)}<div class="fc">図1</div></div>{big(2)}AB = 10 cm，BC = 21 cm，CA = 17 cm の三角形ABCがあります．図1のように，三角形ABCの外側に，3つの辺をそれぞれ1辺とする正方形ADEB，BFGC，CHIAをかきました．BCを底辺とするときの三角形ABCの高さは 8 cm です．以下の問いに答えなさい．</div>
<div class="s">(1)　図1の三角形ADIの面積は何 cm<sup>2</sup> ですか．</div>
{box(36)}{ans(a(),u('cm<sup>2</sup>'))}<div class="s" style="margin-top:0"><div class="fl">{fig2(1.12,True)}<div class="fc">図2</div></div>(2)　図2の太線の長さDI，EF，GHを3辺とする三角形を作ります．この三角形の面積は何 cm<sup>2</sup> ですか．</div><div style="clear:both"></div>
{box(38)}{ans(a(),u('cm<sup>2</sup>'))}'''
p1R=f'''<div class="q">{big(3)}A町とB町を結ぶ一本道があります．太郎君はA町からB町へ一定の速さで歩きます．バスは，太郎君がA町を出発すると同時にB町を出発し，一定の速さでA町とB町の間を往復し続けます．ただし，バスはA町，B町に着くたびに3分間停車します．太郎君は，出発してから12分後にバスと初めて出会い，出発してから24分後にそのバスに追いこされました．</div>
{line3}
<div class="s">(1)　太郎君の速さとバスの速さの比を，最も簡単な整数の比で答えなさい．</div>
{box(35)}{ans('<span class="u">太郎君の速さ：バスの速さ ＝</span>',a(18),u('：'),a(18))}
<div class="s">(2)　太郎君がバスと2回目に出会うのは，出発してから何分何秒後ですか．ただし，バスに追いこされることは，出会うことにふくめません．</div>
{box(35)}{ans(a(22),u('分'),a(22),u('秒後'))}<div class="s">(3)　次の日も，太郎君がA町を，バスがB町を同時に出発しました．太郎君ははじめ前の日と同じ速さで歩きましたが，途中のP地点から速さを2倍に変えました．すると，太郎君は，A町で折り返してきたバスと同時にB町に着きました．バスの速さと，A町，B町での停車時間は前の日と同じです．A町とB町の間の道のりが 4200 m であるとき，A町からP地点までの道のりは何 m ですか．</div>
{box(44)}{ans(a(),u('m'))}'''
p2L=f'''<div class="q">{big(4)}容器Aには濃さ 14 % の食塩水が 300 g，容器Bには濃さ 4 % の食塩水が 200 g 入っています．ただし，食塩水の濃さとは，食塩水の重さに対する食塩の重さの割合のことです．<br>　A，Bから同じ重さの食塩水を同時に取り出し，Aから取り出したものをBに，Bから取り出したものをAに入れて，それぞれよくかき混ぜます．これを〔入れかえ〕と呼ぶことにします．以下の問いに答えなさい．</div>
<div class="s">(1)　A，Bから 60 g ずつ取り出して〔入れかえ〕を1回行うと，A，Bの食塩水の濃さはそれぞれ何 % になりますか．</div>
{box(38)}{ans(u('A'),a(22),u('%，　B'),a(22),u('%'))}
<div class="s">(2)　(1)とは別に，はじめの状態から〔入れかえ〕を1回だけ行ったところ，A，Bの食塩水の濃さの差が 1 % になりました．取り出した食塩水の重さは，それぞれ何 g ずつですか．考えられるものをすべて答えなさい．ただし，解答らんはすべて使うとは限りません．</div>
{box(50)}{ans(a(24),u('g，'),a(24),u('g，'),a(24),u('g'))}<div class="s">(3)　はじめの状態から，60 g ずつ取り出す〔入れかえ〕をくり返し行います．A，Bの食塩水の濃さの差が初めて 0.1 % より小さくなるのは，〔入れかえ〕を何回行ったときですか．</div>
{box(48)}{ans(a(),u('回'))}'''
p2R=f'''<div class="q">{big(5)}同じ大きさの箱を，上下2段に並べた棚があります．それぞれの箱に，赤い玉を1個入れるか，何も入れないかのどちらかにします．ただし，上下または左右にとなり合う2つの箱の両方に玉を入れることはできません．<br>　例えば，横に4列並んだ棚では，図1のように玉を入れることはできますが，図2のように入れることはできません．<div class="row">{shelf(4,[(0,0),(1,1),(3,0)],8,'図1')}{shelf(4,[(0,0),(1,1),(2,1)],8,'図2')}</div>　玉の入れ方が何通りあるかを考えます．玉を1個も入れない場合も1通りと数え，左右や上下を逆にすると同じになる入れ方も，異なる入れ方として数えます．以下の問いに答えなさい．</div>
<div class="s">(1)　横に3列並んだ棚では，玉の入れ方は何通りありますか．</div>
{box(32)}{ans(a(),u('通り'))}
<div class="s">(2)　横に4列並んだ棚では，玉の入れ方は何通りありますか．</div>
{box(34)}{ans(a(),u('通り'))}<div class="s"><div class="fl">{ring(5)}<div class="fc">図3</div></div>(3)　横に5列並んだ棚の左はしと右はしをつないで，図3のような輪の形の棚を作りました．上の段は外側に，下の段は内側になり，1列目と5列目の箱もとなり合います（図3の数字は列の番号です）．この棚では，玉の入れ方は何通りありますか．ただし，回すと同じになる入れ方も，異なる入れ方として数えます．</div><div style="clear:both"></div>
{box(44)}{ans(a(),u('通り'))}'''
p3L=f'''<div class="q">{big(6)}整数を1つ表示する機械があり，はじめは1が表示されています．機械には次の2つのボタンがあります．<div class="btn">〔ボタンX〕　表示されている整数を2倍にする．<br>〔ボタンY〕　表示されている整数に1を足す．</div>　例えば，1 → 2 → 4 → 5 のように，ボタンを3回押して5を表示させることができます．5を表示させるには，少なくとも3回ボタンを押す必要があります．<br>　ある整数を表示させるために必要な，最も少ないボタンを押す回数を，その整数の〔手数〕と呼びます．例えば，5の〔手数〕は3です．また，1の〔手数〕は0とします．以下の問いに答えなさい．</div>
<div class="s">(1)　25の〔手数〕は6です．ボタンを6回押して25を表示させるとき，表示される整数を順に矢印でつないで書きなさい．</div>
{ans('<span class="a l" style="width:104mm">1 →</span>')}
<div class="s">(2)　〔手数〕が5である整数をすべて答えなさい．ただし，解答らんはすべて使うとは限りません．</div>
{box(100)}<div class="ans"><b>答</b><span class="grid">{a(19)*5}<br>{a(19)*5}</span></div>'''
p3R=f'''<div class="s" style="margin-top:0">(3)　〔手数〕が10である整数は全部で何個ありますか．</div>
{box(124)}{ans(a(),u('個'))}
<div class="s">(4)　〔手数〕が8である整数をすべてたすと，いくつになりますか．</div>
{box(124)}{ans(a())}'''
def sheet(n,L,R): return f'''<section class="sh"><header><div class="ti">PP麻布そっくりテスト 第1回<br><span class="su">算　数</span><br>（その{n}）</div><table><tr><th>受験番号</th><td></td></tr><tr><th>氏　　名</th><td></td></tr></table></header><div class="c L">{L}</div><div class="c R">{R}</div><div class="ft"><span>整理番号</span><i></i><span style="margin-left:22mm">小計</span><i></i></div></section>'''
cover='''<section class="sh"><div class="cv"><div class="t1">算　　数</div><div class="t2">（PP麻布そっくりテスト　第1回）</div><div class="t3">60分・60点満点</div><div class="cb"><p>《 注 意 》</p><ol><li>開始の合図があるまでは，問題用紙を開けてはいけません．</li><li>問題（解答）用紙は3枚あります．はじめに3枚そろっているかを確かめ，すべての用紙に「受験番号」「氏名」を書きなさい．</li><li>答えは，決められた答のらんに，はっきりと書きなさい．</li><li>答えを求めるのに必要な図・式・計算・考えなどは，枠の中に書きなさい．</li><li>用紙の余白は計算などに使ってかまいません．</li><li>円周率の値を用いるときは，3.14として計算しなさい．</li><li>席をはなれたいときや，気分が悪くなったときは，だまって手をあげなさい．</li><li>終了の合図があったら，ただちに筆記用具を置き，用紙を番号の順に重ねて，裏返しなさい．</li></ol><p class="time">始めた時刻　　　時　　　分　　　終えた時刻　　　時　　　分</p></div></div></section>'''
css='''@page{size:297mm 420mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Mincho ProN",serif;color:#111;font-size:12.2pt;line-height:1.72}
.sh{position:relative;width:297mm;height:419.5mm;break-after:page;overflow:hidden}header{position:absolute;left:14mm;top:11mm;display:flex;gap:16mm;align-items:center}.ti{text-align:center;font-size:12pt;line-height:1.5}.su{font-size:22pt}table{border-collapse:collapse}th,td{border:.35mm solid #111;height:12mm;font-size:14pt;font-weight:400}th{width:32mm}td{width:80mm}
.c{position:absolute;top:56mm;width:127mm;height:322mm}.L{left:14mm}.R{left:156mm}.box{border:.3mm solid #111;margin-top:1.5mm;clear:both}.ans{display:flex;justify-content:flex-end;align-items:center;margin:1.5mm 0 2.5mm;font-size:14pt}.ans b{margin-right:5mm;font-family:"Hiragino Sans";font-weight:600}.a{display:inline-block;height:14mm;border:.3mm solid #111;vertical-align:middle;margin:.6mm}.a.l{padding:3mm 4mm}.u{margin:0 1.5mm;font-size:13pt}.big{display:inline-block;border:.35mm solid #111;width:7mm;height:7mm;line-height:6.4mm;text-align:center;font-weight:700;font-size:15pt;margin-right:3mm}.sq{display:inline-block;width:7mm;height:5.4mm;border:.3mm solid #111;vertical-align:-.8mm;margin:0 1mm}.siki{text-align:center;font-size:15pt;margin:3mm 0}.fr{display:inline-flex;flex-direction:column;vertical-align:middle;line-height:1.15;margin:0 .6mm;text-align:center;font-size:12.5pt}.fr i{font-style:normal;padding:0 1mm}.fr i+i{border-top:.3mm solid #111}.fl{float:right;margin:0 0 1mm 3mm;text-align:center}.fc,.cap{text-align:center;font-size:10.5pt;line-height:1.3}.row{display:flex;justify-content:center;gap:18mm;margin:2mm 0}.s{margin-top:1.5mm}.btn{margin:1mm 0 1mm 8mm}.tz{font-size:11pt}.grid{text-align:left;line-height:1}svg{font-family:"Hiragino Mincho ProN"}
.ft{position:absolute;right:14mm;bottom:11mm;display:flex;align-items:center;font-size:13pt;gap:3mm}.ft i{width:29mm;height:20mm;border:.35mm solid #111}
.cv{padding:55mm 36mm 0;text-align:center}.t1{font-size:38pt}.t2{font-size:18pt;margin-top:6mm}.t3{font-size:16pt;margin-top:3mm}.cb{border:.35mm solid #111;margin-top:18mm;padding:10mm 14mm;text-align:left;font-size:15pt;line-height:2}.time{text-align:center;margin-top:8mm}.nt{margin-top:8mm;font-size:10.5pt}'''
open('算数_問題.html','w').write(f'<!doctype html><html lang="ja"><meta charset="utf-8"><title>算数</title><style>{css}</style><body>{cover}{sheet(1,p1L,p1R)}{sheet(2,p2L,p2R)}{sheet(3,p3L,p3R)}</body></html>')
