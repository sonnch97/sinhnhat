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
  const HEART_FORMED_MS = 1100;
  const HEART_HOLD_MS = 4600;
  const IMAGE_REVEAL_MS = 6650;
  const MORPH_END_MS = 7750;
  const TOTAL_MS = 8700;
  const PINKS = [[255, 122, 193], [255, 164, 214], [255, 208, 235], [245, 87, 175], [255, 142, 206], [255, 187, 225], [238, 100, 176]];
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
    section.classList.remove('bouquet-assembling', 'bouquet-revealing', 'bouquet-heartbeat');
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

  function heartPoint(angle, spread = 1) {
    const x = 16 * Math.pow(Math.sin(angle), 3) / 18;
    const y = (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 18;
    return { x: .5 + x * .41 * spread, y: .51 - y * .35 * spread };
  }

  function makeParticles() {
    const count = matchMedia('(max-width: 650px)').matches ? 920 : 1650;
    const outlineCount = Math.round(count * .56);
    const innerCount = Math.round(count * .25);
    particles = Array.from({ length: count }, (_, index) => {
      const outline = index < outlineCount;
      const inner = index >= outlineCount && index < outlineCount + innerCount;
      const angle = outline
        ? Math.PI * 2 * (index + rand(-.35, .35)) / outlineCount
        : rand(0, Math.PI * 2);
      const spread = outline ? rand(.955, 1.045) : inner ? rand(.43, .95) : rand(.98, 1.29);
      const heart = heartPoint(angle, spread);
      return {
        startX: rand(-.05, 1.05),
        startY: rand(-.08, 1.08),
        heartX: heart.x,
        heartY: heart.y,
        target: samples[Math.floor(Math.random() * samples.length)],
        delay: rand(0, 290),
        drift: rand(-.034, .034),
        phase: rand(0, Math.PI * 2),
        radius: index % 31 === 0 ? rand(2.3, 3.2) : rand(1.1, 2.05),
        opacity: outline ? rand(.76, 1) : inner ? rand(.45, .78) : rand(.23, .63),
        tint: index % 7
      };
    });
  }

  function heartbeat(time) {
    const phase = ((time - HEART_FORMED_MS) % 980 + 980) % 980 / 980;
    const pulse = (center, width, strength) => strength * Math.exp(-Math.pow((phase - center) / width, 2));
    return .99 + pulse(.16, .055, .105) + pulse(.38, .075, .15);
  }

  function drawHeartOutline(scale, opacity) {
    if (opacity <= 0) return;
    context.save();
    context.beginPath();
    for (let i = 0; i <= 90; i++) {
      const point = heartPoint(i * Math.PI * 2 / 90, scale);
      if (i === 0) context.moveTo(point.x * width, point.y * height);
      else context.lineTo(point.x * width, point.y * height);
    }
    context.closePath();
    context.strokeStyle = '#ff8bc9';
    context.lineWidth = 1.8;
    context.globalAlpha = opacity * .32;
    context.shadowColor = '#ff7ec5';
    context.shadowBlur = 17;
    context.stroke();
    context.restore();
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    const morph = ease((time - HEART_HOLD_MS) / (MORPH_END_MS - HEART_HOLD_MS));
    const heartVisibility = ease(time / HEART_FORMED_MS) * (1 - ease((time - HEART_HOLD_MS) / 1150));
    const beat = heartbeat(time);
    const fade = 1 - ease((time - 7470) / (TOTAL_MS - 7470));
    if (fade <= 0) return;

    const glow = context.createRadialGradient(width / 2, height * .47, width * .07, width / 2, height * .47, width * .47);
    glow.addColorStop(0, `rgba(255,115,193,${.12 * heartVisibility * fade})`);
    glow.addColorStop(1, 'rgba(255,115,193,0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
    drawHeartOutline(beat, heartVisibility * fade);

    for (const particle of particles) {
      const formed = ease((time - particle.delay) / 790);
      const beatX = .5 + (particle.heartX - .5) * beat;
      const beatY = .51 + (particle.heartY - .51) * beat;
      const heartX = particle.startX * (1 - formed) + beatX * formed;
      const heartY = particle.startY * (1 - formed) + beatY * formed;
      const targetX = imageLeft + particle.target.x * imageWidth;
      const targetY = imageTop + particle.target.y * imageHeight;
      const swirl = (1 - morph) * morph * Math.sin(time / 360 + particle.phase) * particle.drift;
      const x = heartX * width * (1 - morph) + targetX * morph + swirl * width;
      const y = heartY * height * (1 - morph) + targetY * morph + swirl * height;
      const pink = PINKS[particle.tint];
      const mix = morph * .95;
      const r = Math.round(pink[0] * (1 - mix) + particle.target.r * mix);
      const g = Math.round(pink[1] * (1 - mix) + particle.target.g * mix);
      const b = Math.round(pink[2] * (1 - mix) + particle.target.b * mix);
      const twinkle = .82 + .18 * Math.sin(time / 230 + particle.phase);
      const alpha = particle.opacity * clamp(time / 450) * fade * twinkle;
      context.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      const size = particle.radius * (1 + (beat - 1) * 1.3 * (1 - morph));
      context.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }

  function tick(now) {
    frame = 0;
    if (!active || document.hidden || reducedMotion.matches || !ready) return;
    if (lastTick) elapsed += Math.min(now - lastTick, 50);
    lastTick = now;
    draw(elapsed);
    section.classList.toggle('bouquet-heartbeat', elapsed >= HEART_FORMED_MS && elapsed < HEART_HOLD_MS);
    if (elapsed >= IMAGE_REVEAL_MS) section.classList.add('bouquet-revealing');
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
      section.classList.remove('bouquet-complete', 'bouquet-revealing', 'bouquet-heartbeat');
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
  window.BirthdayBouquet = {
    replay: () => { pause(); play({ replay: true }); },
    get ready() { return ready; },
    get playing() { return !!frame; },
    get elapsed() { return elapsed; }
  };
})();
