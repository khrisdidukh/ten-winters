import subprocess,sys
from tl4 import CUT,TOTAL,S
F=24;fr=lambda x:round(x*F)
G={'C0':'eq=gamma=1.10:saturation=1.05','C':'eq=gamma=1.10:contrast=1.03','H2':'eq=gamma=1.10','H3':'eq=gamma=1.06','H1':'eq=gamma=1.05','E1':'eq=saturation=1.03','F2':'eq=gamma=1.08:contrast=1.03'}
FO={'N':16,'H3':14};FI={'A':20,'E3':8,'E4':8}
inp=[];fc=[];lab=[];i=0;acc=0
for n,d,o in CUT:
    d=fr(d);o=fr(o)
    if n.startswith('blk'):src=f'color=black:s=1920x804:r=24:d={d/F},settb=1/24'
    else:
        inp+=['-i',f'r/{n}.mp4'];src=f'[{i}:v]fps=24,trim=end_frame={d},setpts=PTS-STARTPTS,settb=1/24';i+=1
        if n=='H1': # for two seconds the knight stands in her place: old double exposure
            inp+=['-i','r/C0.mp4'];fc.append(f"[{i}:v]fps=24,trim=end_frame=80,setpts=PTS-STARTPTS+34/24/TB,format=yuva420p,colorchannelmixer=aa=.62,fade=t=in:st={34/24}:d=1.1:alpha=1,fade=t=out:st={(34+80-27)/24}:d=1.05:alpha=1[gh]");i+=1
            src+='[h0];[h0][gh]overlay=eof_action=pass:format=yuv420'
    if n in G:src+=','+G[n]
    if n in FI:src+=f',fade=t=in:s=0:n={FI[n]}'
    if n in FO:src+=f',fade=t=out:s={d-FO[n]}:n={FO[n]}'
    fc.append(src+f',format=yuv420p,setsar=1,settb=1/24[{n}]')
    if o:
        p=lab[-1];fc.append(f'[{p}][{n}]xfade=transition=fade:duration={o/F}:offset={(acc-o)/F}[x{n}]');lab[-1]='x'+n;acc+=d-o
    else:lab.append(n);acc=d
fc.append(''.join(f'[{l}]' for l in lab)+f'concat=n={len(lab)}:v=1:a=0,format=gbrp,split[a][b]')
fc.append("[b]scale=480:201,curves=all='0/0 .62/0 .85/.4 1/1',gblur=sigma=9,colorchannelmixer=rr=1.0:gg=.80:bb=.62,scale=1920:804:flags=bilinear,format=gbrp[bl];[a][bl]blend=all_mode=screen:all_opacity=.12,format=yuv420p,noise=c0s=4:c0f=t+u,pad=1920:1080:0:138:black[v]")
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-i','mix4.wav','-filter_complex',';'.join(fc)+f";[{i}:a]alimiter=limit=0.5:level=0:attack=4:release=90,loudnorm=I=-16:TP=-1.5:LRA=16,aresample=48000[au]",'-map','[v]','-map','[au]','-r','24','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart','-t',str(TOTAL),sys.argv[1]],check=True)
