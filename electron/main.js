const { app, BrowserWindow, Menu, ipcMain, dialog, protocol, session, desktopCapturer } = require('electron');
const path = require('path');
const fs = require('fs');
const BackendServer = require('./backend-server');
const isDev = !app.isPackaged;

let mainWindow;
app.commandLine.appendSwitch('enable-usermedia-screen-capturing');

let backendServer;
console.log("🔍 Preload path:", path.join(__dirname, "preload.js"));


function createWindow() {
  // Buat window browser
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false, // Allow loading local files
      allowRunningInsecureContent: true, // Allow mixed content
      devTools: true // Always enable DevTools
    },
    titleBarStyle: 'default',
    show: true // Show window immediately
  });


  // Load URL berdasarkan environment
  console.log('=== FRONTEND LOADING DEBUG ===');
  console.log('isDev:', isDev);
  console.log('NODE_ENV:', process.env.NODE_ENV);
  console.log('App is packaged:', app.isPackaged);
  console.log('Current directory:', process.cwd());
  console.log('__dirname:', __dirname);
  console.log('Resources path:', process.resourcesPath);
  
  // Simplified logic for determining how to load frontend
  const useDevServer = isDev && process.env.NODE_ENV !== 'production';
  
  if (useDevServer) {
    // Development: load dari Vite dev server
    console.log('🔄 Loading from dev server: http://localhost:5173');
    mainWindow.loadURL('http://localhost:5173');
    // DevTools dapat dibuka manual dengan F12 atau dari menu View
  } else {
    // Production: load dari file HTML yang di-build
    console.log('📦 Loading from build file');
    
    // Define possible index.html paths
    const possiblePaths = [];
    
    if (app.isPackaged) {
      // In production (executable)
      possiblePaths.push(
        path.join(process.resourcesPath, 'frontend', 'dist', 'index.html'), // Main app first
        path.join(process.resourcesPath, 'app.asar', 'frontend', 'dist', 'index.html'),
        path.join(process.resourcesPath, 'app', 'frontend', 'dist', 'index.html'),
        path.join(process.resourcesPath, 'app.asar.unpacked', 'frontend', 'dist', 'index.html')
      );
    } else {
      // In development but production mode
      possiblePaths.push(
        path.join(__dirname, '../frontend/dist/index.html'), // Main app first
        path.join(__dirname, '../../frontend/dist/index.html'),
        path.join(process.cwd(), 'frontend/dist/index.html')
      );
    }
    
    console.log('🔍 Checking possible paths:');
    let foundPath = null;
    
    for (const indexPath of possiblePaths) {
      console.log(`  - ${indexPath}: ${fs.existsSync(indexPath) ? '✅ EXISTS' : '❌ NOT FOUND'}`);
      if (fs.existsSync(indexPath)) {
        foundPath = indexPath;
        break;
      }
    }
    
    if (foundPath) {
      console.log(`✅ Loading from: ${foundPath}`);
      
      if (app.isPackaged) {
        // For built app, use file:// protocol with proper base path
        const basePath = path.dirname(foundPath);
        console.log(`📁 Base path for assets: ${basePath}`);
        
        // Load with file:// protocol
        const fileUrl = `file://${foundPath}`;
        console.log(`🔗 Loading URL: ${fileUrl}`);
        
        // Try to load and catch any errors
        mainWindow.loadURL(fileUrl).catch(err => {
          console.error('❌ Failed to load URL:', err);
          console.error('❌ File path:', foundPath);
          console.error('❌ File exists:', fs.existsSync(foundPath));
          console.error('❌ File content preview:');
          try {
            const content = fs.readFileSync(foundPath, 'utf8').substring(0, 500);
            console.error(content);
          } catch (readErr) {
            console.error('❌ Cannot read file:', readErr);
          }
        });
      } else {
        mainWindow.loadFile(foundPath);
      }
      
      // DevTools dapat dibuka manual dengan F12 atau dari menu View
      // mainWindow.webContents.openDevTools(); // Dihapus agar console tidak terbuka otomatis
      
      // Listen for console messages from renderer
      mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
        console.log(`[RENDERER ${level}]: ${message}`);
      });
      
      // Listen for failed loads
      mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
        console.error(`[ERROR]: Failed to load ${validatedURL}: ${errorDescription}`);
        console.error(`[ERROR]: Error code: ${errorCode}`);
        console.error(`[ERROR]: Current URL: ${mainWindow.webContents.getURL()}`);
      });
      
      // Listen for page load errors
      mainWindow.webContents.on('did-fail-provisional-load', (event, errorCode, errorDescription, validatedURL) => {
        console.error(`[ERROR]: Provisional load failed for ${validatedURL}: ${errorDescription}`);
        console.error(`[ERROR]: Error code: ${errorCode}`);
      });
      
      // Listen for successful loads
      mainWindow.webContents.on('did-finish-load', () => {
        console.log('✅ Frontend loaded successfully');
        console.log('💡 Check the application window for the dashboard');
        console.log('💡 Open DevTools (F12) to see any console errors');
      });
      
    } else {
      console.error('❌ Index file not found in any expected location');
      
      // Create a more informative error page
      const errorHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Application Error</title>
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              padding: 40px; 
              background: #f5f5f5;
              color: #333;
            }
            .container {
              max-width: 800px;
              margin: 0 auto;
              background: white;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .error { color: #d32f2f; font-weight: bold; }
            .warning { color: #f57c00; }
            .success { color: #388e3c; }
            .path { 
              font-family: 'Consolas', 'Monaco', monospace; 
              background: #f8f9fa; 
              padding: 12px; 
              margin: 8px 0; 
              border-radius: 4px;
              border-left: 4px solid #007acc;
              font-size: 12px;
              word-break: break-all;
            }
            .debug-info {
              background: #e3f2fd;
              padding: 15px;
              border-radius: 4px;
              margin: 20px 0;
            }
            h1 { color: #d32f2f; }
            h3 { color: #1976d2; margin-top: 25px; }
            .btn {
              background: #007acc;
              color: white;
              padding: 10px 20px;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              margin: 5px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🚨 Application Error</h1>
            <p class="error">Failed to load the application frontend.</p>
            
            <h3>Debug Information:</h3>
            <div class="debug-info">
              <p><strong>Environment:</strong> ${isDev ? 'Development' : 'Production'}</p>
              <p><strong>Packaged:</strong> ${app.isPackaged ? 'Yes' : 'No'}</p>
              <p><strong>Current Directory:</strong> ${process.cwd()}</p>
              <p><strong>Resources Path:</strong> ${process.resourcesPath}</p>
              <p><strong>__dirname:</strong> ${__dirname}</p>
            </div>
            
            <h3>Tried Paths:</h3>
            ${possiblePaths.map(p => `<div class="path">${p}</div>`).join('')}
            
            <h3>Next Steps:</h3>
            <ol>
              <li>Check if the frontend has been built: <code>npm run build</code></li>
              <li>Verify the dist folder exists: <code>frontend/dist/index.html</code></li>
              <li>Check the build configuration in package.json</li>
              <li>Ensure all assets are properly copied to the resources folder</li>
            </ol>
            
            <button class="btn" onclick="location.reload()">Retry</button>
            <button class="btn" onclick="window.close()">Close</button>
          </div>
        </body>
        </html>
      `;
      
      mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(errorHtml)}`);
    }
  }
}

function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Quit',
          accelerator: process.platform !== 'darwin' ? 'Ctrl+Q' : 'Cmd+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'close' }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
// === Screen Capture IPC ===
// Renderer minta satu screen source (id) via IPC ini.
// NOTE: jangan kirim MediaStream lewat IPC.
ipcMain.handle('get-desktop-source', async () => {
  const sources = await desktopCapturer.getSources({ types: ['screen'] });
  if (!sources || sources.length === 0) throw new Error('Tidak ada screen source');
  // Ambil layar pertama (boleh kamu pilih logic lain nanti)
  return { id: sources[0].id, name: sources[0].name };
});

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  console.log('Another instance is running, quitting...');
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance, we should focus our window instead.
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}
// Dummy handler (kalau mau langsung kirim sourceId)
ipcMain.handle('GET_DESKTOP_STREAM', async (event, sourceId) => {
  return { sourceId };
});


// App events
app.whenReady().then(async () => {
  console.log('=== APP STARTING ===');
  console.log('App is packaged:', app.isPackaged);
  console.log('Current directory:', process.cwd());
  console.log('Resources path:', process.resourcesPath);
  console.log('Exec path:', process.execPath);
  
  // Configure session to allow file:// protocol and CORS
  session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
    callback({ requestHeaders: { ...details.requestHeaders } });
  });

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Access-Control-Allow-Origin': ['*'],
        'Access-Control-Allow-Methods': ['GET, POST, PUT, DELETE, OPTIONS'],
        'Access-Control-Allow-Headers': ['Content-Type, Authorization']
      }
    });
  });
  
  // Handle permission requests for camera and microphone
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    const allowedPermissions = ['camera', 'microphone', 'media'];
    if (allowedPermissions.includes(permission)) {
      console.log(`✅ Permission granted for: ${permission}`);
      callback(true); // Allow permission
    } else {
      console.log(`❌ Permission denied for: ${permission}`);
      callback(false); // Deny permission
    }
  });
  
  // Handle permission check results
  session.defaultSession.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
    const allowedPermissions = ['camera', 'microphone', 'media'];
    if (allowedPermissions.includes(permission)) {
      console.log(`✅ Permission check passed for: ${permission}`);
      return true;
    }
    return false;
  });
   // ✅ Tambahan IPC untuk screen capture
  ipcMain.handle('DESKTOP_CAPTURER_GET_SOURCES', async (event, opts) => {
    const { desktopCapturer } = require('electron');
    return await desktopCapturer.getSources(opts);
  });
  
  try {
    // Start backend server
    console.log('Starting backend server...');
    backendServer = new BackendServer();
    await backendServer.start();
    console.log('Backend server started successfully');
  } catch (error) {
    console.error('Failed to start backend server:', error);
    console.log('Continuing without backend server - frontend will still work');
    // Continue without backend server
    backendServer = null;
  }
  
  createWindow();
  createMenu();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('window-all-closed', async () => {
  // Stop all servers
  if (backendServer) {
    await backendServer.stop();
  }

  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers
ipcMain.handle('get-backend-status', () => {
  return backendServer ? backendServer.isServerRunning() : false;
});

// Handle security warnings
process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = 'true'; 