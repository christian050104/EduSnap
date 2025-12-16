const { contextBridge, ipcRenderer } = require("electron");

console.log("✅ Preload loaded");

// =============================
// API yang bisa diakses renderer
// =============================
contextBridge.exposeInMainWorld("electronAPI", {
  // === APP INFO ===
  getAppVersion: () => ipcRenderer.invoke("get-app-version"),
  getAppPath: () => ipcRenderer.invoke("get-app-path"),

  // === MENU EVENTS ===
  onMenuNewRecording: (callback) => {
    ipcRenderer.on("menu-new-recording", callback);
  },
  onMenuOpenRecording: (callback) => {
    ipcRenderer.on("menu-open-recording", callback);
  },

  // === REMOVE LISTENERS ===
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  },

  // === SCREEN CAPTURE ===
  // Ambil daftar sumber layar (monitor/window)
  getScreenSources: async () => {
    console.log("📺 IPC get-sources dipanggil dari preload");
    return await ipcRenderer.invoke("get-sources");
  },

  // Ambil sourceId dari main → renderer yang bikin MediaStream
  getDesktopSource: async () => {
    console.log("🖥️ IPC get-desktop-source dipanggil dari preload");
    return await ipcRenderer.invoke("get-desktop-source");
  },
});

// =============================
// Tambahan: inject versi Electron/Node di index.html (opsional)
// =============================
window.addEventListener("DOMContentLoaded", () => {
  const replaceText = (selector, text) => {
    const el = document.getElementById(selector);
    if (el) el.innerText = text;
  };

  for (const dep of ["chrome", "node", "electron"]) {
    replaceText(`${dep}-version`, process.versions[dep]);
  }
});
