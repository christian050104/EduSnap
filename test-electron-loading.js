const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

console.log('🧪 Testing Electron Frontend Loading...\n');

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

  // Simulate the exact logic from main.js
  const isDev = !app.isPackaged;
  console.log('🔍 Environment Check:');
  console.log('  - isDev:', isDev);
  console.log('  - app.isPackaged:', app.isPackaged);
  console.log('  - NODE_ENV:', process.env.NODE_ENV);
  console.log('  - Current directory:', process.cwd());
  console.log('  - __dirname:', __dirname);
  console.log('  - Resources path:', process.resourcesPath);

  // Use the same logic as main.js
  const useDevServer = isDev && process.env.NODE_ENV !== 'production';
  
  if (useDevServer) {
    console.log('🔄 Would load from dev server');
    mainWindow.loadURL('http://localhost:5173');
  } else {
    console.log('📦 Loading from build file');
    
    // Define possible index.html paths (same as main.js)
    const possiblePaths = [];
    
    if (app.isPackaged) {
      possiblePaths.push(
        path.join(process.resourcesPath, 'frontend', 'dist', 'index.html'),
        path.join(process.resourcesPath, 'app.asar', 'frontend', 'dist', 'index.html'),
        path.join(process.resourcesPath, 'app', 'frontend', 'dist', 'index.html'),
        path.join(process.resourcesPath, 'app.asar.unpacked', 'frontend', 'dist', 'index.html')
      );
    } else {
      possiblePaths.push(
        path.join(__dirname, '../frontend/dist/index.html'),
        path.join(__dirname, '../../frontend/dist/index.html'),
        path.join(process.cwd(), 'frontend/dist/index.html')
      );
    }
    
    console.log('🔍 Checking possible paths:');
    let foundPath = null;
    
    for (const indexPath of possiblePaths) {
      const exists = fs.existsSync(indexPath);
      console.log(`  - ${indexPath}: ${exists ? '✅ EXISTS' : '❌ NOT FOUND'}`);
      if (exists) {
        foundPath = indexPath;
        break;
      }
    }
    
    if (foundPath) {
      console.log(`✅ Loading from: ${foundPath}`);
      
      // Read the index.html content to check paths
      const indexContent = fs.readFileSync(foundPath, 'utf8');
      console.log('📄 Index.html content preview:');
      console.log(indexContent.substring(0, 500));
      
      mainWindow.loadFile(foundPath);
      
      // Open DevTools
      mainWindow.webContents.openDevTools();
      
      // Listen for events
      mainWindow.webContents.on('did-finish-load', () => {
        console.log('✅ Page loaded');
      });
      
      mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
        console.log(`❌ Failed to load: ${validatedURL}`);
        console.log(`   Error: ${errorDescription} (${errorCode})`);
      });
      
      mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
        console.log(`[RENDERER ${level}]: ${message}`);
      });
      
    } else {
      console.error('❌ No index.html found!');
      app.quit();
    }
  }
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

// Auto-close after 20 seconds
setTimeout(() => {
  console.log('⏰ Test completed, closing app...');
  app.quit();
}, 20000); 