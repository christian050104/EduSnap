// backend/models/mapel.js
const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Mapel = sequelize.define('Mapel', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nama: { type: DataTypes.STRING(100), allowNull: false },
  kelasId: { type: DataTypes.INTEGER, allowNull: false }, // foreign key ke tabel Kelas
}, {
  tableName: 'mapel',
  timestamps: true,
});

module.exports = Mapel; 