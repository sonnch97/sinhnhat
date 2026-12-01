((root) => {
  'use strict';
  const sans = "'Be Vietnam Pro','Segoe UI',sans-serif";
  const serif = "Georgia,'Times New Roman',serif";
  const FONTS = {
    round: { label: 'Baloo 2 · Dễ thương', heading: "'Baloo 2','Segoe UI',sans-serif", body: sans },
    classic: { label: 'Georgia · Cổ điển', heading: serif, body: serif },
    modern: { label: 'Be Vietnam Pro · Hiện đại', heading: sans, body: sans },
    nunito: { label: 'Nunito · Mềm mại', heading: "'Nunito','Segoe UI',sans-serif", body: "'Nunito','Segoe UI',sans-serif" },
    quicksand: { label: 'Quicksand · Tròn gọn', heading: "'Quicksand','Segoe UI',sans-serif", body: "'Quicksand','Segoe UI',sans-serif" },
    playfair: { label: 'Playfair Display · Thanh lịch', heading: "'Playfair Display',"+serif, body: sans },
    dancing: { label: 'Dancing Script · Viết tay', heading: "'Dancing Script',"+serif, body: sans }
  };
  const THEMES = {
    rose: { label: 'Mèo mặc định', accent: '#b8366e', soft: '#fff0f5', background: '#fffafb', ink: '#684751', muted: '#80616e', surface: '#fffefd', font: 'dancing', transition: 'soft' }
  };
  const text = (value, fallback = '', max = 10000) => typeof value === 'string' ? value.slice(0, max) : fallback;
  const path = value => typeof value === 'string' && /^assets\/[a-zA-Z0-9_./-]+$/.test(value) && !value.split('/').some(p => !p || p === '..' || p === '.');
  function appearance(raw = {}) {
    const preset = THEMES.rose;
    const defaults = { hero: 8, memories: 8, bouquet: 12, wish: 8, letter: 8, hug: 8, journey: 14, summit: 12 };
    return { theme: 'rose', font: Object.hasOwn(FONTS, raw.font) ? raw.font : preset.font, transition: ['soft', 'slide', 'none'].includes(raw.transition) ? raw.transition : preset.transition, cover: path(raw.cover) ? raw.cover : '', slideSeconds: Math.max(2, Math.min(60, Number(raw.slideSeconds) || 6)), sceneSeconds: Object.fromEntries(Object.entries(defaults).map(([id, duration]) => [id, Math.max(2, Math.min(120, Number(raw.sceneSeconds?.[id]) || duration))])) };
  }
  function content(raw = {}) {
    const lines = (value, fallback) => Array.isArray(value) && value.length ? value.slice(0, 100).map(v => text(v, '', 10000)) : fallback;
    const memories = Array.isArray(raw.memories) ? raw.memories.slice(0, 100).map((m, i) => {
      if (!m || !/^[a-zA-Z0-9_-]{1,100}$/.test(m.id) || !path(m.image) || (m.thumbnail && !path(m.thumbnail))) throw Error('Ảnh trong project có đường dẫn hoặc mã không hợp lệ.');
      return { id: m.id, title: text(m.title, 'Kỷ niệm ' + (i + 1), 250), note: text(m.note), tag: text(m.tag, 'một khoảnh khắc', 250), category: ['smiles', 'days', 'cats'].includes(m.category) ? m.category : 'days', image: m.image, thumbnail: m.thumbnail || m.image, ...(m.credit && /^https:\/\//.test(m.credit.url) ? { credit: { author: text(m.credit.author, '', 250), url: text(m.credit.url, '', 2000) } } : {}) };
    }) : [];
    if (new Set(memories.map(m => m.id)).size !== memories.length) throw Error('Project có mã ảnh bị trùng.');
    return { recipient: text(raw.recipient, 'Hà M', 100), greeting: text(raw.greeting, 'sinh nhật thật vui nhé!', 250), intro: text(raw.intro, 'Mình gom những điều bé xíu, dễ thương nhất vào đây. Tất cả, chỉ để dành riêng cho cậu.', 3000), birthday: /^\d{4}-\d{2}-\d{2}$/.test(raw.birthday) ? raw.birthday : '', letterTitle: text(raw.letterTitle, 'Chúc mừng sinh nhật, cô gái nhỏ.', 250), letter: lines(raw.letter, ['Chúc cậu một ngày thật vui.']), signature: text(raw.signature, 'Thương mến ♡', 500), compliments: lines(raw.compliments, ['Một cái ôm dành cho cậu ♡']), wishes: lines(raw.wishes, ['Mong những điều tốt đẹp sẽ đến với cậu.']), demo100: raw.demo100 === true, memories, appearance: appearance(raw.appearance) };
  }
  async function readZip(blob) {
    if (!blob.size || blob.size > 800 * 1024 * 1024) throw Error('Project trống hoặc vượt 800 MB.');
    const bytes = new Uint8Array(await blob.arrayBuffer()), view = new DataView(bytes.buffer), decoder = new TextDecoder('utf-8', { fatal: true });
    let end = bytes.length - 22; for (; end >= Math.max(0, bytes.length - 65557); end--) if (view.getUint32(end, true) === 0x06054b50) break;
    if (end < 0 || end + 22 > bytes.length || view.getUint16(end + 4, true) || view.getUint16(end + 6, true) || end + 22 + view.getUint16(end + 20, true) !== bytes.length) throw Error('Tệp không phải project .ham hợp lệ.');
    const count = view.getUint16(end + 10, true), size = view.getUint32(end + 12, true), offset = view.getUint32(end + 16, true);
    if (count > 500 || count !== view.getUint16(end + 8, true) || offset + size !== end) throw Error('Cấu trúc project không hợp lệ.');
    const entries = new Map(); let cursor = offset;
    for (let i = 0; i < count; i++) {
      if (cursor + 46 > end || view.getUint32(cursor, true) !== 0x02014b50) throw Error('Thiếu danh mục project.');
      const length = view.getUint16(cursor + 28, true), extra = view.getUint16(cursor + 30, true), comment = view.getUint16(cursor + 32, true), method = view.getUint16(cursor + 10, true), flags = view.getUint16(cursor + 8, true);
      const packed = view.getUint32(cursor + 20, true), unpacked = view.getUint32(cursor + 24, true), local = view.getUint32(cursor + 42, true), crc = view.getUint32(cursor + 16, true);
      if (cursor + 46 + length + extra + comment > end || method !== 0 || (flags & ~0x800) || packed !== unpacked || packed > 50 * 1024 * 1024 || local + 30 > offset) throw Error('Project dùng kiểu nén không hỗ trợ hoặc tệp quá lớn.');
      const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + length));
      if (!(name === 'project.json' || path(name)) || entries.has(name) || view.getUint32(local, true) !== 0x04034b50) throw Error('Tên tệp trong project không hợp lệ.');
      const localLength = view.getUint16(local + 26, true), start = local + 30 + localLength + view.getUint16(local + 28, true);
      if (start + packed > offset || decoder.decode(bytes.subarray(local + 30, local + 30 + localLength)) !== name) throw Error('Tài nguyên project bị hỏng.');
      const part = blob.slice(start, start + packed);
      if (await root.BirthdayZip.checksum(part) !== crc) throw Error('Tệp project bị hỏng; mã kiểm tra không khớp.');
      entries.set(name, part); cursor += 46 + length + extra + comment;
    }
    if (cursor !== end || !entries.has('project.json')) throw Error('Thiếu nội dung project.');
    return entries;
  }
  root.BirthdayStudioModel = { THEMES, FONTS, appearance, content, path, readZip };
})(globalThis);
