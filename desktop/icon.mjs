import { deflateSync } from 'node:zlib';
import { mkdir, writeFile } from 'node:fs/promises';
const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function chunk(name, data) { const body = Buffer.concat([Buffer.from(name), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length); body.copy(out, 4); let crc = 0xffffffff; for (const byte of body) crc = table[(crc ^ byte) & 255] ^ crc >>> 8; out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, out.length - 4); return out; }
function png(size) {
  const pixels = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const px = (x + .5) * 256 / size, py = (y + .5) * 256 / size, at = y * (size * 4 + 1) + 1 + x * 4, dx = Math.max(35 - px, 0, px - 221), dy = Math.max(35 - py, 0, py - 221);
    if (dx * dx + dy * dy > 31 * 31 || px < 4 || px > 252 || py < 4 || py > 252) continue;
    let color = [255, 240, 246];
    if (px > 54 && px < 202 && py > 106 && py < 207) color = [206, 76, 129];
    if (px > 46 && px < 210 && py > 100 && py < 125) color = [231, 140, 173];
    if (px > 115 && px < 141 && py > 100 && py < 207) color = [255, 220, 234];
    const left = ((px - 100) / 28) ** 2 + ((py - 80) / 21) ** 2, right = ((px - 156) / 28) ** 2 + ((py - 80) / 21) ** 2;
    if ((left < 1 && left > .3) || (right < 1 && right > .3)) color = [206, 76, 129];
    pixels[at] = color[0]; pixels[at + 1] = color[1]; pixels[at + 2] = color[2]; pixels[at + 3] = 255;
  }
  const header = Buffer.alloc(13); header.writeUInt32BE(size); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', header), chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}
const sizes = [16,32,48,64,128,256], images = sizes.map(png), header = Buffer.alloc(6 + images.length * 16); header.writeUInt16LE(1,2); header.writeUInt16LE(images.length,4); let offset = header.length;
images.forEach((data,i) => { const at = 6 + i * 16; header[at] = header[at+1] = sizes[i] === 256 ? 0 : sizes[i]; header.writeUInt16LE(1,at+4); header.writeUInt16LE(32,at+6); header.writeUInt32LE(data.length,at+8); header.writeUInt32LE(offset,at+12); offset += data.length; });
await mkdir(new URL('./resources/', import.meta.url), { recursive: true }); await writeFile(new URL('./resources/icon.png', import.meta.url), images.at(-1)); await writeFile(new URL('./resources/icon.ico', import.meta.url), Buffer.concat([header,...images]));
