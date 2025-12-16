const { Recording } = require('../models');

async function checkRecordings() {
  try {
    console.log('Checking all recordings in database...');
    const recordings = await Recording.findAll();
    console.log(`Total recordings found: ${recordings.length}`);
    
    if (recordings.length === 0) {
      console.log('No recordings found in database');
      return;
    }
    
    // Group by mapel
    const mapelCounts = {};
    recordings.forEach(rec => {
      if (!mapelCounts[rec.mapel]) {
        mapelCounts[rec.mapel] = [];
      }
      mapelCounts[rec.mapel].push({
        id: rec.id,
        kelas: rec.kelas,
        mapel: rec.mapel,
        guru: rec.guru,
        filename: rec.filename
      });
    });
    
    console.log('\n=== RECORDING COUNTS BY MAPEL ===');
    Object.keys(mapelCounts).forEach(mapel => {
      console.log(`${mapel}: ${mapelCounts[mapel].length} recordings`);
      mapelCounts[mapel].forEach(rec => {
        console.log(`  - ID: ${rec.id}, Kelas: ${rec.kelas}, Guru: ${rec.guru}, File: ${rec.filename}`);
      });
    });
    
    // Group by kelas
    const kelasCounts = {};
    recordings.forEach(rec => {
      if (!kelasCounts[rec.kelas]) {
        kelasCounts[rec.kelas] = [];
      }
      kelasCounts[rec.kelas].push(rec);
    });
    
    console.log('\n=== RECORDING COUNTS BY KELAS ===');
    Object.keys(kelasCounts).forEach(kelas => {
      console.log(`Kelas ${kelas}: ${kelasCounts[kelas].length} recordings`);
    });
    
    // Show all recordings
    console.log('\n=== ALL RECORDINGS ===');
    recordings.forEach((rec, index) => {
      console.log(`${index + 1}. ID: ${rec.id}, Mapel: ${rec.mapel}, Kelas: ${rec.kelas}, Guru: ${rec.guru}, File: ${rec.filename}`);
    });
    
  } catch (error) {
    console.error('Error checking recordings:', error);
  } finally {
    process.exit();
  }
}

checkRecordings(); 