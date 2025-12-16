// controllers/siswaController.js
const { User, Siswa, Mapel, MapelSiswa, Jadwal, Kelas, sequelize } = require('../models');
const { logActivity } = require('./activityLogController');
const jwt = require('jsonwebtoken');
const { Op, col, where } = require('sequelize');
// const bcrypt = require('bcrypt'); // PRODUKSI: aktifkan hashing

// ========== AUTH ==========
const loginSiswa = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email, role: 'siswa' } });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Akun siswa tidak ditemukan' });
    }

    // DEMO: plain comparison. PRODUKSI:
    // const ok = await bcrypt.compare(password, user.password);
    // if (!ok) return res.status(401).json({ success:false, error:'Password salah' });
    if (user.password !== password) {
      return res.status(401).json({ success: false, error: 'Password salah' });
    }

    req.session.userId = user.id;

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'your-secret-key-here',
      { expiresIn: '24h' }
    );

    await logActivity(
      user.id,
      user.role,
      user.name,
      'login',
      `${user.name} logged in to the system`,
      { ip: req.ip, userAgent: req.get('User-Agent') }
    );

    return res.json({
      success: true,
      message: 'Login berhasil',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

// ========== READ ==========
const getSiswaData = async (req, res) => {
  try {
    const { userId } = req.params;
    const siswa = await Siswa.findOne({
      where: { userId },
      include: [
        { model: User, as: 'user' },
        { model: Kelas, as: 'kelas' }
      ]
    });
    if (!siswa) return res.status(404).json({ error: 'Data siswa tidak ditemukan' });
    res.json(siswa);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data siswa' });
  }
};

const getAllSiswa = async (req, res) => {
  try {
    const { kelasId, unassigned } = req.query;

    const whereClause = {};
    if (typeof unassigned !== 'undefined') {
      // /siswa?unassigned=true => hanya yang kelasId NULL
      whereClause.kelasId = { [Op.is]: null };
    } else if (kelasId) {
      whereClause.kelasId = kelasId;
    }

    const siswa = await Siswa.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'user' },
        { model: Kelas, as: 'kelas' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(siswa);
  } catch (err) {
    console.error('Error in getAllSiswa:', err);
    res.status(500).json({ error: 'Gagal mengambil data siswa' });
  }
};

// GET /api/siswa/:id - Get siswa by id
const getSiswaById = async (req, res) => {
  try {
    const { id } = req.params;
    const siswa = await Siswa.findByPk(id, {
      include: [
        { model: User, as: 'user' },
        { model: Kelas, as: 'kelas' }
      ]
    });

    if (!siswa) {
      return res.status(404).json({ success: false, error: 'Siswa tidak ditemukan' });
    }

    res.json({
      id: siswa.id,
      nisn: siswa.nisn,
      userId: siswa.userId,
      kelasId: siswa.kelasId,
      faceDescriptor: siswa.faceDescriptor,
      user: siswa.user,
      kelas: siswa.kelas,
      createdAt: siswa.createdAt,
      updatedAt: siswa.updatedAt
    });
  } catch (err) {
    console.error('Error in getSiswaById:', err);
    res.status(500).json({ success: false, error: 'Gagal mengambil data siswa' });
  }
};

// ========== CREATE ==========
/**
 * Buat siswa (opsional kelasId).
 * - Bila kirim kelasId valid -> siswa masuk kelas tsb.
 * - Bila kelasId tidak dikirim -> siswa jadi unassigned (kelasId = NULL).
 */
const createSiswa = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    let { nisn, name, email, password, kelasId, faceDescriptor } = req.body;

    if (!nisn || !name || !email || !password) {
      await t.rollback();
      return res.status(400).json({ error: 'nisn, name, email, password wajib diisi' });
    }

    if (kelasId) {
      const kelas = await Kelas.findByPk(kelasId, { transaction: t });
      if (!kelas) {
        await t.rollback();
        return res.status(400).json({ error: 'Kelas tidak ditemukan' });
      }
    } else {
      kelasId = null; // unassigned
    }

    const existingUser = await User.findOne({ where: { email }, transaction: t });
    if (existingUser) {
      await t.rollback();
      return res.status(400).json({ error: 'Email sudah terdaftar' });
    }

    const existingSiswa = await Siswa.findOne({ where: { nisn }, transaction: t });
    if (existingSiswa) {
      await t.rollback();
      return res.status(400).json({ error: 'NISN sudah terdaftar' });
    }

    // PRODUKSI:
    // const hashed = await bcrypt.hash(password, 10);
    const user = await User.create(
      { name, email, password, role: 'siswa' }, // ganti password->hashed untuk produksi
      { transaction: t }
    );

    const siswa = await Siswa.create(
      { userId: user.id, nisn, kelasId, faceDescriptor: faceDescriptor || null },
      { transaction: t }
    );

    const siswaWithRelations = await Siswa.findOne({
      where: { id: siswa.id },
      include: [
        { model: User, as: 'user' },
        { model: Kelas, as: 'kelas' }
      ],
      transaction: t
    });

    await t.commit();
    res.status(201).json(siswaWithRelations);
  } catch (err) {
    console.error('Error in createSiswa:', err);
    await t.rollback();
    res.status(500).json({ error: 'Gagal menambah siswa' });
  }
};

