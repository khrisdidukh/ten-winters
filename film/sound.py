import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000;D=17.2;N=int(SR*D);t=np.arange(N)/SR;rg=np.random.default_rng(4)
out=np.zeros((N,2))
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def env(a,b,fi,fo):return np.clip((t-a)/fi,0,1)*np.clip((b-t)/fo,0,1)
def add(x,s,g=1,p=0.):
    i=int(s*SR);n=min(len(x),N-i)
    if n>0:out[i:i+n,0]+=x[:n]*g*np.sqrt((1-p)/2)*1.41;out[i:i+n,1]+=x[:n]*g*np.sqrt((1+p)/2)*1.41
# wind
for c in(0,1):
    w=bp(rg.standard_normal(N),180,900)*(.6+.4*np.sin(t*.9+c));out[:,c]+=w*.055*env(0,9.1,.8,.5)+lp(rg.standard_normal(N),140)*.09*env(9,17,.6,1.2)
# hooves, taken from the same stride clock as the picture
def hoof(f,g):
    n=int(.16*SR);x=np.arange(n)/SR
    return (np.sin(2*np.pi*(f*x+18*np.exp(-x*40)/40))*np.exp(-x*34)+.55*bp(rg.standard_normal(n),220,1500)*np.exp(-x*55))*g
F=1.75
for t0,t1,rate,base,vol in[(0,5.6,.92,0,.30),(5.6,9.0,.95,6,.52)]:
    for k in range(0,60):
        for j,ph in enumerate((0,.09,.46,.57)):
            s=(k+ph+.62)/F
            T=t0+(s-base)/rate
            if t0<=T<t1:add(hoof(78+9*j+rg.uniform(-4,4),vol*(.8+.2*rg.random())*(1 if j%2 else .75)*min(1,(9.05-T)/.8+.25)),T,1,-.25+.5*min(1,T/5.6) if t0<1 else 0)
# bell of the castle and of each life
def bell(f,g,L=5):
    x=np.arange(int(L*SR))/SR;return g*sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*d) for r,a,d in((.5,.5,.6),(1,1,.9),(1.19,.55,1.3),(1.5,.35,1.7),(2,.5,2.2),(2.74,.25,3.2),(3.76,.12,5)))
add(bell(220,.05),1.2,1,.3);add(bell(220,.05),4.0,1,.3)
# music: open fifths on strings, harp on top
def st(f,a,b,g,p):
    x=np.zeros(N)
    for d in(-.9,-.3,.4,1.0):
        ph=2*np.pi*f*(1+d*.0016)*t+.25*np.sin(2*np.pi*4.6*t+d)
        x+=sum(np.sin(ph*k)/k**1.7 for k in range(1,7))
    x=lp(x,1500)*env(a,b,1.6,1.7)*g;out[:,0]+=x*(1-p);out[:,1]+=x*(1+p)
D2,A2,D3,F3,G3,A3,Bb3,C4,D4,E4,F4,A4,C5,D5=[440*2**((m-69)/12) for m in(38,45,50,53,55,57,58,60,62,64,65,69,72,74)]
for f,p in((D2,0),(A2,-.3),(D3,.3)):st(f,0,6.4,.020,p)
for f,p in((58.27,0),(F3,-.3),(D4,.35),(Bb3,.1)):st(f,4.9,9.6,.018,p)
for f,p in((D2,0),(D3,-.2),(A3,.3)):st(f,8.7,12.4,.016,p)
for f,p in((87.31,0),(C4,-.3),(A3,.3),(F4,.2)):st(f,11.0,15.0,.015,p)
for f,p in((D2,0),(D3,-.2),(A3,.3),(D4,.1),(F4,-.3),(A4,.3)):st(f,13.6,17.4,.018,p)
def harp(f,g=.11):
    n=int(SR/f);b=rg.uniform(-1,1,n);b=np.convolve(b,np.ones(5)/5,'same');L=int(2.6*SR);y=np.zeros(L);y[:n]=b
    for i in range(n,L,n):
        s=y[i-n:i];m=min(n,L-i);y[i:i+m]=(.5*(s+np.roll(s,1))*.9965)[:m]
    return y*g
for s,f,p in((.5,D4,-.3),(.95,F4,.1),(1.4,A4,.3),(2.3,D5,.2),(2.75,C5,-.1),(3.2,A4,-.3),(4.1,F4,.1),(4.55,E4,.2),(5.0,D4,-.2),(5.9,F4,.2),(6.35,A4,0),(6.8,D5,-.2),(7.7,C5,.2),(8.15,A4,.1),(9.4,D4,0),(9.85,A4,.2),(11.75,F4,-.2),(12.2,A4,.1),(12.65,C5,.3),(14.35,D4,-.2),(14.8,A4,0),(15.25,D5,.2),(15.7,2*A4,.1)):add(harp(f),s,1,p)
# each blink: one heartbeat, then the next life begins with the same bell
for c in(9+2.55,9+5.15):
    x=np.arange(int(.35*SR))/SR;h=np.sin(2*np.pi*(46*x+10*np.exp(-x*30)/30))*np.exp(-x*13);add(h,c-.40,.55);add(h,c-.13,.40);add(bell(293.7,.055),c+.12)
# engine rising in the third life
r=lp(rg.standard_normal(N),95,3)*np.clip((t-15.0)/2.0,0,1)**2*env(14,17.1,.5,.35)*1.5;out+=r[:,None]
# room
ir_n=int(2.4*SR);ir=np.stack([lp(rg.standard_normal(ir_n),4200)*np.exp(-np.arange(ir_n)/SR*2.6) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
from scipy.signal import fftconvolve
wet=np.stack([fftconvolve(out[:,c],ir[:,c])[:N] for c in(0,1)],1);m=out+.38*wet
m*=np.clip((D-t)/.5,0,1)[:,None];m=np.tanh(m/np.abs(m).max()*1.5)*.8
wavfile.write('sound.wav',SR,(m*32767).astype(np.int16));print('ok',np.sqrt((m**2).mean()))
