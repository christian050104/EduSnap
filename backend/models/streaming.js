// models/Streaming.js
const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Streaming = sequelize.define('Streaming', {
  streamKey: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  id: {
    type: DataTypes.STRING, // roomId seperti "xxviii_Probstat"
    allowNull: false,
  },
  guru: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  mapel: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  kelas: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('aktif', 'non_aktif'),
    defaultValue: 'aktif',
  },
  videoPath: {
  type: DataTypes.STRING,
  allowNull: true,
  comment: "Path video hasil live stream di uploads/stream/",
},

  startTime: DataTypes.DATE,
  endTime: DataTypes.DATE,
  viewers: { type: DataTypes.INTEGER, defaultValue: 0 },
  duration: DataTypes.FLOAT,
}, {
  tableName: 'streamings',
  timestamps: true,
});

module.exports = Streaming;
