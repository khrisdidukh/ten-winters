import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from timeline import S,L,TOTAL
SR=48000;N=int(SR*TOTAL);t=np.arange(N)/SR;rg=np.random.default_rng(4);TAU=2*np.pi
# buses: dry effects, music, voices, each with its own amount of room
B={k:np.zeros((N,2)) for k in('fx','room','mus','vo','hall')}
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def add(bus,x,s,g=1,p=0.):
    i=int(round(s*SR));o=B[bus]
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:o[i:i+n,0]+=x[:n]*g*np.sqrt((1-p)/2)*1.414;o[i:i+n,1]+=x[:n]*g*np.sqrt((1+p)/2)*1.414
def seg(a,b,fi=.4,fo=.4):# local time and envelope of a stretch
    n=int((b-a)*SR);x=np.arange(n)/SR;return n,x,np.clip(x/fi,0,1)*np.clip((b-a-x)/fo,0,1)
def noise(bus,a,b,lo,hi,g,fi=.4,fo=.4,mod=None,o=2):
    n,x,e=seg(a,b,fi,fo)
    for c in(0,1):
        w=bp(rg.standard_normal(n),lo,hi,o)
        if mod:w=w*mod(x+c*.7)
        i=int(a*SR);m=min(n,N-i);B[bus][i:i+m,c]+=(w*e*g)[:m]
def hit(f,g,d=34,nz=.55,lo=220,hi=1500,sw=18):
    x=np.arange(int(.3*SR))/SR;return g*(np.sin(TAU*(f*x+sw*(1-np.exp(-x*40))/40))*np.exp(-x*d)+nz*bp(rg.standard_normal(len(x)),lo,hi)*np.exp(-x*d*1.6))
def ping(f,g,d,r=((1,1),(2.76,.5),(5.4,.25)),T=3):
    x=np.arange(int(T*SR))/SR;return g*sum(a*np.sin(TAU*f*q*x)*np.exp(-x*d*(1+.35*q)) for q,a in r)
def bell(f,g,T=6):
    x=np.arange(int(T*SR))/SR;return g*sum(a*np.sin(TAU*f*r*x)*np.exp(-x*d) for r,a,d in((.5,.5,.6),(1,1,.9),(1.19,.55,1.3),(1.5,.35,1.7),(2,.5,2.2),(2.74,.25,3.2),(3.76,.12,5)))*np.clip(x/.004,0,1)
def heart(s,g=.5):
    x=np.arange(int(.35*SR))/SR;h=np.sin(TAU*(46*x+10*(1-np.exp(-x*30))/30))*np.exp(-x*13);add('fx',h,s,g);add('fx',h,s+.27,g*.7)
def fire(a,b,g=1):
    noise('room',a,b,90,420,.020*g,.3,.3)
    for _ in range(int((b-a)*9)):
        s=rg.uniform(a,b);x=np.arange(int(.05*SR))/SR;add('room',bp(rg.standard_normal(len(x)),900,5200)*np.exp(-x*rg.uniform(90,260)),s,g*rg.uniform(.02,.11),rg.uniform(.1,.7))
def birds(a,b,g=.02):
    s=a+.2
    while s<b-.5:
        f=rg.uniform(2500,3900);p=rg.uniform(-.8,.8)
        for k in range(rg.integers(2,6)):
            x=np.arange(int(.09*SR))/SR;add('room',np.sin(TAU*(f*x+rg.uniform(-3000,3500)*x*x))*np.sin(np.pi*x/.09)**2,s+k*.12,g*rg.uniform(.4,1),p)
        s+=rg.uniform(.7,1.5)
def steps(a,rate,t0,t1,g,kind='wood',p=0):
    k=0
    while True:
        T=(.25+.5*k)/rate;k+=1
        if T>t1:break
        if T<t0:continue
        if kind=='wood':h=hit(105+rg.uniform(-8,8),g,30,.5,300,2600)
        elif kind=='stone':h=hit(140+rg.uniform(-9,9),g,48,1.0,900,5200)
        else:h=hit(62+rg.uniform(-4,4),g*1.4,20,.5,120,900)
        add('room' if kind=='wood' else 'fx',h,a+T,1,p+.07*(-1)**k)
