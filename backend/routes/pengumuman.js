const express = require('express');
const router = express.Router();
const {
  getAllPengumuman,
  getPengumumanByRole,
  createPengumuman,
  updatePengumuman,
  deletePengumuman,
  togglePengumumanStatus
} = require('../controllers/pengumumanController');

// Get semua pengumuman (untuk admin)
router.get('/all', getAllPengumuman);

// Get pengumuman berdasarkan role (untuk user)
router.get('/role/:role', getPengumumanByRole);

// Create pengumuman baru (untuk admin)
router.post('/create', createPengumuman);

// Update pengumuman (untuk admin)
router.put('/update/:id', updatePengumuman);

// Delete pengumuman (untuk admin)
router.delete('/delete/:id', deletePengumuman);

// Toggle status pengumuman (untuk admin)
router.patch('/toggle/:id', togglePengumumanStatus);

module.exports = router; 