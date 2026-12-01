// Xem ảnh toàn màn hình: nền là chính ảnh làm mờ, chạm ảnh để ẩn/hiện chú thích, vuốt để chuyển ảnh.
(() => {
  'use strict';
  const dialog = document.getElementById('photo-dialog');
  const image = document.getElementById('photo-dialog-image');
  if (!dialog || !image) return;
  dialog.classList.add('photo-viewer');
  const backdrop = document.createElement('div');
  backdrop.className = 'photo-viewer-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  dialog.prepend(backdrop);

  function syncBackdrop() {
    const src = image.getAttribute('src');
    if (src) backdrop.style.backgroundImage = `url(${JSON.stringify(src)})`;
  }
  new MutationObserver(syncBackdrop).observe(image, { attributes: true, attributeFilter: ['src'] });

  // Ảnh chừa đúng chỗ cho phần chú thích bên dưới.
  const copy = dialog.querySelector('.photo-dialog-copy');
  if (copy && 'ResizeObserver' in window) new ResizeObserver(() => dialog.style.setProperty('--copy-h', copy.offsetHeight + 'px')).observe(copy);

  const note = document.getElementById('photo-dialog-note');
  const tools = document.createElement('div');
  tools.className = 'photo-note-tools';
  tools.hidden = true;
  tools.innerHTML = '<button id="photo-note-edit" class="photo-note-button" type="button">Sửa mô tả</button>' +
    ' <button id="photo-delete" class="photo-note-button" type="button">Xóa ảnh</button>' +
    '<div id="photo-delete-confirm" hidden><p>Xóa ảnh này khỏi hộp kỷ niệm?</p>' +
    '<div class="photo-note-actions"><button id="photo-delete-yes" class="photo-note-button" type="button">Xóa khỏi album</button>' +
    '<button id="photo-delete-cancel" class="photo-note-button" type="button">Giữ ảnh</button></div></div>' +
    '<span id="photo-note-status" role="status"></span>' +
    '<form id="photo-note-form" hidden><label for="photo-note-input">Mô tả ảnh</label>' +
    '<textarea id="photo-note-input" rows="3" maxlength="10000"></textarea>' +
    '<div class="photo-note-actions"><button id="photo-note-save" class="photo-note-button" type="submit">Lưu mô tả</button>' +
    '<button id="photo-note-cancel" class="photo-note-button" type="button">Hủy</button></div></form>';
  note.after(tools);
  const edit = tools.querySelector('#photo-note-edit');
  const form = tools.querySelector('#photo-note-form');
  const input = tools.querySelector('#photo-note-input');
  const status = tools.querySelector('#photo-note-status');
  const remove = tools.querySelector('#photo-delete');
  const confirmation = tools.querySelector('#photo-delete-confirm');
  let photoId;
  let editingId;

  function syncNoteTools() {
    tools.hidden = !photoId || document.documentElement.classList.contains('recipient-view') ||
      window.BirthdayStory?.current !== 'memories' ||
      !!document.querySelector('#slideshow-controls:not([hidden])');
  }

  function finishEdit(focus = false) {
    editingId = undefined;
    form.hidden = true;
    edit.hidden = false;
    remove.hidden = false;
    confirmation.hidden = true;
    note.hidden = false;
    dialog.classList.remove('is-editing-note');
    if (focus && !tools.hidden) edit.focus({ preventScroll: true });
  }

  window.BirthdayAlbum.restoreBundledNotes();
  window.addEventListener('birthday:photo-change', event => {
    if (editingId || !confirmation.hidden) finishEdit();
    photoId = event.detail.id;
    status.textContent = '';
    syncNoteTools();
  });
  window.addEventListener('birthday:slideshow-state', syncNoteTools);
  dialog.addEventListener('close', () => finishEdit());
  dialog.addEventListener('cancel', event => {
    if (!editingId && confirmation.hidden) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    finishEdit(true);
  }, true);

  remove.addEventListener('click', () => {
    if (tools.hidden) return;
    confirmation.hidden = false;
    edit.hidden = remove.hidden = true;
    tools.querySelector('#photo-delete-cancel').focus();
  });
  tools.querySelector('#photo-delete-cancel').addEventListener('click', () => finishEdit(true));
  tools.querySelector('#photo-delete-yes').addEventListener('click', () => {
    if (tools.hidden || confirmation.hidden) return;
    const id = photoId;
    finishEdit();
    if (window.BirthdayAlbum.remove(id) && dialog.open) edit.focus({ preventScroll: true });
  });

  edit.addEventListener('click', () => {
    const photo = window.BirthdayAlbum.list().find(item => item.id === photoId);
    if (!photo || tools.hidden) return;
    editingId = photo.id;
    input.value = photo.note;
    status.textContent = '';
    edit.hidden = true;
    remove.hidden = true;
    note.hidden = true;
    form.hidden = false;
    dialog.classList.add('is-editing-note');
    input.focus();
  });
  tools.querySelector('#photo-note-cancel').addEventListener('click', () => finishEdit(true));
  form.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || !['Enter', 's'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    form.requestSubmit();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (editingId !== photoId || tools.hidden) return;
    const result = window.BirthdayAlbum.updateNote(editingId, input.value);
    finishEdit(true);
    if (result) status.textContent = result.persisted
      ? 'Đã lưu trên trình duyệt này.'
      : 'Đã sửa. Lưu project hoặc xuất ZIP để giữ thay đổi.';
  });

  image.addEventListener('click', () => {
    if (!editingId) dialog.classList.toggle('is-immersive');
  });
  dialog.addEventListener('close', () => dialog.classList.remove('is-immersive'));

  // Vuốt ngang để đổi ảnh, vuốt xuống để đóng.
  let start = null;
  dialog.addEventListener('touchstart', event => {
    if (editingId || event.touches.length !== 1 || event.target.closest('button, a, input, .photo-dialog-copy')) { start = null; return; }
    start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  dialog.addEventListener('touchend', event => {
    if (!start) return;
    const touch = event.changedTouches[0], dx = touch.clientX - start.x, dy = touch.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) document.getElementById(dx < 0 ? 'next-photo' : 'prev-photo')?.click();
    else if (dy > 90 && dy > Math.abs(dx) * 1.5) dialog.querySelector('.dialog-close')?.click();
  }, { passive: true });
  dialog.addEventListener('touchcancel', () => { start = null; }, { passive: true });
})();
