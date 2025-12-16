const User = require('../../models/user');
const { logActivity } = require('../activityLogController');
const jwt = require('jsonwebtoken');

const loginGuru = async (req, res) => {
  const { email, password } = req.body;
  try {
    // Cari user dengan role guru atau admin berdasarkan email
    const user = await User.findOne({ where: { email, role: ['guru', 'admin'] } });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Akun tidak ditemukan' });
    }
    // Cek password (plain, untuk demo. Produksi: hash!)
    if (user.password !== password) {
      return res.status(401).json({ success: false, error: 'Password salah' });
    }
    
    // Set session untuk backward compatibility
    req.session.userId = user.id;
    console.log('Session set for user:', user.id);
    console.log('Session object:', req.session);
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        name: user.name
      },
      process.env.JWT_SECRET || 'your-secret-key-here',
      { expiresIn: '24h' }
    );
    
    // Log activity
    await logActivity(
      user.id,
      user.role,
      user.name,
      'login',
      `${user.name} logged in to the system`,
      { ip: req.ip, userAgent: req.get('User-Agent') }
    );
    
    // Sukses login dengan JWT token
    return res.json({ 
      success: true, 
      message: 'Login berhasil', 
      token: token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role } 
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

module.exports = { loginGuru }; 