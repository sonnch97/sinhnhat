import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { createStaticServer } from '../http-server.mjs';
import '../dist/zip-core.js';
import '../dist/studio-core.js';
import './manifest.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'qa/themes-' + Date.now());
await mkdir(output, { recursive: true });
const server = createStaticServer(path.join(root, 'dist'));
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/';
let browser, page;
const errors = [], checks = [];

async function ready(p) {
  p.on('pageerror', error => errors.push(error.message));
  await p.waitForFunction(() => window.BirthdayStudio && document.body.dataset.musicReady === 'true');
}

async function contrast(p, selector, background) {
  return p.locator(selector).evaluate((element, bg) => {
    const surface = bg === 'self' ? element : document.body;
    // Read the settled colors even when headless Edge has yet to paint the first frame.
    for (const target of new Set([element, surface])) {
      for (const animation of target.getAnimations()) {
        if (animation instanceof CSSTransition) animation.finish();
      }
    }
    const luminance = color => color.match(/[\d.]+/g).slice(0, 3).map(channel => {
      const value = Number(channel) / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
    const foreground = luminance(getComputedStyle(element).color);
    const backdrop = luminance(getComputedStyle(surface).backgroundColor);
    return (Math.max(foreground, backdrop) + .05) / (Math.min(foreground, backdrop) + .05);
  }, background);
}

try {
  browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, reducedMotion: 'reduce', acceptDownloads: true });
  await context.route(/https:\/\/fonts\./, route => route.abort());
  page = await context.newPage();
  await page.goto(url);
  await ready(page);
  assert.deepEqual(await page.evaluate(() => Object.keys(BirthdayStudioModel.THEMES)), ['rose']);
  assert.equal(await page.locator('body').getAttribute('data-theme'), 'rose');
  assert.equal(await page.locator('.hero-cat').getAttribute('src'), 'assets/cat-gift.svg');
  assert.equal(await page.locator('#theme-settings').textContent(), 'Giao diện');
  const originalId = await page.evaluate(() => BirthdayAlbum.list()[0].id);
  const contrasts = {
    body: await contrast(page, '.hero-copy > p:not(.birthday-date)', 'body'),
    button: await contrast(page, '#open-gift', 'self')
  };
  assert.ok(contrasts.body >= 4.5, 'Body text contrast: ' + contrasts.body);
  assert.ok(contrasts.button >= 4.5, 'Primary button contrast: ' + contrasts.button);
  assert.ok(await page.evaluate(() => document.querySelector('#hero-title').getBoundingClientRect().right <= document.querySelector('.hero-art').getBoundingClientRect().left + 1));
  await page.screenshot({ path: path.join(output, 'cat-desktop.png') });
  await page.locator('#secret-star').click();
  await page.locator('#secret-cat-dialog[open]').waitFor();
  await page.locator('#secret-cat-dialog .dialog-close').click();

  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: path.join(output, 'cat-mobile.png') });
  await page.locator('#theme-settings').click();
  await page.locator('[data-panel=style]:visible').waitFor();
  assert.equal(await page.locator('.theme-card, #studio-themes, #studio-theme-page').count(), 0);
  assert.equal(await page.locator('#edit-font').inputValue(), await page.evaluate(() => BirthdayStudioModel.THEMES.rose.font));
  assert.equal(await page.locator('#edit-transition').inputValue(), await page.evaluate(() => BirthdayStudioModel.THEMES.rose.transition));
  assert.ok(await page.locator('#gift-studio').evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.screenshot({ path: path.join(output, 'appearance-mobile.png') });
  await page.setViewportSize({ width: 1440, height: 1050 });
  checks.push('The default Cat appearance fits on desktop and phone, meets contrast checks and retains the secret star; Giao diện opens the style controls without a theme gallery');

  await page.locator('[data-tab=content]').click();
  await page.locator('#edit-recipient').fill('Minh Anh');
  await page.locator('[data-tab=style]').click();
  await page.locator('#edit-font').selectOption('playfair');
  await page.locator('#edit-transition').selectOption('slide');
  const coverFile = path.join(root, 'dist/assets/demo100/photo-001-full.jpg');
  await page.locator('#studio-cover-file').setInputFiles(coverFile);
  await page.locator('.cover-photo').waitFor();
  await page.locator('.cover-photo').evaluate(image => image.decode());
  await page.locator('#studio-clear-cover').click();
  await page.locator('.cover-photo').waitFor({ state: 'detached' });
  assert.equal(await page.locator('.hero-cat').getAttribute('src'), 'assets/cat-gift.svg');
  await page.locator('#studio-cover-file').setInputFiles(coverFile);
  await page.locator('.cover-photo').waitFor();
  await page.locator('#studio-mobile-preview').click();
  const phone = page.frameLocator('#studio-preview-shell iframe');
  await phone.locator('#hero-title').filter({ hasText: 'Minh Anh' }).waitFor();
  assert.equal(await phone.locator('body').getAttribute('data-theme'), 'rose');
  assert.equal(await phone.locator('#theme-settings').isVisible(), false);
  await phone.locator('.cover-photo').evaluate(image => image.decode());
  await page.locator('#studio-mobile-preview').click();
  assert.equal(await page.evaluate(() => BirthdayAlbum.list()[0].id), originalId);
  await page.locator('#studio-close').click();
  checks.push('Font and transition controls remain editable, cover add/remove works, and the phone preview shows the edited name and cover');

  await page.locator('#music-settings').click();
  await page.locator('#music-scene').selectOption('wish');
  await page.locator('#music-track').selectOption('off');
  await page.locator('#music-close').click();
  await page.waitForFunction(() => !document.getElementById('music-editor').open);

  // Use a small album so the real export path need not copy the entire demo library.
  await page.evaluate(() => BirthdayAlbum.replace(BirthdayAlbum.list().slice(0, 2)));
  await page.locator('#studio-open').click();
  await page.locator('[data-tab=project]').click();
  const downloadProject = page.waitForEvent('download');
  await page.locator('#studio-save').click();
  const project = path.join(output, 'cat.ham');
  await (await downloadProject).saveAs(project);
  await page.waitForFunction(() => !BirthdayStudio.state.busy && !BirthdayStudio.dirty);

  const projectEntries = await BirthdayStudioModel.readZip(new Blob([await readFile(project)]));
  const metadata = JSON.parse(await projectEntries.get('project.json').text());
  assert.equal(metadata.content.appearance.theme, 'rose');
  assert.equal(metadata.content.appearance.font, 'playfair');
  assert.equal(metadata.music.scenes.wish.track, 'off');

  // Emulate a real saved project from before the other presets were removed.
  metadata.content.appearance.theme = 'zoro-pink';
  projectEntries.set('project.json', new Blob([JSON.stringify(metadata)]));
  const legacy = await BirthdayZip.create([...projectEntries].map(([name, blob]) => ({ name, blob })));
  const legacyProject = path.join(output, 'legacy-theme.ham');
  await writeFile(legacyProject, new Uint8Array(await legacy.arrayBuffer()));

  const freshContext = await browser.newContext({ acceptDownloads: true, reducedMotion: 'reduce' });
  await freshContext.route(/https:\/\/fonts\./, route => route.abort());
  const fresh = await freshContext.newPage();
  await fresh.goto(url);
  await ready(fresh);
  await fresh.locator('#studio-open').click();
  await fresh.locator('[data-tab=project]').click();
  await fresh.locator('#studio-project-file').setInputFiles(legacyProject);
  await fresh.waitForFunction(() => !BirthdayStudio.state.busy && BIRTHDAY.recipient === 'Minh Anh');
  assert.equal(await fresh.locator('body').getAttribute('data-theme'), 'rose');
  assert.equal(await fresh.evaluate(() => BIRTHDAY.appearance.font), 'playfair');
  assert.equal(await fresh.locator('body').getAttribute('data-transition'), 'slide');
  assert.equal(await fresh.evaluate(async () => (await BirthdayMusic.exportSnapshot({ all: true })).config.scenes.wish.track), 'off');
  assert.equal(await fresh.evaluate(() => BirthdayAlbum.list()[0].id), originalId);
  await fresh.locator('.cover-photo').evaluate(image => image.decode());
  checks.push('A legacy One Piece project opens in the Cat appearance and keeps its selected font, transition, cover, album, name and scene music');

  await fresh.locator('#studio-close').click();
  await fresh.locator('#music-settings').click();
  const downloadZip = fresh.waitForEvent('download');
  await fresh.locator('#music-export').click();
  const zip = path.join(output, 'website.zip');
  await (await downloadZip).saveAs(zip);
  const recipientDir = path.join(output, 'recipient');
  await mkdir(recipientDir);
  execFileSync('tar', ['-xf', zip, '-C', recipientDir], { windowsHide: true });
  const manifest = JSON.parse(await readFile(path.join(recipientDir, 'site-files.json'), 'utf8'));
  assert.ok(manifest.files.includes('assets/cat-gift.svg'));
  assert.ok(!manifest.files.some(name => name.startsWith('assets/themes/zoro/') || name.startsWith('zoro-theme.')));

  const offlineContext = await browser.newContext({ offline: true, reducedMotion: 'reduce' });
  const recipient = await offlineContext.newPage();
  await recipient.goto(pathToFileURL(path.join(recipientDir, 'index.html')).href);
  await ready(recipient);
  assert.equal(await recipient.locator('body').getAttribute('data-theme'), 'rose');
  assert.equal(await recipient.evaluate(() => BIRTHDAY.appearance.font), 'playfair');
  assert.ok((await recipient.locator('#hero-title').textContent()).includes('Minh Anh'));
  await recipient.locator('.cover-photo').evaluate(image => image.decode());
  assert.ok(await recipient.evaluate(async () => (await document.fonts.load("600 30px 'Playfair Display'", 'Chúc mừng sinh nhật!')).length > 0));
  await recipient.screenshot({ path: path.join(output, 'offline-recipient.png') });
  checks.push('The exported offline website uses the Cat appearance, local font and custom cover without the removed artwork');

  assert.deepEqual(errors, []);
  const report = { status: 'PASS', checks, contrasts, output, project, legacyProject, zip };
  await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error(error);
  console.error(errors);
  if (page) await page.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {});
  process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
