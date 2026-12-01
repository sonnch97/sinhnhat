// Bản dành cho người nhận và vài chỗ sắp lại bố cục.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  // Người tạo quà chạy trên máy (npm run dev) hoặc bản EXE. Link đã đăng và website ZIP là bản người nhận.
  // ?view: xem thử bản người nhận ngay trên máy. ?edit: hiện công cụ trên link đã đăng.
  const onCreatorMachine = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.protocol === 'birthday:';
  const creator = params.has('edit') || (onCreatorMachine && !params.has('view') && !params.has('preview'));
  document.documentElement.classList.toggle('recipient-view', !creator);

  // Cho ảnh lên trước: bưu thiếp bí mật xuống cuối album.
  const postcard = $('#surprise-postcard'), pagination = $('#memories .album-pagination');
  if (postcard && pagination) pagination.after(postcard);
})();
