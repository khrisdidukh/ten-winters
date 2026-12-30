import {open} from './host.mjs';import {spawn} from 'node:child_process';import {renameSync} from 'node:fs';
const [,,port,...jobs]=process.argv;const {p,close}=await open(1920,804,+port);
for(const j of jobs){const [name,shot,a,b]=j.split(':');const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','25','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',name+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});
 for(let f=+a;f<+b;f++){await p.evaluate(([s,t])=>film(s,t),[shot,f/25]);const buf=await p.screenshot({type:'jpeg',quality:93});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%20==0)console.log(name,f)}
 ff.stdin.end();await new Promise((r,x)=>ff.on('close',c=>c?x(c):r()));renameSync(name+'.tmp.mp4',name+'.mp4')}
await close();console.log('done',port)
