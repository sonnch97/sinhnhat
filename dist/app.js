(() => {
  'use strict';
  const content = window.BIRTHDAY;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion = window.BirthdayMotion;
  const openDialog = dialog => motion ? motion.openDialog(dialog) : dialog.showModal();
  const closeDialog = dialog => motion ? motion.closeDialog(dialog) : Promise.resolve(dialog.close());
  let memories = content.memories.map(item => ({ ...item }));
  let filter = 'all';
  let photoIndex = 0;
  let hugCount = 0;
  let wishCount = 0;
  let candlesLit = true;
  let uploadedUrls = [];
  let toastTimer;
  let celebrationFrame;
  const visibleMemories = () => memories.filter(item => filter === 'all' || item.category === filter);
  function toast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('visible'), 4800);
  }
  function heartIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-heart');
    svg.append(use);
    return svg;
  }
  function renderMemories() {
    const grid = $('#memory-grid');
    const fragment = document.createDocumentFragment();
    visibleMemories().forEach((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'memory-card';
      card.style.setProperty('--tilt', ['-2deg', '1.5deg', '-1.4deg', '1.8deg', '-1deg', '1.6deg'][index % 6]);
      card.setAttribute('aria-label', 'Mở ảnh: ' + item.title);
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title;
      img.width = 400;
      img.height = 350;
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        if (!img.dataset.fallback) {
          img.dataset.fallback = 'true';
          img.src = 'assets/memory-cat.svg';
          toast('Một ảnh chưa tải được. Mèo M đang giữ chỗ giúp cậu.');
        }
      });
      const title = document.createElement('span');
      title.className = 'memory-card-title';
      title.textContent = item.title;
      const meta = document.createElement('span');
      meta.className = 'memory-card-meta';
      meta.append(document.createTextNode(item.tag), heartIcon());
      card.append(img, title, meta);
      card.addEventListener('click', () => {
        photoIndex = index;
        updatePhoto();
        openDialog($('#photo-dialog'));
      });
      fragment.append(card);
    });
    grid.replaceChildren(fragment);
    motion?.observe(grid.querySelectorAll('.memory-card'));
  }
  function setFilter(value) {
    filter = value;
    $$('.filter').forEach(button => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderMemories();
  }
  $$('.filter').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
  function updatePhoto(direction = 0) {
    const list = visibleMemories();
    if (!list.length) return;
    photoIndex = (photoIndex + list.length) % list.length;
    const item = list[photoIndex];
    $('#photo-dialog-image').src = item.image;
    $('#photo-dialog-image').alt = item.title;
    $('#photo-dialog-title').textContent = item.title;
    $('#photo-dialog-tag').textContent = item.tag;
    $('#photo-dialog-note').textContent = item.note;
    $('#photo-counter').textContent = `${photoIndex + 1} / ${list.length}`;
    if (direction && $('#photo-dialog').open) motion?.photo(direction);
  }
  $('#prev-photo').addEventListener('click', () => { photoIndex--; updatePhoto(-1); });
  $('#next-photo').addEventListener('click', () => { photoIndex++; updatePhoto(1); });
  $('#photo-dialog').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); photoIndex--; updatePhoto(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); photoIndex++; updatePhoto(1); }
  });
  $$('dialog').forEach(dialog => {
    dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeDialog(dialog)));
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) closeDialog(dialog);
    });
  });
  $('#gift-dialog').setAttribute('aria-label', 'Một món quà dành riêng cho Hà M');
  $('#photo-dialog').setAttribute('aria-labelledby', 'photo-dialog-title');
  $('#zoro-dialog').setAttribute('aria-label', 'Mèo M phiên bản Zoro');
  $('#open-gift').addEventListener('click', () => openDialog($('#gift-dialog')));
  $('#start-journey').addEventListener('click', async () => {
    await closeDialog($('#gift-dialog'));
    $('#memories').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
    celebrate(75);
  });
  const showZoro = () => openDialog($('#zoro-dialog'));
  $('#meet-zoro').addEventListener('click', showZoro);
  $('#secret-star').addEventListener('click', showZoro);
  content.letter.forEach(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    $('#letter-content').append(paragraph);
  });
  $('#letter-signature').textContent = content.signature;
  $('#try-photos').addEventListener('click', () => $('#photo-input').click());
  function revokeUploads() {
    uploadedUrls.forEach(url => URL.revokeObjectURL(url));
    uploadedUrls = [];
  }
  $('#photo-input').addEventListener('change', async event => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    const files = [...event.target.files].filter(file => allowedTypes.includes(file.type) && file.size <= 20 * 1024 * 1024).slice(0, 24);
    if (!files.length) {
      if (event.target.files.length) toast('Chọn ảnh JPG, PNG, WebP, GIF hoặc AVIF, tối đa 20 MB mỗi ảnh nhé.');
      return;
    }
    revokeUploads();
    memories = files.map((file, index) => {
      const image = URL.createObjectURL(file);
      uploadedUrls.push(image);
      const original = content.memories[index % content.memories.length];
      return { ...original, id: `local-${index}`, image, note: 'Một khoảnh khắc của Hà M, đang chờ bạn viết câu chuyện phía sau. Ảnh này chỉ được xem trên thiết bị trong phiên hiện tại và chưa được tải lên website.' };
    });
    setFilter('all');
    $('#album-status').textContent = `Đang thử ${files.length} ảnh trên thiết bị này · Chưa tải lên website.`;
    $('#reset-photos').hidden = false;
    toast('Ảnh đã vào album. Chỉ bạn thấy trong phiên xem này nhé.');
    event.target.value = '';
  });
  $('#reset-photos').addEventListener('click', () => {
    memories = content.memories.map(item => ({ ...item }));
    revokeUploads();
    setFilter('all');
    $('#album-status').textContent = 'Những hình minh họa đang giữ chỗ cho ảnh của Hà M.';
    $('#reset-photos').hidden = true;
  });
  $('#make-wish').addEventListener('click', () => {
    if (candlesLit) {
      candlesLit = false;
      $('#cake-art').classList.add('blown');
      $('#make-wish').lastChild.textContent = ' Thắp nến lần nữa';
      $('#wish-message').textContent = content.wishes[wishCount++ % content.wishes.length];
      $('#wish-message').classList.add('wished');
      motion?.wish($('#cake-art'), $('#wish-message'));
      celebrate(130);
    } else {
      candlesLit = true;
      $('#cake-art').classList.remove('blown');
      $('#make-wish').lastChild.textContent = ' Mình ước xong rồi';
      $('#wish-message').textContent = 'Thêm một điều ước nữa cũng được. Hôm nay là ngày của cậu mà.';
      $('#wish-message').classList.remove('wished');
    }
  });
  $('#send-hug').addEventListener('click', event => {
    const button = event.currentTarget;
    $('#compliment').textContent = content.compliments[hugCount % content.compliments.length];
    hugCount++;
    $('#hug-count').textContent = `${hugCount} cái ôm đã được gửi đến Hà M ♡`;
    button.classList.remove('is-hugged');
    requestAnimationFrame(() => button.classList.add('is-hugged'));
    if (reduced.matches) return;
    const rect = button.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const heart = document.createElement('span');
      heart.className = 'mini-heart';
      heart.textContent = ['♡', '♥', '✧'][i % 3];
      heart.setAttribute('aria-hidden', 'true');
      heart.style.left = rect.left + rect.width / 2 + (Math.random() - .5) * 90 + 'px';
      heart.style.top = rect.top + 12 + 'px';
      heart.style.setProperty('--dx', (Math.random() - .5) * 150 + 'px');
      heart.style.setProperty('--rot', (Math.random() - .5) * 70 + 'deg');
      document.body.append(heart);
      setTimeout(() => heart.remove(), 1600);
    }
  });
  function celebrate(count) {
    if (reduced.matches) return;
    const canvas = $('#confetti');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    cancelAnimationFrame(celebrationFrame);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = ['#dc7a9f', '#efb5cd', '#dfb570', '#c9a4c0', '#e8c9a0'];
    const pieces = Array.from({ length: Math.min(count, width < 600 ? 82 : 130) }, (_, index) => ({
      x: width * (.25 + Math.random() * .5), y: height * .36,
      vx: (Math.random() - .5) * 8, vy: -3 - Math.random() * 6,
      angle: Math.random() * 6, spin: (Math.random() - .5) * .085,
      color: colors[index % colors.length], size: 4 + Math.random() * 5,
      shape: index % 6 === 0 ? 'heart' : index % 3 === 0 ? 'star' : 'ribbon',
      phase: Math.random() * Math.PI * 2
    }));
    const start = performance.now();
    let previous = start;
    function frame(now) {
      const step = Math.min((now - previous) / 16.67, 2);
      previous = now;
      ctx.clearRect(0, 0, width, height);
      const progress = (now - start) / 4400;
      if (progress > 1 || document.hidden || reduced.matches) return;
      ctx.globalAlpha = progress > .72 ? (1 - progress) / .28 : 1;
      pieces.forEach(piece => {
        piece.vy += .095 * step;
        piece.vx *= Math.pow(.995, step);
        piece.x += piece.vx * step;
        piece.y += piece.vy * step;
        piece.angle += piece.spin * step;
        ctx.save();
        ctx.translate(piece.x + Math.sin(progress * 8 + piece.phase) * 9, piece.y);
        ctx.rotate(piece.angle);
        ctx.fillStyle = piece.color;
        const size = piece.size;
        if (piece.shape === 'heart') {
          ctx.beginPath();ctx.moveTo(0, size * .55);
          ctx.bezierCurveTo(-size * 1.4, -size * .2, -size * .55, -size, 0, -size * .35);
          ctx.bezierCurveTo(size * .55, -size, size * 1.4, -size * .2, 0, size * .55);
          ctx.fill();
        } else if (piece.shape === 'star') {
          ctx.beginPath();
          for (let tip=0; tip<8; tip++) {
            const radius = tip % 2 ? size * .25 : size;
            const angle = tip * Math.PI / 4;
            if (tip === 0) ctx.moveTo(Math.cos(angle)*radius, Math.sin(angle)*radius);
            else ctx.lineTo(Math.cos(angle)*radius, Math.sin(angle)*radius);
          }
          ctx.closePath();ctx.fill();
        } else {
          ctx.scale(1, Math.max(.25, Math.abs(Math.cos(progress * 12 + piece.phase))));
          ctx.fillRect(-size / 2, -size / 2, size, size * .55);
        }
        ctx.restore();
      });
      celebrationFrame = requestAnimationFrame(frame);
    }
    celebrationFrame = requestAnimationFrame(frame);
  }
  let audio;
  let master;
  let musicOn = false;
  let musicTimer;
  let musicStep = 0;
  let musicStarting = false;
  // Giai điệu hộp nhạc tự tạo, chỉ tổng hợp âm thanh sau khi người xem bấm bật.
  const melody = [72, 76, 79, 76, 74, 77, 81, 79, 76, 72, 74, 76, 79, 76, 74, 0, 72, 76, 79, 84, 81, 79, 77, 76, 74, 77, 76, 74, 72, 0, 0, 0];
  function tone(note, time, volume, duration = 1.25) {
    if (!note || !audio || audio.state !== 'running') return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(gain);gain.connect(master);
    oscillator.start(time);oscillator.stop(time + duration + .1);
  }
  function musicTick() {
    if (!musicOn || document.hidden || !audio || audio.state !== 'running') return;
    tone(melody[musicStep % melody.length], audio.currentTime, .16);
    if (musicStep % 4 === 0) tone([48, 53, 55, 48][Math.floor(musicStep / 4) % 4], audio.currentTime, .08, 2);
    musicStep++;
  }
  $('#sound-toggle').addEventListener('click', async () => {
    if (musicStarting) return;
    musicStarting = true;
    try {
      if (!audio) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error('Audio unavailable');
        audio = new AudioContextClass();
        master = audio.createGain();master.gain.value = .35;master.connect(audio.destination);
      }
      if (musicOn) {
        musicOn = false;
        clearInterval(musicTimer);
        await audio.suspend();
      } else {
        await audio.resume();
        musicOn = true;
        musicTick();
        musicTimer = setInterval(musicTick, 430);
      }
      $('#sound-toggle').setAttribute('aria-pressed', String(musicOn));
      $('#sound-toggle').setAttribute('aria-label', musicOn ? 'Tắt nhạc hộp nhạc' : 'Bật chút nhạc');
      $('#sound-toggle').querySelector('span').textContent = musicOn ? 'Tắt nhạc nhé' : 'Bật chút nhạc';
    } catch {
      musicOn = false;
      clearInterval(musicTimer);
      $('#sound-toggle').setAttribute('aria-pressed', 'false');
      toast('Trình duyệt chưa phát được nhạc. Cậu vẫn có thể mở mọi món quà nhé.');
    } finally { musicStarting = false; }
  });
  document.addEventListener('visibilitychange', () => {
    if (audio && musicOn) {
      (document.hidden ? audio.suspend() : audio.resume()).catch(() => {});
    }
  });
  window.addEventListener('pagehide', () => {
    clearInterval(musicTimer);
    clearTimeout(toastTimer);
    cancelAnimationFrame(celebrationFrame);
    if (audio && audio.state !== 'closed') audio.close().catch(() => {});
    revokeUploads();
  });
  renderMemories();
})();
