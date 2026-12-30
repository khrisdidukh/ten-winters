import sherpa_onnx as s,soundfile as sf,os
D='/home/claude/i-will-return/tts/kokoro-multi-lang-v1_0/'
c=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=D+'model.onnx',voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-gb-en.txt'),num_threads=1))
t=s.OfflineTts(c);print(t.num_speakers)
# af: 0 alloy 1 aoede 2 bella 3 heart 4 jessica 5 kore 6 nicole 7 nova 8 river 9 sarah 10 sky | am: 11 adam 12 echo 13 eric 14 fenrir 15 liam 16 michael 17 onyx 18 puck 19 santa | bf: 20 alice 21 emma 22 isabella 23 lily | bm: 24 daniel 25 fable 26 george 27 lewis
T='Thank you, home. I will return.'
L=[('knight',T,26,.76),('knight_b',T,27,.76),('woman',T,3,.82),('woman_b',T,22,.82),('astro',T,6,.82),
('child1','I want to go back.',23,.70),('child2','Of course. I promised I would return.',23,.68),('laugh','Ha ha ha!',23,.80),('laugh2','Hee hee hee.',23,.80),
('god1','Again?',26,.85),('god2','You want to go there again?',26,.88),('god1b','Again?',17,.85),('god2b','You want to go there again?',17,.88)]
os.makedirs('/home/claude/i-will-return/vo',exist_ok=True)
for n,x,sid,sp in L:
    a=t.generate(x,sid=sid,speed=sp);sf.write(f'/home/claude/i-will-return/vo/{n}.wav',a.samples,a.sample_rate);print(n,round(len(a.samples)/a.sample_rate,2),flush=True)
