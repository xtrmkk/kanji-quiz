/* 平面図形の独立検算。生成側の関数や解説の式は呼ばず、座標と境界から測る。 */
'use strict';
const PI=3.14,rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI;
const plus=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i]),times=(a,k)=>a.map(v=>v*k);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],norm=a=>Math.hypot(...a),dist=(a,b)=>norm(minus(a,b));
const rot=(a,d)=>[a[0]*Math.cos(rad(d))-a[1]*Math.sin(rad(d)),a[0]*Math.sin(rad(d))+a[1]*Math.cos(rad(d))];
const ray=(a,d)=>plus(a,rot([1,0],d));
function intersect(a,b,c,d){const u=minus(b,a),v=minus(d,c),q=cross(u,v);if(Math.abs(q)<1e-10)throw Error('平行な直線');return plus(a,times(u,cross(minus(c,a),v)/q));}
function angle(a,b,c){const u=minus(a,b),v=minus(c,b);return deg(Math.acos(Math.max(-1,Math.min(1,dot(u,v)/norm(u)/norm(v)))));}
function area(ps){return Math.abs(ps.reduce((s,p,i)=>s+cross(p,ps[(i+1)%ps.length]),0))/2;}
function assert(ok,msg){if(!ok)throw Error(msg);}
const near=(a,b)=>Math.abs(a-b)<1e-7;
const gcd=(a,b)=>b?gcd(b,a%b):a;
function ratio(a,b){const v=a/b;for(let d=1;d<=1000;d++){const n=Math.round(v*d);if(Math.abs(n/d-v)<1e-8)return[n,d];}throw Error('簡単な整数比でない');}
// 円・多角形の配置を作り、境界の線積分で面積と周長を測る。
// 円弧の角度に掛かるπだけを3.14にし、座標の三角関数は実際の角度を使う。
function region(cs,polys,pred){
 const inside=p=>[...cs.map(([x,y,r])=>dist(p,[x,y])<r),...polys.map(poly=>{
   let on=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++)if((poly[i][1]>p[1])!==(poly[j][1]>p[1])&&p[0]<(poly[j][0]-poly[i][0])*(p[1]-poly[i][1])/(poly[j][1]-poly[i][1])+poly[i][0])on=!on;return on;
 })];
 const edges=polys.flatMap(poly=>poly.map((p,i)=>[p,poly[(i+1)%poly.length]]));
 const circHits=(c,d)=>{
   const v=minus(d.slice(0,2),c.slice(0,2)),l=norm(v),r=c[2],s=d[2];
   if(l<1e-10||l>r+s+1e-9||l<Math.abs(r-s)-1e-9)return [];
   const x=(r*r-s*s+l*l)/(2*l),h=Math.abs(l-r-s)<1e-9||Math.abs(l-Math.abs(r-s))<1e-9?0:Math.sqrt(Math.max(0,r*r-x*x)),p=plus(c.slice(0,2),times(v,x/l)),u=times([-v[1],v[0]],h/l);return[plus(p,u),minus(p,u)];
 };
 const lineHits=(c,e)=>{
   const u=minus(e[1],e[0]),v=minus(e[0],c.slice(0,2)),a=dot(u,u),b=2*dot(u,v),cc=dot(v,v)-c[2]*c[2];let det=b*b-4*a*cc;
   if(Math.abs(det)<1e-12*(b*b+4*a*Math.abs(cc)))det=0;
   if(det<0)return[];return[(-b-Math.sqrt(det))/(2*a),(-b+Math.sqrt(det))/(2*a)].filter(t=>t>=0&&t<=1).map(t=>plus(e[0],times(u,t)));
 };
 let integral=0,length=0;
 cs.forEach((c,i)=>{
   const pts=[...cs.flatMap((d,j)=>i===j?[]:circHits(c,d)),...edges.flatMap(e=>lineHits(c,e))];
   const ts=[0,2*Math.PI,...pts.map(p=>(Math.atan2(p[1]-c[1],p[0]-c[0])+2*Math.PI)%(2*Math.PI))].sort((a,b)=>a-b);
   for(let k=1;k<ts.length;k++){
     const a=ts[k-1],b=ts[k];if(b-a<1e-9)continue;
     const m=(a+b)/2,u=[Math.cos(m),Math.sin(m)],p=[c[0]+c[2]*u[0],c[1]+c[2]*u[1]],eps=c[2]*1e-6;
     const left=pred(inside(minus(p,times(u,eps)))),right=pred(inside(plus(p,times(u,eps))));
     if(left===right)continue;
     const sign=left?1:-1,arc=(b-a)*PI/Math.PI;
     integral+=sign*(c[2]*c[2]*arc+c[2]*(c[0]*(Math.sin(b)-Math.sin(a))-c[1]*(Math.cos(b)-Math.cos(a))));length+=c[2]*arc;
   }
 });
 edges.forEach((e,i)=>{
   const v=minus(e[1],e[0]),l=norm(v),ts=[0,1];
   cs.forEach(c=>lineHits(c,e).forEach(p=>ts.push(dot(minus(p,e[0]),v)/dot(v,v))));
   edges.forEach((f,j)=>{if(i===j)return;const u=minus(f[1],f[0]),den=cross(v,u);if(Math.abs(den)<1e-10)return;const t=cross(minus(f[0],e[0]),u)/den,s=cross(minus(f[0],e[0]),v)/den;if(t>0&&t<1&&s>=0&&s<=1)ts.push(t);});
   ts.sort((a,b)=>a-b);
   for(let k=1;k<ts.length;k++){
     const a=plus(e[0],times(v,ts[k-1])),b=plus(e[0],times(v,ts[k])),m=times(plus(a,b),.5),u=times([-v[1],v[0]],1e-6);
     const left=pred(inside(plus(m,u))),right=pred(inside(minus(m,u)));if(left===right)continue;
     integral+=(left?1:-1)*cross(a,b);length+=dist(a,b);
   }
 });
 return {area:integral/2,length};
}
function circleChain(r,angles,arcs){
 const ps=angles.map(a=>Array.isArray(a)?a:rot([r,0],a));
 let v=area(ps);
 // 多角形の向きに合わせ、円弧と弦の間の小さい弓形を加える。
 const orient=Math.sign(ps.reduce((s,p,i)=>s+cross(p,ps[(i+1)%ps.length]),0));
 for(const [i,d] of arcs)v+=orient*r*r/2*(d*PI/180-Math.sin(rad(d)));
 return v;
}
function bisectorTriangle(b,c){const B=[0,0],C=[1,0],A=intersect(B,ray(B,b),C,ray(C,180-c));return{A,B,C};}
function isoAngles(a,d,flip=false){
 // 指定の角で実際に作り、等辺条件を満たす底角を数値的に探す。
 const raw=x=>{
   if(!flip){const C=[0,0],D=[1,0],A=rot([1,0],a+x),B=intersect(A,ray(A,180+x),C,[-1,0]),E=intersect(C,A,D,ray(D,180-d));return dist(A,B)-dist(D,E);}
   const E=[0,0],D=rot([1,0],x),C=intersect(E,[1,0],D,ray(D,x+180+d)),A=plus(C,[dist(C,D),0]),B=intersect(D,C,A,ray(A,180-a));return dist(A,B)-dist(D,E);
 };
 const residual=x=>{try{return raw(x);}catch{return NaN;}};
 const roots=[];let old=1,ov=residual(old);
 for(let x=1.25;x<89;x+=.25){const v=residual(x);if(near(v,0))roots.push(x);else if(v*ov<0){let l=old,h=x;for(let i=0;i<45;i++){const m=(l+h)/2;if(residual(l)*residual(m)<=0)h=m;else l=m;}const root=(l+h)/2;if(Math.abs(residual(root))<1e-6)roots.push(root);}old=x;ov=v;}
 const valid=roots.filter(x=>x>10&&x<80);assert(valid.length,'等辺条件を満たす図がない');return valid[0];
}
const BOOK={p11:[60,30],p12:[50],p13:[1620],p14:[76,68],p15:[140],p16:[95],p17:[2880],p21:[36,9],p22:[200],p23:[60.5],p24:[36],p25:[32],p26:[.42],p27:[46,242],p28:[100],p31:[9.42],p32:[56.52,94.2],p33:[91.4],p34:[25.12],p35:[94.2],p36:[18.84],p37:[71.4],p41:[27.84],p42:[37.68],p43:[3.14],p44:[45.42],p45:[64.68],p46:[23.34],p51:[7.85],p52:[16,17.12],p53:[381.25],p54:[9.42],p55:[16],p56:[12.9],p57:[120],p61:[84],p62:[25],p63:[51],p64:[25],p65:[39.5],p66:[16],p67:[41],p68:[216/17],p71:[15.6,[25,4]],p72:[60/37],p73:[4.5],p74:[42,6.5],p75:[5,8,32],p76:[576/49],p77:[11],p78:[14.5],p81:[12,1080],p82:[[7,18],384],p83:[3,210],p84:[1.5],p85:[1728/13]};
const SOLVE={
 p11({b}){const {A,B,C}=bisectorTriangle(b,b),D=intersect(A,ray(A,-b/2),B,C),E=intersect(A,ray(A,60-b),B,ray(B,30));assert(near(dist(A,B),dist(A,C)),'ABとACが等しくない');return[angle(A,C,E),angle(A,D,E)];},
 p12({o,d}){const u=180-2*o-d,v=180-o-2*d,sol=[];for(let b=2;b<160;b+=2)for(let c=3;c<180-b;c+=3){const {A,B,C}=bisectorTriangle(b,c),E=intersect(A,B,C,ray(C,180-c/3)),F=intersect(B,ray(B,b/2),C,ray(C,180-2*c/3));if(near(angle(B,E,C),u)&&near(angle(B,F,C),v))sol.push(angle(B,A,C));}assert(sol.length===1,'角の条件が一意でない');return sol;},
 p13(){ // 固定図p13.pngの線を1周して拾った黒い頂点。補助線や八角形の式は使わない。
   return[polygonAngles([[79,134],[153,54],[471,98],[577,263],[389,353],[341,256],[391,136],[493,215],[462,459],[154,459],[110,325],[194,286],[274,378],[33,419],[38,226],[274,135],[295,234]])];
 },
 p14({a}){const E=[0,0],D=rot([1,0],a+30),A=rot(D,60),C=[2*D[0],0],B=[-1,0],F=intersect(A,C,D,E),G=intersect(A,E,B,D);assert(near(dist(A,D),dist(C,D)),'ADとCDが異なる');assert(near(angle(D,F,C),a+60)&&near(angle(B,G,E),75+a/2),'与えた交角が異なる');return[angle(D,E,C),angle(B,A,E)];},
 p15({a,f}){for(let b=2;b<180-a;b++){const c=180-a-b,{A,B,C}=bisectorTriangle(b,c),F=intersect(B,ray(B,b/2),C,ray(C,180-c/3)),E=intersect(B,ray(B,b/2),C,ray(C,180-2*c/3));if(near(angle(B,F,C),f))return[angle(B,E,C)];}throw Error('二等分線と三等分線が作れない');},
 p16({b,d}){const f=(d-b)/6,e=(d-b)/3,B=[1,0],F=[0,0],C=[.7,0],E=intersect(B,ray(B,180-b),C,ray(C,180-b-2*e)),A=intersect(F,ray(F,2*f),B,E),D=intersect(F,A,C,E),P=intersect(F,ray(F,f),E,ray(E,-b-e));assert(near(angle(A,D,C),d),'∠ADCが指定と異なる');assert(near(angle(C,E,P),angle(P,E,B)),'EPが二等分線でない');return[angle(E,P,F)];},
 p17(){ // 固定図p17.pngの輪郭を線のつながり順に測る。交点は黒い頂点に数えない。
   return[polygonAngles([[18,202],[104,116],[262,113],[223,193],[142,179],[144,72],[315,30],[462,138],[379,198],[323,111],[458,59],[576,202],[492,334],[429,275],[490,205],[577,291],[542,421],[346,412],[369,334],[452,335],[451,469],[268,494],[169,371],[248,335],[309,372],[150,468],[23,336],[133,214],[205,274],[111,325]])];
 },
 p21({r}){const p=Array.from({length:12},(_,i)=>rot([0,r],-30*i));return[area([p[0],p[7],p[6],p[1]]),area([p[0],p[3],p[2],p[1]])];},
 p22({s}){const P=[[0,s],[s,s],[s,0],[0,0]],dirs=[-15,-105,-195,75],lines=P.map((p,i)=>[p,ray(p,dirs[i])]);const ps=lines.map((l,i)=>intersect(...l,...lines[(i+1)%4]));return[area(ps)];},
 p23({u,v}){const I=[u/Math.SQRT2,0],H=[0,u/Math.SQRT2],F=plus(I,rot([v,0],45)),s=F[0];assert(near(angle(H,I,F),90),'HIとIFが垂直でない');return[area([[0,0],[s,0],[s,s],[0,s]])];},
 p24({s}){return[area([[-Math.sqrt(3)*s/2,s/2],[0,0],[s,0]])];},
 p25({s}){const t=rot([s,0],-15),A=[0,0],B=t,C=rot(t,-60),L=B[0];assert(near(-C[1],L),'正方形に収まらない');return[area([[0,0],[L,0],[L,-L],[0,-L]])-area([A,B,C])];},
 p26({r}){const c=r*Math.cos(rad(15)),h=r*Math.sin(rad(15)),cs=[[0,0,r],[2*c,0,r]],poly=[[0,0],[c,h],[2*c,0],[c,-h]];return[region(cs,[poly],v=>v[0]&&v[1]&&v[2]).area/2];},
 p27({u,v,w}){const T=[0,0],P=rot([v,0],45),S=rot([w,0],-45),Q=rot([u,0],225),B=[Q[0],S[1]],s=P[1]-S[1];assert(near(P[1]-S[1],(v+w)/Math.SQRT2),'正方形の高さが合わない');return[area([T,Q,B,S]),area([[0,0],[s,0],[s,s],[0,s]])];},
 p28({r}){return[area([150,120,90,60,30,0].map(d=>rot([r,0],d)))];},
 p31({s}){const R=s/(2*Math.sin(rad(36))),cs=Array.from({length:5},(_,i)=>[...rot([0,R],72*i),s]);return[region(cs,[],v=>v.every(Boolean)).length];},
 p32({r}){const cs=[[0,0,r],[r,0,r],[r/2,-Math.sqrt(3)*r/2,r]];return[region(cs,[],v=>v.filter(Boolean).length===2).area,region(cs,[],v=>(v[0]&&v[1])||(v[2]&&!v[0]&&!v[1])).area];},
 p33({r}){const p=Array.from({length:6},(_,i)=>rot([2*r,0],i*60));return[p.reduce((s,a,i)=>s+dist(a,p[(i+1)%6]),0)+2*r*PI];},
 p34({s}){const R=s/(2*Math.sin(rad(36))),cs=Array.from({length:5},(_,i)=>[...rot([0,R],72*i),s]);return[region(cs,[],v=>v[1]&&v[4]&&!v[2]&&!v[3]).length];},
 p35({r}){const cs=[[0,0,r],[r,0,r],[r/2,Math.sqrt(3)*r/2,r]];const all=cs.reduce(sum=>sum+2*r*PI,0),center=region(cs,[],v=>v.every(Boolean)).length;return[all-center];},
 p36({s}){const r=s/2,cs=[[r,0,r]],tri=[[0,0],[s,0],[r,s*Math.sqrt(3)/2]],half=[[0,0],[s,0],[s,s],[0,s]];return[region(cs,[tri,half],v=>v[2]&&(v[0]!==v[1])).area];},
 p37({r,k}){const p=[[0,0],[2*r,0],[r,Math.sqrt(3)*r]];return[p.reduce((s,a,i)=>s+dist(a,p[(i+1)%3]),0)+2*r*PI+k];},
 p41({r}){return[circleChain(r,[180,150,60,30],[[0,-30],[2,-30]])];},
 p42({r}){return[2*circleChain(r,[150,120,60,30],[[0,-30],[2,-30]])];},
 p43({r}){return[circleChain(r,[157.5,112.5,67.5,22.5],[[0,-45],[2,-45]])];},
 p44({r}){const D=[0,r/2],C=rot([r,0],60),B=rot([r,0],30),A=[r/2,0],p=[D,C,B,A];return[area(p)+r*r/2*(PI/6-Math.sin(rad(30)))-(r/2)**2/2*(PI/2-1)];},
 p45({r}){return[circleChain(r,[90,180,300],[[1,120]])];},
 p46({r,b}){const B=[b-r,0];return[circleChain(r,[B,90,30],[[1,-60]])];},
 p51({r}){ // 円の共通部とすき間を実測し、条件を満たす中心間距離を探索する。
   const f=d=>{const cs=[[0,0,r],[d,0,r]],box=[[0,-r],[d,-r],[d,0],[0,0]];return region(cs,[],v=>v[0]&&v[1]).area-2*region(cs,[box],v=>v[2]&&!v[0]&&!v[1]).area;};
   let l=.5*r,h=1.99*r;for(let i=0;i<42;i++){const m=(l+h)/2;if(f(m)>0)l=m;else h=m;}assert(Math.abs(f((l+h)/2))<1e-6,'面積条件を満たせない');return[(l+h)/2];
 },
 p52({r}){const s=Math.SQRT2*r,cs=[[s/2,s/2,r],[0,0,s],[s/2,0,s/2]],positive=[[0,0],[3*s,0],[3*s,3*s],[0,3*s]],upper=[[-s,0],[3*s,0],[3*s,3*s],[-s,3*s]];return[region(cs,[positive],v=>v[0]&&!v[1]&&v[3]).area,region(cs,[upper],v=>v[0]&&v[1]&&!v[2]&&v[3]).area];},
 p53({a,b,c}){const A=[0,0],B=[c,0],C=[a*a/c,a*b/c],cs=[[C[0]/2,C[1]/2,a/2],[(C[0]+c)/2,C[1]/2,b/2]],polys=[halfplane(A,C,B,c*10),halfplane(C,B,A,c*10),[A,B,C]];return[region(cs,polys,v=>{const l=v[0]&&v[2],r=v[1]&&v[3];return(l&&r)||((l||r)&&!v[4]);}).area];},
 p54({r}){const O=[0,0],A=[0,r],C=rot([r,0],30),B=times(C,.5),D=[C[0],0];const first=r*r*PI/6-area([O,A,B]),second=r*r*PI/12-area([O,C,D]);return[first-second];},
 p55({s}){const r=s/Math.SQRT2,cs=[[0,0,r],[-r,0,s],[r,0,s]];return[region(cs,[],v=>v[0]&&!(v[1]&&v[2])).area];},
 p56({area:a}){const s=Math.sqrt(a),r=dist([0,0],[s/2,s/2])/2,cs=[[s/2,s/2,r],[0,0,r],[s,0,r],[s,s,r],[0,s,r]],poly=[[0,0],[s,0],[s,s],[0,s]];return[region(cs,[poly],v=>v[5]&&!v.slice(0,5).some(Boolean)).area];},
 p57({a,b,c}){const A=[0,0],B=[c,0],C=[a*a/c,a*b/c],cs=[[c/2,0,c/2],[C[0]/2,C[1]/2,a/2],[(C[0]+c)/2,C[1]/2,b/2]],polys=[halfplane(A,C,B,c*10),halfplane(C,B,A,c*10)];return[region(cs,polys,v=>!v[0]&&((v[1]&&!v[3])||(v[2]&&!v[4]))).area];},
 p61({w,h,u,v}){const x=u+(w-u)*.37,y=(h-v)*.43;return[area([[0,y],[x,h],[w,y+v],[x-u,0]])];},
 p62({sum}){const b=sum*.7,a=sum*.3,A=[(b-a)/2,(b+a)/2];assert(near(angle([0,0],A,[b,a]),90),'Aが直角でない');return[area([A,[0,0],[b,0],[b,a]])];},
 p63({a,d}){return[isoAngles(a,d)];},
 p64({l}){const u=l/Math.sqrt(5),ps=[[0,0],[3*u,0],[3*u,2*u],[u,2*u],[u,u],[0,u]];return[area(ps)];},
 p65({s,u,v}){const a=u*.45,i=u-a,e=v*.55,b=v-e;return[area([[0,s-a],[b,0],[s,i],[s-e,s]])];},
 p66({l}){const B=[0,0],D=[l,0],A=intersect(B,ray(B,45),D,ray(D,165)),C=intersect(B,ray(B,255),D,ray(D,195));assert(near(dist(A,B),dist(B,C)),'ABとBCが等しくない');assert(near(angle(B,A,D)+angle(B,C,D),180),'対角が補角でない');return[area([A,B,C,D])];},
 p67({a,d}){return[isoAngles(a,d,true)];},
 p68({l}){ // 展開図の長方形（横4辺・縦1辺）を実際に測る。
   let low=0,high=l;for(let i=0;i<55;i++){const s=(low+high)/2;if(dist([0,0],[4*s,s])>l)high=s;else low=s;}const s=(low+high)/2;return[6*area([[0,0],[s,0],[s,s],[0,s]])];
 },
 p71({h,c,t,a,b}){const A=[0,h],C=[t,0],B=intersect(A,plus(A,rot(minus(C,A),-90)),[-1,0],[1,0]);assert(near(dist(A,C),c),'ACが指定値と違う');const hyp=Math.hypot(a,b),H=[a*a/hyp,0];return[dist(A,B),ratio(H[0],hyp-H[0])];},
 p72({a,b,c}){assert(near(Math.hypot(a,b),c),'直角三角形でない');const s=inscribed(a,b),E=[0,s.k/b],F=[s.k/a,0],D=plus(E,times([a/c,b/c],s.side)),G=plus(F,times([a/c,b/c],s.side));assert(near(dist(E,F),dist(E,D)),'正方形でない');return[dist(E,F)];},
 p73({h,b}){const t=intersect([0,0],[1,2],[0,h],[b,0])[0],D=[t,2*t],C=[b,0],F=[t,0],G=[2*t,t];return[area([D,C,F,G])];},
 p74({a,b}){const P=[0,a],Q=[b,0],R=plus(Q,rot(minus(P,Q),-90)),C=plus(R,rot(minus(P,R),-90));assert(near(angle(P,R,C),90),'PRCが直角でない');return[area([[0,0],[C[0],0],C,[0,C[1]]]),area([C,Q,R])];},
 p75(){const B=[0,0],C=[8,0],A=[4,4*Math.sqrt(3)],D=[4,0],E=[1,Math.sqrt(3)],F=[1,0],ps=[A,B,C,D,E,F],segments=[[A,B],[B,C],[C,A],[A,D],[D,E],[E,F]],base=area([B,E,F]);let count=0;const on=(p,s)=>Math.abs(cross(minus(p,s[0]),minus(s[1],s[0])))<1e-8&&dot(minus(p,s[0]),minus(p,s[1]))<1e-8;const connected=(a,b)=>segments.some(s=>on(a,s)&&on(b,s));for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++){const tri=[ps[i],ps[j],ps[k]],ar=area(tri),ds=[dist(tri[0],tri[1]),dist(tri[1],tri[2]),dist(tri[2],tri[0])].sort((a,b)=>a-b);if(ar>base+1e-8&&connected(tri[0],tri[1])&&connected(tri[1],tri[2])&&connected(tri[2],tri[0])&&near(ds[1]/ds[0],Math.sqrt(3))&&near(ds[2]/ds[0],2))count++;}return[count,dist(B,C)/dist(B,F),area([A,B,C])/base];},
 p76({a,b,c}){const apex=[a*a/c,a*b/c],B=[0,0],C=[c,0];let l=0,h=apex[1];for(let i=0;i<50;i++){const s=(l+h)/2,L=intersect(B,apex,[0,s],[c,s]),R=intersect(C,apex,[0,s],[c,s]);if(R[0]-L[0]>s)l=s;else h=s;}const s=(l+h)/2,R=intersect(C,apex,[0,s],[c,s]);l=0;h=s;for(let i=0;i<50;i++){const q=(l+h)/2,p=[R[0]+q,q];const y=apex[1]*(c-p[0])/(c-apex[0]);if(y>q)l=q;else h=q;}return[((l+h)/2)**2];},
 p77({u,v,t}){const A=[0,u+v],D=[0,u],E=[t,0],F=plus(E,rot(minus(D,E),-90)),G=plus(D,rot(minus(D,E),-90)),C=intersect(A,G,[0,0],[1,0]);return[area([G,C,E,F])];},
 p78({e,f}){const E=[0,e],F=[f,0],D=plus(E,rot(minus(F,E),90));return[area([D,E,F])];},
 p81({s,b,e}){const source=[0,s],target=[b,0],mid=times(plus(source,target),.5),u=rot(minus(target,source),90),E=[0,e],F=intersect(mid,plus(mid,u),[s,0],[s,s]),D=reflect([s,s],E,F),G=intersect(target,D,[s,0],[s,s]);assert(near(reflect(source,E,F)[0],b)&&near(reflect(source,E,F)[1],0),'Aが指定点に重ならない');return[s-F[1],area([E,target,G,F])];},
 p82({w,e}){const q=foldRectangle(w,e);return[ratio(q.F[0],w-q.F[0]),area([[0,0],[w,0],[w,q.h],[0,q.h]])];},
 p83({s,f}){const target=[s/2,s],source=[s,0],F=[s,f],mid=times(plus(source,target),.5),u=rot(minus(target,source),90),E=intersect(mid,plus(mid,u),[0,0],[0,s]),B=reflect([0,0],E,F),G=intersect(B,target,[0,0],[0,s]);assert(near(dist(F,target),f),'CFの長さが違う');assert(near(dist(reflect(source,E,F),target),0),'Cが中点に重ならない');return[E[1],area([E,F,target,G])];},
 p84({a,b,c}){const A=[0,0],B=[a,0],C=[a,b],target=times(C,a/c),mid=times(plus(B,target),.5),u=rot(minus(target,B),90),D=intersect(mid,plus(mid,u),B,C);assert(near(dist(reflect(B,A,D),target),0),'BがCAに重ならない');return[area([target,C,D])];},
 p85({w,e}){const q=foldRectangle(w,e);return[area([[0,0],[w,0],[w,q.h],[0,q.h]])];}
};

