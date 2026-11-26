const { app, BrowserWindow, protocol, Menu, session, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const sync = require('node:fs');
const origin = 'birthday://app', root = path.join(__dirname, 'web');
const testing = process.argv.includes('--smoke-test'), testOutput = testing && app.commandLine.getSwitchValue('test-output');
if (testing && app.commandLine.getSwitchValue('user-data-dir')) { const profile = app.commandLine.getSwitchValue('user-data-dir'); sync.mkdirSync(profile, { recursive: true }); app.setPath('userData', profile); }
protocol.registerSchemesAsPrivileged([{ scheme: 'birthday', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.gif': 'image/gif', '.avif': 'image/avif', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.flac': 'audio/flac', '.webm': 'audio/webm' };
const csp = "default-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self' blob:; font-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'";
let window, state = { dirty: false, busy: false }, allowClose = false, promptOpen = false, saveThenClose = false;
const pending = new Map();
function local(value) { try { const url = new URL(value); return url.protocol === 'birthday:' && url.hostname === 'app' && !url.port && !url.username && !url.password; } catch { return false; } }
function trusted(event) { return window && event.sender === window.webContents && event.senderFrame === window.webContents.mainFrame && local(event.senderFrame.url); }
async function serve(request) {
  try {
    if (!local(request.url) || !['GET', 'HEAD'].includes(request.method)) return new Response('Forbidden', { status: 403 });
    const pathname = decodeURIComponent(new URL(request.url).pathname), file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + path.sep)) return new Response('Forbidden', { status: 403 });
    const bytes = await fs.readFile(file), headers = { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Content-Security-Policy': csp, 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
    let start = 0, end = bytes.length - 1, code = 200;
    const rangeHeader = request.headers.get('range');
    if (rangeHeader) { const range = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader); if (!range) return new Response(null, { status: 416 }); start = Number(range[1]); end = range[2] ? Math.min(Number(range[2]), end) : end; if (start > end || start >= bytes.length) return new Response(null, { status: 416 }); code = 206; headers['Content-Range'] = `bytes ${start}-${end}/${bytes.length}`; }
    headers['Content-Length'] = bytes.length ? end - start + 1 : 0;
    return new Response(request.method === 'HEAD' ? null : bytes.subarray(start, end + 1), { status: code, headers });
  } catch { return new Response('Not found', { status: 404 }); }
}
function send(command) { window?.webContents.send('birthday:command', command); }
function registerBridge() {
  ipcMain.on('birthday:state', (event, value) => { if (trusted(event) && value) { state = { dirty: value.dirty === true, busy: value.busy === true }; window.setDocumentEdited(state.dirty); } });
  ipcMain.handle('birthday:close-after-save', event => { if (!trusted(event) || !saveThenClose) return false; allowClose = true; window.close(); return true; });
  ipcMain.handle('birthday:save', async (event, payload) => {
    if (!trusted(event) || !payload || typeof payload.url !== 'string' || !payload.url.startsWith('blob:' + origin + '/') || !['project', 'export'].includes(payload.kind)) throw Error('Yêu cầu lưu không hợp lệ.');
    const name = path.basename(String(payload.filename || '')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 180), extension = payload.kind === 'project' ? 'ham' : 'zip';
    if (!name.toLowerCase().endsWith('.' + extension)) throw Error('Định dạng lưu không hợp lệ.');
    let file;
    if (testOutput) { await fs.mkdir(testOutput, { recursive: true }); file = path.join(testOutput, name); }
    else { const answer = await dialog.showSaveDialog(window, { title: extension === 'ham' ? 'Lưu project sinh nhật' : 'Lưu website kèm nhạc', defaultPath: name, filters: [{ name: extension === 'ham' ? 'Project sinh nhật' : 'Website ZIP', extensions: [extension] }] }); if (answer.canceled) return { status: 'canceled' }; file = answer.filePath; }
    return new Promise((resolve, reject) => { const timer = setTimeout(() => { pending.delete(payload.url); reject(Error('Quá thời gian lưu tệp.')); }, 300000); pending.set(payload.url, { file, resolve, reject, timer }); window.webContents.downloadURL(payload.url); });
  });
  session.defaultSession.on('will-download', (event, item) => {
    const task = pending.get(item.getURL()); if (!task) { event.preventDefault(); return; }
    pending.delete(item.getURL()); item.setSavePath(task.file);
    item.once('done', (_event, result) => { clearTimeout(task.timer); if (result === 'completed') task.resolve({ status: 'saved' }); else if (result === 'cancelled') task.resolve({ status: 'canceled' }); else task.reject(Error('Không lưu được tệp. Hãy kiểm tra dung lượng và quyền ghi.')); });
  });
}
function createWindow() {
  window = new BrowserWindow({ width: 1380, height: 960, minWidth: 880, minHeight: 650, title: 'Món Quà Sinh Nhật', backgroundColor: '#fffafb', show: !testing, icon: path.join(__dirname, 'resources/icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: !testing } });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => { if (!local(url)) event.preventDefault(); });
  window.webContents.on('will-attach-webview', event => event.preventDefault());
  window.on('close', async event => {
    if (allowClose || (!state.dirty && !state.busy)) return;
    event.preventDefault(); if (promptOpen) return; promptOpen = true; saveThenClose = false;
    try {
      if (state.busy) { const answer = await dialog.showMessageBox(window, { type: 'question', message: 'Món quà đang được xử lý.', detail: 'Đợi tác vụ hoàn tất để giữ đủ ảnh và nhạc, hoặc đóng ngay.', buttons: ['Tiếp tục chờ', 'Đóng ngay'], defaultId: 0, cancelId: 0 }); if (answer.response === 1) { allowClose = true; window.close(); } return; }
      const answer = await dialog.showMessageBox(window, { type: 'question', message: 'Món quà có thay đổi chưa lưu.', detail: 'Lưu project .ham để giữ ảnh, nhạc và nội dung cho lần chỉnh tiếp theo.', buttons: ['Lưu rồi đóng', 'Đóng không lưu', 'Quay lại'], defaultId: 0, cancelId: 2, noLink: true });
      if (answer.response === 0) { saveThenClose = true; send('save-close'); } else if (answer.response === 1) { allowClose = true; window.close(); }
    } finally { promptOpen = false; }
  });
  window.on('closed', () => { window = null; });
  window.loadURL(origin + '/');
}
if (!testing && !app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (window) { if (window.isMinimized()) window.restore(); window.show(); window.focus(); } });
  app.whenReady().then(() => {
    app.setAppUserModelId('vn.galaxy.birthday'); protocol.handle('birthday', serve); registerBridge();
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false)); session.defaultSession.setPermissionCheckHandler(() => false);
    session.defaultSession.webRequest.onBeforeRequest((details, callback) => callback({ cancel: /^https?:/i.test(details.url) }));
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Món quà', submenu: [{ label: 'Chỉnh nội dung', accelerator: 'Ctrl+E', click: () => send('edit') }, { label: 'Mở project…', accelerator: 'Ctrl+O', click: () => send('open') }, { label: 'Lưu project…', accelerator: 'Ctrl+S', click: () => send('save') }, { label: 'Xuất website…', accelerator: 'Ctrl+Shift+S', click: () => send('export') }, { type: 'separator' }, { role: 'close', label: 'Đóng' }] }, { label: 'Chỉnh sửa', submenu: [{ role: 'undo', label: 'Hoàn tác văn bản' }, { role: 'redo', label: 'Làm lại văn bản' }, { role: 'cut', label: 'Cắt' }, { role: 'copy', label: 'Sao chép' }, { role: 'paste', label: 'Dán' }, { role: 'selectAll', label: 'Chọn tất cả' }] }, { label: 'Hiển thị', submenu: [{ role: 'resetZoom', label: 'Cỡ mặc định' }, { role: 'zoomIn', label: 'Phóng to' }, { role: 'zoomOut', label: 'Thu nhỏ' }, { role: 'togglefullscreen', label: 'Toàn màn hình' }] }]));
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}
module.exports = { getWindow: () => window, getState: () => state };
