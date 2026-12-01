import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { createStaticServer } from '../http-server.mjs';
import './manifest.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), output = path.join(root, 'qa/story-' + Date.now()); await mkdir(output, { recursive: true });
const server = createStaticServer(path.join(root, 'dist')); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); const url = `http://127.0.0.1:${server.address().port}/`;
let browser, page; const errors = [], checks = [], ids = ['hero','memories','bouquet','wish','letter','hug','journey','summit'];
function wave(hz) { const rate=22050,length=rate*6,data=Buffer.alloc(44+length*2);data.write('RIFF');data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(length*2,40);for(let i=0;i<length;i++)data.writeInt16LE(Math.round(Math.sin(i/rate*Math.PI*2*hz)*1200),44+i*2);return data; }
const songs=[path.join(output,'bai-1.wav'),path.join(output,'bai-2.wav')];await Promise.all(songs.map((name,i)=>writeFile(name,wave(i?660:440))));
async function ready(p) { p.on('pageerror', e=>errors.push(e.message));await p.waitForFunction(()=>document.body.dataset.storyReady==='true'&&document.body.dataset.musicReady==='true'); }
async function stage(p,id) { await p.waitForFunction(id=>BirthdayStory.current===id&&document.body.dataset.musicScene===id,id);assert.equal(await p.locator('.story-scene:visible').count(),1);assert.equal(await p.locator('.story-scene[inert]').count(),ids.length-1); }
async function go(p,id) { assert.equal(await p.evaluate(id=>BirthdayStory.go(id,{focus:false}),id),true);await stage(p,id); }
async function fit(p) { assert.equal(await p.evaluate(()=>scrollY===0&&document.documentElement.scrollWidth<=innerWidth&&document.getElementById('story-navigation').getBoundingClientRect().bottom<=innerHeight+1&&document.getElementById('main').clientHeight>250&&document.getElementById('story-navigation').getBoundingClientRect().top>=innerHeight-180),true); }

// Take the snapshot in the same call as navigation so short or interrupted effects cannot escape inspection.
async function captureTransition(page, targets, restart = false) {
  return page.evaluate(({ targets, restart }) => {
    if (restart) document.getElementById('story-next').click();
    const succeeded = targets.every(id => BirthdayStory.go(id) === true);
    const scene = document.querySelector('.story-scene.is-current');
    const panels = [...document.querySelectorAll('.story-scene')];
    const animatedPanels = panels.filter(panel => panel.getAnimations().some(animation => animation.constructor.name === 'Animation'));
    const motions = scene.getAnimations().filter(animation => animation.constructor.name === 'Animation');
    const overlays = [...document.querySelectorAll('.story-transition')].filter(overlay => !overlay.hidden && getComputedStyle(overlay).display !== 'none');
    const next = document.getElementById('story-next');
    const bounds = next.getBoundingClientRect();
    const hit = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    const frame = document.getElementById('main').getBoundingClientRect();
    const sceneHit = document.elementFromPoint(frame.x + frame.width / 2, frame.y + frame.height / 2);
    return {
      succeeded,
      scene: BirthdayStory.current,
      hash: location.hash,
      focused: document.activeElement === scene,
      interactive: !!hit?.closest('#story-next') && !sceneHit?.closest('.story-transition'),
      panels: animatedPanels.map(panel => panel.dataset.storyId),
      animations: motions.map(({ effect }) => ({
        duration: effect.getTiming().duration,
        properties: [...new Set(effect.getKeyframes().flatMap(frame => Object.keys(frame)))]
          .filter(key => !['offset', 'computedOffset', 'easing', 'composite'].includes(key))
      })),
      overlays: overlays.map(overlay => ({
        scene: overlay.dataset.scene,
        direction: overlay.dataset.direction,
        ariaHidden: overlay.getAttribute('aria-hidden'),
        pointerEvents: getComputedStyle(overlay).pointerEvents
      }))
    };
  }, { targets, restart });
}