A=S['A']
def landings(D,step,n0,n1,T,d0=None):
    # the moment a heel touches the ground, taken from the same footsteps as the picture
    q=np.linspace(0,T,int(T*400));v=np.array([D(x) for x in q]);o=[]
    for i in range(n0,n1+1):
        d=(d0 or 0)+i*step-.52*step
        k=np.searchsorted(v,d)
        if 0<k<len(q):o.append(q[k])
    return o
def stopper(v,l,dec):
    def f(t):
        d=v*t;s0=l-dec
        if d<s0:return d
        q=(t-s0/v)/(dec/v*2);return l if q>=1 else s0+dec*(1-(1-q)**2)
    return f
P=np.array([[1.02,5.75],[0,3.0],[-.94,1.7],[-.98,.66]]);u=np.linspace(0,1,201)[:,None];bz=(1-u)**3*P[0]+3*(1-u)**2*u*P[1]+3*(1-u)*u*u*P[2]+u**3*P[3];LEN=np.hypot(*np.diff(bz,axis=0).T).sum()
def H1D(t):
    d=1.42*(t+.30);s0=LEN-1.25
    if d<s0:return d
    q=(t-(s0/1.42-.30))/(1.25/1.42*2);return LEN if q>=1 else s0+1.25*(1-(1-q)**2)
def H3D(t):
    if t<4.05:return 0
    q=t-4.05;return 1.32*q*q/1.24 if q<.62 else 1.32*(q-.31)
W1D=lambda t:stopper(.385,.186*9,.40)(t+.55)
A1D=lambda t:.292*t+.10
A2D=lambda t:stopper(.30,.172*5,.34)(t+.35)
def walk(a,D,step,n1,T,g,kind,p=0,near=None):
    for k,x in enumerate(landings(D,step,1,n1,T)):
        G=g*(near(x) if near else 1)*rg.uniform(.85,1.1)
        if kind=='wood':h=hit(105+rg.uniform(-8,8),G,30,.5,300,2600);e=hit(150+rg.uniform(-9,9),G*.45,55,.8,700,3600)
        elif kind=='stone':h=hit(140+rg.uniform(-9,9),G,48,1.0,900,5200);e=hit(190,G*.4,70,1,1500,6000)
        else:h=hit(58+rg.uniform(-4,4),G*1.5,18,.5,120,900);e=hit(80,G*.5,40,.9,300,1800)
        b='room' if kind=='wood' else 'fx';add(b,h,a+x,1,p+.06*(-1)**k);add(b,e,a+x+.085,1,p+.06*(-1)**k)

# ---------------------------------------------------------------- first life
noise('fx',0,S['C0'],180,900,.050,.8,.25,lambda x:.6+.4*np.sin(x*.9))
F=1.75
for t0,t1,rate,base,vol in[(0,5.6,.66,0,.24),(5.6,9.0,.66,6,.50)]:# the ride is slowed down, so the hooves are slow and deep
    for k in range(60):
        for j,ph in enumerate((0,.09,.46,.57)):
            T=t0+((k+ph+.62)/F-base)/rate
            if t0<=T<t1:add('fx',hit(62+7*j+rg.uniform(-4,4),1.15*vol*(.8+.2*rg.random())*(1 if j%2 else .75)*min(1,(9.05-T)/.8+.25)),T,1,-.25+.5*min(1,T/5.6) if t0<1 else 0)
birds(1,8.5,.012)
def breath(s,d,g,lo=500,hi=2600):
    x=np.arange(int(d*SR))/SR;add('fx',bp(rg.standard_normal(len(x)),lo,hi)*np.sin(np.pi*x/d)**2,s,g)
