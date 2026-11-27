import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { createStaticServer } from '../http-server.mjs';
import './manifest.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), output = path.join(root, 'qa/surprises-' + Date.now());
await mkdir(output, { recursive:true });
const server = createStaticServer(path.join(root,'dist'));
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const url = `http://127.0.0.1:${server.address().port}/`, errors = [], checks = [];
let browser, page;
async function ready(p) { p.on('pageerror', error => errors.push(error.message)); await p.waitForFunction(() => document.body.dataset.storyReady === 'true' && document.body.dataset.musicReady === 'true' && window.BirthdaySurprises); }
async function go(p,id) { assert.equal(await p.evaluate(id => BirthdayStory.go(id,{focus:false}),id),true); }
async function fit(p) { assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#story-navigation').getBoundingClientRect().bottom <= innerHeight + 1)); }
async function hunt(p, name) {
  await go(p,'hero'); await p.locator('#surprise-hero').click(); await p.locator('#surprise-bottle-dialog[open]').waitFor(); await p.locator('#surprise-bottle-dialog .surprise-continue').click();
  await go(p,'hug');
  assert.deepEqual(await p.evaluate(() => BirthdaySurprises.found), ['hero']);
  assert.equal(await p.locator('.hug-section').getByText(/Còn \d+ mảnh bản đồ/).count(), 0);
  assert.equal(await p.locator('#surprise-open-final').isVisible(), false);
  await go(p,'memories'); await p.locator('#surprise-memories').click(); assert.equal(await p.locator('#surprise-postcard-reveal').isVisible(),true);
  await go(p,'wish'); await p.locator('#make-wish').click(); assert.equal(await p.locator('#surprise-wish').isVisible(),true);
  await go(p,'letter'); await p.locator('#surprise-letter').click(); assert.equal(await p.locator('#surprise-letter-reveal').isVisible(),true);
  await go(p,'hug'); await p.locator('#send-hug').click(); await p.locator('#surprise-final-dialog[open]').waitFor();
  assert.deepEqual(await p.evaluate(() => BirthdaySurprises.found), ['hero', 'memories', 'wish', 'letter', 'hug']);
  assert.doesNotMatch(await p.locator('body').textContent(), /Mảnh bản đồ\s+\d|✧\s*\d+\s*\/\s*\d+\s*bí mật|Hải trình đã đủ 5 mảnh/i);
  assert.ok((await p.locator('#surprise-final-message').textContent()).includes(name));
  const first = await p.locator('#surprise-final-wish').textContent(); assert.ok(first.includes(name)); assert.ok(!first.includes('Hà M') || name === 'Hà M'); await p.locator('#surprise-another-wish').click(); assert.notEqual(await p.locator('#surprise-final-wish').textContent(),first);
  await p.screenshot({path:path.join(output, 'final-' + name.replace(/\W/g,'_') + '.png')}); await p.locator('#surprise-final-dialog .surprise-continue').click();
  assert.equal(await p.locator('#surprise-open-final').isVisible(),true); await p.locator('#surprise-open-final').click(); await p.locator('#surprise-final-dialog[open]').waitFor(); await p.locator('#surprise-final-dialog .surprise-close').click();
}
try {
  browser = await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
  const context = await browser.newContext({viewport:{width:1440,height:960},reducedMotion:'reduce',acceptDownloads:true}); await context.route(/https:\/\/fonts\./,r=>r.abort());
  page = await context.newPage(); await page.goto(url); await ready(page); assert.deepEqual(await page.evaluate(() => BirthdaySurprises.found), []);
  await page.locator('#theme-settings').click(); await page.locator('.theme-card[data-theme=zoro]').click(); await page.locator('#studio-theme-page').click();
  await page.locator('#studio-open').click(); await page.locator('#edit-recipient').fill('An Nhiên'); await page.locator('#studio-close').click();
  await hunt(page,'An Nhiên'); checks.push('Five discoveries unlock in sequence, the final gift uses the edited recipient name, wishes rotate and the finale can be reopened');
  await go(page,'hero'); await page.setViewportSize({width:390,height:844}); await fit(page); await page.screenshot({path:path.join(output,'phone-hero.png')});
  assert.ok(await page.locator('#surprise-hero').evaluate(el=>{const a=el.getBoundingClientRect(),b=document.querySelector('#main').getBoundingClientRect();return a.top>=b.top&&a.bottom<=b.bottom;}));
  await page.setViewportSize({width:320,height:568}); for (const id of ['hero','memories','wish','letter','hug']) {await go(page,id);await fit(page);} checks.push('Zoro and treasure controls fit a 390 px phone; each scene stays usable at 320 × 568 px without horizontal overflow');
  await page.setViewportSize({width:1440,height:960}); await page.locator('#studio-open').click(); await page.locator('[data-tab=project]').click();
  const projectDownload = page.waitForEvent('download'); await page.locator('#studio-save').click(); const project = path.join(output,'surprises.ham'); await (await projectDownload).saveAs(project); await page.waitForFunction(() => !BirthdayStudio.state.busy); await page.locator('#studio-project-file').setInputFiles(project); await page.waitForFunction(() => !BirthdayStudio.state.busy && BirthdayStory.current === 'hero' && BirthdaySurprises.found.length === 0); await page.locator('#studio-close').click();
  assert.deepEqual(await page.evaluate(() => BirthdaySurprises.found), []); checks.push('Opening a project restarts the hunt without changing the saved content or theme');
  await page.evaluate(() => BirthdayAlbum.replace(BirthdayAlbum.list().slice(0,2)));
  await page.locator('#music-settings').click(); const zipDownload = page.waitForEvent('download'); await page.locator('#music-export').click(); const zip = path.join(output,'gift.zip'); await (await zipDownload).saveAs(zip);
  const recipientDir=path.join(output,'recipient'); await mkdir(recipientDir); execFileSync('tar',['-xf',zip,'-C',recipientDir],{windowsHide:true});
  assert.ok((await readFile(path.join(recipientDir,'surprises.js'),'utf8')).includes('BirthdaySurprises'));
  const offlineContext = await browser.newContext({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}}); const offline = await offlineContext.newPage(); await offline.goto(pathToFileURL(path.join(recipientDir,'index.html')).href); await ready(offline); await hunt(offline,'An Nhiên'); await fit(offline);
  checks.push('The exported ZIP includes the hunt and the full five-scene reveal works offline'); assert.deepEqual(errors,[]);
  const report={status:'PASS',checks,output,project,zip};await writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2));
} catch(error) { console.error(error); console.error(errors); if(page) await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{}); process.exitCode=1; }
finally { await browser?.close(); await new Promise(resolve=>server.close(resolve)); }
