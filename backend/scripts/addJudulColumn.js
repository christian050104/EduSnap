const { Sequelize } = require('sequelize');
const sequelize = require('../models/sequelize');

async function addJudulColumn() {
  try {
    console.log('Adding judul column to recordings table...');
    
    // Add judul column to recordings table
    await sequelize.query(`
      ALTER TABLE recordings 
      ADD COLUMN judul VARCHAR(255) NULL DEFAULT NULL
    `);
    
    console.log('✅ Successfully added judul column to recordings table');
    
    // Update existing records with default judul
    await sequelize.query(`
      UPDATE recordings 
      SET judul = CONCAT('Rekaman ', mapel, ' - ', kelas) 
      WHERE judul IS NULL
    `);
    
    console.log('✅ Successfully updated existing records with default judul');
    
  } catch (error) {
    if (error.message.includes('Duplicate column name')) {
      console.log('ℹ️  judul column already exists');
    } else {
      console.error('❌ Error adding judul column:', error.message);
    }
  } finally {
    await sequelize.close();
  }
}

addJudulColumn(); 