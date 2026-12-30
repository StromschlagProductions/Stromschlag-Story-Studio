const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const path = require("node:path"),
  fs = require("node:fs"),
  crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");
const codex = require("./codex.cjs").client();
const name = "Stromschlag Story Studio";
app.setName(name);
const smoke = process.argv.includes("--studio-smoke");
const dir = smoke
  ? fs.mkdtempSync(path.join(app.getPath("temp"), "studio-test-"))
  : (!app.isPackaged && process.env.STUDIO_TEST_HOME) ||
    path.join(app.getPath("appData"), name);
app.setPath("userData", dir);
if (!app.requestSingleInstanceLock()) app.quit();
else
  app.whenReady().then(async () => {
    const db = require("./store.cjs").open(path.join(dir, "studio.sqlite"));
    const portrait = path.join(dir, "berater.webp"),
      config = path.join(dir, "cli.json");
    const entry = pathToFileURL(
      path.resolve(__dirname, "../dist/index.html"),
    ).href;
    const win = new BrowserWindow({
      title: name,
      width: 1440,
      height: 960,
      minWidth: 640,
      minHeight: 520,
      autoHideMenuBar: true,
      icon: path.join(__dirname, "icon.ico"),
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    win.removeMenu();
    const wc = win.webContents;
    wc.on("will-navigate", (e, url) => {
      if (url !== entry) e.preventDefault();
    });
    wc.setWindowOpenHandler(({ url }) => {
      if (url.startsWith("https://")) shell.openExternal(url);
      return { action: "deny" };
    });
    wc.session.setPermissionRequestHandler((_, __, cb) => cb(false));
    const allowed = (e) =>
      e.sender === wc &&
      e.senderFrame === wc.mainFrame &&
      e.senderFrame.url === entry;
    for (const [key, fn] of Object.entries({
      read: db.all,
      save: db.save,
      portrait: () =>
        fs.existsSync(portrait)
          ? fs.readFileSync(portrait).toString("base64")
          : "",
    }))
      ipcMain.on(key, (e, data) => {
        try {
          e.returnValue = allowed(e) ? fn(data) : null;
        } catch {
          e.returnValue = null;
        }
      });
    ipcMain.handle("command", async (e, cmd, data) => {
      if (!allowed(e)) throw Error();
      if (cmd === "cancel") return codex.stop();
      if (cmd === "backup") {
        const { filePath } = await dialog.showSaveDialog(win, {
          defaultPath: "Studio-" + Date.now() + ".json",
        });
        if (filePath) {
          db.backup(filePath);
          return "Gesichert";
        }
        return;
      }
      if (["restore", "image", "choose"].includes(cmd)) {
        const { filePaths } = await dialog.showOpenDialog(win, {
          properties: ["openFile"],
          filters: [
            {
              name: cmd === "choose" ? "Vertrauenswürdige codex.exe" : name,
              extensions: [
                { restore: "json", image: "webp", choose: "exe" }[cmd],
              ],
            },
          ],
        });
        const file = filePaths[0];
        if (!file) return;
        if (cmd === "restore") {
          if (
            (
              await dialog.showMessageBox(win, {
                message:
                  "Lokale Texte und Gespräche durch Sicherung ersetzen? Der bisherige Bestand bleibt als .bak erhalten.",
                buttons: ["Abbrechen", "Wiederherstellen"],
              })
            ).response === 1
          ) {
            db.restore(file);
            return "reload";
          }
        } else if (cmd === "image") {
          const image = fs.readFileSync(file);
          if (
            crypto.createHash("sha256").update(image).digest("hex") !==
            "e61f9d217e254146355f16721fd167c0520ee55b30e401167524ce3787fea837"
          )
            return "Bitte das unveränderte Original-WebP auswählen.";
          fs.writeFileSync(portrait, image);
          return "reload";
        } else {
          if (path.basename(file).toLowerCase() !== "codex.exe")
            return "Bitte codex.exe wählen.";
          fs.writeFileSync(config, JSON.stringify(file));
          return "Pfad gespeichert";
        }
        return;
      }
      if (cmd === "check" || cmd === "ask") {
        const exe = fs.existsSync(config)
          ? JSON.parse(fs.readFileSync(config, "utf8"))
          : undefined;
        const result = await codex.run(exe);
        if (result.error || cmd === "check") return result;
        return codex.run(exe, data);
      }
    });
    app.on("before-quit", () => codex.stop());
    win.on("closed", () => {
      codex.stop();
      db.close();
      app.quit();
    });
    await win.loadURL(entry);
    if (smoke) {
      const ok = await wc.executeJavaScript(
        `(async()=>{
 for(let i=0;i<100&&!document.querySelector('.lead');i++)await new Promise(r=>setTimeout(r,50))
 document.querySelector('nav [href="werkstatt.html"]').click()
 if(!document.querySelector('[href="#notes"]'))return false
 document.querySelector('[href="#room"]').click()
 return Boolean(document.querySelector('.script')&&Array.isArray(window.studio.read()))
 })()`,
      );
      app.exit(ok ? 0 : 1);
    }
  });
