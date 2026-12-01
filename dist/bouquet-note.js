(() => {
  'use strict';

  const picture = document.querySelector('#bouquet picture');
  if (!picture) return;

  const art = document.createElement('div');
  art.className = 'bouquet-note-art';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'bouquet-note-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'bouquet-note');

  const ribbon = document.createElement('span');
  ribbon.className = 'bouquet-note-ribbon';
  ribbon.setAttribute('aria-hidden', 'true');
  toggle.append(ribbon, 'Thiệp nhỏ');

  const note = document.createElement('p');
  note.id = 'bouquet-note';
  note.className = 'bouquet-note-paper';
  note.textContent = 'Hôm nay nhớ ăn món cậu thích nhé.';
  note.hidden = true;

  picture.before(art);
  art.append(picture, toggle);
  art.after(note);

  function setOpen(isOpen) {
    toggle.setAttribute('aria-expanded', String(isOpen));
    note.hidden = !isOpen;
  }

  toggle.addEventListener('click', () => {
    const opening = note.hidden;
    setOpen(opening);
    if (opening) note.scrollIntoView({ block: 'nearest' });
  });
  window.addEventListener('birthday:project-loaded', () => setOpen(false));
})();
