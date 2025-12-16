const { logActivity } = require('../controllers/activityLogController');

async function addTestActivities() {
  try {
    console.log('Adding test activities...');
    
    // Test activities for different users
    const testActivities = [
      {
        userId: 1,
        userRole: 'admin',
        userName: 'Admin Test',
        action: 'login',
        description: 'Admin Test logged in to the system',
        details: { ip: '127.0.0.1', userAgent: 'Mozilla/5.0' }
      },
      {
        userId: 2,
        userRole: 'guru',
        userName: 'Budi Santoso',
        action: 'upload_recording',
        description: 'Budi Santoso uploaded a recording for Matematika class X-A',
        details: { filename: 'test-recording.mp4', mapel: 'Matematika', kelas: 'X-A' }
      },
      {
        userId: 3,
        userRole: 'siswa',
        userName: 'Ani Wijaya',
        action: 'login',
        description: 'Ani Wijaya logged in to the system',
        details: { ip: '127.0.0.1', userAgent: 'Mozilla/5.0' }
      },
      {
        userId: 1,
        userRole: 'admin',
        userName: 'Admin Test',
        action: 'create_pengumuman',
        description: 'Admin Test created a new announcement: Libur Sekolah',
        details: { judul: 'Libur Sekolah', targetRole: 'semua', hasFile: false }
      },
      {
        userId: 2,
        userRole: 'guru',
        userName: 'Budi Santoso',
        action: 'edit_profile',
        description: 'Budi Santoso updated their profile information',
        details: { field: 'email', oldValue: 'budi@example.com', newValue: 'budi.santoso@example.com' }
      }
    ];
    
    for (const activity of testActivities) {
      await logActivity(
        activity.userId,
        activity.userRole,
        activity.userName,
        activity.action,
        activity.description,
        activity.details
      );
      console.log(`Added activity: ${activity.description}`);
    }
    
    console.log('All test activities added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error adding test activities:', error);
    process.exit(1);
  }
}

addTestActivities(); 