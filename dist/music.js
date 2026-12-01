(() => {
  'use strict';
  const model = window.BirthdayMusicModel, $ = selector => document.querySelector(selector);
  function sceneSoundtracks(settings) {
    for (const key of Object.keys(settings.scenes)) if (key === 'photo' || key.startsWith('memory:')) delete settings.scenes[key];
    const used = new Set([settings.global.track, ...Object.values(settings.scenes).map(scene => scene.track)]);
    settings.tracks = settings.tracks.filter(track => !/^track-demo-(memory-|photo$)/.test(track.id) || used.has(track.id));
    return settings;
  }
  const seed = sceneSoundtracks(model.normalize(window.BIRTHDAY_MUSIC));
  let config = model.normalize(seed), library = new Map(), db, saveQueue = Promise.resolve(), initialized = false, importing = false;
  let activeScene = 'hero', currentPhoto = null, selectedScene = 'global', enabled = false, preview = false;
  let currentId = null, currentContext = null, endedScene = null, playTicket = 0, sceneFrame, noticeTimer;
  let context, master, timer, tailTimer, step = 0;
  const melody = [72, 76, 79, 76, 74, 77, 81, 79, 76, 72, 74, 76, 79, 76, 74, 0, 72, 76, 79, 84, 81, 79, 77, 76, 74, 77, 76, 74, 72, 0, 0, 0];
  let audio = document.createElement('audio'); audio.id = 'scene-audio'; audio.preload = 'none'; audio.hidden = true; document.body.append(audio);
  const spare = document.createElement('audio'); spare.id = 'scene-audio-tail'; spare.preload = 'none'; spare.hidden = true; document.body.append(spare);
  const players = [audio, spare]; let fadeFrame, currentSignature, playingPlan, synthLoop = true;
  // iPhone/iPad: Safari không cho trang web đổi âm lượng thẻ <audio> (luôn là 1), nên âm lượng từng cảnh và
  // chuyển nhạc mượt không có tác dụng. Ở đó nhạc đi qua bộ trộn Web Audio để chỉnh được âm lượng.
  // Chỉ làm vậy khi Safari có navigator.audioSession (các bản iOS mới), vì phải báo đây là nhạc phát cả khi máy để im lặng.
  // ?webaudio bật cách phát này trên máy tính để kiểm tra.
  const volumeLocked = (() => { const probe = document.createElement('audio'); probe.volume = .5; return probe.volume !== .5; })();
  const mediaRouting = location.protocol !== 'file:' && ((volumeLocked && 'audioSession' in navigator) || new URLSearchParams(location.search).has('webaudio'));
  const outputs = new Map();
  function ensureContext() {
    if (!context) { const AudioContextClass = window.AudioContext || window.webkitAudioContext; if (!AudioContextClass) throw Error('Thiết bị chưa hỗ trợ nhạc hộp nhạc.'); context = new AudioContextClass(); master = context.createGain(); master.gain.value = 0; master.connect(context.destination); }
    return context;
  }
  function outputOf(player) {
    let gain = outputs.get(player);
    if (!gain) { ensureContext(); gain = context.createGain(); gain.gain.value = 0; context.createMediaElementSource(player).connect(gain); gain.connect(context.destination); outputs.set(player, gain); }
    return gain;
  }
  const levelOf = player => mediaRouting ? outputOf(player).gain.value : player.volume;
  function setLevel(player, value) { if (mediaRouting) outputOf(player).gain.value = value; else player.volume = value; }
  // iOS: nhạc của món quà vẫn phát khi iPhone đang gạt chế độ im lặng.
  function playbackSession() { try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch { /* Trình duyệt chưa hỗ trợ. */ } }
  const editor = document.createElement('dialog'); editor.id = 'music-editor'; editor.className = 'music-editor'; editor.setAttribute('aria-labelledby', 'music-editor-title');
  editor.innerHTML = `<button id="music-close" class="dialog-close" aria-label="Đóng phần nhạc">×</button><span class="section-kicker">MỖI CẢNH, MỘT GIAI ĐIỆU</span><h2 id="music-editor-title">Nhạc cho từng khoảnh khắc.</h2><p class="music-intro">Chọn bài riêng cho mỗi cảnh hoặc hộp quà. Hộp kỷ niệm phát một bài xuyên suốt khi xem và chuyển ảnh.</p>
    <div class="music-layout"><section class="music-scene-panel" aria-label="Thiết lập nhạc từng cảnh"><label for="music-scene">Bạn muốn chỉnh cảnh nào?<select id="music-scene"></select></label><label for="music-track">Bài hát cho cảnh này<select id="music-track"></select></label><label class="music-file-button" for="music-files">＋ Chọn nhạc từ máy<input id="music-files" type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac,.webm" multiple hidden></label><p class="music-hint">Bài đầu tiên được gắn vào cảnh đang chọn. Các bài khác vào thư viện. Mỗi bài tối đa 50 MB.</p><label for="music-volume"><span id="music-volume-label">Âm lượng chung</span> <output id="music-volume-value">35%</output><input id="music-volume" type="range" min="0" max="100" value="35"></label><p id="music-volume-note" class="music-hint"></p><label class="music-loop-label"><input id="music-loop" type="checkbox" checked> Phát lặp ở cảnh này</label><button id="music-preview" class="button primary" type="button">Nghe thử cảnh này</button><p id="music-scene-summary" class="music-hint"></p></section>
    <section class="music-library-panel" aria-label="Thư viện bài hát"><h3>Những bài hát đã chọn <span id="music-library-count">0</span></h3><div id="music-library" class="music-library"></div><p id="music-storage" class="music-hint" role="status">Đang đọc nhạc đã lưu…</p></section></div>
    <p id="music-notice" class="music-notice" role="status" aria-live="polite"></p><section class="music-export-panel"><div><h3>Gửi cả bản nhạc cùng món quà.</h3><p>Gói ZIP chứa website, nhạc đã gắn và ảnh đang chọn trong album. Người nhận giải nén, mở index.html rồi bấm bật nhạc.</p></div><button id="music-export" class="button primary" type="button">Xuất website kèm nhạc ↓</button><progress id="music-export-progress" max="100" value="0" hidden></progress><span id="music-export-status" role="status"></span><button id="music-export-cancel" class="text-button" type="button" hidden>Hủy đóng gói</button></section>`;
  document.body.append(editor);
  const folderHint = document.createElement('p'); folderHint.className = 'music-hint';
  folderHint.textContent = 'Nhạc demo nằm trong assets/music/demo/canh/ cho từng cảnh. Hộp kỷ niệm dùng 02-hop-ky-niem.mp3. Chép MP3 mới đè đúng tên tệp rồi tải lại trang. Xem DANH-SACH-NHAC.txt trong thư mục demo/.';
  $('.music-intro').after(folderHint);
  const trimControls = document.createElement('div'); trimControls.className = 'music-trim'; trimControls.innerHTML = '<label>Bắt đầu từ (giây)<input id="music-start" type="number" min="0" max="86400" step="0.1" value="0"></label><label>Kết thúc ở (giây)<input id="music-end" type="number" min="0" max="86400" step="0.1" placeholder="Hết bài"></label>';
  $('#music-preview').before(trimControls);
  const fadeControls = document.createElement('label'); fadeControls.className = 'music-fade'; fadeControls.innerHTML = 'Chuyển nhạc mượt giữa các cảnh <output id="music-fade-value"></output><input id="music-fade" type="range" min="0" max="5" step="0.1"><span class="music-hint">0 giây: đổi ngay · tối đa 5 giây. Điểm bắt đầu/kết thúc áp dụng cho bài hát từ máy.</span>'; $('.music-library-panel').append(fadeControls);
  const settingsButton = document.createElement('button'); settingsButton.id = 'music-settings'; settingsButton.className = 'music-settings-button'; settingsButton.textContent = 'Nhạc từng cảnh'; settingsButton.setAttribute('aria-haspopup', 'dialog');
  const controls = document.createElement('div'); controls.className = 'music-header-controls'; $('#sound-toggle').before(controls); controls.append($('#sound-toggle'), settingsButton);
  const nowPlaying = document.createElement('p'); nowPlaying.id = 'music-now-playing'; nowPlaying.className = 'music-now-playing'; nowPlaying.setAttribute('aria-live', 'polite'); controls.append(nowPlaying);
  const photoSettings = document.createElement('button'); photoSettings.id = 'photo-music-settings'; photoSettings.className = 'text-button'; photoSettings.textContent = 'Nhạc cho cảnh này ♫'; $('.photo-dialog-copy').append(photoSettings);
  let photoOptions = albumPhotos();
  function albumPhotos() { return (window.BIRTHDAY.demo100 && window.BIRTHDAY_DEMO100?.length ? window.BIRTHDAY_DEMO100 : window.BIRTHDAY.memories).map(p => ({ id: p.id, title: p.title })); }
  function sceneName(key) { return key === 'global' ? 'Nhạc chung cho website' : model.SCENES.find(([id]) => id === key)?.[1] || photoOptions.find(p => 'memory:' + p.id === key)?.title || 'Nhạc riêng cho ảnh'; }
  function notify(message) { $('#music-notice').textContent = message; const toast = $('#toast'); toast.textContent = message; toast.classList.add('visible'); clearTimeout(noticeTimer); noticeTimer = setTimeout(() => toast.classList.remove('visible'), 5000); }
  function metadata() { return [...library.values()].map(({ id, title, fileName, type, size, src }) => ({ id, title, fileName, type, size, ...(src ? { src } : {}) })); }
  function syncMetadata() { config.tracks = metadata(); }
  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('ha-m-soundtrack-' + seed.id, 1);
      request.onupgradeneeded = () => { request.result.createObjectStore('tracks', { keyPath: 'id' }); request.result.createObjectStore('settings'); };
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
  }
  const resultOf = request => new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  function persist({ added = [], removed = [] } = {}) {
    if (initialized) window.dispatchEvent(new Event('birthday:music-change'));
    syncMetadata(); const snapshot = structuredClone(config);
    $('#music-storage').textContent = 'Đang lưu lựa chọn…';
    saveQueue = saveQueue.catch(() => {}).then(async () => {
      if (!db) throw Error('Storage unavailable');
      await new Promise((resolve, reject) => {
        const tx = db.transaction(['tracks', 'settings'], 'readwrite');
        for (const id of removed) tx.objectStore('tracks').delete(id);
        for (const track of added) tx.objectStore('tracks').put({ id: track.id, blob: track.blob });
        tx.objectStore('settings').put(snapshot, 'current'); tx.oncomplete = resolve; tx.onerror = tx.onabort = () => reject(tx.error);
      });
      $('#music-storage').textContent = 'Đã lưu trên trình duyệt này. Xuất ZIP để gửi cả nhạc sang máy khác.';
    }).catch(() => { $('#music-storage').textContent = 'Trình duyệt chưa lưu được nhạc. Các lựa chọn vẫn dùng trong phiên này; hãy xuất ZIP để giữ lại.'; });
    return saveQueue;
  }
  function renderSceneOptions() {
    const fragment = document.createDocumentFragment(); fragment.append(new Option('Nhạc chung cho website', 'global'));
    const sections = document.createElement('optgroup'); sections.label = 'Các đoạn và hộp quà';
    for (const [id, title] of model.SCENES) if (id !== 'photo') sections.append(new Option(title, id)); fragment.append(sections);
    $('#music-scene').replaceChildren(fragment);
    if (![...$('#music-scene').options].some(option => option.value === selectedScene)) selectedScene = 'global';
    $('#music-scene').value = selectedScene;
  }
  function renderEditor() {
    const selection = selectedScene === 'global' ? config.global : config.scenes[selectedScene] || { track: 'inherit', volume: 100, loop: null };
    const options = [];
    if (selectedScene !== 'global') options.push(new Option(selectedScene.startsWith('memory:') ? 'Dùng nhạc chung của phần xem ảnh' : 'Dùng nhạc chung của website', 'inherit'));
    options.push(new Option('Không phát nhạc', 'off'), new Option('Giai điệu hộp nhạc có sẵn', 'builtin'));
    for (const track of library.values()) options.push(new Option(track.title, track.id));
    $('#music-track').replaceChildren(...options); $('#music-track').value = selection.track;
    $('#music-volume').value = selection.volume; $('#music-volume-value').textContent = selection.volume + '%';
    $('#music-volume-label').textContent = selectedScene === 'global' ? 'Âm lượng chung' : 'Âm lượng riêng của cảnh';
    $('#music-volume-note').textContent = selectedScene === 'global' ? 'Áp dụng làm mức âm lượng chung cho mọi cảnh.' : 'Mức này được nhân với âm lượng chung.';
    $('#music-loop').checked = model.resolve(config, selectedScene).loop;
    $('#music-preview').textContent = preview ? 'Dừng nghe thử' : 'Nghe thử cảnh này';
    const plan = model.resolve(config, selectedScene);
    $('#music-start').value = plan.start || 0; $('#music-end').value = plan.end ?? ''; $('#music-fade').value = config.crossfade; $('#music-fade-value').textContent = config.crossfade + ' giây';
    $('#music-scene-summary').textContent = plan.id === 'off' ? 'Cảnh này sẽ yên lặng.' : `${library.get(plan.id)?.title || 'Giai điệu hộp nhạc'} · âm lượng thực ${Math.round(plan.volume * 100)}% · ${plan.loop ? 'phát lặp' : 'phát một lần'}`;
    $('#music-library-count').textContent = library.size;
    const rows = [];
    for (const track of library.values()) {
      const row = document.createElement('div'); row.className = 'music-library-row';
      const choose = document.createElement('button'); choose.className = 'music-library-choose'; choose.title = 'Gắn vào cảnh đang chọn';
      const name = document.createElement('strong'); name.textContent = track.title; const size = document.createElement('small'); size.textContent = `${(track.size / 1024 / 1024).toFixed(1)} MB · chọn để gắn vào cảnh`; choose.append(name, size); choose.onclick = () => changeRule({ track: track.id });
      const remove = document.createElement('button'); remove.textContent = '×'; remove.className = 'music-remove'; remove.setAttribute('aria-label', 'Xóa bài ' + track.title); remove.onclick = () => removeTrack(track.id);
      row.append(choose, remove); rows.push(row);
    }
    if (!rows.length) { const empty = document.createElement('p'); empty.className = 'music-hint'; empty.textContent = 'Chưa có bài hát riêng. Bạn vẫn có thể dùng giai điệu hộp nhạc.'; rows.push(empty); }
    $('#music-library').replaceChildren(...rows);
    for (const control of editor.querySelectorAll('input,select,#music-preview,#music-export,.music-library-row button')) control.disabled = !initialized || importing || editor.dataset.exporting === 'true';
  }
  function changeRule(patch) {
    if (importing || !initialized || editor.dataset.exporting === 'true') return;
    if (selectedScene === 'global') Object.assign(config.global, patch);
    else config.scenes[selectedScene] = { track: 'inherit', volume: 100, loop: null, ...config.scenes[selectedScene], ...patch };
    persist(); renderEditor(); apply();
  }
  function trackUrl(track) { if (!track.url) track.url = track.blob ? URL.createObjectURL(track.blob) : new URL(track.src, document.baseURI).href; return track.url; }
  function stopSynth() { clearInterval(timer); clearTimeout(tailTimer); timer = null; if (context?.state === 'running' && !mediaRouting) context.suspend().catch(() => {}); }
  function tone(note, duration, gainValue) {
    if (!note || context?.state !== 'running') return;
    const oscillator = context.createOscillator(), gain = context.createGain(), time = context.currentTime;
    oscillator.type = 'sine'; oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(0, time); gain.gain.linearRampToValueAtTime(gainValue, time + .015); gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(gain); gain.connect(master); oscillator.start(time); oscillator.stop(time + duration + .1);
  }
  function updatePlayer(plan, label) {
    const running = (enabled || preview) && !document.hidden && plan.id !== 'off' && plan.volume > 0;
    $('#sound-toggle').setAttribute('aria-pressed', String(enabled)); $('#sound-toggle').setAttribute('aria-label', enabled ? 'Tắt nhạc' : 'Bật nhạc'); $('#sound-toggle span').textContent = enabled ? 'Tắt nhạc nhé' : 'Bật chút nhạc';
    nowPlaying.textContent = label || (preview ? 'Đang nghe thử: ' : '') + sceneName(plan.scene) + ' · ' + (running ? library.get(plan.id)?.title || 'hộp nhạc' : enabled && plan.id === 'off' ? 'không nhạc' : 'nhạc đang tắt');
    document.body.dataset.musicScene = activeScene; document.body.dataset.musicTrack = plan.id; document.body.dataset.musicEnabled = String(enabled);
  }
  function halt() { cancelAnimationFrame(fadeFrame); for (const player of players) player.pause(); stopSynth(); if (mediaRouting && !enabled && !preview && context?.state === 'running') context.suspend().catch(() => {}); }
  function fadeTo(plan, changed) {
    cancelAnimationFrame(fadeFrame);
    const from = players.map(p => p.paused ? 0 : levelOf(p)), fromSynth = context?.state === 'running' ? master.gain.value : 0;
    // Không chỉnh được âm lượng thì chuyển bài ngay, tránh hai bài cùng kêu to một lúc.
    const duration = changed && !(volumeLocked && !mediaRouting) ? config.crossfade * 1000 : 0, start = performance.now();
    const frame = now => {
      const fraction = duration ? Math.min(1, (now - start) / duration) : 1;
      players.forEach((player, i) => { const target = plan.id !== 'builtin' && player === audio ? plan.volume : 0; setLevel(player, Math.max(0, Math.min(1, from[i] + (target - from[i]) * fraction))); if (fraction === 1 && target === 0) player.pause(); });
      if (master) master.gain.setValueAtTime(fromSynth + ((plan.id === 'builtin' ? plan.volume : 0) - fromSynth) * fraction, context.currentTime);
      if (fraction < 1) fadeFrame = requestAnimationFrame(frame);
      else if (plan.id !== 'builtin') stopSynth();
    }; frame(start);
  }
  async function apply() {
    if (!initialized) return;
    cancelAnimationFrame(fadeFrame);
    const ticket = ++playTicket, key = preview ? selectedScene : activeScene, plan = model.resolve(config, key), priorContext = currentContext;
    playingPlan = plan; updatePlayer(plan);
    if ((!enabled && !preview) || document.hidden || plan.id === 'off' || plan.volume === 0) { halt(); return; }
    playbackSession();
    const signature = plan.id + ':' + plan.start + ':' + plan.end, changed = currentSignature !== signature;
    try {
      if (plan.id === 'builtin') {
        ensureContext();
        if (currentId !== 'builtin' || (endedScene && endedScene !== key)) { step = 0; endedScene = null; }
        currentId = 'builtin'; currentSignature = signature; currentContext = key; synthLoop = plan.loop;
        if (endedScene === key && !plan.loop) { updatePlayer(plan, 'Bài nhạc của cảnh đã phát hết.'); return; }
        await context.resume(); if (ticket !== playTicket) return;
        if (!timer) {
          clearTimeout(tailTimer);
          const tick = () => {
            if (!synthLoop && step >= melody.length) { clearInterval(timer); timer = null; tailTimer = setTimeout(() => { if (currentId === 'builtin') { endedScene = currentContext; stopSynth(); updatePlayer(playingPlan, 'Bài nhạc của cảnh đã phát hết.'); } }, 2000); return; }
            tone(melody[step % melody.length], 1.25, .16); if (step % 4 === 0) tone([48, 53, 55, 48][Math.floor(step / 4) % 4], 2, .08); step++;
          }; tick(); timer = setInterval(tick, 430);
        }
        fadeTo(plan, changed);
      } else {
        const track = library.get(plan.id); if (!track) throw Error('Bài hát chưa có trên thiết bị này.');
        if (changed) {
          const previous = audio; audio = players.find(p => p !== previous); audio.pause();
          previous.id = 'scene-audio-tail'; audio.id = 'scene-audio'; audio.src = trackUrl(track); setLevel(audio, 0); audio.currentTime = plan.start; endedScene = null;
          const loading = audio;
          loading.onloadedmetadata = () => { if (loading !== audio) return; if (plan.start >= loading.duration) { halt(); notify('Điểm bắt đầu vượt thời lượng bài hát. Hãy chọn mốc nhỏ hơn.'); } };
        }
        currentId = plan.id; currentSignature = signature; currentContext = key;
        audio.loop = plan.loop && !plan.end && !plan.start;
        if (endedScene === key && !plan.loop) { updatePlayer(plan, 'Bài hát của cảnh đã phát hết.'); return; }
        if ((audio.ended || endedScene) && (priorContext !== key || plan.loop)) { audio.currentTime = plan.start; endedScene = null; }
        // Bộ trộn phải được bật ngay trong lần chạm của người xem.
        if (mediaRouting) { outputOf(audio); context.resume().catch(() => {}); }
        await audio.play(); if (ticket !== playTicket) return;
        if (Number.isFinite(audio.duration) && plan.start >= audio.duration) throw Error('Điểm bắt đầu vượt thời lượng bài hát.');
        fadeTo(plan, changed);
      }
      updatePlayer(plan);
    } catch (error) {
      if (ticket !== playTicket || error.name === 'AbortError') return;
      enabled = false; preview = false; halt();
      updatePlayer(plan, 'Chạm Bật chút nhạc để nghe tiếp.'); renderEditor();
      notify(error.name === 'NotAllowedError' ? 'Chạm Bật chút nhạc để trình duyệt cho phép phát âm thanh nhé.' : error.message || 'Không phát được bài này. Hãy thử MP3, M4A hoặc WAV.');
    }
  }
  for (const player of players) {
    const boundary = () => {
      if (player !== audio || currentId === 'builtin' || !playingPlan || player.paused) return;
      if (playingPlan.end == null) return;
      const end = playingPlan.end == null ? player.duration : Math.min(playingPlan.end, player.duration);
      if (player.currentTime >= end - .035) {
        if (playingPlan.loop) { player.currentTime = playingPlan.start; player.play().catch(() => {}); }
        else { player.pause(); endedScene = currentContext; cancelAnimationFrame(fadeFrame); for (const other of players) if (other !== player) other.pause(); stopSynth(); updatePlayer(playingPlan, 'Đoạn nhạc của cảnh đã phát hết.'); }
      }
    };
    player.addEventListener('timeupdate', boundary);
    player.addEventListener('ended', () => {
      if (player !== audio || currentId === 'builtin') return;
      if (playingPlan?.loop && (playingPlan.start || playingPlan.end)) { player.currentTime = playingPlan.start; player.play().catch(() => {}); }
      else { endedScene = currentContext; updatePlayer(playingPlan, 'Bài hát của cảnh đã phát hết.'); }
    });
  }
  function detectScene() {
    if (editor.open) return;
    const dialogs = [['gift', '#gift-dialog'], ['zoro', '#secret-cat-dialog'], ['photo', '#photo-dialog']];
    const open = dialogs.find(([, selector]) => $(selector).open);
    let next;
    if (open) next = open[0] === 'photo' ? window.BirthdayStory?.current || 'memories' : open[0];
    else if (window.BirthdayStory) next = window.BirthdayStory.current;
    else {
      const sections = [['hero', '.hero'], ['memories', '#memories'], ['bouquet', '#bouquet'], ['wish', '#wish'], ['letter', '#letter'], ['hug', '.hug-section']], anchor = Math.min(innerHeight * .38, 260);
      next = 'hero'; for (const [key, selector] of sections) if ($(selector).getBoundingClientRect().top <= anchor) next = key;
      const hug = $('.hug-section').getBoundingClientRect();
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 8 && hug.top < innerHeight && hug.bottom > 0) next = 'hug';
    }
    if (next !== activeScene) { activeScene = next; apply(); }
  }
  function scheduleScene() { cancelAnimationFrame(sceneFrame); sceneFrame = requestAnimationFrame(detectScene); }
  window.addEventListener('scroll', scheduleScene, { passive: true }); window.addEventListener('resize', scheduleScene);
  window.addEventListener('birthday:scene-change', scheduleScene);
  const observer = new MutationObserver(scheduleScene); for (const selector of ['#gift-dialog', '#secret-cat-dialog', '#photo-dialog']) { observer.observe($(selector), { attributes: true, attributeFilter: ['open'] }); $(selector).addEventListener('close', scheduleScene); }
  window.addEventListener('birthday:photo-change', event => { currentPhoto = event.detail; scheduleScene(); });
  window.addEventListener('birthday:album-change', event => { photoOptions = event.detail.map(({ id, title }) => ({ id, title })); const ids = new Set(photoOptions.map(p => 'memory:' + p.id)); let changed = false; for (const key of Object.keys(config.scenes)) if (key.startsWith('memory:') && !ids.has(key)) { delete config.scenes[key]; changed = true; } if (changed) persist(); renderSceneOptions(); renderEditor(); });
  function openEditor(key = selectedScene) { if (model.validKey(key) || key === 'global') selectedScene = key; renderSceneOptions(); renderEditor(); window.BirthdayMotion ? window.BirthdayMotion.openDialog(editor) : editor.showModal(); }
  function closeEditor() { if (editor.dataset.exporting === 'true') { window.dispatchEvent(new Event('birthday:cancel-export')); return; } window.BirthdayMotion ? window.BirthdayMotion.closeDialog(editor) : editor.close(); }
  settingsButton.onclick = () => openEditor(); photoSettings.onclick = () => openEditor(window.BirthdayStory?.current || 'memories');
  $('#music-close').onclick = closeEditor; editor.addEventListener('cancel', event => { event.preventDefault(); closeEditor(); });
  editor.addEventListener('close', () => { preview = false; renderEditor(); detectScene(); apply(); });
  $('#sound-toggle').addEventListener('click', () => { enabled = !enabled; preview = false; if (enabled) { if (currentId === 'builtin' && step >= melody.length) step = 0; if (endedScene && currentId !== 'builtin') audio.currentTime = model.resolve(config, activeScene).start; endedScene = null; } apply(); });
  $('#music-scene').onchange = event => { selectedScene = event.target.value; renderEditor(); if (preview) apply(); };
  $('#music-track').onchange = event => changeRule({ track: event.target.value });
  $('#music-volume').oninput = event => changeRule({ volume: Number(event.target.value) });
  $('#music-loop').onchange = event => changeRule({ loop: event.target.checked });
  $('#music-preview').onclick = () => { preview = !preview; if (preview) { if (currentId === 'builtin' && step >= melody.length) step = 0; if (endedScene) audio.currentTime = model.resolve(config, selectedScene).start; endedScene = null; } renderEditor(); apply(); };
  for (const key of ['start', 'end']) $('#music-' + key).onchange = () => {
    const start = Math.max(0, Number($('#music-start').value) || 0), end = $('#music-end').value === '' ? null : Number($('#music-end').value);
    if (end !== null && end <= start) { notify('Điểm kết thúc phải lớn hơn điểm bắt đầu.'); renderEditor(); return; }
    changeRule({ start, end });
  };
  $('#music-fade').oninput = event => { config.crossfade = Number(event.target.value); persist(); renderEditor(); };
  function probe(blob) {
    return new Promise((resolve, reject) => {
      const test = document.createElement('audio'), url = URL.createObjectURL(blob), timeout = setTimeout(() => finish(Error('Đọc nhạc quá lâu. Hãy thử tệp khác.')), 10000);
      function finish(error) { clearTimeout(timeout); test.removeAttribute('src'); test.load(); URL.revokeObjectURL(url); error ? reject(error) : resolve(); }
      test.preload = 'metadata'; test.onloadedmetadata = () => { test.onloadedmetadata = test.onerror = null; finish(Number.isFinite(test.duration) && test.duration > 0 ? null : Error('Tệp này không có thời lượng nhạc hợp lệ.')); };
      test.onerror = () => { test.onloadedmetadata = test.onerror = null; finish(Error('Trình duyệt không đọc được định dạng bài này.')); }; test.src = url;
    });
  }
  $('#music-files').onchange = async event => {
    if (importing || !initialized) return;
    const files = Array.from(event.target.files); if (!files.length) return;
    importing = true; renderEditor(); const added = []; let failure = '';
    try {
      let total = [...library.values()].reduce((sum, t) => sum + t.size, 0);
      for (let i = 0; i < files.length; i++) {
        const file = files[i]; $('#music-notice').textContent = `Đang đọc bài ${i + 1}/${files.length}…`;
        if (!file.size || file.size > 50 * 1024 * 1024) { failure = 'Mỗi bài cần nhỏ hơn 50 MB.'; continue; }
        if (!/\.(mp3|m4a|aac|wav|ogg|flac|webm)$/i.test(file.name) || (file.type && !file.type.startsWith('audio/') && file.type !== 'video/webm')) { failure = 'Hãy chọn tệp MP3, M4A, AAC, WAV, OGG, FLAC hoặc WebM có âm thanh.'; continue; }
        if (library.size + added.length >= 100 || total + file.size > 300 * 1024 * 1024) { failure = 'Thư viện tối đa 100 bài và tổng 300 MB.'; continue; }
        try {
          const blob = await new Response(file.stream(), file.type ? { headers: { 'Content-Type': file.type } } : undefined).blob(); await probe(blob);
          const track = { id: 'track-' + crypto.randomUUID(), title: file.name.replace(/\.[^.]+$/, ''), fileName: file.name, size: blob.size, type: blob.type, blob };
          added.push(track); total += blob.size;
        } catch (error) { failure = error.message; }
      }
      for (const track of added) library.set(track.id, track);
      if (added.length) { if (selectedScene === 'global') config.global.track = added[0].id; else config.scenes[selectedScene] = { track: 'inherit', volume: 100, loop: null, ...config.scenes[selectedScene], track: added[0].id }; await persist({ added }); }
      notify(`${added.length ? `Đã thêm ${added.length} bài; bài đầu tiên được gắn vào cảnh đang chọn.` : 'Chưa thêm được bài hát.'}${failure ? ' ' + failure : ''}`);
    } finally { importing = false; event.target.value = ''; renderEditor(); apply(); }
  };
  async function removeTrack(id) {
    if (importing || editor.dataset.exporting === 'true') return;
    const track = library.get(id); if (!track) return;
    if (config.global.track === id) config.global.track = 'builtin';
    for (const scene of Object.values(config.scenes)) if (scene.track === id) scene.track = 'inherit';
    library.delete(id); apply(); if (track.url?.startsWith('blob:')) URL.revokeObjectURL(track.url);
    await persist({ removed: [id] }); renderEditor(); notify('Đã bỏ bài hát khỏi thư viện; cảnh liên quan quay về nhạc chung.');
  }
  document.addEventListener('visibilitychange', () => apply());
  // iOS có thể tạm dừng bộ trộn khi chuyển ứng dụng; lần chạm kế tiếp sẽ bật lại.
  document.addEventListener('pointerdown', () => { if (context && context.state !== 'running' && (enabled || preview) && (mediaRouting || currentId === 'builtin')) context.resume().catch(() => {}); }, true);
  window.addEventListener('pagehide', halt);
  window.addEventListener('pageshow', () => apply());
  // Bài có sẵn của bản cập nhật được thêm vào thư viện đã lưu một lần; cảnh chưa từng chỉnh thì dùng luôn.
  // Đánh dấu đã thêm để nếu người dùng xoá bài thì không bị thêm lại.
  const offeredKey = 'ha-m-default-tracks';
  function offeredDefaults() { try { return new Set(JSON.parse(localStorage.getItem(offeredKey) || '[]')); } catch { return new Set(); } }
  function markDefaultsOffered() { try { const offered = offeredDefaults(); for (const track of seed.tracks) if (track.src) offered.add(track.id); localStorage.setItem(offeredKey, JSON.stringify([...offered])); } catch { /* Không lưu được thì lần sau kiểm tra lại. */ } }
  function mergeDefaults() {
    const offered = offeredDefaults(); let added = false;
    for (const track of seed.tracks) {
      if (!track.src || offered.has(track.id) || config.tracks.some(item => item.id === track.id)) continue;
      config.tracks.push({ ...track }); added = true;
      if (track.id === 'track-demo-global' && config.global.track === 'builtin') config.global.track = track.id;
      for (const [key, scene] of Object.entries(seed.scenes)) if (scene.track === track.id && !config.scenes[key]) config.scenes[key] = { ...scene };
    }
    return added;
  }
  const ready = (async () => {
    try {
      db = await openDatabase(); db.onversionchange = () => { db.close(); db = null; };
      const tx = db.transaction(['tracks', 'settings'], 'readonly');
      const [stored, files] = await Promise.all([resultOf(tx.objectStore('settings').get('current')), resultOf(tx.objectStore('tracks').getAll())]);
      config = sceneSoundtracks(model.normalize(stored || seed)); const merged = stored ? mergeDefaults() : false; markDefaultsOffered(); const blobs = new Map(files.map(f => [f.id, f.blob]));
      for (const track of config.tracks) if (track.src || blobs.has(track.id)) library.set(track.id, { ...track, ...(blobs.has(track.id) ? { blob: blobs.get(track.id) } : {}) });
      syncMetadata(); config = model.normalize(config); if (merged) persist(); $('#music-storage').textContent = 'Nhạc được lưu trên trình duyệt này. Xuất ZIP để gửi sang máy khác.';
    } catch { for (const track of seed.tracks) library.set(track.id, { ...track }); $('#music-storage').textContent = 'Chỉ giữ nhạc trong phiên này; xuất ZIP để giữ lựa chọn của bạn.'; }
    initialized = true; renderSceneOptions(); renderEditor(); detectScene(); apply(); document.body.dataset.musicReady = 'true';
  })();
  window.BirthdayMusic = {
    ready, notify, refresh: renderEditor,
    async importSnapshot(snapshot) {
      await ready; await saveQueue;
      halt(); enabled = false; preview = false; currentId = currentSignature = currentContext = endedScene = null;
      const removed = [...library.keys()]; for (const track of library.values()) if (track.url?.startsWith('blob:')) URL.revokeObjectURL(track.url);
      config = sceneSoundtracks(model.normalize(snapshot.config)); library = new Map(snapshot.tracks.filter(t => config.tracks.some(track => track.id === t.id)).map(t => [t.id, { ...t }]));
      await persist({ added: [...library.values()].filter(t => t.blob), removed }); renderSceneOptions(); renderEditor(); apply();
    },
    async exportSnapshot({ all = false } = {}) {
      await ready; await saveQueue; syncMetadata();
      const snapshot = structuredClone(config), ids = new Set([snapshot.global.track, ...Object.values(snapshot.scenes).map(s => s.track)]);
      const tracks = [...library.values()].filter(t => all || ids.has(t.id));
      return { config: snapshot, tracks: tracks.map(t => ({ ...t, url: undefined })) };
    }
  };
  renderSceneOptions(); renderEditor();
})();
