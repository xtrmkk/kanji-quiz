#!/usr/bin/env python3
"""社会の問題（A4）と解答用紙（A3たて2枚）を作る。数値の出典は 社会_出典.md 。"""
import re
RB={}
def rb(s):  # 漢字《かな》 をふりがなにする
    return re.sub(r'([一-龠々ヶ]+)《(.*?)》',r'<ruby>\1<rt>\2</rt></ruby>',s)
def u(k,t): return f'<span class="ul"><b class="k">{k}</b>{t}</span>'
def K(n): return f'<span class="kr">　{n}　</span>'
text=[
'朝、家の前に出したごみ袋は、学校から帰るころには消えています。私たちは「ごみを捨てた」と言いますが、消えたのは自分の目の前からだけです。袋はだれかの手で車に積まれ、どこかへ運ばれ、燃やされたり、分けられたり、うめられたりしています。「捨てる」とは、どこまでのことを指す言葉なのでしょうか。昔の人びとが何をどう捨ててきたのかをたどりながら、考えてみましょう。',
f'大昔のごみ捨て場は、当時のくらしを知る手がかりになります。1877年、アメリカ人の{K(1)}は、横浜から東京へ向かう汽車の窓から、線路ぞいに貝がらの重なった層があるのを見つけました。これが大森貝塚《かいづか》です。貝塚からは、貝がらのほかに、魚や動物の骨、割れた土器、ときには人の骨も見つかります。{u("ア","関東地方には貝塚がたくさん残っていますが、その場所を地図に記すと、不思議なことに気がつきます")}。捨てられた物は、それを捨てた人たちが、どのような土地で生きていたのかまで語ってくれるのです。',
f'時代は下って、江戸《えど》時代。{K(2)}の制度によって全国の大名とその家来たちがくらすようになったこともあり、江戸は人口が百万人ともいわれる大都市になりました。これだけの人が集まれば、出るごみも大変な量です。しかし、当時の江戸では、多くの物が捨てられる前に、だれかに買い取られていました。古着、紙くず、かまどの灰、とけたろうそくのしずくまで、集めて売り買いする商売があったのです。',
f'なかでも大切にされたのが、人のふん尿《にょう》です。くさらせて作った肥料を下肥《しもごえ》といいます。{u("イ","江戸のまわりの農民は、お金や野菜とひきかえに町のふん尿をくみ取り、舟《ふね》や馬で村へ運びました")}。長屋では、くみ取りの代金は、建物を管理する大家《おおや》の収入になったといいます。町にとってはじゃま物でも、村にとっては宝物。このしくみを見て、「江戸は、ごみを出さない理想の町だった」と言う人もいます。',
f'けれども、買い手のつかないごみもありました。町の人びとが、空き地や堀《ほり》にごみを捨てたため、舟が通れなくなることもありました。そこで幕府は1655年、海辺の永代浦《えいたいうら》をごみ捨て場に定めます。集められたごみは舟で運ばれ、浅い海をうめ立てるのに使われました。{u("ウ","海をうめ立てて土地を広げることは、このあとも続き")}、東京湾の岸べの形は、江戸時代とはすっかり変わっています。町をきれいにすることは、町の外側の風景を変えることでもあったのです。',
f'明治時代になると、ごみやふん尿は、これまでとはちがう目で見られるようになります。きっかけの一つは、{u("エ","コレラという感染《かんせん》症の流行")}でした。コレラは、病原体のまざった水や食べ物を口にすることでうつり、はげしい下痢《げり》を起こす病気です。1879年の流行では、十万人をこえる人がなくなりました。病気を防ぐには、安全な水を引き、よごれた物を町から取りのぞかなければなりません。1900年、国は汚物掃除法《おぶつそうじほう》という法律を作り、{u("オ","ごみを集めて処分することを、市の仕事と定めました")}。ごみは、売り買いされる「物」から、役所が責任をもって取りのぞく「よごれ」へと変わっていったのです。',
f'第二次世界大戦のあと、日本は高度経済成長の時代をむかえました。工場が次々と建ち、人びとは新しい品物を買いそろえるようになります。その一方で、工場がいらなくなった物を海や空へ「捨てた」ことが、取り返しのつかない被害《ひがい》を生みました。熊本県の{K(3)}湾では、工場の排水《はいすい》にふくまれていた水銀が魚や貝にたまり、それを食べた多くの人が、重い病気に苦しみました。海は広いから、うすまって消えてしまう。そう考えた人がいたのかもしれません。しかし、捨てた物は、めぐりめぐって人の体にもどってきたのです。',
f'家庭から出るごみも、ふえ続けました。{u("カ","全国のごみの量の移り変わり")}を見ると、人びとのくらしや社会のできごとが、ごみの量に映し出されていることがわかります。ごみがふえれば、燃やす工場も、燃やしたあとの灰などをうめる{u("キ","最終処分場")}も必要です。',
f'では、それをどこに置けばよいのでしょうか。東京では、この問いが大きな争いを引き起こしました。1971年、当時の都知事は、議会で「ごみ戦争」という言葉を使い、解決に取り組むことを宣言します。争いの中心になったのは、うめ立て地のある江東《こうとう》区と、清掃《せいそう》工場の建設が計画されていた杉並《すぎなみ》区でした。{u("ク","江東区は、杉並区からのごみの運びこみを、体を張って止めたこともあります")}。話し合いと裁判を重ねたすえ、杉並区の清掃工場が完成したのは、宣言から10年以上たった1982年のことでした。',
f'1990年代からは、使い終わった物をもう一度資源として生かすための法律が、次々と作られました。容器包装リサイクル法では、分けて出すのは住民、集めるのは市町村、再び製品にするのは企業《きぎょう》、というように役割が分けられています。テレビや冷蔵庫などは、作った会社が引き取って再利用することになりましたが、{u("ケ","そのための費用は、使った人が負担します")}。「混ぜればごみ、分ければ資源」という言葉もよく聞かれるようになりました。',
f'しかし、分ければすべてが解決するわけではありません。資源として集められたプラスチックの中には、{u("コ","海をわたって外国へ運ばれてきた物")}がたくさんありました。人の手で細かく分ける仕事は、働く人の賃金が安い国の方が引き受けやすかったからです。よごれた物や再利用できない物がまざっていれば、それを片づけるのは、受け取った国の人びとです。私たちが「リサイクルに出した」と思って安心したとき、その物の旅は、まだ始まったばかりなのかもしれません。',
f'国内にも、新しい課題があります。人口がへり、お年寄りがふえた地域では、{u("サ","ごみを決められた場所まで運ぶことがむずかしい人")}がふえています。いま、家庭のごみを集めて処理するのは市町村の仕事です。ごみの出し方や費用の集め方は、市町村が議会での話し合いを経て、{K(4)}などで決めています。ごみ袋を有料にするか、どこに集積所を置くか。身近なごみの問題は、実は、私たちが政治に参加する入り口でもあるのです。',
f'こうしてふり返ると、人は物を捨てるたびに、それを「どこか」へ送り、「だれか」にまかせてきたことがわかります。それは、町のにおいや病気からくらしを守る、大切なしくみでもありました。けれども、{u("シ","目の前からなくなることは、この世界からなくなることではありません")}。次にごみ袋の口を結ぶとき、その先に続く長い道のりを、少しだけ思いうかべてみてください。',
]
# ---- 図 ----
def svg(w,h,b): return f'<svg width="{w}mm" height="{h}mm" viewBox="0 0 {w} {h}">{b}</svg>'
def T(x,y,s,z=3.1,a='middle',e=''): return f'<text x="{x}" y="{y}" font-size="{z}" text-anchor="{a}" {e}>{s}</text>'
# 資料1：東京湾（形は簡略）
sea='M52 86 L50 74 L47 66 L49 59 L55 54 L62 52 L70 55 L76 60 L78 67 L74 74 L68 80 L66 86 Z'
dots=[(44,63),(43,56),(46,50),(50,46),(53,41),(48,38),(45,32),(49,28),(44,22),(47,16),(43,12),(52,20),(55,30),(58,36),(60,43),(66,46),(72,50),(78,54),(83,61),(82,69),(78,76),(42,71),(43,79)]
m=f'<rect x=".3" y=".3" width="109.4" height="87.4" fill="#fff" stroke="#111" stroke-width=".3"/><path d="{sea}" fill="#ddd" stroke="#111" stroke-width=".5"/>'+T(62,68,'現在の',3.2)+T(62,72.5,'東京湾',3.2)
m+=''.join(f'<circle cx="{x}" cy="{y}" r="1.1"/>' for x,y in dots)
m+='<path d="M40 11 L24 11" stroke="#111" stroke-width=".25"/>'+T(23,10,'現在の群馬県・',2.9,'end')+T(23,14,'栃木県の県境付近',2.9,'end')
m+='<path d="M90 12 V52" stroke="#111" stroke-width=".3"/><path d="M88.5 14 L90 11 L91.5 14 M88.5 50 L90 53 L91.5 50" fill="none" stroke="#111" stroke-width=".3"/>'+T(92,32,'約60km',3.1,'start')
m+='<circle cx="7" cy="80" r="1.1"/>'+T(10,81,'おもな貝塚',2.9,'start')+'<path d="M7 25 V33 M5.5 28 L7 25 L8.5 28" stroke="#111" fill="none" stroke-width=".3"/>'+T(7,37,'北',3)
map1=svg(110,88,m).replace('width="110mm" height="88mm"','width="92mm" height="73.6mm"')
# 資料4：折れ線
D={1971:3883,1972:4259,1973:4462,1974:4007,1975:4217,1976:4063,1977:4153,1978:4319,1979:4462,1980:4394,1981:4264,1982:4448,1983:4277,1984:4304,1985:4209,1986:4340,1987:4550,1988:4750,1989:4935,1990:5026,1991:5113,1992:5090,1993:5127,1994:5180,1995:5222,1996:5291,1997:5310,1998:5361,1999:5370,2000:5483,2001:5468,2002:5420,2003:5427,2004:5338,2005:5272,2006:5202,2007:5082,2008:4811,2009:4625,2010:4536,2011:4543,2012:4523,2013:4487,2014:4432,2015:4398,2016:4317,2017:4289,2018:4273,2019:4274,2020:4167,2021:4095,2022:4034,2023:3897}
X=lambda y:16+(y-1971)*2.7; Y=lambda v:62-(v-3000)/3000*54
g=''.join(f'<path d="M16 {Y(v)} H158" stroke="#aaa" stroke-width=".2"/>'+T(14.5,Y(v)+1,f'{v:,}',2.9,'end') for v in range(3000,6001,500))
g+=''.join(f'<path d="M{X(y):.1f} 62 v1.3" stroke="#111" stroke-width=".25"/>'+T(round(X(y),1),66.5,y,2.9) for y in (1971,1975,1980,1985,1990,1995,2000,2005,2010,2015,2020))
g+='<path d="M16 8 V62 H158" fill="none" stroke="#111" stroke-width=".35"/><polyline fill="none" stroke="#111" stroke-width=".7" points="'+' '.join(f'{X(y):.1f},{Y(v):.1f}' for y,v in D.items())+'"/>'
for y,l,dx,dy in ((1973,'1973年度',4,-3),(2000,'2000年度',0,-3)): g+=f'<circle cx="{X(y):.1f}" cy="{Y(D[y]):.1f}" r="1"/>'+T(round(X(y)+dx,1),round(Y(D[y])+dy,1),l,2.9)
g+=T(16,5,'（万トン）',2.9)+T(160,70.5,'（年度）',2.9,'end')
fig4=svg(162,72,g)
# 資料6：積み上げ棒
E=[(2016,129.6,12.4,9.8,152.7),(2017,102.4,25.9,12.4,143.1),(2018,10.0,53.1,27.8,100.8),(2019,7.6,48.1,24.1,89.8),(2020,3.8,49.6,19.5,82.1)]
b='<defs><pattern id="sha" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="1.6" fill="#fff"/><path d="M0 0V1.6" stroke="#111" stroke-width=".5"/></pattern></defs>'
Yb=lambda v:62-v*.34
b+=''.join(f'<path d="M16 {Yb(v)} H112" stroke="#aaa" stroke-width=".2"/>'+T(14.5,Yb(v)+1,v,2.9,'end') for v in range(0,161,40))
fills=['#444','url(#sha)','#ccc','#fff']
for i,(y,c,s,t,tot) in enumerate(E):
    o=round(tot-c-s-t,1); x=22+i*18.5; h=0
    for v,f in zip((c,s,t,o),fills): h+=v; b+=f'<rect x="{x}" y="{Yb(h):.2f}" width="11" height="{v*.34:.2f}" fill="{f}" stroke="#111" stroke-width=".25"/>'
    b+=T(x+5.5,66.5,f'{y}年',2.9)+T(x+5.5,round(Yb(tot)-1.2,1),tot,2.9)
