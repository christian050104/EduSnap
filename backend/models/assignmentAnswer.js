const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const AssignmentAnswer = sequelize.define('AssignmentAnswer', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  submissionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  questionId: {
    type: DataTypes.INTEGER,
      allowNull: true, // ✅ fix: biar bisa null untuk uraian / file
  },
  answerText: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  isCorrect: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
  },
  manualScore: { type: DataTypes.FLOAT, allowNull: true },
feedback: { type: DataTypes.TEXT, allowNull: true },

}, {
  tableName: 'assignment_answers',
  timestamps: true,
});

module.exports = AssignmentAnswer;
