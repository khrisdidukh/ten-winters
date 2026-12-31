import numpy as np,cv2,subprocess,sys
W,H=1920,804;FPS=24;rg=np.random.default_rng(3)
def rd(p):return cv2.imread(p).astype(np.float32)/255
lin=lambda x:np.clip(x,0,None)**2.2
gam=lambda x:np.clip(x,0,1)**(1/2.2)
sm=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
def enc(n):return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','10','-preset','fast','-pix_fmt','yuv420p',f'r/{n}.mp4'],stdin=subprocess.PIPE,stderr=subprocess.DEVNULL)
def put(p,x):p.stdin.write((gam(x)*255+rg.random(x.shape[:2])[...,None]-.5).clip(0,255).astype(np.uint8).tobytes())
def zoom(im,s,cx,cy,ox=W/2,oy=H/2):# point (cx,cy) of the picture goes to (ox,oy)
    M=np.float32([[s,0,ox-s*cx],[0,s,oy-s*cy]]);return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_AREA if s<.8 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def fbm(w,h,seed,oct=5,base=3):
    r=np.random.default_rng(seed);o=np.zeros((h,w),np.float32)
    for k in range(oct):
        n=r.random((base*2**k+1,base*2*2**k+1)).astype(np.float32);o+=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)/2**k
    o-=o.min();return o/o.max()
ball=rd('r/earth2.png');bs=ball.shape[0]
g=ball.max(2);ys,xs=np.where(g>.10);bx,by=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;R=(xs.max()-xs.min()+ys.max()-ys.min())/4
print('ball',bx,by,R)
yy,xx=np.mgrid[0:bs,0:bs].astype(np.float32);d=np.hypot(xx-bx,yy-by)
al=np.clip((R-1-d)/3,0,1)[...,None]
# a bit more shadow on the right lower side, thin blue air around
lit=np.clip(1.15-((xx-bx)*.62+(yy-by)*.62)/R*.75,.10,1.1)[...,None]
ball=lin(ball)*lit
glow=(np.exp(-np.clip(d-R,0,None)/(R*.035))*(d>=R-3))[...,None]*np.array([.75,.42,.18])*lit*.55
def earth(bg,cx,cy,r,op=1.,haze=None,air=1.):
    s=r/R;M=np.float32([[s,0,cx-s*bx],[0,s,cy-s*by]]);f=cv2.INTER_AREA if s<.7 else cv2.INTER_LINEAR
    if s<.5: # clean small globe
        k=max(1,int(1/(s*1.6)));b=cv2.resize(ball,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA);a=cv2.resize(al[...,0],None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA);q=cv2.resize(glow.astype(np.float32),None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA);s2=s*bs/b.shape[0];M=np.float32([[s2,0,cx-s*bx],[0,s2,cy-s*by]])
    else:b,a,q=ball,al[...,0],glow.astype(np.float32)
    B=cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_LINEAR);A=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR)[...,None]*op;Q=cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_LINEAR)
    if haze is not None:B=B*(1-haze[0])+haze[1]*haze[0]
    return bg*(1-A)+B*A+Q*air*op
def stars(w,h,n,seed):
    r=np.random.default_rng(seed);o=np.zeros((h,w,3),np.float32)
    m=(r.pareto(1.35,n)+1);m=np.clip(m,1,60)*.040
    T=r.normal(0,1,n)
    # density follows a faint band
    X=r.random(n*3)*w;Y=r.random(n*3)*h;bnd=np.exp(-((Y-(h*.75-X*h*.5/w))/(h*.22))**2);k=r.random(n*3)<(.25+.75*bnd);X,Y=X[k][:n],Y[k][:n]
    for x,y,b,t in zip(X,Y,m,T):
        c=np.array([1+.35*max(t,0),1,1+.35*max(-t,0)]);rad=.55+.25*min(b,.9);R0=3
        x0,y0=int(x),int(y)
        if 4<x0<w-5 and 4<y0<h-5:
            gx,gy=np.meshgrid(np.arange(-R0,R0+1)-(x-x0),np.arange(-R0,R0+1)-(y-y0));o[y0-R0:y0+R0+1,x0-R0:x0+R0+1]+=(np.exp(-(gx*gx+gy*gy)/(2*rad*rad))*b)[...,None]*c
    band=np.exp(-((np.arange(h)[:,None]-(h*.75-np.arange(w)[None]*h*.5/w))/(h*.16))**2)*(.35+.65*fbm(w,h,seed+1,6,4))*fbm(w,h,seed+2,6,3)
    return o+(band*.0045)[...,None].astype(np.float32)*np.array([1.0,.86,.82],np.float32)
