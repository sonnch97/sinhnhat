import './manifest.mjs';
import '../dist/zip-core.js';
import '../dist/studio-core.js';
import '../dist/music-core.js';
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

export async function buildGift({ output = 'Ban-Xuat', name = 'Mon-Qua-Sinh-Nhat', siteFolder } = {}) {
  const root = path.resolve('dist');
  const manifest = JSON.parse(await readFile(path.join(root, 'site-files.json'), 'utf8'));
  const window = {};
  for (const file of ['content.js', 'music-config.js'])
    runInNewContext(await readFile(path.join(root, file), 'utf8'), { window }, { timeout: 1000 });
  const content = BirthdayStudioModel.content(window.BIRTHDAY);
  const music = BirthdayMusicModel.normalize(window.BIRTHDAY_MUSIC);
  const entries = [];
  for (const asset of manifest.files) {
    const bytes = await readFile(path.join(root, asset));
    entries.push({ name: asset, blob: new Blob([bytes]) });
    if (siteFolder) {
      const destination = path.join(siteFolder, asset);
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, bytes);
    }
  }
  const guide = 'GỬI HÀ M — MÓN QUÀ KÈM ẢNH VÀ NHẠC\n\nGiải nén toàn bộ ZIP, mở index.html rồi bấm bật nhạc.\nCảnh 2 phát một bài xuyên suốt khi xem và chuyển ảnh.\nNhạc nằm trong assets/music/; giữ nguyên tên tệp khi thay nhạc.\n\nChỉnh tiếp bằng cách mở website qua HTTP rồi thêm ?edit vào địa chỉ.\nẢnh, nhạc và nội dung trong gói không phụ thuộc dữ liệu trình duyệt của người gửi.\n';
  entries.push({ name: 'HUONG-DAN.txt', blob: new Blob([guide]) });
  const zip = await BirthdayZip.create(entries);
  const savedContent = { ...content, memories: content.memories.map(photo => ({ ...photo, thumbnail: photo.image })) };
  const assets = new Set(savedContent.memories.map(photo => photo.image));
  if (savedContent.appearance.cover) assets.add(savedContent.appearance.cover);
  for (const track of music.tracks) assets.add(track.src);
  const project = [];
  for (const asset of assets) {
    assert.ok(manifest.files.includes(asset), 'Missing bundled asset: ' + asset);
    project.push({ name: asset, blob: new Blob([await readFile(path.join(root, asset))]) });
  }
  project.push({ name: 'project.json', blob: new Blob([JSON.stringify({ format: 'birthday-ham', version: 2, content: savedContent, music })]) });
  const ham = await BirthdayZip.create(project);
  await mkdir(output, { recursive: true });
  await writeFile(path.join(output, name + '.zip'), new Uint8Array(await zip.arrayBuffer()));
  await writeFile(path.join(output, name + '.ham'), new Uint8Array(await ham.arrayBuffer()));
  console.log(JSON.stringify({ photos: content.memories.length, tracks: music.tracks.length, zip: path.resolve(output, name + '.zip'), project: path.resolve(output, name + '.ham') }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildGift();
