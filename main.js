const { app, BrowserWindow, ipcMain, screen, Tray, Menu } = require('electron');
const path = require('path');

let store;

// Dynamic import for electron-store (ESM only)
(async () => {
    const { default: Store } = await import('electron-store');
    store = new Store();
})();

let mainWindow;
let tray = null;

// Auto launch check
const appFolder = path.dirname(process.execPath);
const updateExe = path.resolve(appFolder, '..', 'Update.exe');
const exeName = path.basename(process.execPath);

app.setLoginItemSettings({
  openAtLogin: true,
  path: process.execPath,
  args: [
    '--process-start-args', `"--hidden"`
  ]
});

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  
  // Restore window position and size
  let bounds;
  if (store) {
      bounds = store.get('windowBounds');
  }

  const defaultBounds = {
    width: 280,
    height: 130,
    x: width - 300,
    y: 20
  };

  if (!bounds) bounds = defaultBounds;

  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    minWidth: 100,
    minHeight: 40,
    frame: false,    // Frameless
    transparent: true,
    alwaysOnTop: true,
    resizable: false, // Disable user resizing, we handle it programmatically
    skipTaskbar: true, // Hide from taskbar
    hasShadow: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false,
    }
  });

  // Windows: Handle NCHITTEST for resizing on frameless window
  // This is critical for resizing to work on the edges
  mainWindow.hookWindowMessage(0x0084, (wParam, lParam) => {
      // If we are in the resize area (edges), let system handle it
      // But Electron's 'resizable: true' usually handles this if CSS doesn't block it.
      // The issue might be transparent regions or click-through.
      // Let's rely on standard behavior first, but ensure CSS is correct.
      // Actually, for transparent + frameless, sometimes we need to manually forward hit tests or ensure
      // the window content doesn't swallow mouse events at the very edge.
      return null;
  });

  mainWindow.loadFile('index.html');

  // Save bounds on resize/move
  mainWindow.on('resize', () => {
    if (store) store.set('windowBounds', mainWindow.getBounds());
  });
  
  mainWindow.on('move', () => {
    if (store) store.set('windowBounds', mainWindow.getBounds());
  });

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

function createTray() {
  // Use a simple icon for tray (you might need a real .ico file for production)
  // For now we try to use a system icon or empty.
  // In dev without an icon file, this might be invisible or default.
  // Let's assume we don't have a custom icon yet.
  tray = new Tray(path.join(__dirname, 'icon.png')); // Placeholder, might fail if missing
  
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示/隐藏', click: () => {
        if (mainWindow.isVisible()) mainWindow.hide();
        else mainWindow.show();
      } 
    },
    { label: '退出', click: () => app.quit() }
  ]);
  
  tray.setToolTip('实时金价');
  tray.setContextMenu(contextMenu);
  
  tray.on('click', () => {
    if (mainWindow.isVisible()) mainWindow.hide();
    else mainWindow.show();
  });
}

app.whenReady().then(() => {
  // Create a simple icon file if not exists (optional, skipped for now)
  createWindow();
  // createTray(); // Tray needs an icon file to work properly on Windows
  
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('close-app', () => {
  app.quit();
});

ipcMain.on('resize-window', (event, { width, height }) => {
  // Deprecated manual resize, keeping for compatibility or just ignore
});

ipcMain.on('set-mini-mode', (event, isMini) => {
  if (!mainWindow) return;
  // console.log('Setting mini mode:', isMini); // Debug
  const currentBounds = mainWindow.getBounds();
  if (isMini) {
    // Use setBounds to be explicit
    // Slightly larger to ensure no cut-off
    mainWindow.setBounds({ 
        width: 180, 
        height: 60, 
        x: currentBounds.x, 
        y: currentBounds.y 
    });
    // Ensure it stays always on top
    mainWindow.setAlwaysOnTop(true);
  } else {
    mainWindow.setBounds({ 
        width: 280, 
        height: 130, 
        x: currentBounds.x, 
        y: currentBounds.y 
    });
  }
});
