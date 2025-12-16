const { spawn } = require('child_process');
const path = require('path');
const { app } = require('electron');
const fs = require('fs');

class BackendServer {
  constructor() {
    this.process = null;
    this.isRunning = false;
  }

  async start() {
    return new Promise((resolve, reject) => {
      if (this.isRunning) {
        console.log('Backend server already running');
        resolve();
        return;
      }

      // In development, backend and mediasoup are started by npm scripts (dev:backend, dev:media).
      // To avoid port conflicts (EADDRINUSE on 3000/4000), skip starting backend from Electron in dev.
      try {
        if (!app.isPackaged) {
          console.log('Dev mode detected: backend managed by npm scripts. Skipping internal backend start.');
          this.isRunning = false;
          resolve();
          return;
        }
      } catch (e) {
        // If app.isPackaged throws (unlikely), continue with default behavior
      }

      // Determine backend path based on environment
      let backendPath;
      try {
        if (app.isPackaged) {
          // In production (executable), backend is in resources/backend
          backendPath = path.join(process.resourcesPath, 'backend');
        } else {
          // In development, backend is in the project root
          backendPath = path.join(__dirname, '../backend');
        }
      } catch (error) {
        console.error('Error determining backend path:', error);
        // Fallback to development path
        backendPath = path.join(__dirname, '../backend');
      }
      
      // For packaged app, try to use system Node.js
      let nodePath = 'node'; // Default to 'node' command
      
      if (app.isPackaged) {
        // Try to find Node.js in system PATH
        const { execSync } = require('child_process');
        
        try {
          // Get the full path to Node.js
          const nodeFullPath = require('child_process').execSync('where node', { encoding: 'utf8' }).trim().split('\n')[0];
          if (nodeFullPath && fs.existsSync(nodeFullPath)) {
            console.log('Found Node.js at:', nodeFullPath);
            // Use 'node' command instead of full path for better compatibility
            nodePath = 'node';
          } else {
            // Fallback to 'node' command
            execSync('node --version', { stdio: 'pipe' });
            console.log('Found working Node.js at: node');
            nodePath = 'node';
          }
        } catch (e) {
          console.log('Node.js not found in PATH, trying alternative paths...');
          
          // Try alternative Node.js paths
          const possibleNodePaths = [
            'node.exe',
            'C:\\Program Files\\nodejs\\node.exe',
            'C:\\Program Files (x86)\\nodejs\\node.exe',
            path.join(process.env.APPDATA || '', 'npm\\node.exe'),
            path.join(process.env.LOCALAPPDATA || '', 'Programs\\nodejs\\node.exe'),
            'C:\\nvm4w\\nodejs\\node.exe'  // Add nvm4w path
          ];
          
          for (const possiblePath of possibleNodePaths) {
            try {
              execSync(`"${possiblePath}" --version`, { stdio: 'pipe' });
              console.log('Found working Node.js at:', possiblePath);
              // Use 'node' command instead of full path
              nodePath = 'node';
              break;
            } catch (e) {
              console.log('Node.js not found at:', possiblePath);
            }
          }
        }
        
        // Simplified logic: if Node.js is found, use it regardless of environment
        if (nodePath && nodePath !== 'node') {
          console.log('Using Node.js at:', nodePath);
        } else if (nodePath === 'node') {
          console.log('Using system Node.js at: node');
        } else {
          // Only if no Node.js found at all
          console.warn('No Node.js found, starting app without backend server');
          console.warn('Please install Node.js or ensure it is in PATH');
          this.isRunning = false;
          resolve();
          return;
        }
      }
      
      console.log('Starting backend server...');
      console.log('Backend path:', backendPath);
      console.log('Node path:', nodePath);
      console.log('App is packaged:', app.isPackaged);
      
      // Check if backend directory exists
      if (!fs.existsSync(backendPath)) {
        console.error('Backend directory not found:', backendPath);
        reject(new Error(`Backend directory not found: ${backendPath}`));
        return;
      }
      
      // Check if start.js exists (which runs both server.js and mediasoupServer.js)
      let serverPath = path.join(backendPath, 'start.js');
      if (!fs.existsSync(serverPath)) {
        // Fallback to server.js if start.js doesn't exist
        serverPath = path.join(backendPath, 'server.js');
        if (!fs.existsSync(serverPath)) {
          console.error('Neither start.js nor server.js found');
          reject(new Error(`No server file found in ${backendPath}`));
          return;
        }
      }

      console.log('Server file found at:', serverPath);
      
      // Create environment variables for production
      const env = {
        ...process.env,
        NODE_ENV: 'production',
        PORT: '3000',
        DB_HOST: 'localhost',
        DB_USER: 'root',
        DB_PASSWORD: '',
        DB_NAME: 'recording_app',
        DB_PORT: '3306',
        PATH: process.env.PATH,
        HOME: process.env.HOME || process.env.USERPROFILE
      };

      // Add backend node_modules to PATH if it exists
      const backendNodeModules = path.join(backendPath, 'node_modules', '.bin');
      if (fs.existsSync(backendNodeModules)) {
        env.PATH = `${backendNodeModules}${path.delimiter}${env.PATH}`;
      }
      
      // Start backend server using Node.js
      this.process = spawn(nodePath, [serverPath], {
        cwd: backendPath,
        stdio: ['pipe', 'pipe', 'pipe'],
        env: env
      });

      this.process.stdout.on('data', (data) => {
        const output = data.toString();
        console.log('Backend stdout:', output);
        if (output.includes('Server running') || output.includes('All models were synchronized successfully') || 
            output.includes('MediaSoup server running on http://localhost:4000') ||
            output.includes('Server is running on port')) {
          this.isRunning = true;
          console.log('Backend server is now running');
          resolve();
        }
      });

      this.process.stderr.on('data', (data) => {
        const error = data.toString();
        console.error('Backend stderr:', error);
        // Don't reject on stderr, just log it
      });

      this.process.on('error', (error) => {
        console.error('Backend Process Error:', error);
        reject(error);
      });

      this.process.on('exit', (code) => {
        console.log('Backend process exited with code:', code);
        this.isRunning = false;
        if (code !== 0) {
          console.error('Backend process failed with exit code:', code);
        }
      });

      // Timeout after 15 seconds
      setTimeout(() => {
        if (!this.isRunning) {
          console.error('Backend server failed to start within 15 seconds');
          this.process?.kill('SIGTERM');
          reject(new Error('Backend server failed to start within 15 seconds'));
        }
      }, 15000);
    });
  }

  stop() {
    return new Promise((resolve) => {
      if (this.process) {
        console.log('Stopping backend server...');
        this.process.kill('SIGTERM');
        this.process.on('exit', () => {
          this.isRunning = false;
          this.process = null;
          console.log('Backend server stopped');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  isServerRunning() {
    return this.isRunning;
  }
}

module.exports = BackendServer; 

//test push