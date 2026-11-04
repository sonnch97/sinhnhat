import { mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const output = new URL('./dist/assets/demo100/', import.meta.url);
await mkdir(output, { recursive: true });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function request(url, binary = false) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(35000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
      if (binary && !response.headers.get('content-type')?.startsWith('image/')) throw new Error('Expected an image');
      return binary ? Buffer.from(await response.arrayBuffer()) : response.json();
    } catch (error) { lastError = error; if (attempt < 2) await sleep(700 * (attempt + 1)); }
  }
  throw lastError;
}
const lists = await Promise.all([1, 2].map(page => request(`https://picsum.photos/v2/list?page=${page}&limit=100`)));
const photos = [...new Map(lists.flat().map(photo => [photo.id, photo])).values()]
  .filter(photo => photo.width / photo.height >= 1.2 && photo.width / photo.height <= 2.1).slice(0, 100);
if (photos.length !== 100) throw new Error('Expected 100 unique landscape photos');
const titles = ['Một ngày thật dịu dàng.', 'Có những điều bé xíu.', 'Giữ lại một chút bình yên.', 'Hôm nay trời cũng thật đẹp.', 'Một khoảnh khắc muốn cất lại.', 'Đi đâu cũng mang theo niềm vui.', 'Những ngày mình thấy lòng nhẹ tênh.', 'Một chút màu của hạnh phúc.', 'Thêm một điều đáng nhớ.', 'Một góc nhỏ để mỉm cười.', 'Những điều giản dị mà rất quý.', 'Một ngày, một câu chuyện.', 'Mong ngày mai cũng đẹp như thế.', 'Chút bình yên gửi Hà M.', 'Có những ngày chỉ muốn nhớ mãi.', 'Cất vào đây một điều đẹp đẽ.', 'Một màu trời thật thương.', 'Gửi cậu chút nắng nhẹ.', 'Những hành trình rất nhỏ.', 'Chờ mình viết thêm kỷ niệm.'];
const tags = ['chút dịu dàng', 'ngày xinh xắn', 'góc bình yên'];
const categories = ['smiles', 'days', 'cats'];
const memories = new Array(100);
let next = 0, done = 0;
async function saveImage(url, filename) {
  const path = new URL(filename, output);
  try { const cached = await stat(path); if (cached.size > 1000) return cached.size; } catch {}
  const bytes = await request(url, true);
  if (bytes.length < 1000) throw new Error(`Image is unexpectedly small: ${filename}`);
  await writeFile(path, bytes);
  return bytes.length;
}
async function worker() {
  while (next < photos.length) {
    const index = next++;
    const source = photos[index];
    const number = String(index + 1).padStart(3, '0');
    const thumb = `photo-${number}-thumb.webp`;
    const full = `photo-${number}-full.jpg`;
    const [thumbBytes, fullBytes] = await Promise.all([
      saveImage(`https://picsum.photos/id/${source.id}/640/480.webp`, thumb),
      saveImage(`https://picsum.photos/id/${source.id}/1600/1200.jpg`, full)
    ]);
    memories[index] = {
      id: `demo-${number}`, category: categories[index % 3],
      thumbnail: `assets/demo100/${thumb}`, image: `assets/demo100/${full}`,
      thumbWidth: 640, thumbHeight: 480, fullWidth: 1600, fullHeight: 1200,
      number: index + 1, title: `${titles[index % titles.length]} #${number}`, tag: tags[index % 3],
      note: `Ảnh mẫu số ${number} trong album thử 100 ảnh. Đây là hình minh họa để cậu xem bố cục và trải nghiệm chuyển ảnh, chưa phải ảnh của Hà M. Sau này, chỗ này sẽ là một kỷ niệm thật và một câu chuyện dành riêng cho cậu.`,
      credit: { author: source.author, url: source.url, provider: 'Lorem Picsum / Unsplash', id: source.id },
      thumbBytes, fullBytes
    };
    done++;
    if (done % 10 === 0) console.log(`Prepared ${done}/100 photos (thumbnail + full size).`);
  }
}
await Promise.all(Array.from({ length: 5 }, worker));
const hashes = await Promise.all(memories.map(async item => createHash('sha256').update(await readFile(new URL(item.thumbnail.split('/').at(-1), output))).digest('hex')));
if (new Set(hashes).size !== 100) throw new Error('The demo must contain 100 distinct photos');
// Spread neighboring source photos across the album, preserving each image's credit.
const ordered = Array.from({length:100}, (_, index) => {
  const item = memories[(index * 37 + 12) % 100];
  const number = String(index + 1).padStart(3, '0');
  return {...item, id:`demo-${number}`, number:index+1, title:item.title.replace(/#\d{3}$/,`#${number}`), note:item.note.replace(/số \d{3}/,`số ${number}`)};
});
await writeFile(new URL('./dist/demo-photos.js', import.meta.url), '// 100 ảnh mẫu khác nhau, không phải ảnh cá nhân của Hà M.\nwindow.BIRTHDAY_DEMO100 = ' + JSON.stringify(ordered, null, 2) + ';\n');
const totals = { count: ordered.length, uniqueThumbnails: new Set(hashes).size, thumbnailBytes: ordered.reduce((sum,x)=>sum+x.thumbBytes,0), fullBytes: ordered.reduce((sum,x)=>sum+x.fullBytes,0), initial18ThumbnailBytes: ordered.slice(0,18).reduce((sum,x)=>sum+x.thumbBytes,0) };
await writeFile(new URL('credits.json', output), JSON.stringify({ source: 'https://picsum.photos', photos: ordered.map(item => ({number:item.number,image:item.image,thumbnail:item.thumbnail,...item.credit})), totals }, null, 2));
console.log(JSON.stringify(totals));
