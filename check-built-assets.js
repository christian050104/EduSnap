const fs = require('fs');
const path = require('path');

console.log('🔍 Checking Built Application Assets...\n');

// Check if built app exists
const builtAppPath = path.join(__dirname, 'dist', 'win-unpacked', 'Recording App.exe');
if (!fs.existsSync(builtAppPath)) {
  console.log('❌ Built application not found at:', builtAppPath);
  console.log('💡 Please run: npm run build:electron');
  process.exit(1);
}

console.log('✅ Built application found');

// Check frontend dist assets
const frontendDistPath = path.join(__dirname, 'frontend', 'dist');
const frontendAssetsPath = path.join(frontendDistPath, 'assets');

console.log('\n📁 Checking frontend/dist/assets:');
if (fs.existsSync(frontendAssetsPath)) {
  const files = fs.readdirSync(frontendAssetsPath);
  const imageFiles = files.filter(file => file.match(/\.(png|jpg|jpeg|gif|svg)$/i));
  
  console.log(`✅ Found ${imageFiles.length} image files:`);
  imageFiles.forEach(file => {
    const filePath = path.join(frontendAssetsPath, file);
    const stats = fs.statSync(filePath);
    console.log(`   📸 ${file} (${(stats.size / 1024).toFixed(1)} KB)`);
  });
} else {
  console.log('❌ frontend/dist/assets not found');
}

// Check if assets are copied to resources
const resourcesPath = path.join(__dirname, 'dist', 'win-unpacked', 'resources');
const resourcesFrontendPath = path.join(resourcesPath, 'frontend', 'dist', 'assets');

console.log('\n📁 Checking resources/frontend/dist/assets:');
if (fs.existsSync(resourcesFrontendPath)) {
  const files = fs.readdirSync(resourcesFrontendPath);
  const imageFiles = files.filter(file => file.match(/\.(png|jpg|jpeg|gif|svg)$/i));
  
  console.log(`✅ Found ${imageFiles.length} image files in resources:`);
  imageFiles.forEach(file => {
    const filePath = path.join(resourcesFrontendPath, file);
    const stats = fs.statSync(filePath);
    console.log(`   📸 ${file} (${(stats.size / 1024).toFixed(1)} KB)`);
  });
} else {
  console.log('❌ resources/frontend/dist/assets not found');
  console.log('💡 This might be why images are not loading');
}

// Check index.html to see if it references the correct asset paths
const indexHtmlPath = path.join(frontendDistPath, 'index.html');
console.log('\n📄 Checking index.html asset references:');
if (fs.existsSync(indexHtmlPath)) {
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  
  // Look for asset references
  const assetMatches = indexHtml.match(/assets\/[^"']+\.(js|css|png|jpg|jpeg|gif|svg)/g);
  if (assetMatches) {
    console.log('✅ Found asset references in index.html:');
    assetMatches.forEach(match => {
      console.log(`   📎 ${match}`);
    });
  } else {
    console.log('❌ No asset references found in index.html');
  }
} else {
  console.log('❌ index.html not found');
}

console.log('\n🎯 Next Steps:');
console.log('1. Run the built application');
console.log('2. Open Developer Tools (F12)');
console.log('3. Check Console tab for any JavaScript errors');
console.log('4. Check Network tab to see if image requests are made');
console.log('5. If images still don\'t load, check if the paths in the Network tab match the actual file names'); 