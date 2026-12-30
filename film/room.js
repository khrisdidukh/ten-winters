(()=>{const {He,it,j,Le,rn,st,Bo,Vt,un,Mt}=K,{loft,mesh,grp,cloth,rng,lerp,cl,sm,TAU,geom,person,key,hand}=F,S=G.S;
const EXT=S.scene.children.filter(c=>!c.isLight&&c!==S.sky&&!(c.target)&&!S.warm.includes(c)&&c!==S.sun.target);F.EXT=EXT;const vis0=new Map();
const O=400,R=new it();R.position.set(O,0,0);S.scene.add(R);R.visible=false;F.room=R;
F.inside=on=>{if(on&&!F._in){EXT.forEach(c=>{vis0.set(c,c.visible);c.visible=false});F._in=1;R.visible=true}else if(!on&&F._in){EXT.forEach(c=>c.visible=vis0.get(c));F._in=0;R.visible=false}};
const base=grp(R),MED=grp(R),HOT=grp(R);F.MED=MED;F.HOT=HOT;
const W=3.6,HH=3.5,WX=-1.0,WW=.78,WB=.86,WT=2.62,D=7.6; // half width, height, window centre, half width, sill, spring of arch
const bx=(w,h,d,x,y,z,ry=0)=>new st(w,h,d).rotateY(ry).translate(x,y,z);
const STN=['#b9ab8a','#aa9d7e','#c4b797','#9e9276','#b3a27c','#a89a80'],R0=rng(12);
const inWin=(x,y,m=0)=>Math.abs(x-WX)<WW+m&&y>WB-m&&(y<WT||Math.hypot((x-WX),(y-WT))<WW+m);
// back wall of cut stone, with the window left open
{const P=[];const bh=.292;for(let r=0;r<12;r++){let x=-W-.1;while(x<W+.1){let w=.34+.34*R0();const y=(r+.5)*bh;if(x+w>W+.1)w=W+.1-x+.01;
  const n=Math.max(1,Math.round(w/.085)),keep=[];for(let i=0;i<n;i++){const xx=x+(i+.5)*w/n;let hit=0;for(const k of[-.46,-.2,.2,.46])if(inWin(xx,y+bh*k,.02))hit++;keep.push(hit<2)}
  let i=0;const c=STN[Math.floor(R0()*6)],dz=R0()*.035;while(i<n){if(!keep[i]){i++;continue}let k=i;while(k<n&&keep[k])k++;const ww=(k-i)*w/n;P.push([bx(ww-.012,bh-.012,.74,x+i*w/n+ww/2,y,-.37+dz),c]);i=k}x+=w}}
 P.push([bx(2*W+.4,HH,.05,0,HH/2,-.80),'#7b705a']);// mortar plane, cut below
 P.pop();mesh(P,base);
 const M=[];// mortar strips around, seen between blocks
 for(let y=0;y<HH;y+=.05)for(const[a,b]of(()=>{const q=[];let s=-W;for(let x=-W;x<=W+.001;x+=.05){if(inWin(x,y+.025,.01)){if(s!==null){q.push([s,x]);s=null}}else if(s===null)s=x}if(s!==null)q.push([s,W]);return q})())M.push([bx(b-a,.051,.5,(a+b)/2,y+.025,-.36),'#6f654f']);mesh(M,base);
 // arch stones and the deep sill
 const A=[];for(let i=0;i<11;i++){const a=Math.PI*(i+.5)/11;A.push([bx(.24,.21,.80,0,0,-.36).rotateZ(a).translate(WX+Math.cos(a)*(WW+.10),WT+Math.sin(a)*(WW+.10),0),STN[i%6]])}
 for(let i=0;i<6;i++)for(const s of[-1,1])A.push([bx(.22+.08*(i%2),.288,.80,WX+s*(WW+.10+.04*(i%2)),WB+.15+i*.292,-.36),STN[(i*2+s+6)%6]]);
 A.push([bx(2*WW+.5,.13,.92,WX,WB-.065,-.30),'#cbbf9f']);mesh(A,base)}
// side walls, ceiling, floor
mesh([[bx(.3,HH+1,D+3,-W-.36,HH/2,D/2-1),'#6f654f'],[bx(.3,HH+1,D+3,W+.36,HH/2,D/2-1),'#6f654f'],[bx(2*W+1.4,.2,D+3,0,-.17,D/2-1),'#4b4437'],[bx(2*W+1.4,.2,D+3,0,HH+.25,D/2-1),'#4d3a28'],[bx(.5,HH+.6,.6,-W-.22,HH/2,-.30),'#6f654f'],[bx(.5,HH+.6,.6,W+.22,HH/2,-.30),'#6f654f'],[bx(2*W+.4,.30,.5,0,-.02,-.36),'#6f654f']],base);
{const P=[];for(const s of[-1,1])for(let r=0;r<12;r++){let z=0;while(z<D){const w=.36+.36*R0();P.push([bx(.2,.28,w-.012,s*(W+.09+R0()*.02),(r+.5)*.292,z+w/2),STN[Math.floor(R0()*6)]]);z+=w}P.push([bx(.1,.3,D,s*(W+.12),(r+.5)*.292,D/2),'#6f654f'])}
 mesh(P,MED);
 const Q=[[bx(2*W+.6,.1,D+.8,0,HH+.09,D/2-.35),'#4d3a28']];for(let i=0;i<6;i++)Q.push([bx(2*W+.3,.24,.2,0,HH-.08,.55+i*1.35),i%2?'#5a412a':'#614730']);Q.push([bx(.3,.3,D,-1.9,HH-.30,D/2),'#4f3924'],[bx(.3,.3,D,1.9,HH-.30,D/2),'#543c26']);mesh(Q,MED);
 const T=[];for(let i=0;i<13;i++)for(let k=0;k<11;k++){const o=(k%2)*.28;T.push([bx(.555,.06,.70,-W+i*.57+o,-.03-R0()*.008,.33+k*.71),['#8c8069','#7d7260','#978b72','#857a63'][Math.floor(R0()*4)]])}T.push([bx(2*W+.4,.05,D,0,-.07,D/2),'#4b4437']);mesh(T,MED)}
// fireplace: the same stones in every century
const FX=2.15;{const P=[];for(const s of[-1,1]){for(let i=0;i<4;i++)P.push([bx(.26,.29,.56,FX+s*.74,.145+i*.295,.26),STN[(i+s+3)%6]]);P.push([bx(.34,.12,.66,FX+s*.74,1.24,.30),'#cbbf9f'])}P.push([bx(1.95,.24,.62,FX,1.42,.28),'#c2b592'],[bx(2.1,.09,.72,FX,1.585,.32),'#d2c6a6'],[bx(1.4,1.3,.06,FX,.65,.03),'#2b241d'],[bx(1.36,.05,.6,FX,.02,.28),'#5a5244']);
 for(let i=0;i<8;i++){const h=.24,w=lerp(1.75,1.15,i/7);P.push([bx(w,h-.01,lerp(.52,.34,i/7),FX,1.75+i*h,.20),STN[(i*5)%6]])}mesh(P,base)}
const logs=grp(R,FX,.10,.28);mesh([[new Le(.055,.06,.7,8).rotateZ(1.57).translate(0,.05,.06),'#4a3322'],[new Le(.05,.055,.62,8).rotateZ(1.5).rotateY(.3).translate(.03,.14,0),'#5b3f29'],[new Le(.05,.05,.6,8).rotateZ(1.62).rotateY(-.35).translate(-.03,.05,-.08),'#3c2a1d']],logs);
// flames: unlit shader cards
const flameMat=(c1,c2,c3)=>new Vt({transparent:true,depthWrite:false,side:un,fog:false,uniforms:{t:{value:0},k:{value:1},a:{value:Bo(c1)},b:{value:Bo(c2)},c:{value:Bo(c3)}},vertexShader:'varying vec2 q;attribute vec2 uv2x;void main(){q=uv2x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform float t,k;uniform vec3 a,b,c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float y=q.y,x=q.x-.5;x+=(n(vec2(y*3.-t*3.,1.7))-.5)*.26*y;float w=.36*pow(max(0.,sin(3.1416*pow(clamp(y/max(k,.001),0.,1.),.62))),.8);float d=1.-smoothstep(w*.35,w,abs(x)+(n(vec2(x*7.,y*4.-t*3.4))-.5)*.10*y);if(k<.02)discard;vec3 co=mix(a,b,smoothstep(.05,.55,y/k+abs(x)*1.6));co=mix(co,c,smoothstep(.5,1.,y/k));gl_FragColor=vec4(co,d*.96);\n#include <colorspace_fragment>\n}`});
const card=(p,w,h,m)=>{const g=geom([-w/2,0,0,w/2,0,0,w/2,h,0,-w/2,0,0,w/2,h,0,-w/2,h,0]);g.setAttribute('uv2x',new K.Ke([0,0,1,0,1,1,0,0,1,1,0,1],2));const x=new He(g,m);x.frustumCulled=false;x.renderOrder=6;p.add(x);return x};F.card=card;F.flameMat=flameMat;
const fl=[0,1,2].map(i=>{const m=card(logs,.42+.1*i,.62-.1*i,flameMat('#fff0b8','#f5a23c','#c4531d'));m.position.set((i-1)*.19,.06,.02+.04*i);return m});
// ---- the outside, seen through the window ----
const back=new He(geom([-60,-14,0,60,-14,0,60,34,0,-60,-14,0,60,34,0,-60,34,0]),new Vt({depthWrite:false,fog:false,side:un,uniforms:{a:{value:Bo('#f7d9a0')},b:{value:Bo('#7fb0ac')},g:{value:Bo('#9fae8c')},s:{value:0}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform vec3 a,b,g;uniform float s;void main(){vec3 c=mix(a,b,smoothstep(0.,20.,q.y));for(int i=0;i<4;i++){float f=float(i);float h=3.4-f*1.7+sin(q.x*(.09+f*.05)+f*2.1)*(1.5-.2*f)+sin(q.x*.31+f)*.35;vec3 m=mix(a,g,.22+.2*f);if(q.y<h)c=mix(m,vec3(.93,.93,.90),s*(.45+.1*f));}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));back.position.set(WX,0,-46);R.add(back);
const tree=grp(R,WX+1.05,-.2,-3.4);mesh([[loft([[0,-3,.13,.13],[.02,.6,.10,.10],[-.10,1.6,.075,.075],[-.32,2.5,.045,.045],[-.55,3.2,.02,.02]],7),'#5a4634'],[loft([[-.05,1.3,.05,.05],[-.45,1.75,.035,.035],[-.95,2.0,.012,.012]],6),'#5a4634'],[loft([[-.15,1.9,.045,.045],[.2,2.5,.03,.03],[.35,3.1,.01,.01]],6),'#5a4634'],[loft([[-.3,2.4,.03,.03],[-.8,2.55,.02,.02],[-1.2,2.4,.008,.008]],6),'#5a4634']],tree);
const LV={spring:['#b7c46a','#cfd58a','#e9d8c4'],summer:['#6f8a48','#7e9850','#5f7a40'],autumn:['#d08c34','#c26a2c','#e0ab4c'],winter:['#eef0ea','#e2e6e0','#f6f5ee']},crowns={};for(const[n,c]of Object.entries(LV)){const P=[],r=rng(5);for(let i=0;i<(n==='winter'?9:34);i++){const a=r(),x=lerp(-1.35,.5,a)+.1*r(),y=1.7+1.6*r()+(.4-Math.abs(a-.5))*.6;P.push([n==='winter'?new rn(.09+.05*r(),0).scale(2.2,.35,1).translate(x,y-.1,-.1+.2*r()):new rn(.13+.13*r(),0).rotateY(r()*3).translate(x,y,-.25+.5*r()),c[i%3]])}crowns[n]=mesh(P,tree)}
F.season=n=>{for(const k in crowns)crowns[k].visible=k===n;back.material.uniforms.s.value=F._sky==='night'?.10:n==='winter'?1:0;const U=back.material.uniforms;const q={spring:['#f7e3b8','#8fb9b0','#a9b98a'],summer:['#f6e2ae','#7aaeab','#8fa56e'],autumn:['#f3c98a','#8aa9a0','#b08f58'],winter:['#e6e4d6','#9fb8b5','#c9cdc2'],night:['#33494a','#101d22','#1d2b2b'],now:['#f8dfae','#83b3ae','#97aa7c']}[F._sky||n]||0;if(q){U.a.value.copy(Bo(q[0]));U.b.value.copy(Bo(q[1]));U.g.value.copy(Bo(q[2]))}};
// ---- medieval things ----
{const L=[];for(let i=-2;i<=2;i++)L.push([bx(.016,2.56,.016,WX+i*.29,WB+1.27,-.52),'#3a352c']);for(let i=0;i<9;i++)L.push([bx(2*WW,.013,.013,WX,WB+.29*i+.1,-.52),'#3a352c']);mesh(L,MED);
 // tapestry with the castle, a chest, a table with a candle, pelts
 const T=[[bx(.95,1.5,.02,.62,1.95,.05),'#3f5a4a'],[bx(.83,1.38,.02,.62,1.95,.06),'#a8792f'],[bx(.75,1.30,.02,.62,1.95,.07),'#4a6655'],[new Le(.02,.02,1.15,8).rotateZ(1.57).translate(.62,2.73,.06),'#5a3f28']];for(const[w,h,x,y]of[[.34,.20,0,-.18],[.09,.40,-.18,-.08],[.09,.40,.18,-.08],[.12,.52,0,-.02]])T.push([bx(w,h,.02,.62+x,1.95+y,.08),'#d8b25c']);for(const x of[-.18,0,.18])T.push([new Le(0,.075,.14,4).scale(1,1,.2).translate(.62+x,1.95+(x?.19:.31),.085),'#8f5f28']);mesh(T,MED);
 mesh([[bx(1.15,.5,.55,-2.85,.27,.42),'#5b3e26'],[bx(1.2,.10,.6,-2.85,.57,.42),'#6a4a2e'],[bx(.05,.62,.6,-3.2,.31,.42),'#33302a'],[bx(.05,.62,.6,-2.5,.31,.42),'#33302a'],[bx(.12,.14,.03,-2.85,.50,.72),'#8f7a4c']],MED)}
const table=grp(R,.22,0,1.05);mesh([[new Le(.40,.40,.05,10).translate(0,.72,0),'#6b4a2d'],[new Le(.05,.07,.70,8).translate(0,.36,0),'#523722'],[new Le(.24,.28,.05,8).translate(0,.03,0),'#523722']],table);
const candle=(p,x,y,z)=>{const g=grp(p,x,y,z);mesh([[new Le(.055,.065,.018,10).translate(0,.01,0),'#7d6a3f'],[new Le(.021,.024,.15,9).translate(0,.09,0),'#efe2bf'],[new Le(.0025,.0025,.022,5).translate(0,.174,0),'#2a2018']],g);const f=card(g,.075,.105,flameMat('#fff6d0','#f7b14a','#d9742a'));f.position.y=.172;return{g,f}};F.candle=candle;const cd=candle(table,.08,.745,.02);
// the big chair by the fire, wood and pelt
const CX=1.02,CZ=1.95,CA=Math.PI+.34,cc=Math.cos(CA),cs_=-Math.sin(CA);const chair=grp(R,CX,0,CZ);chair.rotation.y=CA;const chairM=grp(chair);mesh([[bx(.62,.07,.62,0,.44,0),'#5d4028'],[bx(.08,1.35,.64,-.31,.72,0),'#5d4028'],[bx(.10,.10,.70,-.31,1.42,0),'#6d4c30'],...[-1,1].flatMap(s=>[[bx(.06,.44,.06,.27,.22,s*.28),'#4e3521'],[bx(.06,.44,.06,-.29,.22,s*.28),'#4e3521'],[bx(.60,.05,.07,0,.72,s*.31),'#6d4c30'],[bx(.05,.28,.05,.25,.58,s*.31),'#4e3521']]),[loft([[-.27,1.30,.02,.22],[-.25,.9,.03,.27],[-.22,.52,.04,.29],[.1,.50,.03,.30],[.30,.47,.03,.27],[.33,.25,.015,.2]],9),'#8d7a5f']],chairM);
F.R={base,logs,fl,table,cd,chair,chairM,tree,back,WX,WB,WT,WW,W,D,FX,bx,STN};
// ---- people of the first life ----
const TUN={skin:'#d9a57c',top:'#49604f',top2:'#3a4d40',leg:'#4a3b2c',shoe:'#3b2a1c',coat:'#3f5446',cape:'#35483c',style:'bob',brow:'#2e211a'};
const kn=[person({...TUN,hair:'#3a2a1f',hair2:'#4a3627',hair3:'#30231a'}),person({...TUN,hair:'#4a3a2e',hair2:'#5a4738',beard:.6,cape:'#5a4226',top:'#7a5a34',top2:'#5f4528',coat:'#6d5030'}),person({...TUN,hair:'#a39b8c',hair2:'#b3ab9b',hair3:'#8f8778',cape:'#3f372c',brow:'#8b8478',beard:.9,top:'#54483a',top2:'#40372c',coat:'#4a4034'}),person({...TUN,hair:'#e8e3d6',hair2:'#f1ede2',hair3:'#d3ccbc',cape:'#443d33',brow:'#d6d0c2',beard:1.15,top:'#5b5347',top2:'#443e35',coat:'#4f483d',skin:'#d2a182'})];kn.forEach(k=>{R.add(k.g);k.g.visible=false});F.kn=kn;
const blanket=cloth(6,5,'#7c4f2e',R,'#8a5b36');
F.blanket=blanket;const keyT=key(R,2.1);F.keyR=keyT;
const place=(p,x,z,ry)=>{p.g.visible=true;p.g.position.set(x,0,z);p.g.rotation.y=ry};F.place=place;
const LIGHT={amb:.62,night:.4,expo:1.0,sky:'#b9b49a',gnd:'#4a3a28',top:'#5f8f8c',hor:'#f3cf94',glow:'#ffe2a0'};
F.roomLight=(az,el,col,si,amb,fire,t,fp)=>{F.sunAt({...LIGHT,sun:[az,el,col,si],amb},[O,1.2,3],[6.2,5.4],26);const w=S.warm[0];w.color.set('#ff9a48');w.position.set(...(fp||[O+FX-.1,.75,1.0]));w.distance=9;w.decay=1.3;F._warm=fire*(1+.10*Math.sin(t*11)+.07*Math.sin(t*17.3+1));w.intensity=F._warm;S.warm[1].intensity=0};
const reset=()=>{F.inside(1);MED.visible=true;HOT.visible=false;kn.forEach(k=>k.g.visible=false);chairM.visible=true;table.visible=true;logs.visible=true;blanket(()=>[0,-9,0]);if(F.hotReset)F.hotReset();keyT.visible=true;keyT.position.set(WX+.30,WB+.012,-.12);keyT.rotation.set(-1.57,0,.7);cd.g.visible=true;cd.f.visible=false;fl.forEach(f=>f.visible=true)};F.roomReset=reset;
const flames=(t,k=1)=>{fl.forEach((f,i)=>{f.material.uniforms.t.value=t+i*7;f.material.uniforms.k.value=k*(.86+.12*Math.sin(t*5+i*2))});cd.f.material.uniforms.t.value=t*.6};F.flames=flames;
const CAMR=(k,h=[0,0])=>F.setCam({p:[O-.05+h[0]+.12*k,1.62+h[1],7.75-.75*k],l:[O+.10+.05*k,1.42,0],fov:31,fn:30,ff:200});F.CAMR=CAMR;
const day=(t,az0,az1,el,dur)=>[lerp(az0,az1,cl(t/dur)),el];
// C0: he puts the key on the sill of his window. C1..C3: the years
F.SHOT.C0=t=>{reset();F._sky=null;F.season('spring');const k=kn[0];k.still();place(k,WX+.02,.62,Math.PI/2);const a=sm(.3,1.3,t)*(1-sm(2.3,3.2,t));k.R.a.rotation.z=lerp(0,1.12,a);k.R.b.rotation.z=lerp(.18,.42,a);k.R.a.rotation.x=lerp(.07,-.18,a);k.L.a.rotation.z=.12;k.tor.rotation.z=-.12*a;k.hd.rotation.z=.10-.24*a+.12*sm(2.4,3.2,t);k.hd.rotation.y=.12*Math.sin(t*.6);if(t<1.35){keyT.position.set(WX+.27,lerp(1.02,WB+.05,sm(.3,1.35,t)),lerp(.42,-.10,sm(.3,1.35,t)))}
 F.roomLight(188,41,'#ffdca4',12,2.1,1.4,t);flames(t,.55);CAMR(t/16,hand(t,.003))};
const sitter=(i,sea,t,az0,az1,dur,t0,o={})=>{reset();F._sky=null;F.season(sea);const k=kn[i];k.sit();place(k,CX+cc*-.04,CZ+cs_*-.04,CA);k.g.position.y=.02;const br=Math.sin(t*1.6)*.012;k.tor.rotation.z=(o.lean??.02)+br;k.hd.rotation.z=o.head??-.02;k.hd.rotation.y=(o.look??.0)+.05*Math.sin(t*.8);if(o.arm)o.arm(k,t);F.roomLight(lerp(az0,az1,t/dur),o.el||42,o.col||'#ffd9a0',o.si||9,o.amb||2.0,o.fire||1.6,t);flames(t+i*3,.8);CAMR((t+t0)/16,hand(t+t0,.003))};
F.SHOT.C1=t=>sitter(1,'summer',t,205,168,2.4,3,{el:48,si:11,look:-.5,arm:k=>{k.R.b.rotation.z=1.5;k.L.b.rotation.z=.9}});
F.SHOT.C2=t=>sitter(2,'autumn',t,200,166,2.4,5,{el:36,col:'#ffc47a',look:-.55,lean:-.05,head:.05});
F.SHOT.C3=t=>{sitter(3,'winter',t,192,172,3.4,7,{el:38,col:'#f6ecd4',si:8,amb:1.8,fire:2.6,look:-.75,lean:-.10,head:.10});const g=kn[3].g;blanket((u,v)=>{const f=.0+u*.56,w=(v-.5)*.66,q=CX+cc*f+Math.sin(CA)*w,z=CZ+cs_*f+Math.cos(CA)*w;return[q,.66-u*u*.10-Math.abs(v-.5)*Math.abs(v-.5)*.9-(u>.8?(u-.8)*1.7:0),z]})};
// N: night, the candle and the key on the sill. The flame goes out.
const cs=candle(R,WX-.12,WB,-.14);const smM=new Vt({transparent:true,depthWrite:false,side:un,fog:false,uniforms:{t:{value:0},k:{value:0}},vertexShader:'varying vec2 q;attribute vec2 uv2x;void main(){q=uv2x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform float t,k;void main(){float y=q.y;float c=.5+sin(y*9.-t*2.6)*.10*y+sin(y*21.-t*4.)*.035*y;float w=.018+.075*y;float a=exp(-pow((q.x-c)/w,2.))*smoothstep(0.,.03,y)*(1.-smoothstep(.45,1.,y))*smoothstep(y-.05,y+.15,t*.62);float c2=.5-sin(y*8.-t*2.2+1.)*.09*y;a+=.6*exp(-pow((q.x-c2)/(w*.7),2.))*smoothstep(.1,.3,y)*(1.-smoothstep(.4,.95,y))*smoothstep(y-.05,y+.15,t*.62);gl_FragColor=vec4(.78,.80,.76,a*k*.62);\n#include <colorspace_fragment>\n}`});const smC=card(R,.26,.62,smM);smC.position.set(WX-.12,WB+.183,-.13);
F.SHOT.N=t=>{reset();F._sky='night';F.season('winter');F._sky=null;MED.visible=true;cs.g.visible=true;const out=2.25,k=1-sm(out-.35,out,t);cs.f.visible=k>.02;cs.f.material.uniforms.t.value=t*.8;cs.f.material.uniforms.k.value=k*(.9+.06*Math.sin(t*9));keyT.position.set(WX+.10,WB+.014,-.05);keyT.rotation.set(-1.57,0,.95);
 const s=t-out;smC.visible=s>-.1;smM.uniforms.t.value=Math.max(0,s);smM.uniforms.k.value=sm(-.05,.25,s)*(1-sm(1.6,2.7,s));
 F.roomLight(176,34,'#a9c4c4',1.7+.7*(1-k),.40,0,t);const w=S.warm[0];w.position.set(O+WX-.12,WB+.26,-.02);w.distance=3.2;w.color.set('#ffb060');w.intensity=1.5*k*(1+.08*Math.sin(t*13)+.06*Math.sin(t*21));const h=hand(t,.0012);F.setCam({p:[O+WX+.42+h[0],WB+.36+h[1]-.03*t/4,.98-.05*t/4],l:[O+WX+.0,WB+.085,-.12],fov:22,fn:30,ff:200})};
const r0=F.roomReset;const late=()=>{cs.g.visible=false;smC.visible=false};
for(const n of['C0','C1','C2','C3'])((f)=>{F.SHOT[n]=t=>{f(t);late()}})(F.SHOT[n]);F.late=late;
})();
