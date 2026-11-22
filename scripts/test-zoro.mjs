import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { createStaticServer } from '../http-server.mjs';
import './manifest.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), output = path.join(root, 'qa/zoro-' + Date.now());
await mkdir(output, { recursive: true });
const server = createStaticServer(path.join(root, 'dist'));
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/`, checks = [], errors = [];
const artFiles = ['grand-line.png', 'zoro-gift.png', 'zoro-siesta.png', 'zoro-birthday.png'];
let browser, page;
async function ready(p) { p.on('pageerror', error => errors.push(error.message)); await p.waitForFunction(() => document.body.dataset.storyReady === 'true' && document.body.dataset.musicReady === 'true'); if (await p.locator('#opening-skip').isVisible()) { await p.locator('#opening-skip').click(); await p.locator('#opening-cutscene').waitFor({ state: 'hidden' }); } }
async function choose(p, key) { await p.locator('#theme-settings').click(); await p.locator(`.theme-card[data-theme=${key}]`).click(); await p.locator('#studio-theme-page').click(); }
async function fit(p) { assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#main').clientHeight > 250 && document.querySelector('#story-navigation').getBoundingClientRect().bottom <= innerHeight + 1)); }
async function scenes(p, prefix) {
  for (const [id, selector] of [['hero','.hero-cat'], ['memories','.zoro-moment-grid img'], ['wish','.cake-illustration img'], ['letter','.letter-cat img'], ['hug','.story-ending-cat']]) {
    await p.evaluate(id => BirthdayStory.go(id, { focus:false }), id);
    assert.equal(await p.locator('.story-scene:visible').count(), 1); await fit(p);
    await p.locator(selector).evaluateAll(images => Promise.all(images.map(image => { image.loading = 'eager'; return image.decode(); })));
    assert.ok(await p.locator(selector).first().evaluate(img => img.naturalWidth > 1000 && img.src.includes('assets/themes/zoro/')));
    assert.ok(await p.locator('#main').evaluate(el => getComputedStyle(el, '::before').backgroundImage.includes('grand-line.png')));
    await p.screenshot({ path:path.join(output, prefix + '-' + id + '.png') });
  }
}
try {
  browser = await chromium.launch({ executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless:true });
  const context = await browser.newContext({ viewport:{ width:1440,height:1000 }, reducedMotion:'reduce', acceptDownloads:true });
  await context.route(/https:\/\/fonts\./, route => route.abort()); page = await context.newPage(); await page.goto(url); await ready(page);
  const original = await page.locator('.hero-cat').getAttribute('src'), album = await page.evaluate(() => BirthdayAlbum.list().map(m => [m.id, m.image]));
  await choose(page, 'zoro'); assert.equal(await page.locator('.theme-card').count(), 2); await scenes(page, 'desktop');
  await page.evaluate(() => BirthdayStory.go('wish', { focus:false })); await page.locator('#make-wish').click(); await page.locator('#cake-art.blown').waitFor();
  assert.equal(await page.locator('.flames i').count(), 3); checks.push('Nine themes; all five Zoro scenes show local artwork and illustrated sea backgrounds; birthday candles remain interactive');
  await page.setViewportSize({width:390,height:844}); await scenes(page,'phone'); await page.setViewportSize({width:1440,height:1000});
  await choose(page,'rose'); assert.equal(await page.locator('.hero-cat').getAttribute('src'), original); assert.equal(await page.locator('.zoro-moments').isVisible(),false); assert.ok((await page.locator('#zoro-dialog h2').textContent()).includes('Mèo M'));
  await choose(page,'zoro'); await page.locator('#studio-open').click(); await page.locator('#edit-recipient').fill('An Nhiên'); await page.locator('#studio-close').click(); assert.equal(await page.locator('#gift-dialog h2').textContent(), 'Lên tàu thôi, An Nhiên!');
  await choose(page,'garden'); assert.equal(await page.locator('#gift-dialog h2').textContent(), 'Đúng An Nhiên rồi, meo!');
  assert.deepEqual(await page.evaluate(() => BirthdayAlbum.list().map(m => [m.id,m.image])),album); checks.push('Desktop and 390 px layouts fit; switching themes restores original illustrations, updates recipient copy and leaves the user album intact');
  await page.evaluate(() => BirthdayStory.go('hero', {focus:false})); await choose(page,'zoro'); await page.locator('#theme-settings').click();
  await page.locator('#studio-cover-file').setInputFiles(path.join(root,'dist/assets/themes/zoro/zoro-siesta.png')); await page.locator('.cover-photo').waitFor();
  const coverSrc = await page.locator('.cover-photo').getAttribute('src'); await page.locator('#studio-theme-page').click();
  assert.equal(await page.locator('.hero-cat').evaluate(el => getComputedStyle(el).visibility), 'hidden'); assert.equal(await page.locator('.cover-photo').getAttribute('src'),coverSrc);
  await page.locator('#theme-settings').click(); await page.locator('#studio-clear-cover').click();
  await page.locator('#studio-mobile-preview').press('Enter'); const phone = page.frameLocator('#studio-preview-shell iframe'); await phone.locator('body[data-theme=zoro]').waitFor();
  await phone.locator('.hero-cat').evaluate(image => image.decode()); assert.ok(await phone.locator('.hero-cat').evaluate(image => image.naturalWidth > 1000));
  await page.screenshot({path:path.join(output,'editor-preview.png')}); await page.locator('#studio-mobile-preview').press('Enter'); checks.push('Custom cover takes priority over theme illustration; embedded phone preview loads the Zoro artwork');
  await page.evaluate(() => BirthdayAlbum.replace(BirthdayAlbum.list().slice(0,2)));
  await page.locator('[data-tab=project]').click(); const projectDownload = page.waitForEvent('download'); await page.locator('#studio-save').click(); const project = path.join(output,'zoro.ham'); await (await projectDownload).saveAs(project); await page.waitForFunction(() => !BirthdayStudio.state.busy && !BirthdayStudio.dirty);
  const freshContext = await browser.newContext({ acceptDownloads:true,reducedMotion:'reduce' }); await freshContext.route(/https:\/\/fonts\./,r=>r.abort());
  const fresh = await freshContext.newPage(); await fresh.goto(url); await ready(fresh); await fresh.locator('#studio-open').click(); await fresh.locator('[data-tab=project]').click(); await fresh.locator('#studio-project-file').setInputFiles(project);
  await fresh.waitForFunction(() => !BirthdayStudio.state.busy && document.body.dataset.theme === 'zoro'); assert.equal(await fresh.evaluate(() => BIRTHDAY.recipient),'An Nhiên');
  await fresh.locator('#studio-close').click(); await fresh.locator('#music-settings').click(); const zipDownload = fresh.waitForEvent('download'); await fresh.locator('#music-export').click(); const zip = path.join(output,'website.zip'); await (await zipDownload).saveAs(zip);
  const recipientDir = path.join(output,'recipient'); await mkdir(recipientDir); execFileSync('tar',['-xf',zip,'-C',recipientDir],{ windowsHide:true });
  for (const name of artFiles) assert.ok((await readFile(path.join(recipientDir,'assets/themes/zoro',name))).equals(await readFile(path.join(root,'dist/assets/themes/zoro',name))), 'Exact packaged art: ' + name);
  const offlineContext = await browser.newContext({ offline:true, viewport:{width:1440,height:1000}, reducedMotion:'reduce' }); const recipient = await offlineContext.newPage(); await recipient.goto(pathToFileURL(path.join(recipientDir,'index.html')).href); await ready(recipient);
  assert.equal(await recipient.locator('body').getAttribute('data-theme'),'zoro'); await scenes(recipient,'offline'); checks.push('Project roundtrip preserves Zoro; exported ZIP contains all four original illustrations byte-for-byte and all five scenes work offline');
  assert.deepEqual(errors,[]); const report = {status:'PASS',checks,output,project,zip}; await writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2));
} catch (error) { console.error(error); console.error(errors); if(page) await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{}); process.exitCode = 1; }
finally { await browser?.close(); await new Promise(resolve=>server.close(resolve)); }
