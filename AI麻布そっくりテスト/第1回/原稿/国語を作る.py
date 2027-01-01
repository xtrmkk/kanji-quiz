#!/usr/bin/env python3
"""国語の問題（A4たて・縦書き）、解答用紙（A3よこ）、解答と採点基準を作る。"""
import re,html
raw=open('国語本文.txt').read().rstrip('\n')
N=48; PER=25; PITCH=7.0; F=4.6
MARU='①②③④⑤⑥⑦⑧⑨⑩⑪⑫'
KANJI={}  # 漢字
def tokens(p):
    out=[];mode='';lab='';kan='';i=0
    while i<len(p):
        m=re.match(r'\[\[(~?)(\w+):',p[i:])
        if m: mode='w' if m[1] else 's'; lab=m[2] if m[1] else MARU[int(m[2])-1]; i+=m.end(); continue
        if p.startswith(']]',i): mode='';i+=2;continue
        m=re.match(r'\{\{(\w):',p[i:])
        if m: kan='d'; lab=m[1]; i+=m.end(); continue
        if p.startswith('}}',i): kan='';i+=2;continue
        m=re.match(r'([一-龠々]+)《(.*?)》',p[i:])
        if m:
            out.append((m[1],m[2],mode or kan,lab));lab='';i+=m.end();continue
        # ルビの付く漢字のまとまりの手前の漢字は1字ずつ
        out.append((p[i],'',mode or kan,lab));lab='';i+=1
    return out
# 《》は直前の漢字ぜんぶに付くので、まとまりがちがう所だけ直す
raw=raw.replace('柏木《かしわぎ》時計','柏木《かしわぎ》時計')
NG='、。」』？！ーっゃゅょァィゥェォッャュョ…々'
def breakp(t):
    lines=[];cur=[];n=0
    for k,u in enumerate(t):
        w=len(u[0])
        if n+w>N:
            if u[0] in '、。' and n==N: cur.append(u);lines.append(cur);cur=[];n=0;continue
            nxt=[]
            if u[0] in NG:
                while cur:
                    x=cur.pop();nxt.insert(0,x)
                    if x[0] not in NG and x[0]!='「': break
                if cur and cur[-1][0]=='「': nxt.insert(0,cur.pop())
            elif cur and cur[-1][0]=='「': nxt=[cur.pop()]
            lines.append(cur);cur=nxt;n=sum(len(x[0]) for x in cur)
        cur.append(u);n+=w
    if cur: lines.append(cur)
    return lines
lines=[]
for p in raw.split('\n'):
    lines+= [[]] if p.strip('　')=='' else breakp(tokens(p))
where={}
def rl(L,no):
    o='';i=0
    while i<len(L):
        m=L[i][2];j=i;seg='';lab=L[i][3]
        while j<len(L) and L[j][2]==m and (j==i or not L[j][3]):
            b,r=L[j][0],L[j][1]; seg+=f'<ruby>{b}<rt>{r}</rt></ruby>' if r else b; j+=1
        if lab: where[lab]=no
        la=f'<span class="lb">{lab}</span>' if lab else ''
        o+=f'<span class="{m or "n"}">{la}{seg}</span>' if m else seg
        i=j
    return o
body=[rl(L,i+1) for i,L in enumerate(lines)]
def g(k): return f'<span class="tc">{where[k]}</span>行目'
def kan(n):
    d='〇一二三四五六七八九'; return ''.join(d[int(c)] for c in str(n))
CHU=['文字盤…時計の、数字や目もりがかいてある面。','電波時計…正しい時刻を知らせる電波を受けて、自動で時刻を合わせる時計。','住みこみ…やとい主の家や店に住んで働くこと。','ぜんまい…うず巻きの形のばね。巻いたばねがもどる力で、時計の針を動かす。','紡績工場…綿や羊毛などのせんいから、糸を作る工場。','給金…働いた人にしはらわれるお金。給料。','竜頭…腕時計の横についている小さなつまみ。引いて回すと針が動く。']
sec=[];pno=0
def page(inner,num=True):
    global pno
    if num: pno+=1
    sec.append(f'<section class="pg">{inner}'+(f'<div class="pn">— {pno} —</div>' if num else '')+'</section>')
