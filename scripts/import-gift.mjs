import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import '../dist/zip-core.js';
import '../dist/studio-core.js';
import '../dist/music-core.js';

const input = process.argv[2];
assert.ok(input, 'Usage: npm run import:gift -- "path/to/export.zip-or-project.ham"');
const source = path.resolve(input), root = path.resolve('dist');
const load = (text, key) => {
  const window = {};
  runInNewContext(text, { window }, { timeout: 1000, codeGeneration: { strings: false, wasm: false } });
  return window[key];
};
let rawContent, rawMusic, asset;
if (/\.ham$/i.test(source)) {
  const entries = await BirthdayStudioModel.readZip(new Blob([await readFile(source)]));
  const project = JSON.parse(await entries.get('project.json').text());
  assert.equal(project.format, 'birthday-ham');
  rawContent = project.content; rawMusic = project.music;
  asset = async name => {
    assert.ok(entries.has(name), 'Missing archive asset: ' + name);
    return Buffer.from(await entries.get(name).arrayBuffer());
  };
} else {
  assert.match(source, /\.zip$/i);
  const names = new Set(execFileSync('tar', ['-tf', source], { encoding: 'utf8', windowsHide: true }).trim().split(/\r?\n/));
  const entry = name => {
    assert.ok(names.has(name), 'Missing archive entry: ' + name);
    return execFileSync('tar', ['-xOf', source, name], { windowsHide: true, maxBuffer: 60 * 1024 * 1024 });
  };
  rawContent = load(entry('content.js').toString('utf8'), 'BIRTHDAY');
  rawMusic = load(entry('music-config.js').toString('utf8'), 'BIRTHDAY_MUSIC');
  asset = async name => entry(name);
}
assert.ok(rawContent && rawMusic, 'Missing content or soundtrack configuration');
const content = BirthdayStudioModel.content({ ...rawContent, demo100: false });
const music = BirthdayMusicModel.normalize(rawMusic);
let previous;
try { previous = load(await readFile(path.join(root, 'content.js'), 'utf8'), 'BIRTHDAY'); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
const files = new Map();
for (const photo of content.memories) {
  files.set(photo.image, await asset(photo.image));
  const old = previous?.memories?.find(item => item.id === photo.id);
  // Browser ZIPs use the full photo as thumbnail. Keep an existing small thumbnail if the photo is unchanged.
  if (photo.thumbnail === photo.image && old?.image === photo.image && old.thumbnail !== old.image && BirthdayStudioModel.path(old.thumbnail)) {
    try {
      const before = await readFile(path.join(root, old.image));
      if (before.equals(files.get(photo.image))) {
        files.set(old.thumbnail, await readFile(path.join(root, old.thumbnail)));
        photo.thumbnail = old.thumbnail;
      }
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  if (photo.thumbnail && !files.has(photo.thumbnail)) files.set(photo.thumbnail, await asset(photo.thumbnail));
}
if (content.appearance.cover) files.set(content.appearance.cover, await asset(content.appearance.cover));
for (const track of music.tracks) {
  assert.ok(track.src && BirthdayMusicModel.validPath(track.src), 'Track is not bundled: ' + track.title);
  const bytes = await asset(track.src);
  track.size = bytes.length;
  files.set(track.src, bytes);
}
// Validate every referenced resource before writing anything to the source tree.
for (const name of files.keys()) assert.ok(BirthdayStudioModel.path(name), 'Unsafe asset path: ' + name);
for (const [name, bytes] of files) {
  const destination = path.join(root, name);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}
const js = (key, value) => 'window.' + key + ' = ' + JSON.stringify(value, null, 2).replace(/</g, '\\u003c') + ';\n';
await writeFile(path.join(root, 'content.js'), js('BIRTHDAY', content));
await writeFile(path.join(root, 'music-config.js'), js('BIRTHDAY_MUSIC', music));
await import('./manifest.mjs');
console.log(`Imported ${content.memories.length} photos and ${music.tracks.length} tracks into dist/. These files can now travel with Git.`);
