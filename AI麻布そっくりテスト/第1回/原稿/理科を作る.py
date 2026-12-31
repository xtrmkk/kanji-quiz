#!/usr/bin/env python3
"""理科の問題（A4）と解答用紙（A3たて1枚）を作る。数の検算は 理科検算.py 。"""
import re,math
exec(open('社会を作る.py').read().split("# ---- 図 ----")[0].split("text=[")[0])  # rb・u・K だけ使う
def svg(w,h,b): return f'<svg width="{w}mm" height="{h}mm" viewBox="0 0 {w} {h}">{b}</svg>'
def T(x,y,s,z=3.1,a='middle'): return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{z}" text-anchor="{a}">{s}</text>'
def fig(n,t,b): return f'<div class="shi"><div class="fg">{b}</div><div class="cap">{n}　{t}</div></div>'
def tab(n,t,rows,cls=''): return f'<div class="shi"><div class="cap">{n}　{t}</div><table class="t">'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in rows)+'</table></div>'
def P(*a): return ''.join(f'<p>{x}</p>' for x in a)
def q(n,*b): return f'<div class="q"><div class="qn">問{n}</div><div class="qb">'+''.join(x if x.startswith('<div') else f'<div>{x}</div>' for x in b)+'</div></div>'
def ch(*a,row=False): return f'<div class="chs{" row" if row else ""}">'+''.join(f'<div class="ch"><b>{k}</b>{t}</div>' for k,t in zip('アイウエオ',a))+'</div>'
def axes(x0,y0,x1,y1,xt,yt,xl,yl,xg=True):
    o=''
    for px,l in xt: o+=(f'<path d="M{px:.2f} {y0} V{y1}" stroke="#999" stroke-width=".18"/>' if xg else f'<path d="M{px:.2f} {y0} v1.2" stroke="#111" stroke-width=".25"/>')+(T(px,y0+4.2,l,2.9) if l!='' else '')
    for py,l in yt: o+=f'<path d="M{x0} {py:.2f} H{x1}" stroke="#999" stroke-width=".18"/>'+(T(x0-1.5,py+1,l,2.9,'end') if l!='' else '')
    return o+f'<path d="M{x0} {y1} V{y0} H{x1}" fill="none" stroke="#111" stroke-width=".4"/>'+T(x0,y1-2.5,yl,2.9)+T(x1,y0+8.3,xl,2.9,'end')
# 図1 照明
def bar(y,a,b,l):
    X=lambda t:20+t*8.5
    return f'<rect x="{X(0)}" y="{y}" width="102" height="6" fill="#444"/><rect x="{X(a)}" y="{y}" width="{(b-a)*8.5}" height="6" fill="#fff" stroke="#111" stroke-width=".25"/>'+T(13,y+4.3,l,3.6)
f1=''.join(T(20+t*8.5,5,f'{(18+t)%24}時',2.9)+f'<path d="M{20+t*8.5} 6.2 V8" stroke="#111" stroke-width=".25"/>' for t in range(0,13,2))
f1+=bar(9,1,1.5,'①')+bar(18,5.5,6,'②')+bar(27,10,10.5,'③')+T(124,13.3,'19時～19時30分',2.7,'start')+T(124,22.3,'23時30分～0時',2.7,'start')+T(124,31.3,'4時～4時30分',2.7,'start'); f1=svg(148,35,f1).replace('width="148mm" height="35mm"','width="124mm" height="29.3mm"')
# 図2 昼の長さ（太陽の中心が地平線にある時刻で計算。大気の影響は考えない）
def day(lat,n):
    d=math.radians(23.44)*math.sin(2*math.pi*(n-80)/365.24)
    return 24/math.pi*math.acos(-math.tan(math.radians(lat))*math.tan(math.asin(math.sin(math.radians(23.44))*math.sin(2*math.pi*(n-80)/365.24))))
CUM=[0,31,59,90,120,151,181,212,243,273,304,334,365]
X=lambda n:18+n/365*122; Y=lambda h:70-(h-8)*7.5
f2=axes(18,70,140,10,[(X(c),'') for c in CUM],[(Y(h),h) for h in range(8,17)],'','昼の長さ（時間）')+''.join(T((X(CUM[i])+X(CUM[i+1]))/2,74.2,f'{i+1}月',2.8) for i in range(12))
for lat,ds,l,yy in ((43.1,'','a',15.3),(26.2,'2 1.2','b',13.9)):
    f2+=f'<polyline fill="none" stroke="#111" stroke-width=".6" stroke-dasharray="{ds}" points="'+' '.join(f'{X(n):.2f},{Y(day(lat,n)):.2f}' for n in range(0,366,3))+'"/>'+T(X(172),Y(yy),l,4)
