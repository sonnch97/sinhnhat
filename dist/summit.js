(() => {
  'use strict';
  const section = document.getElementById('summit');
  if (!section) return;

  const chapters = [
    {
      id: 'sunset', title: 'Hoàng hôn', pictures: [
        ['Biển mây hồng', 'nhìn mặt trời lặn trên biển mây hồng'],
        ['Trời đỏ', 'bước lên mỏm đá dưới bầu trời đỏ rực'],
        ['Mây tím', 'giữ vành mũ trước biển mây tím']
      ]
    },
    {
      id: 'night', title: 'Trời sao', pictures: [
        ['Dải Ngân Hà', 'chống tay lên hông, ngẩng nhìn dải Ngân Hà'],
        ['Trăng non', 'ngồi trên phiến đá ngắm trăng non và đèn thung lũng'],
        ['Sao băng', 'chỉ tay lên vệt sao băng trên nền trời xanh đậm']
      ]
    },
    {
      id: 'dawn', title: 'Bình minh', pictures: [
        ['Nắng đầu ngày', 'dang tay về phía mặt trời đang mọc trên biển mây'],
        ['Hoa sườn núi', 'quỳ một gối, cúi xuống ngắm hoa bên mỏm đá lúc bình minh'],
        ['Núi trong sương', 'giữ gậy ngang sau lưng, nhìn sương mỏng giữa những triền núi']
      ]
    }
  ];
  const pictures = [];
  const gallery = section.querySelector('#summit-gallery');
  const viewer = document.getElementById('summit-viewer');
  const art = viewer.querySelector('#summit-art');
  const count = viewer.querySelector('#summit-count');
  const previous = viewer.querySelector('#summit-prev');
  const next = viewer.querySelector('#summit-next');
  let current = -1;
  let opener;

  function populate() {
    if (gallery.childElementCount) return;
    for (const chapter of chapters) {
      const group = document.createElement('section');
      const grid = document.createElement('ol');
      group.dataset.summitMood = chapter.id;
      group.className = 'summit-chapter';
      group.setAttribute('aria-label', chapter.title);
      grid.className = 'summit-grid';
      grid.setAttribute('role', 'list');

      for (const [slot, [name, description]] of chapter.pictures.entries()) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        const image = document.createElement('img');
        const file = 'assets/summit/' + chapter.id + '-' + (slot + 1) + '.webp?v=3';
        const alt = 'Nhìn từ phía sau, cô gái mặc áo khoác hồng và quần gió trắng, đội mũ lưỡi trai và cầm gậy leo núi ' + description + '.';
        item.className = 'summit-card';
        button.className = 'summit-open';
        button.type = 'button';
        button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-label', 'Xem tranh ' + name);
        button.dataset.summitIndex = pictures.length;
        image.width = 1536;
        image.height = 1024;
        image.loading = chapter.id === 'sunset' ? 'eager' : 'lazy';
        if (pictures.length === 0) image.fetchPriority = 'high';
        image.decoding = 'async';
        image.alt = '';
        image.src = file;
        button.append(image);
        item.append(button);
        grid.append(item);
        pictures.push({ file, name, alt });
      }
      group.append(grid);
      gallery.append(group);
    }
  }

  function show(index) {
    const picture = pictures[index];
    if (!picture || current === index) return;
    current = index;
    viewer.setAttribute('aria-label', picture.name);
    art.alt = picture.alt;
    art.src = picture.file;
    count.textContent = (index + 1) + ' / ' + pictures.length;
    previous.disabled = index === 0;
    next.disabled = index === pictures.length - 1;
    if (viewer.open && document.activeElement === previous && previous.disabled) next.focus();
    if (viewer.open && document.activeElement === next && next.disabled) previous.focus();
  }

  gallery.addEventListener('click', event => {
    const button = event.target.closest('[data-summit-index]');
    if (!button) return;
    opener = button;
    show(Number(button.dataset.summitIndex));
    if (window.BirthdayMotion) window.BirthdayMotion.openDialog(viewer);
    else viewer.showModal();
  });
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    opener = undefined;
  });

  window.addEventListener('birthday:scene-change', event => {
    if (event.detail?.id === 'summit') populate();
  });
  if (window.BirthdayStory?.current === 'summit') populate();
})();

