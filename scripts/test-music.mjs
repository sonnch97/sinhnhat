import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { chromium } from 'playwright-core';
import { createStaticServer } from '../http-server.mjs';
import './manifest.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'qa', 'music-' + Date.now()); await mkdir(output, { recursive: true });
function wav(frequency, seconds) {
  const rate = 22050, length = Math.round(rate * seconds), bytes = Buffer.alloc(44 + length * 2);
  bytes.write('RIFF'); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVEfmt ', 8); bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22); bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(rate * 2, 28); bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34); bytes.write('data', 36); bytes.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++) bytes.writeInt16LE(Math.round(Math.sin(i / rate * Math.PI * 2 * frequency) * 1200), 44 + i * 2);
  return bytes;
}
const wavOne = path.join(output, 'Nhạc lời chào.wav'), shortSong = path.join(output, 'Nhạc điều ước.wav'), songOne = path.join(output, 'Nhạc lời chào.mp3');
await writeFile(wavOne, wav(440, 8)); await writeFile(shortSong, wav(660, 1.2));
execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', wavOne, '-c:a', 'libmp3lame', '-q:a', '4', songOne], { windowsHide: true });
const badSong = path.join(output, 'khong-phai-nhac.mp3'); await writeFile(badSong, 'invalid audio');
const servers = [];
async function serve(dir) { const server = createStaticServer(dir); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); servers.push(server); return `http://127.0.0.1:${server.address().port}/`; }
const url = await serve(path.join(root, 'dist'));
let browser, page; const checks = [], errors = [];
async function ready(p) { p.on('pageerror', e => errors.push(e.message)); await p.waitForFunction(() => document.body.dataset.musicReady === 'true'); if (await p.locator('#opening-skip').isVisible()) { await p.locator('#opening-skip').click(); await p.locator('#opening-cutscene').waitFor({ state: 'hidden' }); } }
async function closeEditor(p) { await p.locator('#music-close').click(); await p.waitForFunction(() => !document.getElementById('music-editor').open); }
async function scene(p, selector, key) { if(await p.evaluate(key=>window.BirthdayStory?.go(key,{focus:false}),key)){await p.waitForFunction(key=>document.body.dataset.musicScene===key,key);return;} await p.locator(selector).evaluate(e => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY + 4)); await p.waitForFunction(key => document.body.dataset.musicScene === key, key); }
async function played(p, id) { await p.waitForFunction(id => document.body.dataset.musicTrack === id && !document.getElementById('scene-audio').paused && document.getElementById('scene-audio').currentTime > .1, id); }
try {
  browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1360, height: 1000 }, reducedMotion: 'reduce' });
  page = await context.newPage(); await page.goto(url); await ready(page);
  assert.equal(await page.locator('#scene-audio').evaluate(a => a.paused), true);
  assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'), 'false');
  await page.locator('#music-settings').click();
  await page.locator('#music-fade').fill('0');
  await page.locator('#music-files').setInputFiles([songOne, shortSong]);
  await page.waitForFunction(() => document.getElementById('music-library-count').textContent === '2' && !document.getElementById('music-track').disabled);
  const tracks = await page.evaluate(async () => (await BirthdayMusic.exportSnapshot()).config.tracks);
  const first = tracks.find(t => t.fileName.endsWith('.mp3')).id, second = tracks.find(t => t.fileName.endsWith('.wav')).id;
  assert.equal(await page.locator('#music-track').inputValue(), first);
  await page.locator('#music-preview').click(); await played(page, first);
  assert.equal(await page.locator('#scene-audio').evaluate(a => a.loop), true);
  await page.locator('#music-preview').click(); assert.equal(await page.locator('#scene-audio').evaluate(a => a.paused), true);
  await page.locator('#music-scene').selectOption('bouquet'); await page.locator('#music-track').selectOption(second); await page.locator('#music-volume').fill('80');
  await page.locator('#music-scene').selectOption('wish'); await page.locator('#music-track').selectOption(second); await page.locator('#music-volume').fill('50'); await page.locator('#music-loop').uncheck();
  await page.locator('#music-scene').selectOption('hug'); await page.locator('#music-track').selectOption('off');
  await page.locator('#music-scene').selectOption('gift'); await page.locator('#music-track').selectOption('builtin');
  await page.locator('#music-scene').selectOption('photo'); await page.locator('#music-volume').fill('50');
  const firstPhoto = await page.locator('.memory-card').first().getAttribute('data-memory-id');
  await page.locator('#music-scene').selectOption('memory:' + firstPhoto); await page.locator('#music-track').selectOption(second); await page.locator('#music-volume').fill('80'); await page.locator('#music-loop').check();
  await page.locator('#music-storage').filter({ hasText: 'Đã lưu' }).waitFor();
  await page.screenshot({ path: path.join(output, 'editor-desktop.png') });
  await closeEditor(page);
  await page.locator('#sound-toggle').click(); await played(page, first);
  await scene(page, '#bouquet', 'bouquet'); await played(page, second);
  assert.ok(Math.abs(await page.locator('#scene-audio').evaluate(a => a.volume) - .28) < .001);
  await scene(page, '#wish', 'wish'); await played(page, second);
  const wishSettings = await page.locator('#scene-audio').evaluate(a => ({ volume: a.volume, loop: a.loop }));
  assert.ok(Math.abs(wishSettings.volume - .175) < .001); assert.equal(wishSettings.loop, false);
  await page.waitForFunction(() => document.getElementById('scene-audio').ended);
  assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'), 'true');
  await scene(page, '#letter', 'letter'); await played(page, first);
  await scene(page, '.hug-section', 'hug'); assert.equal(await page.locator('#scene-audio').evaluate(a => a.paused), true);
  checks.push('MP3/WAV import, opt-in playback, preview, inherited music, per-section switching, volume, loop, one-shot ending and silent scenes');

  await page.evaluate(() => window.BirthdayStory ? BirthdayStory.go('hero',{focus:false}) : window.scrollTo(0,0)); await page.waitForFunction(() => document.body.dataset.musicScene === 'hero');
  await page.locator('#open-gift').click(); await page.waitForFunction(() => document.body.dataset.musicScene === 'gift' && document.body.dataset.musicTrack === 'builtin');
  assert.equal(await page.locator('#scene-audio').evaluate(a => a.paused), true);
  await page.locator('#gift-dialog [data-close]').click(); await page.waitForFunction(() => !document.getElementById('gift-dialog').open);
  await scene(page, '#memories', 'memories'); await page.locator('.memory-card').first().click(); await played(page, second);
  assert.equal(await page.locator('body').getAttribute('data-music-scene'), 'memory:' + firstPhoto);
  assert.ok(Math.abs(await page.locator('#scene-audio').evaluate(a => a.volume) - .14) < .001);
  await page.locator('#next-photo').click(); await played(page, first);
  await page.locator('#photo-dialog [data-close]').click();
  await page.reload(); await ready(page);
  await page.locator('#music-settings').click(); assert.equal(await page.locator('#music-library-count').textContent(), '2');
  await page.locator('#music-scene').selectOption('wish'); assert.equal(await page.locator('#music-track').inputValue(), second); assert.equal(await page.locator('#music-loop').isChecked(), false);
  await page.locator('#music-files').setInputFiles(badSong);
  await page.waitForFunction(() => document.getElementById('music-notice').textContent.includes('Chưa thêm được'));
  assert.equal(await page.locator('#music-library-count').textContent(), '2');
  await closeEditor(page);
  checks.push('Gift dialog and individual-photo soundtracks override the section, album navigation restores inheritance, and IndexedDB survives reload; invalid audio is rejected');

  const photoDir = path.join(root, 'dist/assets/demo100');
  const photos = (await readdir(photoDir)).filter(name => name.endsWith('-full.jpg')).slice(0, 2).map(name => path.join(photoDir, name));
  await page.locator('#photo-input').setInputFiles(photos);
  await page.waitForFunction(() => document.querySelectorAll('.memory-card').length === 2);
  const localId = await page.locator('.memory-card').first().getAttribute('data-memory-id');
  await page.locator('#music-settings').click(); await page.locator('#music-scene').selectOption('memory:' + localId); await page.locator('#music-track').selectOption(second); await page.locator('#music-loop').check();
  const downloadPromise = page.waitForEvent('download'); await page.locator('#music-export').click(); const download = await downloadPromise;
  const zip = path.join(output, 'website-kem-nhac.zip'); await download.saveAs(zip);
  await page.waitForFunction(() => document.getElementById('music-export-status').textContent.includes('Đã tạo gói'));
  const unpacked = path.join(output, 'recipient'); await mkdir(unpacked);
  execFileSync('tar', ['-xf', zip, '-C', unpacked], { windowsHide: true });
  const sandbox = { window: {} }; vm.createContext(sandbox); vm.runInContext(await readFile(path.join(unpacked, 'music-config.js'), 'utf8'), sandbox);
  const bundle = sandbox.window.BIRTHDAY_MUSIC;
  assert.equal(bundle.tracks.length, 2); assert.notEqual(bundle.id, 'ha-m-default');
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  for (const track of bundle.tracks) assert.equal(digest(await readFile(path.join(unpacked, track.src))), digest(await readFile(track.id === first ? songOne : shortSong)));
  vm.runInContext(await readFile(path.join(unpacked, 'content.js'), 'utf8'), sandbox); const content = sandbox.window.BIRTHDAY;
  assert.equal(content.demo100, false); assert.equal(content.memories.length, 2); assert.equal(content.memories[0].id, localId);
  assert.equal(digest(await readFile(path.join(unpacked, content.memories[0].image))), digest(await readFile(photos[0])));
  const recipientUrl = await serve(unpacked);
  const ranged = await fetch(recipientUrl + bundle.tracks[0].src, { headers: { Range: 'bytes=0-31' } }); assert.equal(ranged.status, 206); assert.equal((await ranged.arrayBuffer()).byteLength, 32);
  const recipientContext = await browser.newContext({ reducedMotion: 'reduce' }); const recipient = await recipientContext.newPage(); await recipient.goto(recipientUrl); await ready(recipient);
  await recipient.locator('#sound-toggle').click(); await played(recipient, first);
  assert.ok((await recipient.locator('#scene-audio').getAttribute('src')).includes('/assets/music/'));
  await scene(recipient, '#memories', 'memories'); await recipient.locator('.memory-card').first().click(); await played(recipient, second);
  checks.push('Exported ZIP contains byte-identical audio and chosen photos, has relative music paths, supports HTTP range requests and plays in a recipient browser with empty storage');

  const offlineContext = await browser.newContext({ offline: true, reducedMotion: 'reduce' }); const offline = await offlineContext.newPage();
  await offline.goto(pathToFileURL(path.join(unpacked, 'index.html')).href); await ready(offline); await offline.locator('#sound-toggle').click(); await played(offline, first);
  assert.ok((await offline.locator('#scene-audio').getAttribute('src')).startsWith('file:'));
  checks.push('Recipient can open the extracted index.html and play the bundled MP3 while offline');
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const mobile = await mobileContext.newPage();
  await mobile.goto(url); await ready(mobile); await mobile.locator('#music-settings').click();
  assert.ok(await mobile.locator('#music-track').isVisible()); assert.ok(await mobile.evaluate(() => document.getElementById('music-editor').getBoundingClientRect().width <= innerWidth));
  await mobile.screenshot({ path: path.join(output, 'editor-mobile.png') });
  assert.deepEqual(errors, []);
  const report = { status: 'PASS', checks, output, recipientZip: zip };
  await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error(error);
  if (page) { await page.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {}); console.error(await page.locator('#music-notice').textContent().catch(() => '')); console.error(errors); }
  process.exitCode = 1;
} finally { await browser?.close(); for (const server of servers) await new Promise(resolve => server.close(resolve)); }
