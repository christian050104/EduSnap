const { app, BrowserWindow } = require('electron');
const path = require('path');

console.log('🧪 Testing Simple Dashboard with Images...\n');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    }
  });

  // Load the built frontend
  const indexPath = path.join(__dirname, 'frontend', 'dist', 'index.html');
  console.log('📄 Loading from:', indexPath);
  
  mainWindow.loadFile(indexPath);
  
  // Open DevTools for debugging
  mainWindow.webContents.openDevTools();
  
  // Listen for console messages from renderer
  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[RENDERER ${level}]: ${message}`);
  });
  
  // Listen for failed loads
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.log(`[ERROR]: Failed to load ${validatedURL}: ${errorDescription}`);
  });
  
  // Listen for successful loads
  mainWindow.webContents.on('did-finish-load', () => {
    console.log('✅ Frontend loaded successfully');
    console.log('💡 Check the application window for the dashboard');
    console.log('💡 Open DevTools (F12) to see any console errors');
  });
}

app.whenReady().then(() => {
  createWindow();
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Auto-close after 10 seconds for testing
setTimeout(() => {
  console.log('⏰ Test completed, closing app...');
  app.quit();
}, 10000); 