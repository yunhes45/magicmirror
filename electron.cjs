const { app, BrowserWindow, session } = require('electron')
const path = require('node:path')

app.commandLine.appendSwitch('ignore-gpu-blocklist')
app.commandLine.appendSwitch('enable-gpu-rasterization')

function createWindow() {
  const win = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: '#000000',
  })

  if (app.isPackaged) {
    win.loadFile(path.join(__dirname, 'dist', 'index.html'))
  } else {
    win.loadURL('http://localhost:5173')
  }
}

app.whenReady().then(() => {
  session.defaultSession.webRequest.onHeadersReceived(
    { urls: ['https://www.khan.co.kr/*'] },
    (details, callback) => {
      callback({
        responseHeaders: { ...details.responseHeaders, 'Access-Control-Allow-Origin': ['*'] },
      })
    },
  )
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})