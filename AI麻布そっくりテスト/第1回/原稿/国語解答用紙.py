"""国語の解答用紙（A3たて）。寸法は本番2024〜2026年の用紙を測った値：1行 幅10mm×長さ153mm、ます 幅10mm×高さ9mm。"""
H=153; W=10; GAP=8; R=23   # R=右はしのあき
def _box(x,y,w,h,inner=''): return f'<div class="b" style="right:{x:.1f}mm;top:{y:.1f}mm;width:{w:.1f}mm;height:{h:.1f}mm">{inner}</div>'
def _v(x,h): return f'<i class="v" style="right:{x}mm;height:{h}mm"></i>'
def _h(y): return f'<i class="h" style="top:{y}mm"></i>'
def _nm(x,y,w,t): return f'<div class="nm" style="right:{x-6:.1f}mm;top:{y-15:.1f}mm;width:{w+12:.1f}mm">{t}</div>'
def item(x,y,it):
    """it=(種類, 問の名前, 大きさ)。種類：L 記述の行数／K 記号／G 1行のぬき出しの字数／M 字数指定のます／J 漢字〔(記号, 字数, 送りがな)〕"""
    k,name,n=it
    if k=='L': w=n*W; return w,_nm(x,y,w,name)+_box(x,y,w,H,''.join(_v(j*W,H) for j in range(1,n)))
    if k=='K': return W,_nm(x,y,W,name)+_box(x,y,W,14)
    if k=='G': assert n*9<=H; return W,_nm(x,y,W,name)+_box(x,y,W,n*9,''.join(_h(j*9) for j in range(1,n)))
    if k=='M':
        q,r=divmod(n,17); w=(q+(r>0))*W; o=_nm(x,y,w,name)
        for c in range(q+(r>0)):
            m=17 if c<q else r; o+=_box(x+c*W,y,W,m*9,''.join(_h(j*9) for j in range(1,m)))
        return w,o
    o=_nm(x,y,16,name); yy=y
    for a,c,ok in n:   # 漢字：縦書き。記号の下に1字ずつのます
        o+=_box(x,yy,16,7,f'<span class="la">{a}</span>')+_box(x,yy+7,16,c*14,''.join(_h(j*14) for j in range(1,c)))
        if ok: o+=f'<div class="ok" style="right:{x+1:.1f}mm;top:{yy+7+c*14:.1f}mm">{ok}</div>'; yy+=7
        yy+=7+c*14
    assert yy-y<=H+2,yy-y
    return 16,o
def sheet(up,lo,kai):
    o=''
    for row,y,x in((up,78,37),(lo,251,R)):
        for it in row:
            w,h=item(x,y,it); o+=h; x+=w+GAP
        x-=GAP; assert x<=(297-20 if row is up else 297-76),('はみ出し',x)
    css='''@page{size:297mm 420mm;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Hiragino Mincho ProN",serif;color:#111}.sh{position:relative;width:297mm;height:419mm;overflow:hidden}.sh>*{position:absolute}
.b{border:.35mm solid #111}.b i{position:absolute}.v{top:0;border-left:.25mm dashed #555}.h{left:0;right:0;border-top:.25mm dashed #555}.nm{height:13mm;display:flex;flex-direction:column;justify-content:flex-end;text-align:center;font-size:12pt;line-height:1.2}.la{display:block;text-align:center;font-size:11pt;line-height:6.4mm}.ok{width:14mm;text-align:center;font-size:12pt;line-height:7mm}
.ti{right:14mm;top:80mm;writing-mode:vertical-rl;font-size:20pt;letter-spacing:2mm;line-height:1}.id{left:94mm;top:14mm;border-collapse:collapse;font-size:11pt}.id td{border:.4mm solid #111;text-align:center}.kai{left:203mm;top:22mm;font-size:11pt;line-height:1.5}.t{writing-mode:vertical-rl;font-size:11pt;letter-spacing:1.5mm}'''
    return f'''<!doctype html><html lang="ja"><meta charset="utf-8"><title>国語 解答用紙</title><style>{css}</style><body><div class="sh">
<table class="id"><tr><td style="width:30mm;height:8.5mm">受験番号</td><td style="width:73mm"></td></tr><tr><td style="height:17mm">氏　　名</td><td></td></tr></table><div class="kai">PP麻布そっくりテスト<br>{kai}</div><div class="ti">国語解答用紙</div>{o}
<div class="b" style="left:20mm;top:304mm;width:40mm;height:31mm"></div><div class="t" style="left:62mm;top:310mm">（合計）</div></div></body></html>'''
