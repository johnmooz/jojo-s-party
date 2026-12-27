const { app, BrowserWindow, ipcMain, Menu, protocol, net } = require('electron');
const fs = require('fs'), path = require('path');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
protocol.registerSchemesAsPrivileged([{ scheme: 'jeu', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
let win, base = null;
// Sauvegardes dans Documents ; à défaut (dossier protégé), dans AppData.
const dossier = () => { if (base) return base; for (const p of [() => path.join(app.getPath('documents'), 'Jojos Party'), () => path.join(app.getPath('userData'), 'Sauvegardes')]) { try { const d = p(); fs.mkdirSync(d, { recursive: true }); const t = path.join(d, '.essai'); fs.writeFileSync(t, 'ok'); fs.unlinkSync(t); return base = d; } catch (e) {} } return base = app.getPath('userData'); };
const F = () => path.join(dossier(), 'sauvegardes.json');
ipcMain.handle('lire', () => { for (const f of [F(), F() + '.bak']) { try { const s = fs.readFileSync(f, 'utf8'); JSON.parse(s); return s; } catch (e) {} } return null; });
ipcMain.on('ecrire', (_, s) => { try { JSON.parse(s); const f = F(); fs.writeFileSync(f + '.tmp', s); try { if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); fs.renameSync(f + '.tmp', f); } catch (e) { fs.writeFileSync(f, s); } } catch (e) { console.error(e); } });
ipcMain.on('plein', (_, p) => win && win.setFullScreen(!!p));
ipcMain.on('quitter', () => app.quit());
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  const R = path.join(__dirname, 'jeu');
  protocol.handle('jeu', r => { const f = path.normalize(path.join(R, decodeURIComponent(new URL(r.url).pathname))); if (!f.startsWith(R)) return new Response('', { status: 403 }); return net.fetch(require('url').pathToFileURL(f).toString()); });
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 760, minWidth: 800, minHeight: 480, backgroundColor: '#2a1650', title: 'Jojo’s Party', icon: path.join(__dirname, 'icone.ico'), fullscreen: !process.env.JOJO_FENETRE, show: false,
    webPreferences: { preload: path.join(__dirname, 'pont.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  win.once('ready-to-show', () => win.show()); win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.loadURL('jeu://local/index.html');
  if (process.env.JOJO_ESSAI) setTimeout(async () => { const i = await win.webContents.capturePage(); fs.writeFileSync(process.env.JOJO_ESSAI, i.toPNG()); app.quit(); }, 45000);
});
app.on('window-all-closed', () => app.quit());
