(() => {
  'use strict';
  const ids = ['hero', 'memories', 'wish', 'letter', 'hug'];
  const labels = { hero: 'Chai thư', memories: 'Bưu thiếp', wish: 'Ngôi sao', letter: 'Dấu niêm phong', hug: 'Cái ôm' };
  const found = new Set();
  const $ = selector => document.querySelector(selector);
  const make = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text) node.textContent = text; return node; };
  const open = dialog => { window.BirthdayStudio?.pauseJourney(); if (!dialog.open) dialog.showModal(); };

  const progress = make('span', 'surprise-progress'); progress.id = 'surprise-progress'; progress.setAttribute('role', 'status'); progress.setAttribute('aria-live', 'polite');
  $('.story-chapter').append(progress);

  const bottle = make('button', 'surprise-bottle', '✦ Chai thư'); bottle.id = 'surprise-hero'; bottle.type = 'button'; bottle.setAttribute('aria-label', 'Nhặt chai thư bí mật ở lời chào');
  $('.hero-art').append(bottle);
  const bottleDialog = make('dialog', 'surprise-dialog surprise-bottle-dialog'); bottleDialog.id = 'surprise-bottle-dialog'; bottleDialog.setAttribute('aria-labelledby', 'surprise-bottle-title');
  bottleDialog.innerHTML = '<button class="surprise-close" type="button" aria-label="Đóng chai thư">×</button><span class="surprise-kicker">MẢNH BẢN ĐỒ 01 / 05</span><div class="surprise-big-icon" aria-hidden="true">✦</div><h2 id="surprise-bottle-title">Một lá thư trôi từ biển.</h2><p>Giữa biết bao hải trình, chiếc chai này vẫn tìm đúng đường đến cậu. Hãy để ý những góc nhỏ ở mỗi cảnh nhé.</p><button class="surprise-continue" type="button">Giữ lại mảnh bản đồ ♡</button>';
  document.body.append(bottleDialog);
  bottle.onclick = () => { discover('hero'); open(bottleDialog); };

  const postcard = make('aside', 'surprise-postcard'); postcard.id = 'surprise-postcard';
  postcard.innerHTML = '<span class="surprise-stamp" aria-hidden="true">✦</span><div><span class="surprise-kicker">MỘT BƯU THIẾP BỊ BỎ QUÊN</span><h3>Có gì phía sau tấm thiệp?</h3><p>Chỉ người tò mò mới đọc được dòng chữ bé xíu.</p></div><button id="surprise-memories" class="surprise-small-button" type="button">Lật bưu thiếp ↗</button><p id="surprise-postcard-reveal" class="surprise-reveal" hidden>Những kỷ niệm đẹp không cần hoàn hảo. Chỉ cần có cậu ở trong đó. <span>✧ Mảnh bản đồ 02 / 05</span></p>';
  $('.zoro-moments').after(postcard);
  $('#surprise-memories').onclick = () => { discover('memories'); postcard.classList.add('is-open'); $('#surprise-postcard-reveal').hidden = false; $('#surprise-memories').textContent = 'Đã tìm thấy ♡'; };

  const star = make('div', 'surprise-star'); star.id = 'surprise-wish'; star.hidden = true;
  star.innerHTML = '<span aria-hidden="true">✦</span><div><strong>Ngôi sao đã nghe thấy điều ước.</strong><p>Dù cậu không nói ra, mong điều ấy sớm thành hiện thực.</p><small>✧ Mảnh bản đồ 03 / 05</small></div>';
  $('#wish-message').after(star);
  window.addEventListener('birthday:wish-made', () => { discover('wish'); star.hidden = false; star.classList.add('is-open'); });

  const seal = make('div', 'surprise-seal'); seal.id = 'surprise-seal';
  seal.innerHTML = '<button id="surprise-letter" type="button" aria-expanded="false"><span aria-hidden="true">✉</span> Chạm vào dấu niêm phong</button><div id="surprise-letter-reveal" class="surprise-fold" hidden><span class="surprise-kicker">MẢNH BẢN ĐỒ 04 / 05</span><p>Đôi khi điều mình muốn nói nhất lại nằm ở cuối lá thư: cảm ơn cậu vì đã có mặt trên đời.</p></div>';
  $('.letter-paper').append(seal);
  $('#surprise-letter').onclick = () => { discover('letter'); $('#surprise-letter-reveal').hidden = false; $('#surprise-letter').setAttribute('aria-expanded', 'true'); $('#surprise-letter').textContent = '✉ Một lời nhắn nữa dành cho cậu'; };

  const treasure = make('div', 'surprise-treasure'); treasure.id = 'surprise-treasure'; treasure.setAttribute('aria-live', 'polite');
  treasure.innerHTML = '<span aria-hidden="true">✧</span><span id="surprise-treasure-text"></span><button id="surprise-open-final" type="button" hidden>Mở kho báu cuối ✦</button>';
  $('#hug-count').after(treasure);
  const finalDialog = make('dialog', 'surprise-dialog surprise-final-dialog'); finalDialog.id = 'surprise-final-dialog'; finalDialog.setAttribute('aria-labelledby', 'surprise-final-title');
  finalDialog.innerHTML = '<button class="surprise-close" type="button" aria-label="Đóng kho báu">×</button><span class="surprise-kicker">HẢI TRÌNH ĐÃ ĐỦ 5 MẢNH</span><img id="surprise-final-art" src="assets/cat-gift.svg" alt="Món quà bí mật" width="190" height="190"><h2 id="surprise-final-title">Cậu tìm thấy kho báu rồi!</h2><p id="surprise-final-message"></p><div class="surprise-final-quote"><span>✦ MỘT LỜI CHÚC RIÊNG</span><p id="surprise-final-wish"></p></div><div class="surprise-final-actions"><button id="surprise-another-wish" class="surprise-small-button" type="button">Rút thêm lời chúc ✦</button><button class="surprise-continue" type="button">Mang theo niềm vui này ♡</button></div>';
  document.body.append(finalDialog);
  let wishIndex = 0, finalOpened = false, finalTimer;
  function updateArt() { $('#surprise-final-art').src = window.BirthdayStudioModel.isOnePiece(document.body.dataset.theme) ? 'assets/themes/zoro/zoro-gift.png' : 'assets/cat-gift.svg'; }
  function nextWish() {
    const wishes = [...window.BIRTHDAY.wishes, ...window.BIRTHDAY.compliments].filter(Boolean);
    const wish = wishes.length ? wishes[wishIndex++ % wishes.length] : 'Mong mỗi ngày của cậu đều có một điều đáng yêu.';
    $('#surprise-final-wish').textContent = wish.replaceAll('Hà M', window.BIRTHDAY.recipient || 'cậu');
  }
  function finale() {
    if (found.size !== ids.length) return;
    updateArt(); const name = window.BIRTHDAY.recipient || 'cậu';
    $('#surprise-final-message').textContent = `Sau mọi cảnh, kho báu là nụ cười của ${name}. Mong chặng đường phía trước có thật nhiều ngày bình yên, những người để thương và điều đẹp đẽ để nhớ.`;
    nextWish(); finalOpened = true; open(finalDialog);
  }
  $('#surprise-open-final').onclick = finale;
  $('#surprise-another-wish').onclick = nextWish;
  window.addEventListener('birthday:theme-change', updateArt);

  function refresh() {
    progress.textContent = `✧ ${found.size} / ${ids.length} bí mật`;
    for (const id of ids) $(`#surprise-${id}`)?.setAttribute('data-found', String(found.has(id)));
    const missing = ids.filter(id => !found.has(id));
    $('#surprise-treasure-text').textContent = missing.length ? `Còn ${missing.length} mảnh bản đồ ở ${missing.map(id => labels[id]).join(', ')}.` : 'Đủ năm mảnh rồi! Kho báu đang chờ cậu.';
    $('#surprise-open-final').hidden = missing.length > 0;
    treasure.classList.toggle('is-ready', missing.length === 0);
  }
  function discover(id) { if (found.has(id)) return false; found.add(id); refresh(); return true; }
  window.addEventListener('birthday:hug-sent', () => {
    const fresh = discover('hug');
    if (fresh && found.size === ids.length) { clearTimeout(finalTimer); finalTimer = setTimeout(() => { if (window.BirthdayStory.current === 'hug' && !document.querySelector('dialog[open]')) finale(); }, 750); }
  });
  window.addEventListener('birthday:project-loaded', () => {
    clearTimeout(finalTimer); finalDialog.close(); bottleDialog.close(); found.clear(); wishIndex = 0; finalOpened = false;
    postcard.classList.remove('is-open'); $('#surprise-postcard-reveal').hidden = true; $('#surprise-memories').textContent = 'Lật bưu thiếp ↗';
    star.hidden = true; star.classList.remove('is-open'); $('#surprise-letter-reveal').hidden = true; $('#surprise-letter').setAttribute('aria-expanded', 'false'); $('#surprise-letter').innerHTML = '<span aria-hidden="true">✉</span> Chạm vào dấu niêm phong';
    refresh();
  });
  for (const dialog of [bottleDialog, finalDialog]) {
    dialog.querySelectorAll('.surprise-close, .surprise-continue').forEach(button => button.onclick = () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  }
  window.BirthdaySurprises = { get found() { return [...found]; }, get finalOpened() { return finalOpened; } };
  updateArt(); refresh();
})();
