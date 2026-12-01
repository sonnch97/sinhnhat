(() => {
  'use strict';

  const album = document.querySelector('#memories');
  const viewer = document.querySelector('#photo-dialog');
  if (!album || !viewer) return;

  const viewed = new Set();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentPhoto;
  let guest;
  let dismissTimer;
  let appeared = false;

  function dismiss() {
    guest?.remove();
    clearTimeout(dismissTimer);
    guest = undefined;
  }

  window.addEventListener('birthday:photo-change', ({ detail }) => {
    dismiss();
    if (appeared || album.hidden || document.querySelector('#slideshow-controls:not([hidden])')) return;
    currentPhoto = detail.id;
    viewed.add(currentPhoto);
  });

  viewer.addEventListener('close', () => {
    const photo = currentPhoto;
    currentPhoto = undefined;
    if (appeared || !photo || viewed.size < 3 || album.hidden || viewer.open) return;

    const scene = album.getBoundingClientRect();
    const cards = Array.from(album.querySelectorAll('.memory-card[data-memory-id]')).filter(card => {
      const bounds = card.getBoundingClientRect();
      return bounds.top >= Math.max(0, scene.top) + 26 && bounds.top < Math.min(window.innerHeight, scene.bottom) - 18;
    });
    const anchor = cards.find(card => card.dataset.memoryId === photo)
      ?? cards.find(card => card === document.activeElement)
      ?? cards[0];
    if (!anchor) return;

    guest = document.createElement('span');
    guest.className = 'album-guest';
    guest.setAttribute('aria-hidden', 'true');
    const art = document.createElement('span');
    art.className = 'album-guest-art';
    guest.append(art);
    anchor.append(guest);

    appeared = true;
    dismissTimer = setTimeout(dismiss, reduced.matches ? 1800 : 2350);
  });

  window.addEventListener('birthday:album-change', () => {
    currentPhoto = undefined;
    viewed.clear();
    dismiss();
  });
  window.addEventListener('birthday:scene-change', dismiss);
  window.addEventListener('pagehide', dismiss);
})();
