
const { User, Siswa, Mapel, MapelSiswa } = require('../models');
const { logActivity } = require('./activityLogController');
const jwt = require('jsonwebtoken');

// Get all users with 'siswa' role and their siswa data
const getSiswaUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      where: { role: 'siswa' },
      include: [{
        model: Siswa,
        as: 'siswa',
        attributes: ['id', 'nisn', 'kelasId']
      }],
      attributes: ['id', 'name', 'email', 'password', 'role', 'createdAt', 'updatedAt']
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching siswa users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      include: [{
        model: Siswa,
        as: 'siswa',
        attributes: ['id', 'nisn', 'kelasId']
      }],
      attributes: ['id', 'name', 'email', 'password', 'role', 'createdAt', 'updatedAt']
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id, {
      include: [{
        model: Siswa,
        as: 'siswa',
        attributes: ['id', 'nisn', 'kelasId']
      }]
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new user with siswa data
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, nisn, kelasId } = req.body;
    
    // Check if user with same email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // If creating a siswa, check if NISN already exists
    if (role === 'siswa' && nisn) {
      const existingSiswa = await Siswa.findOne({ where: { nisn } });
      if (existingSiswa) {
        return res.status(400).json({ error: 'NISN already exists' });
      }
    }
    
    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'siswa'
    });

    // If creating a siswa, create siswa record
    if (role === 'siswa' && nisn && kelasId) {
      await Siswa.create({
        userId: user.id,
        nisn,
        kelasId
      });
    }

    // Fetch the complete user data with siswa info
    const completeUser = await User.findByPk(user.id, {
      include: [{
        model: Siswa,
        as: 'siswa',
        attributes: ['id', 'nisn', 'kelasId']
      }],
      attributes: ['id', 'name', 'email', 'password', 'role', 'createdAt', 'updatedAt']
    });
    
    res.status(201).json(completeUser);
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update user with siswa data
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role, nisn, kelasId } = req.body;
    
    const user = await User.findByPk(id, {
      include: [{
        model: Siswa,
        as: 'siswa'
      }]
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if email is being changed and if it already exists
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
      }
    }

    // If updating a siswa, check if NISN already exists (if changing)
    if (role === 'siswa' && nisn && user.siswa && nisn !== user.siswa.nisn) {
      const existingSiswa = await Siswa.findOne({ where: { nisn } });
      if (existingSiswa) {
        return res.status(400).json({ error: 'NISN already exists' });
      }
    }
    
    // Update user
    await user.update({
      name: name || user.name,
      email: email || user.email,
      password: password || user.password,
      role: role || user.role
    });

    // Update or create siswa record
    if (role === 'siswa' && nisn && kelasId) {
      if (user.siswa) {
        // Update existing siswa record
        await user.siswa.update({
          nisn,
          kelasId
        });
      } else {
        // Create new siswa record
        await Siswa.create({
          userId: user.id,
          nisn,
          kelasId
        });
      }
    }
    
    // Fetch updated user with siswa info
    const updatedUser = await User.findByPk(id, {
      include: [{
        model: Siswa,
        as: 'siswa',
        attributes: ['id', 'nisn', 'kelasId']
      }],
      attributes: ['id', 'name', 'email', 'password', 'role', 'createdAt', 'updatedAt']
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete user (will also delete related siswa record due to cascade)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id, {
      include: [{
        model: Siswa,
        as: 'siswa',
        include: [{
          model: Mapel,
          as: 'mapelList',
          through: { attributes: [] } // Don't include junction table attributes
        }]
      }]
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // If user has siswa data, handle all related data
    if (user.siswa) {
      // Remove all mapel associations first
      if (user.siswa.mapelList && user.siswa.mapelList.length > 0) {
        await user.siswa.setMapelList([]);
      }
      
      // Then delete the siswa record
      await user.siswa.destroy();
    }
    
    // Then delete the user
    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getProfile = async (req, res) => {
  let userId = null;

  // Cek session
  if (req.session && req.session.userId) {
    userId = req.session.userId;
    console.log('Profile access via session, userId:', userId);
  }

  // Cek JWT di header Authorization: Bearer <token>
  if (!userId && req.headers.authorization) {
    const token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-here');
      userId = decoded.id;
      console.log('Profile access via JWT, userId:', userId);
    } catch (err) {
      console.log('JWT verification failed:', err.message);
      return res.status(401).json({ error: 'Token tidak valid' });
    }
  }

  // Cek cookie untuk session yang mungkin tersimpan
  if (!userId && req.cookies && req.cookies['connect.sid']) {
    console.log('Session cookie found but no userId in session');
  }

  if (!userId) {
    console.log('No authentication found. Session:', req.session);
    console.log('Headers:', req.headers);
    return res.status(401).json({ error: 'Tidak ada sesi login atau token valid' });
  }

  const user = await User.findByPk(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  res.json({ name: user.name, email: user.email });
};

const updateProfile = async (req, res) => {
  try {
    let userId = null;

    // Cek session
    if (req.session && req.session.userId) {
      userId = req.session.userId;
      console.log('Profile update via session, userId:', userId);
    }

    // Cek JWT di header Authorization: Bearer <token>
    if (!userId && req.headers.authorization) {
      const token = req.headers.authorization.split(' ')[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-here');
        userId = decoded.id;
        console.log('Profile update via JWT, userId:', userId);
      } catch (err) {
        console.log('JWT verification failed:', err.message);
        return res.status(401).json({ error: 'Token tidak valid' });
      }
    }

    if (!userId) {
      console.log('No authentication found for profile update. Session:', req.session);
      return res.status(401).json({ error: 'Tidak ada sesi login atau token valid' });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { name, email, password } = req.body;
    const oldName = user.name;
    const oldEmail = user.email;
    
    // Check if email is being changed and if it already exists
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email sudah terdaftar.' });
      }
    }
    
    user.name = name || user.name;
    user.email = email || user.email;
    if (password) user.password = password; // (hash di produksi)
    
    try {
      await user.save();
    } catch (error) {
      console.error('Error updating profile:', error);
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ error: 'Email sudah terdaftar.' });
      }
      return res.status(500).json({ error: 'Gagal update profil.' });
    }

    // Log activity
    try {
      await logActivity(
        userId,
        user.role,
        user.name,
        'edit_profile',
        `${user.name} updated their profile information`,
        { 
          nameChanged: name !== oldName,
          emailChanged: email !== oldEmail,
          passwordChanged: !!password
        }
      );
    } catch (logError) {
      console.error('Error logging activity:', logError);
      // Don't fail the request if logging fails
    }

    res.json({ success: true, name: user.name, email: user.email });
  } catch (error) {
    console.error('Unexpected error in updateProfile:', error);
    res.status(500).json({ error: 'Gagal update profil.' });
  }
};

// Update password for specific user
const updatePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Verify current password
    if (user.password !== currentPassword) {
      return res.status(400).json({ error: 'Password saat ini tidak benar' });
    }
    
    // Update password
    await user.update({ password: newPassword });
    
    res.json({ message: 'Password berhasil diperbarui' });
  } catch (error) {
    console.error('Error updating password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getSiswaUsers,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getProfile,
  updateProfile,
  updatePassword
}; 