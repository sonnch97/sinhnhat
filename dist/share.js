(() => {
  'use strict';
  const button = document.querySelector('#share-open');
  const dialog = document.querySelector('#share-dialog');
  const status = document.querySelector('#share-status');
  if (!button || !dialog || location.protocol !== 'https:') return;

  fetch('share.json', { cache: 'no-store' }).then(async response => {
    if (!response.ok) throw new Error('missing share settings');
    const { url } = await response.json();
    const publicUrl = new URL(url);
    if (publicUrl.protocol !== 'https:' || publicUrl.origin !== location.origin) return;

    button.hidden = false;
    const link = dialog.querySelector('#share-url');
    link.href = publicUrl.href;
    link.textContent = publicUrl.href;
    dialog.querySelector('#share-qr').alt = `Mã QR dẫn tới ${publicUrl.href}`;
    button.addEventListener('click', () => {
      status.textContent = '';
      const open = window.BirthdayMotion?.openDialog;
      if (open) open(dialog);
      else dialog.showModal();
    });
    dialog.querySelector('#share-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(publicUrl.href);
        status.textContent = 'Đã sao chép link. Gửi cho người nhận nhé!';
      } catch {
        status.textContent = 'Hãy chạm và giữ đường dẫn phía trên để sao chép.';
      }
    });
  }).catch(() => {
    // The QR action only appears when the published URL is known.
  });
})();