f2=svg(146,77,f2).replace('width="146mm" height="77mm"','width="112mm" height="59mm"')
# 図3 カイロ
X3=lambda t:18+t*2.4; Y3=lambda c:52-(c-20)*1.35
PP=[(0,20),(5,44),(10,50),(20,30),(30,20),(40,20)]; QQ=[(0,20),(5,27),(10,32),(20,38),(30,34),(40,20)]
f3=axes(18,52,114,8,[(X3(t),t) for t in range(0,41,10)],[(Y3(c),c) for c in range(20,51,10)],'時間（分）','温度（℃）')
for D,ds,l,p in ((PP,'','P',(11,51.5)),(QQ,'2 1.2','Q',(27,37.5))): f3+=f'<polyline fill="none" stroke="#111" stroke-width=".6" stroke-dasharray="{ds}" points="'+' '.join(f'{X3(a)},{Y3(b):.1f}' for a,b in D)+'"/>'+T(X3(p[0]),Y3(p[1]),l,4)
f3=svg(120,62,f3)
# 図 水面の実験
f4='<path d="M12 44 V58 H52 V44" fill="none" stroke="#111" stroke-width=".5"/><path d="M12 50 H22 M42 50 H52" stroke="#111" stroke-width=".3"/><path d="M22 54 V12 Q22 8 26 8 H38 Q42 8 42 12 V54" fill="none" stroke="#111" stroke-width=".5"/><path d="M22 50 H42" stroke="#111" stroke-width=".3"/><path d="M28 24 Q32 28 36 24" fill="none" stroke="#111" stroke-width=".5"/><path d="M32 26 V54" stroke="#111" stroke-width=".3"/><circle cx="32" cy="23.6" r="2" fill="#777"/><path d="M36 23 H58" stroke="#111" stroke-width=".25"/>'+T(59,24,'しめらせた鉄の粉',3,'start')+'<path d="M40 38 H58" stroke="#111" stroke-width=".25"/>'+T(59,39,'空気 450cm³',3,'start')+'<path d="M48 54 H58" stroke="#111" stroke-width=".25"/>'+T(59,55,'水',3,'start')
f4=svg(90,60,f4)
# 山
f5='<path d="M20 40 L62 10 L104 40 Z" fill="#eee" stroke="#111" stroke-width=".4"/><path d="M8 40 H116" stroke="#111" stroke-width=".4"/><path d="M24 31 L54 9.5 M50 9.8 L54 9.5 L52.8 13.2 M70 9.5 L100 31 M98.8 27.3 L100 31 L96 30.8" fill="none" stroke="#111" stroke-width=".4"/>'+T(62,6.5,'山頂 1200m',3.2)+T(16,45,'西の平地 0m',3.1)+T(106,45,'東の平地 0m',3.1); f5=svg(124,48,f5)
def gy(w=1): # 高さと温度の枠
    X=lambda h:20+h*.075; Y=lambda t:62-(t-14)*5
    return svg(118,72,axes(20,62,110,12,[(X(h),h) for h in range(0,1201,200)],[(Y(t),t) for t in range(14,25)],'高さ（m）','温度（℃）')+f'<circle cx="20" cy="{Y(24)}" r="1"/>')
def gx(): # 鉄とできた物質
    X=lambda g:20+g*16; Y=lambda m:62-m*9
    return svg(118,72,axes(20,62,110,8,[(X(k*.7),f'{k*.7:.1f}' if k%2==0 else '') for k in range(0,9)],[(Y(m),m) for m in range(0,7)],'鉄（g）','できた物質（g）'))
