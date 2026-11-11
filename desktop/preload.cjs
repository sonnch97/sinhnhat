const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('BirthdayDesktop', {
  state: value => ipcRenderer.send('birthday:state', { dirty: value.dirty === true, busy: value.busy === true }),
  save: value => ipcRenderer.invoke('birthday:save', { url: value.url, filename: value.filename, kind: value.kind }),
  closeAfterSave: () => ipcRenderer.invoke('birthday:close-after-save'),
  onCommand: callback => { const listener = (_event, command) => callback(command); ipcRenderer.on('birthday:command', listener); return () => ipcRenderer.removeListener('birthday:command', listener); }
});