// ========== DELETE ==========
const deleteSiswa = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;

    const siswa = await Siswa.findByPk(id, {
      include: [{ model: User, as: 'user' }],
      transaction: t
    });

    if (!siswa) {
      await t.rollback();
      return res.status(404).json({ error: 'Siswa tidak ditemukan' });
    }

    // Hapus user terkait (cascade manual)
    await User.destroy({ where: { id: siswa.userId }, transaction: t });

    // Hapus siswa
    await siswa.destroy({ transaction: t });

    await t.commit();
    res.json({ message: 'Siswa berhasil dihapus' });
  } catch (err) {
    console.error('Error in deleteSiswa:', err);
    await t.rollback();
    res.status(500).json({ error: 'Gagal hapus siswa' });
  }
};

// ========== MAPEL/JADWAL ==========
const getSiswaMapelByKelas = async (req, res) => {
  try {
    const { userId } = req.params;
    const siswa = await Siswa.findOne({
      where: { userId },
      include: [{ model: Kelas, as: 'kelas' }]
    });

    if (!siswa) return res.status(404).json({ error: 'Siswa tidak ditemukan' });
    if (!siswa.kelas) return res.status(404).json({ error: 'Siswa belum terdaftar di kelas' });

    const mapelList = await Mapel.findAll({ where: { kelasId: siswa.kelas.id } });

    const transformedMapel = mapelList.map(m => ({
      id: m.id,
      nama: m.nama,
      kelasId: m.kelasId,
      kelas: siswa.kelas.nama,
      tahunAjaran: siswa.kelas.tahun_ajaran
    }));

    res.json(transformedMapel);
  } catch (err) {
    console.error('Error in getSiswaMapelByKelas:', err);
    res.status(500).json({ error: 'Gagal mengambil mata pelajaran siswa' });
  }
};

const getSiswaMapel = async (req, res) => {
  try {
    const { userId } = req.params;
    const siswa = await Siswa.findOne({ where: { userId } });
    if (!siswa) return res.status(404).json({ error: 'Siswa tidak ditemukan' });

    const mapelSiswa = await MapelSiswa.findAll({
      where: { siswaId: siswa.id },
      include: [{ model: Mapel }]
    });

    const mapelList = mapelSiswa.map(ms => ms.Mapel);
    res.json(mapelList);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil mata pelajaran siswa' });
  }
};