page('''<div class="cv"><div class="t1">国　　語</div><div class="t2">（PP麻布そっくりテスト　第1回）</div><div class="t3">60分・60点満点</div><div class="cb"><p>《 注 意 》</p><ol><li>開始の合図があるまでは，問題用紙を開けてはいけません。</li><li>問題は1ページから@@ページまであります。ほかに解答用紙が1枚あります。</li><li>はじめに，解答用紙に「受験番号」「氏名」を書きなさい。</li><li>答えはすべて解答用紙の決められた所に書きなさい。</li><li>字数の指定がある問題では，句読点や記号も一字と数えます。</li><li>問題用紙の余白は，メモなどに使ってかまいません。</li><li>終了の合図があったら，ただちに筆記用具を置きなさい。</li></ol><p class="time">始めた時刻　　　時　　　分　　　終えた時刻　　　時　　　分</p></div></div>''',False)
def put(items):  # (右からの行位置, html, 行番号)
    o=''
    for i,h,no in items:
        x=18+i*PITCH
        o+=f'<div class="ln" style="right:{x:.1f}mm">{h}</div>'
        if no and no%5==0: o+=f'<div class="no" style="right:{x:.1f}mm">{no}</div>'
    return o
ara=['<b>　次の文章を読み、設問に答えなさい。</b>','']+['<b>'+rl(L,0)+'</b>' for L in breakp(tokens('　小学六年生の湊《みなと》は、一年生のころから、同じ組の陸《りく》と毎朝待ち合わせて学校に通っていた。二人の住む町で、湊の祖父は小さな時計店を営んでいる。時計店のある通りは、昔は買い物客でにぎわったが、今は閉めてしまった店が多い。祖父も、この秋で店を閉めることを決めていた。'))]+['']
q=[(i,h,0) for i,h in enumerate(ara)]; at=len(ara)
for n,h in enumerate(body,1):
    if at>=PER: page(put(q)); q=[];at=0
    q.append((at,h,n)); at+=1
page(put(q)+f'<div class="chu" style="right:{18+(at+1)*PITCH:.0f}mm">〔注〕<br>'+'<br>'.join(CHU)+f'</div>')
Q=[
('一',f'――線①「陸は笑わなかった」（{g("①")}）とありますが、いつもはあやまるときにも笑っていた陸が、このとき笑わなかったのはなぜですか。説明しなさい。'),
('二',f'――線②「けれど、その気持ちのすぐ下から、別の気持ちがわいてきた」（{g("②")}）とありますが、「別の気持ち」とはどのような気持ちですか。説明しなさい。'),
('三',f'――線③「あなたは時計は見るけれど、時計を見る人のことは見ないのね」（{g("③")}）とありますが、この言葉から、若いころの祖父はどのような人だったと考えられますか。次のア〜エの中からふさわしいものを一つ選んで記号で答えなさい。',
 ['正確に直すことにほこりを持っていたが、客が何度も店に来るのは自分の修理が足りないせいだと思い、くり返し直すうちに、客の前で自信をなくしていった人。','正しい時刻に合わせることが客のためになると信じていて、時計を進めて使う客には、そうするだけの事情があるのかもしれないとは考えてみようとしなかった人。','工場で働く人びとの給金のことまで考えて時計を直していたが、時刻を守ろうとしない客のことは軽く見て、ほかの客よりも後回しにしていた人。','時計を五分進める客の気持ちに気づいていたが、正しい時刻に合わせるのが時計屋の仕事だという親方の教えを守るために、気づかないふりをしていた人。']),
('四','湊が待ち合わせの場所に行かなくなったあとも、陸が湊のことを気にかけていたことがわかる海の言葉があります。その言葉を、本文中から、句読点もふくめて十七字でぬき出しなさい。'),
('五',f'――線④「走ってはいないつもりだった。けれど、門を出たとき、湊の息は切れていた」（{g("④")}）とありますが、ここから湊のどのような気持ちが読みとれますか。説明しなさい。'),
('六',f'――線⑤「湊は、自分の言葉を、初めて聞く言葉のように聞いた」（{g("⑤")}）とありますが、これはどういうことですか。説明しなさい。'),
('七',f'――線⑥「いいんだ、これは子どもの時計じゃなくて、おまえの時計だから」（{g("⑥")}）とありますが、宮下さんの夫は、どのような考えから時計を七分進めたままにしたのですか。「子どもの時計」と「おまえの時計」のちがいがわかるように説明しなさい。'),
('八',f'――線⑦「どちらも、湊はちゃんと見ていた」（{g("⑦")}）とありますが、湊は、九月に見た陸のこのような様子を、そのときどのように受け取っていましたか。また、今はどのようなことに気づいたのですか。あわせて説明しなさい。'),
('九',f'――線⑧「やめておけ」（{g("⑧")}）とありますが、祖父がこのように言ったのはなぜですか。次のア〜エの中からふさわしいものを一つ選んで記号で答えなさい。',
 ['七分進んだ時計は、宮下さんのように落ち着いて待てる人には役に立つが、湊はまだ子どもなので、進んだ時計を見ると、かえってあせってしまうと考えたから。','祖母が時計を五分進めていたわけを長い間聞かずに待たせた自分を思い出し、湊には、陸に早くあやまって、これ以上待たせないでほしいと考えたから。','七分は、宮下さんの夫が家族と暮らす中で見つけた長さであり、湊が自分でどう待つかを考えずに形だけをまねても、陸との間は変わらないと考えたから。','七分進めると、陸が遅れても湊は腹を立てずにすむが、それでは陸がいつまでも遅れてくるようになり、二人のためにはならないと考えたから。']),
('十',f'――線⑨「どうして言わなかったの。湊はその言葉を、口の中でもう一度くり返した」（{g("⑨")}）とありますが、湊がこの言葉をくり返したのはなぜですか。説明しなさい。'),
('十一',f'次の⑴、⑵の問いに答えなさい。',None,
 [f'――線⑩「湊は、上着のそでを引っぱって、腕時計をすっぽりとかくした」（{g("⑩")}）とありますが、湊がこのようにしたのはなぜですか。説明しなさい。',
  f'〜〜線Ａ「一秒もまちがえずに数えていた」（{g("A")}）、〜〜線Ｂ「そのたびに、湊も陸も立ち止まった」（{g("B")}）とありますが、湊にとって「待つ」ことはどのように変わりましたか。何がきっかけで変わったのかもふくめて、本文全体をふまえて、百五十字以内で説明しなさい。']),
('十二',f'――線ａ「デンピョウ」（{g("a")}）、ｂ「マンゾク」（{g("b")}）、ｃ「アツ（い）」（{g("c")}）、ｄ「キヨウ」（{g("d")}）のカタカナを、漢字で書きなさい。'),
]
def qh(q):
    o=f'<div class="q"><span class="qn{" w2" if len(q[0])>1 else ""}">{q[0]}</span>{q[1]}'
    if len(q)>2 and q[2]: o+=''.join(f'<div class="ch"><span class="qn">{k}</span>{c}</div>' for k,c in zip('アイウエ',q[2]))
    if len(q)>3: o+=''.join(f'<div class="ch"><span class="qn">{k}</span>{c}</div>' for k,c in zip(('⑴','⑵'),q[3]))
    return o+'</div>'
