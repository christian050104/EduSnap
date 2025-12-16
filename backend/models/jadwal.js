const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Jadwal = sequelize.define('Jadwal', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  kelasId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'kelas',
      key: 'id'
    }
  },
  hari: {
    type: DataTypes.ENUM('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'),
    allowNull: false,
  },
  jam_mulai: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  jam_selesai: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  mapel: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  guru: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'jadwal',
  timestamps: true,
});

module.exports = Jadwal; 