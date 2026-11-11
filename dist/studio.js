(() => {
  'use strict';
  const $ = selector => document.querySelector(selector), model = window.BirthdayStudioModel, content = window.BIRTHDAY;
  const previewMode = new URLSearchParams(location.search).has('preview');
  const initial = model.content(content); Object.assign(content, initial);
  let coverFile = null, coverUrl = '', revision = 0, savedRevision = 0, busy = false, previewFrame, dragId, applying = false;
  let slideTimer, slideDeadline = 0, remaining = 0, slideshow = null;
  const baseText = [], baseAttributes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) if ((node.textContent.includes('Hà M') || node.textContent.includes('HÀ M')) && !['SCRIPT', 'STYLE'].includes(node.parentElement.tagName)) baseText.push([node, node.textContent]);
  for (const element of document.querySelectorAll('[aria-label],[alt]')) for (const attribute of ['aria-label', 'alt']) if (element.getAttribute(attribute)?.includes('Hà M')) baseAttributes.push([element, attribute, element.getAttribute(attribute)]);
  const launch = document.createElement('button'); launch.id = 'studio-open'; launch.className = 'studio-launch'; launch.textContent = '✎ Tạo món quà'; launch.setAttribute('aria-haspopup', 'dialog'); document.body.append(launch);
  const themeLaunch = document.createElement('button'); themeLaunch.id = 'theme-settings'; themeLaunch.className = 'studio-theme-launch'; themeLaunch.textContent = '◐ Đổi theme'; themeLaunch.setAttribute('aria-haspopup', 'dialog'); document.body.append(themeLaunch);
  const dialog = document.createElement('dialog'); dialog.id = 'gift-studio'; dialog.className = 'studio'; dialog.setAttribute('aria-labelledby', 'studio-title');
  dialog.innerHTML = `<header class="studio-head"><div><span class="section-kicker">DÀNH RIÊNG CHO MỘT NGƯỜI</span><h2 id="studio-title">Tạo món quà của bạn.</h2><p class="studio-subtitle">Nội dung, kỷ niệm và giai điệu — cất trong một món quà.</p></div><button id="studio-close" class="studio-close" aria-label="Đóng trình chỉnh sửa">×</button></header>
  <div class="studio-tabs" role="tablist" aria-label="Chỉnh món quà"><button role="tab" data-tab="content" aria-selected="true">01 · Lời nhắn</button><button role="tab" data-tab="album" aria-selected="false">02 · Album</button><button role="tab" data-tab="style" aria-selected="false">03 · Giao diện</button><button role="tab" data-tab="show" aria-selected="false">04 · Trình chiếu</button><button role="tab" data-tab="project" aria-selected="false">05 · Lưu & gửi</button></div>
  <div class="studio-body"><section class="studio-panel" data-panel="content"><div class="studio-grid">
  <label>Tên người nhận<input id="edit-recipient" maxlength="100"></label><label>Ngày sinh nhật<input id="edit-birthday" type="date"></label>
  <label class="studio-wide">Lời chúc trên trang đầu<input id="edit-greeting" maxlength="250"></label><label class="studio-wide">Lời mở đầu<textarea id="edit-intro" maxlength="3000"></textarea></label>
  <label class="studio-wide">Tiêu đề lá thư<input id="edit-letterTitle" maxlength="250"></label><label class="studio-wide">Lá thư — ngăn các đoạn bằng một dòng trống<textarea id="edit-letter" rows="9"></textarea></label><label class="studio-wide">Chữ ký<input id="edit-signature" maxlength="500"></label>
  <label>Lời chúc khi thổi nến — mỗi dòng một câu<textarea id="edit-wishes" rows="4"></textarea></label><label>Lời nhắn khi nhận cái ôm — mỗi dòng một câu<textarea id="edit-compliments" rows="4"></textarea></label></div></section>
  <section class="studio-panel" data-panel="album" hidden><div class="studio-actions"><button id="studio-add-photos" class="studio-button primary">＋ Thêm ảnh từ máy</button><button id="studio-compress" class="studio-button">Giảm dung lượng album</button><span id="studio-album-count" class="studio-note"></span></div><p class="studio-note">Kéo thả để đổi thứ tự, hoặc dùng ↑ ↓. Bấm Chỉnh để cắt, xoay và viết câu chuyện. Ảnh thêm vào được thu gọn tối đa 1920 px; bản gốc trên máy được giữ nguyên.</p><input id="studio-photo-files" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden><div id="studio-album" class="studio-album"></div></section>
  <section class="studio-panel" data-panel="style" hidden><p class="studio-note">Chọn màu dành cho món quà.</p><div id="studio-themes" class="theme-options"></div><div class="studio-grid" style="margin-top:20px"><label>Phông chữ<select id="edit-font"><option value="round">Tròn trịa, dễ thương</option><option value="classic">Thanh lịch, có chân</option><option value="modern">Gọn gàng, hiện đại</option></select></label><label>Kiểu chuyển ảnh<select id="edit-transition"><option value="soft">Mờ dần nhẹ nhàng</option><option value="slide">Trượt sang bên</option><option value="none">Không chuyển động</option></select></label></div><div class="studio-actions"><button id="studio-cover" class="studio-button">Chọn ảnh bìa</button><button id="studio-clear-cover" class="studio-button">Bỏ ảnh bìa</button><button id="studio-mobile-preview" class="studio-button primary">Xem trước trên điện thoại</button></div><input id="studio-cover-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden><img id="studio-cover-preview" class="studio-cover-preview" alt="Ảnh bìa đã chọn" hidden><div id="studio-preview-shell" class="studio-preview-shell" hidden></div></section>
  <section class="studio-panel" data-panel="show" hidden><div class="studio-card"><h3>Ngồi lại, để câu chuyện tự mở.</h3><p>Trình chiếu album tự chuyển từng ảnh; hành trình tự cuộn lần lượt qua 6 đoạn của website. Có thể tạm dừng, tiếp tục hoặc kết thúc bất cứ lúc nào.</p><label>Mỗi ảnh hiển thị (giây)<input id="edit-slideSeconds" type="number" min="2" max="60"></label><div id="studio-scene-durations" class="studio-grid"></div><div class="studio-actions"><button id="studio-start-album" class="studio-button primary">Trình chiếu album</button><button id="studio-start-journey" class="studio-button">Tự đi qua các cảnh</button></div><p class="studio-note">Thời lượng và giao diện được giữ trong project và website xuất ra. Trình chiếu tạm dừng khi ẩn cửa sổ.</p></div></section>
  <section class="studio-panel" data-panel="project" hidden><div class="studio-grid"><div class="studio-card"><h3>Giữ lại để chỉnh tiếp.</h3><p>Project .ham chứa đầy đủ ảnh, thư, giao diện và toàn bộ thư viện nhạc. Mở trên máy khác để tiếp tục chỉnh sửa.</p><div class="studio-actions"><button id="studio-save" class="studio-button primary">Lưu project .ham</button><button id="studio-load" class="studio-button">Mở project</button></div><input id="studio-project-file" type="file" accept=".ham" hidden></div><div class="studio-card"><h3>Gửi một món quà hoàn chỉnh.</h3><p>Chọn nhạc cho từng cảnh, rồi xuất website ZIP. Người nhận giải nén, mở index.html và bấm bật nhạc.</p><button id="studio-open-music" class="studio-button primary">Chọn nhạc & xuất website</button></div></div><p id="studio-project-message" class="studio-note studio-alert" role="status"></p></section></div>
  <footer class="studio-status"><span id="studio-save-state" role="status">Chưa có thay đổi mới.</span><span id="studio-status" role="status" aria-live="polite">Ảnh và nhạc được xử lý trên máy của bạn.</span></footer>`;
  document.body.append(dialog);
  const stylePanel = dialog.querySelector('[data-panel=style]');
  stylePanel.querySelector('.studio-note').textContent = 'Chọn một phong cách cho món quà. Mỗi theme có nền, khung ảnh, kiểu chữ và chi tiết trang trí riêng; bạn vẫn có thể chỉnh chữ và chuyển ảnh bên dưới.';
  $('#studio-themes').setAttribute('role', 'group'); $('#studio-themes').setAttribute('aria-label', 'Bộ theme cho món quà');
  const themeDescription = document.createElement('p'); themeDescription.id = 'studio-theme-description'; themeDescription.className = 'studio-note'; themeDescription.setAttribute('role', 'status'); $('#studio-themes').after(themeDescription);
  const viewTheme = document.createElement('button'); viewTheme.id = 'studio-theme-page'; viewTheme.className = 'studio-button'; viewTheme.textContent = 'Xem theme trên toàn trang'; stylePanel.querySelector('.studio-actions').append(viewTheme); viewTheme.onclick = () => close();
  for (const [index, button] of [...dialog.querySelectorAll('[data-tab]')].entries()) {
    button.id = 'studio-tab-' + button.dataset.tab; button.setAttribute('aria-controls', 'studio-panel-' + button.dataset.tab); button.tabIndex = index ? -1 : 0;
    const panel = dialog.querySelector(`[data-panel="${button.dataset.tab}"]`); panel.id = 'studio-panel-' + button.dataset.tab; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', button.id);
    button.onclick = () => selectTab(button.dataset.tab);
    button.onkeydown = event => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const tabs = [...dialog.querySelectorAll('[data-tab]')], next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; selectTab(tabs[next].dataset.tab); tabs[next].focus(); } };
  }
  function selectTab(name) { for (const tab of dialog.querySelectorAll('[data-tab]')) { const active = tab.dataset.tab === name; tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; } for (const panel of dialog.querySelectorAll('[data-panel]')) panel.hidden = panel.dataset.panel !== name; if (name === 'album') renderAlbum(); }
  function status(message) { $('#studio-status').textContent = message; }
  function notifySlideshow() { window.dispatchEvent(new Event('birthday:slideshow-state')); }
  function dirty() { if (applying || previewMode) return; revision++; updateDirty(); }
  function updateDirty() { const changed = revision !== savedRevision; $('#studio-save-state').textContent = changed ? 'Có thay đổi chưa lưu project.' : 'Project đã lưu / không có thay đổi mới.'; window.BirthdayDesktop?.state({ dirty: changed, busy }); }
  function setBusy(value, message) { busy = value; for (const control of dialog.querySelectorAll('input,select,textarea,button')) control.disabled = value; if (message) status(message); updateDirty(); }
  function notify(message) { status(message); window.BirthdayMusic.notify(message); }
  function applyContent() {
    const name = content.recipient || 'bạn';
    for (const [node, original] of baseText) if (node.isConnected) node.textContent = original.replaceAll('HÀ M', name.toLocaleUpperCase('vi')).replaceAll('Hà M', name);
    for (const [element, attribute, original] of baseAttributes) element.setAttribute(attribute, original.replaceAll('Hà M', name));
    // Uppercase ribbon text is kept separate from the editable letter.
    for (const element of document.querySelectorAll('.little-ribbon span')) if (element.textContent.startsWith('HAPPY BIRTHDAY,')) element.textContent = 'HAPPY BIRTHDAY, ' + name.toLocaleUpperCase('vi');
    document.title = 'Gửi ' + name + ' — Một chiếc hộp sinh nhật';
    const title = $('#hero-title'), heart = title.querySelector('svg');
    const greeting = document.createElement('span'); greeting.textContent = content.greeting;
    title.replaceChildren(document.createTextNode(name + ' ơi,'), document.createElement('br'), greeting); if (heart) title.append(heart);
    $('.hero-copy > p:not(.birthday-date)').textContent = content.intro;
    $('#letter-title').textContent = content.letterTitle;
    const paragraphs = content.letter.map(text => { const p = document.createElement('p'); p.textContent = text; return p; }); $('#letter-content').replaceChildren(...paragraphs); $('#letter-signature').textContent = content.signature;
    let date = $('#birthday-date'); if (!date) { date = document.createElement('p'); date.id = 'birthday-date'; date.className = 'birthday-date'; $('#hero-title').after(date); }
    date.hidden = !content.birthday; date.textContent = content.birthday ? 'Ngày của cậu · ' + new Date(content.birthday + 'T12:00:00').toLocaleDateString('vi-VN') : '';
    const appearance = content.appearance, theme = model.THEMES[appearance.theme];
    document.body.dataset.theme = appearance.theme;
    for (const key of ['accent', 'soft', 'background', 'ink']) document.documentElement.style.setProperty('--gift-' + (key === 'background' ? 'bg' : key), theme[key]);
    for (const [key, value] of Object.entries({ '--paper': theme.background, '--blush': theme.soft, '--pink': theme.accent, '--pink-dark': theme.accent, '--pink-soft': theme.soft, '--ink': theme.ink, '--muted': theme.muted, '--line': theme.soft, '--theme-surface': theme.surface, '--theme-muted': theme.muted })) document.documentElement.style.setProperty(key, value);
    document.documentElement.style.setProperty('--gift-heading', { round: "'Baloo 2','Segoe UI',sans-serif", classic: "Georgia,'Times New Roman',serif", modern: "'Be Vietnam Pro','Segoe UI',sans-serif" }[appearance.font]);
    document.documentElement.style.setProperty('--gift-body', appearance.font === 'classic' ? "Georgia,'Times New Roman',serif" : "'Be Vietnam Pro','Segoe UI',sans-serif");
    document.documentElement.style.setProperty('--round', { round: "'Baloo 2','Segoe UI',sans-serif", classic: "Georgia,'Times New Roman',serif", modern: "'Be Vietnam Pro','Segoe UI',sans-serif" }[appearance.font]);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.background);
    document.body.dataset.transition = appearance.transition;
    let cover = $('.cover-photo'); const src = coverUrl || appearance.cover;
    if (src) { if (!cover) { cover = document.createElement('img'); cover.className = 'cover-photo'; cover.alt = 'Ảnh bìa món quà'; $('.hero-art').append(cover); } cover.src = src; } else cover?.remove();
    $('#studio-cover-preview').hidden = !src; if (src) $('#studio-cover-preview').src = src; else $('#studio-cover-preview').removeAttribute('src');
    for (const button of $('#studio-themes').children) button.setAttribute('aria-pressed', String(button.dataset.theme === appearance.theme));
    themeDescription.textContent = `Đang chọn: ${theme.label} · ${theme.style}. ${theme.description}`;
    window.dispatchEvent(new CustomEvent('birthday:theme-change', { detail: { theme: appearance.theme } }));
  }
  const textFields = ['recipient', 'birthday', 'greeting', 'intro', 'letterTitle', 'signature', 'letter', 'wishes', 'compliments'];
  function fillForm() {
    for (const key of textFields) $('#edit-' + key).value = Array.isArray(content[key]) ? content[key].join(key === 'letter' ? '\n\n' : '\n') : content[key] || '';
    for (const key of ['font', 'transition', 'slideSeconds']) $('#edit-' + key).value = content.appearance[key];
    for (const input of dialog.querySelectorAll('[data-duration]')) input.value = content.appearance.sceneSeconds[input.dataset.duration];
  }
  for (const key of textFields) $('#edit-' + key).oninput = event => {
    let value = event.target.value;
    if (['letter', 'wishes', 'compliments'].includes(key)) value = value.split(key === 'letter' ? /\n\s*\n/ : /\n/).map(s => s.trim()).filter(Boolean);
    content[key] = value.length ? value : ['letter', 'wishes', 'compliments'].includes(key) ? ['♡'] : '';
    applyContent(); dirty();
  };
  for (const [key, theme] of Object.entries(model.THEMES)) {
    const button = document.createElement('button'); button.dataset.theme = key; button.className = 'theme-card'; button.setAttribute('aria-label', theme.label + ' — ' + theme.style);
    for (const [name, value] of Object.entries({ accent: theme.accent, background: theme.background, surface: theme.surface, ink: theme.ink, soft: theme.soft })) button.style.setProperty('--sample-' + name, value);
    const sample = document.createElement('span'); sample.className = 'theme-thumbnail'; sample.setAttribute('aria-hidden', 'true'); sample.innerHTML = '<span class="theme-sample-nav">♡ &nbsp; FOR YOU <i>···</i></span><span class="theme-sample-title">Ngày của<br>cậu.</span><span class="theme-sample-photo"></span><span class="theme-sample-line"></span><span class="theme-sample-foot">a little birthday story</span>';
    const title = document.createElement('strong'); title.textContent = theme.label; const style = document.createElement('span'); style.className = 'theme-card-style'; style.textContent = theme.style; const description = document.createElement('span'); description.className = 'theme-card-description'; description.textContent = theme.description;
    button.append(sample, title, style, description);
    button.onclick = () => { content.appearance = { ...content.appearance, theme: key, font: theme.font, transition: theme.transition }; applyContent(); fillForm(); dirty(); if (previewFrame) { previewFrame.remove(); previewFrame = null; $('#studio-preview-shell').hidden = true; } };
    $('#studio-themes').append(button);
  }
  for (const key of ['font', 'transition', 'slideSeconds']) $('#edit-' + key).onchange = event => { content.appearance = model.appearance({ ...content.appearance, [key]: event.target.value }); applyContent(); dirty(); fillForm(); };
  const journeyScenes = [['hero', '.hero', 'Lời chào'], ['memories', '#memories', 'Hộp kỷ niệm'], ['bouquet', '#bouquet', 'Bó hoa'], ['wish', '#wish', 'Điều ước'], ['letter', '#letter', 'Lá thư'], ['hug', '.hug-section', 'Cái ôm']];
  for (const [id, , title] of journeyScenes) { const label = document.createElement('label'); label.textContent = title + ' (giây)'; const input = document.createElement('input'); input.type = 'number'; input.min = 2; input.max = 120; input.dataset.duration = id; input.onchange = () => { content.appearance = model.appearance({ ...content.appearance, sceneSeconds: { ...content.appearance.sceneSeconds, [id]: input.value } }); fillForm(); dirty(); }; label.append(input); $('#studio-scene-durations').append(label); }
  function open(tab = 'content') { if (busy) return; if (slideshow?.mode === 'journey') pauseSlideshow(); else stopSlideshow(); fillForm(); selectTab(tab); if (!dialog.open) dialog.showModal(); }
  function close() { if (busy) return; if (previewFrame) { previewFrame.remove(); previewFrame = null; $('#studio-preview-shell').hidden = true; } dialog.close(); }
  launch.onclick = () => open(); $('#studio-close').onclick = close; dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  themeLaunch.onclick = () => open('style');
  $('#studio-open-music').onclick = () => { close(); $('#music-settings').click(); };
  // One download helper makes desktop Save As and browser downloads behave alike.
  window.BirthdayFiles = { async save(blob, filename, kind = 'project') {
    const url = URL.createObjectURL(blob);
    try { if (window.BirthdayDesktop) return (await window.BirthdayDesktop.save({ url, filename, kind })).status === 'saved'; const link = document.createElement('a'); link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); return true; }
    finally { if (window.BirthdayDesktop) URL.revokeObjectURL(url); }
  } };
  async function localBlob(item, signal) { if (signal?.aborted) throw new DOMException('Đã hủy đóng gói', 'AbortError'); if (item.file) return item.file; const response = await fetch(new URL(item.image, document.baseURI), { signal }); if (!response.ok) throw Error('Không đọc được ảnh: ' + item.title); return response.blob(); }
  async function buildContent(entries, signal) {
    const memories = [], list = window.BirthdayAlbum.list();
    for (let i = 0; i < list.length; i++) {
      const item = list[i], blob = await localBlob(item, signal), ext = blob.type === 'image/svg+xml' || /\.svg$/i.test(item.image) ? 'svg' : blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : blob.type === 'image/avif' ? 'avif' : blob.type === 'image/gif' ? 'gif' : 'jpg';
      const name = `assets/memories/${item.id}.${ext}`; entries.push({ name, blob });
      memories.push({ id: item.id, title: item.title, note: item.note, tag: item.tag, category: item.category, image: name, thumbnail: name, ...(item.credit ? { credit: item.credit } : {}) });
      status(`Đang gom ảnh ${i + 1}/${list.length}…`);
    }
    const appearance = { ...content.appearance };
    if (coverFile || appearance.cover) { const blob = coverFile || await (await fetch(appearance.cover)).blob(); const ext = blob.type === 'image/png' ? 'png' : 'jpg'; const name = 'assets/memories/gift-cover.' + ext; entries.push({ name, blob }); appearance.cover = name; }
    return model.content({ ...content, demo100: false, memories, appearance });
  }
  async function saveProject() {
    if (busy) return false; const savedAt = revision; setBusy(true, 'Đang gom project…');
    try {
      const entries = [], data = await buildContent(entries), { config, tracks } = await window.BirthdayMusic.exportSnapshot({ all: true });
      const packed = [];
      for (const track of tracks) { const ext = /\.(mp3|m4a|aac|wav|ogg|flac|webm)$/i.exec(track.fileName)?.[1].toLowerCase(); if (!ext) throw Error('Định dạng bài hát chưa hỗ trợ.'); const blob = track.blob || await (await fetch(track.src)).blob(); const name = `assets/music/${track.id}.${ext}`; entries.push({ name, blob }); const { id, title, fileName } = track; packed.push({ id, title, fileName, src: name, size: blob.size, type: blob.type }); }
      config.tracks = packed;
      entries.push({ name: 'project.json', blob: new Blob([JSON.stringify({ format: 'birthday-ham', version: 2, content: data, music: config })], { type: 'application/json' }) });
      const zip = await window.BirthdayZip.create(entries, p => status(`Đang lưu project… ${Math.round(p.value)}%`));
      const success = await window.BirthdayFiles.save(zip, 'Mon-Qua-Sinh-Nhat.ham');
      if (success) { savedRevision = savedAt; notify('Đã lưu project .ham gồm ảnh, nhạc và nội dung để chỉnh tiếp.'); } else status('Đã hủy lưu; thay đổi vẫn đang ở đây.');
      return success;
    } catch (error) { notify('Chưa lưu được project: ' + error.message); return false; }
    finally { setBusy(false); }
  }
  async function loadProject(file, { confirmChanges = true } = {}) {
    if (busy || !file) return;
    if (confirmChanges && revision !== savedRevision && !confirm('Mở project khác sẽ thay thế các thay đổi chưa lưu. Tiếp tục?')) return;
    stopSlideshow();
    setBusy(true, 'Đang kiểm tra project…'); const created = [];
    try {
      const files = await model.readZip(file), metadata = files.get('project.json');
      if (metadata.size > 3 * 1024 * 1024) throw Error('Nội dung project quá lớn.');
      const raw = JSON.parse(await metadata.text()); if (raw.format !== 'birthday-ham' || raw.version !== 2) throw Error('Phiên bản project không được hỗ trợ.');
      const data = model.content(raw.content), music = window.BirthdayMusicModel.normalize(raw.music);
      if (music.tracks.length !== (raw.music?.tracks || []).length || music.tracks.length > 100) throw Error('Danh sách nhạc không hợp lệ.');
      const requireFile = name => { if (!model.path(name) || !files.has(name)) throw Error('Project thiếu tài nguyên: ' + name); return files.get(name); };
      for (const memory of data.memories) { requireFile(memory.image); if (!/\.(jpg|jpeg|png|webp|gif|avif|svg)$/i.test(memory.image)) throw Error('Định dạng ảnh không hợp lệ.'); }
      if (data.appearance.cover) requireFile(data.appearance.cover);
      for (const track of music.tracks) { requireFile(track.src); if (!/\.(mp3|m4a|aac|wav|ogg|flac|webm)$/i.test(track.src)) throw Error('Định dạng nhạc không hợp lệ.'); }
      if (music.tracks.reduce((sum, t) => sum + requireFile(t.src).size, 0) > 300 * 1024 * 1024) throw Error('Nhạc trong project vượt 300 MB.');
      const typeOf = name => ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml' }[name.split('.').pop().toLowerCase()]);
      const memories = data.memories.map(item => { const file = new File([requireFile(item.image)], item.image.split('/').pop(), { type: typeOf(item.image) }); const image = URL.createObjectURL(file); created.push(image); return { ...item, file, image, thumbnail: image }; });
      const tracks = music.tracks.map(track => ({ ...track, blob: new Blob([requireFile(track.src)], { type: track.type }) }));
      const nextCover = data.appearance.cover ? new File([requireFile(data.appearance.cover)], data.appearance.cover.split('/').pop(), { type: typeOf(data.appearance.cover) }) : null;
      applying = true; await window.BirthdayMusic.importSnapshot({ config: music, tracks });
      if (coverUrl) URL.revokeObjectURL(coverUrl); coverFile = nextCover; coverUrl = nextCover ? URL.createObjectURL(nextCover) : '';
      Object.assign(content, data); content.appearance.cover = ''; window.BirthdayAlbum.replace(memories); applyContent(); fillForm(); renderAlbum(); revision++; savedRevision = revision;
      window.dispatchEvent(new Event('birthday:project-loaded'));
      notify(`Đã mở project: ${data.recipient}, ${memories.length} ảnh, ${tracks.length} bài hát.`);
      created.length = 0;
    } catch (error) { notify('Chưa mở được project: ' + error.message); }
    finally { applying = false; created.forEach(url => URL.revokeObjectURL(url)); setBusy(false); }
  }
  $('#studio-save').onclick = saveProject; $('#studio-load').onclick = () => $('#studio-project-file').click();
  $('#studio-project-file').onchange = async event => { await loadProject(event.target.files[0]); event.target.value = ''; };
  // Photos are decoded and re-encoded on the device; GIFs become a still photo when edited.
  async function optimize(blob, max = 1920, quality = .86) {
    const bitmap = await createImageBitmap(blob); try { if (bitmap.width * bitmap.height > 80e6) throw Error('Ảnh quá lớn để xử lý.'); const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(bitmap.width * ratio)); canvas.height = Math.max(1, Math.round(bitmap.height * ratio)); const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); return await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(Error('Không xử lý được ảnh.')), 'image/jpeg', quality)); } finally { bitmap.close(); }
  }
  async function addPhotos(files) {
    if (busy || !files.length) return; setBusy(true, 'Đang thêm ảnh…'); const additions = []; let failures = 0;
    const old = window.BirthdayAlbum.list(), keep = content.demo100 && !old.some(m => m.file) ? [] : old;
    try { for (const file of Array.from(files).slice(0, 100 - keep.length)) { try { if (file.size > 20 * 1024 * 1024 || !/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) throw Error(); const blob = await optimize(file), optimized = new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }), image = URL.createObjectURL(optimized); additions.push({ id: 'local-' + crypto.randomUUID(), title: file.name.replace(/\.[^.]+$/, ''), note: 'Một khoảnh khắc muốn giữ lại. ♡', tag: 'kỷ niệm của chúng mình', category: 'days', file: optimized, image, thumbnail: image }); } catch { failures++; } status(`Đã đọc ${additions.length} ảnh…`); }
      if (additions.length) { content.demo100 = false; window.BirthdayAlbum.replace([...keep, ...additions]); renderAlbum(); }
      notify(`Đã thêm ${additions.length} ảnh.${failures ? ` Bỏ qua ${failures} tệp không đọc được hoặc vượt 20 MB.` : ''}${files.length > 100 - keep.length ? ' Album tối đa 100 ảnh.' : ''}`);
    } finally { setBusy(false); }
  }
  $('#studio-add-photos').onclick = () => $('#studio-photo-files').click(); $('#studio-photo-files').onchange = async event => { await addPhotos(event.target.files); event.target.value = ''; };
  function reorder(id, before) { const list = window.BirthdayAlbum.list(), from = list.findIndex(m => m.id === id), to = list.findIndex(m => m.id === before); if (from < 0 || to < 0 || from === to) return; const [item] = list.splice(from, 1); list.splice(to, 0, item); content.demo100 = false; window.BirthdayAlbum.replace(list); renderAlbum(); }
  function renderAlbum() {
    const list = window.BirthdayAlbum.list(); $('#studio-album-count').textContent = `${list.length}/100 ảnh`;
    const fragment = document.createDocumentFragment();
    list.forEach((item, index) => {
      const row = document.createElement('article'); row.className = 'studio-photo'; row.draggable = true; row.dataset.id = item.id;
      const image = document.createElement('img'); image.src = item.thumbnail || item.image; image.alt = item.title; image.loading = 'lazy'; image.draggable = false;
      const input = document.createElement('input'); input.value = item.title; input.maxLength = 250; input.setAttribute('aria-label', 'Tên ảnh ' + (index + 1)); input.draggable = false; input.onchange = () => { const updated = window.BirthdayAlbum.list(); updated.find(m => m.id === item.id).title = input.value; content.demo100 = false; window.BirthdayAlbum.replace(updated); };
      const controls = document.createElement('div'); controls.className = 'studio-photo-controls';
      for (const [text, label, action] of [['↑', 'Đưa ảnh lên', () => reorder(item.id, list[index - 1]?.id)], ['↓', 'Đưa ảnh xuống', () => reorder(item.id, list[index + 1]?.id)], ['Chỉnh', 'Cắt xoay và chú thích', () => editPhoto(item.id)], ['×', 'Xóa ảnh', () => { content.demo100 = false; window.BirthdayAlbum.replace(window.BirthdayAlbum.list().filter(m => m.id !== item.id)); renderAlbum(); }]]) { const button = document.createElement('button'); button.textContent = text; button.setAttribute('aria-label', label); button.onclick = action; controls.append(button); }
      row.ondragstart = event => { if (event.target.closest('input,button')) { event.preventDefault(); return; } dragId = item.id; event.dataTransfer.setData('text/plain', item.id); row.classList.add('dragging'); }; row.ondragend = () => { dragId = null; row.classList.remove('dragging'); }; row.ondragover = event => event.preventDefault(); row.ondrop = event => { event.preventDefault(); reorder(dragId, item.id); dragId = null; };
      row.append(image, input, controls); fragment.append(row);
    });
    if (!list.length) { const empty = document.createElement('p'); empty.className = 'studio-empty studio-wide'; empty.textContent = 'Thêm tấm ảnh đầu tiên cho câu chuyện của bạn.'; fragment.append(empty); }
    $('#studio-album').replaceChildren(fragment);
  }
  $('#studio-compress').onclick = async () => {
    if (busy) return; setBusy(true, 'Đang thu gọn album…'); const list = window.BirthdayAlbum.list(), changes = []; let before = 0, after = 0;
    try { for (let i = 0; i < list.length; i++) { const item = list[i], original = await localBlob(item), blob = await optimize(original, 1600, .8); before += original.size; const next = blob.size < original.size ? blob : original; after += next.size; if (next === original) changes.push(item); else { const file = new File([blob], item.id + '.jpg', { type: 'image/jpeg' }), image = URL.createObjectURL(file); changes.push({ ...item, file, image, thumbnail: image }); } status(`Đang giảm dung lượng ${i + 1}/${list.length}…`); }
      content.demo100 = false; window.BirthdayAlbum.replace(changes); renderAlbum(); notify(`Album: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB.`);
    } catch (error) { changes.filter(item => !list.includes(item) && item.image.startsWith('blob:')).forEach(item => URL.revokeObjectURL(item.image)); notify('Chưa thu gọn được: ' + error.message); } finally { setBusy(false); }
  };
  const cropDialog = document.createElement('dialog'); cropDialog.id = 'studio-crop'; cropDialog.className = 'studio-crop'; cropDialog.setAttribute('aria-labelledby', 'crop-title'); cropDialog.innerHTML = `<h2 id="crop-title">Một khung hình vừa ý.</h2><p class="studio-note">Kéo ảnh để chọn vị trí, dùng thanh thu phóng hoặc xoay 90°.</p><canvas id="crop-canvas" width="480" height="480"></canvas><div class="studio-grid"><label>Khung cắt<select id="crop-ratio"><option value="original">Giữ tỉ lệ ảnh</option><option value="1">Vuông 1:1</option><option value="1.333333">Ngang 4:3</option><option value="0.75">Dọc 3:4</option></select></label><label>Thu phóng<input id="crop-zoom" type="range" min="1" max="3" step=".01" value="1"></label><label>Vị trí ngang<input id="crop-x" type="range" min="-1" max="1" step=".01" value="0"></label><label>Vị trí dọc<input id="crop-y" type="range" min="-1" max="1" step=".01" value="0"></label><label>Tên ảnh<input id="crop-name" maxlength="250"></label><label>Nhóm<select id="crop-category"><option value="smiles">Nụ cười</option><option value="days">Ngày xinh xắn</option><option value="cats">Mê mèo</option></select></label></div><label>Chú thích<textarea id="crop-note" rows="3"></textarea></label><div class="studio-actions"><button id="crop-rotate" class="studio-button">↻ Xoay 90°</button><button id="crop-save" class="studio-button primary">Lưu ảnh & chú thích</button><button id="crop-cancel" class="studio-button">Hủy</button></div><p id="crop-status" class="studio-note" role="status"></p>`; document.body.append(cropDialog);
  let cropState;
  async function editPhoto(id) {
    if (busy) return; const item = window.BirthdayAlbum.list().find(m => m.id === id); if (!item) return;
    try { const bitmap = await createImageBitmap(await localBlob(item)); cropState?.bitmap.close(); cropState = { id, bitmap, rotation: 0, zoom: 1, x: 0, y: 0 }; $('#crop-ratio').value = 'original'; for (const key of ['x', 'y']) $('#crop-' + key).value = 0; $('#crop-zoom').value = 1; $('#crop-name').value = item.title; $('#crop-note').value = item.note; $('#crop-category').value = item.category; $('#crop-status').textContent = ''; drawCrop(); cropDialog.showModal(); }
    catch (error) { notify('Chưa mở được ảnh: ' + error.message); }
  }
  function drawCrop(target = $('#crop-canvas'), full = false) {
    const s = cropState; if (!s) return; const rotated = s.rotation % 180 !== 0, width = rotated ? s.bitmap.height : s.bitmap.width, height = rotated ? s.bitmap.width : s.bitmap.height;
    const ratio = $('#crop-ratio').value === 'original' ? width / height : Number($('#crop-ratio').value), edge = full ? 1920 : 480; target.width = Math.round(ratio >= 1 ? edge : edge * ratio); target.height = Math.round(ratio >= 1 ? edge / ratio : edge);
    const scale = Math.max(target.width / width, target.height / height) * s.zoom, dx = s.x * Math.max(0, width * scale - target.width) / 2, dy = s.y * Math.max(0, height * scale - target.height) / 2;
    const ctx = target.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, target.width, target.height); ctx.save(); ctx.translate(target.width / 2 + dx, target.height / 2 + dy); ctx.rotate(s.rotation * Math.PI / 180); ctx.scale(scale, scale); ctx.drawImage(s.bitmap, -s.bitmap.width / 2, -s.bitmap.height / 2); ctx.restore();
  }
  for (const key of ['x', 'y', 'zoom']) $('#crop-' + key).oninput = event => { cropState[key] = Number(event.target.value); drawCrop(); };
  $('#crop-ratio').onchange = () => { cropState.x = cropState.y = 0; $('#crop-x').value = $('#crop-y').value = 0; drawCrop(); }; $('#crop-rotate').onclick = () => { cropState.rotation = (cropState.rotation + 90) % 360; drawCrop(); };
  let pointer;
  $('#crop-canvas').onpointerdown = event => { pointer = { x: event.clientX, y: event.clientY, originX: cropState.x, originY: cropState.y }; event.target.setPointerCapture(event.pointerId); };
  $('#crop-canvas').onpointermove = event => { if (!pointer || !cropState) return; const rect = event.target.getBoundingClientRect(); cropState.x = Math.max(-1, Math.min(1, pointer.originX + (event.clientX - pointer.x) / rect.width * 2)); cropState.y = Math.max(-1, Math.min(1, pointer.originY + (event.clientY - pointer.y) / rect.height * 2)); $('#crop-x').value = cropState.x; $('#crop-y').value = cropState.y; drawCrop(); }; $('#crop-canvas').onpointerup = $('#crop-canvas').onpointercancel = () => { pointer = null; };
  cropDialog.addEventListener('close', () => { cropState?.bitmap.close(); cropState = null; pointer = null; }); $('#crop-cancel').onclick = () => cropDialog.close();
  $('#crop-save').onclick = async () => { if (!cropState) return; const id = cropState.id; $('#crop-save').disabled = true;
    try { const canvas = document.createElement('canvas'); drawCrop(canvas, true); const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .88)); if (!blob) throw Error('Không lưu được ảnh.'); const list = window.BirthdayAlbum.list(), index = list.findIndex(m => m.id === id); const file = new File([blob], id + '.jpg', { type: 'image/jpeg' }), image = URL.createObjectURL(file); list[index] = { ...list[index], image, thumbnail: image, file, title: $('#crop-name').value, note: $('#crop-note').value, category: $('#crop-category').value }; delete list[index].credit; content.demo100 = false; window.BirthdayAlbum.replace(list); renderAlbum(); cropDialog.close(); notify('Đã lưu ảnh và chú thích.'); }
    catch (error) { $('#crop-status').textContent = error.message; } finally { $('#crop-save').disabled = false; }
  };
  $('#studio-cover').onclick = () => $('#studio-cover-file').click(); $('#studio-cover-file').onchange = async event => { const file = event.target.files[0]; if (!file) return; try { if (file.size > 20 * 1048576) throw Error('Ảnh bìa tối đa 20 MB.'); const blob = await optimize(file); if (coverUrl) URL.revokeObjectURL(coverUrl); coverFile = new File([blob], 'gift-cover.jpg', { type: blob.type }); coverUrl = URL.createObjectURL(coverFile); content.appearance.cover = ''; applyContent(); dirty(); } catch (error) { notify(error.message); } finally { event.target.value = ''; } };
  $('#studio-clear-cover').onclick = () => { if (coverUrl) URL.revokeObjectURL(coverUrl); coverUrl = ''; coverFile = null; content.appearance.cover = ''; applyContent(); dirty(); };
  $('#studio-mobile-preview').onclick = async () => {
    if (previewFrame) { previewFrame.remove(); previewFrame = null; $('#studio-preview-shell').hidden = true; return; }
    const shell = $('#studio-preview-shell'); shell.hidden = false; previewFrame = document.createElement('iframe'); previewFrame.title = 'Xem trước món quà trên điện thoại'; previewFrame.src = new URL('index.html?preview=1', document.baseURI).href;
    previewFrame.onload = async () => { const frame = previewFrame; if (!frame) return; try { await frame.contentWindow.BirthdayMusic.ready; if (frame !== previewFrame) return; frame.contentWindow.BirthdayStudio.preview({ content: structuredClone(content), memories: window.BirthdayAlbum.list(), cover: coverUrl || content.appearance.cover, coverFile, scene: window.BirthdayStory?.current }); } catch { status('Không mở được xem trước; hãy thử mở website qua máy chủ.'); } };
    shell.replaceChildren(previewFrame);
  };
  const slideControls = document.createElement('div'); slideControls.id = 'slideshow-controls'; slideControls.className = 'slideshow-controls'; slideControls.hidden = true; slideControls.innerHTML = '<span id="slideshow-label" role="status"></span><button id="slideshow-pause">Tạm dừng</button><button id="slideshow-next">Tiếp →</button><button id="slideshow-stop">Kết thúc</button>'; document.body.append(slideControls);
  const slideLaunch = document.createElement('button'); slideLaunch.id = 'slideshow-start'; slideLaunch.className = 'slideshow-launch'; slideLaunch.textContent = '▷ Trình chiếu'; $('.album-toolbar').append(slideLaunch); slideLaunch.onclick = () => startSlideshow('album');
  function pauseSlideshow() { if (!slideshow || slideshow.paused) return; remaining = Math.max(0, slideDeadline - performance.now()); clearTimeout(slideTimer); slideshow.paused = true; $('#slideshow-pause').textContent = 'Tiếp tục'; notifySlideshow(); }
  function scheduleSlide(ms) { clearTimeout(slideTimer); if (!slideshow || slideshow.paused) return; slideDeadline = performance.now() + ms; slideTimer = setTimeout(nextSlide, ms); }
  function showSlide() {
    if (!slideshow) return; const { mode, index } = slideshow;
    if (mode === 'album') { const list = window.BirthdayAlbum.list(); if (!list.length) { stopSlideshow(); return; } const item = list[index % list.length]; window.BirthdayAlbum.show(item.id); $('#slideshow-label').textContent = `Ảnh ${index % list.length + 1}/${list.length}`; }
    else { const [key, selector, name] = journeyScenes[index]; if (window.BirthdayStory) { if (!window.BirthdayStory.go(key, { source: 'auto', focus: false, history: 'replace' })) { pauseSlideshow(); return; } } else $(selector).scrollIntoView({ behavior: 'instant', block: 'start' }); $('#slideshow-label').textContent = `${index + 1}/${journeyScenes.length} · ${name}`; }
    const ms = (mode === 'album' ? content.appearance.slideSeconds : content.appearance.sceneSeconds[journeyScenes[index][0]]) * 1000; remaining = ms; scheduleSlide(ms);
    notifySlideshow();
  }
  function nextSlide() { if (!slideshow) return; slideshow.index++; const length = slideshow.mode === 'album' ? window.BirthdayAlbum.list().length : journeyScenes.length; if (slideshow.index >= length) { stopSlideshow(); notify('Câu chuyện đã đi hết một vòng. ♡'); return; } showSlide(); }
  function stopSlideshow() { clearTimeout(slideTimer); const album = slideshow?.mode === 'album'; slideshow = null; slideControls.hidden = true; if (album && $('#photo-dialog').open) $('#photo-dialog').close(); notifySlideshow(); }
  function startSlideshow(mode, fromCurrent = false) { if (busy) return; stopSlideshow(); close(); if (mode === 'album' && !window.BirthdayAlbum.list().length) { notify('Hãy thêm ảnh trước khi trình chiếu.'); return; } slideshow = { mode, index: mode === 'journey' && fromCurrent ? window.BirthdayStory?.index || 0 : 0, paused: false }; $('#slideshow-pause').textContent = 'Tạm dừng'; slideControls.hidden = false; showSlide(); }
  $('#slideshow-pause').onclick = () => { if (!slideshow) return; if (!slideshow.paused) pauseSlideshow(); else { slideshow.paused = false; $('#slideshow-pause').textContent = 'Tạm dừng'; scheduleSlide(remaining || 1); notifySlideshow(); } }; $('#slideshow-next').onclick = nextSlide; $('#slideshow-stop').onclick = stopSlideshow;
  $('#studio-start-album').onclick = () => startSlideshow('album'); $('#studio-start-journey').onclick = () => startSlideshow('journey');
  $('#photo-dialog').append(slideControls); // Move outside modal stacking when showing the album.
  function positionSlideControls() { if (slideshow?.mode === 'album') $('#photo-dialog').append(slideControls); else document.body.append(slideControls); }
  // The controls must be inside the top-layer photo dialog, but fixed on the page for a journey.
  const slideObserver = new MutationObserver(() => { if (!slideControls.hidden) positionSlideControls(); }); slideObserver.observe(slideControls, { attributes: true, attributeFilter: ['hidden'] });
  $('#photo-dialog').addEventListener('close', () => { if (slideshow?.mode === 'album' && !$('#photo-dialog').open) stopSlideshow(); });
  for (const selector of ['#next-photo', '#prev-photo']) $(selector).addEventListener('click', () => { if (slideshow?.mode === 'album') pauseSlideshow(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseSlideshow(); });
  window.addEventListener('birthday:story-manual', stopSlideshow);
  window.addEventListener('birthday:album-change', () => { dirty(); if (dialog.open && !dialog.querySelector('[data-panel=album]').hidden) renderAlbum(); }); window.addEventListener('birthday:music-change', dirty);
  window.addEventListener('beforeunload', event => { if (!window.BirthdayDesktop && !previewMode && revision !== savedRevision) { event.preventDefault(); event.returnValue = ''; } });
  document.addEventListener('keydown', event => { if (!event.shiftKey && (event.ctrlKey || event.metaKey) && ['s', 'o'].includes(event.key.toLowerCase())) { event.preventDefault(); if (event.key.toLowerCase() === 's') saveProject(); else { open('project'); $('#studio-project-file').click(); } } });
  window.BirthdayDesktop?.onCommand(async command => { if (command === 'save' || command === 'save-close') { const result = await saveProject(); if (result && command === 'save-close') window.BirthdayDesktop.closeAfterSave(); } else if (command === 'open') { open('project'); $('#studio-project-file').click(); } else if (command === 'edit') open(); else if (command === 'export') { close(); $('#music-settings').click(); } });
  window.BirthdayStudio = {
    open, saveProject, loadProject, buildContent, apply: applyContent, get dirty() { return revision !== savedRevision; },
    preview(data) { applying = true; Object.assign(content, data.content); coverUrl = data.coverFile ? URL.createObjectURL(data.coverFile) : data.cover; const memories = data.memories.map(item => { if (!item.file) return item; const image = URL.createObjectURL(item.file); return { ...item, image, thumbnail: image }; }); window.BirthdayAlbum.replace(memories); applyContent(); if (data.scene) window.BirthdayStory?.go(data.scene, { source: 'preview', focus: false, history: false }); applying = false; },
    get journeyState() { return slideshow?.mode === 'journey' ? { paused: slideshow.paused } : null; },
    pauseJourney() { if (slideshow?.mode === 'journey') pauseSlideshow(); },
    stopJourney() { if (slideshow?.mode === 'journey') stopSlideshow(); },
    toggleJourney() { if (slideshow?.mode === 'journey') $('#slideshow-pause').click(); else startSlideshow('journey', true); },
    setExportBusy(value) { setBusy(value); },
    get state() { return { content, coverFile, revision, savedRevision, busy }; }
  };
  if (previewMode) { launch.hidden = true; themeLaunch.hidden = true; $('#music-settings').hidden = true; $('#photo-music-settings').hidden = true; }
  fillForm(); applyContent(); updateDirty();
})();
