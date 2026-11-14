((root) => {
  'use strict';
  const THEMES = {
    rose: { label: 'Hồng dịu dàng', style: 'Lãng mạn', description: 'Thiệp hồng, đường cong mềm và những trái tim bé xíu.', accent: '#b8366e', soft: '#fff0f5', background: '#fffafb', ink: '#684751', muted: '#80616e', surface: '#fffefd', font: 'round', transition: 'soft' },
    lavender: { label: 'Tím mộng mơ', style: 'Bầu trời cổ tích', description: 'Nền tím sương, ánh sao và khung ảnh bo thành mái vòm.', accent: '#7350a5', soft: '#eee8f9', background: '#faf8ff', ink: '#504263', muted: '#746485', surface: '#ffffff', font: 'round', transition: 'soft' },
    ocean: { label: 'Xanh bình yên', style: 'Tối giản hiện đại', description: 'Khoảng trắng thoáng, nét mảnh và album thẳng hàng gọn gàng.', accent: '#216e80', soft: '#e6f2f3', background: '#f8fcfc', ink: '#294e59', muted: '#58737c', surface: '#ffffff', font: 'modern', transition: 'none' },
    peach: { label: 'Đào ấm áp', style: 'Sổ lưu bút', description: 'Giấy kẻ ô, băng dính, ảnh Polaroid và nét chữ viết tay.', accent: '#a65430', soft: '#fce9dc', background: '#fff8ef', ink: '#705045', muted: '#8a6b58', surface: '#fffdf7', font: 'round', transition: 'slide' },
    garden: { label: 'Vườn ban mai', style: 'Thiên nhiên', description: 'Xanh lá dịu, khung cửa vòm và những trang thư màu kem.', accent: '#45694b', soft: '#e6eddf', background: '#fafbf3', ink: '#3e5140', muted: '#687763', surface: '#fffff8', font: 'classic', transition: 'soft' },
    vintage: { label: 'Thư từ ngày xưa', style: 'Thiệp cổ điển', description: 'Giấy ngà, mực nâu, viền kép và cảm giác ảnh phim cũ.', accent: '#875d30', soft: '#eee2cc', background: '#f8f1e2', ink: '#594832', muted: '#7a684e', surface: '#fff9e9', font: 'classic', transition: 'soft' },
    midnight: { label: 'Đêm điện ảnh', style: 'Tối & sang trọng', description: 'Nền xanh đêm, điểm vàng champagne và album như một cuộn phim.', accent: '#e6c88b', soft: '#1c293b', background: '#101926', ink: '#f3ecdf', muted: '#b8c3d2', surface: '#192536', font: 'classic', transition: 'soft' },
    party: { label: 'Tiệc sắc màu', style: 'Pop vui nhộn', description: 'Hồng, vàng và tím; khối màu nổi, góc tròn và viền đậm.', accent: '#7538ba', soft: '#fff0a8', background: '#fffdf5', ink: '#37214e', muted: '#735d7b', surface: '#ffffff', font: 'round', transition: 'slide' },
    zoro: { label: 'One Piece · Zoro', style: 'Hải trình chibi', description: 'Biển Grand Line, tàu Sunny và những khoảnh khắc Zoro chibi màu nước. Một chuyến đi nhỏ đầy thương mến.', accent: '#346047', soft: '#e3edda', background: '#faf6e9', ink: '#2f493e', muted: '#536653', surface: '#fffdf3', font: 'round', transition: 'soft' }
  };
  const text = (value, fallback = '', max = 10000) => typeof value === 'string' ? value.slice(0, max) : fallback;
  const path = value => typeof value === 'string' && /^assets\/[a-zA-Z0-9_./-]+$/.test(value) && !value.split('/').some(p => !p || p === '..' || p === '.');
  function appearance(raw = {}) {
    const key = Object.hasOwn(THEMES, raw.theme) ? raw.theme : 'rose', preset = THEMES[key];
    return { theme: key, font: ['round', 'classic', 'modern'].includes(raw.font) ? raw.font : preset.font, transition: ['soft', 'slide', 'none'].includes(raw.transition) ? raw.transition : preset.transition, cover: path(raw.cover) ? raw.cover : '', slideSeconds: Math.max(2, Math.min(60, Number(raw.slideSeconds) || 6)), sceneSeconds: Object.fromEntries(['hero', 'memories', 'bouquet', 'wish', 'letter', 'hug'].map(id => [id, Math.max(2, Math.min(120, Number(raw.sceneSeconds?.[id]) || (id === 'bouquet' ? 12 : 8)))])) };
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
  root.BirthdayStudioModel = { THEMES, appearance, content, path, readZip };
})(globalThis);
