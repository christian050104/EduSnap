const { Sequelize } = require('sequelize');
const sequelize = require('../models/sequelize');

async function createAbsensiTable() {
  try {
    console.log('Creating absensi table...');
    
    // Create absensi table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS absensi (
        id INT AUTO_INCREMENT PRIMARY KEY,
        siswaId INT NOT NULL,
        kelasId INT NOT NULL,
        mapelId INT NULL,
        jadwalId INT NULL,
        tanggal DATE NOT NULL COMMENT 'Tanggal absensi (YYYY-MM-DD)',
        hari VARCHAR(20) NOT NULL COMMENT 'Hari absensi (Senin, Selasa, dst)',
        jam VARCHAR(10) NOT NULL COMMENT 'Jam absensi (format: HH:MM atau HH:MM-HH:MM)',
        status ENUM('hadir', 'tidak_hadir', 'izin', 'sakit', 'terlambat') DEFAULT 'tidak_hadir' NOT NULL COMMENT 'Status kehadiran siswa',
        faceDescriptor LONGTEXT NULL COMMENT 'Face descriptor yang terdeteksi saat absensi (untuk matching dengan AI)',
        confidence FLOAT NULL COMMENT 'Confidence score dari AI matching (0-1)',
        faceMatch BOOLEAN DEFAULT FALSE COMMENT 'Apakah wajah cocok dengan face descriptor siswa',
        detectedFaceImage LONGTEXT NULL COMMENT 'Base64 image dari wajah yang terdeteksi (opsional)',
        createdBy INT NULL COMMENT 'ID guru/admin yang melakukan absensi',
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (siswaId) REFERENCES siswa(id) ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY (kelasId) REFERENCES kelas(id) ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY (mapelId) REFERENCES mapel(id) ON DELETE SET NULL ON UPDATE CASCADE,
        FOREIGN KEY (jadwalId) REFERENCES jadwal(id) ON DELETE SET NULL ON UPDATE CASCADE,
        FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
        INDEX idx_siswaId (siswaId),
        INDEX idx_kelasId (kelasId),
        INDEX idx_tanggal (tanggal),
        INDEX idx_tanggal_kelas (tanggal, kelasId),
        INDEX idx_tanggal_siswa (tanggal, siswaId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    
    console.log('✅ Successfully created absensi table');
    console.log('Table structure:');
    console.log('- id (INT, PRIMARY KEY, AUTO_INCREMENT)');
    console.log('- siswaId (INT, FOREIGN KEY ke siswa)');
    console.log('- kelasId (INT, FOREIGN KEY ke kelas)');
    console.log('- mapelId (INT, FOREIGN KEY ke mapel, NULLABLE)');
    console.log('- jadwalId (INT, FOREIGN KEY ke jadwal, NULLABLE)');
    console.log('- tanggal (DATE) - Tanggal absensi');
    console.log('- hari (VARCHAR(20)) - Hari absensi');
    console.log('- jam (VARCHAR(10)) - Jam absensi');
    console.log('- status (ENUM: hadir, tidak_hadir, izin, sakit, terlambat)');
    console.log('- faceDescriptor (LONGTEXT) - Untuk AI face matching');
    console.log('- confidence (FLOAT) - Confidence score AI');
    console.log('- faceMatch (BOOLEAN) - Apakah wajah cocok');
    console.log('- detectedFaceImage (LONGTEXT) - Base64 image wajah');
    console.log('- createdBy (INT) - ID guru/admin');
    console.log('- createdAt, updatedAt (DATETIME)');
    
  } catch (error) {
    if (error.message.includes('already exists')) {
      console.log('ℹ️  absensi table already exists');
    } else {
      console.error('❌ Error creating absensi table:', error.message);
      console.error(error.stack);
    }
  } finally {
    await sequelize.close();
  }
}

createAbsensiTable();

