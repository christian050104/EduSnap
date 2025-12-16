// backend/models/assignmentQuestion.js
const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const AssignmentQuestion = sequelize.define('AssignmentQuestion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  assignmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'assignments', // pastikan nama tabel Assignment
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  questionText: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  options: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Pilihan jawaban jika tipe = pilihan_ganda. Contoh: {A:"Paris",B:"London",C:"Tokyo"}',
  },
  correctAnswer: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Kunci jawaban benar (A/B/C/D) hanya untuk tipe pilihan_ganda',
  },
  score: {
    type: DataTypes.FLOAT,
    allowNull: true,
    defaultValue: 1.0,
    comment: 'Nilai per soal',
  },
  image: {
        type: DataTypes.STRING(255),
        allowNull: true,
        comment: "Path file gambar soal, jika ada",
      },
}, {
  tableName: 'assignment_questions',
  timestamps: true,
});

module.exports = AssignmentQuestion;