// 第9節専用の有理数座標。生成側のQ・交点・解説の式には依存しない。
const fq=(n,d=1)=>{const g=gcd(Math.abs(n),Math.abs(d));return{n:n/g*Math.sign(d),d:Math.abs(d)/g};};
const fa=(a,b)=>fq(a.n*b.d+b.n*a.d,a.d*b.d),fn=a=>fq(-a.n,a.d),fs=(a,b)=>fa(a,fn(b)),fm=(a,b)=>fq(a.n*b.n,a.d*b.d),fd=(a,b)=>fq(a.n*b.d,a.d*b.n),fv=a=>a.n/a.d;
const fp=(x,y)=>[fq(x),fq(y)],fplus=(a,b)=>a.map((v,i)=>fa(v,b[i])),fminus=(a,b)=>a.map((v,i)=>fs(v,b[i])),ftimes=(a,k)=>a.map(v=>fm(v,k));
const fcross=(a,b)=>fs(fm(a[0],b[1]),fm(a[1],b[0]));
function fmeet(a,b,c,d){const u=fminus(b,a),v=fminus(d,c);return fplus(a,ftimes(u,fd(fcross(fminus(c,a),v),fcross(u,v))));}
function farea(ps){const a=ps.reduce((s,p,i)=>fa(s,fcross(p,ps[(i+1)%ps.length])),fq(0));return fq(Math.abs(a.n),2*a.d);}
const fdist=(a,b)=>dist(a.map(fv),b.map(fv));
function fratio(qs){const l=qs.reduce((a,q)=>a*q.d/gcd(a,q.d),1),ns=qs.map(q=>q.n*(l/q.d)),g=ns.reduce((a,n)=>gcd(a,n));return ns.map(n=>n/g);}
function p9points(code,g){
 const {a,b,c,d,s,f,e}=g;
 if(code==='p9a'||code==='p9d'){
   const A=fp(4,13),B=fp(0,0),C=fp(17,0),on=(p,q,n,t)=>fplus(p,ftimes(fminus(q,p),fq(n,t)));
   if(code==='p9a'){
     const D=on(A,B,a,a+b),E=on(A,C,a,a+b),G=on(B,C,c,c+d),F=fmeet(B,A,G,fplus(G,fminus(A,C))),H=fmeet(D,E,F,G);
     return{A,B,C,D,E,F,G,H};
   }
   const D=on(A,B,a,a+b),E=on(B,C,c,c+d),F=fmeet(A,C,D,fplus(D,fminus(C,B))),G=fmeet(A,C,E,fplus(E,fminus(A,B))),H=fmeet(D,F,E,G);
   return{A,B,C,D,E,F,G,H};
 }
 if(code==='p9b'){
   const A=fp(0,s),B=fp(0,0),C=fp(3*s,0),D=fp(3*s,s),E=fp(s,0),F=fp(2*s,0),H=fp(s,s),G=fp(2*s,s);
   return{A,B,C,D,E,F,G,H,I:fmeet(B,D,H,E),J:fmeet(B,D,H,C),K:fmeet(B,D,G,F),L:fmeet(H,C,G,F)};
 }
 if(code==='p9e'){
   const A=fp(0,s),B=fp(0,0),C=fp(4*s,0),D=fp(4*s,s),E=fp(s,0),F=fp(2*s,0),G=fp(3*s,0),J=fp(s,s),I=fp(2*s,s),H=fp(3*s,s);
   return{A,B,C,D,E,F,G,H,I,J,K:fmeet(A,C,J,E),L:fmeet(A,C,I,F),M:fmeet(A,C,E,D),N:fmeet(A,C,H,G),O:fmeet(E,D,I,F),P:fmeet(E,D,H,G)};
 }
 const A=fp(0,a),B=fp(0,0),C=fp(b,0),F=fp(b-f,0),E=fp(b-f+e,0),D=fplus(E,fp(0,d));return{A,B,C,D,E,F,G:fmeet(A,C,F,D)};
}
Object.assign(BOOK,{p9a:[[3,3,4],[27,40]],p9b:[4,1,17.4],p9c:[24/7],p9d:[[2,3,3],[16,27]],p9e:[2,5,480/7],p9f:[7.2]});
for(const code of ['p9a','p9b','p9c','p9d','p9e','p9f'])SOLVE[code]=g=>{
 const p=p9points(code,g),ar=ns=>farea([...ns].map(k=>p[k]));
 // 直線上の区間比は、座標の差をそのまま有理数で比較する。
 if(code==='p9a')return[fratio(['AF','FD','DB'].map(([a,b])=>fs(p[a][1],p[b][1]))),fratio([ar('AFHE'),ar('DBGH')])];
 if(code==='p9d')return[fratio(['AG','GF','FC'].map(([a,b])=>fs(p[a][1],p[b][1]))),fratio([ar('ADHG'),ar('HECF')])];
 if(code==='p9b')return[fdist(p.H,p.I),fdist(p.K,p.L),fv(ar('JIEFL'))];
 if(code==='p9e')return[fdist(p.L,p.O),fdist(p.P,p.N),fv(ar('ILMPH'))];
 return[fv(ar('GFC'))];
};
function verifyP9(p){
 if(!/^p9[a-f]$/.test(p.t))return;
 const f=p.figureAudit?.[0];assert(f,'9節の作図監査がない');const P=f.points,g=p.g,code=p.t;
 const parallel=(a,b,c,d)=>assert(Math.abs(cross(minus(P[b],P[a]),minus(P[d],P[c])))<1e-6,'指定の辺が平行でない');
 const on=(a,b,c)=>assert(Math.abs(cross(minus(P[b],P[a]),minus(P[c],P[a])))<1e-6&&dot(minus(P[b],P[a]),minus(P[b],P[c]))<=1e-6,'指定の線分上に点がない');
 const rat=(a,b,c,d,n,m)=>assert(near(dist(P[a],P[b])/dist(P[c],P[d]),n/m),'図の分割比が条件と異なる');
 if(code==='p9a'){
   for(const k of ['F','D'])on('A',k,'B');on('A','E','C');on('B','G','C');on('D','H','E');on('F','H','G');parallel('A','C','F','G');parallel('B','C','D','E');rat('A','E','E','C',g.a,g.b);rat('B','G','G','C',g.c,g.d);
 }else if(code==='p9d'){
   on('A','D','B');for(const k of ['G','F'])on('A',k,'C');on('B','E','C');on('D','H','F');on('E','H','G');parallel('A','B','G','E');parallel('B','C','D','F');rat('A','D','D','B',g.a,g.b);rat('B','E','E','C',g.c,g.d);
 }else{
   // 条件だけから再構築した全点と、SVGの全点を同じ縮尺で照合。
   const independent=p9points(code,g),base=independent.B.map(fv),z=f.scale;
   for(const [k,q]of Object.entries(independent)){
     const v=q.map(fv);assert(near(P[k][0]-P.B[0],(v[0]-base[0])*z)&&near(P[k][1]-P.B[1],-(v[1]-base[1])*z),'SVGの点が条件から作った交点と異なる: '+k);
   }
   if(code==='p9c'||code==='p9f'){
     assert(near(angle(P.A,P.B,P.C),90)&&near(angle(P.D,P.E,P.F),90),'直角条件が崩れた');
     const equal=code==='p9c'?['DE','EF']:['AB','BC'];rat(...equal[0],...equal[1],1,1);
     assert(/fill="#ddd"/.test(p.fig),'三角形のかげがない');
   }
 }
 if(p.s!==0){
   if(['p9a','p9d'].includes(code))assert([g.a,g.b,g.c,g.d].every(n=>Number.isInteger(n)&&n>=1&&n<=12)&&g.a+g.b<=20&&g.c+g.d<=20,'与える比が大きい');
   else assert(Object.values(g).every(Number.isInteger),'長さの条件が整数でない');
   if(['p9c','p9f'].includes(code))for(const m of p.steps.join(' ').matchAll(/\d+(?:：\d+)+/g)){const ns=m[0].split('：').map(Number);assert(ns.every(n=>n<=12)&&ns.reduce((a,b)=>a+b,0)<=20,'連比が大きい');}
 }
 assert(p.subs.every(s=>!Array.isArray(s.v)||s.v.reduce((a,n)=>gcd(a,n))===1),'比が最簡でない');
}
// 10〜16節の独立作図。座標・交点・多角形の面積は検算側の有理数演算だけで求める。
const NPOINT={},NSOLVE={},NLIMIT={p10a:[20,0],p10d:[4,3]};
const flerp=(a,b,n,d=1)=>fplus(a,ftimes(fminus(b,a),fq(n,d)));
const ftriangle=()=>({A:fp(7,17),B:fp(0,0),C:fp(20,0)});
const far=(p,ns)=>farea([...ns].map(k=>p[k]));
const fscaleArea=(p,target,known,value)=>fv(fm(fd(far(p,target),far(p,known)),fq(value)));
const frline=(p,pairs)=>fratio(pairs.map(([a,b])=>{const v=fs(p[a][1],p[b][1]);return fq(Math.abs(v.n),v.d);}));
for(const code of ['p10a','p10d']){
 NPOINT[code]=g=>{const {a,b,c,d,e,f}=g,p=ftriangle();
  if(code==='p10a'){p.D=flerp(p.B,p.C,a,a+b);p.E=flerp(p.A,p.C,c,c+d);p.F=flerp(p.A,p.D,e,e+f);}
  else{p.D=flerp(p.A,p.B,a,a+b);p.E=flerp(p.C,p.D,c,c+d);p.F=flerp(p.B,p.E,e,e+f);}return p;};
 NSOLVE[code]=g=>{const p=NPOINT[code](g),known=code==='p10a'?'AEF':'CEF';return[fv(fd(far(p,known),far(p,'ABC'))),fscaleArea(p,'ADC',known,g.area)];};
}
NPOINT.p10b=({a,b,c,d,e})=>{const p=ftriangle(),all=a+b+c+d+e,bg=all-e,bf=bg-d;
 p.G=flerp(p.B,p.C,bg,all);p.E=flerp(p.B,p.G,a+b,bf);p.F=flerp(p.B,p.A,bf,bg);p.D=flerp(p.B,p.F,a,a+b);return p;};
