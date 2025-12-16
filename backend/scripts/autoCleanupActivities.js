const { cleanupExpiredActivities } = require('../controllers/activityLogController');

// Function to run cleanup
async function runCleanup() {
  try {
    console.log(`[${new Date().toISOString()}] Running automatic cleanup of expired activities...`);
    await cleanupExpiredActivities();
    console.log(`[${new Date().toISOString()}] Cleanup completed successfully`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error during cleanup:`, error);
  }
}

// Run cleanup immediately
runCleanup();

// Schedule cleanup every hour
setInterval(runCleanup, 60 * 60 * 1000); // 1 hour in milliseconds

console.log('Auto cleanup service started. Will run every hour.');

// Keep the process running
process.on('SIGINT', () => {
  console.log('Auto cleanup service stopped.');
  process.exit(0);
}); 