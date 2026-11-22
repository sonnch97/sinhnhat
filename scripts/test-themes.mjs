import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { createStaticServer } from '../http-server.mjs';
import './manifest.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), output = path.join(root, 'qa/themes-' + Date.now()); await mkdir(output, { recursive: true });
const server = createStaticServer(path.join(root, 'dist')); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); const url = `http://127.0.0.1:${server.address().port}/`;
let browser, page; const errors = [], checks = [];
async function ready(p) { p.on('pageerror', e => errors.push(e.message)); await p.waitForFunction(() => window.BirthdayStudio && document.body.dataset.musicReady === 'true'); if (await p.locator('#opening-skip').isVisible()) { await p.locator('#opening-skip').click(); await p.locator('#opening-cutscene').waitFor({ state: 'hidden' }); } }
async function contrast(p, selector, background) { return p.locator(selector).evaluate((element, bg) => { const rgb = color => color.match(/[\d.]+/g).slice(0,3).map(Number); const luminance = color => rgb(color).map(c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((sum, c, i) => sum + c * [.2126,.7152,.0722][i], 0); const foreground = luminance(getComputedStyle(element).color), backdrop = luminance(bg === 'self' ? getComputedStyle(element).backgroundColor : getComputedStyle(document.body).backgroundColor); return (Math.max(foreground,backdrop)+.05)/(Math.min(foreground,backdrop)+.05); }, background); }
try {
  browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, reducedMotion: 'reduce', acceptDownloads: true }); await context.route(/https:\/\/fonts\./, r => r.abort()); page = await context.newPage(); await page.goto(url); await ready(page);
  const themes = await page.evaluate(() => Object.entries(BirthdayStudioModel.THEMES).map(([key, value]) => ({ key, ...value })));
  assert.deepEqual(themes.map(({ key, label }) => [key, label]), [['rose', 'Mặc định'], ['zoro', 'One Piece · Zoro'], ['zoro-pink', 'One Piece · Hồng']]); await page.locator('#studio-open').click(); await page.locator('#edit-recipient').fill('Minh Anh'); await page.locator('#studio-close').click();
  const originalId = await page.evaluate(() => BirthdayAlbum.list()[0].id), contrasts = [];
  for (const theme of themes) {
    await page.evaluate(() => window.BirthdayStory?.go('hero', { focus:false }));
    await page.locator('#theme-settings').click(); await page.locator(`[data-theme="${theme.key}"].theme-card`).click();
    assert.equal(await page.locator('body').getAttribute('data-theme'), theme.key); assert.equal(await page.locator('#edit-font').inputValue(), theme.font); assert.equal(await page.locator('.theme-card[aria-pressed=true]').count(), 1); assert.equal(await page.evaluate(() => BIRTHDAY.recipient), 'Minh Anh'); assert.equal(await page.evaluate(() => BirthdayAlbum.list()[0].id), originalId);
    if (theme.key === 'zoro') { await page.locator('#studio-themes').scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(output, 'theme-gallery.png') }); }
    await page.locator('#studio-theme-page').click(); await page.evaluate(() => scrollTo(0,0));
    assert.ok(await page.evaluate(() => document.querySelector('#hero-title').getBoundingClientRect().right <= document.querySelector('.hero-art').getBoundingClientRect().left + 1), theme.key + ' heading must stay in its own column');
    const bodyContrast = await contrast(page, '.hero-copy > p:not(.birthday-date)', 'body'), buttonContrast = await contrast(page, '#open-gift', 'self'); contrasts.push({ key: theme.key, body: bodyContrast, button: buttonContrast }); assert.ok(bodyContrast >= 4.5, theme.key + ' body contrast ' + bodyContrast); assert.ok(buttonContrast >= 4.5, theme.key + ' button contrast ' + buttonContrast);
    if (theme.key === 'zoro-pink') {
      assert.equal(await page.locator('body').evaluate(body => getComputedStyle(body).getPropertyValue('--gift-accent').trim()), '#a82b62');
      assert.ok((await page.locator('.hero-cat').getAttribute('src')).endsWith('themes/zoro/zoro-gift.png'));
      assert.match(await page.locator('#main').evaluate(el => getComputedStyle(el, '::before').backgroundImage), /linear-gradient.*grand-line/);
    }
    await page.screenshot({ path: path.join(output, theme.key + '-desktop.png') });
    if (theme.key.startsWith('zoro')) { await page.evaluate(() => window.BirthdayStory?.go('memories', { focus:false })); await page.locator('#memories').scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(output, theme.key + '-album.png') }); }
    await page.setViewportSize({ width:390,height:844 }); await page.evaluate(() => scrollTo(0,0)); await page.screenshot({ path: path.join(output, theme.key + '-mobile.png') });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, theme.key + ' phone overflow'); await page.setViewportSize({ width:1440,height:1050 });
  }
  checks.push('All three theme presets switch layout, fonts and transitions without changing recipient/photos; all pass body/button contrast and phone-width checks');
  await page.evaluate(() => window.BirthdayStory?.go('hero', { focus:false })); await page.locator('#theme-settings').click(); await page.locator('.theme-card[data-theme=zoro-pink]').click(); await page.locator('#edit-font').selectOption('modern'); await page.locator('#studio-mobile-preview').click(); const phone = page.frameLocator('#studio-preview-shell iframe'); await phone.locator('body[data-theme=zoro-pink]').waitFor(); assert.equal(await phone.locator('#theme-settings').isVisible(), false); assert.ok((await phone.locator('#hero-title').textContent()).includes('Minh Anh')); await page.locator('#studio-mobile-preview').click();
  // Use a small album so persistence/export exercises the real flow without copying the demo library.
  await page.evaluate(() => BirthdayAlbum.replace(BirthdayAlbum.list().slice(0,2)));
  await page.locator('[data-tab=project]').click(); const downloadProject = page.waitForEvent('download'); await page.locator('#studio-save').click(); const project = path.join(output, 'zoro-pink.ham'); await (await downloadProject).saveAs(project); await page.waitForFunction(() => !BirthdayStudio.state.busy && !BirthdayStudio.dirty);
  const freshContext = await browser.newContext({ acceptDownloads:true, reducedMotion:'reduce' }); await freshContext.route(/https:\/\/fonts\./, r => r.abort()); const fresh = await freshContext.newPage(); await fresh.goto(url); await ready(fresh); await fresh.locator('#theme-settings').click(); await fresh.locator('[data-tab=project]').click(); await fresh.locator('#studio-project-file').setInputFiles(project); await fresh.waitForFunction(() => !BirthdayStudio.state.busy && document.body.dataset.theme === 'zoro-pink'); assert.equal(await fresh.evaluate(() => BIRTHDAY.appearance.font), 'modern');
  await fresh.locator('#studio-close').click(); await fresh.locator('#music-settings').click(); const downloadZip = fresh.waitForEvent('download'); await fresh.locator('#music-export').click(); const zip = path.join(output,'website.zip'); await (await downloadZip).saveAs(zip);
  const recipientDir = path.join(output,'recipient'); await mkdir(recipientDir); execFileSync('tar',['-xf',zip,'-C',recipientDir],{windowsHide:true}); assert.ok((await readFile(path.join(recipientDir,'zoro-theme.css'),'utf8')).includes('data-theme=zoro-pink'));
  const offlineContext = await browser.newContext({ offline:true,reducedMotion:'reduce' }), recipient = await offlineContext.newPage(); await recipient.goto(pathToFileURL(path.join(recipientDir,'index.html')).href); await ready(recipient); assert.equal(await recipient.locator('body').getAttribute('data-theme'),'zoro-pink'); assert.equal(await recipient.evaluate(() => BIRTHDAY.appearance.font),'modern'); assert.ok((await recipient.locator('#hero-title').textContent()).includes('Minh Anh'));
  await recipient.screenshot({path:path.join(output,'offline-recipient.png')}); checks.push('Phone preview matches the theme; project roundtrip and extracted offline website preserve the selected theme and custom font');
  await fresh.locator('#music-close').click(); await fresh.locator('#theme-settings').click(); await fresh.setViewportSize({width:390,height:844}); await fresh.locator('#studio-themes').scrollIntoViewIfNeeded(); await fresh.screenshot({path:path.join(output,'gallery-mobile.png')}); assert.ok(await fresh.locator('#gift-studio').evaluate(el=>el.scrollWidth<=el.clientWidth));
  assert.deepEqual(errors,[]); const report={status:'PASS',checks,contrasts,output,project,zip}; await writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2));
} catch(error) { console.error(error); console.error(errors); if(page) await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{}); process.exitCode=1; }
finally { await browser?.close(); await new Promise(resolve=>server.close(resolve)); }