NSOLVE.p10b=g=>{const p=NPOINT.p10b(g);return[frline(p,['AF','FD']),fratio(['BE','EG','GC'].map(([a,b])=>fs(p[b][0],p[a][0])))];};
NPOINT.p10c=({a,b,c})=>{const p={A:fp(3,11),B:fp(0,0),C:fp(a+b+c,0),D:fp(a+b+c+3,11)};p.F=fp(2*a,0);p.G=fp(2*a+b,0);p.E=fplus(p.A,fp(b,0));return p;};
NSOLVE.p10c=g=>{const p=NPOINT.p10c(g);return[fratio(['BF','FG','GC'].map(([a,b])=>fs(p[b][0],p[a][0])))];};
NPOINT.p10e=({a,b,c,d})=>{const p=ftriangle(),total=a+b+c+d;p.E=flerp(p.B,p.A,b+c+d,total);p.D=flerp(p.B,p.E,d,c+d);p.F=flerp(p.B,p.C,c+d,b+c+d);return p;};
NSOLVE.p10e=g=>{const p=NPOINT.p10e(g);return[frline(p,['DB','ED','AE'])];};
NPOINT.p10f=({l})=>{ // 等面積からBCを仮に24とし、図を作ってGHが指定値になるよう全体を拡大。
 const p={A:fp(18,20),B:fp(0,0),C:fp(24,0),F:fp(7.5,0),G:fp(15,0),H:fp(20,0),E:fp(4.8,16/3),D:fp(7.2,8)};
 for(const k of Object.keys(p))p[k]=ftimes(p[k],fq(l,5));return p;};