which=sys.argv[1:]
if 'S0' in which: # the Earth from orbit; the camera leaves the planet, everything turns into light
    E=lin(rd('r/earth1.png'));eh,ew=E.shape[:2];n=150;p=enc('S0');st=stars(W+300,H+200,1500,8)
    hz=cv2.GaussianBlur(E,(0,0),24)
    # black sky of the picture gets real stars
    sky=np.clip(1-cv2.GaussianBlur(E.max(2),(0,0),5)*60,0,1)
    for i in range(n):
        t=i/FPS;k=t/6.25;s=.80+.055*k;oy=402+46*sm(0,6.25,t)
        a=zoom(E,s,ew/2-20*k,500,W/2,oy);S=zoom(sky,s,ew/2-20*k,500,W/2,oy)[...,None];b=zoom(hz,s,ew/2-20*k,500,W/2,oy)
        yy0=int(100-18*k);x=a+b*.10+st[yy0:yy0+H,150:150+W]*S*1.0
        # the sunrise of W continues: warm light swells on the right part of the horizon
        gx,gy=np.meshgrid(np.arange(W),np.arange(H));lx,ly=1290,oy+(330-500)*s
        q=np.exp(-np.hypot((gx-lx)/2.3,(gy-ly))/(60+240*sm(2.6,6.0,t)**2))[...,None];u=sm(2.2,6.1,t)
        x=x+q*np.array([.55,.78,1.0])*(.10+1.7*u*u)
        x=x+np.array([.80,.92,1.0])*sm(4.3,6.2,t)**2.2*1.15
        put(p,x)
    p.stdin.close();p.wait()
