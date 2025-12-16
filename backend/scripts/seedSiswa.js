const User = require('../models/user');
const Siswa = require('../models/siswa');
const { sequelize } = require('../models');

const seedSiswa = async () => {
  try {
    await sequelize.sync();

    // Sample student data with NISN and kelas
    const siswaData = [
      {
        user: {
          name: 'Ahmad Rizki',
          email: 'ahmad.rizki@siswa.com',
          password: 'password123',
          role: 'siswa'
        },
        siswa: {
          nisn: '1234567890',
          kelas: 'X'
        }
      },
      {
        user: {
          name: 'Siti Nurhaliza',
          email: 'siti.nurhaliza@siswa.com',
          password: 'password123',
          role: 'siswa'
        },
        siswa: {
          nisn: '1234567891',
          kelas: 'XI'
        }
      },
      {
        user: {
          name: 'Budi Santoso',
          email: 'budi.santoso@siswa.com',
          password: 'password123',
          role: 'siswa'
        },
        siswa: {
          nisn: '1234567892',
          kelas: 'XII'
        }
      },
      {
        user: {
          name: 'Dewi Sartika',
          email: 'dewi.sartika@siswa.com',
          password: 'password123',
          role: 'siswa'
        },
        siswa: {
          nisn: '1234567893',
          kelas: 'X'
        }
      },
      {
        user: {
          name: 'Muhammad Fajar',
          email: 'muhammad.fajar@siswa.com',
          password: 'password123',
          role: 'siswa'
        },
        siswa: {
          nisn: '1234567894',
          kelas: 'XI'
        }
      }
    ];

    // Check if students already exist and create them
    for (const data of siswaData) {
      const existingUser = await User.findOne({ where: { email: data.user.email } });
      if (!existingUser) {
        // Create user first
        const user = await User.create(data.user);
        
        // Create siswa record
        await Siswa.create({
          userId: user.id,
          nisn: data.siswa.nisn,
          kelas: data.siswa.kelas
        });
        
        console.log(`Created siswa: ${data.user.name} with NISN: ${data.siswa.nisn}`);
      } else {
        console.log(`Siswa already exists: ${data.user.name}`);
      }
    }

    console.log('Siswa seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding siswa:', error);
    process.exit(1);
  }
};

seedSiswa(); 