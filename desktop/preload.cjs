const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("studio", {
  read: () => ipcRenderer.sendSync("read"),
  save: (row) => ipcRenderer.sendSync("save", row),
  portrait: () => ipcRenderer.sendSync("portrait"),
  command: (action, data) => ipcRenderer.invoke("command", action, data),
});
