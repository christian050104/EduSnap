const { Sequelize } = require('sequelize');
const sequelize = require('../models/sequelize');

async function addFaceDescriptorColumn() {
  try {
    console.log('Adding faceDescriptor column to siswa table...');
    
    // Add faceDescriptor column to siswa table
    await sequelize.query(`
      ALTER TABLE siswa 
      ADD COLUMN faceDescriptor LONGTEXT NULL DEFAULT NULL
    `);
    
    console.log('✅ Successfully added faceDescriptor column to siswa table');
    
  } catch (error) {
    if (error.message.includes('Duplicate column name')) {
      console.log('ℹ️  faceDescriptor column already exists');
    } else {
      console.error('❌ Error adding faceDescriptor column:', error.message);
    }
  } finally {
    await sequelize.close();
  }
}

addFaceDescriptorColumn();
