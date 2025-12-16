const { MasterData } = require('../models');
const { Op } = require('sequelize');

// Helper function to ensure table exists
const ensureTableExists = async () => {
  try {
    // Try to sync the table (will create if doesn't exist)
    await MasterData.sync({ alter: false });
    console.log('✅ master_data table is ready');
  } catch (error) {
    console.error('❌ Error syncing master_data table:', error);
    throw error;
  }
};

// Get all master data
const getAllMasterData = async (req, res) => {
  try {
    console.log('📊 Fetching all data from table: master_data');
    
    // Ensure table exists first
    await ensureTableExists();
    
    // Query all data
    const masterData = await MasterData.findAll({ 
      order: [['id', 'DESC']] 
    });
    
    console.log(`✅ Found ${masterData.length} records from master_data table`);
    res.json(masterData);
  } catch (error) {
    console.error('❌ Error fetching master data from master_data table:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
    
    res.status(500).json({ 
      error: error.message || 'Internal server error',
      details: 'Pastikan tabel master_data sudah dibuat atau jalankan migration: npm run migrate:create-master-data'
    });
  }
};

// Get master data by id
const getMasterDataById = async (req, res) => {
  try {
    const masterData = await MasterData.findByPk(req.params.id);
    if (!masterData) {
      return res.status(404).json({ error: 'Master data not found' });
    }
    res.json(masterData);
  } catch (error) {
    console.error('Error fetching master data by id:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create master data
const createMasterData = async (req, res) => {
  try {
    const { nama } = req.body;
    
    if (!nama || nama.trim() === '') {
      return res.status(400).json({ error: 'Nama is required' });
    }

    // Ensure table exists first
    await ensureTableExists();

    console.log(`➕ Creating new record in master_data table: ${nama.trim()}`);
    
    // Check if nama already exists in master_data table
    const existing = await MasterData.findOne({ where: { nama: nama.trim() } });
    if (existing) {
      return res.status(400).json({ error: 'Mata pelajaran dengan nama ini sudah ada' });
    }

    const masterData = await MasterData.create({
      nama: nama.trim()
    });

    console.log(`✅ Successfully created record in master_data table with ID: ${masterData.id}`);
    res.status(201).json(masterData);
  } catch (error) {
    console.error('❌ Error creating master data in master_data table:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

// Update master data
const updateMasterData = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama } = req.body;

    if (!nama || nama.trim() === '') {
      return res.status(400).json({ error: 'Nama is required' });
    }

    console.log(`✏️ Updating record ID ${id} in master_data table`);
    
    const masterData = await MasterData.findByPk(id);
    if (!masterData) {
      return res.status(404).json({ error: 'Master data not found' });
    }

    // Check if nama already exists in master_data table (excluding current record)
    const existing = await MasterData.findOne({ 
      where: { 
        nama: nama.trim(),
        id: { [Op.ne]: id }
      } 
    });
    if (existing) {
      return res.status(400).json({ error: 'Mata pelajaran dengan nama ini sudah ada' });
    }

    await masterData.update({
      nama: nama.trim()
    });

    console.log(`✅ Successfully updated record ID ${id} in master_data table`);
    res.json(masterData);
  } catch (error) {
    console.error('❌ Error updating master data in master_data table:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete master data
const deleteMasterData = async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`🗑️ Deleting record ID ${id} from master_data table`);
    
    const masterData = await MasterData.findByPk(id);
    if (!masterData) {
      return res.status(404).json({ error: 'Master data not found' });
    }

    await masterData.destroy();
    console.log(`✅ Successfully deleted record ID ${id} from master_data table`);
    res.json({ message: 'Master data deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting master data from master_data table:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllMasterData,
  getMasterDataById,
  createMasterData,
  updateMasterData,
  deleteMasterData
};

