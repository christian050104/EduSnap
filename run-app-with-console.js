const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Running Built Application with Console Output...\n');

const appPath = path.join(__dirname, 'dist', 'win-unpacked', 'Recording App.exe');

console.log('📱 Starting application:', appPath);
console.log('💡 This will show console output from the Electron app');
console.log('💡 Check the application window for the dashboard\n');

const app = spawn(appPath, [], {
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: true
});

// Capture stdout
app.stdout.on('data', (data) => {
  console.log('[APP]:', data.toString().trim());
});

// Capture stderr
app.stderr.on('data', (data) => {
  console.log('[ERROR]:', data.toString().trim());
});

// Handle app exit
app.on('close', (code) => {
  console.log(`\n✅ Application exited with code: ${code}`);
});

app.on('error', (error) => {
  console.log(`\n❌ Failed to start application: ${error.message}`);
});

// Auto-stop after 30 seconds
setTimeout(() => {
  console.log('\n⏰ Auto-stopping after 30 seconds...');
  app.kill();
}, 30000);

console.log('🎯 Instructions:');
console.log('1. Look for console output showing frontend loading');
console.log('2. Check if it says "✅ Frontend loaded successfully"');
console.log('3. If there are errors, they will be shown in the output');
console.log('4. The app will auto-close after 30 seconds\n'); 