// backend/models/mapelSiswa.js
const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const MapelSiswa = sequelize.define('MapelSiswa', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  mapelId: { type: DataTypes.INTEGER, allowNull: false },
  siswaId: { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'mapel_siswa',
  timestamps: true,
});

module.exports = MapelSiswa; 