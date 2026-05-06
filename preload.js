const { contextBridge, ipcRenderer } = require('electron');
const allowedModules = new Set(['schedule', 'todo', 'pomodoro', 'countdown']);

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('minimize-app'),
  close: () => ipcRenderer.send('close-app'),
  openModule: (moduleKey) => {
    if (allowedModules.has(moduleKey)) {
      ipcRenderer.send('open-module', moduleKey);
    }
  },
  onModuleClosed: (callback) => {
    if (typeof callback !== 'function') return () => {};

    const listener = (_event, moduleKey) => {
      if (allowedModules.has(moduleKey)) callback(moduleKey);
    };

    ipcRenderer.on('module-closed', listener);
    return () => ipcRenderer.removeListener('module-closed', listener);
  }
});
