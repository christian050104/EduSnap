const { sequelize } = require('../models');
const User = require('../models/user');

async function seedGuru() {
  try {
    await sequelize.sync();
    const [user, created] = await User.findOrCreate({
      where: { name: 'guru1' },
      defaults: {
        email: 'guru1@smartclass.com',
        password: 'password123', // Untuk produksi, gunakan hash!
        role: 'guru',
      },
    });
    if (created) {
      console.log('Akun guru default berhasil dibuat:', user.username);
    } else {
      console.log('Akun guru sudah ada:', user.username);
    }
    process.exit(0);
  } catch (err) {
    console.error('Gagal membuat akun guru:', err);
    process.exit(1);
  }
}

seedGuru(); 