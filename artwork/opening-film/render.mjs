// Render the storybook at fixed frame times so encoder speed cannot drop frames.
import { chromium } from 'playwright-core';
import { createStaticServer } from '../../http-server.mjs';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const directory = fileURLToPath(new URL('.', import.meta.url));
const server = createStaticServer(directory);
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const origin = 'http://127.0.0.1:'+server.address().port;
const browser = await chromium.launch({channel:'msedge',headless:true});
const page = await browser.newPage({viewport:{width:576,height:768},deviceScaleFactor:1.25});
const outputDirectory = new URL('../../qa/', import.meta.url);
await mkdir(outputDirectory, { recursive: true });
const output = fileURLToPath(new URL('phim-mo-dau.mp4', outputDirectory));
try {
  await page.route('**/assets/cutscene/*',route=>route.continue({url:route.request().url().replace('/assets/cutscene/','/paintings/')}));
  await page.route(origin+'/film',route=>route.fulfill({contentType:'text/html',body:`<html class="opening-pending"><link rel="stylesheet" href="opening-scene.css"><link rel="stylesheet" href="opening-bottle-motion.css"><link rel="stylesheet" href="opening-character-motion.css"><style>*{box-sizing:border-box}body{margin:0;background:#d7a59f}.opening-caption,#opening-skip,.opening-cutscene::after,.opening-wave,.opening-foam,.opening-visual::after{display:none!important}.opening-cutscene{transition:none!important}.water{position:absolute;inset:0;width:100%;height:100%}</style><div id="opening-cutscene" class="opening-cutscene"><div class="opening-visual"></div><p id="opening-caption"></p><button id="opening-skip"></button></div><script src="opening-scene.js"></script></html>`}));
  await page.goto(origin+'/film');
  await page.evaluate(async ()=>{
    await Promise.all(Array.from(document.images,img=>img.decode()));
    const backdrop=new Image();backdrop.src='paintings/shore.webp';await backdrop.decode();
    const scene=document.querySelector('.opening-visual');
    const layer=document.createElement('canvas');layer.width=720;layer.height=960;layer.className='water';scene.prepend(layer);
    const ctx=layer.getContext('2d'),cover=Math.max(720/backdrop.width,960/backdrop.height);
    const w=backdrop.width*cover,h=backdrop.height*cover,x=(720-w)*.52,y=(960-h)/2;
    const anim=document.getAnimations();anim.forEach(a=>a.pause());
    const overlay=document.querySelector('.opening-cutscene');
    const boat=document.querySelector('.opening-bottle svg');
    window.paint=(t)=>{
      anim.forEach(a=>a.currentTime=t*1000);
      // Distort only the painted water, strongest at the breaker and fading into sand.
      ctx.drawImage(backdrop,x,y,w,h);
      for(let row=320;row<600;row+=2){
        const weight=Math.sin(Math.PI*(row-320)/280)**2;
        const surge=weight*(2*Math.sin(t*2-row*.034)+Math.sin(t*1.1-row*.08));
        ctx.drawImage(backdrop,0,(row-y+surge)/cover,backdrop.width,2/cover,x+surge*.54,row,w,2);
      }
      const immersion=Math.max(0,Math.min(1,(6.5-t)/1.7));
      boat.style.maskImage='linear-gradient(90deg,rgba(0,0,0,'+(1-.64*immersion)+') 4%,black 43%)';
      // Cut closer on the reach and then to the reverse shot of the letter.
      const zoom=t<9.10?1.035+.018*Math.sin(t*.27):t<10.59?1.23:1.12+(t-10.59)*.009;
      overlay.style.transformOrigin=t<9.1?'50% 54%':'58% 77%';
      overlay.style.transform='scale('+zoom+')';
    };
  });
  const encoder=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','fast','-movflags','+faststart',output],{stdio:['pipe','inherit','inherit']});
  const done=once(encoder,'close');
  for(let frame=0;frame<396;frame++){
    await page.evaluate(t=>window.paint(t),frame/30);
    const bytes=await page.screenshot({type:'jpeg',quality:94});
    if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();if((await done)[0]!==0)throw Error('Video encoding failed');
}finally{await browser.close();server.close();}
