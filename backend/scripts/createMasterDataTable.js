const { Sequelize } = require('sequelize');
const sequelize = require('../models/sequelize');

async function createMasterDataTable() {
  try {
    console.log('Creating master_data table...');
    
    // Create master_data table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS master_data (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(255) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_nama (nama)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    
    console.log('✅ Successfully created master_data table');
    console.log('Table structure:');
    console.log('- id (INT, PRIMARY KEY, AUTO_INCREMENT)');
    console.log('- nama (VARCHAR(255), NOT NULL)');
    console.log('- created_at, updated_at (DATETIME)');
    
  } catch (error) {
    if (error.message.includes('already exists')) {
      console.log('ℹ️  master_data table already exists');
    } else {
      console.error('❌ Error creating master_data table:', error.message);
      console.error(error.stack);
    }
  } finally {
    await sequelize.close();
  }
}

createMasterDataTable();

