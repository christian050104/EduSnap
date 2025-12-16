const express = require('express');
const router = express.Router();
const {
  getSiswaByMapel,
  addSiswaToMapel,
  removeSiswaFromMapel
} = require('../controllers/mapelSiswaController');

router.get('/:id/siswa', getSiswaByMapel);
router.post('/:id/siswa', addSiswaToMapel);
router.delete('/:id/siswa/:siswaId', removeSiswaFromMapel);

module.exports = router; 