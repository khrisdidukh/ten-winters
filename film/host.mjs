import { chromium } from 'playwright-core'; import http from 'node:http'; import { readFile } from 'node:fs/promises';
const D='/home/claude/ten-winters/',L='/home/claude/i-will-return/',T={js:'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',woff2:'font/woff2'};
export async function open(w=1920,h=1080,port=8130,extra=''){
 const s=http.createServer(async(q,r)=>{let p=decodeURIComponent(q.url.split(/[?#]/)[0]);if(p==='/')p='/index.html';const b=await readFile(p.startsWith('/film/')?L+p.slice(6):D+p.slice(1)).catch(()=>null);const c=p==='/game.js'&&b?Buffer.concat([b,Buffer.from('\n;window.K={He,it,j,yt,Ke,Le,rn,st,Vt,an,Lo,Bo,un,Mt,fr,ft,Nt,yn,RT:Zo,DT:Ma,OC:hr,SC:or};')]):b;r.writeHead(b?200:404,{'content-type':T[p.split('.').pop()]||'text/plain'});r.end(c)}).listen(port);
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>['error','log'].includes(m.type())&&console.log('·',m.text().slice(0,300)));
 await p.goto(`http://127.0.0.1:${port}/?world=middle&step&mute&dpr=1&seed=7${extra}`);await p.waitForFunction(()=>window.G&&G.ready,null,{timeout:120000});
 await p.addScriptTag({url:'/film/scene.js'});for(const f of ['people.js','room.js','today.js','future.js','cine.js','act.js','shots2.js'])await p.addScriptTag({url:'/film/'+f}).catch(()=>{});
 await p.addStyleTag({content:'#ui,#dusk{display:none!important}'});
 return {p,close:async()=>{await b.close();s.close()}};
}