function assertThemedTransition(state, id) {
  assert.equal(state.succeeded, true);
  assert.equal(state.scene, id);
  assert.equal(state.hash, id === 'hero' ? '' : '#' + id);
  assert.equal(state.focused, true);
  assert.equal(state.interactive, true);
  assert.deepEqual(state.panels, [id]);
  assert.ok(state.animations.length > 0);
  assert.equal(state.overlays.length, 1);
  assert.equal(state.overlays[0].scene, id);
  assert.equal(state.overlays[0].ariaHidden, 'true');
  assert.equal(state.overlays[0].pointerEvents, 'none');
}

async function waitForTransitionCleanup(page) {
  await page.waitForFunction(() => {
    const overlays = [...document.querySelectorAll('.story-transition')];
    const scenes = [...document.querySelectorAll('.story-scene')];
    return overlays.every(overlay => overlay.hidden || getComputedStyle(overlay).display === 'none') &&
      scenes.every(scene => scene.getAnimations().every(animation => animation.constructor.name !== 'Animation' || animation.playState !== 'running'));
  });
}

async function chooseTransitionMode(page, mode) {
  await page.locator('#theme-settings').click();
  await page.locator('#edit-transition').selectOption(mode);
  await page.locator('#studio-close').click();
}

try {
  browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',acceptDownloads:true});await context.route(/https:\/\/fonts\./,r=>r.abort());page=await context.newPage();await page.goto(url);await ready(page);await stage(page,'hero');await fit(page);assert.equal(await page.locator('#scene-audio').evaluate(a=>a.paused),true);assert.equal(await page.locator('#story-prev').isDisabled(),true);await page.screenshot({path:path.join(output,'hero-desktop.png')});
  for(const id of ids.slice(1)){await page.locator('#story-next').click();await stage(page,id);await fit(page);await page.screenshot({path:path.join(output,id+'-desktop.png')});}
  await page.locator('#story-prev').click();await stage(page,'journey');await page.locator('#story-prev').click();await stage(page,'hug');await page.locator('#story-prev').click();await stage(page,'letter');await page.keyboard.press('ArrowLeft');await stage(page,'wish');await page.keyboard.press('ArrowRight');await stage(page,'letter');await page.goBack();await stage(page,'wish');await go(page,'journey');await page.locator('#story-next').click();await stage(page,'summit');await page.locator('#story-next').click();await stage(page,'hero');
  await page.locator('#open-gift').click();await stage(page,'memories');await page.evaluate(()=>document.getElementById('gift-dialog').showModal());assert.equal(await page.evaluate(()=>BirthdayStory.go('letter')),false);await page.evaluate(()=>document.getElementById('gift-dialog').close());await stage(page,'memories');
  await page.locator('.memory-card').first().click();
  await page.waitForFunction(() => document.body.dataset.musicScene?.startsWith('memory:'));
  const photoId=await page.locator('body').getAttribute('data-music-scene');await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>BirthdayStory.current),'memories');await page.waitForFunction(id=>document.body.dataset.musicScene!==id,photoId);await page.locator('#photo-dialog [data-close]').click();await stage(page,'memories');
  await page.locator('#memories').evaluate(el=>el.scrollTop=1500);assert.equal(await page.evaluate(()=>BirthdayStory.current),'memories');assert.ok(await page.locator('#memories').evaluate(el=>el.scrollTop>0));await fit(page);checks.push('Only one viewport scene is visible and focusable; next/back, keyboard, history, gift entry and modal photo navigation work; long albums scroll inside the scene');
  await page.locator('#theme-settings').click();await page.locator('[data-panel=style]:visible').waitFor();await page.locator('#studio-close').click();await stage(page,'memories');await fit(page);
  await go(page,'hero');await page.locator('#theme-settings').click();await page.locator('[data-tab=show]').click();for(const input of await page.locator('[data-duration]').all()){await input.fill('2');await input.dispatchEvent('change');}await page.locator('#studio-close').click();
  await page.locator('#story-auto').click();await stage(page,'memories');await page.locator('#story-auto').click();assert.equal(await page.evaluate(()=>BirthdayStudio.journeyState.paused),true);await page.waitForTimeout(2300);await stage(page,'memories');await page.locator('#story-auto').click();await stage(page,'bouquet');
  await page.locator('#music-settings').click();await page.waitForFunction(()=>BirthdayStudio.journeyState?.paused);await page.locator('#music-close').click();await page.waitForFunction(()=>!document.getElementById('music-editor').open);await page.waitForTimeout(2200);await stage(page,'bouquet');await page.locator('#story-auto').click();await page.locator('#theme-settings').click();assert.equal(await page.evaluate(()=>BirthdayStudio.journeyState?.paused),true);await page.locator('#studio-close').click();await page.locator('#story-stop').click();assert.equal(await page.evaluate(()=>BirthdayStudio.journeyState),null);
  await page.locator('#studio-open').click();await page.locator('[data-tab=content]').click();await page.locator('#edit-recipient').fill('Minh Anh');await page.locator('#edit-letter').fill(Array.from({length:45},(_,i)=>`Đoạn thư ${i+1}: Chúc cậu bình yên và thật nhiều niềm vui trong tuổi mới.`).join('\n\n'));await page.locator('[data-tab=album]').click();const photoDir=path.join(root,'dist/assets/demo100'),photos=(await readdir(photoDir)).filter(name=>name.endsWith('-full.jpg')).slice(0,2).map(name=>path.join(photoDir,name));await page.locator('#studio-photo-files').setInputFiles(photos);await page.waitForFunction(()=>BirthdayAlbum.list().length===2&&!BirthdayStudio.state.busy);await page.locator('#studio-close').click();
  await page.locator('#music-settings').click();await page.locator('#music-files').setInputFiles(songs);await page.waitForFunction(()=>document.getElementById('music-library-count').textContent==='3'&&!document.getElementById('music-track').disabled);const tracks=await page.evaluate(async()=>(await BirthdayMusic.exportSnapshot({all:true})).tracks.filter(t=>!t.src));await page.locator('#music-fade').fill('0');await page.locator('#music-scene').selectOption('wish');await page.locator('#music-track').selectOption(tracks[1].id);await page.locator('#music-scene').selectOption('letter');await page.locator('#music-track').selectOption('off');await page.locator('#music-close').click();await page.waitForFunction(()=>!document.getElementById('music-editor').open);await go(page,'hero');await page.locator('#sound-toggle').click();await page.waitForFunction(id=>document.body.dataset.musicTrack===id&&!document.getElementById('scene-audio').paused,tracks[0].id);await go(page,'wish');assert.equal(await page.locator('body').getAttribute('data-theme'),'rose');await page.waitForFunction(id=>document.body.dataset.musicTrack===id&&!document.getElementById('scene-audio').paused,tracks[1].id);await go(page,'letter');assert.equal(await page.locator('#scene-audio').evaluate(a=>a.paused),true);await page.locator('#letter').evaluate(el=>el.scrollTop=1000);await fit(page);assert.ok(await page.locator('#letter').evaluate(el=>el.scrollTop>0));checks.push('Automatic scene timing pauses/resumes and stops correctly; opening editors pauses the journey; actual audio follows scene changes, including silent scenes');
  await page.setViewportSize({width:390,height:844});for(const id of ids){await go(page,id);await fit(page);await page.screenshot({path:path.join(output,id+'-mobile.png')});}
  await go(page,'hero');await page.evaluate(()=>{const main=document.getElementById('main'),start=new Touch({identifier:1,target:main,clientX:300,clientY:250}),end=new Touch({identifier:1,target:main,clientX:80,clientY:252});main.dispatchEvent(new TouchEvent('touchstart',{touches:[start],bubbles:true}));main.dispatchEvent(new TouchEvent('touchend',{changedTouches:[end],bubbles:true}));});await stage(page,'memories');await page.setViewportSize({width:1440,height:1000});
  await go(page,'letter');await page.locator('#theme-settings').click();await page.locator('#studio-mobile-preview').click();await page.frameLocator('#studio-preview-shell iframe').locator('body[data-story-scene=letter]').waitFor();await page.locator('#studio-mobile-preview').click();await page.locator('[data-tab=project]').click();const projectDownload=page.waitForEvent('download');await page.locator('#studio-save').click();const project=path.join(output,'story.ham');await(await projectDownload).saveAs(project);await page.waitForFunction(()=>!BirthdayStudio.state.busy&&!BirthdayStudio.dirty);await page.locator('#studio-close').click();
  await page.locator('#music-settings').click();const zipDownload=page.waitForEvent('download');await page.locator('#music-export').click();const zip=path.join(output,'website.zip');await(await zipDownload).saveAs(zip);const recipientDir=path.join(output,'recipient');await mkdir(recipientDir);execFileSync('tar',['-xf',zip,'-C',recipientDir],{windowsHide:true});assert.ok((await readFile(path.join(recipientDir,'story.js'),'utf8')).includes('BirthdayStory'));
  const offlineContext=await browser.newContext({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}}),recipient=await offlineContext.newPage();await recipient.goto(pathToFileURL(path.join(recipientDir,'index.html')).href);await ready(recipient);await stage(recipient,'hero');assert.equal(await recipient.locator('body').getAttribute('data-theme'),'rose');await recipient.locator('#sound-toggle').click();await recipient.waitForFunction(()=>!document.getElementById('scene-audio').paused);await recipient.locator('#story-next').click();await stage(recipient,'memories');await fit(recipient);
  const freshContext=await browser.newContext({reducedMotion:'reduce',acceptDownloads:true});await freshContext.route(/https:\/\/fonts\./,r=>r.abort());const fresh=await freshContext.newPage();await fresh.goto(url+'#letter');await ready(fresh);await stage(fresh,'letter');await fresh.locator('#studio-open').click();await fresh.locator('[data-tab=project]').click();await fresh.locator('#studio-project-file').setInputFiles(project);await fresh.waitForFunction(()=>!BirthdayStudio.state.busy&&BIRTHDAY.recipient==='Minh Anh');assert.equal(await fresh.evaluate(()=>BirthdayStory.current),'hero');await fresh.locator('#studio-close').click();await stage(fresh,'hero');
  checks.push('Phone viewport and swipe navigation work; long letters remain readable; phone preview matches the current scene; saved projects reopen at the welcome scene and exported ZIP plays/navigates offline');
  const animatedContext = await browser.newContext({ reducedMotion:'no-preference' });
  await animatedContext.route(/https:\/\/fonts\./, r => r.abort());
  const animated = await animatedContext.newPage();
  await animated.goto(url);
  await ready(animated);
  for (const id of ids.slice(1)) {
    assertThemedTransition(await captureTransition(animated, [id]), id);
    await stage(animated, id);
  }
  assertThemedTransition(await captureTransition(animated, [], true), 'hero');
  await stage(animated, 'hero');
  await waitForTransitionCleanup(animated);

  assertThemedTransition(await captureTransition(animated, ['letter']), 'letter');
  const backward = await captureTransition(animated, ['wish']);
  assertThemedTransition(backward, 'wish');
  assert.equal(backward.overlays[0].direction, 'backward');
  assertThemedTransition(await captureTransition(animated, ['journey', 'bouquet', 'hug']), 'hug');
  await stage(animated, 'hug');
  await waitForTransitionCleanup(animated);

  await chooseTransitionMode(animated, 'slide');
  const slide = await captureTransition(animated, ['memories']);
  assert.deepEqual(slide.overlays, []);
  assert.ok(slide.animations.some(animation => animation.properties.includes('transform')));
  await stage(animated, 'memories');
  await chooseTransitionMode(animated, 'none');
  const disabled = await captureTransition(animated, ['bouquet']);
  assert.deepEqual(disabled.overlays, []);
  assert.deepEqual(disabled.animations, []);
  await stage(animated, 'bouquet');

  const reduced = await captureTransition(fresh, ['memories']);
  assert.deepEqual(reduced.overlays, []);
  assert.equal(reduced.animations.length, 1);
  assert.deepEqual(reduced.animations[0].properties, ['opacity']);
  assert.ok(reduced.animations[0].duration > 0 && reduced.animations[0].duration <= 250);
  await stage(fresh, 'memories');
  await waitForTransitionCleanup(fresh);
  checks.push('All eight incoming scenes run their effects, including restart; rapid and backward navigation clean up safely and keep navigation interactive');
  checks.push('Slide mode retains motion, no-transition mode is immediate and reduced motion shows only a short fade');
  assert.deepEqual(errors,[]);const report={status:'PASS',checks,output,project,zip};await writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
} catch(error){console.error(error);console.error(errors);if(page)await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});process.exitCode=1;}
finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