page('<div class="qs"><div class="q0">〔設問〕解答はすべて、解答らんにおさまるように書きなさい。句読点や記号も一字と数えます。</div>'+''.join(map(qh,Q[:5]))+'</div>')
page('<div class="qs">'+''.join(map(qh,Q[5:9]))+'</div>')
page('<div class="qs">'+''.join(map(qh,Q[9:]))+'<div class="end">〈問題はここで終わりです〉</div></div>')
sec[0]=sec[0].replace('@@',str(pno))
css=f'''@page{{size:210mm 297mm;margin:0}}*{{box-sizing:border-box}}body{{margin:0;font-family:"Hiragino Mincho ProN",serif;color:#111}}
.pg{{position:relative;width:210mm;height:296.5mm;break-after:page;overflow:hidden}}.pn{{position:absolute;bottom:9mm;width:100%;text-align:center;font-size:11pt}}
.ln,.no,.chu,.qs{{position:absolute;writing-mode:vertical-rl}}.ln{{top:32mm;height:{N*F+8}mm;width:{F+1.2}mm;line-height:{F+1.2}mm;font-size:{F}mm;white-space:nowrap;font-feature-settings:"vert","fwid"}}
.no{{writing-mode:horizontal-tb;top:25.5mm;width:{F+1.2}mm;text-align:center;font-size:8.5pt}}rt{{font-size:1.95mm}}
.s,.w,.d{{position:relative}}.s{{text-decoration:underline .28mm;text-underline-position:right;text-underline-offset:.9mm}}.d{{text-decoration:underline double .2mm;text-underline-position:right;text-underline-offset:.8mm}}.w{{text-decoration:underline wavy .22mm;text-underline-position:right;text-underline-offset:.8mm}}
.lb{{position:absolute;right:-2.5mm;top:-1mm;font-size:3mm;line-height:1;text-decoration:none;text-orientation:upright}}
.tc{{text-combine-upright:all}}.chu{{top:32mm;font-size:10pt;line-height:6mm;height:225mm}}
.qs{{top:30mm;right:18mm;width:176mm;height:236mm;font-size:12.6pt;line-height:7.7mm}}.q{{padding-top:7.5mm;margin-left:4.6mm;position:relative}}.q0{{margin-left:6mm}}.qn{{position:absolute;top:0;width:7.7mm;text-align:center;line-height:1.15;display:block;text-orientation:upright;writing-mode:vertical-rl;padding-right:1.2mm}}.w2{{font-size:9.4pt;line-height:1}}.ch{{position:relative;margin-top:9mm;padding-top:7mm}}.end{{margin-top:150mm;margin-left:0}}
.cv{{padding:42mm 24mm 0;text-align:center}}.t1{{font-size:34pt}}.t2{{font-size:16pt;margin-top:5mm}}.t3{{font-size:14pt;margin-top:3mm}}.cb{{border:.35mm solid #111;margin-top:14mm;padding:7mm 9mm;text-align:left;font-size:12.5pt;line-height:2}}.time{{text-align:center;margin-top:6mm}}.nt{{margin-top:7mm;font-size:9.5pt}}'''
open('国語_問題.html','w').write(f'<!doctype html><html lang="ja"><meta charset="utf-8"><title>国語</title><style>{css}</style><body>{"".join(sec)}</body></html>')
# 解答用紙
def L(n,name,sub='',h=104):
    return f'<div class="f"><div class="nm">{name}{"<br>"+sub if sub else ""}</div><div class="bx" style="width:{n*10.5}mm;height:{h}mm">'+''.join(f'<i style="left:{k*10.5}mm"></i>' for k in range(1,n))+'</div></div>'