NSOLVE.p10f=g=>{const p=NPOINT.p10f(g);return[fdist(p.H,p.C)];};
NPOINT.p10g=({u,v,p})=>({A:fp(v-u,20),B:fp(0,0),C:fp(2*v,0),D:fp(v+u,20),P:fp(v-u+2*p,20),Q:fp(2*p,0)});
NSOLVE.p10g=g=>{const p=NPOINT.p10g(g),whole=far(p,'ABCD');const find=target=>{let lo=0,hi=g.u;for(let i=0;i<55;i++){const t=(lo+hi)/2,P=[(g.v-g.u)/2+t,10],Q=[t,0],ar=area([[(g.v-g.u)/2,10],[0,0],Q,P]),all=(g.u+g.v)*5;if(ar/all>target)hi=t;else lo=t;}return(lo+hi)/2;};return[fratio([far(p,'ABQP'),far(p,'PQCD')]),find(.5),find(g.a/(g.a+g.b))];};
Object.assign(BOOK,{p10a:[3/20,50],p10b:[[1,1],[1,1,1]],p10c:[[3,2,1]],p10d:[1/4,125/3],p10e:[[36,27,7]],p10f:[1.6],p10g:[[1,2],12,15]});
Object.assign(SOLVE,NSOLVE);
NPOINT.p11a=({a,b,c,d,e,f,area:known,small})=>{const p=ftriangle();p.D=flerp(p.A,p.B,a,a+b);p.E=flerp(p.B,p.C,c,c+d);p.F=flerp(p.A,p.C,f,e+f);const whole=fd(fq(known),fd(far(p,'CEF'),far(p,'ABC'))),ag=fd(fq(small),fm(whole,fq(a,a+b)));p.G=flerp(p.A,p.C,ag.n,ag.d);return p;};
NSOLVE.p11a=g=>{const p=NPOINT.p11a(g);return[fscaleArea(p,'ABC','CEF',g.area),frline(p,['AG','GF'])];};
NPOINT.p11b=({a,b,c})=>{const p=ftriangle();p.D=fplus(p.A,ftimes(fminus(p.A,p.C),fq(a)));p.E=fplus(p.B,ftimes(fminus(p.B,p.A),fq(b)));p.F=fplus(p.C,ftimes(fminus(p.C,p.B),fq(c)));return p;};
NSOLVE.p11b=g=>{const p=NPOINT.p11b(g);return[fv(fd(far(p,'ADE'),far(p,'ABC'))),fscaleArea(p,'ADE','DEF',g.area)];};
NPOINT.p11c=({a,b,u,v})=>{const p={A:fp(0,1),B:fp(0,0),C:fp(1,0),D:fp(1,1),E:[fq(a,a+b),fq(1)]};const whole=fd(fq(u),far(p,'ABE'));p.F=[fq(1),fd(fq(2*v),whole)];return p;};
NSOLVE.p11c=g=>{const p=NPOINT.p11c(g);return[frline(p,['DF','FC']),fscaleArea(p,'EBF','ABE',g.u)];};
NPOINT.p11d=g=>{const {a,b,c,d}=g,A=fp(0,a),B=fp(0,0),C=fp(b,0),D=fp(0,a-d);const p={A,B,C,D},fraction=fd(far(p,'ABC'),fm(far(p,'DBC'),fq(1)));const t=fq(a,2*d);p.E=flerp(A,C,t.n,t.d);return p;};
NSOLVE.p11d=g=>{const p=NPOINT.p11d(g),D=fp(0,g.a-g.e);let lo=0,hi=1;for(let i=0;i<55;i++){const t=(lo+hi)/2,E=[g.b*t,g.a*(1-t)];if(area([[0,g.a],D.map(fv),E])/area([[0,g.a],[0,0],[g.b,0]])>g.u/(g.u+g.v))hi=t;else lo=t;}return[fdist(p.E,p.C),Math.hypot(g.a,g.b)*(lo+hi)/2];};
NPOINT.p11e=({a,b,c})=>{const p=ftriangle();p.D=flerp(p.B,p.A,a);p.E=flerp(p.C,p.B,b);p.F=flerp(p.A,p.C,c);return p;};
NSOLVE.p11e=g=>{const p=NPOINT.p11e(g);return[fv(fd(far(p,'CEF'),far(p,'ABC'))),fv(fd(far(p,'ABC'),far(p,'DEF')))];};
NPOINT.p11f=({a,b,u,v})=>{const p={A:fp(0,1),B:fp(0,0),C:fp(1,0),D:fp(1,1),E:[fq(0),fq(b,a+b)]};const scale=fd(fq(u),far(p,'AED'));p.F=[fd(fd(fq(2*v),scale),p.E[1]),fq(0)];return p;};
NSOLVE.p11f=g=>{const p=NPOINT.p11f(g);return[fratio(['BF','FC'].map(([a,b])=>fs(p[b][0],p[a][0]))),fscaleArea(p,'EFD','AED',g.u)];};
Object.assign(BOOK,{p11a:[80,[1,1]],p11b:[9,15],p11c:[[9,7],46.5],p11d:[2.5,8],p11e:[12,1/30],p11f:[[2,3],37]});
NLIMIT.p11e=[0,30];Object.assign(SOLVE,NSOLVE);

