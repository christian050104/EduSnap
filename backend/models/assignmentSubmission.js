const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const AssignmentSubmission = sequelize.define('AssignmentSubmission', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  assignmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  siswaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  submittedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  score: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('belum_dinilai', 'dinilai'),
    defaultValue: 'belum_dinilai',
  },
  gradedAt: { type: DataTypes.DATE, allowNull: true },
fileAnswer: {
  type: DataTypes.STRING,
  allowNull: true,
  comment: 'File jawaban siswa (misal PDF atau gambar)',
},
 // 🟢 Tambahkan kolom ini untuk feedback khusus file upload
  feedback_file: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Feedback untuk file jawaban jika tugas berupa upload file',
  },
}, {
  tableName: 'assignment_submissions',
  timestamps: true,
});

module.exports = AssignmentSubmission;
