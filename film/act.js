// Acting: springs instead of straight lines, feet that stay where they were put, weight that goes from leg to leg.
(()=>{const {j}=K,{lerp,cl,sm,TAU}=F;
// value of a damped spring that follows fn(t): f = Hz, z = damping (<1 overshoots)
const KER={};const fol=F.fol=(fn,t,f=1.6,z=.75)=>{const k=f+'|'+z;let K_=KER[k];if(!K_){const w=TAU*f,wd=w*Math.sqrt(Math.max(1e-4,1-z*z)),T=Math.min(3,5/(z*w)),n=Math.max(14,Math.ceil(T/.03)),a=[];let s=0;for(let i=0;i<n;i++){const q=(i+.5)*T/n,h=Math.exp(-z*w*q)*Math.sin(wd*q);a.push([q,h]);s+=h}K_=KER[k]=a.map(([q,h])=>[q,h/s])}let v=0;for(const[q,h]of K_)v+=h*fn(t-q);return v};
// smooth life: three slow sines that never line up
const nz=F.nz=(t,s,f=1)=>(.55*Math.sin(t*1.13*f+s)+.30*Math.sin(t*2.17*f+s*2.3)+.15*Math.sin(t*4.1*f+s*4.7));
const ez=F.ez=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*t*(t*(t*6-15)+10)};// minimum jerk
F.ezk=(ks,t)=>{let v=ks[0][1];for(let i=1;i<ks.length;i++)if(t>ks[i-1][0])v=lerp(ks[i-1][1],ks[i][1],ez(ks[i-1][0],ks[i][0],t));return v};
const T1=.42,S1=.41,v3=new j(),m4=new (K.He)().matrix;
// leg s=-1 (left) or 1: ankle target in the person's own space, foot pitch and yaw
F.legTo=(P,l,s,x,y,z,pitch=0,yaw=0)=>{P.pel.updateMatrix();const v=v3.set(x,y,z).applyMatrix4(m4.copy(P.pel.matrix).invert());let dx=v.x,dy=v.y+.03,dz=v.z-s*.085;const lat=Math.atan2(dz,-dy),L=Math.hypot(dy,dz),d=Math.min(.8285,Math.hypot(dx,L));const kn=Math.PI-Math.acos(cl2((T1*T1+S1*S1-d*d)/(2*T1*S1)));const th=Math.atan2(dx,L)+Math.acos(cl2((T1*T1+d*d-S1*S1)/(2*T1*d)));l.a.rotation.set(-lat,0,th);l.b.rotation.set(0,0,-kn);l.c.rotation.set(0,yaw-P.pel.rotation.y,pitch-th+kn-P.pel.rotation.z)};
const cl2=x=>Math.max(-1,Math.min(1,x));
const ANK=.062,roll=p=>p<0?[.10-.10*Math.cos(p)-.055*Math.sin(p)*1,ANK-.055+(-.10*Math.sin(p)+.055*Math.cos(p))]:[-.05+.05*Math.cos(p)-.055*Math.sin(p),ANK-.055+.05*Math.sin(p)+.055*Math.cos(p)];
// a walk along a line. o: D(t) distance, step, d0, d1 (stop) or null, at(D) -> [x,z,ry] in the parent's metres, sc parent scale, w half stance width
F.gait=(P,t,o)=>{const D=o.D(t),st=o.step,d0=o.d0??-1e3*st,d1=o.d1??1e9,w=o.w??.065,sc=o.sc||1,v=(o.D(t+.04)-o.D(t-.04))/.08,m=o.m!=null?o.m(t):sm(0,.75*st*(o.cad||1.7),v);
 const [px,pz,ry]=o.at(D),c=Math.cos(ry),s=Math.sin(ry);const base=o.d0!=null?o.d0:0,ph=(D-base)/st;
 const lead=t2=>-Math.sin(Math.PI*(o.D(t2)-base)/st),swy=t2=>Math.cos(Math.PI*(o.D(t2)-base)/st);// + : left forward / left bears the weight
 const mv=m;const pel=P.pel;P.still();
 pel.position.set(-.012*mv*Math.sin(TAU*ph),lerp(.915,.893+.017*Math.cos(TAU*ph),mv),-.022*mv*swy(t)-(1-mv)*(o.rest||0));
 pel.rotation.set(.045*mv*swy(t),-.10*mv*lead(t)*(o.hip||1),-.02*mv);
 P.tor.rotation.set(-.030*mv*swy(t-.05),.17*mv*lead(t-.05),-.035*mv-(o.lean||0));
 P.nk.rotation.set(0,-.05*mv*lead(t-.09),.01);P.hd.rotation.set(-.02*mv*swy(t-.1),-.03*mv*lead(t-.12),.02+.012*mv*Math.cos(TAU*ph+.6));
 const arm=o.arm??1;for(const[A,k]of[[P.L,-1],[P.R,1]]){const q=lead(t-.05)*k,q2=lead(t-.13)*k;A.a.rotation.set(k*.09,0,(.30*q+.02)*mv*arm);A.b.rotation.set(0,0,.20+(.16+.17*q2)*mv*arm);A.c.rotation.set(0,0,.10*lead(t-.19)*k*mv)}
 const loc=(X,Z)=>{const a=(X-px)/sc,b=(Z-pz)/sc;return[a*c-b*s,a*s+b*c]};const plant=i=>Math.max(d0,Math.min(d1,base+i*st));
 for(const[l,par,sd]of[[P.lL,0,-1],[P.lR,1,1]]){let i=Math.floor((D-base)/st)-3;if(((i%2)+2)%2!==par)i++;let pick=null;for(let k=0;k<5;k++,i+=2){const lift=base+i*st+.70*st,land2=base+(i+2)*st-.52*st;const a=Math.max(lift,d0+.004*st),b=Math.min(land2,d1-.01*st);if(plant(i)===plant(i+2)&&D>=a){pick=pick||{i,sw:0,rest:1};continue}pick={i,a,b,lift};if(D<b)break}
  const g=q=>{const Q=plant(q),[X,Z,r]=o.at(Q),cc=Math.cos(r),ss=Math.sin(r);return[X+ss*sd*w*sc,Z+cc*sd*w*sc,r]};
  const A=g(pick.i),B=g(pick.i+2);let x,y,z,p=0,yaw;const dn=D-(base+pick.i*st-.52*st),first=plant(pick.i)<=d0+1e-6;
  if(pick.rest||D<=pick.a){const q=first||pick.rest?0:.28*(1-sm(0,.17*st,dn)),up=pick.rest?0:-.72*Math.pow(cl((D-(pick.a-.42*st))/(.42*st)),1.7)*(plant(pick.i+2)>plant(pick.i)?1:0);p=q+up;const r=roll(p);[x,z]=loc(A[0],A[1]);x+=r[0];y=r[1];yaw=A[2]-ry}
  else{const u=cl((D-pick.a)/(pick.b-pick.a)),e=u*u*(3-2*u)*.7+u*.3,full=(plant(pick.i+2)-plant(pick.i))/(2*st),r0=roll(first?-.35:-.72),end=plant(pick.i+2)>=d1-1e-6?0:.28,r1=roll(end);const a=loc(A[0],A[1]),b=loc(B[0],B[1]);x=lerp(a[0]+r0[0],b[0]+r1[0],e);z=lerp(a[1],b[1],e);y=lerp(r0[1],r1[1],e)+(.030+.055*full)*Math.sin(Math.PI*Math.pow(u,.8));p=F.ezk([[0,first?-.35:-.72],[.45,-.22],[.72,.06],[1,end]],u);yaw=lerp(A[2],B[2],e)-ry}
  F.legTo(P,l,sd,x,y,z,p,yaw)}
 return{x:px,z:pz,ry,D,v,m:mv,ph}};
// both feet on the ground, weight shifted by q (-1 left .. 1 right)
F.stand=(P,q=0,o={})=>{P.pel.position.set(0,.918-.004*Math.abs(q),q*.035);P.pel.rotation.set(-.05*q,o.yaw||0,0);P.tor.rotation.x+=.045*q;P.tor.rotation.y-=(o.yaw||0)*.6;for(const[l,s]of[[P.lL,-1],[P.lR,1]])F.legTo(P,l,s,(o.fx?.[s>0?1:0])||0,ANK,s*(o.w||.08),0,s*-.12)};
F.breathe=(P,t,a=1,s=0)=>{const b=Math.sin(t*1.45+s);P.tor.rotation.z+=.009*b*a;P.L.a.rotation.x-=.010*b*a;P.R.a.rotation.x+=.010*b*a;P.hd.rotation.z+=-.007*b*a+.012*nz(t,s+3)*a;P.hd.rotation.y+=.022*nz(t,s+9,.8)*a;P.tor.rotation.x+=.006*nz(t,s+5,.7)*a};
// how far the hair stays behind the head, in the head's own axes
F.lag=(pos,yaw,t,sc=1)=>{const x=pos(t),y=[fol(q=>pos(q)[0],t,1.25,.38),fol(q=>pos(q)[1],t,1.25,.38)],a=yaw(t),dy=fol(yaw,t,1.2,.36)-a,dx=(y[0]-x[0])/sc,dz=(y[1]-x[1])/sc,c=Math.cos(a),s=Math.sin(a);const X=dx*c-dz*s,Z=dx*s+dz*c;return[cl2(X*.55)*.6-.0*dy,cl2(Z*.55-dy*.16)*.6,dy]};
// hand held camera: weight and breath, never a sine you can count
F.hold=(t,a)=>[a*nz(t,1.3,1.1),a*.8*nz(t,4.1,1.3),a*nz(t,7.7,.9)];
})();
