import subprocess,sys
from timeline import CUT,TOTAL
G={'C0':(1.10,1.10,1.04),'C1':(1.12,1.09,1.04),'C2':(1.12,1.09,1.03),'C3':(1.12,1.09,1.02),'N':(1.10,1.05,1.0),'H1':(1.10,1.10,1.04),'H2':(1.06,1.07,.98),'H3':(1.14,1.05,1.0),'K':(1.05,1.07,.84),'F1':(1.14,1.06,1.06),'F2':(1.14,1.06,1.06),'E2':(1.12,1.0,.88),'A':(1.0,1.06,1.04),'B':(1.0,1.06,1.04),'T1':(1.0,1.05,1.0),'T2':(1.0,1.05,1.0)}
FO={'N':15,'H3':8};FI={'E3':8,'E4':8,'A':24}
inp=[];fc=[];lab=[];i=0;acc=0
for n,f,d,o in CUT:
    f=None if n.startswith('blk') else ('v/' if n[0]=='S' else 'v2/')+n+'.mp4'
    if f:inp+=['-i',f];src=f'[{i}:v]trim=end_frame={d},setpts=PTS-STARTPTS,fps=25,settb=1/25';i+=1
    else:src=f'color=black:s=1920x804:r=25:d={d/25},settb=1/25'
    g=G.get(n)
    if g:src+=f',eq=gamma={g[0]}:contrast={g[1]}:saturation={g[2]}'
    if n in FI:src+=f',fade=t=in:s=0:n={FI[n]}'
    if n in FO:src+=f',fade=t=out:s={d-FO[n]}:n={FO[n]}'
    fc.append(src+f',format=yuv420p,setsar=1[{n}]')
    if o:
        p=lab[-1];fc.append(f'[{p}][{n}]xfade=transition=fade:duration={o/25}:offset={(acc-o)/25}[x{n}]');lab[-1]='x'+n;acc=acc-o+d
    else:lab.append(n);acc=d
fc.append(''.join(f'[{l}]' for l in lab)+f'concat=n={len(lab)}:v=1:a=0,format=gbrp,split[a][b]')
# halation: bright light spreads a little and turns warm, as in film stock; then fine moving grain
fc.append("[b]scale=480:201,curves=all='0/0 .55/0 .8/.45 1/1',gblur=sigma=9,colorchannelmixer=rr=1.0:gg=.80:bb=.62,scale=1920:804:flags=bilinear,format=gbrp[bl];[a][bl]blend=all_mode=screen:all_opacity=.26,format=yuv420p,noise=c0s=5:c0f=t+u,pad=1920:1080:0:138:black[v]")
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-i','mix.wav','-filter_complex',';'.join(fc)+f";[{i}:a]loudnorm=I=-16:TP=-1.5:LRA=14,aresample=48000[au]",'-map','[v]','-map','[au]','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart','-t',str(TOTAL),sys.argv[1]],check=True)
