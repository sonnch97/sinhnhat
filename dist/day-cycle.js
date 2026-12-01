// Bầu trời đổi theo một ngày, tắt đèn thổi nến và cái ôm.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!body.classList.contains('story-mode')) return;

  /* ---------- Bầu trời, cánh hoa, sao, nét vẽ tay và vân giấy ---------- */
  const scenes = ['hero', 'memories', 'bouquet', 'wish', 'letter', 'hug', 'journey'];
  const nightScenes = new Set(['letter', 'hug']);
  const petals = Array.from({ length: 9 }, (_, i) => `<i class="petal" style="--x:${[6, 17, 29, 41, 53, 64, 76, 87, 95][i]}%;--d:${[19, 24, 17, 22, 26, 18, 23, 20, 25][i]}s;--delay:${-i * 2.7}s;--drift:${[40, -30, 55, -45, 30, -50, 45, -25, 35][i]}px"></i>`).join('');
  const stars = Array.from({ length: 22 }, (_, i) => `<i class="star" style="--x:${(i * 37 + 11) % 97}%;--y:${(i * 53 + 7) % 72}%;--d:${2.4 + (i % 5) * .7}s;--delay:${-(i % 7) * .6}s;--s:${i % 4 ? 2 : 3}px"></i>`).join('');
  const doodles = `
    <svg class="doodle doodle-sun" viewBox="0 0 80 80"><path d="M40 23c10 0 17 7 17 17s-7 17-17 17-17-8-17-17c0-8 6-16 16-17"/><path d="M40 5v9M40 66v9M5 40h9M66 40h9M15 15l6 6M59 59l6 6M65 15l-6 6M15 65l6-6"/></svg>
    <svg class="doodle doodle-heart" viewBox="0 0 80 80"><path d="M38 66S11 49 11 30c0-9 7-15 15-15 6 0 10 4 12 9 3-5 7-9 13-9 8 0 15 6 15 15 0 19-28 36-28 36"/><path d="M68 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>
    <svg class="doodle doodle-stars" viewBox="0 0 80 80"><path d="M22 14l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><path d="M56 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M30 62l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></svg>
    <svg class="doodle doodle-moon" viewBox="0 0 80 80"><path d="M50 10a28 28 0 1 0 20 40c-15 6-33-4-34-21-1-8 5-16 14-19z"/><path d="M14 16l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></svg>
    <svg class="doodle doodle-sunrise" viewBox="0 0 80 80"><path d="M6 54h68"/><path d="M20 54a20 20 0 0 1 40 0"/><path d="M40 22v7M18 32l5 5M62 32l-5 5"/><path d="M12 14c3-3 7-3 9 0 2-3 6-3 9 0M48 10c2-2 5-2 7 0 2-2 5-2 7 0"/></svg>`;
  const sky = document.createElement('div');
  sky.className = 'day-sky';
  sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = scenes.map(id => `<div class="sky sky-${id}"></div>`).join('') + '<div class="sky sky-wish-dark"></div><div class="sky sky-hug-warm"></div>' + `<div class="sky-doodles">${doodles}</div><div class="sky-petals">${petals}</div><div class="sky-stars">${stars}</div><div class="sky-grain"></div>`;
  body.prepend(sky);

  /* ---------- Tắt đèn thổi nến ---------- */
  const cake = $('#cake-art');
  let dimTimer;
  const candlesLit = () => !!cake && !cake.classList.contains('blown');
  function setDim(on) { body.classList.toggle('wish-dim', on); syncNight(); }
  function refreshWish(delay) {
    clearTimeout(dimTimer);
    if (body.dataset.storyScene !== 'wish') { setDim(false); return; }
    // Thổi nến xong thì đèn bật lại; nến còn cháy thì phòng tối dần.
    const lit = candlesLit();
    dimTimer = setTimeout(() => setDim(lit), reduced.matches ? 0 : lit ? delay : 380);
  }
  function syncNight() {
    const id = body.dataset.storyScene;
    body.classList.toggle('is-night', nightScenes.has(id) || (id === 'wish' && body.classList.contains('wish-dim')));
  }
  window.addEventListener('birthday:scene-change', () => { syncNight(); refreshWish(950); });
  if (cake) new MutationObserver(() => refreshWish(300)).observe(cake, { attributes: true, attributeFilter: ['class'] });
  syncNight();
  refreshWish(950);

  /* ---------- Cái ôm ---------- */
  const hugCat = $('.hug-cat');
  const hugArt = hugCat?.querySelector('.hug-cat-art');
  // Rung nhẹ: Android dùng navigator.vibrate. Safari trên iPhone không có API này,
  // nhưng từ iOS 18 bấm vào công tắc <input switch> sẽ tạo rung, nên dùng một công tắc ẩn.
  function haptic() {
    if (typeof navigator.vibrate === 'function') { navigator.vibrate([18, 60, 26]); return; }
    try {
      const label = document.createElement('label'), input = document.createElement('input');
      input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
      label.className = 'haptic-switch'; label.setAttribute('aria-hidden', 'true'); label.append(input);
      body.append(label); label.click(); setTimeout(() => label.remove(), 60);
    } catch { /* Không rung được thì cái ôm vẫn ấm. */ }
  }
  function clearHugMotion() {
    hugCat?.classList.remove('is-hugging');
    body.classList.remove('hug-glow');
  }
  function finishHug() {
    clearHugMotion();
    if (body.dataset.storyScene !== 'hug') return;
    body.classList.add('hug-warmed');
    window.dispatchEvent(new Event('birthday:hug-settled'));
  }
  window.addEventListener('birthday:hug-sent', () => {
    if (body.dataset.storyScene !== 'hug' || hugCat?.classList.contains('is-hugging')) return;
    haptic();
    if (reduced.matches || !hugArt) { queueMicrotask(finishHug); return; }
    hugCat.classList.add('is-hugging');
    body.classList.add('hug-glow');
  });
  hugArt?.addEventListener('animationend', event => {
    if (event.target === hugArt && event.animationName === 'hug-cat-embrace') finishHug();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches && hugCat?.classList.contains('is-hugging')) finishHug();
  });
  window.addEventListener('birthday:scene-change', event => {
    if (event.detail?.id !== 'hug') clearHugMotion();
  });
  window.addEventListener('birthday:project-loaded', () => {
    clearHugMotion();
    body.classList.remove('hug-warmed');
  });
})();
