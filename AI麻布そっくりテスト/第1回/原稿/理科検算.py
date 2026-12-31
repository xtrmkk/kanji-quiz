"""理科の答えを、規則から計算し直して確かめる。"""
from fractions import Fraction as F
import re,math
src=open('理科を作る.py').read(); ns={}; exec('import math\n'+src[src.index('def day('):src.index('CUM=')],ns); day=ns['day']
# 1
L=F(21,2)
def longest(a,b): return max(F(a),12-F(b))
print('1-4',[i+1 for i,(a,b) in enumerate(((1,F(3,2)),(F(11,2),6),(10,F(21,2)))) if longest(a,b)>=L])
for n,lat in (('札幌',43.1),('那覇',26.2)):
    d=[k for k in range(172,356) if 24-day(lat,k)>=10.5][0]; print('1-6',n,'夏至',round(day(lat,172),2),'冬至',round(day(lat,355),2),'暗い時間が10.5時間以上になる日（1月1日から）',d, '6月1日',round(24-day(lat,152),2))
# 2
o=lambda fe:F(fe)*F(12,28); print('2-2',float(F('4.2')+o('4.2'))); print('2-3',[(x/10,float(min(F(x,10),F('2.8'))*F(40,28))) for x in range(0,57,14)])
print('2-5',90/450*100,float(F('0.14')/45*90),'1.0Lあたりの酸素',float(o('0.14'))/45*1000,'g（実際は20℃で約1.33g）')
# 3
def go(t,w,top):
    lim=lambda t:t/2; h=0
    while h<top:
        if w>=lim(t): t-=F(1,20)*10/10; w=min(w,lim(t)); 
        else: t-=F(1,10)
        h+=10
    return t,w,t+F(top,100)
def peak(w): return (24-2*w)*100
print('3-2',peak(10)); a=go(F(24),F(10),1200); print('3-3,4',[float(x) for x in a]); print('3-5',float(a[1]/(a[2]/2)*100))
print('3-7',[h for h in range(0,3001,10) if go(F(24),F(10),h)[2]==27]); b=go(a[2],a[1],1200); print('3-8',[float(x) for x in b])
# 4
air=lambda p,a=3:F(a)/F(p); mass=lambda p,m=4,a=3:F(m)+4-air(p,a)
print('4-表',[float(air(F(x))) for x in ('1','1.2','1.25','1.5','2')],'4-1',float(air('2.5')),'4-3',float(mass('1.25')))
thr=lambda m:F(3)/(F(m)+4-6); print('4-4',float(thr(4)),'4-5(1)',float(thr(F(9,2))),'(2)',float(6-4+air('1.25')-4)); print('4-8 重さ',float(mass(1,4,F(3,2))),'→',float(mass(1,4,F(3,2))-6))
