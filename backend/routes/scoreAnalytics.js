const express = require('express');
const router = express.Router();
const scoreAnalyticsController = require('../controllers/scoreAnalyticsController');

// 📊 Rekap nilai per tugas (guru)
router.get('/assignment/:assignmentId', scoreAnalyticsController.getAssignmentScores);

// 🎓 Rekap nilai seluruh tugas per kelas
router.get('/kelas/:kelasId', scoreAnalyticsController.getClassScores);

// 🧍‍♂️ Rekap nilai siswa
router.get('/siswa/:siswaId', scoreAnalyticsController.getStudentScores);

// 📈 Grafik performa siswa
router.get('/siswa/:siswaId/trend', scoreAnalyticsController.getStudentPerformanceTrend);

module.exports = router;
