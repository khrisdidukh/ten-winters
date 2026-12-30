(()=>{const {He,it,j,yt,Ke,Le,rn,st,Vt,an,Lo,Bo,un,Mt}=K,S=G.S,TAU=Math.PI*2;
const rng=a=>()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
const lerp=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const geom=(pos)=>{const g=new yt();g.setAttribute('position',new Ke(pos,3));g.computeVertexNormals();return g};
// loft in the x-y plane: p=[x,y,rInPlane,rSide]
function loft(P,n=12){const R=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;return Array.from({length:n},(_,k)=>{const t=k/n*TAU,u=Math.cos(t)*p[2],v=Math.sin(t)*p[3];return[p[0]-ty*u,p[1]+tx*u,v+(p[4]||0)]})});
 const o=[];for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const a=R[i][k],b=R[i][(k+1)%n],c=R[i+1][(k+1)%n],d=R[i+1][k];o.push(...a,...b,...c,...a,...c,...d)}
 for(const[r,c,f]of[[R[0],P[0],1],[R.at(-1),P.at(-1),0]])for(let k=0;k<n;k++){const a=r[k],b=r[(k+1)%n],m=[c[0],c[1],c[4]||0];f?o.push(...m,...b,...a):o.push(...m,...a,...b)}
 return geom(o)}
const mat=S.propMat();mat.side=un;
const mesh=(parts,p)=>{const m=new He(S.geo(parts),mat);m.castShadow=m.receiveShadow=true;p&&p.add(m);return m};
const grp=(p,x=0,y=0,z=0)=>{const g=new it();g.position.set(x,y,z);p&&p.add(g);return g};
const cloth=(nu,nv,col,p,stripe)=>{const N=nu*nv*6,g=new yt();g.setAttribute('position',new Ke(new Array(N*3).fill(0),3));g.setAttribute('normal',new Ke(new Array(N*3).fill(0),3));const c=[];for(let u=0;u<nu;u++)for(let v=0;v<nv;v++){const q=Bo(stripe&&(u%2)?stripe:col);for(let k=0;k<6;k++)c.push(q.r,q.g,q.b)}g.setAttribute('color',new Ke(c,3));
 const m=new He(g,mat);m.frustumCulled=false;m.castShadow=true;p.add(m);return f=>{const a=g.attributes.position.array;let i=0;for(let u=0;u<nu;u++)for(let v=0;v<nv;v++){const A=f(u/nu,v/nv),B=f((u+1)/nu,v/nv),C=f((u+1)/nu,(v+1)/nv),D=f(u/nu,(v+1)/nv);for(const q of[A,B,C,A,C,D]){a[i++]=q[0];a[i++]=q[1];a[i++]=q[2]}}g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.attributes.normal.needsUpdate=true}};
// ---------------- horse and rider, metres, facing +x ----------------
const BL='#2b2722',BL2='#1f1c19',ST='#9a9b8c',ST2='#6f7167',GO='#d8a23a',LE='#5a3a22',CL='#b9812c';
const root=new it();S.scene.add(root);const body=grp(root);
mesh([[loft([[-.88,1.30,.06,.05],[-.80,1.33,.24,.18],[-.62,1.33,.34,.27],[-.38,1.27,.35,.30],[-.1,1.20,.33,.31],[.18,1.19,.35,.31],[.42,1.24,.38,.29],[.60,1.29,.34,.24],[.74,1.27,.22,.17],[.81,1.25,.06,.05]],14),BL]],body);
// caparison edge, saddle, straps
mesh([[loft([[-.24,1.545,.05,.20],[-.16,1.56,.07,.22],[.06,1.53,.05,.22],[.2,1.57,.08,.18],[.26,1.60,.05,.1]],10),LE],[new Le(.335,.335,.05,14,1,true).rotateZ(Math.PI/2).scale(1,1.06,.96).translate(.12,1.19,0),LE],],body);
const saddle=cloth(6,3,CL,body,'#c9953a');
const neck=grp(body,.52,1.36,0);
mesh([[loft([[-.10,-.10,.33,.19],[.10,.10,.27,.155],[.30,.36,.20,.115],[.45,.60,.155,.09],[.55,.75,.13,.08],[.60,.82,.07,.05]],12),BL]],neck);
const head=grp(neck,.55,.74,0);
mesh([[loft([[-.06,.06,.06,.05],[.02,.06,.13,.085],[.16,-.02,.155,.10],[.32,-.16,.115,.08],[.46,-.30,.085,.068],[.55,-.39,.075,.066],[.59,-.43,.03,.03]],12),BL],
 [new Le(.0,.035,.15,5).rotateZ(-.1).translate(.0,.20,.05),BL2],[new Le(.0,.035,.15,5).rotateZ(-.1).translate(.0,.20,-.05),BL2],
 [new Le(.083,.083,.022,10,1,true).rotateZ(.86).scale(1.15,1.15,1).translate(.40,-.235,0),GO],[new Le(.14,.14,.022,10,1,true).rotateZ(.62).scale(1,1,.78).translate(.12,.02,0),GO],
 [new rn(.02,1).translate(.13,.055,.092),'#0d0b0a'],[new rn(.02,1).translate(.13,.055,-.092),'#0d0b0a']],head);
