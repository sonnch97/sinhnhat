((root) => {
  'use strict';
  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  async function checksum(blob) {
    let crc = 0xffffffff; const reader = blob.stream().getReader();
    try { for (;;) { const { value, done } = await reader.read(); if (done) break; for (const byte of value) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8); } } finally { reader.releaseLock(); }
    return (crc ^ 0xffffffff) >>> 0;
  }
  async function create(entries, progress = () => {}) {
    const parts = [], directory = [], names = new Set(); let offset = 0, processed = 0;
    const total = entries.reduce((sum, entry) => sum + entry.blob.size, 0);
    if (total > 800 * 1024 * 1024) throw Error('Gói vượt 800 MB. Hãy chọn nhạc hoặc ảnh nhỏ hơn.');
    if (entries.length > 60000) throw Error('Gói có quá nhiều tệp.');
    const date = new Date(), dosDate = (Math.max(1980, date.getUTCFullYear()) - 1980) << 9 | (date.getUTCMonth() + 1) << 5 | date.getUTCDate();
    for (let index = 0; index < entries.length; index++) {
      const entry = entries[index];
      if (!entry.name || entry.name.startsWith('/') || entry.name.includes('\\') || entry.name.split('/').some(p => p === '..' || !p) || names.has(entry.name)) throw Error('Tên tệp trong gói không hợp lệ hoặc bị trùng.');
      names.add(entry.name); const name = new TextEncoder().encode(entry.name), crc = await checksum(entry.blob);
      if (name.length > 65535) throw Error('Tên tệp quá dài.');
      const header = new Uint8Array(30), v = new DataView(header.buffer);
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x800, true); v.setUint16(12, dosDate, true); v.setUint32(14, crc, true); v.setUint32(18, entry.blob.size, true); v.setUint32(22, entry.blob.size, true); v.setUint16(26, name.length, true);
      parts.push(header, name, entry.blob);
      const central = new Uint8Array(46), c = new DataView(central.buffer);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, dosDate, true); c.setUint32(16, crc, true); c.setUint32(20, entry.blob.size, true); c.setUint32(24, entry.blob.size, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
      directory.push(central, name); offset += header.length + name.length + entry.blob.size; processed += entry.blob.size;
      progress({ index: index + 1, count: entries.length, value: total ? processed / total * 100 : 100 });
    }
    const directorySize = directory.reduce((sum, bytes) => sum + bytes.length, 0), end = new Uint8Array(22), e = new DataView(end.buffer);
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, entries.length, true); e.setUint16(10, entries.length, true); e.setUint32(12, directorySize, true); e.setUint32(16, offset, true);
    return new Blob([...parts, ...directory, end], { type: 'application/zip' });
  }
  root.BirthdayZip = { create, checksum };
})(globalThis);
