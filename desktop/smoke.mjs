import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import '../dist/zip-core.js'; import '../dist/studio-core.js';
const require = createRequire(import.meta.url), root = fileURLToPath(new URL('../', import.meta.url)), executable = process.argv[2] && path.resolve(process.argv[2]);
const output = path.join(root, 'qa/desktop-' + (executable ? 'exe-' : 'dev-') + Date.now()); await mkdir(output, { recursive: true });
const reports = (await readdir(path.join(root, 'qa'))).filter(name => name.startsWith('studio-')).sort().reverse(); let fixture;
for (const directory of reports) { try { const report = JSON.parse(await readFile(path.join(root, 'qa', directory, 'report.json'), 'utf8')); if (report.status === 'PASS') { fixture = report.projectFile; break; } } catch {} }
assert.ok(fixture, 'Run npm run test:studio first to create a verified project fixture');
const port = await new Promise(resolve => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); });
const env = { ...process.env }; delete env.ELECTRON_RUN_AS_NODE;
const child = spawn(executable || require('electron'), [...(executable ? [] : [root]), '--smoke-test', `--remote-debugging-port=${port}`, '--remote-debugging-address=127.0.0.1', `--user-data-dir=${path.join(output, 'profile')}`, `--test-output=${output}`], { cwd: root, env, windowsHide: true });
let log = '', launchError, browser, page; child.stdout.on('data', b => { log += b; }); child.stderr.on('data', b => { log += b; }); child.on('error', error => { launchError = error; });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms)), checks = [], errors = [];
try {
  let endpoint;
  for (let i = 0; i < 240; i++) { if (launchError) throw launchError; try { endpoint = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; if (endpoint) break; } catch {} if (child.exitCode !== null) throw Error('App exited: ' + log); await delay(250); }
  assert.ok(endpoint, 'App launches'); browser = await chromium.connectOverCDP(endpoint); const session = await browser.newBrowserCDPSession(); await session.send('Browser.setDownloadBehavior', { behavior: 'default' });
  const context = browser.contexts()[0];
  for (let i = 0; i < 120; i++) { page = context.pages().find(p => p.url().startsWith('birthday://app')); if (page) break; await delay(250); }
  assert.ok(page, 'Bundled page opens'); page.on('pageerror', e => errors.push(e.message)); await page.waitForFunction(() => window.BirthdayStudio && document.body.dataset.musicReady === 'true');
  assert.equal(await page.evaluate(() => BirthdayStory.current), 'hero');
  // Màn "Chạm để mở" luôn hiện khi mở EXE; mở quà rồi mới kiểm tra tiếp. Nút phập phồng liên tục nên bấm thẳng, không chờ nút đứng yên.
  if (await page.locator('#gift-opening').count()) { await page.locator('#gift-opening-open').click({ force: true }); await page.waitForFunction(() => !document.getElementById('gift-opening')); await page.locator('#sound-toggle').click(); }
  assert.equal(await page.locator('#opening-cutscene, #opening-replay').count(), 0);
  await page.locator('#open-gift').waitFor();
  assert.equal(await page.evaluate(() => typeof require), 'undefined'); assert.equal(await page.evaluate(() => !!window.BirthdayDesktop), true);
  await page.locator('#studio-open').click(); await page.locator('[data-tab=project]').click(); await page.locator('#studio-project-file').setInputFiles(fixture); await page.waitForFunction(() => BirthdayAlbum.list().length === 2 && !BirthdayStudio.state.busy);
  assert.equal(await page.evaluate(() => BIRTHDAY.recipient), 'Linh <3'); assert.equal(await page.locator('#music-library-count').textContent(), '4');
  await page.locator('[data-tab=style]').click(); assert.equal(await page.locator('.theme-card').count(), 0); assert.equal(await page.locator('body').getAttribute('data-theme'), 'rose'); await page.locator('#edit-font').selectOption('playfair');
  await page.locator('[data-tab=content]').click(); await page.locator('#edit-intro').fill('Đã chỉnh trong bản EXE.'); assert.equal(await page.locator('.hero-copy > p:not(.birthday-date)').textContent(), 'Đã chỉnh trong bản EXE.'); await page.locator('[data-tab=project]').click(); await page.locator('#studio-save').click(); await page.waitForFunction(() => !BirthdayStudio.dirty && !BirthdayStudio.state.busy);
  const saved = path.join(output, 'Mon-Qua-Sinh-Nhat.ham'), entries = await BirthdayStudioModel.readZip(new Blob([await readFile(saved)])), data = JSON.parse(await entries.get('project.json').text()); assert.equal(data.content.intro, 'Đã chỉnh trong bản EXE.'); assert.equal(data.music.tracks.length, 4);
  assert.equal(data.content.appearance.theme, 'rose'); assert.equal(data.content.appearance.font, 'playfair');
  checks.push('Offline desktop opens a self-contained project, edits content and writes the complete project through the native save bridge');
  await page.locator('#studio-close').click();
  for (const scene of ['memories','bouquet','wish','letter','hug','journey','summit','hero']) { await page.locator('#story-next').click(); await page.waitForFunction(id=>BirthdayStory.current===id&&document.body.dataset.musicScene===id,scene); assert.equal(await page.locator('.story-scene:visible').count(),1); }
  await page.setViewportSize({width:390,height:844}); await page.locator('.hero').evaluate(el=>el.scrollTo({top:150,behavior:'instant'})); await page.evaluate(()=>BirthdayStory.go('summit')); await page.locator('#story-next').click(); await page.waitForFunction(()=>BirthdayStory.current==='hero'&&document.querySelector('.hero').scrollTop===0); await page.setViewportSize({width:1380,height:960});
  assert.ok(await page.locator('#main').evaluate(el=>el.clientHeight>250)); checks.push('Packaged EXE traverses all eight viewport scenes, restarts at the welcome scene and keeps soundtrack selection synchronized');
  await page.locator('#surprise-hero').click(); await page.locator('#surprise-bottle-dialog[open]').waitFor(); await page.locator('#surprise-bottle-dialog .surprise-continue').click();
  await page.evaluate(()=>BirthdayStory.go('memories',{focus:false})); await page.locator('#surprise-memories').click();
  await page.evaluate(()=>BirthdayStory.go('wish',{focus:false})); await page.locator('#make-wish').click();
  await page.evaluate(()=>BirthdayStory.go('letter',{focus:false})); await page.locator('#surprise-letter').click();
  await page.evaluate(()=>BirthdayStory.go('hug',{focus:false})); await page.locator('#send-hug').click(); await page.locator('#surprise-final-dialog[open]').waitFor();
  assert.deepEqual(await page.evaluate(() => BirthdaySurprises.found), ['hero', 'memories', 'wish', 'letter', 'hug']); assert.ok((await page.locator('#surprise-final-message').textContent()).includes('Linh <3')); assert.ok(!(await page.locator('#surprise-final-wish').textContent()).includes('Hà M'));
  await page.screenshot({path:path.join(output,'surprise-final.png')}); await page.locator('#surprise-final-dialog .surprise-continue').click(); await page.evaluate(()=>BirthdayStory.go('hero',{focus:false}));
  checks.push('Five secret discoveries and the personalized final gift work inside the packaged EXE');
  await page.locator('#sound-toggle').click(); await page.waitForFunction(() => !document.getElementById('scene-audio').paused && document.getElementById('scene-audio').currentTime > .1);
  await page.locator('#music-settings').click();
  const waveFile = path.join(output, 'native-audio.wav'), mp3 = path.join(output, 'native-audio.mp3');
  await writeFile(waveFile, new Uint8Array(await entries.get(data.music.tracks[0].src).arrayBuffer()));
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', waveFile, '-c:a', 'libmp3lame', '-q:a', '4', mp3], { windowsHide: true });
  await page.locator('#music-files').setInputFiles(mp3); await page.waitForFunction(() => document.getElementById('music-library-count').textContent === '5' && !document.getElementById('music-track').disabled);
  await page.waitForFunction(() => !document.getElementById('scene-audio').paused && document.getElementById('scene-audio').currentTime > .1);
  await page.locator('#music-export').click(); await page.waitForFunction(() => document.getElementById('music-export-status').textContent.includes('Đã tạo gói'));
  const zip = path.join(output, 'ha-m-birthday-kem-nhac.zip'), recipient = path.join(output, 'recipient'); await mkdir(recipient); execFileSync('tar', ['-xf', zip, '-C', recipient], { windowsHide: true });
  const exportedContent = await readFile(path.join(recipient, 'content.js'), 'utf8');
  assert.ok(exportedContent.includes('Đã chỉnh trong bản EXE.')); assert.match(exportedContent, /"theme":\s*"rose"/); assert.match(exportedContent, /"font":\s*"playfair"/); assert.ok((await readdir(path.join(recipient, 'assets/music'))).length === 2);
  for (const name of ['cat-gift.svg','cat-cake.svg','cat-letter.svg']) assert.ok((await readFile(path.join(recipient,'assets',name))).equals(await readFile(path.join(root,'dist/assets',name))), 'Bundled illustration exported intact: ' + name);
  assert.ok((await readFile(path.join(recipient,'surprises.js'),'utf8')).includes('BirthdaySurprises'));
  await page.locator('#music-close').click(); await page.locator('#studio-open').click(); await page.locator('[data-tab=style]').click(); await page.locator('#studio-mobile-preview').press('Enter'); const frame = page.frameLocator('#studio-preview-shell iframe'); await frame.locator('#hero-title').filter({ hasText: 'Linh <3' }).waitFor(); await page.screenshot({ path: path.join(output, 'desktop.png') });
  assert.equal(await frame.locator('body').getAttribute('data-theme'), 'rose'); assert.equal(await frame.locator('body').evaluate(() => BIRTHDAY.appearance.font), 'playfair');
  await frame.locator('.hero-cat').evaluate(image=>image.decode()); assert.equal(await frame.locator('.hero-cat').getAttribute('src'),'assets/cat-gift.svg');
  checks.push('Cat appearance and selected font persist in the project, exported website and phone preview; cat illustrations export intact and WAV/MP3 playback works in Electron');
  assert.deepEqual(errors, []); const report = { status: 'PASS', executable: executable || 'development', checks, output, project: saved, zip }; await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
} catch (error) { console.error(error); if (page) { await page.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {}); console.error(await page.locator('#studio-status').textContent().catch(() => '')); console.error(await page.locator('#music-export-status').textContent().catch(() => '')); console.error(await page.evaluate(()=>({scene:window.BirthdayStory?.current,previewHidden:document.getElementById('studio-preview-shell')?.hidden,frames:[...document.querySelectorAll('iframe')].map(f=>({src:f.src,body:f.contentDocument?.body?.dataset,hero:f.contentDocument?.getElementById('hero-title')?.textContent,mainHeight:f.contentDocument?.getElementById('main')?.clientHeight,ready:f.contentDocument?.readyState}))}))); } console.error(errors); console.error(log.slice(-5000)); process.exitCode = 1; }
finally { await writeFile(path.join(output, 'electron.log'), log); if (browser) { try { await page?.evaluate(() => window.BirthdayDesktop.state({ dirty: false, busy: false })); await delay(150); const session = await browser.newBrowserCDPSession(); await session.send('Browser.close'); } catch {} await browser.close().catch(() => {}); } if (child.exitCode === null) child.kill(); }
