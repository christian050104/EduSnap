const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Kelas = sequelize.define('Kelas', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nama: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  tahun_ajaran: {
    type: DataTypes.STRING,
    allowNull: false
  },
  wali_kelas: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'kelas',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Kelas; 