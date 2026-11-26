import { cp, mkdir, readFile, writeFile, access, rm } from 'node:fs/promises';
import '../scripts/manifest.mjs';
import './icon.mjs';
await mkdir(new URL('./web/', import.meta.url), { recursive: true });
// Clear retired scene assets from existing desktop build directories.
for (const file of ['opening-scene.js', 'opening-scene.css', 'assets/phim-mo-dau.mp4', 'bouquet-scene.js']) {
  await rm(new URL('./web/' + file, import.meta.url), { force: true });
}
await cp(new URL('../dist/', import.meta.url), new URL('./web/', import.meta.url), { recursive: true });
const html = new URL('./web/index.html', import.meta.url);
await writeFile(html, (await readFile(html, 'utf8')).replace(/  <link[^>]*https:\/\/fonts\.[^>]*>\r?\n/g, ''));
// Reuse the identical Electron runtime already downloaded for app 2, when available.
try { await access(new URL('../node_modules/electron/dist/electron.exe', import.meta.url)); }
catch {
  const source = new URL('../../2-Ghep-Anh-Manh-Nho/node_modules/electron/', import.meta.url), target = new URL('../node_modules/electron/', import.meta.url);
  const cached = JSON.parse(await readFile(new URL('package.json', source), 'utf8')), wanted = JSON.parse(await readFile(new URL('package.json', target), 'utf8'));
  if (cached.version !== wanted.version) throw Error('Electron runtime không đúng phiên bản. Chạy npm rebuild electron để tải runtime.');
  await cp(new URL('dist/', source), new URL('dist/', target), { recursive: true }); await writeFile(new URL('path.txt', target), 'electron.exe');
}
console.log('Prepared offline birthday desktop.');