const mane=cloth(14,2,'#3a322b',neck,'#2c2620'),mane2=cloth(14,2,'#332c26',neck,'#3f362e'),tail=cloth(9,4,'#2c2621',body,'#3a322b'),tail2=cloth(9,3,'#38302a',body);
const leg=(x,y,z,L,hind)=>{const a=grp(body,x,y,z),b=grp(a,0,-L[0],0),c=grp(b,0,-L[1],0);
 mesh([[loft(hind?[[0,.16,.2,.09],[.02,0,.19,.10],[0,-.2,.13,.08],[0,-L[0],.075,.055]]:[[0,.16,.17,.08],[0,0,.13,.08],[0,-.24,.085,.06],[0,-L[0],.06,.05]],9),BL]],a);
 mesh([[loft([[0,.03,.062,.05],[0,-.08,.05,.042],[0,-L[1]+.08,.036,.032],[0,-L[1],.05,.04]],8),BL]],b);
 mesh([[loft([[0,.02,.045,.04],[.03,-.08,.04,.036],[.05,-.12,.062,.052],[.07,-.19,.078,.062]],8),BL2]],c);return{a,b,c,L,hind,x,y}};
const legs=[leg(-.60,1.17,.15,[.52,.46],1),leg(-.60,1.17,-.15,[.52,.46],1),leg(.50,1.05,.14,[.46,.40],0),leg(.50,1.05,-.14,[.46,.40],0)],PH=[0,.09,.46,.57];
// rider
const rid=grp(body,-.02,1.60,0),tor=grp(rid,0,.06,0);
mesh([[loft([[0,-.10,.15,.17],[0,.02,.14,.16],[.01,.18,.15,.18],[.02,.36,.17,.22],[.01,.48,.14,.20],[0,.55,.07,.09]],12),ST],[loft([[0,-.16,.19,.22],[0,-.02,.15,.17]],12),CL],[new Le(.155,.165,.05,12).scale(1,1,1.12).translate(0,-.01,0),LE],
 [new rn(.115,1).scale(1,.85,1).translate(0,.47,.23),ST2],[new rn(.115,1).scale(1,.85,1).translate(0,.47,-.23),ST2]],tor);
