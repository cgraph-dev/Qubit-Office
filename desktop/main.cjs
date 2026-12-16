const {app, BrowserWindow, shell, dialog} = require('electron');
const {spawn} = require('node:child_process');
const path = require('node:path');
const {once} = require('node:events');
const {setTimeout: delay} = require('node:timers/promises');
const {autoUpdater} = require('electron-updater');
const origin = 'http://127.0.0.1:4747';
let server, win, stopping = false;
async function start() {
  const root = path.join(process.resourcesPath,'city');
  server = spawn(path.join(root, process.platform === 'win32' ? 'node.exe' : 'node'),
    ['dist/server/index.js'], {cwd:root, windowsHide:true, stdio:'inherit',
    env:{...process.env,QUBIT_OFFICE_HOST:'127.0.0.1',QUBIT_OFFICE_PORT:'4747'}});
  server.on('error', fail);
  server.once('exit', () => {
    if (!stopping) fail(new Error('City server stopped. Check whether port 4747 is already in use.'));
  });
  for (let i=0;i<100;i++) {
    await delay(150);
    if(stopping) return;
    try {
      const response = await fetch(origin+'/api/health',{signal:AbortSignal.timeout(600),redirect:'error'});
      if(response.ok && (await response.json()).version === app.getVersion()) break;
    } catch {}
    if(i===99) throw Error('The local server did not start.');
  }
  win = new BrowserWindow({width:1380,height:890,backgroundColor:'#100f23',autoHideMenuBar:true,
    webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
  const allowed = url => new URL(url).origin===origin;
  win.webContents.on('will-navigate',(e,url)=>{if(!allowed(url)) e.preventDefault()});
  win.webContents.setWindowOpenHandler(({url})=>{
    if(/^https?:\/\//.test(url)) shell.openExternal(url).catch(console.error);
    return {action:'deny'};
  });
  await win.loadURL(origin);
  if(process.platform==='win32'||process.env.APPIMAGE){
    autoUpdater.autoDownload=true;
    autoUpdater.autoInstallOnAppQuit=true;
    autoUpdater.on('error',console.error);
    const check=()=>autoUpdater.checkForUpdates().catch(console.error);
    check();
    setInterval(check,21600000).unref();
  }
}
function fail(err){
  if(stopping) return;
  stopping=true;
  dialog.showErrorBox('Qubit City',err.message);
  app.quit();
}
if(!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance',()=>{win?.restore();win?.focus()});
  app.on('window-all-closed',()=>app.quit());
  app.on('before-quit',e=>{
    stopping=true;
    if(server?.pid && server.exitCode===null && !server.signalCode) {
      e.preventDefault();
      const child=server;
      server=null;
      once(child,'exit').finally(()=>app.quit());
      child.kill();
    }
  });
  app.whenReady().then(start).catch(fail);
}