NPOINT.p12a=({a,b,c,d})=>{const p=ftriangle();p.D=flerp(p.A,p.C,a,a+b);p.F=flerp(p.B,p.D,c,c+d);p.E=fmeet(p.A,p.F,p.B,p.C);return p;};
NSOLVE.p12a=g=>{const p=NPOINT.p12a(g);return[fratio(['BE','EC'].map(([a,b])=>fs(p[b][0],p[a][0]))),fv(fd(far(p,'BEF'),far(p,'ABC')))];};
NPOINT.p12b=({a,b,c,u,v})=>{const p=ftriangle();p.D=flerp(p.A,p.B,a,a+b+c);p.E=flerp(p.A,p.B,a+b,a+b+c);p.F=flerp(p.B,p.C,u,u+v);p.G=fmeet(p.A,p.F,p.D,p.C);p.H=fmeet(p.A,p.F,p.E,p.C);return p;};
NSOLVE.p12b=g=>{const p=NPOINT.p12b(g);return[fdist(p.G,p.H)/fdist(p.A,p.F)*g.l];};
NPOINT.p12c=({a,b,u,v})=>{const p=ftriangle();p.E=flerp(p.A,p.C,a,a+b);const D=flerp(p.B,p.C,a*v,b*u);p.G=fmeet(p.A,D,p.B,p.E);p.D=fmeet(p.A,p.G,p.B,p.C);p.F=fmeet(p.C,p.G,p.A,p.B);return p;};
NSOLVE.p12c=g=>{const p=NPOINT.p12c(g);return[fratio(['BD','DC'].map(([a,b])=>fs(p[b][0],p[a][0]))),fscaleArea(p,'AFG','ABC',g.area)];};
NPOINT.p12d=({a,b})=>{const p=ftriangle();p.D=flerp(p.A,p.B,1,2);p.E=flerp(p.B,p.C,a+b,a);p.F=fmeet(p.D,p.E,p.A,p.C);return p;};
NSOLVE.p12d=g=>{const p=NPOINT.p12d(g);return[frline(p,['AF','FC']),fscaleArea(p,'CEF','ABC',g.area)];};
NPOINT.p12e=({a,b,c,u,v})=>{const p=ftriangle();p.D=flerp(p.B,p.C,u,u+v);p.F=flerp(p.A,p.C,a,a+b+c);p.E=flerp(p.A,p.C,a+b,a+b+c);p.G=fmeet(p.A,p.D,p.B,p.F);p.H=fmeet(p.A,p.D,p.B,p.E);return p;};
NSOLVE.p12e=g=>{const p=NPOINT.p12e(g);return[frline(p,['AG','GH','HD'])];};
Object.assign(BOOK,{p12a:[[1,2],1/12],p12b:[4.5],p12c:[[1,2],8],p12d:[[5,2],40],p12e:[[21,9,5]]});NLIMIT.p12a=[0,12];Object.assign(SOLVE,NSOLVE);

const fquad=()=>({A:fp(3,10),B:fp(0,0),C:fp(18,0),D:fp(21,10)});
NPOINT.p13a=({a,b})=>{const p=fquad();p.E=flerp(p.A,p.D,a,a+b);p.F=fmeet(p.A,p.C,p.B,p.D);p.G=fmeet(p.E,p.C,p.B,p.D);return p;};
NSOLVE.p13a=g=>{const p=NPOINT.p13a(g);return[frline(p,['FB','GF','DG']),fratio([far(p,'EGD'),far(p,'FGC')]),fv(fd(far(p,'AFGE'),far(p,'ABCD')))];};
NPOINT.p13b=({a,b})=>{const p={A:fp(3,12),B:fp(0,0),C:fp(5*b,0),D:fp(3+5*a,12)};p.G=flerp(p.A,p.D,1,2);p.E=fmeet(p.A,p.C,p.B,p.D);p.F=fmeet(p.G,p.C,p.B,p.D);return p;};
NSOLVE.p13b=g=>{const p=NPOINT.p13b(g);return[fratio([fs(p.D[1],p.B[1]),fs(p.F[1],p.E[1])]),fratio([far(p,'EBC'),far(p,'EFGA')])];};
function gridCoordinates(w,h,kind){
 const p={A:fp(0,h),B:fp(0,0),C:fp(w,0),D:fp(w,h)};
 if(kind===3){p.E=[fq(0),fq(h,3)];p.F=[fq(2*w,3),fq(0)];p.G=[fq(w),fq(2*h,3)];p.H=[fq(w,3),fq(h)];p.P=fmeet(p.A,p.G,p.B,p.H);p.Q=fmeet(p.E,p.C,p.B,p.H);p.R=fmeet(p.E,p.C,p.F,p.D);p.S=fmeet(p.A,p.G,p.F,p.D);}
 else{p.E=[fq(0),fq(2*h,3)];p.F=[fq(w,4),fq(0)];p.G=[fq(w),fq(h,3)];p.H=[fq(3*w,4),fq(h)];p.P=fmeet(p.A,p.F,p.E,p.D);p.Q=fmeet(p.A,p.F,p.B,p.G);p.R=fmeet(p.H,p.C,p.B,p.G);p.S=fmeet(p.H,p.C,p.E,p.D);}return p;
}
NPOINT.p13c=({w,h})=>gridCoordinates(w,h,4);NSOLVE.p13c=g=>[fv(far(NPOINT.p13c(g),'PQRS'))];
NPOINT.p13d=({a,b,p,q})=>{const P={A:fp(0,12),B:fp(0,0),C:fp(18,0),D:fp(18,12)};P.E=flerp(P.A,P.B,a,a+b);P.F=flerp(P.A,P.D,p,p+q);P.G=fmeet(P.F,P.C,P.B,P.D);P.H=fmeet(P.E,P.C,P.B,P.D);return P;};
NSOLVE.p13d=g=>{const p=NPOINT.p13d(g);return[fscaleArea(p,'GBC','ABCD',g.area),frline(p,['HB','GH','DG']),fscaleArea(p,'AEHGF','ABCD',g.area)];};
NPOINT.p13e=({m,n})=>{const p=fquad();p.F=fmeet(p.A,p.C,p.B,p.D);p.E=flerp(p.A,p.C,n-4*m,2*n);p.G=fmeet(p.B,p.E,p.A,p.D);return p;};
NSOLVE.p13e=g=>{const p=NPOINT.p13e(g);assert(near(fv(fd(far(p,'BEF'),far(p,'ABCD'))),g.m/g.n),'作図の面積条件が異なる');return[frline(p,['AE','EC']),fratio(['AG','GD'].map(([a,b])=>fs(p[b][0],p[a][0])))];};
NPOINT.p13f=({s})=>gridCoordinates(s,s,3);NSOLVE.p13f=g=>[fv(far(NPOINT.p13f(g),'PQRS'))];
NPOINT.p13g=({a,b,p,q})=>{const P={A:fp(3,12),B:fp(0,0),C:fp(5*b,0),D:fp(3+5*a,12)};P.E=flerp(P.A,P.D,p,p+q);P.F=fmeet(P.B,P.E,P.A,P.C);P.G=fmeet(P.B,P.D,P.A,P.C);return P;};
NSOLVE.p13g=g=>{const p=NPOINT.p13g(g);return[fratio([far(p,'GBC'),far(p,'EFGD')])];};
Object.assign(BOOK,{p13a:[[5,1,4],[8,3],7/60],p13b:[[20,3],[36,11]],p13c:[54],p13d:[10,[6,4,5],8.5],p13e:[[8,11],[8,3]],p13f:[40],p13g:[[40,19]]});NLIMIT.p13a=[0,0,60];Object.assign(SOLVE,NSOLVE);

