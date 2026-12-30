import subprocess,sys
from timeline import CUT,S,TOTAL
# lift for the interiors, gentle everywhere else: gamma, contrast, saturation
G={'C0':(1.20,1.06,1.02),'C1':(1.18,1.06,1.02),'C2':(1.20,1.06,1.02),'C3':(1.20,1.06,1.02),'N':(1.10,1.03,1.0),'H1':(1.20,1.06,1.02),'H2':(1.20,1.06,1.02),'H3':(1.18,1.06,1.02),'K':(1.12,1.04,.80),'F1':(1.12,1.03,1.05),'F2':(1.12,1.03,1.05),'E2':(1.12,1.0,.88)}
FO={'N':15,'H3':10};FI={'E3':8,'E4':8,'A':20}
inp=[];fc=[];lab=[];i=0;cur=None;acc=0
rows=[r for r in CUT if r[0]!='B'];rows[0]=('A','v/AB.mp4',225,0)
for n,f,d,o in rows:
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
fc.append("[b]scale=480:201,curves=all='0/0 .55/0 .8/.45 1/1',gblur=sigma=9,scale=1920:804:flags=bilinear,format=gbrp[bl];[a][bl]blend=all_mode=screen:all_opacity=.22,format=yuv420p,pad=1920:1080:0:138:black[v]")
subprocess.run(['ffmpeg','-v','error','-stats','-y',*inp,'-i','mix.wav','-filter_complex',';'.join(fc)+f";[{i}:a]loudnorm=I=-16:TP=-1.5:LRA=14,aresample=48000[au]",'-map','[v]','-map','[au]','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart','-t',str(TOTAL),sys.argv[1]],check=True)
