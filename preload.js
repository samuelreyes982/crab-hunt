const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('crabHunt', {
  onShow: (cb) => ipcRenderer.on('game:show', (_e, prompt) => cb(prompt)),
  onHide: (cb) => ipcRenderer.on('game:hide', cb),
  notifyHidden: () => ipcRenderer.send('game:hidden'),
  closeWindow: () => ipcRenderer.send('window:close'),
});
