const { Kelas, Siswa } = require('../models');

// Ambil semua kelas
exports.getAllKelas = async (req, res) => {
  try {
    const kelas = await Kelas.findAll();
    
    // Hitung jumlah siswa untuk setiap kelas
    const kelasWithCount = await Promise.all(kelas.map(async (k) => {
      const jumlahSiswa = await Siswa.count({
        where: { kelasId: k.id }
      });
      
      return {
        ...k.toJSON(),
        jumlahSiswa
      };
    }));

    res.json(kelasWithCount);
  } catch (err) {
    console.error('Error in getAllKelas:', err);
    res.status(500).json({ error: 'Gagal mengambil data kelas' });
  }
};
exports.getKelasByGuru = async (req, res) => {
  try {
    const { guruName } = req.params;   // param = nama guru (wali_kelas)
    console.log("Cari kelas untuk wali_kelas:", guruName);

    const kelas = await Kelas.findAll({
      where: { wali_kelas: guruName }
    });

    res.json(kelas);
  } catch (err) {
    console.error("Error get kelas by guru:", err);
    res.status(500).json({ error: 'Gagal mengambil kelas wali_kelas' });
  }
};

// Ambil kelas berdasarkan ID
exports.getKelasById = async (req, res) => {
  try {
    const { id } = req.params;
    const kelas = await Kelas.findByPk(id);
    
    if (!kelas) {
      return res.status(404).json({ error: 'Kelas tidak ditemukan' });
    }
    
    // Ambil daftar siswa di kelas ini
    const siswaList = await Siswa.findAll({
      where: { kelasId: id },
      include: [{ model: require('../models').User, as: 'user' }]
    });
    
    const result = {
      ...kelas.toJSON(),
      siswaList: siswaList.map(siswa => ({
        id: siswa.id,
        nisn: siswa.nisn,
        user: siswa.user
      }))
    };
    
    res.json(result);
  } catch (err) {
    console.error('Error in getKelasById:', err);
    res.status(500).json({ error: 'Gagal mengambil data kelas' });
  }
};

// Tambah kelas baru
exports.createKelas = async (req, res) => {
  try {
    const { nama, tahun_ajaran, wali_kelas } = req.body;
    
    if (!nama || !tahun_ajaran) {
      return res.status(400).json({ error: 'Nama dan tahun ajaran wajib diisi' });
    }

    const kelas = await Kelas.create({ nama, tahun_ajaran, wali_kelas });
    res.status(201).json(kelas);
  } catch (err) {
    console.error('Error in createKelas:', err);
    if (err.name === 'SequelizeUniqueConstraintError') {
      res.status(400).json({ error: 'Nama kelas sudah ada' });
    } else {
      res.status(500).json({ error: 'Gagal menambah kelas' });
    }
  }
};

// Update kelas
exports.updateKelas = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, tahun_ajaran, wali_kelas } = req.body;
    
    const kelas = await Kelas.findByPk(id);
    if (!kelas) {
      return res.status(404).json({ error: 'Kelas tidak ditemukan' });
    }
    
    await kelas.update({ nama, tahun_ajaran, wali_kelas });
    res.json(kelas);
  } catch (err) {
    console.error('Error in updateKelas:', err);
    if (err.name === 'SequelizeUniqueConstraintError') {
      res.status(400).json({ error: 'Nama kelas sudah ada' });
    } else {
      res.status(500).json({ error: 'Gagal update kelas' });
    }
  }
};

// Hapus kelas
exports.deleteKelas = async (req, res) => {
  try {
    const { id } = req.params;
    const kelas = await Kelas.findByPk(id);
    
    if (!kelas) {
      return res.status(404).json({ error: 'Kelas tidak ditemukan' });
    }
    
    await kelas.destroy();
    res.json({ message: 'Kelas berhasil dihapus' });
  } catch (err) {
    console.error('Error in deleteKelas:', err);
    res.status(500).json({ error: 'Gagal hapus kelas' });
  }
}; 