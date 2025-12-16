const express = require('express');
const router = express.Router();
const jadwalController = require('../controllers/jadwalController');

// GET semua jadwal
router.get('/', jadwalController.getAllJadwal);
// GET jadwal hari ini berdasarkan kelas (query param)
router.get('/today', jadwalController.getTodayJadwal);
// GET jadwal berdasarkan ID
router.get('/id/:id', jadwalController.getJadwalById);
// GET semua jadwal berdasarkan kelas
router.get('/kelas/:kelas', jadwalController.getJadwalByKelas);
// POST tambah jadwal
router.post('/', jadwalController.createJadwal);
// PUT update jadwal
router.put('/:id', jadwalController.updateJadwal);
// DELETE hapus jadwal
router.delete('/:id', jadwalController.deleteJadwal);

module.exports = router; 