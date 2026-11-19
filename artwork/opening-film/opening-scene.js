(() => {
  'use strict';

  const overlay = document.getElementById('opening-cutscene');
  const visual = overlay?.querySelector('.opening-visual');
  const caption = document.getElementById('opening-caption');
  const skipButton = document.getElementById('opening-skip');
  const replayButton = document.getElementById('opening-replay');
  if (!overlay || !visual || !caption || !skipButton) return;

  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 13_200;
  const captions = [
    [0, 'Có một lời nhắn đang trôi tới...'],
    [3900, 'Sóng đưa chiếc chai vào bờ.'],
    [6250, 'Một cô gái trông thấy nó.'],
    [9100, 'Trong chai có một cuộn thư nhỏ...'],
    [11_000, 'Cùng mở ra nhé ♡']
  ];
  let state = 'idle';
  let elapsed = 0;
  let lastFrame = 0;
  let frame = 0;
  let closeTimer = 0;
  let captionIndex = -1;
  let inertBefore = [];
  let timelineAnimation = null;

  visual.innerHTML = `
    <div class="opening-sky-glow"></div>
    <div class="opening-wave opening-wave-back"></div>
    <div class="opening-wave opening-wave-front"></div>
    <div class="opening-bottle">
      <svg viewBox="0 0 108 196" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="opening-glass" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stop-color="#f1fbf6" stop-opacity=".56"/>
            <stop offset=".47" stop-color="#a9dce2" stop-opacity=".16"/>
            <stop offset="1" stop-color="#85c7cf" stop-opacity=".42"/>
          </linearGradient>
          <linearGradient id="opening-paper" x1="0" x2="1">
            <stop offset="0" stop-color="#d0a97c"/>
            <stop offset=".25" stop-color="#fff1d6"/>
            <stop offset=".73" stop-color="#f6dab4"/>
            <stop offset="1" stop-color="#c99e6c"/>
          </linearGradient>
        </defs>
        <path d="M39 25h30v24c0 7 7 13 13 19 7 7 12 17 12 30v68c0 12-9 22-21 22H35c-12 0-21-10-21-22V98c0-13 5-23 12-30 6-6 13-12 13-19Z" fill="url(#opening-glass)" stroke="#6da8b0" stroke-opacity=".7" stroke-width="2.3"/>
        <path d="M22 101c3-13 13-23 23-30M23 151v14c0 8 5 14 13 16" fill="none" stroke="#fff" stroke-opacity=".52" stroke-linecap="round" stroke-width="2.5"/>
        <path d="M40 20h28v36H40Z" fill="#a1d0d3" fill-opacity=".62" stroke="#6b9fa4" stroke-opacity=".9" stroke-width="3.6"/>
        <path d="M46 25v25" stroke="#f6fffa" stroke-opacity=".55" stroke-width="2"/>
        <g class="opening-bottle-note">
          <rect x="34" y="79" width="40" height="77" rx="17" fill="url(#opening-paper)" stroke="#e5c49b" stroke-width="3"/>
          <path d="M43 89h22M43 98h18M43 137h20" stroke="#b48768" stroke-opacity=".6" stroke-width="2"/>
          <path d="M53 115c-4-6-11 0-5 6l7 6 7-6c6-6-1-12-5-6l-2 2Z" fill="#d683a3"/>
          <path d="M36 134h36" stroke="#c3768f" stroke-width="6"/>
        </g>
        <path d="M34 169c5 6 12 8 20 8h25" fill="none" stroke="#fff" stroke-opacity=".42" stroke-linecap="round" stroke-width="3"/>
        <g class="opening-cork">
          <path d="M37 14c0-4 4-7 8-7h19c4 0 8 3 8 7l-3 19H40Z" fill="#bc8052" stroke="#774f36" stroke-width="3"/>
          <path d="M42 13h23M45 20h18" stroke="#eac196" stroke-opacity=".7" stroke-width="2"/>
        </g>
      </svg>
    </div>
    <div class="opening-girl-shadow"></div>
    <img class="opening-girl" src="assets/cutscene/girl.webp" data-fallback-src="assets/cutscene/girl.png" alt="" draggable="false" decoding="async">
    <img class="opening-girl-step" src="assets/cutscene/girl-step-alt.webp" data-fallback-src="assets/cutscene/girl-step-alt.png" alt="" draggable="false" decoding="async">
    <img class="opening-girl-pick" src="assets/cutscene/girl-pick.webp" data-fallback-src="assets/cutscene/girl-pick.png" alt="" draggable="false" decoding="async">
    <img class="opening-girl-hold" src="assets/cutscene/girl-hold.webp" data-fallback-src="assets/cutscene/girl-hold.png" alt="" draggable="false" decoding="async">
    <div class="opening-letter"><span class="opening-letter-curl opening-letter-curl-left"></span><span class="opening-letter-face"><span class="opening-letter-heart">♡</span><span>Dành cho cậu</span></span><span class="opening-letter-curl opening-letter-curl-right"></span></div>
    <div class="opening-foam opening-foam-one"></div>
    <div class="opening-foam opening-foam-two"></div>
    <div class="opening-sparkles">✦ <span>✧</span> ✦</div>
  `;

  const girl = visual.querySelector('.opening-girl');
  const girlStep = visual.querySelector('.opening-girl-step');
  const girlPick = visual.querySelector('.opening-girl-pick');
  const girlHold = visual.querySelector('.opening-girl-hold');
  const bottle = visual.querySelector('.opening-bottle');
  function fallbackImage(image, missingClass) {
    const fallback = image.dataset.fallbackSrc;
    if (fallback && image.getAttribute('src') !== fallback) image.src = fallback;
    else overlay.classList.add(missingClass);
  }
  girl.addEventListener('error', () => fallbackImage(girl, 'opening-girl-missing'));
  girlStep.addEventListener('error', () => fallbackImage(girlStep, 'opening-step-missing'));
  girlPick.addEventListener('error', () => fallbackImage(girlPick, 'opening-pick-missing'));
  girlHold.addEventListener('error', () => fallbackImage(girlHold, 'opening-hold-missing'));
  const shore = new Image();
  shore.onerror = () => overlay.classList.add('opening-shore-png');
  shore.src = 'assets/cutscene/shore.webp';

  function lockPage(lock) {
    if (lock) {
      inertBefore = [document.querySelector('.site-header'), document.getElementById('main'), document.getElementById('story-navigation')]
        .filter(Boolean).map(element => [element, element.inert]);
      for (const [element] of inertBefore) element.inert = true;
    } else {
      for (const [element, previous] of inertBefore) element.inert = previous;
      inertBefore = [];
    }
  }

  function updateCaption() {
    let next = 0;
    for (let i = 1; i < captions.length; i++) if (elapsed >= captions[i][0]) next = i;
    if (next !== captionIndex) {
      captionIndex = next;
      caption.textContent = captions[next][1];
    }
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    overlay.classList.add('is-paused');
  }

  function tick(now) {
    frame = 0;
    if (state !== 'playing' || document.hidden) return;
    if (!timelineAnimation) timelineAnimation = bottle.getAnimations().find(animation => animation.animationName === 'opening-bottle-voyage');
    if (timelineAnimation && typeof timelineAnimation.currentTime === 'number') elapsed = timelineAnimation.currentTime;
    else if (lastFrame) elapsed += Math.max(0, now - lastFrame);
    lastFrame = now;
    updateCaption();
    if (elapsed >= duration) { finish(); return; }
    frame = requestAnimationFrame(tick);
  }

  function conceal() {
    clearTimeout(closeTimer);
    closeTimer = 0;
    root.classList.remove('opening-pending');
    overlay.classList.remove('is-playing', 'is-paused', 'is-finishing', 'is-reduced');
    lockPage(false);
    state = 'done';
    document.dispatchEvent(new CustomEvent('birthday:opening-end'));
    const hero = document.getElementById('hero-title');
    if (hero && document.hasFocus()) {
      hero.tabIndex = -1;
      hero.focus({ preventScroll: true });
    }
  }

  function leave(animate = true) {
    if (state !== 'playing' && state !== 'reduced') return;
    pause();
    state = 'finishing';
    overlay.classList.add('is-finishing');
    closeTimer = setTimeout(conceal, animate && !reducedMotion.matches ? 650 : 0);
  }

  function finish() { leave(true); }
  function skip() { leave(false); }

  function play() {
    if (window.top !== window.self) return;
    clearTimeout(closeTimer);
    closeTimer = 0;
    if (state === 'playing' || state === 'reduced') return;
    if (state === 'finishing') conceal();
    window.BirthdayStudio?.stopJourney?.();
    window.BirthdayStory?.go('hero', { source: 'opening', focus: false, history: 'replace' });
    root.classList.add('opening-pending');
    overlay.classList.remove('is-playing', 'is-paused', 'is-finishing', 'is-reduced');
    lockPage(true);
    elapsed = 0;
    lastFrame = 0;
    timelineAnimation = null;
    captionIndex = -1;
    updateCaption();
    if (reducedMotion.matches) {
      state = 'reduced';
      overlay.classList.add('is-reduced');
      caption.textContent = 'Một chai thư đã cập bờ. Cùng mở món quà nhé ♡';
      skipButton.textContent = 'Mở món quà';
    } else {
      state = 'playing';
      skipButton.textContent = 'Bỏ qua đoạn mở đầu';
      // Reflow restarts all timeline animations for a replay.
      void overlay.offsetWidth;
      overlay.classList.add('is-playing');
      if (document.hidden) pause();
      else frame = requestAnimationFrame(tick);
    }
    skipButton.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('birthday:opening-start'));
  }

  skipButton.addEventListener('click', skip);
  replayButton?.addEventListener('click', play);
  if (window.top !== window.self && replayButton) replayButton.hidden = true;
  document.addEventListener('keydown', event => {
    if (state !== 'playing' && state !== 'reduced') return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); skip(); }
    else if (event.key === 'Tab') { event.preventDefault(); event.stopImmediatePropagation(); skipButton.focus({ preventScroll: true }); }
    else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); event.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (state !== 'playing') return;
    if (document.hidden) pause();
    else { overlay.classList.remove('is-paused'); lastFrame = 0; frame = requestAnimationFrame(tick); }
  });
  window.addEventListener('birthday:scene-change', event => {
    if (event.detail?.id !== 'hero' && (state === 'playing' || state === 'reduced')) skip();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && state === 'playing') {
      pause();
      state = 'reduced';
      overlay.classList.remove('is-playing');
      overlay.classList.add('is-reduced');
      caption.textContent = 'Một chai thư đã cập bờ. Cùng mở món quà nhé ♡';
      skipButton.textContent = 'Mở món quà';
    }
  });

  window.BirthdayOpening = {
    replay: play,
    skip,
    get state() { return state; },
    get elapsed() { return elapsed; },
    get ready() { return true; }
  };

  if (root.classList.contains('opening-pending') && !location.hash && window.top === window.self) play();
  else root.classList.remove('opening-pending');
})();
