// backend/controllers/absensiController.js
const { Absensi, Siswa, Kelas, User, sequelize } = require('../models');
const { Op } = require('sequelize');

// Get siswa dengan face descriptor untuk kelas tertentu
exports.getSiswaByKelas = async (req, res) => {
  try {
    const { kelasId } = req.params;
    
    const siswa = await Siswa.findAll({
      where: { kelasId: parseInt(kelasId) },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Kelas, as: 'kelas', attributes: ['id', 'nama'] }
      ],
      attributes: ['id', 'nisn', 'kelasId', 'faceDescriptor']
    });

    // Format response
    const formattedSiswa = siswa.map(s => ({
      id: s.id,
      nisn: s.nisn,
      name: s.user?.name || 'Unknown',
      email: s.user?.email || '',
      kelasId: s.kelasId,
      kelasNama: s.kelas?.nama || '',
      faceDescriptor: s.faceDescriptor
    }));

    res.json({
      success: true,
      siswa: formattedSiswa,
      total: formattedSiswa.length
    });
  } catch (error) {
    console.error('Error getting siswa by kelas:', error);
    res.status(500).json({
      success: false,
      error: 'Gagal mengambil data siswa'
    });
  }
};

// backend/controllers/absensiController.js

exports.createAbsensi = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const {
      siswaId,
      kelasId,
      jadwalId,
      mapelId,
      tanggal,
      hari,
      jam,
      status,
      confidence,
      faceMatch,
      createdBy
    } = req.body;

    // ================= VALIDATION =================
    if (!siswaId || !kelasId || !tanggal || !hari || !jam) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        error: 'siswaId, kelasId, tanggal, hari, dan jam wajib diisi'
      });
    }

    // ================= CEK DUPLIKASI (INI DIA) =================
    const existing = await Absensi.findOne({
      where: {
        siswaId,
        kelasId,
        tanggal
      },
      transaction
    });

    if (existing) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        error: 'Absensi untuk siswa ini pada tanggal tersebut sudah ada'
      });
    }

    // ================= CREATE =================
    const absensi = await Absensi.create({
      siswaId,
      kelasId,
      jadwalId: jadwalId || null,
      mapelId: mapelId || null,
      tanggal,
      hari,
      jam,
      status: status || 'hadir',
      confidence,
      faceMatch,
      createdBy
    }, { transaction });

    await transaction.commit();

    return res.status(201).json({
      success: true,
      data: absensi,
      message: 'Absensi berhasil disimpan'
    });

  } catch (error) {
    await transaction.rollback();
    console.error('Error creating absensi:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal menyimpan absensi'
    });
  }
};
    

// Get absensi by kelas and tanggal
exports.getAbsensiByKelas = async (req, res) => {
  try {
    const { kelasId } = req.params;
    const { tanggal } = req.query;

    const whereClause = { kelasId: parseInt(kelasId) };
    if (tanggal) {
      whereClause.tanggal = tanggal;
    }

    const absensi = await Absensi.findAll({
      where: whereClause,
      include: [
        { model: Siswa, as: 'siswa', include: [{ model: User, as: 'user' }] },
        { model: Kelas, as: 'kelas' }
      ],
      order: [['tanggal', 'DESC'], ['jam', 'ASC']]
    });

    res.json({
      success: true,
      data: absensi,
      total: absensi.length
    });
  } catch (error) {
    console.error('Error getting absensi:', error);
    res.status(500).json({
      success: false,
      error: 'Gagal mengambil data absensi'
    });
  }
};

