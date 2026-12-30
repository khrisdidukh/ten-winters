
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
vec4 earth(vec2 p,float rot,vec3 L,float night){float r=length(p);float px=.0035;float rim=exp(-max(0.,r-1.)*16.);vec3 atm=vec3(.52,.78,.74)*rim*(.35+.65*clamp(dot(vec3(p,0.),L)+.55,0.,1.));if(r>1.)return vec4(atm*(1.-smoothstep(1.,1.22,r)),(1.-smoothstep(1.,1.22,r))*rim);
 vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));float c=cos(rot),s=sin(rot);vec3 q=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);float land=fb3(q*1.6+vec3(3.1,1.7,.4))+.10*(fb3(q*7.)-.5);float m=smoothstep(.485,.505,land);
 vec3 sea=mix(vec3(.10,.26,.29),vec3(.20,.47,.47),smoothstep(.38,.49,land));vec3 ld=mix(vec3(.37,.44,.24),vec3(.66,.60,.40),smoothstep(.50,.66,land+.10*n3(q*9.)));ld=mix(ld,vec3(.93,.92,.85),smoothstep(.72,.86,abs(q.y)+.1*land));vec3 col=mix(sea,ld,m);
 float cl=smoothstep(.50,.68,fb3(q*vec3(2.6,4.6,2.6)+vec3(rot*.12,2.,5.)));col=mix(col,vec3(.96,.95,.89),cl*.88);float d=dot(n,L);float day=smoothstep(-.10,.42,d);vec3 o=col*(day*1.12+.035);float city=m*smoothstep(.60,.80,n3(q*34.))*smoothstep(.5,.72,n3(q*8.+4.));o+=vec3(1.,.72,.34)*city*(1.-smoothstep(-.12,.10,d))*night*(1.-cl);float f=pow(1.-n.z,2.6);o=mix(o,vec3(.60,.84,.79)*(.15+day),f*.72);return vec4(o,1.);}
