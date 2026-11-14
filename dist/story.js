(() => {
  'use strict';
  const $ = selector => document.querySelector(selector), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [
    { id: 'hero', selector: '.hero', name: 'Lời chào', hint: 'Một món quà đang chờ cậu mở.' },
    { id: 'memories', selector: '#memories', name: 'Hộp kỷ niệm', hint: 'Chạm một bức ảnh để mở câu chuyện bên trong.' },
    { id: 'bouquet', selector: '#bouquet', name: 'Bó hoa', hint: 'Trái tim hạt sáng đập theo nhịp rồi nở thành bó hoa dành cho cậu.' },
    { id: 'wish', selector: '#wish', name: 'Một điều ước', hint: 'Dành một chút thời gian để ước, rồi thổi nến nhé.' },
    { id: 'letter', selector: '#letter', name: 'Lá thư', hint: 'Có những điều muốn dành riêng cho cậu.' },
    { id: 'hug', selector: '.hug-section', name: 'Một cái ôm', hint: 'Câu chuyện khép lại, những điều dịu dàng ở lại.' }
  ];
  let index = -1, transition, gesture;
  const main = $('#main'); document.body.classList.add('story-mode');
  const tools = document.createElement('div'); tools.className = 'story-tools'; tools.setAttribute('aria-label', 'Chỉnh món quà');
  tools.append($('#studio-open'), $('#theme-settings'), $('#share-open')); $('.site-header').insertBefore(tools, $('.music-header-controls'));
  const navigation = document.createElement('nav'); navigation.className = 'story-nav'; navigation.id = 'story-navigation'; navigation.setAttribute('aria-label', 'Đi qua các cảnh');
  navigation.innerHTML = '<div class="story-chapter"><span id="story-counter"></span><strong id="story-name"></strong><p id="story-hint"></p></div><ol id="story-steps" class="story-steps"></ol><div class="story-actions"><button id="story-auto" class="story-auto" type="button">▷ Tự chuyển</button><button id="story-stop" class="story-stop" type="button" hidden>Dừng tự chuyển</button><button id="story-prev" class="story-prev" type="button">← Quay lại</button><button id="story-next" class="story-next" type="button"></button></div><span id="story-live" class="story-sr" role="status" aria-live="polite" aria-atomic="true"></span>';
  main.after(navigation);
  for (const [i, chapter] of chapters.entries()) {
    const section = $(chapter.selector); chapter.section = section; section.classList.add('story-scene'); section.dataset.storyId = chapter.id; section.hidden = true; section.inert = true; section.tabIndex = -1;
    const item = document.createElement('li'), button = document.createElement('button'); button.type = 'button'; button.dataset.chapter = chapter.id; button.setAttribute('aria-label', `Cảnh ${i + 1}: ${chapter.name}`); button.textContent = String(i + 1).padStart(2, '0'); button.onclick = () => go(chapter.id, { source: 'manual' }); item.append(button); $('#story-steps').append(item);
  }
  const endArt = document.createElement('img'); endArt.className = 'story-ending-cat'; endArt.src = 'assets/cat-letter.svg'; endArt.alt = ''; endArt.width = 240; endArt.height = 220; $('.hug-section').prepend(endArt);
  function modalOpen() { return !!document.querySelector('dialog[open]'); }
  function announce() {
    const chapter = chapters[index]; $('#story-counter').textContent = `CẢNH ${index + 1} / ${chapters.length}`; $('#story-name').textContent = chapter.name; $('#story-hint').textContent = chapter.hint;
    $('#story-prev').disabled = index === 0; $('#story-next').textContent = index === chapters.length - 1 ? 'Xem lại từ đầu ↺' : 'Tiếp: ' + chapters[index + 1].name + ' →';
    for (const [i, button] of [...$('#story-steps').querySelectorAll('button')].entries()) { if (i === index) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current'); button.classList.toggle('is-visited', i < index); }
    $('#story-live').textContent = `Cảnh ${index + 1} trên ${chapters.length}: ${chapter.name}`;
    document.body.dataset.storyScene = chapter.id;
    for (const link of $('.site-header nav').querySelectorAll('a')) { if (link.hash === '#' + chapter.id) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); }
  }
  function go(id, { source = 'manual', focus = true, history: record = true, allowDuringDialog = false } = {}) {
    const next = chapters.findIndex(chapter => chapter.id === id);
    if (next < 0 || (modalOpen() && !allowDuringDialog)) return false;
    if (source === 'manual' || source === 'history') window.dispatchEvent(new Event('birthday:story-manual'));
    if (next === index) return true;
    transition?.cancel(); const previous = index, direction = next >= index ? 1 : -1;
    for (const chapter of chapters) { chapter.section.hidden = true; chapter.section.inert = true; chapter.section.classList.remove('is-current'); }
    index = next; const chapter = chapters[index], section = chapter.section;
    section.hidden = false; section.inert = false; section.classList.add('is-current');
    if (chapter.resetScroll) { section.scrollTo({ top: 0, left: 0, behavior: 'instant' }); chapter.resetScroll = false; }
    announce();
    if (record) { try { const url = new URL(location.href); url.hash = chapter.id === 'hero' ? '' : chapter.id; window.history[record === 'replace' ? 'replaceState' : 'pushState']({ scene: chapter.id }, '', url); } catch { /* Navigation still works when a viewer restricts history. */ } }
    if (!reduced.matches && document.body.dataset.transition !== 'none' && previous >= 0) {
      const slide = document.body.dataset.transition === 'slide';
      transition = section.animate([{ opacity: 0, transform: slide ? `translateX(${direction * 45}px)` : 'translateY(12px)' }, { opacity: 1, transform: 'translate(0)' }], { duration: slide ? 480 : 380, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    if (focus) section.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent('birthday:scene-change', { detail: { id: chapter.id, index, source } }));
    return true;
  }
  function resetScroll() { for (const chapter of chapters) { chapter.resetScroll = true; if (!chapter.section.hidden) { chapter.section.scrollTo({ top: 0, left: 0, behavior: 'instant' }); chapter.resetScroll = false; } } }
  function manualNext(delta) { const restart = delta > 0 && index === chapters.length - 1; const target = restart ? 0 : index + delta; if (restart) resetScroll(); if (target >= 0 && target < chapters.length) go(chapters[target].id); }
  $('#story-prev').onclick = () => manualNext(-1); $('#story-next').onclick = () => manualNext(1);
  function syncAuto() { const state = window.BirthdayStudio.journeyState; $('#story-auto').textContent = state ? state.paused ? '▶ Tiếp tục' : 'Ⅱ Tạm dừng' : '▷ Tự chuyển'; $('#story-auto').setAttribute('aria-pressed', String(!!state && !state.paused)); $('#story-stop').hidden = !state; navigation.classList.toggle('is-auto', !!state); }
  $('#story-auto').onclick = () => { window.BirthdayStudio.toggleJourney(); syncAuto(); };
  $('#story-stop').onclick = () => window.BirthdayStudio.stopJourney();
  window.addEventListener('birthday:slideshow-state', syncAuto);
  document.addEventListener('click', event => {
    const link = event.target.closest('a'); if (!link) return;
    const href = link.getAttribute('href');
    if (!href?.startsWith('#')) return;
    if (href === '#main') { event.preventDefault(); chapters[index].section.focus({ preventScroll: true }); return; }
    const id = href === '#' ? 'hero' : href.slice(1);
    if (chapters.some(chapter => chapter.id === id)) { event.preventDefault(); go(id); }
  });
  document.addEventListener('keydown', event => {
    if (modalOpen() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.target.closest('input,textarea,select,[contenteditable=true]')) return;
    if (['ArrowRight', 'ArrowLeft'].includes(event.key)) { event.preventDefault(); manualNext(event.key === 'ArrowRight' ? 1 : -1); }
  });
  main.addEventListener('touchstart', event => { if (modalOpen() || event.touches.length !== 1 || event.target.closest('button,a,input,textarea,select')) { gesture = null; return; } gesture = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }, { passive: true });
  main.addEventListener('touchend', event => { if (!gesture || modalOpen()) return; const touch = event.changedTouches[0], dx = touch.clientX - gesture.x, dy = touch.clientY - gesture.y; gesture = null; if (Math.abs(dx) > 80 && Math.abs(dy) < 55) manualNext(dx < 0 ? 1 : -1); }, { passive: true });
  main.addEventListener('touchcancel', () => { gesture = null; }, { passive: true });
  const fromHash = () => { const id = location.hash.slice(1); go(chapters.some(c => c.id === id) ? id : 'hero', { source: 'history', history: false, focus: false }); };
  window.addEventListener('popstate', fromHash); window.addEventListener('hashchange', fromHash);
  window.addEventListener('birthday:project-loaded', () => { resetScroll(); go('hero', { source: 'project', focus: false, allowDuringDialog: true }); });
  const modalObserver = new MutationObserver(() => { if (modalOpen()) window.BirthdayStudio.pauseJourney(); });
  for (const dialog of document.querySelectorAll('dialog')) modalObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  window.BirthdayStory = { go, next: () => manualNext(1), previous: () => manualNext(-1), get current() { return chapters[index]?.id || 'hero'; }, get index() { return Math.max(index, 0); }, chapters: chapters.map(({ id, name }) => ({ id, name })) };
  fromHash(); syncAuto(); document.body.dataset.storyReady = 'true';
})();
