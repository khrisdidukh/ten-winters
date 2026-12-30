// Film camera: several moments of an open shutter are added up in linear light, then a lens with real depth of field.
(()=>{const {He,yt,Ke,Vt,un,RT,DT,OC,SC}=K,S=G.S,r=S.r,HALF=1016;S.skip=1;
const W=r.domElement.width,H=r.domElement.height,mk=(w,h,d)=>{const t=new RT(w,h,{type:HALF,minFilter:1006,magFilter:1006,depthBuffer:!!d});if(d)t.depthTexture=new DT(w,h);return t};
const A=mk(W,H,1),ACC=mk(W,H),HF=mk(W>>1,H>>1),HB=mk(W>>1,H>>1);
const oc=new OC(-1,1,1,-1,0,1),vs='varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fs,u,o={})=>{const g=new yt();g.setAttribute('position',new Ke([-1,-1,0,3,-1,0,-1,3,0],3));const m=new He(g,new Vt({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false,fog:false,...o}));m.frustumCulled=false;const s=new SC();s.add(m);return{s,u,run(t){r.setRenderTarget(t);r.render(s,oc)}}};
const add=pass('varying vec2 q;uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(texture2D(a,q).rgb*k,k);}',{a:{value:A.texture},k:{value:1}},{transparent:true,blending:5,blendSrc:201,blendDst:201,blendEquation:100,premultipliedAlpha:true});
// circle of confusion, signed: negative in front of the focus. Pixels at half size.
const COC='uniform sampler2D z;uniform float nr,fr,fo,ap,mx;float lin(vec2 p){float d=texture2D(z,p).r;return nr*fr/(fr-d*(fr-nr));}float coc(vec2 p){float d=lin(p);return clamp(ap*(d-fo)/d,-mx,mx);}';
const U={z:{value:A.depthTexture},nr:{value:.05},fr:{value:300},fo:{value:5},ap:{value:0},mx:{value:14}};
const down=pass('varying vec2 q;uniform sampler2D a;'+COC+'void main(){vec3 c=texture2D(a,q).rgb;gl_FragColor=vec4(min(c,vec3(6.)),coc(q));}',{a:{value:ACC.texture},...U});
const blur=pass(`varying vec2 q;uniform sampler2D a;uniform vec2 px;uniform float mx;void main(){vec4 c=texture2D(a,q);vec3 s=c.rgb;float w=1.,cc=abs(c.a),far=0.;float R=mx;for(int i=1;i<44;i++){float f=float(i),rd=sqrt(f/44.)*R,an=f*2.399963;vec4 t=texture2D(a,q+vec2(cos(an),sin(an))*rd*px);float k=t.a>c.a+.6?min(abs(t.a),cc):abs(t.a);float e=smoothstep(rd-1.2,rd+1.2,k);s+=t.rgb*e;w+=e;far+=t.a<0.?e:0.;}gl_FragColor=vec4(s/w,clamp(far/12.,0.,1.));}`,{a:{value:HF.texture},px:{value:[2/W,2/H]},mx:U.mx});
const out=pass('varying vec2 q;uniform sampler2D a,b;'+COC+`uniform float g;uniform vec2 e;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 s=texture2D(a,q).rgb;float c=abs(coc(q));vec2 E=e*clamp(c*.16,0.,1.);vec4 f=.25*(texture2D(b,q+E*vec2(1.,.4))+texture2D(b,q+E*vec2(-.4,1.))+texture2D(b,q+E*vec2(-1.,-.4))+texture2D(b,q+E*vec2(.4,-1.)));float k=max(smoothstep(.45,1.5,c),f.a);if(ap<=0.)k=0.;vec3 x=mix(s,f.rgb,k);x=mix(x,1.-exp(-(x-.72)/.28)*.28,step(.72,x));gl_FragColor=vec4(clamp(x,0.,1.),1.);\n#include <colorspace_fragment>\ngl_FragColor.rgb+=(h(q*vec2(1931.,811.)+g)-.5)/255.;}`,{a:{value:ACC.texture},b:{value:HB.texture},g:{value:0},e:{value:[2.6/W,2.6/H]},...U});
F.LENS={f:null,a:0};// f = distance in focus, a = aperture in half pixels of blur at infinity (for 960 wide)
let cp=null;const HX=[[.125,.375],[-.375,.125],[.375,-.125],[-.125,-.375],[.25,.05],[-.05,-.2],[-.22,.33],[.1,-.45]];
window.cine=(shot,t,N=4,sh=.022)=>{F.LENS={f:null,a:0,mx:14};F.GH=0;r.autoClear=true;
 for(let i=0;i<N;i++){const T=t+sh*((i+.5)/N-.5),d=.04/N;F.sub=i%2;pose(shot,Math.max(0,T),d);const c=S.cam;c.updateMatrixWorld();const j=HX[i%8];c.projectionMatrix.elements[8]+=j[0]*2/W*1.6;c.projectionMatrix.elements[9]+=j[1]*2/H*1.6;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  r.shadowMap.needsUpdate=i===0;r.setRenderTarget(A);r.setClearColor(0,1);r.clear();r.render(S.scene,c);add.u.k.value=F.GH?(i%2?F.GH:1-F.GH)*2/N:1/N;r.autoClear=i===0;if(i===0){r.setRenderTarget(ACC);r.setClearColor(0,0);r.clear()}r.autoClear=false;add.run(ACC);r.autoClear=true}
 const L=F.LENS,c=S.cam;U.nr.value=c.near;U.fr.value=c.far;U.fo.value=L.f||5;U.ap.value=L.f?L.a*W/1920:0;U.mx.value=L.mx*W/1920;if(L.f){down.run(HF);blur.run(HB)}out.u.g.value=(t*25|0)%97;out.run(null)};
const pose=(shot,t,d)=>{if(F.inside)F.inside(0);if(shot<='B')F.sunAt(F.DAWN);F.SHOT[shot](t);for(const m of F.mists)if(m.material.uniforms.t)m.material.uniforms.t.value=(shot==='B'?40+t:t)*m.userData.sp;S.dirty=true;G.T=100+t+(shot==='B'?6:0)-d;G.api.step(d)};
})();
