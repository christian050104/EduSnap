const { Jadwal, Kelas } = require('../models');

// Ambil semua jadwal
exports.getAllJadwal = async (req, res) => {
  try {
    const jadwal = await Jadwal.findAll({
      include: [{ model: Kelas, as: 'kelas' }]
    });
    
    // Transform data untuk menyesuaikan dengan frontend
    const transformedJadwal = jadwal.map(j => ({
      id: j.id,
      kelas: j.kelas ? j.kelas.nama : 'Kelas Tidak Diketahui',
      kelasId: j.kelasId,
      hari: j.hari,
      jam_mulai: j.jam_mulai,
      jam_selesai: j.jam_selesai,
      mapel: j.mapel,
      guru: j.guru,
      createdAt: j.createdAt,
      updatedAt: j.updatedAt
    }));
    
    res.json(transformedJadwal);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil jadwal' });
  }
};

// Ambil jadwal berdasarkan ID
exports.getJadwalById = async (req, res) => {
  try {
    const { id } = req.params;
    const jadwal = await Jadwal.findByPk(id, {
      include: [{ model: Kelas, as: 'kelas' }]
    });
    
    if (!jadwal) {
      return res.status(404).json({ error: 'Jadwal tidak ditemukan' });
    }
    
    // Transform data
    const transformedJadwal = {
      id: jadwal.id,
      kelas: jadwal.kelas ? jadwal.kelas.nama : 'Kelas Tidak Diketahui',
      kelasId: jadwal.kelasId,
      hari: jadwal.hari,
      jam_mulai: jadwal.jam_mulai,
      jam_selesai: jadwal.jam_selesai,
      mapel: jadwal.mapel,
      guru: jadwal.guru,
      createdAt: jadwal.createdAt,
      updatedAt: jadwal.updatedAt
    };
    
    res.json(transformedJadwal);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil jadwal' });
  }
};

// Ambil semua jadwal berdasarkan kelas
exports.getJadwalByKelas = async (req, res) => {
  try {
    const { kelas } = req.params;
    
    // Cek apakah parameter adalah ID atau nama kelas
    let kelasId;
    if (isNaN(kelas)) {
      // Jika bukan angka, cari berdasarkan nama kelas
      const kelasData = await Kelas.findOne({ where: { nama: kelas } });
      if (!kelasData) {
        return res.status(404).json({ error: 'Kelas tidak ditemukan' });
      }
      kelasId = kelasData.id;
    } else {
      // Jika angka, gunakan langsung sebagai ID
      kelasId = parseInt(kelas);
    }
    
    const jadwal = await Jadwal.findAll({ 
      where: { kelasId: kelasId },
      include: [{ model: Kelas, as: 'kelas' }]
    });
    
    // Transform data
    const transformedJadwal = jadwal.map(j => ({
      id: j.id,
      kelas: j.kelas ? j.kelas.nama : 'Kelas Tidak Diketahui',
      kelasId: j.kelasId,
      hari: j.hari,
      jam_mulai: j.jam_mulai,
      jam_selesai: j.jam_selesai,
      mapel: j.mapel,
      guru: j.guru,
      createdAt: j.createdAt,
      updatedAt: j.updatedAt
    }));
    
    res.json(transformedJadwal);
  } catch (err) {
    console.error('Error in getJadwalByKelas:', err);
    res.status(500).json({ error: 'Gagal mengambil jadwal' });
  }
};

// Ambil jadwal hari ini berdasarkan kelas (query kelas bisa ID atau nama)
exports.getTodayJadwal = async (req, res) => {
  try {
    const { kelas } = req.query;
    if (!kelas) {
      return res.status(400).json({ error: 'Parameter kelas wajib diisi' });
    }

    // Tentukan kelasId dari parameter (boleh ID atau nama kelas)
    let kelasId;
    if (isNaN(kelas)) {
      const kelasData = await Kelas.findOne({ where: { nama: kelas } });
      if (!kelasData) {
        return res.status(404).json({ error: 'Kelas tidak ditemukan' });
      }
      kelasId = kelasData.id;
    } else {
      kelasId = parseInt(kelas);
    }

    // Nama hari dalam bahasa Indonesia sesuai field di DB
    const hariId = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const todayName = hariId[new Date().getDay()];

    const jadwal = await Jadwal.findAll({
      where: { kelasId: kelasId, hari: todayName },
      include: [{ model: Kelas, as: 'kelas' }]
    });

    // Transform data untuk frontend
    const transformedJadwal = jadwal.map(j => ({
      id: j.id,
      kelas: j.kelas ? j.kelas.nama : 'Kelas Tidak Diketahui',
      kelasId: j.kelasId,
      hari: j.hari,
      jam_mulai: j.jam_mulai,
      jam_selesai: j.jam_selesai,
      mapel: j.mapel,
      guru: j.guru,
      createdAt: j.createdAt,
      updatedAt: j.updatedAt
    }));

    res.json(transformedJadwal);
  } catch (err) {
    console.error('Error in getTodayJadwal:', err);
    res.status(500).json({ error: 'Gagal mengambil jadwal hari ini' });
  }
};

