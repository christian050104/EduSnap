const express = require('express');
const router = express.Router();
const kelasController = require('../controllers/kelasController');

// GET semua kelas
router.get('/', kelasController.getAllKelas);
// GET kelas berdasarkan wali_kelas (nama guru)
router.get('/wali/:guruName', kelasController.getKelasByGuru);
// GET kelas berdasarkan ID
router.get('/:id', kelasController.getKelasById);
// POST tambah kelas
router.post('/', kelasController.createKelas);
// PUT update kelas
router.put('/:id', kelasController.updateKelas);
// DELETE hapus kelas
router.delete('/:id', kelasController.deleteKelas);

module.exports = router; 