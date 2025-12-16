const { sequelize, ActivityLog } = require('../models');

async function createActivityLogTable() {
  try {
    // Sync the ActivityLog model to create the table
    await ActivityLog.sync({ force: true }); // force: true akan drop table jika sudah ada
    console.log('ActivityLog table created successfully!');
    
    // Test insert
    await ActivityLog.create({
      userId: 1,
      userRole: 'admin',
      userName: 'Admin Test',
      action: 'login',
      description: 'Admin logged in to the system',
      details: { ip: '127.0.0.1', userAgent: 'Mozilla/5.0' }
    });
    
    console.log('Test activity logged successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating ActivityLog table:', error);
    process.exit(1);
  }
}

createActivityLogTable(); 