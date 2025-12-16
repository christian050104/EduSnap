const fs = require('fs');
const path = require('path');

console.log('🔍 Checking app.asar contents...\n');

// Check if app.asar exists
const asarPath = path.join('dist', 'win-unpacked', 'resources', 'app.asar');
if (!fs.existsSync(asarPath)) {
  console.log('❌ app.asar not found at:', asarPath);
  process.exit(1);
}

console.log('✅ Found app.asar at:', asarPath);

// Get file size
const stats = fs.statSync(asarPath);
console.log('📦 app.asar size:', (stats.size / 1024 / 1024).toFixed(2), 'MB');

// Try to read asar contents using a simple approach
console.log('\n🔍 Attempting to read asar contents...');

try {
  // Use require to try to access the asar contents
  const asarModule = require(asarPath);
  console.log('✅ Successfully loaded app.asar as module');
  console.log('📁 Module contents:', Object.keys(asarModule));
} catch (error) {
  console.log('⚠️  Could not load as module:', error.message);
}

// Check if we can access the frontend files directly
console.log('\n🔍 Checking for frontend files in resources...');

const possibleFrontendPaths = [
  path.join('dist', 'win-unpacked', 'resources', 'app.asar', 'frontend', 'dist'),
  path.join('dist', 'win-unpacked', 'resources', 'app', 'frontend', 'dist'),
  path.join('dist', 'win-unpacked', 'resources', 'frontend', 'dist')
];

possibleFrontendPaths.forEach(frontendPath => {
  console.log(`🔍 Checking: ${frontendPath}`);
  if (fs.existsSync(frontendPath)) {
    console.log(`✅ Found: ${frontendPath}`);
    const files = fs.readdirSync(frontendPath);
    console.log(`📁 Contents: ${files.join(', ')}`);
  } else {
    console.log(`❌ Not found: ${frontendPath}`);
  }
});

// Check the actual resources directory structure
console.log('\n🔍 Resources directory structure:');
const resourcesPath = path.join('dist', 'win-unpacked', 'resources');
if (fs.existsSync(resourcesPath)) {
  const resourcesItems = fs.readdirSync(resourcesPath);
  resourcesItems.forEach(item => {
    const itemPath = path.join(resourcesPath, item);
    const itemStats = fs.statSync(itemPath);
    const size = itemStats.isDirectory() ? 'DIR' : (itemStats.size / 1024 / 1024).toFixed(2) + ' MB';
    console.log(`  - ${item} (${size})`);
  });
}

// Check if there's an unpacked version
console.log('\n🔍 Checking for unpacked app directory...');
const unpackedAppPath = path.join('dist', 'win-unpacked', 'resources', 'app.asar.unpacked');
if (fs.existsSync(unpackedAppPath)) {
  console.log('✅ Found unpacked app directory');
  const unpackedItems = fs.readdirSync(unpackedAppPath);
  unpackedItems.forEach(item => {
    console.log(`  - ${item}`);
  });
} else {
  console.log('❌ No unpacked app directory found');
}

console.log('\n💡 Analysis:');
console.log('1. The app.asar file exists and is quite large (indicating it contains files)');
console.log('2. The frontend files should be inside the app.asar archive');
console.log('3. If the app is not loading the frontend, it might be a path resolution issue');
console.log('4. The updated main.js should now provide better error messages');

console.log('\n🚀 Next steps:');
console.log('1. Run the test script: node test-built-app.js');
console.log('2. Check the console output when the app starts');
console.log('3. Look for any error messages in the application window'); 