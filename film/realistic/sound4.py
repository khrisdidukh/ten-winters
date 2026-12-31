# sound of the realistic version: location sound of every shot, orchestra, voices, a few synthetic accents
import numpy as np,soundfile as sf,subprocess,sys,os
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from tl4 import S,L,TOTAL
SR=48000;N=int(SR*TOTAL)+1;t=np.arange(N)/SR;TAU=2*np.pi
B={k:np.zeros((N,2)) for k in('loc','mus','vo','hall')}
def rd(f,a=0,d=None,tempo=1.):
    c=['ffmpeg','-v','error','-ss',str(a)]+(['-t',str(d)] if d else [])+['-i',f,'-ac','2','-ar',str(SR)]+(['-af',f'atempo={tempo}'] if tempo!=1 else [])+['-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def f_(k,x,f,o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x,axis=0)
lp=lambda x,f,o=2:f_('low',x,f,o);hp=lambda x,f,o=2:f_('high',x,f,o)
def add(b,x,s,g=1.):
    if x.ndim==1:x=np.stack([x,x],1)
    i=int(round(s*SR))
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:B[b][i:i+n]+=x[:n]*g
def env(x,fi,fo):
    n=len(x);q=np.arange(n)/SR;return x*(np.clip(q/fi,0,1)*np.clip((n/SR-q)/fo,0,1))[:,None]
# location sound: file, start, target loudness in dB rms, lead before the cut (J cut), tail after it
def loc(n,f,a,db,lead=0.,tail=.12,tempo=1.,low=None,gmax=30):
    a0=max(0,a-lead*tempo);le=(a-a0)/tempo;x=rd(f'fl/{f}.mp4',a0,(L[n]+le+tail)*tempo,tempo);x=hp(x,35)
    r=20*np.log10(np.sqrt((x**2).mean())+1e-9);g=10**(np.clip(db-r,-40,gmax)/20)
    if low:x=lp(x,low)
    add('loc',env(x,max(.05,le),max(.06,tail)),S[n]-le,g);return r
loc('A','A1',.3,-19,tail=.5);loc('B','B',.05,-27,.0,.3);loc('E1','E1',.05,-33,0,.25);loc('C0','C0',.05,-37,.0,.6)
loc('C','C',.05,-23,.0,.3);loc('E2','E2',.05,-34,.0,.5);loc('N','N',.05,-33,.0,.6)
loc('E3','E3',.05,-35,0,.2);loc('T1','T1',.1,-25,.0,.35);loc('T2','T2',.05,-30,.0,.3);loc('K','K',.05,-29,.0,.2)
loc('H1','H1',.05,-37,.0,.5);loc('H2','H2',.05,-30,.0,.6)
loc('E4','E45',.05,-30,.0,.3);loc('F2','F2',.05,-29,.0,.3,.65);loc('E5','E45',2.6,-21,.0,.1,.90);loc('F4','F4',.05,-12.5,.0,.03);loc('W','W',.05,-36,.0,1.5)
# the farewell: her own voice from the shot stays in place under the picture
X=hp(rd('fl/H3.mp4',0,L['H3']),60);q=np.arange(len(X))/SR
v=np.clip((q-1.30)/.06,0,1)*np.clip((3.75-q)/.1,0,1)
if os.path.exists('vo/khrystyna.wav'):add('loc',X*(1-v)[:,None],S['H3'],3.2)
else:
    add('loc',X*(1-v)[:,None],S['H3'],3.2);y=X*v[:,None];pk=np.sqrt((y[int(1.4*SR):int(3.6*SR)]**2).mean());add('vo',y/pk*.050,S['H3'])
# music: one score, cut to the picture
M=rd('music.mp3')
def mus(a,b,at,g,fi=.05,fo=.05,bus='mus',fx=None):
    x=M[int(a*SR):int(b*SR)].copy()
    if fx:x=fx(x)
    add(bus,env(x,fi,fo),at,g)
w0,s0,s1,s2=(S[k] for k in('W','S0','S1','S2'))
mus(.9,33.4,.25,.50,.3,1.2)                          # first life; the score itself dies with the candle
mus(33.85,60.9,S['E3']+.25,1.05,.05,2.2)              # second life, piano
mus(63.9,75.0,S['E4']+.15,.62,1.6,.8)                 # third life
f4=S['F4'];mus(75.7,75.7+(w0-f4)-.05+.0,f4+.05,.80,.05,.03)
mus(81.3,81.62,w0-.36,.55,.2,.05,'hall')              # the last chord hangs in the silence of space
far=lambda x:lp(hp(x,160),3200)
mus(33.9,48.6,s1+.3,.34,1.5,2.5,'hall',far);mus(33.9,48.6,s1+.3,.30,1.5,2.5,'mus',far)   # the same tune from very far away
mus(93.2,109.6,s2-1.15,.62,1.4,1.5)
rg=np.random.default_rng(4)
def pad(m,a,b,g,p,fi,fo):
    n=int((b-a)*SR);x=np.arange(n)/SR;f=440*2**((m-69)/12);y=np.zeros(n)
    for d in(-1.2,-.5,.4,1.3):
        ph=TAU*f*(1+d*.0015)*x+.22*np.sin(TAU*4.6*x+d)+d;y+=sum(np.sin(ph*k)/k**1.8 for k in range(1,6))
    vw=lambda y,l,h:sosfilt(butter(2,[l,h],'band',fs=SR,output='sos'),y);y=lp(y,2400);y=.35*y+vw(y,480,820)+.5*vw(y,950,1300)
    e=np.sin(np.clip(x/fi,0,1)*np.pi/2)**2*np.sin(np.clip((b-a-x)/fo,0,1)*np.pi/2)**2
    add('hall',np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*(e*1.4)[:,None],a,g)
for ms,a,b in(((50,57,62),w0+.8,s0+4.6),((53,60,65,69),s0+2.2,s1+3.4),((46,58,62,65,70),s1+1.8,s1+7.6),((48,60,64,67,72),s1+6.2,s1+11.6),((53,60,65,69,72),s1+10,s1+15.6)):
    for i,m in enumerate(ms):pad(m,a,b,.013,(-1)**i*.45,2.0,2.2)
def ping(f,g,d,T,r=((1,1),(2,.4),(3.01,.2))):
    x=np.arange(int(T*SR))/SR;return g*sum(a*np.sin(TAU*f*k*x)*np.exp(-x*d*(1+.35*k)) for k,a in r)*np.clip(x/.003,0,1)
def heart(s,g):
    x=np.arange(int(.35*SR))/SR;h=np.sin(TAU*(46*x+10*(1-np.exp(-x*30))/30))*np.exp(-x*13);add('loc',h,s,g);add('loc',h,s+.27,g*.7)
heart(S['E2']+3.3,.30);heart(S['E2']+4.35,.20);heart(s2+7.42,.42)
for i,m in enumerate((1174.7,1396.9,1760,1396.9,1760,2093)):add('hall',ping(m,.035,5,1.6),s1+9.35+[0,.1,.2,.58,.67,.76][i])
# rise from the breath of the ship into light
n=int(3.2*SR);x=np.arange(n)/SR;w=np.stack([rg.standard_normal(n) for _ in(0,1)],1);w=lp(hp(w,300),2600)*(np.clip(x/2.9,0,1)**3*np.clip((3.2-x)/.3,0,1))[:,None];add('hall',w,s1-2.7,.040)
# voices
V=[]
def say(n,s,g=1.,up=1.,lo=90,hi=9500,echo=0.,far=0.):
    y,sr=sf.read(f'vo/{n}.wav');y=y if y.ndim==1 else y.mean(1);y=resample_poly(y,int(1000*SR/sr/up),1000);y=lp(hp(y,lo),hi);k=np.sqrt(lp(y*y,18,1).clip(1e-9));pk=np.percentile(k,97);y=y/pk*(k/pk).clip(.05)**-.25*.1
    add('vo',y,s,g)
    if echo:
        for j,d in enumerate((.31,.62)):add('hall',lp(y,2600),s+d,g*echo*.5**j)
    V.append((n,round(s,2),round(s+len(y)/SR,2)))
say('knight_b',S['E2']+.55,.95,lo=80,hi=7000,echo=.10)
if os.path.exists('vo/khrystyna.wav'):say('khrystyna',S['H3']+1.38,1.)
else:V.append(('woman',round(S['H3']+1.38,2),round(S['H3']+3.65,2)))
say('astro',S['E5']+.75,1.,lo=260,hi=4200,echo=.10)
say('child1',s1+3.7,.90,1.36,echo=.25);say('god1b',s1+6.3,.95,.93,60,echo=.35);say('god2b',s1+7.45,.95,.93,60,echo=.35);say('child2',s1+10.8,.90,1.36,echo=.25)
for z in V:print(*z)
dk=np.ones(N)
for _,a,b in V:dk-=.62*np.clip((t-a+.45)/.45,0,1)*np.clip((b+.7-t)/.7,0,1)
dk=np.clip(dk,.3,1)
lk=np.ones(N)
for _,a,b in V:lk-=.35*np.clip((t-a+.2)/.2,0,1)*np.clip((b+.3-t)/.3,0,1)
def ir(T,d,f,seed):
    r=np.random.default_rng(seed);n=int(T*SR);x=np.arange(n)/SR;h=np.stack([lp(r.standard_normal(n),f)*np.exp(-x*d)*np.clip(x/.012,0,1) for _ in(0,1)],1);return h/np.sqrt((h**2).sum(0))
def wet(b,h):return np.stack([fftconvolve(b[:,c],h[:,c])[:N] for c in(0,1)],1)
small=ir(.7,8,5200,1);huge=ir(5.5,1.0,5200,3)
white=((t>s1-.5)&(t<s2+3))[:,None]
m=B['loc']*np.clip(lk,.55,1)[:,None]+B['mus']*dk[:,None]+.55*B['hall']+.75*wet(B['hall'],huge)
m+=1.55*(B['vo']+.10*wet(B['vo']*~white,small)+.30*wet(B['vo']*white,huge))
m*=np.clip((TOTAL-.5-t)/2.2,0,1)[:,None];m=hp(m,28)
pk=np.abs(m).max();sf.write('mix4.wav',m/pk*.9,SR,subtype='FLOAT')
print('peak at',round(np.abs(m).max(1).argmax()/SR,2));print({n:round(20*np.log10(np.sqrt((m[int(S[n]*SR):int((S[n]+L[n])*SR)]**2).mean())+1e-9)) for n in S})
def stem(k,x):print(k,{n:round(20*np.log10(np.sqrt((x[int(S[n]*SR):int((S[n]+L[n])*SR)]**2).mean())+1e-9)) for n in S if n[0]!='b'})
stem('loc',B['loc']);stem('mus',B['mus']*dk[:,None])
