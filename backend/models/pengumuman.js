const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Pengumuman = sequelize.define('Pengumuman', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  judul: {
    type: DataTypes.STRING,
    allowNull: false
  },
  isi: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  file: {
    type: DataTypes.STRING,
    allowNull: true
  },
  targetRole: {
    type: DataTypes.ENUM('guru', 'orangtua', 'siswa', 'semua'),
    allowNull: false,
    defaultValue: 'semua'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'pengumuman',
  timestamps: true
});

module.exports = Pengumuman; 