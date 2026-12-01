import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const slots = [
  ['global', '00-nhac-chung', 'Nhạc chung'],
  ['hero', 'canh/01-loi-chao', 'Cảnh 1 — Lời chào'],
  ['memories', 'canh/02-hop-ky-niem', 'Cảnh 2 — Hộp kỷ niệm'],
  ['bouquet', 'canh/03-bo-hoa', 'Cảnh 3 — Bó hoa'],
  ['wish', 'canh/04-dieu-uoc', 'Cảnh 4 — Điều ước'],
  ['letter', 'canh/05-la-thu', 'Cảnh 5 — Lá thư'],
  ['hug', 'canh/06-cai-om', 'Cảnh 6 — Cái ôm'],
  ['journey', 'canh/07-con-duong', 'Cảnh 7 — Con đường kỷ niệm'],
  ['summit', 'canh/08-dinh-nui', 'Cảnh 8 — Đỉnh núi'],
  ['gift', 'bat-ngo/hop-qua', 'Khi mở hộp quà'],
  ['zoro', 'bat-ngo/meo-m', 'Bất ngờ của Mèo M']
];

// Separate small files let the owner replace each scene's music without changing code.
export async function installDemoMusic(root, memories, sample) {
  const scenes = {}, tracks = [], lines = [];
  // Remove only the individual-photo demo files from the previous generated version.
  const previous = {};
  try { runInNewContext(await readFile(path.join(root, 'music-config.js'), 'utf8'), { window: previous }); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  for (const track of previous.BIRTHDAY_MUSIC?.tracks || []) {
    if (/^track-demo-(memory-|photo$)/.test(track.id) && /^assets\/music\/demo\/anh\/[a-zA-Z0-9_-]+\.mp3$/.test(track.src))
      await rm(path.join(root, track.src), { force: true });
  }
  const definitions = slots;
  for (const [key, filename, title] of definitions) {
    const src = 'assets/music/demo/' + filename + '.mp3';
    const id = 'track-demo-' + key.replace(':', '-');
    await mkdir(path.dirname(path.join(root, src)), { recursive: true });
    await writeFile(path.join(root, src), sample);
    tracks.push({ id, title: 'Demo · ' + title, fileName: path.basename(src), type: 'audio/mpeg', size: sample.length, src });
    if (key !== 'global') scenes[key] = { track: id, volume: 100, loop: true };
    lines.push(`${src.replace('assets/music/demo/', '')}\n  ${title} (${key})`);
  }
  const config = { version: 2, id: 'ha-m-default', crossfade: 1.2,
    global: { track: 'track-demo-global', volume: 35, loop: true }, scenes, tracks };
  await writeFile(path.join(root, 'music-config.js'), '// Nhạc demo có tệp riêng cho từng vị trí. Xem assets/music/demo/DANH-SACH-NHAC.txt.\nwindow.BIRTHDAY_MUSIC = ' + JSON.stringify(config, null, 2).replace(/</g, '\\u003c') + ';\n');
  await writeFile(path.join(root, 'assets/music/demo/DANH-SACH-NHAC.txt'),
    'THAY NHẠC CHO MÓN QUÀ\n\n' +
    'Mỗi vị trí bên dưới có một tệp MP3 riêng. Tất cả đang dùng cùng giai điệu hộp nhạc Happy Birthday để nghe thử.\n' +
    'Chép nhạc MP3 mới đè lên đúng tệp, giữ nguyên tên và thư mục. Hãy dùng tệp MP3 thật, không chỉ đổi đuôi từ định dạng khác.\n' +
    'Tải lại trang rồi bấm Bật chút nhạc. Nếu trình duyệt giữ bản cũ, nhấn Ctrl+F5.\n' +
    'Các cảnh đều phát lặp. Cảnh 2 dùng canh/02-hop-ky-niem.mp3 xuyên suốt khi mở, chuyển và đóng ảnh; không đổi nhạc theo từng ảnh.\nÂm lượng, phát lặp và chọn nhạc có thể đổi trong Chọn nhạc.\n' +
    'Nếu bạn đã gán bài khác trong trình chỉnh sửa thì lựa chọn đó được ưu tiên. Chọn lại bài Demo tương ứng để nghe tệp đã thay.\n' +
    'Muốn gửi cho người khác: xuất ZIP lại sau khi thay nhạc, hoặc gửi nguyên thư mục website đã thay.\n' +
    'Nhạc mặc định là bản tổng hợp giai điệu Happy Birthday thuộc phạm vi công cộng.\n\n' + lines.join('\n\n') + '\n', 'utf8');
  return config;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const window = {};
  for (const file of ['content.js', 'demo-photos.js']) runInNewContext(await readFile('dist/' + file, 'utf8'), { window });
  const photos = window.BIRTHDAY.demo100 ? window.BIRTHDAY_DEMO100 : window.BIRTHDAY.memories;
  const sample = await readFile('dist/assets/music/demo/00-nhac-chung.mp3');
  const config = await installDemoMusic('dist', photos, sample);
  console.log(`Prepared ${config.tracks.length} demo music files.`);
}
