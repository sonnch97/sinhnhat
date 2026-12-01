((root) => {
  'use strict';
  // Keep the historical zoro key so previously assigned music follows the cat surprise.
  const SCENES = [['hero', 'Lời chào đầu trang'], ['memories', 'Hộp kỷ niệm'], ['bouquet', 'Bó hoa'], ['wish', 'Bánh sinh nhật & điều ước'], ['letter', 'Lá thư'], ['hug', 'Cái ôm cuối trang'], ['journey', 'Hành trình 4 năm'], ['summit', 'Đỉnh núi'], ['gift', 'Hộp quà mở đầu'], ['zoro', 'Bất ngờ của Mèo M'], ['photo', 'Xem ảnh lớn — nhạc chung cho ảnh']];
  const number = (n, fallback) => Number.isFinite(Number(n)) ? Math.min(100, Math.max(0, Number(n))) : fallback;
  const validKey = key => SCENES.some(([id]) => id === key) || /^memory:[a-zA-Z0-9_-]{1,100}$/.test(key);
  const validPath = path => typeof path === 'string' && path.startsWith('assets/music/') && !path.includes('..') && !/[\\:#?]/.test(path);
  function normalize(raw = {}) {
    const tracks = Array.isArray(raw.tracks) ? raw.tracks.filter(t => t && /^track-[a-zA-Z0-9_-]{1,100}$/.test(t.id) && typeof t.title === 'string' && (!t.src || validPath(t.src))).map(t => ({ id: t.id, title: t.title.slice(0, 255), fileName: String(t.fileName || t.title).slice(0, 255), type: String(t.type || ''), size: Number(t.size) || 0, ...(t.src ? { src: t.src } : {}) })) : [];
    const ids = new Set(tracks.map(t => t.id));
    const accepted = (id, fallback) => ['off', 'builtin', ...ids].includes(id) ? id : fallback;
    const global = { track: accepted(raw.global?.track, 'builtin'), volume: number(raw.global?.volume ?? 35, 35), loop: raw.global?.loop !== false, ...segment(raw.global) };
    const scenes = {};
    for (const [key, value] of Object.entries(raw.scenes || {})) if (validKey(key) && value && typeof value === 'object') scenes[key] = { track: value.track === 'inherit' ? 'inherit' : accepted(value.track, 'inherit'), volume: number(value.volume ?? 100, 100), loop: typeof value.loop === 'boolean' ? value.loop : null, ...(value.start != null || value.end != null ? segment(value) : {}) };
    return { version: 2, id: typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(raw.id) ? raw.id : 'ha-m-default', crossfade: Math.max(0, Math.min(5, Number(raw.crossfade) || 0)), global, scenes, tracks };
  }
  function resolve(config, key) {
    let plan = { id: config.global.track, volume: config.global.volume / 100, loop: config.global.loop, ...segment(config.global) };
    const apply = name => { const scene = config.scenes[name]; if (scene) { const own = scene.track !== 'inherit'; plan = { id: own ? scene.track : plan.id, volume: plan.volume * scene.volume / 100, loop: scene.loop ?? plan.loop, ...(scene.start != null || scene.end != null ? segment(scene) : own ? segment({}) : { start: plan.start, end: plan.end }) }; } };
    if (key.startsWith('memory:')) apply('photo');
    if (key !== 'global') apply(key);
    return { ...plan, volume: plan.id === 'off' ? 0 : plan.volume, scene: key };
  }
  function segment(value) { const start = Math.max(0, Math.min(86400, Number(value?.start) || 0)), end = Math.min(86400, Number(value?.end)); return { start, end: Number.isFinite(end) && end > start ? end : null }; }
  root.BirthdayMusicModel = { SCENES, normalize, resolve, validKey, validPath, segment };
})(globalThis);