# 浮沈子
f6='<path d="M22 6 H36 V13 Q46 16 46 26 V62 Q46 66 42 66 H16 Q12 66 12 62 V26 Q12 16 22 13 Z" fill="#fff" stroke="#111" stroke-width=".5"/><path d="M14 20 H44" stroke="#111" stroke-width=".25"/><rect x="21" y="3" width="16" height="4" fill="#fff" stroke="#111" stroke-width=".4"/><path d="M27 48 H24 V32 H34 V48 H31" fill="none" stroke="#111" stroke-width=".6"/><path d="M24 43 H34" stroke="#111" stroke-width=".25"/><path d="M2 42 H10 M7.5 40 L10 42 L7.5 44 M56 42 H48 M50.5 40 L48 42 L50.5 44" fill="none" stroke="#111" stroke-width=".4"/>'+T(4,38,'押す',3)+T(55,38,'押す',3)+'<path d="M33 36 L60 28" stroke="#111" stroke-width=".25"/>'+T(61,29,'小さな容器（ふちんし）',3,'start')+T(29,71,'図6',3.3)
def cup(line=True,w=False):
    o='<path d="M44 54 H36 V14 H72 V54 H64" fill="none" stroke="#111" stroke-width=".8"/>'+''.join(f'<path d="M72 {14+k*10} h2.5" stroke="#111" stroke-width=".3"/>'+T(76,15+k*10,k,3,'start') for k in range(5))+''.join(f'<path d="M72 {14+k*2} h1.2" stroke="#111" stroke-width=".18"/>' for k in range(21))+T(82,13,'上からの体積（cm³）',2.9,'start')
    if line: o+='<path d="M36 44 H72" stroke="#111" stroke-width=".4"/>'+T(54,31,'空気',3.4)+T(54,50,'水',3.4)+T(54,60,'図7',3.3)
    return o