if 'S1' in which: # inside the light, among clouds; far below the Earth
    C=lin(rd('r/clouds.png'));ch,cw=C.shape[:2];n=365;p=enc('S1')
    C=cv2.inpaint((gam(C)*255).astype(np.uint8),((lambda m:(m[...]).astype(np.uint8))(np.pad(np.ones((40,24)),((740,ch-780),(0,cw-24))))+np.pad(np.ones((40,24)),((730,ch-770),(2184,cw-2208))).astype(np.uint8)),5,cv2.INPAINT_TELEA);C=lin(C.astype(np.float32)/255)
    # three depths: sky, far cloud field, near clouds - by height in the picture and darkness
    Y=np.mgrid[0:ch,0:cw][0]/ch;L=cv2.GaussianBlur(gam(C).mean(2),(0,0),14)
    near=np.clip((Y-.26)/.10,0,1)*np.clip((.90-L)/.10,0,1);near=np.maximum(near,np.clip((Y-.78)/.1,0,1));near=cv2.GaussianBlur(near.astype(np.float32),(0,0),9)
    cloud=(np.clip((Y-.40)/.13,0,1)**1.3).astype(np.float32);cloud=np.maximum(cloud,near);cloud=cv2.GaussianBlur(cloud,(0,0),6)
    N1=fbm(W*2,H*2,21,5,2);N2=fbm(W*2,H*2,22,6,3)
    cream=np.array([.90,.95,1.0],np.float32);bal=np.array([1.22,1.03,.985],np.float32)
    say=[(3.7,6.1),(6.3,7.2),(7.45,9.2),(10.8,14.7)]
    for i in range(n):
        t=i/FPS;k=t/15.2
        s0=.775+.02*k;s1=.79+.055*k;s2=.80+.13*k
        sky=bal*zoom(C,s0,cw/2,ch*.45,W/2,H*.45);far=bal*zoom(C,s1,cw/2,ch*.5,W/2,H*.5);fa=zoom(cloud,s1,cw/2,ch*.5,W/2,H*.5)[...,None]
        nr=bal*zoom(C,s2,cw/2,ch*.56,W/2,H*.55);na=zoom(near,s2,cw/2,ch*.56,W/2,H*.55)[...,None]
        # Earth stands in the haze between the sky and the clouds
        er=176+34*sm(9,15.2,t);ey=H*.455-14*sm(9,15.2,t)-6*np.sin(t*.35)
        air=.40*(1-.25*sm(10,14.5,t))
        x=earth(sky*1.10,W*.507,ey,er,.94*sm(1.2,3.6,t),(air,sky*1.05),.35)
        x=x*(1-fa)+far*1.06*fa;x=x*(1-na)+nr*1.04*na
        # veils of vapour
        ox=int(70+t*13);oz=int(60+t*4);v=N1[oz:oz+H,ox:ox+W]*N2[int(300-t*3):int(300-t*3)+H,int(900-t*26):int(900-t*26)+W]
        v=np.clip(v*2.1-.42,0,1)[...,None]*.42;x=x*(1-v)+cream*v*1.02
        # the light answers the voices, warmly and very softly
        w=sum(sm(a-.3,a+.4,t)*(1-sm(b-.1,b+.8,t))*(.55+.45*np.sin(t*7.3)*np.sin(t*4.1+1)) for a,b in say)
        gx,gy=np.meshgrid(np.arange(W),np.arange(H));q=np.exp(-(((gx-W*.5)/(W*.42))**2+((gy-H*.12)/(H*.55))**2))[...,None]
        x=x*(1+.05*w)+q*np.array([.80,.90,1.0])*(.07+.12*w)
        # comes out of white, goes into white
        a=1-sm(0,2.0,t);a=max(a,sm(14.55,15.2,t)**1.5);x=x*(1-a)+np.array([.95,.985,1.0])*a*1.02
        put(p,x)
    p.stdin.close();p.wait()
if 'S2' in which: # pull back: the Earth becomes one of the stars, beats once, goes out
    n=300;p=enc('S2');st1=stars(int(W*1.7),int(H*1.7),3200,31);st2=stars(int(W*1.35),int(H*1.35),900,37)
    h1,w1=st1.shape[:2];h2,w2=st2.shape[:2];gx,gy=np.meshgrid(np.arange(W),np.arange(H))
    for i in range(n):
        t=i/FPS
        r=210*np.exp(-t*1.02*(1-.25*np.exp(-t)))  # leaves softly, then fast
        cx=W*(.507-.007*sm(0,3,t));cy=H*(.4376+.0624*sm(0,3,t))
        e=sm(.1,1.6,t)*(1-sm(8.6,10.9,t)*.75)
        z=1+.32*np.exp(-t*.38);x=(zoom(st1,z*.72,w1/2,h1/2)*.9+zoom(st2,z*z*.80,w2/2,h2/2)*1.1)*e
        if r>1.2:x=earth(x,cx,cy,r,1.,(.58*(1-sm(0,.9,t)),np.array([.85,.95,1.0],np.float32)),1.)
        # the star
        b=sm(2.6,4.2,t)*(1+1.9*np.exp(-((t-7.70)/.20)**2)+.5*np.exp(-((t-8.05)/.32)**2))*(1-sm(8.7,11.4,t))
        dd=np.hypot(gx-cx,gy-cy)
        x=x+(np.exp(-dd**2/(2*1.5**2))*1.5+np.exp(-dd/5.)*.22+np.exp(-dd/30.)*.010*b)[...,None]*b*np.array([1.0,.93,.86])
        a=(1-sm(0,.9,t))**2.2;x=x*(1-a)+np.array([.95,.985,1.0])*a*1.02
        x=x*(1-sm(11.2,12.3,t))
        put(p,x)
    p.stdin.close();p.wait()
