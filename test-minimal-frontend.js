const { app, BrowserWindow } = require('electron');
const path = require('path');

console.log('🧪 Testing Minimal Frontend Loading...\n');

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
  
  // Check if file exists
  const fs = require('fs');
  if (!fs.existsSync(indexPath)) {
    console.log('❌ index.html not found at:', indexPath);
    app.quit();
    return;
  }
  
  console.log('✅ index.html found');
  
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
    console.log('💡 Check the application window');
    console.log('💡 Look for any content in the window');
  });
  
  // Listen for DOM ready
  mainWindow.webContents.on('dom-ready', () => {
    console.log('✅ DOM is ready');
    // Inject a simple test to see if React is working
    mainWindow.webContents.executeJavaScript(`
      console.log('🔍 Testing React rendering...');
      console.log('Document body:', document.body.innerHTML.substring(0, 200));
      console.log('Root element:', document.getElementById('root'));
      console.log('Root innerHTML:', document.getElementById('root')?.innerHTML.substring(0, 200));
    `);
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

// Auto-close after 15 seconds for testing
setTimeout(() => {
  console.log('⏰ Test completed, closing app...');
  app.quit();
}, 15000); 