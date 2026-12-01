(() => {
  'use strict';
  const $ = selector => document.querySelector(selector), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [
    { id: 'hero', selector: '.hero', name: 'Lời chào', hint: 'Một món quà đang chờ cậu mở.' },
    { id: 'memories', selector: '#memories', name: 'Hộp kỷ niệm', hint: 'Chạm một bức ảnh để mở câu chuyện bên trong.' },
    { id: 'bouquet', selector: '#bouquet', name: 'Bó hoa' },
    { id: 'wish', selector: '#wish', name: 'Một điều ước', hint: 'Dành một chút thời gian để ước, rồi thổi nến nhé.' },
    { id: 'letter', selector: '#letter', name: 'Lá thư', hint: 'Có những điều muốn dành riêng cho cậu.' },
    { id: 'hug', selector: '.hug-section', name: 'Một cái ôm', hint: 'Một chiếc mèo đang dang tay chờ cậu.' },
    { id: 'journey', selector: '#journey', name: 'Hành trình' },
    { id: 'summit', selector: '#summit', name: 'Đỉnh núi' }
  ];
  let index = -1, sceneTransition, gesture;
  const main = $('#main'); document.body.classList.add('story-mode');
  const curtain = document.createElement('div');
  curtain.className = 'story-transition';
  curtain.hidden = true;
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<div class="story-transition-wash"></div><div class="story-transition-sparkles">' + '<i></i>'.repeat(8) + '</div>';
  main.append(curtain);
  const wash = curtain.firstElementChild;
  const sparkles = [...curtain.lastElementChild.children];
  const tools = document.createElement('div'); tools.className = 'story-tools'; tools.setAttribute('aria-label', 'Chỉnh món quà');
  tools.append($('#studio-open'), $('#theme-settings'), $('#share-open')); $('.site-header').insertBefore(tools, $('.music-header-controls'));
  const navigation = document.createElement('nav'); navigation.className = 'story-nav'; navigation.id = 'story-navigation'; navigation.setAttribute('aria-label', 'Đi qua các cảnh');
  navigation.innerHTML = '<div class="story-chapter"><span id="story-counter"></span><strong id="story-name"></strong><p id="story-hint"></p></div><ol id="story-steps" class="story-steps"></ol><div class="story-actions"><button id="story-auto" class="story-auto" type="button"></button><button id="story-stop" class="story-stop" type="button" hidden>Dừng tự chuyển</button><button id="story-prev" class="story-prev" type="button" aria-label="Quay lại"><span aria-hidden="true">←</span><span class="story-button-text" aria-hidden="true"> Quay lại</span></button><button id="story-next" class="story-next" type="button"></button></div><span id="story-live" class="story-sr" role="status" aria-live="polite" aria-atomic="true"></span>';
  main.after(navigation);
  for (const [i, chapter] of chapters.entries()) {
    const section = $(chapter.selector); chapter.section = section; section.classList.add('story-scene'); section.dataset.storyId = chapter.id; section.hidden = true; section.inert = true; section.tabIndex = -1;
    const item = document.createElement('li'), button = document.createElement('button'); button.type = 'button'; button.dataset.chapter = chapter.id; button.setAttribute('aria-label', `Cảnh ${i + 1}: ${chapter.name}`); button.textContent = String(i + 1).padStart(2, '0'); button.onclick = () => go(chapter.id, { source: 'manual' }); item.append(button); $('#story-steps').append(item);
  }
  // Chữ phụ của nút nằm trong span riêng để điện thoại ẩn đi, nhãn đầy đủ vẫn còn cho trình đọc màn hình.
  function setLabel(button, [main, extra, icon], extraClass = 'story-button-text') {
    const extraNode = document.createElement('span'), iconNode = document.createElement('span');
    extraNode.className = extraClass; extraNode.textContent = extra; iconNode.setAttribute('aria-hidden', 'true'); iconNode.textContent = icon;
    button.replaceChildren(document.createTextNode(main), extraNode, iconNode);
    button.setAttribute('aria-label', (main + extra).trim());
  }
  function modalOpen() { return !!document.querySelector('dialog[open]'); }
  function announce() {
    const chapter = chapters[index]; $('#story-counter').textContent = `CẢNH ${index + 1} / ${chapters.length}`; $('#story-name').textContent = chapter.name;
    const hint = $('#story-hint');
    hint.textContent = chapter.hint ?? '';
    hint.hidden = !chapter.hint;
    $('#story-prev').disabled = index === 0;
    const last = index === chapters.length - 1;
    setLabel($('#story-next'), last ? ['Xem lại', ' từ đầu', ' ↺'] : ['Tiếp', ': ' + chapters[index + 1].name, ' →'], 'story-next-name');
    for (const [i, button] of [...$('#story-steps').querySelectorAll('button')].entries()) { if (i === index) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current'); button.classList.toggle('is-visited', i < index); }
    $('#story-live').textContent = `Cảnh ${index + 1} trên ${chapters.length}: ${chapter.name}`;
    document.body.dataset.storyScene = chapter.id;
    for (const link of $('.site-header nav').querySelectorAll('a')) { if (link.hash === '#' + chapter.id) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); }
  }
  function stopSceneTransition() {
    sceneTransition?.forEach(animation => animation.cancel());
    sceneTransition = undefined;
    curtain.hidden = true;
  }

  function animateScene(chapter, direction) {
    const mode = document.body.dataset.transition;
    if (mode === 'none' || !chapter.section.animate) return;
    const effects = [];
    const easing = 'cubic-bezier(.2,.76,.25,1)';
    const animate = (target, frames, duration, options) => {
      effects.push(target.animate(frames, { duration, easing, ...options }));
    };

    if (reduced.matches) {
      animate(chapter.section, [{ opacity: .76 }, { opacity: 1 }], 160);
    } else if (mode === 'slide') {
      animate(chapter.section, [
        { opacity: .12, transform: `translateX(${direction * 45}px)` },
        { opacity: 1, transform: 'translateX(0)' }
      ], 480);
    } else {
      curtain.dataset.scene = chapter.id;
      curtain.dataset.direction = direction > 0 ? 'forward' : 'backward';
      curtain.style.setProperty('--story-travel', direction);
      curtain.hidden = false;

      animate(chapter.section, [
        { opacity: .34, transform: `translateX(${direction * 18}px) scale(.99)` },
        { opacity: 1, transform: 'translateX(0) scale(1)' }
      ], 540);
      animate(wash, [
        { opacity: .4, transform: `translateX(${direction * 24}%) scale(1.24)` },
        { opacity: .83, offset: .24, transform: 'translateX(0) scale(1.3)' },
        { opacity: 0, transform: `translateX(${direction * -26}%) scale(1.48)` }
      ], 660);
      for (const [i, sparkle] of sparkles.entries()) {
        animate(sparkle, [
          { opacity: 0, transform: 'translate(0, 0) scale(.45)' },
          { opacity: .92, offset: .23, transform: 'translate(calc(var(--drift-x) * .27 * var(--story-travel)), calc(var(--drift-y) * .27)) rotate(calc(var(--sparkle-rotation) * .4)) scale(1.08)' },
          { opacity: 0, transform: 'translate(calc(var(--drift-x) * var(--story-travel)), var(--drift-y)) rotate(var(--sparkle-rotation)) scale(.8)' }
        ], 560, { delay: 24 + (i % 4) * 29, fill: 'backwards' });
      }
    }
    sceneTransition = effects;
    Promise.allSettled(effects.map(animation => animation.finished)).then(() => {
      if (sceneTransition !== effects) return;
      curtain.hidden = true;
      sceneTransition = undefined;
    });
  }

  reduced.addEventListener('change', stopSceneTransition);

  function go(id, { source = 'manual', focus = true, history: record = true, allowDuringDialog = false, restart = false } = {}) {
    const next = chapters.findIndex(chapter => chapter.id === id);
    if (next < 0 || (modalOpen() && !allowDuringDialog)) return false;
    if (source === 'manual' || source === 'history') window.dispatchEvent(new Event('birthday:story-manual'));
    if (next === index) return true;
    stopSceneTransition();
    const previous = index, direction = restart || next > index ? 1 : -1;
    for (const chapter of chapters) { chapter.section.hidden = true; chapter.section.inert = true; chapter.section.classList.remove('is-current'); }
    index = next; const chapter = chapters[index], section = chapter.section;
    section.hidden = false; section.inert = false; section.classList.add('is-current');
    if (chapter.resetScroll) { section.scrollTo({ top: 0, left: 0, behavior: 'instant' }); chapter.resetScroll = false; }
    announce();
    if (record) { try { const url = new URL(location.href); url.hash = chapter.id === 'hero' ? '' : chapter.id; window.history[record === 'replace' ? 'replaceState' : 'pushState']({ scene: chapter.id }, '', url); } catch { /* Navigation still works when a viewer restricts history. */ } }
    if (previous >= 0) animateScene(chapter, direction);
    if (focus) section.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent('birthday:scene-change', { detail: { id: chapter.id, index, source } }));
    return true;
  }
  function resetScroll() { for (const chapter of chapters) { chapter.resetScroll = true; if (!chapter.section.hidden) { chapter.section.scrollTo({ top: 0, left: 0, behavior: 'instant' }); chapter.resetScroll = false; } } }
  function manualNext(delta) { const restart = delta > 0 && index === chapters.length - 1; const target = restart ? 0 : index + delta; if (restart) resetScroll(); if (target >= 0 && target < chapters.length) go(chapters[target].id, { restart }); }
  $('#story-prev').onclick = () => manualNext(-1); $('#story-next').onclick = () => manualNext(1);
  function syncAuto() { const state = window.BirthdayStudio.journeyState; const [icon, text] = state ? state.paused ? ['▶', 'Tiếp tục'] : ['Ⅱ', 'Tạm dừng'] : ['▷', 'Tự chuyển']; const button = $('#story-auto'), iconNode = document.createElement('span'), textNode = document.createElement('span'); iconNode.setAttribute('aria-hidden', 'true'); iconNode.textContent = icon; textNode.className = 'story-button-text'; textNode.textContent = ' ' + text; button.replaceChildren(iconNode, textNode); button.setAttribute('aria-label', text); $('#story-auto').setAttribute('aria-pressed', String(!!state && !state.paused)); $('#story-stop').hidden = !state; navigation.classList.toggle('is-auto', !!state); }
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
  main.addEventListener('touchstart', event => { if (modalOpen() || event.touches.length !== 1 || event.target.closest('button,a,input,textarea,select,.journey-jumps')) { gesture = null; return; } gesture = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }, { passive: true });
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
