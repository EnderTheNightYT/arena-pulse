const { app, BrowserWindow, shell } = require("electron");
const SITE = "https://a-a-i-i-proyect-beta.lovable.app/";
function createWindow() {
  const win = new BrowserWindow({ width: 1280, height: 800, backgroundColor: "#0b0710", autoHideMenuBar: true, webPreferences: { contextIsolation: true, nodeIntegration: false } });
  win.loadURL(SITE);
  win.webContents.on("before-input-event", (_e, i) => { if (i.type === "keyDown" && i.key === "F11") win.setFullScreen(!win.isFullScreen()); });
}
app.on("web-contents-created", (_event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    const own = `${URL.parse(contents.getURL())?.origin}/`;
    if (url === "about:blank" || url.startsWith(own) || url.startsWith(`blob:${own}`)) return { action: "allow" };
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
});
if (!app.requestSingleInstanceLock()) app.exit(0);
app.on("second-instance", () => { const [w] = BrowserWindow.getAllWindows(); if (w?.isMinimized()) w.restore(); w?.focus(); });
app.on("window-all-closed", () => app.quit());
app.whenReady().then(createWindow);
