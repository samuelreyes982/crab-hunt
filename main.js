const { app, BrowserWindow, ipcMain, screen } = require('electron');
const http = require('http');
const path = require('path');

const IPC_PORT = 43117;
const WIN_W = 480;
const WIN_H = 540;

let win = null;

function createWindow() {
  const display = screen.getPrimaryDisplay();
  const { width: sw, height: sh } = display.workAreaSize;

  win = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    x: sw - WIN_W - 24,
    y: 48,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    title: 'Crab Hunt',
    backgroundColor: '#5fa8e8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile('index.html');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
}

function startIpcServer() {
  const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.url === '/show') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        let prompt = '';
        if (body) {
          try {
            const j = JSON.parse(body);
            prompt = j.prompt || j.user_message || j.message || '';
          } catch (_) {
            // Not JSON — treat raw body as the prompt
            prompt = body.slice(0, 500);
          }
        }
        if (win) {
          win.show();
          win.webContents.send('game:show', prompt);
        }
        res.end('ok');
      });
    } else if (req.url === '/hide') {
      if (win) {
        win.webContents.send('game:hide');
      }
      res.end('ok');
    } else if (req.url === '/ping') {
      res.end('pong');
    } else {
      res.statusCode = 404;
      res.end('not found');
    }
  });
  server.listen(IPC_PORT, '127.0.0.1', () => {
    console.log(`crab-hunt ipc listening on ${IPC_PORT}`);
  });
}

ipcMain.on('game:hidden', () => {
  if (win) win.hide();
});

ipcMain.on('window:close', () => {
  if (win) win.hide();
});

app.whenReady().then(() => {
  createWindow();
  startIpcServer();
});

app.on('window-all-closed', (e) => {
  e.preventDefault();
});