for(const code of ['p14a','p14c'])NPOINT[code]=({u,v,a,b})=>{const p={A:fp(3,12),B:fp(0,0),C:fp(v,0),D:fp(3+u,12)};p.E=flerp(p.A,p.B,a,a+b);p.F=flerp(p.D,p.C,a,a+b);return p;};
NSOLVE.p14a=g=>{const p=NPOINT.p14a(g);const ef=fdist(p.E,p.F),fraction=fv(fd(far(p,'AEFD'),far(p,'ABCD')));let lo=0,hi=1;for(let i=0;i<55;i++){const t=(lo+hi)/2,e=plus(times(p.A.map(fv),1-t),times(p.B.map(fv),t)),f=plus(times(p.D.map(fv),1-t),times(p.C.map(fv),t));if(dist(e,f)>g.k)hi=t;else lo=t;}const t=(lo+hi)/2;return[ef,fraction,ratio(t,1-t)];};
NSOLVE.p14c=g=>{const p=NPOINT.p14c(g);return[fdist(p.E,p.F),fratio([far(p,'AEFD'),far(p,'EBCF')])];};
NPOINT.p14b=({a,b,p,q})=>{const P={A:fp(0,12),B:fp(0,0),C:fp(18,0),D:fp(18,12)};P.E=flerp(P.A,P.B,a,a+b);P.F=flerp(P.A,P.D,p,p+q);P.G=fmeet(P.E,P.C,P.B,P.F);return P;};
NSOLVE.p14b=g=>{const p=NPOINT.p14b(g);return[frline(p,['EG','GC']),fscaleArea(p,'FGCD','ABCD',g.area)];};
NPOINT.p14d=()=>{const p={A:fp(0,3),B:fp(0,0),C:fp(3,0),D:fp(3,3),E:fp(0,2),F:fp(0,1),G:fp(2,0),H:fp(3,2)};p.I=fmeet(p.E,p.G,p.F,p.H);return p;};
NSOLVE.p14d=()=>{const p=NPOINT.p14d();return[fv(fd(far(p,'BFIG'),far(p,'ABCD')))];};
NPOINT.p14e=({p,q})=>{const P={A:fp(0,12),B:fp(0,0),C:fp(18,0),D:fp(18,12)};P.E=flerp(P.D,P.C,1,2);P.F=flerp(P.A,P.D,p,p+q);P.G=fmeet(P.A,P.E,P.B,P.F);return P;};
NSOLVE.p14e=g=>{const p=NPOINT.p14e(g);return[fratio([far(p,'FGED'),far(p,'ABG')])];};
Object.assign(BOOK,{p14a:[8,28/45,[2,3]],p14b:[[3,8],19.5],p14c:[14,[5,4]],p14d:[13/72],p14e:[[13,24]]});NLIMIT.p14a=[0,45,0];NLIMIT.p14d=[72];Object.assign(SOLVE,NSOLVE);

function fhex(flat=false){return flat?{A:fp(-1,1),B:fp(-2,0),C:fp(-1,-1),D:fp(1,-1),E:fp(2,0),F:fp(1,1)}:{A:fp(0,2),B:fp(-1,1),C:fp(-1,-1),D:fp(0,-2),E:fp(1,-1),F:fp(1,1)};}
NPOINT.p15a=({s,a})=>{const p=fhex();p.P=flerp(p.B,p.C,a,s);return p;};
NSOLVE.p15a=g=>{const p=NPOINT.p15a(g),q=fhex(),r=fhex();q.P=flerp(q.C,q.D,g.b,g.s);q.Q=flerp(q.F,q.E,g.b,g.s);r.P=flerp(r.C,r.D,g.c,g.s);r.Q=flerp(r.D,r.E,g.d,g.s);return[fv(fd(far(p,'PFD'),far(p,'ABCDEF'))),fv(fd(far(q,'PDEQ'),far(q,'ABCDEF'))),fv(fd(far(r,'APQ'),far(r,'ABCDEF')))];};
function fEqui(g){const ba=g.ba,af=g.af,fe=g.fe,ed=g.ed??af+ba-g.dc,dc=g.dc??af+ba-ed,cb=fe+ed-ba,p={A:fp(0,0),F:fp(2*af,0)};p.E=fplus(p.F,fp(fe,-fe));p.D=fplus(p.E,fp(-ed,-ed));p.C=fplus(p.D,fp(-2*dc,0));p.B=fplus(p.C,fp(-cb,cb));return p;}
NPOINT.p15b=fEqui;NSOLVE.p15b=g=>{const p=fEqui(g);return[fv(fs(p.D[0],p.C[0]))/2,fv(fs(p.B[1],p.C[1]))];};
NPOINT.p15c=()=>{const p=fhex();p.P=flerp(p.B,p.C,1,3);p.Q=flerp(p.B,p.C,2,3);p.R=flerp(p.F,p.E,1,2);return p;};
NSOLVE.p15c=g=>{const p=NPOINT.p15c(),q=fhex();q.P=flerp(q.C,q.D,2,3);q.R=flerp(q.F,q.E,1,2);return[fscaleArea(p,'PFRQ','ABCDEF',g.area),fscaleArea(q,'BPR','ABCDEF',g.area)];};
NPOINT.p15d=()=>{const p=fhex(),ns='ABCDEF';[...ns].forEach((a,i)=>p['GHIJKL'[i]]=flerp(p[a],p[ns[(i+1)%6]],1,2));return p;};
NSOLVE.p15d=()=>{const p=NPOINT.p15d();return[fv(fd(far(p,'GHIJKL'),far(p,'ABCDEF'))),fv(fd(far(p,'GIK'),far(p,'ABCDEF')))];};
NPOINT.p15e=({s,a,c,d})=>{const p=fhex(true);p.P=flerp(p.A,p.B,a,s);p.Q=flerp(p.C,p.D,c,s);p.R=flerp(p.E,p.F,d,s);return p;};
NSOLVE.p15e=g=>{const p=NPOINT.p15e(g);return[fv(fd(far(p,'PQR'),far(p,'ABCDEF')))];};
NPOINT.p15f=fEqui;NSOLVE.p15f=g=>{const p=fEqui(g);return[fv(fs(p.B[1],p.C[1])),fv(far(p,'ABCDEF'))];};
Object.assign(BOOK,{p15a:[11/24,3/32,17/48],p15b:[9,2],p15c:[10,14],p15d:[3/4,3/8],p15e:[37/96],p15f:[9,342]});NLIMIT.p15a=[24,32,48];NLIMIT.p15d=[4,8];NLIMIT.p15e=[96];Object.assign(SOLVE,NSOLVE);

// 影は光源・人の先端を通る直線と地面の交点を直接測る。
function groundHit(light,top){return intersect(light,top,[0,0],[1,0]);}
function searchDistance(fn,target,lo=0,hi=10000){for(let i=0;i<60;i++){const m=(lo+hi)/2;if(fn(m)>target)hi=m;else lo=m;}return(lo+hi)/2;}
NSOLVE.p16a=g=>{const {a,b,h,l}=g,x=searchDistance(x=>groundHit([0,a],[x,h])[0]-x,l),L=searchDistance(L=>x-groundHit([L,b],[x,h])[0],l,x);return[L];};
NPOINT.p16a=g=>{const L=NSOLVE.p16a(g)[0],x=searchDistance(x=>groundHit([0,g.a],[x,g.h])[0]-x,g.l);return{A:fp(0,0),B:fp(L,0),C:fp(0,g.a),E:fp(L,g.b),H:fp(x,0),G:fp(x,g.h),F:fp(x-g.l,0),D:fp(x+g.l,0)};};
NSOLVE.p16b=g=>{const ray=[g.s,-g.b],p=[g.w+g.p,g.r],q=[g.w+g.t+g.q,2*g.r],pole=(point)=>intersect(point,plus(point,ray),[0,0],[0,1])[1];return[pole(p)/100,pole(q)/100];};
NPOINT.p16b=g=>({A:fp(0,NSOLVE.p16b(g)[0]*100),B:fp(0,0),K:fp(g.w,0),L:fp(g.w,g.r),M:fp(g.w+g.t,g.r),N:fp(g.w+g.t,2*g.r),P:fp(g.w+g.p,g.r),Q:fp(g.w+g.t+g.q,2*g.r),U:fp(g.w+g.t+g.q+g.t/3,2*g.r)});
NSOLVE.p16c=g=>{const end=(h,t)=>groundHit([0,g.H],[g.v*t,h])[0],shadow=(h,t)=>end(h,t)-g.v*t,second=searchDistance(t=>shadow(g.b,t),g.q),last=searchDistance(t=>end(g.a,t)-end(g.b,t+g.delay),0);return[shadow(g.a,g.t),second,last];};
NPOINT.p16c=g=>{const x=g.v*g.t,tip=groundHit([0,g.H],[x,g.a])[0];return{A:fp(0,0),C:fp(0,g.H),H:fp(x,0),G:fp(x,g.a),D:fp(tip,0)};};
NSOLVE.p16d=g=>{const sum=x=>groundHit([0,g.a],[x,g.h])[0]-groundHit([g.L,g.b],[x,g.h])[0];let lo=0,hi=g.L;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(sum(m)>g.S)hi=m;else lo=m;}return[(lo+hi)/2];};
NPOINT.p16d=g=>{const x=NSOLVE.p16d(g)[0];return{A:fp(0,0),B:fp(g.L,0),C:fp(0,g.a),E:fp(g.L,g.b),H:fp(x,0),G:fp(x,g.h),F:fp(groundHit([g.L,g.b],[x,g.h])[0],0),D:fp(groundHit([0,g.a],[x,g.h])[0],0)};};
for(const code of ['p16e','p16f']){
 NSOLVE[code]=g=>{const x=g.u*g.t,front=groundHit([0,g.H],[x,g.a])[0],back=groundHit([g.L,g.H],[x,g.a])[0],when=searchDistance(t=>groundHit([0,g.H],[g.u*t,g.a])[0]-groundHit([g.L,g.H],[g.L-g.v*t,g.b])[0],0);return[front-back,when];};
 NPOINT[code]=g=>{const x=g.u*g.t,y=g.L-g.v*g.t;return{A:fp(0,0),B:fp(g.L,0),C:fp(0,g.H),E:fp(g.L,g.H),J:fp(x,0),K:fp(x,g.a),M:fp(y,0),N:fp(y,g.b),F:fp(groundHit([g.L,g.H],[x,g.a])[0],0),D:fp(groundHit([0,g.H],[x,g.a])[0],0),R:fp(groundHit([g.L,g.H],[y,g.b])[0],0)};};
}
Object.assign(BOOK,{p16a:[24],p16b:[1.2,1.8],p16c:[2,12,45],p16d:[18],p16e:[22,9],p16f:[44,9]});Object.assign(SOLVE,NSOLVE);

