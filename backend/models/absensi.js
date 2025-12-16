// backend/models/absensi.js
const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Absensi = sequelize.define('Absensi', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  siswaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'siswa',
      key: 'id'
    },
    comment: 'Foreign key ke tabel siswa'
  },
  kelasId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'kelas',
      key: 'id'
    },
    comment: 'Foreign key ke tabel kelas'
  },
  mapelId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'mapel',
      key: 'id'
    },
    comment: 'Foreign key ke tabel mapel (opsional)'
  },
  jadwalId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'jadwal',
      key: 'id'
    },
    comment: 'Foreign key ke tabel jadwal (opsional)'
  },
  tanggal: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Tanggal absensi (YYYY-MM-DD)'
  },
  hari: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: 'Hari absensi (Senin, Selasa, dst)'
  },
  jam: {
  type: DataTypes.STRING(30),
  allowNull: false,
  comment: 'Jam absensi (format: HH:MM:SS - HH:MM:SS)'
},

  status: {
    type: DataTypes.ENUM('hadir', 'tidak_hadir', 'izin', 'sakit', 'terlambat'),
    defaultValue: 'tidak_hadir',
    allowNull: false,
    comment: 'Status kehadiran siswa'
  },
  faceDescriptor: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    comment: 'Face descriptor yang terdeteksi saat absensi (untuk matching dengan AI)'
  },
  confidence: {
    type: DataTypes.FLOAT,
    allowNull: true,
    comment: 'Confidence score dari AI matching (0-1)'
  },
  faceMatch: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Apakah wajah cocok dengan face descriptor siswa'
  },
  detectedFaceImage: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    comment: 'Base64 image dari wajah yang terdeteksi (opsional)'
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    },
    comment: 'ID guru/admin yang melakukan absensi'
  }
}, {
  tableName: 'absensi',
  timestamps: true,
  indexes: [
    {
      fields: ['siswaId']
    },
    {
      fields: ['kelasId']
    },
    {
      fields: ['tanggal']
    },
    {
      fields: ['tanggal', 'kelasId']
    },
    {
      fields: ['tanggal', 'siswaId']
    }
  ]
});

module.exports = Absensi;