const hel=grp(tor,.03,.60,0);
mesh([[loft([[0,-.05,.135,.115],[.005,.06,.145,.125],[.01,.17,.14,.12],[.0,.26,.10,.09],[-.01,.30,.03,.03]],12),ST],[new st(.05,.026,.20).translate(.135,.115,0),'#0e0d0b'],[new st(.03,.25,.022).translate(.142,.06,0),GO],[new st(.03,.022,.22).translate(.137,.145,0),GO]],hel);
const plume=cloth(7,2,GO,hel,'#e2b85a');
for(const s of[1,-1]){const h=[[loft([[.02,-.06,.10,.09,s*.12],[.22,-.12,.095,.085,s*.27],[.34,-.20,.075,.07,s*.33]],9),ST2],[loft([[.34,-.17,.075,.07,s*.335],[.26,-.38,.062,.058,s*.345],[.20,-.60,.05,.045,s*.345]],9),ST],[loft([[.14,-.63,.035,.05,s*.345],[.30,-.63,.035,.045,s*.345],[.42,-.62,.012,.02,s*.345]],7),ST2]];mesh(h,rid)}
mesh([[loft([[.02,.47,.06,.06,.23],[.10,.24,.05,.05,.28],[.14,.18,.05,.05,.27]],8),ST2],[loft([[.12,.20,.05,.05,.27],[.32,.20,.04,.04,.16],[.42,.22,.045,.045,.08]],8),ST]],tor);
mesh([[loft([[.02,.47,.06,.06,-.23],[.02,.24,.05,.05,-.32],[.06,.17,.05,.05,-.32]],8),ST2],[loft([[.04,.19,.05,.05,-.32],[.2,.22,.04,.04,-.33],[.26,.25,.05,.05,-.33]],8),ST]],tor);
const lance=grp(tor,.26,.24,-.33);lance.rotation.z=-.10;mesh([[new Le(.016,.022,3.1,7).translate(0,.95,0),'#6d4a2b'],[new Le(0,.035,.22,6).translate(0,2.6,0),ST]],lance);const flag=cloth(9,3,GO,lance,'#efc869');
const cape=cloth(10,6,'#3d5747',tor);
const rein=mesh([[loft([[-.02,0,.012,.008,.075],[-.3,-.24,.012,.008,.13],[-.72,-.44,.012,.008,.10]],5),LE],[loft([[-.02,0,.012,.008,-.075],[-.3,-.24,.012,.008,-.13],[-.72,-.44,.012,.008,-.10]],5),LE]],head);rein.position.set(.42,-.26,0);
// s = story seconds, f = strides per second
function pose(s,f=1.75){const p=s*f,q=TAU*p;let low=9;legs.forEach((g,i)=>{const a=TAU*(p-PH[i]),w=Math.sin(a),c=Math.max(0,Math.cos(a));
  if(g.hind){const A=.12+.68*w,B=-(.42+.95*c*c),C=.42+.2*c-.35*Math.max(0,-w);g.a.rotation.z=A;g.b.rotation.z=B;g.c.rotation.z=C;let y=g.y-Math.cos(A)*g.L[0]-Math.cos(A+B)*g.L[1]-.19;low=Math.min(low,y)}
  else{const A=.10+.72*w,B=-(1.35*c*c),C=-(.1+.5*c)+.35*Math.max(0,-w);g.a.rotation.z=A;g.b.rotation.z=B;g.c.rotation.z=C;let y=g.y-Math.cos(A)*g.L[0]-Math.cos(A+B)*g.L[1]-.19;low=Math.min(low,y)}});
 const bob=.05*Math.sin(q*1-.6);body.position.y=-Math.max(low,-.02)*.55-.035+bob;body.rotation.z=.055*Math.sin(q+.9);
 neck.rotation.z=-.16-.11*Math.sin(q+.7);head.rotation.z=.16+.07*Math.sin(q+.2);
 rid.position.y=1.60+.035*Math.sin(q-1.3);tor.rotation.z=-.20-.05*Math.sin(q+.4);hel.rotation.z=.14+.03*Math.sin(q);lance.rotation.z=-.02-.03*Math.sin(q+1);
 const W=(u,v,k=1)=>Math.sin(u*7-s*9.5*k+v*1.3)*u+.4*Math.sin(u*13-s*15*k+v*2.1)*u;
 cape((u,v)=>{const e=2*v-1,E=Math.pow(Math.abs(e),1.6);return[-.12-u*1.05*(.94+.05*Math.sin(s*3))+E*.06,.55-.26*u-u*u*.12-E*(.10+.34*Math.min(1,u*2.2))+W(u,v)*.10,e*(.21+.05*u)+Math.sin(u*5-s*7+v*2)*.07*u]});
 flag((u,v)=>[-.01-u*1.0,2.42-v*.42*(1-u*.72)-.18*u*.6+W(u,v,1.1)*.05-.05*u,Math.sin(u*8-s*12)*.10*u]);
 plume((u,v)=>[-.02-u*.42,.31+.16*Math.sin(u*2.6)-u*u*.16+W(u,v)*.03,(v-.5)*.10*(1-u*.5)+W(u,v)*.02]);
 const MN=(o,L)=>(u,v)=>{const x=.60-u*.66,y=.90-u*.80,k=v*(L+.09*Math.sin(u*23+o)+.04*Math.sin(u*9+s*11));return[x-k*.98-.0,y+k*(.10+.42*Math.sin(u*6-s*10+o)),.03*o+.06*Math.sin(u*8+s*9+o)*v]};mane(MN(1,.30));mane2(MN(-1,.24));
 const TL=o=>(u,v)=>[-.84-u*(.92-.16*Math.abs(v-.5)),1.40+.13*Math.sin(u*3.2)-u*u*.50-(v-.5)*(.07+.30*Math.sin(u*2.7))+W(u,v,.8)*.08*o,.05*o*u+W(u,v)*.05];tail(TL(1));tail2(TL(-1));
 saddle((u,v)=>{const a=lerp(-1.75,1.75,u),r=.335+.02*Math.sin(u*20+s*8)*Math.abs(u-.5);return[-.34+v*.60,1.20+Math.cos(a)*r*1.10,Math.sin(a)*r*1.06]});
}
// ---------------- meadow in front of the castle ----------------
const SC=.30,YB=-2.86,gy=(x,z)=>YB+.10*Math.sin(x*.33+z*.21)+.07*Math.sin(x*.71-z*.4+1.7)+.035*Math.sin(x*1.9+z*1.3)-sm(26,20,z)*.55+sm(30,36,z)*.10;
{const nx=150,nz=52,x0=-30,x1=34,z0=19,z1=40,V=(i,k)=>{const x=lerp(x0,x1,i/nx),z=lerp(z0,z1,k/nz);return[x,gy(x,z),z]},A={};const R=rng(5),C=['#6f7a45','#7b8449','#667040','#8a8c4d','#5d693d'];
 for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const c=C[Math.floor((Math.sin(i*.37)+Math.sin(k*.6+i*.13)+2)*.9+R()*1.4)%5];(A[c]=A[c]||[]).push(...V(i,k),...V(i,k+1),...V(i+1,k+1),...V(i,k),...V(i+1,k+1),...V(i+1,k))}
 const m=new He(S.geo(Object.entries(A).map(([c,p])=>[geom(p),c])),mat);m.receiveShadow=true;S.scene.add(m);window.WILD=[];window.GROUND=m;
 // grass and flowers: merged blades that sway in the wind
 const sway=S.sway(.10,0,'SNOWY');sway.side=un;const B={};const put=(c,p)=>(B[c]=B[c]||[]).push(...p);
 for(let i=0;i<42000;i++){const z=lerp(22.5,36,Math.pow(R(),.8)),x=lerp(-24,28,R());if(Math.abs(z-27.2)<.32&&R()<.8)continue;if(z>29.6&&Math.abs(x-.9)<1.5)continue;const h=(.045+.075*R())*(z>29?1.3:1),a=(R()-.5)*1.6,w=.009,y=gy(x,z)-.01,dx=Math.cos(a)*w,dz=Math.sin(a)*w,lx=(R()-.3)*h*.7;put(['#8b9450','#a3a058','#76834a','#bba963','#949c57'][i%5],[x-dx,y,z-dz,x+dx,y,z+dz,x+lx,y+h,z+(R()-.5)*h*.5])}
 for(let i=0;i<900;i++){const z=lerp(24,35,R()),x=lerp(-24,28,R()),y=gy(x,z)+.08+.05*R(),s=.012+.008*R();put(['#ecd9a0','#e0b04a','#efe6cf'][i%3],[x-s,y,z,x+s,y,z,x,y+s*2,z, x-s,y,z,x,y-s*1.6,z,x+s,y,z])}
 for(const[c,p]of Object.entries(B)){const g=S.geo([[geom(p),c]]);const n=g.attributes.normal.array;for(let i=0;i<n.length;i+=3){n[i]=0;n[i+1]=1;n[i+2]=.15}const q=new He(g,sway);q.frustumCulled=false;q.receiveShadow=true;S.scene.add(q);WILD.push(q)}
 // a few posts and stones for depth
 const P=[];for(let i=0;i<22;i++){const x=-22+i*2.3,z=29.3+.25*Math.sin(i*2.1),y=gy(x,z);if(x>-.8&&x<3)continue;P.push([new Le(.022,.028,.42,6).rotateZ((R()-.5)*.2).translate(x,y+.17,z),'#5b4630'])}
 for(let i=0;i<60;i++){const x=lerp(-24,28,R()),z=lerp(23,34,R());if(Math.abs(z-27.2)<.5)continue;P.push([new rn(.04+.08*R(),0).scale(1.3,.7,1).translate(x,gy(x,z)+.01,z),'#9b957f'])}
 for(const[x,z]of[[.42,12.2],[-.77,15.3]])P.push([new Le(.05,.075,1.5,8).translate(x,-2.05,z),'#7a5a40']);
 WILD.push(mesh(P,S.scene))}
