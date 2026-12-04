/* Zoi — preload. Runs sandboxed; exposes a small, fixed bridge:
   • a flag so the layout can make room for the window controls
   • read/write of this Mac's data files (~/Documents/Zoi by default)
   • native Save / Open dialogs for export and import */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('zoiDesktop', {
  platform: process.platform,
  readData: (key) => ipcRenderer.sendSync('zoi:read', String(key)),
  writeData: (key, text) => ipcRenderer.invoke('zoi:write', String(key), String(text)),
  writeDataSync: (key, text) => ipcRenderer.sendSync('zoi:write-sync', String(key), String(text)),
  fileInfo: (key) => ipcRenderer.invoke('zoi:info', String(key)),
  reveal: (key) => ipcRenderer.invoke('zoi:reveal', String(key)),
  chooseFolder: () => ipcRenderer.invoke('zoi:choose-dir'),
  saveAs: (name, text) => ipcRenderer.invoke('zoi:save-as', String(name), String(text)),
  openFile: () => ipcRenderer.invoke('zoi:open')
});

window.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('desktop', 'desktop-' + process.platform);
});