const NFIGURES={
 p11d:g=>{const p=NPOINT.p11d(g),q={A:fp(0,g.a),B:fp(0,0),C:fp(g.b,0),D:fp(0,g.a-g.e)};const t=fq(g.a*g.u,g.e*(g.u+g.v));q.E=flerp(q.A,q.C,t.n,t.d);return[p,q];},
 p15a:g=>{const p=NPOINT.p15a(g),q=fhex(),r=fhex();q.P=flerp(q.C,q.D,g.b,g.s);q.Q=flerp(q.F,q.E,g.b,g.s);r.P=flerp(r.C,r.D,g.c,g.s);r.Q=flerp(r.D,r.E,g.d,g.s);return[p,q,r];},
 p15c:g=>{const p=NPOINT.p15c(g),q=fhex();q.P=flerp(q.C,q.D,2,3);q.R=flerp(q.F,q.E,1,2);return[p,q];},
 p15d:g=>{const p=NPOINT.p15d(g),q=fhex();q.P=flerp(q.A,q.B,1,2);q.Q=flerp(q.C,q.D,1,2);q.R=flerp(q.E,q.F,1,2);return[p,q];},

 p16c:g=>{const p=NPOINT.p16c(g),x=g.q*(g.H-g.b)/g.b;return[p,{A:fp(0,0),C:fp(0,g.H),H:fp(x,0),G:fp(x,g.b),D:fp(groundHit([0,g.H],[x,g.b])[0],0)}];}
};

function verifyNew(p){
 const code=p.t,limits=NLIMIT[code]||[],short=n=>Math.abs(n*100-Math.round(n*100))<1e-7;
 assert(p.fig?.includes('<svg')&&!/NaN|undefined|Infinity/.test(p.fig),'新しい図がないか座標が不正');
 const g=p.g,expected={p10f:[g.l],p10g:[g.u,g.v],p12b:[g.l],p13c:[g.w,g.h],p13f:[g.s],p14a:[g.u,g.v],p14c:[g.u,g.v],p15a:[g.a,g.s-g.a,g.b,g.s-g.b,g.c,g.s-g.c,g.d,g.s-g.d],p15b:[g.ba,g.af,g.fe,g.ed],p15d:[g.s/2],p15e:[g.a,g.c,g.d],p15f:[g.ba,g.dc,g.fe,g.af]};
 for(const n of expected[code]||[])assert(p.fig.includes(`${Math.round(n*1e8)/1e8}cm`),'図のcmの条件が欠けるか数が異なる');
 const metres={p16a:[g.a,g.b,g.h],p16b:[g.w/100],p16c:[g.H,g.a,g.b],p16d:[g.a,g.b,g.S],p16e:[g.H,g.L],p16f:[g.H,g.L]};
 for(const n of metres[code]||[])assert(p.fig.includes(`${Math.round(n*1e8)/1e8}m`),'図のmの条件が欠けるか数が異なる');
 if(code==='p10e')for(const k of ['x','y','z'])assert(p.fig.includes(`>${k}</text>`),'線分の記号がない');
 if(['p13c','p13e','p13f','p14d','p15a','p15c','p15d','p15e'].includes(code))assert(p.fig.includes('fill="#ddd"'),'原本のかげがない');
 if(['p16e','p16f'].includes(code)){
  assert((p.fig.match(/<svg/g)||[]).length===1,'影の全体図が1枚でない');
  if(p.s!==0)assert(!p.subs.every((s,i)=>near(s.v,BOOK[code][i])),'原本と同じ答えの組を数値替えに再採用した');
  const f=p.figureAudit[0],P=f.points;assert(P.A[0]<P.J[0]&&P.J[0]<P.M[0]&&P.M[0]<P.B[0],'2人の位置が街灯の間にない');
 }
 if(code==='p16f')for(const t of ['㋐','㋑','井上君','田中さん'])assert(p.fig.includes(t),'街灯または人の記号がない');

 p.subs.forEach((s,i)=>{
  if(Array.isArray(s.v)){assert(s.v.every(n=>Number.isInteger(n)&&n>0&&n<=99)&&s.v.reduce((a,b)=>gcd(a,b))===1,'比が最簡の2けた整数でない');assert(s.a===s.v.join('：'),'比の表示が違う');}
  else{const limit=limits[i]||0;let fraction=false;for(let d=1;d<=limit;d++)if(near(s.v*d,Math.round(s.v*d)))fraction=true;
   assert(s.v>0&&Number.isFinite(s.v)&&(short(s.v)||fraction),'この小問では許されない答えの分数・小数');
   if(s.a.includes('class="fr"')){const m=/^(\d*)<span class="fr"><span class="nu">(\d+)<\/span><span class="de">(\d+)<\/span><\/span>/.exec(s.a);assert(m&&limit&&+m[3]<=limit&&near(+(m[1]||0)+m[2]/m[3],s.v)&&(!short(s.v)||['p15a','p15d','p15e'].includes(code)),'この小問の分数表示が不正');}
   else assert(near(parseFloat(s.a),s.v),'答えの表示と値が異なる');
  }
 });
 for(const f of p.figureAudit||[]){
   assert(f.width>=210&&f.width<=380,'新しい図幅が範囲外');
   for(const l of f.lengths){const delta=minus(f.points[l.a],f.points[l.b]);assert(near(Math.hypot(delta[0]/f.scale,delta[1]/(f.yScale||f.scale)),l.value),'寸法と描いた辺が異なる');}
   for(const [i,l]of f.labels.entries()){const a=l.box;assert(a[0]>=1&&a[1]>=1&&a[0]+a[2]<=f.width-1&&a[1]+a[3]<=179,'図の文字が枠外');for(const m of f.labels.slice(i+1)){const b=m.box;assert(Math.min(a[0]+a[2],b[0]+b[2])<=Math.max(a[0],b[0])||Math.min(a[1]+a[3],b[1]+b[3])<=Math.max(a[1],b[1]),'図の文字が重なる');}}
   for(const a of f.angles)if(a.text.endsWith('°'))assert(near(angle(f.points[a.a],f.points[a.v],f.points[a.b]),parseFloat(a.text)),'表示角が不正');
 }
 // 独立座標と全SVGを、共通する3点を基準に対応させる。複数図も各図を別に調べる。
 const models=NFIGURES[code]?.(p.g)||[NPOINT[code]?.(p.g)];
 for(const [i,q]of models.entries()){
  const f=p.figureAudit?.[i];if(!q||!f)continue;
  const independent=Object.fromEntries(Object.entries(q).map(([k,v])=>[k,v.map(fv)])),P=f.points,keys=Object.keys(independent).filter(k=>P[k]);let basis;
  for(let a=0;a<keys.length&&!basis;a++)for(let b=a+1;b<keys.length&&!basis;b++)for(let c=b+1;c<keys.length;c++)if(Math.abs(cross(minus(independent[keys[b]],independent[keys[a]]),minus(independent[keys[c]],independent[keys[a]])))>1e-8){basis=[keys[a],keys[b],keys[c]];break;}
  assert(basis,'独立作図の基準3点がない');
  const [o,aa,bb]=basis,origin=independent[o],u=minus(independent[aa],origin),v=minus(independent[bb],origin),den=cross(u,v),U=minus(P[aa],P[o]),V=minus(P[bb],P[o]);
  for(const [k,x]of Object.entries(independent)){if(!P[k])continue;const r=minus(x,origin),a=cross(r,v)/den,b=cross(u,r)/den,w=plus(P[o],plus(times(U,a),times(V,b)));assert(dist(w,P[k])<1e-6,'図の交点・分割比が条件と異なる: '+k);}
  if(/^p15/.test(code)){
   const ns='ABCDEF';for(let j=0;j<6;j++)assert(near(angle(P[ns[(j+5)%6]],P[ns[j]],P[ns[(j+1)%6]]),120),'六角形の内角が120°でない');
   if(!['p15b','p15f'].includes(code)){const lengths=[...ns].map((k,j)=>dist(P[k],P[ns[(j+1)%6]]));assert(lengths.every(x=>near(x,lengths[0])),'正六角形の辺が等しくない');}
  }
 }

}

