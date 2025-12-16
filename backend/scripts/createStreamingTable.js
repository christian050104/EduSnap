const { sequelize, Streaming } = require('../models');

async function createStreamingTable() {
  try {
    console.log('Creating streaming table...');
    
    // Sync the Streaming model with the database
    await Streaming.sync({ force: true });
    
    console.log('✅ Streaming table created successfully!');
    console.log('Table structure:');
    console.log('- id (STRING, PRIMARY KEY)');
    console.log('- guru (STRING, NOT NULL)');
    console.log('- mapel (STRING, NOT NULL)');
    console.log('- kelas (STRING, NOT NULL)');
    console.log('- status (ENUM: aktif/non_aktif, DEFAULT: aktif)');
    console.log('- startTime (DATE, DEFAULT: NOW)');
    console.log('- endTime (DATE, NULLABLE)');
    console.log('- viewers (INTEGER, DEFAULT: 0)');
    console.log('- createdAt (DATE)');
    console.log('- updatedAt (DATE)');
    
  } catch (error) {
    console.error('❌ Error creating streaming table:', error);
  } finally {
    await sequelize.close();
  }
}

createStreamingTable();
