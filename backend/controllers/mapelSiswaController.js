const { Mapel, Siswa, MapelSiswa, User } = require('../models');

// Ambil semua siswa yang terdaftar di mapel tertentu
const getSiswaByMapel = async (req, res) => {
  try {
    const mapelId = req.params.id;
    const mapel = await Mapel.findByPk(mapelId, {
      include: [{
        model: Siswa,
        as: 'siswaList',
        include: [{ model: User, as: 'user' }],
        through: { attributes: [] }
      }]
    });
    if (!mapel) return res.status(404).json({ error: 'Mapel not found' });
    res.json(mapel.siswaList);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Tambah siswa ke mapel
const addSiswaToMapel = async (req, res) => {
  try {
    const mapelId = req.params.id;
    const { siswaId } = req.body;
    if (!siswaId) return res.status(400).json({ error: 'siswaId wajib diisi' });
    // Cek apakah sudah ada
    const exists = await MapelSiswa.findOne({ where: { mapelId, siswaId } });
    if (exists) return res.status(400).json({ error: 'Siswa sudah terdaftar di mapel ini' });
    const rel = await MapelSiswa.create({ mapelId, siswaId });
    res.status(201).json(rel);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Hapus siswa dari mapel
const removeSiswaFromMapel = async (req, res) => {
  try {
    const mapelId = req.params.id;
    const siswaId = req.params.siswaId;
    const rel = await MapelSiswa.findOne({ where: { mapelId, siswaId } });
    if (!rel) return res.status(404).json({ error: 'Relasi tidak ditemukan' });
    await rel.destroy();
    res.json({ message: 'Siswa dikeluarkan dari mapel' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getSiswaByMapel, addSiswaToMapel, removeSiswaFromMapel }; 