const getSiswaJadwal = async (req, res) => {
  try {
    const { userId } = req.params;
    const siswa = await Siswa.findOne({
      where: { userId },
      include: [{ model: Kelas, as: 'kelas' }]
    });
    if (!siswa) return res.status(404).json({ error: 'Siswa tidak ditemukan' });
    if (!siswa.kelas) return res.status(404).json({ error: 'Siswa belum terdaftar di kelas' });

    const jadwal = await Jadwal.findAll({
      where: { kelasId: siswa.kelas.id },
      include: [{ model: Kelas, as: 'kelas' }]
    });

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
    res.status(500).json({ error: 'Gagal mengambil jadwal siswa' });
  }
};

// ========== FILTER BY WALI KELAS ==========
const getSiswaByWaliKelas = async (req, res) => {
  try {
    const { waliKelas } = req.params;
    const kelasList = await Kelas.findAll({ where: { wali_kelas: waliKelas } });

    if (kelasList.length === 0) return res.json([]);

    const kelasIds = kelasList.map(kelas => kelas.id);

    const siswa = await Siswa.findAll({
      where: { kelasId: kelasIds },
      include: [
        { model: User, as: 'user' },
        { model: Kelas, as: 'kelas' }
      ]
    });

    res.json(siswa);
  } catch (err) {
    console.error('Error in getSiswaByWaliKelas:', err);
    res.status(500).json({ error: 'Gagal mengambil data siswa wali kelas' });
  }
};

// ========== FITUR BARU: UNASSIGNED & ASSIGN ==========
/**
 * GET /siswa/unassigned?search=
 * Ambil siswa yang belum punya kelas (kelasId IS NULL), optional search by nisn / user.name
 */
const listUnassigned = async (req, res) => {
  try {
    const { search = '' } = req.query;

    // unassigned = kelasId IS NULL (atau 0 untuk data lama)
    const where = {
      [Op.or]: [
        { kelasId: { [Op.is]: null } },
        { kelasId: 0 }, // toleransi data lama
      ],
    };

    if (search) {
    where[Op.and] = [{
  [Op.or]: [
    { nisn: { [Op.like]: `%${search}%` } },
    where(col('user.name'),  { [Op.like]: `%${search}%` }),
    where(col('user.email'), { [Op.like]: `%${search}%` }),
  ],
}];
    }

    const data = await Siswa.findAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email'],
        required: false, // LEFT JOIN agar baris tanpa user tetap muncul
      }],
      order: [['createdAt', 'DESC']],
      limit: 50,
    });

    res.json({ success: true, data });
  } catch (e) {
    console.error('listUnassigned error:', e);
    res.status(500).json({ success: false, message: 'Gagal mengambil siswa tanpa kelas' });
  }
};
/**
 * PATCH /kelas/:kelasId/add-siswa  { siswaId }
 * Assign siswa yang sudah ada ke kelas tertentu
 */
const assignExistingToKelas = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { kelasId } = req.params;
    const { siswaId } = req.body;

    const kelas = await Kelas.findByPk(kelasId, { transaction: t });
    if (!kelas) throw new Error('Kelas tidak ditemukan');

    const siswa = await Siswa.findByPk(siswaId, { transaction: t });
    if (!siswa) throw new Error('Siswa tidak ditemukan');

    await siswa.update({ kelasId: Number(kelasId) }, { transaction: t });

    await t.commit();
    res.json({ success: true, message: 'Siswa berhasil ditambahkan ke kelas' });
  } catch (e) {
    await t.rollback();
    res.status(400).json({ success: false, message: e.message });
  }
};

/**
 * POST /kelas/:kelasId/siswa  { nisn, name, email, password }
 * Buat siswa baru sekaligus assign ke kelas
 */
