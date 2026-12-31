# every shot as 1920x804, 24 fps; hd/ = 1080p from Flow, else the 720p original enlarged here
src(){ [ -f fl/hd/$1.mp4 ] && echo fl/hd/$1.mp4 || echo fl/$1.mp4; }
sh1(){ # out in start y extra
 local f=$(src $2) s="" ; [[ $f == fl/hd/* ]] || s="scale=1920:1080:flags=lanczos,unsharp=5:5:.45,"
 ffmpeg -v error -y -ss $3 -i $f -an -vf "${s}crop=1920:804:0:$4${5:+,$5},fps=24" -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p r/$1.mp4 2>&1 | grep -v sandbox; }
sh1 A A1 0.3 138 & sh1 B B 0 138 & sh1 E1 E1 0 120 & sh1 C0 C0 0 150 & wait
sh1 C C 0 190 & sh1 E2 E2 0 110 & sh1 N N 0 170 & sh1 E3 E3 0 125 & wait
sh1 T1 T1 0 138 & sh1 T2 T2 0 138 & sh1 K K 0 150 & sh1 H2 H2 0 190 & wait
sh1 H3 H3 0 80 & sh1 E4 E45 0 138 & sh1 F4 F4 0 138 & sh1 W W 0 138 & sh1 H1 H1 0 150 & wait
# the helmet breathes smoke after 2.4 s: use the clean part, a little slower
f=$(src F2); s=""; [[ $f == fl/hd/* ]] || s="scale=1920:1080:flags=lanczos,unsharp=5:5:.45,"
ffmpeg -v error -y -t 2.4 -i $f -an -vf "${s}crop=1920:804:0:138,setpts=1.56*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1" -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p r/F2.mp4 2>&1 | grep -v sandbox &
ffmpeg -v error -y -i r/E5raw.mp4 -an -vf "crop=1920:804:0:138,setpts=1.12*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1" -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p r/E5.mp4 2>&1 | grep -v sandbox &
for s in S0 S1 S2; do ffmpeg -v error -y -i v/$s.mp4 -an -vf "setpts=PTS*25/24,fps=24" -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p r/$s.mp4 2>&1 | grep -v sandbox & done; wait
