const { Mapel } = require('../models');

async function checkMapel() {
  try {
    console.log('Checking all mapel in database...');
    
    const mapelList = await Mapel.findAll();
    console.log(`Total mapel found: ${mapelList.length}`);
    
    if (mapelList.length === 0) {
      console.log('No mapel found in database');
      return;
    }
    
    console.log('\nAll mapel:');
    mapelList.forEach((mapel, index) => {
      console.log(`${index + 1}. ID: ${mapel.id}, Nama: "${mapel.nama}", KelasId: ${mapel.kelasId}`);
    });
    
    // Group by kelasId
    const kelasGroups = {};
    mapelList.forEach(mapel => {
      if (!kelasGroups[mapel.kelasId]) {
        kelasGroups[mapel.kelasId] = [];
      }
      kelasGroups[mapel.kelasId].push(mapel);
    });
    
    console.log('\nMapel grouped by kelasId:');
    Object.keys(kelasGroups).forEach(kelasId => {
      console.log(`\nKelas ID ${kelasId}: ${kelasGroups[kelasId].length} mapel`);
      kelasGroups[kelasId].forEach(mapel => {
        console.log(`  - "${mapel.nama}"`);
      });
    });
    
  } catch (err) {
    console.error('Error checking mapel:', err);
  }
}

checkMapel().then(() => {
  console.log('\nCheck completed');
  process.exit(0);
}).catch(err => {
  console.error('Script failed:', err);
  process.exit(1);
}); 