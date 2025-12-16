const express = require('express');
const router = express.Router();
const {
  getAllMapel,
  getMapelById,
  createMapel,
  updateMapel,
  deleteMapel,
  getKelasList,
  getUniqueMapelList
} = require('../controllers/mapelController');

router.get('/', getAllMapel);
router.get('/kelas', getKelasList);
router.get('/unique', getUniqueMapelList);
router.get('/:id', getMapelById);
router.post('/', createMapel);
router.put('/:id', updateMapel);
router.delete('/:id', deleteMapel);

module.exports = router; 