(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const $ = selector => document.querySelector(selector);
  const activeAnimations = new WeakMap();
  const closingDialogs = new WeakMap();
  const ease = 'cubic-bezier(.16, 1, .3, 1)';
  let disposed = false;

  function animate(element, frames, options) {
    if (!element || reduced.matches || !element.animate) return null;
    activeAnimations.get(element)?.cancel();
    const animation = element.animate(frames, options);
    activeAnimations.set(element, animation);
    return animation;
  }
  function openDialog(dialog) {
    closingDialogs.delete(dialog);
    delete dialog.dataset.closing;
    if (!dialog.open) dialog.showModal();
    syncDialogState();
    animate(dialog, [
      { opacity: 0, transform: 'translateY(24px) scale(.96)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' }
    ], { duration: 460, easing: ease });
  }
  function closeDialog(dialog) {
    if (!dialog.open) return Promise.resolve();
    if (closingDialogs.has(dialog)) return closingDialogs.get(dialog);
    if (reduced.matches || !dialog.animate) { dialog.close(); return Promise.resolve(); }
    dialog.dataset.closing = 'true';
    const animation = animate(dialog, [
      { opacity: getComputedStyle(dialog).opacity, transform: getComputedStyle(dialog).transform },
      { opacity: 0, transform: 'translateY(12px) scale(.98)' }
    ], { duration: 210, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
    const pending = animation.finished.then(() => {
      dialog.close();
      animation.cancel();
      delete dialog.dataset.closing;
      closingDialogs.delete(dialog);
    }).catch(() => {});
    closingDialogs.set(dialog, pending);
    return pending;
  }
  function photo(direction) {
    if (document.body.dataset.transition === 'none') return;
    const image = $('#photo-dialog-image');
    const copy = $('.photo-dialog-copy');
    animate(image, [
      { opacity: .25, transform: document.body.dataset.transition === 'slide' ? `translateX(${direction * 45}px) scale(.985)` : 'scale(.985)' },
      { opacity: 1, transform: 'translateX(0) scale(1)' }
    ], { duration: 480, easing: ease });
    animate(copy, [{ opacity: .35, translate: '0 7px' }, { opacity: 1, translate: '0 0' }], { duration: 410, easing: ease });
  }

  const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -22px 0px', threshold: .06 }) : null;
  function observe(elements) {
    elements.forEach((element, index) => {
      if (reduced.matches || !revealObserver) { element.classList.add('is-visible'); return; }
      element.style.setProperty('--reveal-delay', `${index % 3 * 85}ms`);
      element.classList.add('motion-reveal');
      revealObserver.observe(element);
    });
  }
  function forget(elements) { elements.forEach(element => revealObserver?.unobserve(element)); }
  observe(document.querySelectorAll('.section-heading, .album-toolbar, .zoro-note, .wish-copy, .cake-stage, .letter-intro, .letter-paper, .hug-section'));
  const hero = $('.hero');
  const art = $('.hero-art');
  const orbit = document.createElement('span');
  orbit.className = 'glitter-orbit';
  orbit.setAttribute('aria-hidden', 'true');
  [[8,32,11],[38,16,16],[90,33,10],[15,79,11],[87,77,16],[50,93,9],[61,7,10],[7,55,8],[95,54,9],[44,51,7]].forEach(([x,y,size], index) => {
    const star = document.createElement('i');
    star.style.cssText = `--star-x:${x}%;--star-y:${y}%;--star-size:${size}px;--star-delay:${index * -.63}s;--star-speed:${3.2 + index % 3 * .7}s;--star-color:${index % 3 ? '#dfb27c' : '#e6a3bc'}`;
    orbit.append(star);
  });
  art.append(orbit);
  const heroObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    const resting = !entries[0].isIntersecting;
    hero.classList.toggle('is-resting', resting);
    art.classList.toggle('is-resting', resting);
  }, { rootMargin: '100px' }) : null;
  heroObserver?.observe(hero);

  // One small background canvas, capped at 30fps; never creates a DOM particle loop.
  const canvas = document.createElement('canvas');
  canvas.id = 'stardust';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, stars = [], dustFrame = 0, lastFrame = 0, elapsed = 0;
  let resizeTimer;
  function resizeDust() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({length: width < 600 ? 18 : 38}, (_, index) => ({
      x: index % 3 === 0 ? Math.random() * width : (index % 2 ? Math.random() * .23 : .77 + Math.random() * .23) * width,
      y: Math.random() * height,
      radius: .65 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: .35 + Math.random() * .65,
      tint: index % 3 === 0 ? '210, 128, 163' : '204, 165, 103',
      cross: index % 4 === 0
    }));
    if (reduced.matches) ctx?.clearRect(0, 0, width, height);
  }
  function drawDust(now) {
    if (disposed || document.hidden || reduced.matches || !ctx) { dustFrame = 0; return; }
    dustFrame = requestAnimationFrame(drawDust);
    if (now - lastFrame < 1000 / 30) return;
    const dt = Math.min((now - (lastFrame || now)) / 1000, .06);
    lastFrame = now;
    elapsed += dt;
    ctx.clearRect(0, 0, width, height);
    stars.forEach(star => {
      const alpha = .08 + (Math.sin(elapsed * star.speed + star.phase) + 1) * .18;
      const x = star.x + Math.sin(elapsed * .23 + star.phase) * 11;
      const y = (star.y - elapsed * star.speed * 3 % height + height) % height;
      ctx.fillStyle = `rgba(${star.tint},${alpha})`;
      if (star.cross) {
        const r = star.radius * 2.3;
        ctx.beginPath();ctx.moveTo(x, y-r);ctx.quadraticCurveTo(x+.6, y-.6, x+r, y);ctx.quadraticCurveTo(x+.6, y+.6, x, y+r);ctx.quadraticCurveTo(x-.6, y+.6, x-r, y);ctx.quadraticCurveTo(x-.6, y-.6, x, y-r);ctx.fill();
      } else {
        ctx.beginPath();ctx.arc(x, y, star.radius, 0, Math.PI * 2);ctx.fill();
      }
    });
  }
  function restartDust() {
    cancelAnimationFrame(dustFrame);
    dustFrame = 0;
    lastFrame = 0;
    if (!document.hidden && !reduced.matches && !disposed && ctx && !document.querySelector('dialog[open]')) dustFrame = requestAnimationFrame(drawDust);
    else ctx?.clearRect(0, 0, width, height);
  }
  resizeDust();
  restartDust();
  function syncDialogState() {
    document.documentElement.classList.toggle('dialog-open', !!document.querySelector('dialog[open]'));
    restartDust();
  }
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close', syncDialogState));
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeDust, 160);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('motion-paused', document.hidden);
    restartDust();
  });

  let lookFrame = 0, targetX = 0, targetY = 0, lookX = 0, lookY = 0;
  let lastTrail = 0;
  function moveArt() {
    if (disposed || reduced.matches) { lookFrame = 0; return; }
    lookX += (targetX - lookX) * .075;
    lookY += (targetY - lookY) * .075;
    art.style.setProperty('--look-x', lookX.toFixed(2) + 'px');
    art.style.setProperty('--look-y', lookY.toFixed(2) + 'px');
    if (Math.abs(targetX-lookX) + Math.abs(targetY-lookY) > .05) lookFrame = requestAnimationFrame(moveArt);
    else lookFrame = 0;
  }
  function particle(x, y, index, trail = false) {
    if (reduced.matches || document.querySelectorAll('.tap-sparkle').length >= 36) return;
    const star = document.createElement('span');
    star.className = 'tap-sparkle' + (trail ? ' pointer-star' : '');
    star.setAttribute('aria-hidden', 'true');
    const angle = index * Math.PI / 4;
    star.style.cssText = `left:${x-5}px;top:${y-5}px;--size:${trail ? 7 + Math.random() * 5 : 8 + Math.random() * 6}px;--dx:${Math.cos(angle) * (30+Math.random()*25)}px;--dy:${Math.sin(angle)*30-25}px;--rot:${index*40}deg;--spark-color:${index%2 ? '#d994b1' : '#e4b777'}`;
    document.body.append(star);
    star.addEventListener('animationend', () => star.remove(), { once: true });
    setTimeout(() => star.remove(), 1200);
  }
  art.addEventListener('pointermove', event => {
    if (!finePointer.matches || reduced.matches || event.pointerType === 'touch') return;
    const rect = art.getBoundingClientRect();
    targetX = ((event.clientX-rect.left)/rect.width-.5) * 14;
    targetY = ((event.clientY-rect.top)/rect.height-.5) * 10;
    if (!lookFrame) lookFrame = requestAnimationFrame(moveArt);
    if (performance.now() - lastTrail > 100) {
      particle(event.clientX, event.clientY, Math.floor(Math.random()*8), true);
      lastTrail = performance.now();
    }
  }, { passive: true });
  art.addEventListener('pointerleave', () => {
    targetX = targetY = 0;
    if (!lookFrame && !reduced.matches) lookFrame = requestAnimationFrame(moveArt);
  });
  document.addEventListener('pointerup', event => {
    if (reduced.matches || !event.target.closest('.button, .zoro-button, .secret-star')) return;
    for (let i=0; i<8; i++) particle(event.clientX, event.clientY, i);
  }, { passive: true });
  function wish(cake, message) {
    animate(cake, [{ scale: '1' }, { scale: '1.035', offset: .35 }, { scale: '1' }], { duration: 1000, easing: ease });
    animate(message, [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 750, easing: ease });
    if (reduced.matches) return;
    [38.1, 50.5, 63.2].forEach((left, index) => {
      const smoke = document.createElement('span');
      smoke.className = 'candle-smoke';
      smoke.setAttribute('aria-hidden', 'true');
      smoke.style.cssText = `left:${left}%;top:${index === 1 ? 16 : 20}%;animation-delay:${index*60}ms`;
      cake.append(smoke);
      setTimeout(() => smoke.remove(), 1700);
    });
  }
  function preferenceChange() {
    if (reduced.matches) {
      document.querySelectorAll('.motion-reveal').forEach(el => el.classList.add('is-visible'));
      document.querySelectorAll('.tap-sparkle').forEach(el => el.remove());
      cancelAnimationFrame(lookFrame);
      lookFrame = 0;
      targetX = targetY = lookX = lookY = 0;
      art.style.removeProperty('--look-x');
      art.style.removeProperty('--look-y');
    }
    restartDust();
  }
  reduced.addEventListener('change', preferenceChange);
  window.addEventListener('pagehide', () => {
    disposed = true;
    cancelAnimationFrame(dustFrame);
    cancelAnimationFrame(lookFrame);
    clearTimeout(resizeTimer);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { disposed = false; restartDust(); }
  });
  window.BirthdayMotion = { openDialog, closeDialog, photo, observe, forget, wish };
})();
