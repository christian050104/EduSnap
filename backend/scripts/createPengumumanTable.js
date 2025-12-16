const { sequelize, Pengumuman } = require('../models');

async function createPengumumanTable() {
  try {
    // Sync model dengan database
    await sequelize.sync({ force: false });
    console.log('Tabel pengumuman berhasil dibuat/disinkronkan');

    // Tambahkan beberapa data contoh
    const samplePengumuman = [
      {
        judul: 'Jadwal Ujian Tengah Semester',
        isi: 'Ujian tengah semester akan dilaksanakan pada tanggal 5 Agustus 2025. Semua siswa diharapkan mempersiapkan diri dengan baik.',
        targetRole: 'semua',
        isActive: true
      },
      {
        judul: 'Maintenance Sistem',
        isi: 'Sistem akan mengalami maintenance pada tanggal 20 Agustus 2025 pukul 22.00 WIB. Mohon maaf atas ketidaknyamanannya.',
        targetRole: 'semua',
        isActive: true
      },
      {
        judul: 'Perubahan Jadwal Kelas',
        isi: 'Jadwal kelas hari Jumat diubah menjadi pukul 09.00 WIB. Mohon perhatikan perubahan ini.',
        targetRole: 'guru',
        isActive: true
      },
      {
        judul: 'Libur Nasional',
        isi: 'Sekolah akan libur pada tanggal 17 Agustus 2025 dalam rangka Hari Kemerdekaan Republik Indonesia.',
        targetRole: 'semua',
        isActive: true
      },
      {
        judul: 'Deadline Tugas Akhir',
        isi: 'Deadline pengumpulan tugas akhir adalah tanggal 10 Agustus 2025. Pastikan semua tugas sudah dikumpulkan tepat waktu.',
        targetRole: 'siswa',
        isActive: true
      }
    ];

    // Insert data contoh
    for (const pengumuman of samplePengumuman) {
      await Pengumuman.create(pengumuman);
    }

    console.log('Data contoh pengumuman berhasil ditambahkan');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createPengumumanTable(); 