f67=svg(150,73,f6+'<g transform="translate(62 6)">'+cup().replace('x="82"','x="80"').replace('上からの体積（cm³）','体積（cm³）')+'</g>')
box=lambda *a:'<div class="bx">'+''.join(f'<div>{x}</div>' for x in a)+'</div>'
S=[]
S.append(('1',P('夏の夜、アサガオの鉢《はち》を街灯のそばに置いておくと、なかなか花がさかないことがあります。植物は、気温だけでなく、昼と夜の長さをもとに、花をさかせる季節を決めているからです。夏が過ぎて日が短くなると花をさかせる植物もあれば、春になって日が長くなると花をさかせる植物もあります。')
+q(1,'次のア～エのうち、日本で、おもに秋に花がさく植物をすべて選び、記号で答えなさい。',ch('アブラナ','コスモス','ヒガンバナ','チューリップ',row=True))
+P('植物は、昼の長さと夜の長さの、どちらをはかっているのでしょうか。日が短くなると花をさかせる植物Aを使って、次の実験をしました。温度や水などの条件はそろえ、明るい時間と暗い時間を表1のようにくり返して育て、花のもとになる芽（花芽《かが》）ができるかどうかを調べました。なお、この大問の植物Aの結果は、実際の植物をもとに、考えやすいように整理したものです。')
+tab('表1','1日を24時間とした実験',[['','あ','い','う','え','お'],['続けて明るくした時間','16時間','14時間','13時間','12時間','10時間'],['続けて暗くした時間','8時間','10時間','11時間','12時間','14時間'],['花芽','できない','できない','できた','できた','できた']])
+P('表1だけを見ると、「Aは、明るい時間が13時間以下になると花芽をつくる」と考えることもできます。そこで、1日が24時間ではない実験も行いました。')
+tab('表2','1日を24時間としない実験',[['','か','き'],['続けて明るくした時間','16時間','8時間'],['続けて暗くした時間','12時間','8時間'],['花芽','できた','できない']])
+q(2,'下線部の考えが正しくないことは、表2の「か」と「き」の、どちらの結果からもわかります。どちらか一つを選び、その結果から正しくないといえる理由を説明しなさい。'.replace('下線部の考え','「明るい時間が13時間以下になると花芽をつくる」という考え'))
+q(3,'表1と表2から、Aが花芽をつくるには、続けて暗くする時間が、ある長さ以上必要だとわかります。その長さは、何時間より長く、何時間以下だと考えられますか。')
+P('さらにくわしく調べると、Aが花芽をつくるには、暗い時間が<b>10時間30分以上</b>続くことが必要でした。暗い時間のとちゅうで一度でも明るくすると、暗い時間は、そこでとぎれて、はじめから数え直しになります。')
+q(4,'毎日18時から翌朝6時まで暗くし、図1の①～③のように、とちゅうで30分間だけ照明をつけました。花芽ができるものを①～③からすべて選び、番号で答えなさい。',fig('図1','照明をつけた時間（白い部分）',f1))
+P('Aは、暗い時間の長さを、体のどこで感じているのでしょうか。花芽ができないように一日のほとんどを明るくした部屋にAを置き、<b>葉を1枚だけ</b>、毎日14時間、光を通さない箱でおおいました。すると、箱でおおっていない別の枝の先に、花芽ができました。葉をすべて取り、枝の先の芽だけを毎日14時間箱でおおったときは、花芽はできませんでした。')
+q(5,'この実験からわかることとしてふさわしいものを、次のア～エから二つ選び、記号で答えなさい。',ch('暗い時間の長さを感じるのは、枝の先の芽である。','暗い時間の長さを感じるのは、葉である。','花芽をつくる合図は、感じた所からはなれた所まで伝わる。','すべての葉が長い暗い時間を感じないと、花芽はできない。'))
+P('昼の長さは、同じ日でも場所によってちがいます。図2は、北海道の札幌《さっぽろ》市と、沖縄《おきなわ》県の那覇《なは》市の、1年間の昼の長さの変化を計算して表したものです。日の出の前や日の入りの後の、うす明るい時間は考えないことにします。')
+fig('図2','札幌市と那覇市の昼の長さ',f2)
+q(6,'(1) 札幌市のグラフは、aとbのどちらですか。',
 '(2) 6月に、植物Aの若いなえを、札幌市と那覇市で、街灯などの光が当たらない屋外に植えました。気温などのちがいは考えないとすると、先に花芽ができるのはどちらの市ですか。また、そう考えた理由を、図2から読み取れる時間を使って説明しなさい。')
+q(7,'Aと同じように夜が長くなると花芽をつくるキクは、夜に照明をつけて育て、花がさく時期をおくらせることがあります。このとき、夜の間ずっと照明をつけておかなくても、真夜中に短い時間つけるだけで効果があります。それはなぜですか。')))
S.append(('2',P('寒い日に手放せない使いすてカイロ。その中身は、おもに鉄の粉です。袋《ふくろ》をあけると、鉄の粉が空気中の酸素と結びつき、別の物質に変わります。そのときに出る熱で温かくなるのです。くぎがさびるのと似た変化ですが、鉄を細かい粉にし、水や食塩、活性炭などをまぜることで、変化がずっと速く進むようにくふうされています。')
+q(1,'鉄の性質として正しいものを、次のア～エからすべて選び、記号で答えなさい。',ch('磁石につく。','電気を通す。','うすい塩酸《えんさん》に入れると、気体を出してとける。','うすい水酸化ナトリウム水溶液《ようえき》に入れると、気体を出してとける。'))
+P('鉄の粉を十分な量の酸素と結びつかせて、反応の前とあとの重さを調べると、表3のようになりました。鉄と酸素は、いつも同じ割合で結びつくものとします。')
+tab('表3','鉄と、結びついた酸素の重さ',[['反応した鉄','2.8g','5.6g','8.4g'],['結びついた酸素','1.2g','2.4g','3.6g']])
+q(2,'鉄4.2gがすべて反応すると、できる物質は何gですか。')
+q(3,'酸素を1.2gだけ入れた容器の中で、いろいろな重さの鉄を、それ以上反応しなくなるまで反応させました。鉄の重さを0gから5.6gまで変えたとき、<b>できた物質</b>の重さはどのように変わりますか。解答用紙にグラフをかきなさい。反応せずに残った鉄の重さは、ふくめません。')
+q(4,'空気の出入りしない、かたくて丈夫《じょうぶ》な容器に鉄の粉と空気を入れ、ふたをして、容器全体の重さをはかりました。このとき、中の空気が押す力は、外の空気と同じでした。鉄の反応が終わったあと、もう一度はかると、重さは変わりませんでした。次に、ふたを少しゆるめると「シュッ」と音がしました。再びふたをしめて全体の重さをはかると、はじめと比べてどうなりますか。次のア～ウから一つ選び、理由も答えなさい。温度は、はじめと同じにもどしてあります。',ch('重くなる','軽くなる','変わらない',row=True))
+P('空気の中の酸素が使われていくようすは、図3のような装置で見ることができます。筒《つつ》の中には空気が450cm³入っていて、鉄が酸素と結びつくと、その分だけ水面が上がります。鉄の重さを変えて、水面が上がらなくなるまで待つと、表4のようになりました。筒の中の温度や、気体を押す力のちがいは考えないものとします。')
+fig('図3','酸素が使われるようすを調べる装置',f4)
+tab('表4','鉄の重さと、上がった水の体積',[['鉄の重さ','0.07g','0.14g','0.21g','0.35g','0.42g'],['上がった水の体積','22.5cm³','45cm³','67.5cm³','90cm³','90cm³']])
+q(5,'(1) 筒の中の空気にふくまれていた酸素の体積は、空気全体の何％ですか。','(2) 筒の中の酸素を使い切るには、少なくとも何gの鉄が必要ですか。')
+P('カイロの温まり方は、空気の入りやすさで変わります。同じ重さの鉄の粉を、穴《あな》の数だけがちがう二つの袋P、Qに入れ、温度の変化をはかったところ、図4のようになりました。40分後には、どちらの鉄もすべて反応していました。')
+fig('図4','袋の温度の変化',f3)
+q(6,'図4を見て、「Pの方がQより高い温度になったから、鉄から出た熱の合計もPの方が多い」と考えた人がいます。この考えは正しくありません。出た熱の合計についてどのようなことがいえますか。理由とともに答えなさい。')
+q(7,'くつの中に入れて使う「くつ用カイロ」には、「くつの中以外では使わないでください」と書かれています。くつ用カイロは、ふつうのカイロと比べて、どのような所で温まるように作られていると考えられますか。また、それをくつの外で使うと危険《きけん》なのはなぜですか。')))
S.append(('3',P('春先に、強い南風がふくと、日本海側の町で、季節外れの暑さになることがあります。南の海からふいてくる風が暖かいから、というだけでは説明がつきません。風上にある太平洋側の町よりも、風下にある日本海側の町の方が、ずっと暑くなることがあるからです。そのひみつは、空気が山をこえるとちゅうにあります。')
+P('空気の中には、目に見えない水蒸気《すいじょうき》がふくまれています。空気がふくむことのできる水蒸気の量には限度があり、その限度は、温度が低いほど小さくなります。空気が冷えて限度に達すると、ふくみきれなくなった水蒸気が細かい水のつぶになります。空の高い所でこれが起こると、雲ができます。')
+q(1,'水蒸気が水のつぶに変わったことで見られる現象を、次のア～エからすべて選び、記号で答えなさい。',ch('冷たい飲み物を入れたコップの外側に、水てきがつく。','ぬれた道路が、晴れるとかわく。','冬の朝、はいた息が白く見える。','水にぬれた手にアルコールをつけると、冷たく感じる。'.replace('水にぬれた手にアルコールをつけると','手にアルコールをぬると')))
+P('図5のように、ひとかたまりの空気が、西の平地から高さ1200mの山をこえて、東の平地へ下りていくようすを考えましょう。空気の温度と水蒸気の量は、次の規則①～③にしたがって変わるものとします。表5は、かわいた空気1kgがふくむことのできる水蒸気の限度です。数値は、考えやすいように整理してあります。')
+fig('図5','山をこえる空気',f5)
+box('① 雲ができていないとき、空気の温度は、100m上がるごとに1℃下がり、100m下がるごとに1℃上がる。水蒸気の量は変わらない。','② 水蒸気の量が限度に達すると、雲ができ始める。雲ができながら上がるとき、温度は100m上がるごとに0.5℃下がる。','③ 雲になった水は、すべて雨となって落ち、空気からなくなる。山頂をこえて下がり始めると、雲は消える。')
+tab('表5','かわいた空気1kgがふくむことのできる水蒸気の限度',[['温度（℃）',*range(12,30,2)],['限度（g）',*range(6,15)]])
+P('はじめ、西の平地で、この空気の温度は24℃、かわいた空気1kgあたりの水蒸気の量は10gでした。')
+q(2,'この空気が山を上がっていくとき、雲ができ始めるのは高さ何mの所ですか。')
+q(3,'西の平地から山頂まで上がる間の、高さと温度の関係を表すグラフを、解答用紙にかきなさい。')
+q(4,'この空気が東の平地に着いたとき、温度は何℃ですか。')
+q(5,'しつ度は、ふくんでいる水蒸気の量が、その温度での限度の何％にあたるかを表したものです。東の平地に着いたときの、この空気のしつ度は何％ですか。小数第1位を四捨五入《ししゃごにゅう》して、整数で答えなさい。')
+q(6,'東の平地に着いた空気の温度が、西の平地を出たときより高くなったのはなぜですか。上がるときと下がるときの、温度の変わり方のちがいにふれて説明しなさい。')
+q(7,'山の高さだけを変えて、同じ空気に山をこえさせたところ、東の平地に着いたときの温度は27℃でした。この山の高さは何mですか。')
+q(8,'高さ1200mの山をこえて東の平地に着いた空気が、向きを変え、同じ山をこえて西の平地へもどったとします。西の平地に着いたとき、温度は何℃ですか。また、そうなる理由を答えなさい。とちゅうで水蒸気が加わることはありません。')
+q(9,'この問題のようなしくみで、日本海側の町の気温が特に高くなりやすいのは、どのようなときですか。次のア～エから一つ選び、記号で答えなさい。',ch('冬に、大陸から日本海をこえて、北西の風がふくとき','日本海を低気圧が進み、太平洋側から強い南風がふくとき','つゆの時期に、オホーツク海から冷たい北東の風がふくとき','夏の晴れた昼に、日本海から陸に向かって海風がふくとき'))))
S.append(('4',P('水を入れたペットボトルに、小さな容器を、空気を残したまま口を下にして入れ、ふたをします（図6）。ペットボトルを手で押すと、小さな容器は下へ沈《しず》み、手をゆるめると、また浮《う》かび上がります。この小さな容器を浮沈子《ふちんし》といいます。手はふれていないのに、まるで命令を聞いているようです。')
+P('ペットボトルを押すと、中の水がまわりの物を押す力（圧力《あつりょく》といいます）が、どこでも同じだけ強くなります。このとき、水はほとんど縮みませんが、空気は縮みます。そのため、浮沈子の中の空気の体積が小さくなり、その分だけ、下の口から水が入ります。')
+P('浮沈子Pは、かたい材料でできていて、押しても形は変わりません。外側の体積は6cm³、中の空間の体積は4cm³で、容器とおもりを合わせた重さは4gです。押していないとき、中には図7のように、空気が3cm³、水が1cm³入っています。水1cm³の重さは1gとし、空気の重さは考えません。')
+f'<div class="shi"><div class="fg">{f67}</div></div>'
+box('水中の浮沈子は、外側の体積と同じ体積の水の重さ（ここでは6g）と比べて、中の水もふくめた全体の重さが軽ければ浮き上がり、重ければ沈む。')
+P('ペットボトルの中の圧力をいろいろに変えて、Pの中の空気の体積をはかると、表6のようになりました。圧力は、押していないときを1とした値《あたい》です。Pのある深さによる圧力のちがいは、問6まで考えないことにします。')
+tab('表6','圧力と、Pの中の空気の体積',[['圧力','1','1.2','1.25','1.5','2'],['空気の体積（cm³）','3.0','2.5','2.4','2.0','1.5']])
+q(1,'圧力を2.5にすると、Pの中の空気の体積は何cm³になると考えられますか。')
+q(2,'圧力を1.25にしたときの、Pの中の空気と水の境目《さかいめ》を、解答用紙の図に線でかき入れ、水の部分をしゃ線でぬりなさい。')
+q(3,'圧力を1.25にしたとき、中の水もふくめたP全体の重さは何gですか。また、Pは浮きますか、沈みますか。')
+q(4,'Pが沈み始めるのは、圧力がいくつをこえたときですか。')
+P('次に、Pとおもりの重さだけがちがう浮沈子Q、Rを作り、PとQとRを同じペットボトルに入れました。押していないときに入っている空気の体積は、どれも3cm³です。ペットボトルを少しずつ強く押していくと、Q、R、Pの順に沈みました。')
+q(5,'QのおもりはPより0.5g重く、Rは、圧力が1.25をこえたときに沈み始めました。','(1) Qが沈み始めるのは、圧力がいくつをこえたときですか。','(2) RのおもりはPのおもりより何g重いですか。')
+P('浮沈子が沈む理由について、二人が次のように説明しました。')
+box('花子「中に水が入って、全体の重さが重くなるから沈むんだよ。」','太郎「押された水が、浮沈子を上から下へ押すから沈むんだよ。」')
+q(6,'どちらの説明が正しいかを確かめるには、次のア～ウのどの物をペットボトルに入れて押せばよいですか。一つ選び、記号で答えなさい。また、花子さんの説明が正しい場合と、太郎君の説明が正しい場合に、それぞれどのような結果になるはずかを答えなさい。ア～ウは、どれも、押していないときには水に浮いています。',ch('Pと同じ材料で作り、空気の量だけを少なくした浮沈子','口をふさいで、水も空気も出入りできないようにした、かたい容器','Pとまったく同じ浮沈子'))
+P('実際には、水の中の圧力は、深い所ほど大きくなります。')
+q(7,'ペットボトルを押す強さを、浮沈子がちょうど沈み始めたところで止め、そのまま変えずにいても、浮沈子はとちゅうで止まらず、底まで沈んでいきます。その理由を、「圧力」「空気」という言葉を使って説明しなさい。')
+q(8,'Pを何度も使っているうちに、中の空気が少しもれて、押していないときの空気の体積が1.5cm³になり、押さなくても沈んだままになりました。空気の量はそのままで、押していないときにPが再び浮くようにするには、おもりを何gより多く軽くすればよいですか。おもりを軽くしても、外側の体積は変わらないものとします。')
+q(9,'深い海にすむ魚を急いでつり上げると、体の中のうきぶくろが大きくふくらんでしまうことがあります。その理由を、この問題で学んだことをもとに説明しなさい。')))
css=open('社会を作る.py').read().split("css='''")[1].split("'''")[0]
css+='''.dm{font-size:10.8pt;line-height:1.62}.dm+.dm{break-before:page}.dm p{margin:0 0 1.5mm;text-indent:1em;text-align:justify}.dm .q{margin:2mm 0 2.5mm;break-inside:avoid}.qb>div{text-align:justify}.no{display:inline-block;border:.4mm solid #111;width:9mm;height:9mm;line-height:8.4mm;text-align:center;font-size:16pt;font-weight:700;margin-bottom:2mm}.cap{text-align:center;font-size:9.8pt;margin:.5mm 0}.bx{border:.3mm solid #111;padding:1.5mm 4mm;margin:2mm 3mm 3mm;break-inside:avoid}.bx>div{padding-left:1.2em;text-indent:-1.2em}.t td{text-align:center;white-space:nowrap}.row{display:flex;gap:9mm;flex-wrap:wrap}.row .ch{margin-left:0}.row .ch+.ch{margin:0}.chs{margin-left:0}'''
cov=open('社会を作る.py').read().split("cover='''")[1].split("'''")[0].replace('社　　会','理　　科').replace('解答用紙が2枚','解答用紙が2枚').replace('<li>字数の指定がある問題では、句読点も1字と数えます。</li>','<li>グラフや図は、解答用紙に定規《じょうぎ》を使わずにかいてかまいませんが、通る点がはっきりわかるようにしなさい。</li>')
open('理科_問題.html','w').write(f'<!doctype html><html lang="ja"><meta charset="utf-8"><title>理科</title><style>{css}</style><body>'+rb(cov+''.join(f'<div class="dm"><div class="no">{n}</div>{b}</div>' for n,b in S)+'<div class="end">〈問題はここで終わりです〉</div>')+'</body></html>')
# 解答用紙
def L(n): return '<div class="l">'+'<i></i>'*n+'</div>'
def B(w,l='',u=''): return f'<span class="s">{l}<u style="width:{w}mm"></u>{u}</span>'
def r(n,*b,w=''): return f'<div class="r" style="{w}"><div class="n">{n}</div><div class="b">{"".join(b)}</div></div>'
def two(*a): return '<div class="two">'+''.join(a)+'</div>'
def sec(n,b): return f'<div class="sec"><div class="sn">{n}</div><div class="sb">{b}</div><div class="st">小計<u></u></div></div>'
a1=sec(1,two(r('問1',B(26)),r('問3',B(20,'','時間より長く')+B(20,'','時間以下')),r('問4',B(26)))+r('問2',B(14,'選んだ実験'),L(2))+two(r('問5',B(26)),r('問6 (1)',B(16)))+r('(2)',B(26,'先に花芽ができる市','市'),L(2))+r('問7',L(1)))
a2=sec(2,'<div class="gr"><div>'+r('問1',B(26))+r('問2',B(24,'','g'))+r('問4',B(14,'記号'),L(2))+r('問5',B(20,'(1)','％')+B(24,'(2)','g'))+'</div><div class="gf">問3'+gx()+'</div></div>'+r('問6',L(2))+r('問7',L(2)))
a3=sec(3,'<div class="gr"><div>'+two(r('問1',B(24)),r('問2',B(24,'','m')))+two(r('問4',B(24,'','℃')),r('問5',B(24,'','％')))+r('問6',L(2))+two(r('問7',B(24,'','m')),r('問9',B(16)))+'</div><div class="gf">問3'+gy()+'</div></div>'+r('問8',B(20,'温度','℃'),L(1)))
a4=sec(4,'<div class="gr"><div>'+two(r('問1',B(24,'','cm³')),r('問4',B(22)))+r('問3',B(22,'重さ','g')+B(26,'Pは'))+r('問5',B(22,'(1)')+B(22,'(2)','g'))+r('問6',B(14,'記号'))+'</div><div class="gf">問2'+svg(100,52,'<g transform="translate(-22 -8)">'+cup(False)+'</g>')+'</div></div>'+r('','<div class="h"><span>花子さんが正しい場合</span>'+L(1)+'</div><div class="h"><span>太郎君が正しい場合</span>'+L(1)+'</div>')+r('問7',L(2))+r('問8',B(24,'','gより多く軽くする'))+r('問9',L(1)))
acss='''@page{size:297mm 420mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Mincho ProN",serif;font-size:11pt}.sh{position:relative;width:297mm;height:419.5mm;padding:8mm 13mm;overflow:hidden}.hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:3mm}.ti{font-size:19pt;line-height:1.3}.ti small{font-size:11pt}table{border-collapse:collapse}th,td{border:.35mm solid #111;height:9mm;font-weight:400}th{width:26mm}td{width:70mm}
.sec{border:.45mm solid #111;margin-bottom:2.5mm;display:flex;position:relative}.sn{width:9mm;border-right:.35mm solid #111;display:flex;align-items:center;justify-content:center;font-size:17pt;font-weight:700}.sb{flex:1;padding:2mm 2.5mm .5mm}.st{width:19mm;border-left:.35mm solid #111;text-align:center;font-size:10pt;display:flex;flex-direction:column;justify-content:flex-end}.st u{display:block;height:15mm;border-top:.35mm solid #111;margin-top:1mm}
.r{display:flex;margin-bottom:1.6mm;flex:1}.n{min-width:14mm;padding-top:2mm;white-space:nowrap}.b{flex:1}.l{border:.3mm solid #111}.l i{display:block;height:9.6mm;border-top:.25mm dotted #777}.l i:first-child{border:0}.s{display:inline-flex;align-items:center;margin:0 4mm 1mm 0;gap:1.5mm;white-space:nowrap}.s u{display:inline-block;height:9.4mm;border:.3mm solid #111}.two{display:flex;gap:4mm}.two .r{flex:0 1 auto}.gr{display:flex;gap:3mm}.gr>div:first-child{flex:1}.gf{width:104mm;flex:none}.gf svg{display:block;width:100%;height:auto}.h{display:flex;align-items:center;margin-bottom:1mm}.h span{width:42mm}.h .l{flex:1}.sc{position:absolute;right:13mm;bottom:6mm;display:flex;align-items:center;gap:2mm;font-size:12pt}.sc u{width:26mm;height:14mm;border:.4mm solid #111}'''
HD=lambda n:f'<div class="hd"><div class="ti">理科　解答用紙<small>（その{n}）</small><br><small>PP麻布そっくりテスト　第1回</small></div><table><tr><th>受験番号</th><td></td></tr><tr><th>氏　　名</th><td></td></tr></table></div>'
acss=acss.replace('font-size:11pt}.sh','font-size:12.5pt}.sh').replace('height:9.6mm','height:12.5mm').replace('height:9.4mm','height:12mm').replace('padding:2mm 2.5mm .5mm','padding:4mm 3mm 2mm').replace('margin-bottom:1.6mm;flex:1','margin-bottom:3.2mm;flex:1').replace('margin-bottom:2.5mm;display:flex;position','margin-bottom:6mm;display:flex;position').replace('padding:8mm 13mm','padding:13mm 13mm;break-after:page').replace('.h span{width:42mm}','.h span{width:50mm}').replace('margin-bottom:3mm}.ti','margin-bottom:7mm}.ti')
open('理科_解答用紙.html','w').write(f'<!doctype html><html lang="ja"><meta charset="utf-8"><title>理科 解答用紙</title><style>{acss}</style><body><div class="sh">{HD(1)}{a1}{a2}</div><div class="sh">{HD(2)}{a3}{a4}<div class="sc">合計<u></u></div></div></body></html>')
