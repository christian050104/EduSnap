// backend/models/siswa.js
const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Siswa = sequelize.define('Siswa', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  nisn: { type: DataTypes.STRING(20), allowNull: false, unique: true }, // bebas, hanya unique dan required
  kelasId: { type: DataTypes.INTEGER, allowNull: true }, // foreign key ke tabel Kelas
  faceDescriptor: { 
    type: DataTypes.TEXT('long'), 
    allowNull: true,
    comment: "Face recognition descriptor data (JSON array of face features)"
  },
}, {
  tableName: 'siswa',
  timestamps: true,
});

module.exports = Siswa; 