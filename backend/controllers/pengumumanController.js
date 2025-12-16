const { Pengumuman } = require('../models');
const { logActivity } = require('./activityLogController');
const multer = require('multer');
const path = require('path');

// Konfigurasi multer untuk upload file
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'pengumuman-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Izinkan semua jenis file
    cb(null, true);
  }
}).single('file');

// Get semua pengumuman (untuk admin)
const getAllPengumuman = async (req, res) => {
  try {
    const pengumuman = await Pengumuman.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: pengumuman });
  } catch (error) {
    console.error('Error getting pengumuman:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

// Get pengumuman berdasarkan role (untuk user)
const getPengumumanByRole = async (req, res) => {
  try {
    const { role } = req.params;
    
    let whereClause = { isActive: true };
    
    // Filter berdasarkan role
    if (role && role !== 'semua') {
      whereClause.targetRole = [role, 'semua'];
    }
    
    const pengumuman = await Pengumuman.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ success: true, data: pengumuman });
  } catch (error) {
    console.error('Error getting pengumuman by role:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

// Create pengumuman baru
const createPengumuman = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ success: false, error: 'File upload error' });
    }

    try {
      const { judul, isi, targetRole } = req.body;
      
      if (!judul || !isi || !targetRole) {
        return res.status(400).json({ 
          success: false, 
          error: 'Judul, isi, dan target role harus diisi' 
        });
      }

      const filePath = req.file ? `uploads/${req.file.filename}` : null;

      const pengumuman = await Pengumuman.create({
        judul,
        isi,
        file: filePath,
        targetRole,
        isActive: true
      });

      // Log activity
      await logActivity(
        req.session.userId || 1,
        'admin',
        'Admin',
        'create_pengumuman',
        `Admin created a new announcement: ${judul}`,
        { judul, targetRole, hasFile: !!req.file }
      );

      res.json({ success: true, data: pengumuman });
    } catch (error) {
      console.error('Error creating pengumuman:', error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });
};

// Update pengumuman
const updatePengumuman = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ success: false, error: 'File upload error' });
    }

    try {
      const { id } = req.params;
      const { judul, isi, targetRole, isActive } = req.body;
      
      const pengumuman = await Pengumuman.findByPk(id);
      if (!pengumuman) {
        return res.status(404).json({ success: false, error: 'Pengumuman tidak ditemukan' });
      }

      const updateData = {
        judul: judul || pengumuman.judul,
        isi: isi || pengumuman.isi,
        targetRole: targetRole || pengumuman.targetRole,
        isActive: isActive !== undefined ? isActive : pengumuman.isActive
      };

      // Update file jika ada file baru
      if (req.file) {
        updateData.file = `uploads/${req.file.filename}`;
      }

      await pengumuman.update(updateData);

      res.json({ success: true, data: pengumuman });
    } catch (error) {
      console.error('Error updating pengumuman:', error);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });
};

// Delete pengumuman
const deletePengumuman = async (req, res) => {
  try {
    const { id } = req.params;
    
    const pengumuman = await Pengumuman.findByPk(id);
    if (!pengumuman) {
      return res.status(404).json({ success: false, error: 'Pengumuman tidak ditemukan' });
    }

    await pengumuman.destroy();
    res.json({ success: true, message: 'Pengumuman berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting pengumuman:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

// Toggle status aktif/nonaktif
const togglePengumumanStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const pengumuman = await Pengumuman.findByPk(id);
    if (!pengumuman) {
      return res.status(404).json({ success: false, error: 'Pengumuman tidak ditemukan' });
    }

    await pengumuman.update({ isActive: !pengumuman.isActive });
    
    res.json({ 
      success: true, 
      data: pengumuman,
      message: `Pengumuman berhasil ${pengumuman.isActive ? 'diaktifkan' : 'dinonaktifkan'}`
    });
  } catch (error) {
    console.error('Error toggling pengumuman status:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

module.exports = {
  getAllPengumuman,
  getPengumumanByRole,
  createPengumuman,
  updatePengumuman,
  deletePengumuman,
  togglePengumumanStatus
}; 