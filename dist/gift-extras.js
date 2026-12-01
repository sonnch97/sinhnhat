// Màn mở quà, đếm ngược sinh nhật, cảnh Hành trình và lời nhắn ghi âm.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const extras = window.BIRTHDAY_EXTRAS || {};
  const params = new URLSearchParams(location.search);
  const previewMode = params.has('preview');
  const name = () => window.BIRTHDAY?.recipient || 'Hà M';
  const fill = text => String(text ?? '').replaceAll('{name}', name());
  // polish.js đã đánh dấu bản người nhận (link đã đăng, ZIP, ?view); người tạo quà thấy thêm hướng dẫn.
  const isCreatorView = !document.documentElement.classList.contains('recipient-view');

  /* ---------- Đếm ngược ---------- */
  function birthdayTarget() {
    const raw = window.BIRTHDAY?.birthday || extras.birthday;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw || '');
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 0, 0, 0) : null;
  }
  function countdownState(now = new Date()) {
    const target = birthdayTarget();
    if (!target) return { phase: 'none' };
    const diff = target - now;
    if (diff > 0) {
      const total = Math.floor(diff / 1000);
      return { phase: 'before', target, days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
    }
    return { phase: diff > -86400000 ? 'today' : 'after', target };
  }
  const pad = n => String(n).padStart(2, '0');
  const dateLabel = target => target.toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' });

  function renderOpeningCountdown(state) {
    const box = $('#gift-opening-countdown');
    if (!box) return;
    if (state.phase === 'before') {
      box.hidden = false;
      box.classList.remove('is-today');
      box.innerHTML = '<div class="gift-countdown-units">' + [[state.days, 'ngày'], [state.hours, 'giờ'], [state.minutes, 'phút'], [state.seconds, 'giây']].map(([value, unit]) => `<span><b>${pad(value)}</b><small>${unit}</small></span>`).join('') + '</div>';
      const caption = document.createElement('p');
      caption.textContent = `nữa là đến sinh nhật ${name()} · 0h ngày ${dateLabel(state.target)}`;
      box.append(caption);
    } else if (state.phase === 'today') {
      box.hidden = false;
      box.classList.add('is-today');
      box.textContent = `Hôm nay là sinh nhật ${name()}! 🎂`;
    } else box.hidden = true;
  }
  function renderHeroCountdown(state) {
    let pill = $('#birthday-countdown');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'birthday-countdown';
      pill.className = 'birthday-countdown';
      const anchor = $('#birthday-date') || $('#hero-title');
      anchor?.after(pill);
    }
    if (state.phase === 'before') {
      pill.hidden = false;
      pill.classList.remove('is-today');
      const days = state.days ? `${state.days} ngày ` : '';
      pill.textContent = `⏳ Còn ${days}${pad(state.hours)}:${pad(state.minutes)}:${pad(state.seconds)} nữa là sinh nhật cậu`;
    } else if (state.phase === 'today') {
      pill.hidden = false;
      pill.classList.add('is-today');
      pill.textContent = '🎂 Hôm nay là sinh nhật cậu!';
    } else pill.hidden = true;
  }

  /* ---------- Màn mở quà ---------- */
  const overlay = $('#gift-opening');
  const opening = extras.opening || {};
  let overlayOpen = false, inerted = [];
  function setBackgroundInert(value) {
    if (value) {
      inerted = [...document.body.children].filter(element => element !== overlay && element.tagName !== 'SCRIPT' && !element.inert);
      for (const element of inerted) element.inert = true;
    } else {
      for (const element of inerted) element.inert = false;
      inerted = [];
    }
  }
  function updateOpeningLock(state) {
    if (!overlayOpen) return;
    const button = $('#gift-opening-open'), locked = !!opening.lockUntilBirthday && state.phase === 'before';
    button.disabled = locked;
    button.textContent = locked ? 'Quà sẽ mở lúc 0h ♡' : fill(opening.button || 'Chạm để mở');
  }
  function closeOverlay() {
    if (!overlayOpen) return;
    overlayOpen = false;
    const toggle = $('#sound-toggle');
    // Lần chạm này là thao tác của người xem, nên trình duyệt cho phép phát nhạc ngay.
    if (toggle && toggle.getAttribute('aria-pressed') !== 'true') toggle.click();
    document.body.classList.remove('gift-opening-active');
    const finish = () => {
      overlay.remove();
      setBackgroundInert(false);
      const current = document.querySelector('.story-scene.is-current') || $('#main');
      current?.focus?.({ preventScroll: true });
      window.dispatchEvent(new Event('birthday:gift-opened'));
    };
    if (reduced.matches) { overlay.classList.add('is-leaving'); setTimeout(finish, 250); return; }
    overlay.classList.add('is-opening');
    setTimeout(() => overlay.classList.add('is-leaving'), 1150);
    setTimeout(finish, 1750);
  }
  if (overlay) {
    // Bỏ qua màn mở quà trong khung xem trước của trình chỉnh, khi thêm ?nointro, hoặc khi test tự động chạy (navigator.webdriver).
    const skip = previewMode || params.has('edit') || params.has('nointro') || navigator.webdriver || opening.enabled === false;
    if (skip) overlay.remove();
    else {
      overlayOpen = true;
      document.body.classList.add('gift-opening-active');
      $('#gift-opening-kicker').textContent = fill(opening.kicker || 'BƯU PHẨM ĐẶC BIỆT');
      $('#gift-opening-title').textContent = fill(opening.title || 'Có một món quà đang chờ {name}');
      $('#gift-opening-note').textContent = fill(opening.note || '');
      setBackgroundInert(true);
      $('#gift-opening-open').addEventListener('click', closeOverlay);
      // Chặn phím mũi tên đổi cảnh phía sau khi quà chưa mở.
      window.addEventListener('keydown', event => { if (overlayOpen && ['ArrowLeft', 'ArrowRight'].includes(event.key)) event.stopImmediatePropagation(); }, true);
      requestAnimationFrame(() => $('#gift-opening-open').focus({ preventScroll: true }));
    }
  }

  function tick() {
    const state = countdownState();
    renderOpeningCountdown(state);
    renderHeroCountdown(state);
    updateOpeningLock(state);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Hành trình ---------- */
  const journey = extras.journey || {};
  const map = $('#journey-map');
  const jumps = $('#journey-jumps');
  const journeySection = $('#journey');
  const stickerSlots = new Map();
  for (const { src, ids, columns = 4, rows = 3 } of journey.stickerSheets || []) {
    ids.forEach((id, slot) => stickerSlots.set(id, { src, slot, columns, rows }));
  }
  const journeyDuplicates = new Set(journey.duplicateIds || []);
  const albumOnlyIds = new Set(journey.albumOnlyIds || []);

  function journeyPhotos() {
    const album = (window.BirthdayAlbum?.list() || []).filter(photo => !albumOnlyIds.has(photo.id));
    const chosenIds = Array.isArray(journey.photoIds) ? journey.photoIds.flat().filter(Boolean) : [];
    if (chosenIds.length) {
      const byId = new Map(album.map(photo => [photo.id, photo]));
      const chosen = [...new Set(chosenIds)].map(id => byId.get(id)).filter(Boolean);
      if (chosen.length) return chosen;
    }
    if (album.some(photo => stickerSlots.has(photo.id))) {
      return album.filter(photo => !journeyDuplicates.has(photo.id));
    }
    const count = Math.min(album.length, 12);
    return Array.from({ length: count }, (_, i) =>
      album[count === 1 ? 0 : Math.round(i * (album.length - 1) / (count - 1))]
    );
  }

  function stickerMarkup(photo) {
    const drawing = stickerSlots.get(photo.id);
    if (drawing) {
      const { src, slot, columns, rows } = drawing;
      const x = slot % columns * 100 / Math.max(1, columns - 1);
      const y = Math.floor(slot / columns) * 100 / Math.max(1, rows - 1);
      const style = `--sticker-image:url('${src}');--sticker-x:${x}%;--sticker-y:${y}%;--sticker-size:${columns * 100}% ${rows * 100}%`;
      return '<span class="journey-sticker has-art" style="' + escapeHtml(style) + '" aria-hidden="true"></span>';
    }
    return '<span class="journey-sticker" aria-hidden="true"><img src="' +
      escapeHtml(photo.thumbnail || photo.image) + '" alt="" loading="lazy" decoding="async"></span>';
  }

  const photoDate = photo => /(\d{2})\/(\d{2})\/(\d{4})$/.exec(photo.tag || '');

  function signMarkup(photo, index, date) {
    const title = escapeHtml(photo.title || 'Kỷ niệm');
    const time = date ? '<time datetime="' + [date[3], date[2], date[1]].join('-') + '">' + date[0] + '</time>' : '';
    const side = index % 2 === 0 ? 'left' : 'right';
    return '<li class="journey-stop" data-side="' + side + '">' +
      '<span class="journey-verge" aria-hidden="true"></span><span class="journey-pin" aria-hidden="true"></span>' +
      '<button type="button" class="journey-photo" data-photo="' + escapeHtml(encodeURIComponent(photo.id)) + '">' +
      '<span class="journey-board">' + stickerMarkup(photo) +
      '<span class="journey-caption"><strong>' + title + '</strong>' + time + '</span></span>' +
      '<span class="journey-post" aria-hidden="true"></span></button></li>';
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function roadPoint(marker) {
    let x = marker.offsetWidth / 2;
    let y = marker.offsetHeight / 2;
    for (let node = marker; node && node !== map; node = node.offsetParent) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return [x, y];
  }

  function drawJourneyRoad() {
    if (!map.clientWidth) return;
    const markers = map.querySelectorAll('.journey-start, .journey-era > h3, .journey-pin, .journey-finish');
    const points = Array.from(markers, roadPoint);
    if (points.length < 2) return;
    const road = map.querySelector('.journey-road');
    road.setAttribute('viewBox', '0 0 ' + map.clientWidth + ' ' + map.clientHeight);
    let d = 'M' + points[0].join(' ');
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1];
      const [x2, y2] = points[i];
      const bend = (y2 - y1) * .49;
      d += ' C' + [x1, y1 + bend, x2, y2 - bend, x2, y2].join(' ');
    }
    road.querySelectorAll('path').forEach(path => path.setAttribute('d', d));
  }

  function renderJourney() {
    const photos = journeyPhotos();
    const dates = photos.map(photoDate);
    const lastDated = dates.findLastIndex(Boolean);
    let previousPeriod = '';
    const periods = new Map();
    const signs = photos.map((photo, index) => {
      const year = dates[index]?.[3];
      // Những ảnh không có ngày giữa hai ảnh đã định ngày vẫn giữ vị trí trong album.
      const period = year || (index > lastDated ? 'undated' : previousPeriod);
      let heading = '';
      if (period && period !== previousPeriod && !periods.has(period)) {
        const id = 'journey-year-' + period;
        const label = year || 'Chưa rõ ngày';
        periods.set(period, { id, label });
        heading = '<li class="journey-era"><h3 id="' + id + '" tabindex="-1">' + label + '</h3></li>';
      }
      previousPeriod = period;
      return heading + signMarkup(photo, index, dates[index]);
    }).join('');
    jumps.innerHTML = [...periods.values()].map(({ id, label }) =>
      '<button type="button" data-jump="' + id + '">' + label + '</button>'
    ).join('');
    jumps.hidden = periods.size < 2;
    map.innerHTML = '<svg class="journey-road" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path class="journey-road-edge"/><path class="journey-road-base"/><path class="journey-road-line"/></svg>' +
      '<span class="journey-start">Bắt đầu</span>' +
      '<ol class="journey-signs" role="list" aria-label="Các kỷ niệm dọc đường">' + signs + '</ol>' +
      '<span class="journey-finish" aria-hidden="true">🐾</span>';
    $('#journey-kicker').textContent = fill(journey.kicker || 'HÀNH TRÌNH CỦA CHÚNG MÌNH');
    const title = $('#journey-title');
    const accent = document.createElement('span');
    accent.className = 'pink';
    accent.textContent = fill(journey.titleAccent || 'kỷ niệm.');
    title.replaceChildren(document.createTextNode(fill(journey.title || 'Con đường') + ' '), accent);
    $('#journey-intro').textContent = fill(journey.intro || 'Chạm vào từng tấm biển để mở kỷ niệm.');
    $('#journey-ending-line').textContent = fill(journey.ending || 'Hẹn {name} ở sinh nhật năm sau nhé ♡');
    $('#journey-ending-note').textContent = fill(journey.endingNote || '');
    drawJourneyRoad();
  }

  function playJourney() {
    if (!journeySection) return;
    const behavior = reduced.matches ? 'instant' : 'smooth';
    if (journeySection.classList.contains('story-scene')) journeySection.scrollTo({ top: 0, behavior });
    else journeySection.scrollIntoView({ block: 'start', behavior });
    journeySection.focus({ preventScroll: true });
  }

  if (map) {
    renderJourney();
    new ResizeObserver(drawJourneyRoad).observe(map);
    map.addEventListener('click', event => {
      const button = event.target.closest('.journey-photo');
      if (button) window.BirthdayAlbum?.show(decodeURIComponent(button.dataset.photo));
    });
    jumps.addEventListener('click', event => {
      const button = event.target.closest('button[data-jump]');
      if (!button) return;
      const heading = document.getElementById(button.dataset.jump);
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
    });
    $('#journey-replay').addEventListener('click', playJourney);
    window.addEventListener('birthday:album-change', renderJourney);
  }

  /* ---------- Lời nhắn ghi âm ---------- */
  const voice = extras.voice || {};
  const paper = $('.letter-paper');
  if (paper && voice.src) {
    const card = document.createElement('div');
    card.className = 'voice-note';
    card.hidden = true;
    card.innerHTML = '<button class="voice-play" type="button" aria-label="Nghe lời nhắn"><span class="voice-icon" aria-hidden="true">▶</span></button><div class="voice-body"><strong class="voice-title"></strong><span class="voice-sub"></span><div class="voice-bar" aria-hidden="true"><i></i></div></div><span class="voice-time">0:00</span>';
    card.querySelector('.voice-title').textContent = fill(voice.title || 'Một lời nhắn bằng giọng mình');
    card.querySelector('.voice-sub').textContent = fill(voice.note || '');
    paper.querySelector('#letter-signature').after(card);
    const audio = new Audio();
    audio.preload = 'metadata';
    const time = s => Number.isFinite(s) ? `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}` : '0:00';
    const button = card.querySelector('.voice-play'), icon = card.querySelector('.voice-icon'), bar = card.querySelector('.voice-bar i'), clock = card.querySelector('.voice-time');
    let pausedMusic = false;
    const restoreMusic = () => { if (pausedMusic) { pausedMusic = false; const toggle = $('#sound-toggle'); if (toggle?.getAttribute('aria-pressed') === 'false') toggle.click(); } };
    audio.addEventListener('loadedmetadata', () => { card.hidden = false; card.classList.remove('is-missing'); clock.textContent = time(audio.duration); });
    audio.addEventListener('error', () => {
      // Người nhận không thấy ô này nếu chưa có file. Người tạo quà (chạy trên máy) thấy hướng dẫn.
      if (!isCreatorView) { card.hidden = true; return; }
      card.hidden = false; card.classList.add('is-missing'); button.disabled = true;
      card.querySelector('.voice-sub').textContent = `Chưa có file ghi âm. Đặt file vào dist/${voice.src} (chỉ bạn thấy dòng này).`;
    });
    audio.addEventListener('timeupdate', () => { bar.style.width = (audio.duration ? audio.currentTime / audio.duration * 100 : 0) + '%'; clock.textContent = time(audio.currentTime); });
    audio.addEventListener('play', () => { card.classList.add('is-playing'); icon.textContent = 'Ⅱ'; button.setAttribute('aria-label', 'Tạm dừng lời nhắn'); });
    audio.addEventListener('pause', () => { card.classList.remove('is-playing'); icon.textContent = '▶'; button.setAttribute('aria-label', 'Nghe lời nhắn'); restoreMusic(); });
    audio.addEventListener('ended', () => { audio.currentTime = 0; clock.textContent = time(audio.duration); });
    button.addEventListener('click', () => {
      if (!audio.paused) { audio.pause(); return; }
      // Tạm tắt nhạc nền để nghe rõ giọng, nghe xong tự bật lại.
      const toggle = $('#sound-toggle');
      if (toggle?.getAttribute('aria-pressed') === 'true') { toggle.click(); pausedMusic = true; }
      audio.play().catch(() => restoreMusic());
    });
    window.addEventListener('birthday:scene-change', event => { if (event.detail?.id !== 'letter' && !audio.paused) audio.pause(); });
    audio.src = voice.src;
  }

  window.BirthdayExtras = { countdownState, playJourney, get opened() { return !overlayOpen; } };
})();
