(() => {
  'use strict';
  const $ = selector => document.querySelector(selector), editor = $('#music-editor');
  let operation, worker, rejectWorker, downloadUrl;
  const abortError = () => new DOMException('Đã hủy đóng gói', 'AbortError');
  const safePath = path => typeof path === 'string' && !/[:\\?#]/.test(path) && !path.startsWith('/') && !path.split('/').some(part => !part || part === '..' || part === '.');
  function setProgress(value, message) { $('#music-export-progress').value = value; $('#music-export-status').textContent = message; }
  async function fetchBlob(path, signal) {
    if (!safePath(path)) throw Error('Đường dẫn tài nguyên không hợp lệ.');
    const url = new URL(path, document.baseURI);
    const response = await fetch(url, { signal }); if (!response.ok) throw Error(`Không tải được ${path}. Hãy mở website qua máy chủ rồi xuất lại.`);
    return response.blob();
  }
  function cancel() { if (!operation) return; operation.abort(); worker?.terminate(); rejectWorker?.(abortError()); }
  $('#music-export-cancel').onclick = cancel; window.addEventListener('birthday:cancel-export', cancel);
  $('#music-export').onclick = async () => {
    if (operation) return;
    if (location.protocol === 'file:') { window.BirthdayMusic.notify('Để xuất ZIP, hãy mở bản website qua máy chủ cục bộ hoặc địa chỉ website. Gói đã giải nén vẫn xem và nghe được bằng index.html.'); return; }
    operation = new AbortController(); const { signal } = operation;
    window.BirthdayStudio?.setExportBusy(true);
    editor.dataset.exporting = 'true'; window.BirthdayMusic.refresh();
    $('#music-export-progress').hidden = false; $('#music-export-cancel').hidden = false; setProgress(0, 'Đang chuẩn bị website và những bài hát…');
    try {
      const { config, tracks } = await window.BirthdayMusic.exportSnapshot();
      const response = await fetch(new URL('site-files.json', document.baseURI), { signal });
      if (!response.ok) throw Error('Danh sách tài nguyên chưa có. Hãy chạy npm run package để chuẩn bị website.');
      const manifest = await response.json(); if (!Array.isArray(manifest.files) || manifest.files.some(path => !safePath(path))) throw Error('Danh sách tài nguyên không hợp lệ.');
      const album = window.BirthdayAlbum.list();
      const replacements = new Set(['music-config.js', 'content.js', 'site-files.json', 'HUONG-DAN.txt']);
      const files = [...new Set(manifest.files)].filter(path => !replacements.has(path) && !path.startsWith('assets/music/') && !path.startsWith('assets/demo100/') && !path.startsWith('assets/memories/'));
      const entries = [];
      for (let i = 0; i < files.length; i++) {
        if (signal.aborted) throw abortError();
        entries.push({ name: files[i], blob: await fetchBlob(files[i], signal) });
        setProgress((i + 1) / files.length * 55, `Đang gom tài nguyên website ${i + 1}/${files.length}…`);
      }
      const bundledTracks = [];
      for (let i = 0; i < tracks.length; i++) {
        if (signal.aborted) throw abortError(); const track = tracks[i];
        const extension = /\.(mp3|m4a|aac|wav|ogg|flac|webm)$/i.exec(track.fileName)?.[1].toLowerCase();
        if (!extension) throw Error('Một bài hát có định dạng chưa được hỗ trợ.');
        const blob = track.blob || await fetchBlob(track.src, signal), name = window.BirthdayMusicModel.validPath(track.src) ? track.src : `assets/music/${track.id}.${extension}`;
        entries.push({ name, blob }); bundledTracks.push({ id: track.id, title: track.title, fileName: track.fileName, type: blob.type, size: blob.size, src: name });
        setProgress(55 + (i + 1) / Math.max(1, tracks.length) * 15, `Đang thêm bài hát ${i + 1}/${tracks.length}…`);
      }
      setProgress(70, 'Đang thêm album, ảnh bìa và lời nhắn…');
      const content = await window.BirthdayStudio.buildContent(entries, signal);
      entries.push({ name: 'content.js', blob: new Blob(['window.BIRTHDAY = ' + JSON.stringify(content).replace(/</g, '\\u003c') + ';\n'], { type: 'text/javascript' }) });
      config.id = 'gift-' + crypto.randomUUID(); config.tracks = bundledTracks;
      entries.push({ name: 'assets/music/DANH-SACH-NHAC.txt', blob: new Blob([
        'THAY NHẠC\n\nChép MP3 mới đè lên đúng tệp, giữ nguyên tên và đường dẫn. Dùng đúng định dạng ghi ở tên tệp.\nTải lại trang, bấm bật nhạc. Xuất ZIP lại để gửi bản đã thay.\n\n' +
        bundledTracks.map(track => track.src + '\n  ' + track.title).join('\n\n')
      ], { type: 'text/plain;charset=utf-8' }) });
      const serialized = JSON.stringify(config).replace(/</g, '\\u003c');
      entries.push({ name: 'music-config.js', blob: new Blob(['window.BIRTHDAY_MUSIC = ' + serialized + ';\n'], { type: 'text/javascript' }) });
      entries.push({ name: 'HUONG-DAN.txt', blob: new Blob([`GỬI HÀ M — MÓN QUÀ KÈM NHẠC\n\nGiải nén toàn bộ ZIP, giữ nguyên các thư mục và mở index.html.\nBấm Bật chút nhạc để bắt đầu. Nhạc tự đổi theo từng cảnh/ảnh đã chọn.\nCác file nhạc nằm trong assets/music/ và đã đi cùng website.\n\nCó thể đưa toàn bộ thư mục lên một dịch vụ website tĩnh để gửi đường dẫn.\nMuốn chỉnh và xuất ZIP lần nữa, mở website qua máy chủ HTTP.\nCác file ảnh/nhạc đã thêm được đóng gói trong thư mục này; không cần dữ liệu trình duyệt của người gửi.\n`], { type: 'text/plain;charset=utf-8' }) });
      entries.push({ name: 'site-files.json', blob: new Blob([JSON.stringify({ version: 1, files: [...entries.map(entry => entry.name), 'site-files.json'] }, null, 2)], { type: 'application/json' }) });
      if (signal.aborted) throw abortError();
      const blob = await new Promise((resolve, reject) => {
        rejectWorker = reject; worker = new Worker(new URL('zip-worker.js', document.baseURI));
        worker.onerror = () => reject(Error('Không đóng gói được. Hãy thử lại với ít nhạc hơn.'));
        worker.onmessage = ({ data }) => {
          if (data.type === 'progress') setProgress(70 + data.value * .3, `Đang đóng gói ${data.index}/${data.count} tệp…`);
          else if (data.type === 'complete') resolve(data.blob); else reject(Error(data.message));
        };
        worker.postMessage({ entries });
      });
      if (signal.aborted) throw abortError();
      if (downloadUrl) URL.revokeObjectURL(downloadUrl); downloadUrl = URL.createObjectURL(blob);
      const saved = await window.BirthdayFiles.save(blob, 'ha-m-birthday-kem-nhac.zip', 'export');
      if (!saved) { setProgress(100, 'Đã hủy lưu ZIP; bạn có thể xuất lại.'); return; }
      setProgress(100, `Đã tạo gói ${(blob.size / 1024 / 1024).toFixed(1)} MB · ${tracks.length} bài hát riêng · ${album.length} ảnh. Hãy gửi toàn bộ ZIP cho người nhận.`);
      window.BirthdayMusic.notify('Đã tạo gói website kèm nhạc. Hãy giữ nguyên các thư mục khi giải nén nhé.');
    } catch (error) {
      setProgress(0, error.name === 'AbortError' ? 'Đã hủy đóng gói; các lựa chọn nhạc vẫn được giữ lại.' : error.message);
      if (error.name !== 'AbortError') window.BirthdayMusic.notify(error.message || 'Không tạo được gói website.');
    } finally {
      worker?.terminate(); worker = null; rejectWorker = null; operation = null; delete editor.dataset.exporting; $('#music-export-cancel').hidden = true; window.BirthdayMusic.refresh();
      window.BirthdayStudio?.setExportBusy(false);
    }
  };
  window.addEventListener('pagehide', () => { cancel(); if (downloadUrl) URL.revokeObjectURL(downloadUrl); });
})();