E=S['E1'];breath(E+.1,.9,.030);breath(E+1.35,1.0,.024)
c0,c1,c2,c3=(S[k] for k in('C0','C1','C2','C3'));e2=S['E2'];n0=S['N']
fire(c0,e2+5.2);noise('room',e2+5.0,n0+4.6,60,300,.018,.2,1.5)
birds(c0,c1+.2,.020);add('room',ping(1750,.10,7),c0+1.12,1,-.1);add('room',ping(2390,.05,9),c0+1.18,1,0);add('room',hit(210,.10,60,.8,500,3000),c0+1.12)
noise('room',c1,c2+.5,3800,5600,.010,.4,.5,lambda x:.5+.5*(np.sin(TAU*22*x)>0)*(np.sin(TAU*1.1*x)>-.2)) # summer crickets
noise('room',c2,c3+.5,400,1900,.045,.4,.5,lambda x:.6+.4*np.sin(x*2.1+1)) # autumn wind
for _ in range(60):add('room',bp(rg.standard_normal(700),2500,7000)*np.exp(-np.arange(700)/90),c2+rg.uniform(.2,2.8),.05*rg.random(),rg.uniform(-.8,.2))
noise('room',c3,n0+4.6,260,760,.060,.6,1.2,lambda x:.45+.55*np.sin(x*1.3)**2) # winter in the chimney
heart(e2+3.45,.50);heart(e2+4.45,.36)
add('room',bp(rg.standard_normal(int(.4*SR)),700,4200)*np.exp(-np.arange(int(.4*SR))/SR*11),n0+2.16,.13)
# ---------------------------------------------------------------- second life
e3=S['E3'];t1,t2,k0=S['T1'],S['T2'],S['K'];h1,h2,h3=S['H1'],S['H2'],S['H3']
birds(e3+.4,k0,.022);noise('fx',e3+.3,k0,200,800,.018,.8,.2)
def fountain(a,b,g):noise('fx',a,b,900,7000,g,.5,.15,lambda x:.8+.2*np.sin(x*7))
fountain(t1,t2,.018);fountain(t2,k0,.034)
n,x,e=seg(t1,t2+.5,.4,.5);dist=.35+.9*np.clip(x/3.2,0,1)**1.5;eng=(np.sin(TAU*(58*x+.6*np.sin(x*2)))+.6*np.sin(TAU*116*x)+.35*np.sin(TAU*174*x))*.018+lp(rg.standard_normal(n),700)*.055*(.7+.3*np.sin(TAU*9*x))
i=int(t1*SR);rev=.45+.55*np.clip((4.9-x)/4,0,1);eng=eng*(.55+.45*rev);pn=np.clip((x-2.2)/3.4,-.8,.15);B['fx'][i:i+n,0]+=eng*dist*e*np.sqrt((1-pn)/2)*1.1;B['fx'][i:i+n,1]+=eng*dist*e*np.sqrt((1+pn)/2)*1.1
add('fx',hit(95,.24,26,.8,200,1800),t2-.12,1,-.5) # car door
walk(t2,W1D,.186,9,4.2,.13,'stone',-.2)
def wheels(bus,a,b,g):noise(bus,a,b,300,2600,g,.08,.3,lambda x:.55+.45*np.sign(np.sin(TAU*11*x)))
wheels('fx',t2,t2+3.0,.030)
noise('room',k0+.05,k0+1.02,700,3600,.050,.03,.45);add('room',hit(190,.14,60,.9,500,4000),k0+.98);add('room',ping(1750,.09,8),k0+1.0);add('room',ping(2210,.16,2.2,((1,1),(2.7,.4),(4.1,.2)),4),k0+1.45,1,-.2)
fire(h1,h3+6.6,.75);birds(h1,h2,.009)
walk(h1,H1D,LEN/9,9,5,.20,'wood',.15,lambda x:1-.12*x);wheels('room',h1,h1+1.65,.022);add('room',hit(130,.09,40),h1+1.72,1,.2);add('room',hit(118,.05,50),h1+1.92,1,.2);add('room',ping(1750,.07,8),h1+4.35,1,.05);add('room',hit(210,.07,60,.8,500,3000),h1+4.35)
for q,f in enumerate((880,1318.5,1760,2637)):n,x,e=seg(h1+4.15,h1+6.4,.9,1.2);y=np.sin(TAU*f*x+.6*np.sin(TAU*5*x+q))*e*.010/(1+q*.4);add('hall',y,h1+4.15,1,(-1)**q*.6)
for s in(.78,):add('room',bp(rg.standard_normal(int(.45*SR)),1500,7500)*np.sin(np.pi*np.linspace(0,1,int(.45*SR))**.6)**2,h2+s,.045)
walk(h3,H3D,.60,6,6.2,.17,'wood',.05,lambda x:1.2-.45*(x-4.05));wheels('room',h3+4.3,h3+5.9,.020)
n,x,e=seg(h3+5.55,h3+6.40,.2,.1);add('room',(((x*(70+26*x))%1)-.5)*e*.024,h3+5.55)
add('room',hit(68,.50,17,.7,120,1400),h3+6.42);add('room',hit(420,.10,60,.6,900,3600),h3+6.46)
# ---------------------------------------------------------------- third life
e4,f1,f2,e5,f4,w0=(S[k] for k in('E4','F1','F2','E5','F4','W'));s0,s1,s2=S['S0'],S['S1'],S['S2']
n,x,e=seg(e4+.3,f4+1,1.2,.8)
for f,g in((55,.020),(82.5,.012),(110.3,.007)):add('fx',np.sin(TAU*f*x+.5*np.sin(x*.8))*e*g,e4+.3)
noise('fx',f1,f4+.6,160,700,.030,.5,.3,lambda x:.7+.3*np.sin(x*.7))
for q in range(5):breath(e4+.5+q*2.9,1.2,.020,350,1700);breath(e4+1.9+q*2.9,1.3,.014,300,1200)
walk(f1,A1D,.172,9,4.8,.22,'suit',.1,lambda x:1.35-.17*x);walk(f2,A2D,.172,5,4.5,.17,'suit',-.15)
n,x,e=seg(f4+.35,w0,.25,.03);ig=np.clip(x/.9,0,1)**1.3
for c in(0,1):
    r=lp(rg.standard_normal(n),75,3)*1.5+bp(rg.standard_normal(n),90,420)*.36+bp(rg.standard_normal(n),900,3800)*.05*(rg.random(n)>.985)*9
    B['fx'][int((f4+.35)*SR):int((f4+.35)*SR)+n,c]+=r*ig*e*(.62-.22*np.clip((x-3)/3,0,1))
