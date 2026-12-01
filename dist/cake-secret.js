(() => {
  'use strict';

  const cake = document.getElementById('cake-art');
  const stage = cake?.closest('.cake-stage');
  const button = document.getElementById('make-wish');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!stage || !button) return;

  const layout = stage.parentElement;
  const cakeCaption = stage.querySelector('.cake-caption');
  const phoneLayout = matchMedia('(max-width: 650px)');
  function positionCake() {
    if (phoneLayout.matches) {
      button.before(stage);
      if (cakeCaption) button.after(cakeCaption);
    } else {
      layout.prepend(stage);
      if (cakeCaption) stage.append(cakeCaption);
    }
  }
  phoneLayout.addEventListener('change', positionCake);
  positionCake();

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const mark = document.createElementNS(svgNamespace, 'svg');
  mark.setAttribute('class', 'cake-secret-mark');
  mark.setAttribute('viewBox', '0 0 24 24');
  mark.setAttribute('aria-hidden', 'true');
  mark.setAttribute('hidden', '');
  const paw = document.createElementNS(svgNamespace, 'use');
  paw.setAttribute('href', '#i-paw');
  mark.append(paw);
  cake.append(mark);

  const line = document.createElement('div');
  line.className = 'cake-secret-line';
  line.setAttribute('role', 'status');
  cake.after(line);

  let shown = false;
  let captionTimer;

  function showCaption() {
    captionTimer = undefined;
    line.textContent = 'Có đứa nếm trước rồi.';
  }

  function hideSurprise() {
    clearTimeout(captionTimer);
    captionTimer = undefined;
    mark.setAttribute('hidden', '');
    line.textContent = '';
  }

  window.addEventListener('birthday:wish-made', () => {
    if (shown) return;
    shown = true;
    mark.removeAttribute('hidden');
    if (reducedMotion.matches) showCaption();
    else captionTimer = setTimeout(showCaption, 680);
  });

  button.addEventListener('click', () => {
    if (!cake.classList.contains('blown')) hideSurprise();
  });

  window.addEventListener('birthday:project-loaded', () => {
    hideSurprise();
    shown = false;
  });
})();
