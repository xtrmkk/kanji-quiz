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
 if(!/^p[1-8][1-8]$/.test(code))return;
 const original=p.s===0,limits={p68:17,p72:37,p76:49,p85:13},limit=limits[code]||0;
 const short=x=>Math.abs(x*100-Math.round(x*100))<1e-7;
 const hasSmallDenominator=x=>{for(let d=1;d<=limit;d++)if(Math.abs(x*d-Math.round(x*d))<1e-7)return true;return false;};
 const readFraction=m=>+(m[1]||0)+(+m[2])/(+m[3]);
 for(const s of p.subs){
   if(Array.isArray(s.v)){
     assert(s.v.every(x=>Number.isInteger(x)&&x>0&&(original||x<=99)),'答えの比が2けた以内でない');
     assert(s.a===s.v.join('：'),'比のHTMLと値が一致しない');
   }else{
     assert(Number.isFinite(s.v)&&s.v>0,'答えが正の有限値でない');
     if(!original)assert(short(s.v)||hasSmallDenominator(s.v),'答えが小数第2位以内でも原本程度の分数でもない');
     if(s.a.includes('class="fr"')){
       const m=/^(\d*)<span class="fr"><span class="nu">(\d+)<\/span><span class="de">(\d+)<\/span><\/span>/.exec(s.a);
       assert(m&&near(readFraction(m),s.v),'分数のHTMLと答えが一致しない');
       assert(!short(s.v),'割り切れる答えを分数で表示した');
       if(!original)assert(limit&&+m[3]<=limit,'原本で許されない分数か分母');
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
 if(!limit&&!['p31','p33','p34','p35','p37','p51','p71','p76','p82'].includes(code)){
   for(const m of (p.steps.join(' ')+p.subs.map(s=>s.a).join(' ')).matchAll(/(\d+(?:\.\d+)?)cm(?!²)/g))assert(Math.abs(+m[1]*2-Math.round(+m[1]*2))<1e-7,'原本にない細かい長さが解説か答えにある');
 }
 if(!code.startsWith('p1')&&!['p63','p67'].includes(code))for(const [key,n]of Object.entries(p.g)){
   if(key==='area'){assert(n<=1000,'面積の条件が大きすぎる');continue;}
   assert(n>=2&&n<=30,'長さの条件が2〜30cm外');
   assert(Math.abs(n*(code==='p76'?10:2)-Math.round(n*(code==='p76'?10:2)))<1e-7,'原本にない細かい小数の長さ');
 }
 if(code==='p11')assert(new Set([p.g.b-30,30,p.g.b/2,60-p.g.b/2]).size===4,'条件の角が同じ数で固まる');
}

// 印刷する図も別に調べる。生成側の距離・角度の判定関数は呼ばない。
function verifyFigure(p){
 verifyNumbers(p);
 const code=p.t||'',original=p.s===0;
 if(!/^p[1-8][1-8]$/.test(code)||['p13','p17'].includes(code))return;
 assert(typeof p.fig==='string'&&p.fig.includes('<svg'),'図がない');
 assert(!/NaN|undefined|Infinity/.test(p.fig),'図の座標か文字が不正');
 const ids=[...p.fig.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert(new Set(ids).size===ids.length,'図のクリップまたはマスクのIDが重複');
 for(const m of p.fig.matchAll(/url\(#([^)]*)\)/g))assert(ids.includes(m[1]),'図のクリップまたはマスクの参照先がない');
 // 図に少なくとも1つの寸法があり、本文だけで数値を与えていないこと。
 if(!['p11','p12','p14','p15','p16','p63','p67','p75'].includes(code)){
   if(code==='p62')assert(p.fig.includes('>ア<')&&p.fig.includes('>イ<'),'辺の記号がない');
   else assert(/>[^<]*cm(?:²)?<\/text>/.test(p.fig),'図に寸法がない');
 }
 const expected={p21:['r'],p22:['s'],p23:['u','v'],p24:['s'],p25:['s'],p26:['r'],p27:['u','v','w'],p28:['r'],p31:['s'],p32:['r'],p33:['r'],p34:['s'],p35:['r'],p36:['s'],p37:['r','k'],p41:['r'],p42:['r'],p43:['r'],p44:['r'],p45:['r'],p46:['r','b'],p51:['r'],p52:['r'],p53:['a','b','c'],p54:['r'],p55:['s'],p56:['area'],p57:['a','b','c'],p61:['w','h','u','v'],p64:['l'],p65:['s'],p66:['l'],p68:['l'],p71:['h','c','t','a','b'],p72:['a','b','c'],p73:['h','b'],p74:['a','b'],p76:['a','b','c'],p77:['u','v','t'],p78:['e','f'],p81:['s','b','e'],p82:['w','e'],p83:['s','f'],p84:['a','b','c'],p85:['w','e']};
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
   if(!original)for(let i=0;i<named.length;i++)for(let j=i+1;j<named.length;j++)assert(dist(named[i],named[j])>=width*.06-1e-6,'点名の付く2点が図幅の6%未満');
   for(let i=0;i<f.labels.length;i++){
     const a=f.labels[i].box;
     assert(a[0]>=1&&a[1]>=1&&a[0]+a[2]<=209&&a[1]+a[3]<=179,'図の文字が枠外');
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
 const rejected=[['p32',{r:17}],['p32',{r:4}],['p21',{r:16.5}],['p62',{sum:29.5}],['p34',{s:16.5}],['p22',{s:16.5}],['p83',{s:16,f:10}],['p76',{a:5.55,b:7.4,c:9.25}],['p11',{b:60}]];
 for(const [code,g]of rejected)assert(G.TPL[code].build(g)===null,`入試らしくない条件を再採用した: ${code} ${JSON.stringify(g)}`);
 assert(G.make('p82',0).steps.join(' ').includes('FD＝108×2÷15＝14.4cm'),'p82のFDが冊子の小数表記でない');
 assert(G.make('p76',0).steps.join(' ').includes('3：4：5'),'p76の小数の辺を正しく約分していない');
}
module.exports={BOOK,SOLVE,verifyFigure,verifyNumbers,verifyRegressions};