b+='<path d="M16 5 V62 H112" fill="none" stroke="#111" stroke-width=".35"/>'+T(14,3.4,'（万トン）',2.9)
for i,(f,l) in enumerate(zip(reversed(fills),('その他','台湾・韓国','マレーシア・ベトナム・タイ','中国（香港《ホンコン》をふくむ）'.replace('《ホンコン》','')))): b+=f'<rect x="117" y="{20+i*8}" width="5" height="4" fill="{f}" stroke="#111" stroke-width=".25"/>'+T(124,23.3+i*8,l,3,'start')
fig6=svg(168,69,b)
def shi(n,t,body,src): return f'<div class="shi"><b>資料{n}　{t}</b><div class="fg">{body}</div><div class="src">{src}</div></div>'
def ch(*a): return ''.join(f'<div class="ch"><b>{k}</b>{t}</div>' for k,t in zip('あいうえ',a))
def q(n,*b): return f'<div class="q"><div class="qn">問{n}</div><div class="qb">{"".join(f"<div class=p>{x}</div>" if not x.startswith("<div") else x for x in b)}</div></div>'
nen='<table class="t"><tr><td>1858年</td><td>長崎で流行が始まり、江戸にも広がる</td></tr><tr><td>1877年</td><td>横浜や長崎で流行し、全国に広がる</td></tr><tr><td>1879年</td><td>全国で流行し、死者が10万人をこえる</td></tr><tr><td>1887年</td><td>横浜に、日本で最初の近代的な水道ができる</td></tr></table>'
shobun='<table class="t c"><tr><th></th><th>最終処分場に残された<br>容量</th><th>1年間に最終処分場に<br>うめた量</th><th>残余《ざんよ》年数</th></tr><tr><td>2012年度</td><td>1億1226万m³</td><td>465万トン</td><td>19.7年</td></tr><tr><td>2021年度</td><td>9845万m³</td><td>342万トン</td><td>23.5年</td></tr></table>'
Q=[
q(1,f'文章中の空らん{K(1)}～{K(4)}にあてはまる語句を答えなさい。ただし、{K(1)}は人名をカタカナで、{K(2)}は漢字4字で、{K(3)}・{K(4)}は漢字2字で答えること。'),
q(2,'下線部アについて。',
 '(1) 資料1は、約6000年前（縄文《じょうもん》時代）の貝塚の位置を、現在の地図に示したものです。貝塚が、現在の海岸線から遠くはなれた内陸にもあるのはなぜですか。当時の気候にふれて説明しなさい。',
 shi(1,'関東地方南部の貝塚の分布',map1,'地形は簡単にしてあります。点は、貝塚の多い所を大まかに示したものです。'),
 '(2) 縄文時代について述べた文として正しいものを、次のあ～えから一つ選び、記号で答えなさい。',
 ch('稲作《いなさく》が広まり、収穫《しゅうかく》した米を高床《たかゆか》の倉庫にたくわえた。','石器の材料になる黒曜石《こくようせき》が、産地から遠くはなれた場所でも見つかっている。','村のまわりに深いほりやさくをめぐらせ、ほかの村との争いにそなえるようになった。','朝鮮《ちょうせん》半島から来た人びとが、高い温度で焼いたかたい土器の作り方を伝えた。')),
q(3,'下線部イについて。',
 '(1) 1843年、江戸のまわりの283の村の代表者たちが、下肥の値段を下げさせるよう幕府にうったえました。下肥の値上がりが、江戸の近くの村にとって特に大きな問題になったのはなぜですか。江戸の近くの村で行われていた農業の特色にふれて説明しなさい。',
 '(2) 江戸時代には、いわしを干して作った肥料も、遠くの産地から運ばれ、売り買いされました。この肥料が特に多く使われた作物と、その作物の産地の組み合わせとしてふさわしいものを、次のあ～えから一つ選び、記号で答えなさい。',
 ch('茶 ― 蝦夷地《えぞち》','綿 ― 大阪のまわり','さとうきび ― 越後《えちご》','りんご ― 薩摩《さつま》')),
q(4,'下線部ウについて。現在の東京湾のうめ立て地には、工場や発電所、倉庫、清掃工場などが多く見られます。これらの施設《しせつ》が、内陸の住宅地ではなく、うめ立て地に多く作られてきたのはなぜですか。理由を二つ答えなさい。'),
q(5,'下線部エ・オについて。資料2を見て答えなさい。',
 shi(2,'コレラの流行と対策',nen,''),
 '(1) 1858年と1877年の流行が、長崎や横浜から始まったのはなぜですか。このころの日本と外国との関係にふれて説明しなさい。',
 '(2) ごみの処分を、一人ひとりにまかせず、市の仕事にする必要があったのはなぜですか。感染症の特ちょうにふれて説明しなさい。',
 '(3) 資料2の1879年から、汚物掃除法が作られた1900年までの間に起きたできごとを、次のあ～えからすべて選び、記号で答えなさい。',
 ch('下関《しものせき》条約が結ばれた。','西南《せいなん》戦争が起こった。','日英同盟《にちえいどうめい》が結ばれた。','大日本帝国《ていこく》憲法が発布された。')),
q(6,'下線部カについて。資料3を見て答えなさい。',
 shi(3,'全国のごみの総排出《はいしゅつ》量（家庭のごみと、店や会社などのごみの合計）',fig4,'環境省『環境統計集』『日本の廃棄物処理』などから作成。たての目もりは、3000万トンから始まっています。年度によって、まとめ方が少しちがいます。'),
 '(1) 1973年度から1974年度にかけて、ごみの量が大きくへっています。その理由を、このころに起きたできごとにふれて説明しなさい。',
 '(2) 資料3の「ごみ」には、古紙や空きびんなど、資源として分けて集められた物もふくまれています。このことに注意して、2000年度からあと、ごみの量がへってきた理由として考えられることを、具体的に一つ答えなさい。'),
q(7,'下線部キについて。資料4の残余年数とは、「いまのペースでうめ続けると、あと何年で処分場がいっぱいになるか」を計算したものです。残余年数はのびていますが、「最終処分場が足りなくなる心配は小さくなった」と言い切ることはできません。その理由を、資料4の数字の変化をもとに説明しなさい。',
 shi(4,'全国の最終処分場（家庭などのごみをうめる所）',shobun,'環境省『日本の廃棄物処理 令和3年度版』から作成。災害で出たごみはのぞきます。')),
q(8,'下線部クについて。当時、東京23区のごみの多くは、燃やされないまま江東区のうめ立て地に運ばれ、江東区の人びとは、ごみを積んだ車の列や、におい、大量のハエなどになやまされていました。一方、杉並区では、清掃工場の建設予定地とされた高井戸の住民が、反対運動を続けていました。',
 '(1) 高井戸の住民が清掃工場の建設に反対した理由として考えられることを、一つ答えなさい。',
 '(2) 江東区の人びとは、自分の区の負担が重いことだけでなく、杉並区で建設が進まないことにも強くいかりました。それはなぜですか。「公平」という言葉を使って説明しなさい。'),
q(9,'下線部ケについて。リサイクルの費用を、テレビや冷蔵庫などは「捨てるとき」に、自動車は「買うとき」に払うことになっています。それぞれの方法の問題点を、一つずつ答えなさい。'),
'<div style="break-before:page"></div>'+q(10,'下線部コについて。資料5を見て答えなさい。',
 shi(5,'日本から輸出された廃《はい》プラスチックの量と行き先',fig6,'ジェトロ「日本の廃プラスチック輸出量の推移」（2021年）から作成。棒の上の数字は合計です。'),
 '(1) 中国への輸出が2018年に大きくへったのはなぜだと考えられますか。中国が行ったことを答えなさい。',
 '(2) 資料5を見て、「日本の廃プラスチックの輸出量がへったので、廃プラスチックの問題は解決に向かっている」と考えた人がいます。この考えが正しいとは言い切れない理由を、輸出先の変化と、資料5だけではわからないことの両方にふれて説明しなさい。'),
q(11,'下線部サについて。',
 '(1) お年寄りなどの家の玄関《げんかん》先まで、市町村の職員などがごみを集めに行く取り組みがあります。この取り組みには、ごみを集めること以外に、どのような役割が期待できますか。',
 '(2) 市町村の政治について述べた文として<span class="em">まちがっているもの</span>を、次のあ～えから一つ選び、記号で答えなさい。',
 ch('市町村長は、市町村の議会が、議員の中から選ぶ。','18歳《さい》以上の日本国民は、その市町村に決められた期間住んでいれば、議会の議員を選挙で選ぶことができる。','住民は、決められた数の署名《しょめい》を集めて、議会を解散するよう求めることができる。','市町村の収入には、住民などが納める税のほかに、国から受け取るお金もある。')),
q(12,'下線部シについて。ごみが目の前からなくなることで、私たちに見えにくくなるのは、どのようなことですか。文章や設問で取り上げたことがらから<span class="em">例を二つ</span>あげて説明しなさい。そのうえで、それを見えるようにするための工夫を一つ、具体的に考えて書きなさい。全体で100字以上120字以内とし、句読点も1字と数えます。'),
]
cover='''<section class="cv"><div class="t1">社　　会</div><div class="t2">（麻布そっくりテスト　第1回）</div><div class="t3">50分・40点満点</div><div class="cb"><p>《 注 意 》</p><ol><li>開始の合図があるまでは、問題用紙を開けてはいけません。</li><li>問題は1ページから@@ページまであります。ほかに解答用紙が2枚あります。</li><li>答えはすべて解答用紙に書きなさい。</li><li>字数の指定がある問題では、句読点も1字と数えます。</li><li>終了の合図があったら、ただちに筆記用具を置きなさい。</li></ol><p class="time">始めた時刻　　　時　　　分　　　終えた時刻　　　時　　　分</p></div><div class="nt">この問題は、麻布中学校の入試の形式にならって新しく作ったものです。学校の問題ではありません。</div></section>'''
css='''@page{size:A4;margin:17mm 19mm 20mm}*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Mincho ProN",serif;font-size:11.2pt;line-height:1.86;color:#111}rt{font-size:5.2pt}
.cv{break-after:page;text-align:center;padding-top:26mm;line-height:1.7}.t1{font-size:34pt}.t2{font-size:16pt;margin-top:5mm}.t3{font-size:14pt;margin-top:3mm}.cb{border:.35mm solid #111;margin:14mm 4mm 0;padding:7mm 9mm;text-align:left;font-size:12.5pt;line-height:2}.time{text-align:center;margin-top:6mm}.nt{margin-top:7mm;font-size:9.5pt}
.tx p{margin:0;text-indent:1em;text-align:justify}.lead{margin:0 0 4mm}.ul{text-decoration:underline .25mm;text-underline-offset:1.1mm}.k{font-size:7.5pt;font-weight:400;vertical-align:-1.2mm;margin-right:.6mm}.kr{border:.3mm solid #111;font-size:9.5pt;padding:0 .5mm;margin:0 .8mm}
.qs{break-before:page;line-height:1.72;font-size:10.9pt}.q{display:flex;margin-bottom:5mm}.qn{width:12mm;flex:none;font-weight:700}.qb{flex:1}.p{margin-bottom:.8mm;text-align:justify;break-inside:avoid}.ch{margin-left:4mm;padding-left:7mm;text-indent:-7mm;break-inside:avoid}.ch b{display:inline-block;width:7mm;text-indent:0;font-weight:400}.shi{margin:2mm 0 3mm;break-inside:avoid}.fg{text-align:center;margin-top:1mm}.src{font-size:8.6pt;line-height:1.5}.t{border-collapse:collapse;margin:0 auto;font-size:10pt;line-height:1.5}.t td,.t th{border:.25mm solid #111;padding:1mm 3.5mm;text-align:left;font-weight:400}.c td,.c th{text-align:center}.em{font-weight:700;text-decoration:underline}svg{font-family:"Hiragino Mincho ProN"}.end{text-align:center;margin-top:6mm}'''
body='<p class="lead">次の文章をよく読んで、あとの問いに答えなさい。</p><div class="tx">'+''.join(f'<p>{x}</p>' for x in text)+'</div><div class="qs">'+''.join(Q)+'<div class="end">〈問題はここで終わりです〉</div></div>'
open('社会_問題.html','w').write(f'<!doctype html><html lang="ja"><meta charset="utf-8"><title>社会</title><style>{css}</style><body>{rb(cover+body)}</body></html>')
# ---- 解答用紙 ----
def L(n): return f'<div class="l">'+'<i></i>'*n+'</div>'
def S(w=22,l=''): return f'<span class="s">{l}<u style="width:{w}mm"></u></span>'
def r(n,*b): return f'<div class="r"><div class="n">問{n}</div><div class="b">'+''.join(b)+'</div></div>'
def h(t,x): return f'<div class="h"><span>{t}</span><div>{x}</div></div>'
grid='<div class="g">'+''.join(f'<div>{"".join("<b></b>" for _ in range(20))}{"<em>100字</em>" if k==4 else "<em>120字</em>" if k==5 else ""}</div>' for k in range(6))+'</div>'
s1=r(1,S(48,'1'),S(38,'2'),S(28,'3'),S(28,'4'))+r(2,h('(1)',L(2)),h('(2)',S()))+r(3,h('(1)',L(3)),h('(2)',S()))+r(4,h('・',L(1)),h('・',L(1)))+r(5,h('(1)',L(2)),h('(2)',L(2)),h('(3)',S(44)))+r(6,h('(1)',L(2)),h('(2)',L(2)))
s2=r(7,L(3))+r(8,h('(1)',L(1)),h('(2)',L(2)))+r(9,h('<span style="display:inline-block;width:26mm">捨てるとき</span>',L(1)),h('<span style="display:inline-block;width:26mm">買うとき</span>',L(1)))+r(10,h('(1)',L(1)),h('(2)',L(3)))+r(11,h('(1)',L(1)),h('(2)',S()))+r(12,grid)
def sh(n,b,t=''): return f'<section class="sh"><div class="hd"><div class="ti">社会　解答用紙<small>（その{n}）</small><br><small>麻布そっくりテスト　第1回</small></div><table><tr><th>受験番号</th><td></td></tr><tr><th>氏　　名</th><td></td></tr></table></div>{b}<div class="sc"><span>小計</span><u></u>{t}</div></section>'
acss='''@page{size:297mm 420mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Mincho ProN",serif;font-size:13pt}.sh{position:relative;width:297mm;height:419.5mm;padding:14mm 18mm;break-after:page;overflow:hidden}.hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:8mm}.ti{font-size:22pt;line-height:1.5}.ti small{font-size:12pt}table{border-collapse:collapse}th,td{border:.35mm solid #111;height:11mm;font-weight:400}th{width:28mm}td{width:78mm}.r{display:flex;margin-bottom:6mm}.n{width:16mm;font-size:14pt;padding-top:2mm}.b{flex:1}.h{display:flex;margin-bottom:2.5mm}.h>span{min-width:11mm;padding:2mm 2mm 0 0;white-space:nowrap}.h>div{flex:1}.l{border:.35mm solid #111}.l i{display:block;height:12.5mm;border-top:.25mm dotted #666}.l i:first-child{border:0}.s{display:inline-flex;align-items:center;margin-right:6mm}.s u,.sc u{display:inline-block;height:12.5mm;border:.35mm solid #111;margin-left:2mm;text-decoration:none}.g{border:.35mm solid #111;width:222mm;margin-top:2mm}.g>div{display:flex;position:relative}.g b{width:11.05mm;height:11.5mm;border-right:.15mm solid #888;border-bottom:.15mm solid #888}.g em{position:absolute;left:223.5mm;bottom:0;font-style:normal;font-size:8.5pt;white-space:nowrap}.sc{position:absolute;right:18mm;bottom:12mm;display:flex;align-items:center;gap:1mm}.sc u{width:26mm;height:16mm}.sc span+u+span{margin-left:8mm}'''
open('社会_解答用紙.html','w').write(f'<!doctype html><html lang="ja"><meta charset="utf-8"><title>社会 解答用紙</title><style>{acss}</style><body>{sh(1,s1)}{sh(2,s2,"<span>合計</span><u></u>")}</body></html>')
print('本文の字数',len(re.sub(r'<.*?>|《.*?》','',''.join(text))))
