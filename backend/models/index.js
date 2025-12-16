const sequelize = require('./sequelize');
const User = require('./user');
const Siswa = require('./siswa');
const Mapel = require('./mapel');
const MapelSiswa = require('./mapelSiswa');
const Jadwal = require('./jadwal');
const Recording = require('./recording');
const Kelas = require('./kelas');
const Pengumuman = require('./pengumuman');
const ActivityLog = require('./activityLog');
const Streaming = require('./streaming');
const Assignment = require('./assignment');
const AssignmentQuestion = require('./assignmentQuestion');
const AssignmentSubmission = require('./assignmentSubmission');
const AssignmentAnswer = require('./assignmentAnswer');
const Notification = require('./notification');
const Absensi = require('./absensi');
const MasterData = require('./masterData');

// ===============================
// RELASI USER - SISWA
// ===============================
User.hasOne(Siswa, { foreignKey: 'userId', as: 'siswa' });
Siswa.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// ===============================
// RELASI SISWA - KELAS
// ===============================
Siswa.belongsTo(Kelas, {
  foreignKey: { name: 'kelasId', allowNull: true },
  as: 'kelas',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Kelas.hasMany(Siswa, {
  foreignKey: { name: 'kelasId', allowNull: true },
  as: 'siswaList',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

// ===============================
// RELASI MAPEL - KELAS
// ===============================
Mapel.belongsTo(Kelas, {
  foreignKey: { name: 'kelasId', allowNull: false },
  as: 'kelas',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Kelas.hasMany(Mapel, {
  foreignKey: { name: 'kelasId', allowNull: false },
  as: 'mapelList',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// ===============================
// RELASI JADWAL - KELAS
// ===============================
Jadwal.belongsTo(Kelas, {
  foreignKey: { name: 'kelasId', allowNull: false },
  as: 'kelas',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Kelas.hasMany(Jadwal, {
  foreignKey: { name: 'kelasId', allowNull: false },
  as: 'jadwalList',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// ===============================
// RELASI ASSIGNMENT & TURUNANNYA
// ===============================

// Assignment ↔ Question
Assignment.hasMany(AssignmentQuestion, { foreignKey: 'assignmentId', as: 'questions' });
AssignmentQuestion.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });

// Assignment ↔ Submission
Assignment.hasMany(AssignmentSubmission, { foreignKey: 'assignmentId', as: 'submissions' });
AssignmentSubmission.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });

// Submission ↔ Answer
AssignmentSubmission.hasMany(AssignmentAnswer, { foreignKey: 'submissionId', as: 'answers' });
AssignmentAnswer.belongsTo(AssignmentSubmission, { foreignKey: 'submissionId', as: 'submission' });

// Question ↔ Answer
AssignmentQuestion.hasMany(AssignmentAnswer, { foreignKey: 'questionId', as: 'answers' });
AssignmentAnswer.belongsTo(AssignmentQuestion, { foreignKey: 'questionId', as: 'question' });

// ===============================
// RELASI MAPEL - SISWA (Many-to-Many)
// ===============================
Mapel.belongsToMany(Siswa, {
  through: MapelSiswa,
  foreignKey: 'mapelId',
  otherKey: 'siswaId',
  as: 'siswaList',
});
Siswa.belongsToMany(Mapel, {
  through: MapelSiswa,
  foreignKey: 'siswaId',
  otherKey: 'mapelId',
  as: 'mapelList',
});
MapelSiswa.belongsTo(Mapel, { foreignKey: 'mapelId' });
MapelSiswa.belongsTo(Siswa, { foreignKey: 'siswaId' });

// Assignment ↔ Kelas
Assignment.belongsTo(Kelas, {
  foreignKey: { name: "kelasId", allowNull: false },
  as: "kelas",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
Kelas.hasMany(Assignment, {
  foreignKey: { name: "kelasId", allowNull: false },
  as: "assignments",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

// Assignment ↔ Mapel
Assignment.belongsTo(Mapel, {
  foreignKey: "mapel",
  targetKey: "nama",
  as: "mapelInfo",
  constraints: false,
});
Mapel.hasMany(Assignment, {
  foreignKey: "mapel",
  sourceKey: "nama",
  as: "assignments",
  constraints: false,
});
AssignmentSubmission.belongsTo(require("./siswa"), { foreignKey: "siswaId", as: "siswa" });

// ===============================
// RELASI ABSENSI
// ===============================
Absensi.belongsTo(Siswa, {
  foreignKey: { name: 'siswaId', allowNull: false },
  as: 'siswa',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Siswa.hasMany(Absensi, {
  foreignKey: { name: 'siswaId', allowNull: false },
  as: 'absensiList',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Absensi.belongsTo(Kelas, {
  foreignKey: { name: 'kelasId', allowNull: false },
  as: 'kelas',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Kelas.hasMany(Absensi, {
  foreignKey: { name: 'kelasId', allowNull: false },
  as: 'absensiList',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Absensi.belongsTo(Mapel, {
  foreignKey: { name: 'mapelId', allowNull: true },
  as: 'mapel',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Mapel.hasMany(Absensi, {
  foreignKey: { name: 'mapelId', allowNull: true },
  as: 'absensiList',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Absensi.belongsTo(Jadwal, {
  foreignKey: { name: 'jadwalId', allowNull: true },
  as: 'jadwal',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Jadwal.hasMany(Absensi, {
  foreignKey: { name: 'jadwalId', allowNull: true },
  as: 'absensiList',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Absensi.belongsTo(User, {
  foreignKey: { name: 'createdBy', allowNull: true },
  as: 'creator',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
User.hasMany(Absensi, {
  foreignKey: { name: 'createdBy', allowNull: true },
  as: 'absensiCreated',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

// ===============================
// EXPORT SEMUA MODEL
// ===============================
module.exports = {
  sequelize,
  User, 
  Siswa,
  Mapel,
  MapelSiswa,
  Jadwal,
  Recording,
  Kelas,
  Pengumuman,
  ActivityLog,
  Streaming,
  Assignment,
  AssignmentQuestion,
  AssignmentSubmission,
  AssignmentAnswer,
  Notification,
  Absensi,
  MasterData,
};
