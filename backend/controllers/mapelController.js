const { Mapel, Kelas } = require('../models');

// Get all mapel
const getAllMapel = async (req, res) => {
  try {
    const mapel = await Mapel.findAll({ 
      include: [{ model: Kelas, as: 'kelas' }],
      order: [['createdAt', 'DESC']] 
    });
    
    // Transform data untuk frontend dengan informasi kelas yang lengkap
    const transformedMapel = mapel.map(item => ({
      id: item.id,
      nama: item.nama,
      kelasId: item.kelasId,
      kelas: item.kelas ? item.kelas.nama : 'Unknown',
      tahunAjaran: item.kelas ? item.kelas.tahunAjaran : '2024/2025',
      deskripsi: `Mata pelajaran ${item.nama} untuk kelas ${item.kelas ? item.kelas.nama : 'Unknown'}`,
      created_at: item.createdAt,
      updated_at: item.updatedAt
    }));
    
    res.json(transformedMapel);
  } catch (error) {
    console.error('Error fetching mapel:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get mapel by id
const getMapelById = async (req, res) => {
  try {
    const mapel = await Mapel.findByPk(req.params.id, {
      include: [{ model: Kelas, as: 'kelas' }]
    });
    if (!mapel) return res.status(404).json({ error: 'Not found' });
    
    // Transform data untuk frontend
    const transformedMapel = {
      id: mapel.id,
      nama: mapel.nama,
      kelasId: mapel.kelasId,
      created_at: mapel.createdAt,
      updated_at: mapel.updatedAt
    };
    
    res.json(transformedMapel);
  } catch (error) {
    console.error('Error fetching mapel by id:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create mapel
const createMapel = async (req, res) => {
  try {
    const { nama, kelasId } = req.body;
    if (!nama || !kelasId) return res.status(400).json({ error: 'Semua field wajib diisi' });
    
    // Cek apakah kelas ada
    const kelas = await Kelas.findByPk(kelasId);
    if (!kelas) {
      return res.status(400).json({ error: 'Kelas tidak ditemukan' });
    }
    
    const mapel = await Mapel.create({ nama, kelasId });
    
    // Transform data untuk frontend
    const transformedMapel = {
      id: mapel.id,
      nama: mapel.nama,
      kelasId: mapel.kelasId,
      created_at: mapel.createdAt,
      updated_at: mapel.updatedAt
    };
    
    res.status(201).json(transformedMapel);
  } catch (error) {
    console.error('Error creating mapel:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update mapel
const updateMapel = async (req, res) => {
  try {
    const { nama, kelasId } = req.body;
    const mapel = await Mapel.findByPk(req.params.id);
    if (!mapel) return res.status(404).json({ error: 'Not found' });
    
    // Cek apakah kelas ada jika kelasId berubah
    if (kelasId && kelasId !== mapel.kelasId) {
      const kelas = await Kelas.findByPk(kelasId);
      if (!kelas) {
        return res.status(400).json({ error: 'Kelas tidak ditemukan' });
      }
    }
    
    await mapel.update({ nama, kelasId });
    
    // Transform data untuk frontend
    const transformedMapel = {
      id: mapel.id,
      nama: mapel.nama,
      kelasId: mapel.kelasId,
      created_at: mapel.createdAt,
      updated_at: mapel.updatedAt
    };
    
    res.json(transformedMapel);
  } catch (error) {
    console.error('Error updating mapel:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete mapel
const deleteMapel = async (req, res) => {
  try {
    const mapel = await Mapel.findByPk(req.params.id);
    if (!mapel) return res.status(404).json({ error: 'Not found' });
    await mapel.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get unique kelas values
const getKelasList = async (req, res) => {
  try {
    const kelasList = await Kelas.findAll({
      order: [['nama', 'ASC']]
    });
    res.json(kelasList);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data kelas' });
  }
};

// Get unique mapel names for filtering
const getUniqueMapelList = async (req, res) => {
  try {
    const mapelList = await Mapel.findAll({
      attributes: ['nama'],
      group: ['nama'],
      order: [['nama', 'ASC']]
    });
    const uniqueMapelList = mapelList.map(m => ({ id: m.nama, nama: m.nama }));
    res.json(uniqueMapelList);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data mapel unik' });
  }
};

module.exports = { getAllMapel, getMapelById, createMapel, updateMapel, deleteMapel, getKelasList, getUniqueMapelList }; 