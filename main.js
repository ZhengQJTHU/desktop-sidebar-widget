const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');

const childWindows = {}; // 存储子窗口引用
let mainWindow = null;
const allowedModules = new Set(['schedule', 'todo', 'pomodoro', 'countdown']);
const devServerUrl = process.env.VITE_DEV_SERVER_URL;

const getWindowUrl = (moduleKey) => {
  const url = new URL(devServerUrl);
  if (moduleKey) url.searchParams.set('module', moduleKey);
  return url.toString();
};

const loadApp = (win, moduleKey) => {
  if (devServerUrl) {
    win.loadURL(getWindowUrl(moduleKey));
    return;
  }

  win.loadFile(path.join(__dirname, 'dist', 'index.html'), moduleKey ? {
    query: { module: moduleKey }
  } : undefined);
};

// 单例锁，防止多开
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 350,            
      height: 750,           
      frame: false,          
      transparent: true,     
      resizable: true,       
      hasShadow: true,
      show: false, // 先隐藏防止白屏
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        backgroundThrottling: false 
      }
    });

    loadApp(mainWindow);

    mainWindow.once('ready-to-show', () => {
      mainWindow.show();
    });

    // 主窗口关闭，强制退出所有
    mainWindow.on('closed', () => {
      app.quit();
    });

    ipcMain.on('minimize-app', (event) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        win.minimize();
    });

    ipcMain.on('close-app', (event) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        if (win === mainWindow) {
            app.quit(); // 主窗口关闭则退出程序
        } else {
            win.close(); // 子窗口只是关闭自己
        }
    });
  }

  // --- 处理子窗口打开逻辑 ---
  ipcMain.on('open-module', (event, moduleKey) => {
    if (!allowedModules.has(moduleKey)) return;

    if (childWindows[moduleKey]) {
      childWindows[moduleKey].focus();
      return;
    }

    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    const childWin = new BrowserWindow({
      width: 400, // 子窗口默认大一点
      height: 500,
      x: Math.floor(width / 2 - 200), // 居中显示
      y: Math.floor(height / 2 - 250),
      frame: false,
      transparent: true,
      resizable: true,
      hasShadow: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true
      }
    });

    loadApp(childWin, moduleKey);

    childWindows[moduleKey] = childWin;

    childWin.on('closed', () => {
      delete childWindows[moduleKey];
      // 通知主窗口恢复显示
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('module-closed', moduleKey);
      }
    });
  });

  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