// Tambah jadwal baru
exports.createJadwal = async (req, res) => {
  try {
    const { kelas, hari, jam_mulai, jam_selesai, mapel, guru } = req.body;
    if (!kelas || !hari || !jam_mulai || !jam_selesai || !mapel || !guru) {
      return res.status(400).json({ error: 'Semua field wajib diisi' });
    }
    
    // Cek apakah kelas adalah ID atau nama kelas
    let kelasId;
    if (isNaN(kelas)) {
      // Jika bukan angka, cari berdasarkan nama kelas
      const kelasData = await Kelas.findOne({ where: { nama: kelas } });
      if (!kelasData) {
        return res.status(400).json({ error: 'Kelas tidak ditemukan' });
      }
      kelasId = kelasData.id;
    } else {
      // Jika angka, gunakan langsung sebagai ID
      kelasId = parseInt(kelas);
    }
    
    const jadwal = await Jadwal.create({ 
      kelasId: kelasId,
      hari, 
      jam_mulai, 
      jam_selesai, 
      mapel, 
      guru 
    });
    
    // Ambil jadwal dengan relasi kelas
    const jadwalWithKelas = await Jadwal.findByPk(jadwal.id, {
      include: [{ model: Kelas, as: 'kelas' }]
    });
    
    // Transform response
    const transformedJadwal = {
      id: jadwalWithKelas.id,
      kelas: jadwalWithKelas.kelas ? jadwalWithKelas.kelas.nama : 'Kelas Tidak Diketahui',
      kelasId: jadwalWithKelas.kelasId,
      hari: jadwalWithKelas.hari,
      jam_mulai: jadwalWithKelas.jam_mulai,
      jam_selesai: jadwalWithKelas.jam_selesai,
      mapel: jadwalWithKelas.mapel,
      guru: jadwalWithKelas.guru,
      createdAt: jadwalWithKelas.createdAt,
      updatedAt: jadwalWithKelas.updatedAt
    };
    
    res.status(201).json(transformedJadwal);
  } catch (err) {
    console.error('Error creating jadwal:', err);
    res.status(500).json({ error: 'Gagal menambah jadwal' });
  }
};

// Update jadwal
exports.updateJadwal = async (req, res) => {
  try {
    const { id } = req.params;
    const { hari, jam_mulai, jam_selesai, mapel, guru } = req.body;
    if (!hari || !jam_mulai || !jam_selesai || !mapel || !guru) {
      return res.status(400).json({ error: 'Semua field wajib diisi' });
    }
    const jadwal = await Jadwal.findByPk(id);
    if (!jadwal) return res.status(404).json({ error: 'Jadwal tidak ditemukan' });
    await jadwal.update({ hari, jam_mulai, jam_selesai, mapel, guru });
    
    // Ambil jadwal dengan relasi kelas
    const jadwalWithKelas = await Jadwal.findByPk(id, {
      include: [{ model: Kelas, as: 'kelas' }]
    });
    
    // Transform response
    const transformedJadwal = {
      id: jadwalWithKelas.id,
      kelas: jadwalWithKelas.kelas ? jadwalWithKelas.kelas.nama : 'Kelas Tidak Diketahui',
      kelasId: jadwalWithKelas.kelasId,
      hari: jadwalWithKelas.hari,
      jam_mulai: jadwalWithKelas.jam_mulai,
      jam_selesai: jadwalWithKelas.jam_selesai,
      mapel: jadwalWithKelas.mapel,
      guru: jadwalWithKelas.guru,
      createdAt: jadwalWithKelas.createdAt,
      updatedAt: jadwalWithKelas.updatedAt
    };
    
    res.json(transformedJadwal);
  } catch (err) {
    res.status(500).json({ error: 'Gagal update jadwal' });
  }
};

// Hapus jadwal
exports.deleteJadwal = async (req, res) => {
  try {
    const { id } = req.params;
    const jadwal = await Jadwal.findByPk(id);
    if (!jadwal) return res.status(404).json({ error: 'Jadwal tidak ditemukan' });
    await jadwal.destroy();
    res.json({ message: 'Jadwal dihapus' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal hapus jadwal' });
  }
}; 