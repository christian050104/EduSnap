const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
 category: {
    type: DataTypes.ENUM('tugas', 'kuis', 'uts', 'uas'),
    allowNull: false,
    defaultValue: 'tugas',
  },
  type: {
    type: DataTypes.ENUM('pilihan_ganda', 'uraian'),
    allowNull: false,
    defaultValue: 'uraian',
  },
  guru: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  kelasId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  fileAttachment: {
  type: DataTypes.STRING,
  allowNull: true,
  comment: 'File lampiran tugas (misal PDF soal)',
},
  mapel: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'assignments',
  timestamps: true,
});

module.exports = Assignment;
