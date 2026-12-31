# the engine light painted literal flames on her cheeks: replace them with clean skin of an earlier frame, warmed to match
import numpy as np,subprocess,cv2,sys
src,dst,t0=sys.argv[1],sys.argv[2],float(sys.argv[3])
W,H=1920,1080
def rd(a,n=None):
    c=['ffmpeg','-v','error','-ss',str(a),'-i',src,'-vf','scale=1920:1080:flags=lanczos']+(['-frames:v',str(n)] if n else [])+['-f','rawvideo','-pix_fmt','bgr24','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.uint8).reshape(-1,H,W,3)
ref=rd(2.5,1)[0].astype(np.float32);fr=rd(t0)
w=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','10','-preset','fast','-pix_fmt','yuv420p',dst],stdin=subprocess.PIPE)
gr=cv2.cvtColor(cv2.resize(ref,(480,270)).astype(np.uint8),cv2.COLOR_BGR2GRAY)
prev=np.zeros((H,W),np.float32);yy=np.linspace(0,1,H)[:,None]
for k,f in enumerate(fr):
    F=f.astype(np.float32)
    g=cv2.cvtColor(cv2.resize(f,(480,270)),cv2.COLOR_BGR2GRAY)
    M=np.eye(2,3,dtype=np.float32)
    try:_,M=cv2.findTransformECC(g[:180],gr[:180],M,cv2.MOTION_AFFINE,(3,60,1e-5))
    except cv2.error:pass
    M[:,2]*=4;R=cv2.warpAffine(ref,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    # whole lower face comes from the clean frame; colour gain is measured on the band above it
    band=slice(585,690);x=slice(300,1600)
    gain=np.median(F[band,x].reshape(-1,3),0)/np.median(R[band,x].reshape(-1,3),0)
    fl=np.sin(k*1.7)*.02+np.sin(k*.83+1)*.03
    warm=1+np.clip((yy-.38)/.62,0,1)[...,None]**1.5*np.array([-.04,.12,.34])*np.clip(k/40,0,1)*(1+fl*4)
    P=R*gain
    m=np.clip((np.arange(H)-585)/130,0,1)[:,None]*np.ones((1,W));m=m*m*(3-2*m)
    # keep the helmet at both sides
    out=(F*(1-m[...,None])+P*m[...,None])*warm
    w.stdin.write(np.clip(out,0,255).astype(np.uint8).tobytes())
w.stdin.close();w.wait();print(len(fr))