def K(name): return f'<div class="f"><div class="nm">{name}</div><div class="bx" style="width:14mm;height:14mm"></div></div>'
def G(name,sub,rows,cols,c,mark=0):
    cells=''.join(f'<b style="right:{x*c}mm;top:{y*c}mm;width:{c}mm;height:{c}mm"></b>' for x in range(cols) for y in range(rows))
    mk=f'<em style="right:{(mark//rows-1)*c+c+.4}mm;top:{rows*c+1}mm">{mark}字</em>' if mark else ''
    return f'<div class="f"><div class="nm">{name}{"<br>"+sub if sub else ""}</div><div class="gx" style="width:{cols*c}mm;height:{rows*c}mm">{cells}{mk}</div></div>'
KJ='<div class="f"><div class="nm">十二</div><div class="kj">'+''.join(f'<div><span>{a}</span><u></u><s>{o}</s></div>' for a,o in (('ａ',''),('ｂ',''),('ｃ','い'),('ｄ','')))+'</div></div>'
up=L(2,'一')+L(2,'二')+K('三')+G('四','',17,1,6.5)+L(2,'五')+L(2,'六')+L(3,'七')
lo=L(3,'八')+K('九')+L(2,'十')+L(3,'十一','⑴')+G('　','⑵',15,10,7.2)+KJ
acss='''@page{size:420mm 297mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Mincho ProN",serif}.sh{position:relative;width:420mm;height:296.5mm;overflow:hidden}
.row{position:absolute;right:62mm;left:14mm;display:flex;flex-direction:row-reverse;justify-content:space-between}.f{position:relative}.nm{height:15mm;display:flex;flex-direction:column;justify-content:flex-end;text-align:center;font-size:13pt;line-height:1.25;padding-bottom:1.5mm}.bx{position:relative;border:.4mm solid #111;margin:0 auto}.bx i{position:absolute;top:0;bottom:0;border-left:.25mm dotted #555}.gx{position:relative;border:.4mm solid #111;margin:0 auto}.gx b{position:absolute;border:.15mm solid #777}.gx em{position:absolute;font-style:normal;font-size:8pt;white-space:nowrap}
.kj>div{display:flex;align-items:center;margin-bottom:3mm}.kj span{width:6mm}.kj u{width:26mm;height:15mm;border:.4mm solid #111;text-decoration:none}.kj s{text-decoration:none;width:6mm;font-size:13pt}
.ti{position:absolute;right:14mm;top:16mm;width:36mm;height:265mm;border:.4mm solid #111;writing-mode:vertical-rl;padding:6mm 2mm;font-size:15pt;line-height:15mm}.ti b{font-size:20pt;font-weight:400}.sc{position:absolute;left:3mm;bottom:3mm;writing-mode:horizontal-tb;font-size:12pt;line-height:8mm;text-align:center}.sc i{display:block}.sc i{width:28mm;height:17mm;border:.4mm solid #111}'''
open('国語_解答用紙.html','w').write(f'<!doctype html><html lang="ja"><meta charset="utf-8"><title>国語 解答用紙</title><style>{acss}</style><body><div class="sh"><div class="ti"><b>国語</b>　解答用紙　　　受験番号　　　　　　　　氏名<br><span style="text-combine-upright:all">PP</span>麻布そっくりテスト　第1回<div class="sc">合計<i></i></div></div><div class="row" style="top:14mm">{up}</div><div class="row" style="top:147mm">{lo}</div></div></body></html>')
print('行数',len(lines),'ページ',pno,where)
