const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Souza IPTV',
    backgroundColor: '#0a0e1a',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // Permite tocar streams HTTP e contorna bloqueios de CORS em apps desktop
    },
  });

  // No desktop, permite que transmissões recebam cabeçalho Referer customizado
  session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
    const customReferer = details.requestHeaders['X-Referrer'];
    if (customReferer) {
      details.requestHeaders['Referer'] = customReferer;
      delete details.requestHeaders['X-Referrer'];
    }
    callback({ cancel: false, requestHeaders: details.requestHeaders });
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
