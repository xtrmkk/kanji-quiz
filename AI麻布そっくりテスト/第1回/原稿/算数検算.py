#!/usr/bin/env python3
"""算数の答えを、解答とは別のやり方（全数調べ・座標・分数の計算）で確かめる。"""
from fractions import Fraction as F
from itertools import product
import math
# 1
x=F(7,6); assert ((x+F(7,4))*F(12,5)-F(18,5))/F(4,3)==F(51,20)
# 2 座標で正方形を作り、面積を測る
A,B,C=(6,8),(0,0),(21,0)
sq=lambda P,Q:((P[0]+Q[1]-P[1],P[1]-Q[0]+P[0]),(Q[0]+Q[1]-P[1],Q[1]-Q[0]+P[0]))
ar=lambda P:abs(sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P))))/2
Fp,G=sq(B,C);H,I=sq(C,A);D,E=sq(A,B)
assert math.dist(A,B)==10 and math.dist(A,C)==17
assert ar([A,D,I])==ar([B,E,Fp])==ar([C,G,H])==84
x,y,z=math.dist(D,I),math.dist(E,Fp),math.dist(G,H); p=(x+y+z)/2
assert abs(math.sqrt(p*(p-x)*(p-y)*(p-z))-252)<1e-6      # ヘロンの公式（別のやり方）
# 3 太郎=1、町の間L、バスの速さvを全部ためし、12分に出会い・24分に追いこされるもの
def bus(t,L,v,s=3):       # A町からの距離
    d=F(L)/v; t=F(t)%(2*(d+s))
    if t<=d: return L-v*t
    if t<=d+s: return F(0)
    if t<=2*d+s: return v*(t-d-s)
    return F(L)
sol=[(v,12*(1+v)) for v in (F(k,20) for k in range(21,400)) if bus(24,12*(1+v),v)==24]
assert sol==[(4,60)],sol
v,L=4,60
step=F(1,5); d=[bus(i*step,L,v)-i*step for i in range(301)]
meet=[i*step for i in range(1,301) if d[i-1]>0 and d[i]<=0]   # バスが前→後ろ＝出会い
assert meet[0]==12 and meet[1]==F(204,5),meet                 # 40分48秒
r=[p for p in range(0,4201,5) if F(p,70)+F(4200-p,140)==33]; assert r==[420]
# 4
def swap(a,b,w): return (a*(300-w)+b*w)/300,(b*(200-w)+a*w)/200
assert swap(F(14),F(4),60)==(12,7)
assert [w for w in range(1,201) if abs(swap(F(14),F(4),w)[0]-swap(F(14),F(4),w)[1])==1]==[108,132]
a,b,n=F(14),F(4),0
while abs(a-b)>=F(1,10): a,b=swap(a,b,60); n+=1
assert n==7
# 5 箱1つずつの入れ方を全部書き出す
def cnt(n,ring=False):
    c=0
    for g in product((0,1),repeat=2*n):
        t,u=g[:n],g[n:]
        if any(t[i]&u[i] for i in range(n)): continue
        if any(r[i]&r[(i+1)%n] for r in(t,u) for i in range(n if ring else n-1)): continue
        c+=1
    return c
assert (cnt(3),cnt(4),cnt(5,True))==(17,41,81),(cnt(3),cnt(4),cnt(5,True))
# 6 はじめの1から順に広げて手数を調べる
lv=[{1}];seen={1}
for _ in range(10):
    s={y for x in lv[-1] for y in(2*x,x+1)}-seen; seen|=s; lv.append(s)
assert 25 in lv[6]
assert sorted(lv[5])==[11,13,14,17,18,20,24,32]
assert len(lv[10])==89 and sum(lv[8])==3091 and len(lv[8])==34
print('算数：16問すべて答えと一致')
