const express = require('express');
const router = express.Router();
const {
  getAllMasterData,
  getMasterDataById,
  createMasterData,
  updateMasterData,
  deleteMasterData
} = require('../controllers/masterDataController');

// Get all master data
router.get('/', getAllMasterData);

// Get master data by id
router.get('/:id', getMasterDataById);

// Create master data
router.post('/', createMasterData);

// Update master data
router.put('/:id', updateMasterData);

// Delete master data
router.delete('/:id', deleteMasterData);

module.exports = router;