// ---------------- mist ----------------
const mists=[];for(const[z,y,h,w,al,sp]of[[21.5,-2.55,1.5,90,.75,.10],[17,-2.3,2.3,90,.75,.07],[11,-2.0,2.6,90,.62,-.06],[2,-1.6,3.2,110,.6,.05],[-9,-1.0,4.2,130,.6,.04],[24.2,-2.72,1.0,70,.85,.16],[19,-2.6,1.4,90,.8,.12]]){
 const m=new He(geom([-w/2,-h*1.2,0,w/2,-h*1.2,0,w/2,h/2,0,-w/2,-h*1.2,0,w/2,h/2,0,-w/2,h/2,0]),new Vt({transparent:true,depthWrite:false,side:un,uniforms:{t:{value:0},al:{value:al},c:{value:Bo('#f3dfb6')},wh:{value:new j(w,h,z)}},vertexShader:'varying vec2 q;uniform vec3 wh;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform float t,al;uniform vec3 c,wh;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 p=vec2(q.x/wh.y*.55+t,q.y/wh.y*1.7+wh.z);float f=n(p)*.55+n(p*2.1+t)*.3+n(p*4.3-t)*.15;float v=q.y/wh.y+.5;float a=smoothstep(1.,.35,v+(.5-f)*.7);gl_FragColor=vec4(c,a*al*smoothstep(.12,.62,f+.22));\n#include <colorspace_fragment>\n}`}));
 m.position.set(2,y,z);m.renderOrder=3;m.frustumCulled=false;m.userData.sp=sp;S.scene.add(m);mists.push(m)}
// dawn glow behind the castle, with long thin clouds
{const w=420,h=70,g=new He(geom([-w/2,0,0,w/2,0,0,w/2,h,0,-w/2,0,0,w/2,h,0,-w/2,h,0]),new Vt({transparent:true,depthWrite:false,fog:false,uniforms:{t:{value:0},a:{value:Bo('#ffdf9e')},b:{value:Bo('#f0b978')},c:{value:Bo('#fff0cf')}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform float t;uniform vec3 a,b,c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float y=q.y/70.;float br=(n(vec2(q.x*.02,q.y*.5))-.5)*.10;float left=exp(-pow((q.x+62.)/70.,2.));float k=1.-smoothstep(.10,.52+.16*left,y+br);vec3 col=mix(b,a,smoothstep(.12,.38,y));col=mix(col,c,left*.55*(1.-smoothstep(.1,.45,y)));
 float cl=smoothstep(.56,.80,n(vec2(q.x*.018+t*.02,q.y*.22+4.))*.62+n(vec2(q.x*.05-t*.02,q.y*.55))*.38)*smoothstep(.2,.3,y)*(1.-smoothstep(.62,.85,y));vec3 cc=mix(vec3(.93,.72,.47),c,.45+.4*left);float al=max(k*.94,cl*.62);col=mix(col,cc,cl*(1.-k*.6));gl_FragColor=vec4(col,al);\n#include <colorspace_fragment>\n}`}));
 g.position.set(0,-14,-120);g.frustumCulled=false;g.renderOrder=-1;g.userData.sp=1;S.scene.add(g);mists.push(g)}
// ---------------- light ----------------
S.mood({top:'#5f8f8c',hor:'#f3cf94',glow:'#ffe2a0',sun:[-68,13,'#ffcf8c',7.2],sky:'#a9bfb4',gnd:'#6b6246',amb:1.75,night:.35,expo:1.0},1);
const sc=S.sun.shadow.camera;S.apply=()=>{};sc.left=-21;sc.right=21;sc.top=17;sc.bottom=-17;sc.near=1;sc.far=110;sc.updateProjectionMatrix();S.sun.shadow.mapSize.set(4096,4096);
const setMood=S.mood.bind(S),realApply=Object.getPrototypeOf(S).apply;
// sun direction in degrees, centre of the shadowed area and its size
function sunAt(m,c=[2,-1,14],r=[21,17],dist=52){S.apply=realApply;S.m=null;setMood(m,1);S.apply=()=>{};const d=S.sun.position.clone().normalize();S.sun.target.position.set(...c);S.sun.position.set(c[0]+d.x*dist,c[1]+d.y*dist,c[2]+d.z*dist);S.sun.target.updateMatrixWorld();sc.left=-r[0];sc.right=r[0];sc.top=r[1];sc.bottom=-r[1];sc.near=1;sc.far=dist*2+6;sc.updateProjectionMatrix()}
const DAWN={top:'#5f8f8c',hor:'#f3cf94',glow:'#ffe2a0',sun:[-68,13,'#ffcf8c',7.2],sky:'#a9bfb4',gnd:'#6b6246',amb:1.75,night:.35,expo:1.0};sunAt(DAWN);
let CAM={p:[0,0,30],l:[0,0,0],fov:27,roll:0};S.place=()=>{const c=S.cam;c.clearViewOffset();c.fov=CAM.fov;c.near=.05;c.far=300;c.updateProjectionMatrix();c.position.set(...CAM.p);c.lookAt(...CAM.l);CAM.roll&&c.rotateZ(CAM.roll);c.updateMatrixWorld();S.sky.position.copy(c.position);S.scene.fog.near=CAM.fn||24;S.scene.fog.far=CAM.ff||95};
S.wind=.55;S.table.visible=false;if(S.land.water)S.land.water.mesh.visible=false;const hand=(t,a)=>[a*(Math.sin(t*1.7)+.5*Math.sin(t*3.9+1)),a*(Math.sin(t*2.3+2)+.5*Math.sin(t*4.7))];
const SHOT={
 A(t){const s=t*.92,x=-6.6+s*2.05,z=27.2;root.position.set(x,gy(x,z),z);root.rotation.y=0;root.scale.setScalar(SC);pose(s);const k=sm(0,6,t),h=hand(t,.004),cx=lerp(-3.6,3.2,t/5.8);CAM={p:[cx+h[0],-2.02+.10*k+h[1],34.6],l:[cx*.72+.55,-.72+.15*k,14],fov:23.5,fn:22,ff:92}},
 B(t){const s=6+t*.95,u=t*1.62,z=29.5-u,x=.6+u*.10;root.position.set(x,Math.max(gy(x,z),YB-.12),z);root.rotation.y=Math.PI/2-.05;root.scale.setScalar(SC);pose(s);const h=hand(t,.006),k=sm(0,3.6,t);CAM={p:[x+.62-.62*k+h[0],-2.44+.20*k+h[1],z+2.35+.55*k],l:[x+.22-.10*k,-1.86+.16*k,z-6],fov:33,fn:20,ff:90}}};
window.film=(shot,t)=>{if(F.inside)F.inside(0);if(shot<='B')sunAt(DAWN);SHOT[shot](t);for(const m of mists)m.material.uniforms.t.value=(shot==='B'?40+t:t)*m.userData.sp;S.r.shadowMap.needsUpdate=true;S.dirty=true;G.T=100+t+(shot==='B'?6:0)-.04;G.api.step(.04);if(Mt.uGlow.value){Mt.uGlow.value=0;G.api.step(.00001)}};
// the game lights every room with its own note; in the film the walls stay still
Object.defineProperty(Mt.uGlow,'value',{get:()=>0,set:()=>{}});
window.look=(p,l,f)=>{CAM={p,l,fov:f};S.r.shadowMap.needsUpdate=true;G.api.step(.0001)};
window.F={geom,loft,mesh,grp,cloth,rng,lerp,cl,sm,mat,gy,YB,SC,root,pose,mists,hand,SHOT,TAU,DAWN,setCam:c=>{CAM=c},cam:()=>CAM,sunAt};
})();