function halfplane(a,b,point,L){const d=times(minus(b,a),L/dist(a,b)),n=times([-d[1],d[0]],Math.sign(cross(d,minus(point,a))));return[minus(a,d),plus(a,d),plus(plus(a,d),n),plus(minus(a,d),n)];}
function polygonAngles(ps){return ps.reduce((s,p,i)=>s+angle(ps[(i+ps.length-1)%ps.length],p,ps[(i+1)%ps.length]),0);}
function inscribed(a,b){let l=0,h=Math.min(a,b);for(let i=0;i<55;i++){const side=(l+h)/2,k=a*b-Math.hypot(a,b)*side;if(dist([0,k/b],[k/a,0])>side)l=side;else h=side;}const side=(l+h)/2;return{side,k:a*b-Math.hypot(a,b)*side};}
function reflect(p,a,b){const u=minus(b,a),v=minus(p,a),foot=plus(a,times(u,dot(u,v)/dot(u,u)));return minus(times(foot,2),p);}
function foldRectangle(w,e){
 // BF＝BC、EF＝EC、BF⊥EFを満たす高さを探索し、折り返して確認する。
 const solve=h=>{const x=Math.sqrt(Math.max(0,w*w-h*h));return (w-x)**2+(h-e)**2-e*e;};
 let l=e,h=w;for(let i=0;i<60;i++){const m=(l+h)/2;if(solve(m)>0)h=m;else l=m;}const height=(l+h)/2,F=[Math.sqrt(w*w-height*height),height],E=[w,e],B=[0,0],C=[w,0];assert(near(dist(reflect(C,B,E),F),0),'CがFに重ならない');assert(near(angle(B,F,E),90),'BFEが直角でない');return{h:height,F};
}
// 生成側の選別とは別に、印刷する数とHTMLの値を検査する。
function verifyNumbers(p){
 const code=p.t||'';
 if(!/^(?:p[1-8][1-8]|p9[a-f])$/.test(code))return;
 const original=p.s===0,limits={p68:17,p72:37,p76:49,p85:13,p9c:7,p9e:7},limit=limits[code]||0;
 const short=x=>Math.abs(x*100-Math.round(x*100))<1e-7;
 const hasSmallDenominator=x=>{for(let d=1;d<=limit;d++)if(Math.abs(x*d-Math.round(x*d))<1e-7)return true;return false;};
 const readFraction=m=>+(m[1]||0)+(+m[2])/(+m[3]);
 for(const [i,s] of p.subs.entries()){
   const subLimit=({p9c:[7],p9e:[0,0,7]}[code]?.[i])??limit;
   const subFraction=x=>{for(let d=1;d<=subLimit;d++)if(Math.abs(x*d-Math.round(x*d))<1e-7)return true;return false;};
   if(Array.isArray(s.v)){
     assert(s.v.every(x=>Number.isInteger(x)&&x>0&&(original||x<=99)),'答えの比が2けた以内でない');
     assert(s.a===s.v.join('：'),'比のHTMLと値が一致しない');
   }else{
     assert(Number.isFinite(s.v)&&s.v>0,'答えが正の有限値でない');
     if(!original)assert(short(s.v)||subFraction(s.v),'答えが小数第2位以内でも原本程度の分数でもない');
     if(s.a.includes('class="fr"')){
       const m=/^(\d*)<span class="fr"><span class="nu">(\d+)<\/span><span class="de">(\d+)<\/span><\/span>/.exec(s.a);
       assert(m&&near(readFraction(m),s.v),'分数のHTMLと答えが一致しない');
       assert(!short(s.v),'割り切れる答えを分数で表示した');
       if(!original)assert(subLimit&&+m[3]<=subLimit,'原本の小問で許されない分数か分母');
     }else assert(near(parseFloat(s.a),s.v),'小数のHTMLと答えが一致しない');
   }
 }
 for(const step of p.steps){
   for(const m of step.matchAll(/(\d*)<span class="fr"><span class="nu">(\d+)<\/span><span class="de">(\d+)<\/span><\/span>/g)){
     assert(!short(readFraction(m)),'割り切れる解説の数を分数で表示した');
     if(!original)assert(limit&&+m[3]<=limit,'解説の分母が原本より大きい');
   }
   if(!original){
     for(const m of step.replace(/<[^>]*>/g,' ').matchAll(/\d+\.(\d+)/g))assert(m[1].length<=2,'解説に小数第3位以降がある');
     for(const m of step.matchAll(/\d+(?:：\d+)+/g))assert(m[0].split('：').every(x=>+x<=99),'解説の比が3けた以上');
   }
 }
 if(original)return;
 if(!code.startsWith('p9')&&!limit&&!['p31','p33','p34','p35','p37','p51','p71','p76','p82'].includes(code)){
   for(const m of (p.steps.join(' ')+p.subs.map(s=>s.a).join(' ')).matchAll(/(\d+(?:\.\d+)?)cm(?!²)/g))assert(Math.abs(+m[1]*2-Math.round(+m[1]*2))<1e-7,'原本にない細かい長さが解説か答えにある');
 }
 if(!code.startsWith('p1')&&!['p63','p67','p9a','p9d'].includes(code))for(const [key,n]of Object.entries(p.g)){
   if(key==='area'){assert(n<=1000,'面積の条件が大きすぎる');continue;}
   assert(n>=2&&n<=30,'長さの条件が2〜30cm外');
   assert(Math.abs(n*(code==='p76'?10:2)-Math.round(n*(code==='p76'?10:2)))<1e-7,'原本にない細かい小数の長さ');
 }
 if(code==='p11')assert(new Set([p.g.b-30,30,p.g.b/2,60-p.g.b/2]).size===4,'条件の角が同じ数で固まる');
}

// 印刷する図も別に調べる。生成側の距離・角度の判定関数は呼ばない。
function verifyFigure(p){
 if(/^p1[0-6][a-z]$/.test(p.t))return verifyNew(p);
 verifyNumbers(p);
 verifyP9(p);
 const code=p.t||'',original=p.s===0;
 if(!/^(?:p[1-8][1-8]|p9[a-f])$/.test(code)||['p13','p17'].includes(code))return;
 assert(typeof p.fig==='string'&&p.fig.includes('<svg'),'図がない');
 assert(!/NaN|undefined|Infinity/.test(p.fig),'図の座標か文字が不正');
 const ids=[...p.fig.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert(new Set(ids).size===ids.length,'図のクリップまたはマスクのIDが重複');
 for(const m of p.fig.matchAll(/url\(#([^)]*)\)/g))assert(ids.includes(m[1]),'図のクリップまたはマスクの参照先がない');
 // 図に少なくとも1つの寸法があり、本文だけで数値を与えていないこと。
 if(!['p11','p12','p14','p15','p16','p63','p67','p75','p9a','p9d'].includes(code)){
   if(code==='p62')assert(p.fig.includes('>ア<')&&p.fig.includes('>イ<'),'辺の記号がない');
   else assert(/>[^<]*cm(?:²)?<\/text>/.test(p.fig),'図に寸法がない');
 }
 const expected={p9b:['s'],p9e:['s'],p9c:['a','b','d'],p9f:['a','d','e'],p21:['r'],p22:['s'],p23:['u','v'],p24:['s'],p25:['s'],p26:['r'],p27:['u','v','w'],p28:['r'],p31:['s'],p32:['r'],p33:['r'],p34:['s'],p35:['r'],p36:['s'],p37:['r','k'],p41:['r'],p42:['r'],p43:['r'],p44:['r'],p45:['r'],p46:['r','b'],p51:['r'],p52:['r'],p53:['a','b','c'],p54:['r'],p55:['s'],p56:['area'],p57:['a','b','c'],p61:['w','h','u','v'],p64:['l'],p65:['s'],p66:['l'],p68:['l'],p71:['h','c','t','a','b'],p72:['a','b','c'],p73:['h','b'],p74:['a','b'],p76:['a','b','c'],p77:['u','v','t'],p78:['e','f'],p81:['s','b','e'],p82:['w','e'],p83:['s','f'],p84:['a','b','c'],p85:['w','e']};
 for(const k of expected[code]||[]){const n=Math.round(p.g[k]*1e8)/1e8;assert(p.fig.includes(`${n}cm`),`図の寸法が条件と異なる: ${k}`);}
 // 半円は生成側の極値判定とは別に、弧上の点を細かく測って枠内を確認する。
 for(const arc of p.arcAudit||[]){
   const c=times(plus(arc.from,arc.to),.5),r=dist(arc.from,arc.to)/2,initial=minus(arc.from,c);
   for(let i=0;i<=720;i++){const q=plus(c,rot(initial,(arc.sweep?1:-1)*i/4));assert(q[0]>=2-1e-6&&q[0]<=208+1e-6&&q[1]>=2-1e-6&&q[1]<=176+1e-6,'半円の円弧が枠外');}
 }
 for(const f of p.figureAudit||[]){
   const points=f.points;
   for(const d of f.lengths)assert(Math.abs(dist(points[d.a],points[d.b])/f.scale-d.value)<1e-6,'描いた辺と寸法が一致しない');
   for(const a of f.angles){
     const v=angle(points[a.a],points[a.v],points[a.b]);
     if(a.text.endsWith('°'))assert(Math.abs(v-parseFloat(a.text))<1e-6,'描いた弧と角度が一致しない');
     if(!original)assert(v>=12-1e-6,'12°未満の角を採用した');
   }
   for(const count of [1,2]){
     const ds=f.equalSides.filter(s=>s.count===count).map(s=>dist(points[s.a],points[s.b]));
     assert(ds.every(d=>Math.abs(d-ds[0])<1e-6),'同じ辺の印の長さが異なる');
   }
   const named=f.names.filter(k=>points[k]).map(k=>points[k]),width=Math.max(...Object.values(points).map(p=>p[0]))-Math.min(...Object.values(points).map(p=>p[0]));
   if(!original)for(let i=0;i<named.length;i++)for(let j=i+1;j<named.length;j++)assert(dist(named[i],named[j])>=width*(code==='p9e'?.03:code==='p9b'?.05:.06)-1e-6,'点名の付く2点が必要な間隔未満');
   for(let i=0;i<f.labels.length;i++){
     const a=f.labels[i].box;
     assert(a[0]>=1&&a[1]>=1&&a[0]+a[2]<=(f.width||210)-1&&a[1]+a[3]<=179,'図の文字が枠外');
     for(const l of f.labels.slice(i+1)){
       const b=l.box,x=Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]),y=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]);
       assert(x<=0||y<=0,`図の文字が重なる: ${f.labels[i].text}・${l.text}`);
     }
   }
 }
 // qHの上下2段の分数が答え欄にも保持される（帯分数の整数部を失わない）。
 for(const s of p.subs)if(s.a.includes('class="fr"')){
   const m=/^(\d*)<span class="fr"><span class="nu">(\d+)<\/span><span class="de">(\d+)<\/span><\/span>/.exec(s.a);
   assert(m&&Math.abs(+(m[1]||0)+(+m[2])/(+m[3])-s.v)<1e-7,'帯分数のHTMLと答えが一致しない');
 }
}

// 指摘された数と、小数の約分の不具合を再発させない。
function verifyRegressions(G){
 assert(G.TPL.p9e.build({s:14})===null,'p9eの整数の小問で分数を再採用した');
 const rejected=[['p32',{r:17}],['p32',{r:4}],['p21',{r:16.5}],['p62',{sum:29.5}],['p34',{s:16.5}],['p22',{s:16.5}],['p83',{s:16,f:10}],['p76',{a:5.55,b:7.4,c:9.25}],['p11',{b:60}]];
 for(const [code,g]of rejected)assert(G.TPL[code].build(g)===null,`入試らしくない条件を再採用した: ${code} ${JSON.stringify(g)}`);
 assert(G.make('p82',0).steps.join(' ').includes('FD＝108×2÷15＝14.4cm'),'p82のFDが冊子の小数表記でない');
 assert(G.make('p76',0).steps.join(' ').includes('3：4：5'),'p76の小数の辺を正しく約分していない');
}
module.exports={BOOK,SOLVE,verifyFigure,verifyNumbers,verifyRegressions};