const createAndAssign = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { kelasId } = req.params;
    const { nisn, name, email, password, faceDescriptor } = req.body;

    if (!nisn || !name || !email || !password) {
      await t.rollback();
      return res.status(400).json({ error: 'nisn, name, email, password wajib diisi' });
    }

    const kelas = await Kelas.findByPk(kelasId, { transaction: t });
    if (!kelas) {
      await t.rollback();
      return res.status(400).json({ error: 'Kelas tidak ditemukan' });
    }

    const existingUser = await User.findOne({ where: { email }, transaction: t });
    if (existingUser) {
      await t.rollback();
      return res.status(400).json({ error: 'Email sudah terdaftar' });
    }

    const existingSiswa = await Siswa.findOne({ where: { nisn }, transaction: t });
    if (existingSiswa) {
      await t.rollback();
      return res.status(400).json({ error: 'NISN sudah terdaftar' });
    }

    // PRODUKSI:
    // const hashed = await bcrypt.hash(password, 10);
    const user = await User.create(
      { name, email, password, role: 'siswa' }, // ganti password->hashed untuk produksi
      { transaction: t }
    );

    const siswa = await Siswa.create(
      { userId: user.id, nisn, kelasId: Number(kelasId), faceDescriptor: faceDescriptor || null },
      { transaction: t }
    );

    const siswaWithRelations = await Siswa.findOne({
      where: { id: siswa.id },
      include: [
        { model: User, as: 'user' },
        { model: Kelas, as: 'kelas' }
      ],
      transaction: t
    });

    await t.commit();
    res.status(201).json({ success: true, data: siswaWithRelations });
  } catch (e) {
    console.error('Error createAndAssign:', e);
    await t.rollback();
    res.status(500).json({ success: false, error: 'Gagal membuat & menambahkan siswa ke kelas' });
  }
};
// PATCH /api/siswa/:id
const updateSiswa = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { nisn, name, email, password, faceDescriptor } = req.body;

    const siswa = await Siswa.findByPk(id, { transaction: t });
    if (!siswa) {
      await t.rollback();
      return res.status(404).json({ success: false, error: 'Siswa tidak ditemukan' });
    }

    if (!nisn || !name || !email) {
      await t.rollback();
      return res.status(400).json({ success: false, error: 'nisn, name, dan email wajib diisi' });
    }

    // Cek duplikat NISN (opsional jika unique)
    if (nisn !== siswa.nisn) {
      const existNisn = await Siswa.findOne({ where: { nisn }, transaction: t });
      if (existNisn) {
        await t.rollback();
        return res.status(409).json({ success: false, error: 'NISN sudah digunakan' });
      }
    }

    // Update siswa (nisn dan faceDescriptor jika ada)
    siswa.nisn = nisn;
    // ✅ Update faceDescriptor jika dikirim (kosongkan jika null/empty untuk menghapus)
    if (faceDescriptor !== undefined) {
      if (faceDescriptor && faceDescriptor.trim() !== '') {
        siswa.faceDescriptor = faceDescriptor;
      } else {
        siswa.faceDescriptor = null; // Hapus faceDescriptor jika dikirim kosong
      }
    }
    await siswa.save({ transaction: t });

    // Update user terkait (name, email, password)
    const user = await User.findByPk(siswa.userId, { transaction: t });
    if (user) {
      // Cek duplicate email (opsional)
      if (email !== user.email) {
        const existEmail = await User.findOne({ where: { email }, transaction: t });
        if (existEmail) {
          await t.rollback();
          return res.status(409).json({ success: false, error: 'Email sudah digunakan' });
        }
      }

      user.name = name;
      user.email = email;
      if (password && password.trim()) {
        // PRODUKSI: gunakan bcrypt.hash
        user.password = password;
      }
      await user.save({ transaction: t });
    }

    await t.commit();
    return res.json({ success: true, message: 'Update berhasil' });
  } catch (err) {
    console.error('updateSiswa error:', err);
    await t.rollback();
    return res.status(500).json({ success: false, error: err.message || 'Internal server error' });
  }
};

module.exports = {
  // lama
  loginSiswa,
  getSiswaData,
  getAllSiswa,
  getSiswaById,
  createSiswa,
  deleteSiswa,
  getSiswaMapel,
  getSiswaMapelByKelas,
  getSiswaJadwal,
  getSiswaByWaliKelas,
  // baru
  listUnassigned,
  updateSiswa,
  assignExistingToKelas,
  createAndAssign,
};
