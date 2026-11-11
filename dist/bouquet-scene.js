(() => {
  'use strict';

  const section = document.getElementById('bouquet');
  const stage = section?.querySelector('.bouquet-stage');
  const canvas = document.getElementById('bouquet-particles');
  const image = document.getElementById('bouquet-image');
  const replayButton = document.getElementById('bouquet-replay');
  if (!section || !stage || !canvas || !image) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const context = canvas.getContext('2d', { alpha: true });
  const TOTAL_MS = 4700;
  let samples = [];
  let particles = [];
  let frame = 0;
  let lastTick = 0;
  let elapsed = 0;
  let width = 0;
  let height = 0;
  let imageWidth = 0;
  let imageHeight = 0;
  let imageLeft = 0;
  let imageTop = 0;
  let ready = false;
  let started = false;
  let active = false;

  function useFallbackImage() {
    const fallback = image.dataset.fallbackSrc;
    if (fallback && image.getAttribute('src') !== fallback) image.src = fallback;
  }
  image.addEventListener('error', useFallbackImage);
  if (image.complete && !image.naturalWidth) useFallbackImage();

  const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
  const ease = value => 1 - Math.pow(1 - clamp(value), 3);
  const rand = (low, high) => low + Math.random() * (high - low);

  function showStill() {
    cancelAnimationFrame(frame);
    frame = 0;
    section.classList.remove('bouquet-assembling', 'bouquet-revealing');
    section.classList.add('bouquet-complete');
    context?.clearRect(0, 0, width, height);
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    width = rect.width;
    height = rect.height;
    const scale = Math.min(devicePixelRatio || 1, 1.75);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context?.setTransform(scale, 0, 0, scale, 0, 0);
    const ratio = image.naturalWidth / image.naturalHeight;
    imageWidth = Math.min(width, height * ratio);
    imageHeight = imageWidth / ratio;
    imageLeft = (width - imageWidth) / 2;
    imageTop = (height - imageHeight) / 2;
  }

  function readImageColors() {
    const buffer = document.createElement('canvas');
    const ratio = image.naturalWidth / image.naturalHeight;
    buffer.width = ratio >= 1 ? 144 : Math.round(144 * ratio);
    buffer.height = ratio >= 1 ? Math.round(144 / ratio) : 144;
    const sampleContext = buffer.getContext('2d', { willReadFrequently: true });
    if (!sampleContext) return [];
    sampleContext.drawImage(image, 0, 0, buffer.width, buffer.height);
    const { data } = sampleContext.getImageData(0, 0, buffer.width, buffer.height);
    const points = [];
    for (let y = 0; y < buffer.height; y++) {
      for (let x = 0; x < buffer.width; x++) {
        const i = (y * buffer.width + x) * 4;
        if (data[i + 3] < 100) continue;
        points.push({
          x: (x + .5) / buffer.width,
          y: (y + .5) / buffer.height,
          r: data[i], g: data[i + 1], b: data[i + 2]
        });
      }
    }
    return points;
  }

  function makeParticles() {
    const count = matchMedia('(max-width: 650px)').matches ? 640 : 1120;
    particles = Array.from({ length: count }, (_, index) => {
      const target = samples[Math.floor(Math.random() * samples.length)];
      const angle = Math.random() * Math.PI * 2;
      const heartX = 16 * Math.pow(Math.sin(angle), 3) / 18;
      const heartY = (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 18;
      const spread = rand(.72, 1.27);
      return {
        x: .5 + heartX * .36 * spread + rand(-.045, .045),
        y: .48 - heartY * .36 * spread + rand(-.045, .045),
        target,
        delay: rand(150, 1040),
        drift: rand(-.13, .13),
        phase: rand(0, Math.PI * 2),
        radius: index % 13 === 0 ? rand(2.3, 3.4) : rand(1.1, 2.3)
      };
    });
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    if (time < 2500) {
      const glow = context.createRadialGradient(width / 2, height * .45, width * .1, width / 2, height * .45, width * .5);
      glow.addColorStop(0, 'rgba(255,159,207,.06)');
      glow.addColorStop(1, 'rgba(255,159,207,0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);
    }
    const fade = 1 - ease((time - 3150) / 1350);
    if (fade <= 0) return;
    const appear = clamp(time / 430);
    for (const particle of particles) {
      const progress = ease((time - particle.delay) / 2600);
      const swirl = (1 - progress) * Math.sin(time / 400 + particle.phase) * particle.drift;
      const targetX = imageLeft + particle.target.x * imageWidth;
      const targetY = imageTop + particle.target.y * imageHeight;
      const x = (particle.x + swirl) * width * (1 - progress) + targetX * progress;
      const y = (particle.y + Math.cos(time / 540 + particle.phase) * particle.drift * .45) * height * (1 - progress) + targetY * progress;
      const color = particle.target;
      const mix = progress * .92;
      const r = Math.round(255 * (1 - mix) + color.r * mix);
      const g = Math.round(117 * (1 - mix) + color.g * mix);
      const b = Math.round(192 * (1 - mix) + color.b * mix);
      context.fillStyle = `rgba(${r},${g},${b},${appear * fade * (particle.radius > 2.3 ? .95 : .8)})`;
      const size = particle.radius * (1 + .18 * Math.sin(time / 240 + particle.phase));
      context.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }

  function tick(now) {
    frame = 0;
    if (!active || document.hidden || reducedMotion.matches || !ready) return;
    if (lastTick) elapsed += Math.min(now - lastTick, 50);
    lastTick = now;
    draw(elapsed);
    if (elapsed >= 2250) section.classList.add('bouquet-revealing');
    if (elapsed >= TOTAL_MS) {
      showStill();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTick = 0;
  }

  function play({ replay = false } = {}) {
    if (!active || !ready || !context || reducedMotion.matches) {
      if (reducedMotion.matches) showStill();
      return;
    }
    resize();
    if (!width || !height) return;
    if (!started || replay) {
      elapsed = 0;
      lastTick = 0;
      started = true;
      makeParticles();
      section.classList.remove('bouquet-complete', 'bouquet-revealing');
      section.classList.add('bouquet-assembling');
    }
    if (!frame && elapsed < TOTAL_MS) frame = requestAnimationFrame(tick);
  }

  function syncScene(scene) {
    active = scene === 'bouquet';
    if (active) play();
    else pause();
  }

  replayButton?.addEventListener('click', () => {
    pause();
    play({ replay: true });
  });
  window.addEventListener('birthday:scene-change', event => syncScene(event.detail?.id));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (active) play();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) showStill();
    else if (!ready) prepare();
    else if (active) play({ replay: true });
  });
  new ResizeObserver(() => {
    if (!active || !ready || !context) return;
    resize();
    if (started && elapsed < TOTAL_MS) draw(elapsed);
  }).observe(stage);

  async function prepare() {
    if (!context || reducedMotion.matches) {
      showStill();
      return;
    }
    try {
      if (!image.complete || !image.naturalWidth) {
        try {
          await image.decode();
        } catch (error) {
          const fallback = image.dataset.fallbackSrc;
          if (!fallback || image.getAttribute('src') === fallback) throw error;
          useFallbackImage();
          await image.decode();
        }
      }
      samples = readImageColors();
      if (samples.length < 100) throw new Error('Bouquet image has too few visible pixels.');
      ready = true;
      if (active) play();
    } catch {
      showStill();
    }
  }

  syncScene(window.BirthdayStory?.current || document.body.dataset.storyScene);
  prepare();
  window.BirthdayBouquet = { replay: () => { pause(); play({ replay: true }); }, get ready() { return ready; }, get playing() { return !!frame; } };
})();
