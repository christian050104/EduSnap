// backend/routes/absensi.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/absensiController');

// Get siswa dengan face descriptor untuk kelas tertentu
router.get('/siswa/:kelasId', ctrl.getSiswaByKelas);

// Create absensi
router.post('/', ctrl.createAbsensi);

// Get absensi by kelas
router.get('/kelas/:kelasId', ctrl.getAbsensiByKelas);

module.exports = router;

