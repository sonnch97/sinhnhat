import assert from 'node:assert/strict';
import '../dist/zip-core.js';
import '../dist/studio-core.js';
import '../dist/music-core.js';
const m = BirthdayStudioModel;
assert.equal(m.path('assets/memories/a.jpg'), true);
for (const path of ['../a', 'assets/../x', 'https://example.com/a', 'assets/x?y', 'assets//x']) assert.equal(m.path(path), false);
assert.equal(m.appearance({ theme: '__proto__', slideSeconds: 999, sceneSeconds: { hero: -2 } }).theme, 'rose');
for (const theme of ['lavender', 'ocean', 'peach', 'garden', 'vintage', 'midnight', 'party']) {
  const appearance = m.content({ appearance: { theme, font: 'modern', cover: 'assets/cover.webp' } }).appearance;
  assert.equal(appearance.theme, 'rose');
  assert.equal(appearance.font, 'modern');
  assert.equal(appearance.cover, 'assets/cover.webp');
}
assert.equal(m.appearance({ slideSeconds: 999 }).slideSeconds, 60);
assert.throws(() => m.content({ memories: [{ id: 'a', image: 'https://example.com/x.jpg' }] }), /không hợp lệ/);
const meta = JSON.stringify({ version: 2 }), photo = new Blob(['photo']);
const zip = await BirthdayZip.create([{ name: 'project.json', blob: new Blob([meta]) }, { name: 'assets/memories/a.jpg', blob: photo }]);
const entries = await m.readZip(zip); assert.equal(await entries.get('project.json').text(), meta); assert.equal(await entries.get('assets/memories/a.jpg').text(), 'photo');
const bytes = new Uint8Array(await zip.arrayBuffer()); bytes[42] ^= 1;
await assert.rejects(() => m.readZip(new Blob([bytes])), /khớp/);
await assert.rejects(() => m.readZip(new Blob(['invalid'])), /hợp lệ/);
const config = BirthdayMusicModel.normalize({ crossfade: 8, global: { start: 2, end: 6 }, scenes: { photo: { track: 'inherit', start: 3, end: 5 } } });
assert.equal(config.crossfade, 5); assert.equal(BirthdayMusicModel.resolve(config, 'memory:a').start, 3); assert.equal(BirthdayMusicModel.resolve(config, 'letter').end, 6);
assert.deepEqual(BirthdayMusicModel.segment({ start: -4, end: -1 }), { start: 0, end: null });
console.log('PASS: project archive/CRC validation, safe asset paths, appearance bounds and inherited music segments.');