n,x,e=seg(w0,s0+.5,.1,1.5);add('fx',np.sin(TAU*73.4*x)*e*.014+np.sin(TAU*147*x)*e*.005,w0)
for s,f in((.7,1750),(2.1,2390),(3.4,2093)):add('hall',ping(f,.028,2.4),w0+s,1,.3)
# ---------------------------------------------------------------- the light, the fall, the star
n,x,e=seg(s0+4.3,s1+.6,1.5,.7);y=np.zeros(n)
for f in(523.3,784,1046.5,1568):y+=np.sin(TAU*(f*x)+.8*np.sin(TAU*4.7*x+f))
add('hall',y*e*.009,s0+4.3)
for q in range(16): # glitter while the soul falls
    add('hall',ping([2093,1760,1568,1396.9,1174.7,1046.5,880,784][q//2],.030,3.4),s1+11.2+q*.135,1,(-1)**q*.4)
add('fx',hit(41,.55,7,.15,60,240,8),s1+13.4);add('hall',bell(349.2,.075,7),s1+13.4)
heart(s2+7.38,.55)
# ---------------------------------------------------------------- music
def hz(m):return 440*2**((m-69)/12)
def pad(m,a,b,g,p=0,fi=1.6,fo=1.8,br=1500,vow=False):
    n,x,e=seg(a,b,fi,fo);f=hz(m);y=np.zeros(n)
    for d in(-1.1,-.4,.3,1.2):
        ph=TAU*f*(1+d*.0016)*x+.22*np.sin(TAU*4.5*x+d)+d;y+=sum(np.sin(ph*k)/k**1.7 for k in range(1,7))
    y=lp(y,br)
    if vow:y=y*.35+bp(y,480,820)*1.0+bp(y,950,1300)*.5
    add('mus',y*np.sin(e*np.pi/2)**2*g,a,1,p)
def chord(ms,a,b,g=.017,**k):
    for i,m in enumerate(ms):pad(m,a,b,g*(1.15 if i==0 else 1),0 if i==0 else (-1)**i*.35,**k)
def harp(m,s,g=.10,p=0,dec=.9965):
    f=hz(m);n=int(SR/f);b=rg.uniform(-1,1,n);b=np.convolve(b,np.ones(5)/5,'same');l=int(2.8*SR);y=np.zeros(l);y[:n]=b
    for i in range(n,l,n):q=y[i-n:i];k=min(n,l-i);y[i:i+k]=(.5*(q+np.roll(q,1))*dec)[:k]
    add('mus',y,s,g,p)
def piano(m,s,g=.05,p=0,T=3.2):
    f=hz(m);x=np.arange(int(T*SR))/SR;y=sum(np.sin(TAU*f*k*np.sqrt(1+.0004*k*k)*x)*np.exp(-x*(.9+.55*k+f/900))/k**1.5 for k in range(1,8));y=y*np.clip(x/.006,0,1)+.12*lp(rg.standard_normal(len(x)),500)*np.exp(-x*60);add('mus',y,s,g,p)
def glass(m,s,g=.03,p=0):add('mus',ping(hz(m),g,1.1,((1,1),(2,.35),(3.01,.2)),4.5),s,1,p)
# the theme of the return: D F A D' C A
TH=[62,65,69,74,72,69]
def theme(fn,s,dt,g,tr=0,n=6):
    for i,m in enumerate(TH[:n]):fn(m+tr,s+i*dt+(dt*.35 if i==3 else 0),g*(1.15 if i==3 else 1),(-1)**i*.25)
add('hall',bell(220,.045),1.2,1,.3);add('hall',bell(220,.045),4.0,1,.3)
chord([38,45,50],0,6.6,.019);chord([34,53,58,62],5.0,10.0,.017);chord([38,50,57,65],9.0,14.0,.015)
theme(harp,.5,.46,.11);harp(65,4.1,.10,.1);harp(64,4.55,.10,.2);harp(62,5.0,.11,-.2);theme(harp,5.95,.46,.11)
chord([41,48,57,60],12.8,17.6,.014);chord([36,52,55,60],16.4,20.6,.013);chord([38,50,53,57],19.4,24.6,.014)
theme(harp,c0+.3,.55,.085);harp(69,c1+.5,.08);harp(67,c1+1.05,.08,.2);harp(65,c1+1.6,.08,-.2);harp(64,c2+.45,.075,.1);harp(60,c2+1.05,.075,-.1);harp(57,c3+.4,.075);harp(62,c3+1.2,.07,.2)
chord([34,50,53],e2,e2+4.8,.012);chord([38,45],e2+3.6,n0+4.4,.013,fo=2.4)
for i,m in enumerate((74,72,69,62)):harp(m,n0+.35+i*.62,.06,.1*(-1)**i)
add('hall',bell(293.7,.055),e3+.35)# a new life
chord([41,53,57,60],e3+.2,t1+3.4,.014,fi=1.2);chord([43,50,59,62],t1+2.2,t2+2.4,.015);chord([45,52,60,64],t2+1.2,k0+1.6,.015)
theme(piano,t1+.2,.42,.060);
for i,m in enumerate((67,71,74,76,74,71)):piano(m,t1+2.9+i*.42,.052,(-1)**i*.2)
for i,m in enumerate((69,72,76,81)):piano(m,t2+1.5+i*.5,.050,(-1)**i*.2)
for m in(45,50,53):piano(m,h1+.05,.028)
chord([38,50,57],h1+.4,h1+5,.012);theme(piano,h1+2.9,.52,.046,0,4);chord([34,53,58,62],h1+3.8,h2+2.6,.014);piano(72,h1+5.7,.045,.2);piano(69,h2+.4,.045,-.2)
for i,m in enumerate((65,64,62)):piano(m,h2+1.2+i*.62,.042)
chord([41,48,57],h2+2,h3+4.6,.013);chord([36,48,55,64],h3+3.4,h3+6.7,.013,fo=1.6)
piano(69,h3+.3,.045);piano(72,h3+.8,.045,.2)
for i,m in enumerate((74,72,69)):piano(m,h3+4.0+i*.6,.048,(-1)**i*.2)
add('hall',bell(293.7,.055),e4+.35)
chord([38,45,57,62],e4+.2,f1+2.8,.013,br=900);chord([34,46,58,65],f1+1.4,f2+2.4,.014,br=1100);chord([36,48,60,64],f2+1,e5+2.4,.014,br=1200);chord([38,50,57,65],e5+1.2,f4+1.6,.014,br=1300)
theme(glass,f1+.3,.62,.030);theme(glass,f2+.9,.55,.026,-5,4)
chord([34,46,53,58,62],f4+.4,f4+4.2,.026,fi=1.2,br=2200);chord([36,48,55,60,64,67],f4+3,w0+.05,.030,fi=1.4,fo=.06,br=2800)
for i,m in enumerate((74,72,69)):glass(m,w0+.6+i*1.1,.026,(-1)**i*.3)
chord([50,57,62],w0+.6,s0+4,.010,br=900);chord([53,60,65],s0+2.4,s1+2,.014,br=1500)
chord([41,53,60,65,69],s1-.6,s1+6.4,.014,fi=2,fo=2,vow=True,br=2600);chord([46,58,62,65,70],s1+4.8,s1+10.2,.014,fi=2,fo=2,vow=True,br=2600);chord([48,60,64,67,72],s1+8.8,s1+13.5,.015,fi=1.8,fo=.8,vow=True,br=2600)
theme(harp,s1+1.6-.6,.34,.040,3,3)
chord([41,48,53,57,60,65],s1+12.7,s2+6.2,.021,fi=.8,fo=4.5,br=1900);theme(harp,s2+.6,.62,.080,3);theme(piano,s2+4.0,.8,.030,3,4)
add('hall',bell(349.2,.05),s2+7.5)
# ---------------------------------------------------------------- voices
def vo(n,s,g,bus='vo',up=1.,p=0,echo=0,lo=110,hi=9000):
    y,sr=sf.read(f'vo/{n}.wav');y=resample_poly(y,int(1000*SR/sr/up),1000);y=lp(hp(y,lo),hi);k=np.sqrt(lp(y*y,18,1).clip(1e-9));pk=np.percentile(k,97);y=y/pk*(k/pk).clip(.05)**-.25*.1
    add(bus,y,s,g,p)
    if echo:
        for j,d in enumerate((.31,.62)):add('hall',lp(y,2600),s+d,g*echo*.5**j,(-1)**j*.5)
    return len(y)/SR
V=[]
def say(n,s,*a,**k):V.append((n,round(s,2),round(s+vo(n,s,*a,**k),2)))
say('knight_b',e2+.75,.95,lo=80,hi=7000,echo=.12)
vo('knight_b',h1+3.9,.12,'hall',lo=300,hi=2600)
say('woman',h3+1.62,.95)
say('astro',e5+1.15,.95,lo=260,hi=4200,echo=.10)
say('child1',s1+3.55,.90,'vo',1.36,echo=.25)
say('god1b',s1+6.05,.95,'vo',.93,echo=.35,lo=60)
say('god2b',s1+7.15,.95,'vo',.93,echo=.35,lo=60)
for i,(d,f) in enumerate(((9.28,1174.7),(9.38,1396.9),(9.48,1760),(9.86,1396.9),(9.95,1760),(10.04,2093))):add('hall',ping(f,.060,5,((1,1),(2,.4),(3.01,.2)),1.6),s1+d,1,(-1)**i*.3)
say('child2',s1+10.35,.90,'vo',1.36,echo=.25)
for v in V:print(*v)
# duck music a little under every line
dk=np.ones(N)
for _,a,b in V:dk-=.42*np.clip((t-a+.25)/.25,0,1)*np.clip((b+.4-t)/.4,0,1)
# ---------------------------------------------------------------- rooms and mix
def ir(T,d,f,seed):
    r=np.random.default_rng(seed);n=int(T*SR);x=np.arange(n)/SR;h=np.stack([lp(r.standard_normal(n),f)*np.exp(-x*d)*np.clip(x/.012,0,1) for _ in(0,1)],1);return h/np.sqrt((h**2).sum(0))
def wet(b,h):return np.stack([fftconvolve(b[:,c],h[:,c])[:N] for c in(0,1)],1)
small=ir(.7,8,5200,1);big=ir(2.6,2.4,4200,2);huge=ir(5.5,1.0,5200,3)
m=B['fx']+.06*wet(B['fx'],big)+B['room']+.30*wet(B['room'],small)+(B['mus']+.42*wet(B['mus'],big))*dk[:,None]+.55*B['hall']+.75*wet(B['hall'],huge)
v=B['vo'];white=((t>S['S1']-.5)&(t<S['S2']+3))[:,None]
m+=1.5*(v+.10*wet(v*~white,small)+.30*wet(v*white,huge))
m[int(S['E3']*SR)-int(.3*SR):int(S['E3']*SR)]*=np.linspace(1,.6,int(.3*SR))[:,None]
fade=np.clip((TOTAL-1.2-t)/2.4,0,1)[:,None];m*=fade
m=hp(m.T,28).T
sf.write('mix.wav',m/np.abs(m).max()*.9,SR,subtype='FLOAT')
for k in B:print(k,round(float(np.sqrt((B[k]**2).mean())),4),end=' ')
print();print('rms by shot',{n:round(20*np.log10(np.sqrt((m[int(S[n]*SR):int((S[n]+L[n])*SR)]**2).mean())+1e-9)) for n in S})
