(()=>{const {He,it,j,Le,rn,st,Bo}=K,{loft,mesh,grp,cloth,rng,lerp,sm,TAU,geom}=F;
// A person, metres, facing +x, feet at y=0. Every joint is a group: rotation.z bends in the walking plane.
F.person=(o={})=>{const g=new it(),C={skin:'#e0ab84',top:'#26241f',top2:'#1b1a17',leg:'#2d2a26',shoe:'#cfd2c6',hair:'#6b4428',hair2:'#8a5a34',...o};
 const pel=grp(g,0,.93,0),tor=grp(pel,0,.05,0),nk=grp(tor,.005,.50,0),hd=grp(nk,.01,.09,0),B=o.build||1;
 mesh([[loft([[0,.10,.105,.145*B],[0,0,.125,.165*B],[-.005,-.09,.12,.155*B],[0,-.14,.07,.12]],10),C.leg]],pel);
 mesh([[loft([[0,-.04,.112*B,.145*B],[.005,.12,.115*B,.15*B],[.012,.30,.135*B,.185*B],[.005,.40,.118*B,.182*B],[0,.465,.085,.135],[0,.52,.05,.06]],12),C.top]],tor);
 if(o.coat)mesh([[loft([[0,.30,.15,.20],[.005,0,.155,.20],[0,-.30,.185,.235],[-.01,-.52,.20,.25]],12),C.coat]],pel);
 if(o.collar)mesh([[loft([[0,-.06,.075,.085],[.006,.04,.062,.066],[.008,.075,.066,.07]],10),C.top2]],nk);
 mesh([[loft([[0,-.05,.052,.055],[.008,.08,.047,.05]],8),C.skin]],nk);
 // head: skull, jaw, nose
 mesh([[loft([[.035,-.015,.045,.040],[.022,.03,.082,.062],[.010,.085,.100,.075],[.0,.145,.104,.079],[-.008,.20,.090,.072],[-.012,.235,.055,.045],[-.012,.25,.015,.015]],12),C.skin],[loft([[.103,.125,.010,.010],[.118,.085,.018,.014],[.100,.070,.010,.014]],6),C.skin]],hd);
 for(const s of[1,-1])mesh([[new st(.012,.010,.030).rotateY(-s*.35).translate(.094,.122,s*.036),'#2a1c14'],[new st(.012,.007,.042).rotateY(-s*.35).translate(.094,.146,s*.037),o.brow||C.hair]],hd);
 mesh([[new st(.010,.007,.034).translate(.092,.038,0),o.lip||'#a8644f']],hd);
 const arm=s=>{const a=grp(tor,0,.395,s*.168*B),b=grp(a,0,-.28,0),c=grp(b,0,-.25,0);mesh([[loft([[0,.062,.012,.014],[0,.05,.038,.036],[0,.015,.060,.054],[0,-.06,.062,.056],[0,-.28,.045,.042]],9),C.top]],a);mesh([[loft([[0,.02,.047,.044],[0,-.22,.036,.034]],8),C.top],[new Le(.038,.04,.03,8).translate(0,-.215,0),C.top2]],b);
  mesh([[loft([[0,.01,.027,.018],[.004,-.05,.036,.018],[.006,-.10,.030,.014],[.004,-.165,.012,.010]],7),o.glove||C.skin],[loft([[.026,-.03,.012,.011],[.045,-.075,.011,.010],[.05,-.105,.007,.007]],5),o.glove||C.skin]],c);return{a,b,c}};
 const leg=s=>{const a=grp(pel,0,-.03,s*.085),b=grp(a,0,-.42,0),c=grp(b,0,-.41,0);mesh([[loft([[0,.06,.08,.075],[0,-.05,.088,.080],[0,-.42,.056,.052]],9),C.leg]],a);mesh([[loft([[0,.03,.056,.052],[-.008,-.12,.058,.05],[0,-.40,.036,.036]],8),C.leg]],b);mesh([[loft([[-.055,-.035,.028,.036],[.02,-.03,.045,.042],[.12,-.052,.026,.040],[.165,-.058,.012,.022]],8),C.shoe]],c);return{a,b,c}};
 const L=arm(-1),R=arm(1),lL=leg(-1),lR=leg(1),P={g,pel,tor,nk,hd,L,R,lL,lR,C,tick:[]};
 if(o.cape)mesh([[loft([[-.01,.20,.175*B,.262*B],[-.01,.27,.178*B,.268*B],[0,.36,.165*B,.252*B],[.0,.435,.135*B,.205*B],[.0,.485,.092,.125],[.0,.53,.072,.082]],14),o.cape]],tor);
 if(o.style==='long'||o.style==='bob'){const bob=o.style==='bob'; // long wavy hair: a cap and eleven locks
  mesh([[loft([[-.03,.07,.098,.088],[-.022,.15,.116,.094],[-.018,.215,.105,.084],[-.016,.255,.06,.05],[-.016,.27,.012,.012]],12),C.hair]],hd);
  const R0=rng(8),NL=bob?19:15,locks=[];for(let i=0;i<NL;i++){const a=lerp(bob?-2.2:-2.05,bob?2.2:2.05,i/(NL-1)),len=bob?.17+.05*R0()-.03*Math.max(0,Math.abs(a)-1.6):.50+.12*R0(),ph=R0()*6,c=bob?[C.hair,C.hair2,C.hair3||C.hair][i%3]:[C.hair,C.hair2,'#5a3820'][i%3];locks.push([cloth(13,2,c,hd,c),a,len,ph])}
  P.tick.push((t,w=1,lg=[0,0])=>{for(const[f,a,len,ph]of locks){const bx=-.02-Math.cos(a)*.105,bz=Math.sin(a)*.092,front=Math.max(0,-Math.cos(a));f((u0,v)=>{const cr=Math.min(1,u0/.2)*1.5708,rr=.02+.98*Math.sin(cr),up=.070*Math.cos(cr),u=Math.max(0,(u0-.2)/.8);const k=u*u,wv=Math.sin(u*(bob?5:11)+ph)*(bob?.010:.018)*(.3+u),x=-.02+(bx+.02)*rr-Math.cos(a)*((bob?.022:.05)*Math.sin(u*2.6))-k*.03*w+Math.sin(t*1.6+ph+u*3)*.018*w*u,z=bz*rr*(1+(bob?.16:.62)*Math.sin(Math.min(1,u*1.6)*1.57))+wv,y=.207+up-u*len+.03*front*u;const d=(v-.5)*(.064+.018*Math.sin(u*9+ph))*(.45+.55*rr)*(1-.55*u*u);return[x+d*Math.sin(a)*1.0+wv*.4+lg[0]*Math.pow(u,1.6),y+(Math.abs(lg[0])+Math.abs(lg[1]))*.12*u*u,z+d*Math.cos(a)+lg[1]*Math.pow(u,1.6)]})}});
 }else if(o.style==='short')mesh([[loft([[-.045,.05,.075,.080],[-.032,.13,.108,.090],[-.020,.20,.112,.087],[-.014,.245,.080,.066],[-.01,.262,.02,.02]],10),C.hair]],hd);
 if(o.beard)mesh([[loft([[.055,.055,.055,.055],[.055,-.01,.062,.052],[.06,-.06*o.beard,.045,.035],[.055,-.14*o.beard,.012,.012]],9),C.hair2]],hd);
 P.still=()=>{for(const x of[tor,nk,hd,pel,...[L,R,lL,lR].flatMap(q=>[q.a,q.b,q.c])])x.rotation.set(0,0,0);pel.position.y=.93;L.a.rotation.x=-.07;R.a.rotation.x=.07;L.b.rotation.z=R.b.rotation.z=.18};
 P.walk=(s,k=1)=>{P.still();const q=TAU*s;for(const[l,ph]of[[lL,0],[lR,Math.PI]]){const w=Math.sin(q+ph),c=Math.max(0,Math.cos(q+ph));l.a.rotation.z=(.42*w+.04)*k;l.b.rotation.z=-(.10+.85*c*c)*k;l.c.rotation.z=(.12*w+.1)*k}for(const[a,ph]of[[L,Math.PI],[R,0]]){const w=Math.sin(q+ph);a.a.rotation.z=.36*w*k;a.b.rotation.z=.22+.18*Math.max(0,w)*k}pel.position.y=.93-.018*k+.018*k*Math.cos(q*2);tor.rotation.z=-.03*k;tor.rotation.y=.07*Math.sin(q)*k;pel.rotation.y=-.06*Math.sin(q)*k};
 P.sit=()=>{P.still();pel.position.y=.52;for(const l of[lL,lR]){l.a.rotation.z=1.48;l.b.rotation.z=-1.50;l.c.rotation.z=.02}tor.rotation.z=.10;for(const a of[L,R]){a.a.rotation.z=.42;a.b.rotation.z=1.05}};
 return P};
// the key: iron shaft and a fob shaped like a castle tower. It is the same model in all three lives.
F.key=(p,scale=1)=>{const g=grp(p);g.scale.setScalar(scale);const B='#8f7a4c',D='#5d4e30',I='#5a5a52';
 mesh([[new Le(.0055,.0055,.085,8).translate(0,-.055,.022),I],[new st(.022,.006,.005).translate(.011,-.092,.022),I],[new st(.017,.006,.005).translate(.009,-.080,.022),I],[new K.Le(.0165,.0165,.006,12,1,false).rotateX(Math.PI/2).translate(0,-.002,.022),I]],g);
 const r=[];for(let i=0;i<18;i++){const a=i/18*TAU,b=(i+1)/18*TAU;r.push([Math.cos(a)*.021,.018+Math.sin(a)*.021,.0018,.0018,.012],[Math.cos(b)*.021,.018+Math.sin(b)*.021,.0018,.0018,.012])}
 for(let i=0;i<r.length;i+=2)mesh([[loft([r[i],r[i+1]],5),'#a7a596']],g);
 const oct=(a,b,h,y)=>new Le(a,b,h,8).translate(0,y,0);
 mesh([[oct(.021,.022,.012,-.112),D],[oct(.0185,.0195,.006,-.103),'#1f1d18'],[oct(.0165,.0175,.010,-.095),B],[oct(.0148,.0152,.034,-.073),B],[oct(.0178,.0165,.004,-.054),B],[oct(.0142,.0145,.014,-.045),B],[oct(.0172,.0160,.004,-.036),B],[oct(.0125,.0160,.008,-.030),D],[oct(.0085,.0125,.008,-.022),D],[oct(.0030,.0085,.007,-.0145),D],[oct(.0038,.0030,.010,-.006),B]],g);
 for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;mesh([[new st(.0055,.016,.0012).translate(0,-.073,.0146).rotateY(a),'#2c2618'],[new Le(.00275,.00275,.0012,8).rotateX(Math.PI/2).translate(0,-.065,.0146).rotateY(a),'#2c2618'],[new st(.0045,.005,.0012).translate(0,-.045,.0138).rotateY(a),'#2c2618']],g)}
 return g};
})();
