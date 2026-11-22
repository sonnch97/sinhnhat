(() => {
  'use strict';
  const base = 'assets/themes/zoro/';
  // Theme illustrations are separate from the recipient's album and custom cover.
  const images = [
    ['.hero-cat', 'zoro-gift.png', 'Zoro chibi mang một món quà sinh nhật trên tàu Sunny'],
    ['.photo-front img', 'zoro-siesta.png', 'Zoro ngủ dưới cây cam trên tàu Sunny'],
    ['.photo-back img', 'zoro-birthday.png', 'Zoro bên bánh sinh nhật và lá thư'],
    ['.cake-illustration img', 'zoro-birthday.png', 'Zoro chibi bên chiếc bánh kem có ba ngọn nến'],
    ['.letter-cat img', 'zoro-birthday.png', 'Zoro giữ lá thư có dấu trái tim xanh'],
    ['.story-ending-cat', 'zoro-gift.png', 'Một món quà từ Zoro dành cho cậu'],
    ['.zoro-note img', 'zoro-siesta.png', 'Kiếm sĩ Zoro đang nghỉ ngơi'],
    ['#gift-dialog > img', 'zoro-gift.png', 'Zoro mang quà đến cho cậu'],
    ['#zoro-dialog > img', 'zoro-gift.png', 'Zoro chibi với ba thanh kiếm và món quà']
  ].map(([selector, file, alt]) => {
    const element = document.querySelector(selector);
    return { element, file, alt, originalSrc: element?.getAttribute('src'), originalAlt: element?.getAttribute('alt') || '' };
  });
  const copy = [
    ['.hero-note', 'lên tàu nhé, Zoro đã giữ quà cho cậu rồi ♡'],
    ['.photo-front span', 'một giấc ngủ bình yên'],
    ['.photo-back span', 'một ngày thật đáng nhớ'],
    ['.cake-note', 'một chiếc bánh từ tàu Sunny…'],
    ['.zoro-note h3', 'Có một kiếm sĩ đang trông quà cho cậu.'],
    ['#gift-dialog h2', name => 'Lên tàu thôi, ' + name + '!'],
    ['#gift-dialog > p', (_name, pink) => pink ? 'Biển hồng lúc hoàng hôn và một người bạn đồng hành đang chờ cậu.' : 'Biển xanh, một người bạn đồng hành và thật nhiều điều dễ thương đang chờ cậu.'],
    ['#zoro-dialog h2', 'Zoro, người giữ món quà.'],
    ['#zoro-dialog > p', name => 'Hôm nay nhận nhiệm vụ đặc biệt: trông quà, giữ bánh và chúc ' + name + ' thật vui.'],
    ['#zoro-dialog > button.button', 'Rõ rồi, kiếm sĩ! ♡']
  ].map(([selector, value]) => { const element = document.querySelector(selector); return { element, value, original: element?.textContent || '' }; });
  const moments = document.createElement('aside'); moments.className = 'zoro-moments'; moments.hidden = true; moments.setAttribute('aria-label', 'Những khoảnh khắc Zoro chibi');
  const heading = document.createElement('div'); heading.className = 'zoro-moments-heading';
  const label = document.createElement('span'); label.textContent = 'NHẬT KÝ TRÊN TÀU SUNNY';
  const title = document.createElement('h3');
  const note = document.createElement('p'); note.textContent = 'Ba bức tranh nhỏ cùng cậu đi qua hải trình hôm nay.';
  heading.append(label, title, note); moments.append(heading);
  const grid = document.createElement('div'); grid.className = 'zoro-moment-grid';
  for (const [file, title, description] of [
    ['zoro-gift.png', 'Một lời hứa nhỏ', 'Món quà đã ở đây. Nụ cười của cậu cũng vậy nhé.'],
    ['zoro-siesta.png', 'Bình yên trên boong tàu', 'Có những ngày chỉ cần gió biển và một giấc ngủ ngon.'],
    ['zoro-birthday.png', 'Hôm nay là ngày của cậu', 'Bánh, một lá thư và những điều tốt đẹp phía trước.']
  ]) {
    const figure = document.createElement('figure'), image = document.createElement('img'), caption = document.createElement('figcaption'), strong = document.createElement('strong'), text = document.createElement('span');
    image.dataset.zoroSrc = base + file; image.alt = title + ' — tranh Zoro chibi màu nước'; image.width = 1254; image.height = 1254; image.loading = 'lazy';
    strong.textContent = title; text.textContent = description; caption.append(strong, text); figure.append(image, caption); grid.append(figure);
  }
  moments.append(grid); document.querySelector('#memories .section-heading')?.after(moments);
  const compliment = document.getElementById('compliment'), originalCompliment = compliment?.textContent, zoroCompliment = 'Có một người bạn đồng hành đang chờ cậu trên tàu Sunny.';
  let active = false;
  function render() {
    const theme = document.body.dataset.theme;
    const enabled = window.BirthdayStudioModel.isOnePiece(theme);
    const pink = theme === 'zoro-pink';
    const name = window.BIRTHDAY.recipient || 'bạn';
    if (enabled !== active) {
      for (const { element, file, alt, originalSrc, originalAlt } of images) if (element) {
        element.src = enabled ? base + file : originalSrc;
        element.alt = enabled ? alt : originalAlt.replaceAll('Hà M', name);
      }
      if (enabled) for (const image of moments.querySelectorAll('img')) image.src = image.dataset.zoroSrc;
      active = enabled;
    }
    moments.hidden = !enabled;
    title.textContent = pink ? 'Những phút giây màu hồng.' : 'Những phút giây màu xanh.';
    if (compliment && [originalCompliment, zoroCompliment].includes(compliment.textContent)) compliment.textContent = enabled ? zoroCompliment : originalCompliment;
    for (const { element, value, original } of copy) if (element) element.textContent = enabled ? typeof value === 'function' ? value(name, pink) : value : original.replaceAll('HÀ M', name.toLocaleUpperCase('vi')).replaceAll('Hà M', name);
  }
  window.addEventListener('birthday:theme-change', render);
  render();
})();
