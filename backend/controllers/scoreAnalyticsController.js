// backend/controllers/scoreAnalyticsController.js
const {
  Assignment,
  AssignmentSubmission,
  AssignmentQuestion,
  AssignmentAnswer,
  Siswa,
  Kelas,
} = require('../models');
const { Op, fn, col, literal } = require('sequelize');

// ===============================
// 📊 1. Rekap nilai per course (untuk guru)
// ===============================
exports.getAssignmentScores = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment)
      return res.status(404).json({ success: false, message: 'Course tidak ditemukan' });

    const submissions = await AssignmentSubmission.findAll({
      where: { assignmentId },
      include: [
        {
          model: Siswa,
          as: 'siswa',
          attributes: ['id', 'nisn'],
        },
      ],
      attributes: ['id', 'siswaId', 'score', 'status', 'percentage', 'gradedAt', 'submittedAt'],
      order: [['score', 'DESC']],
    });

    const averageScore = submissions.length
      ? submissions.reduce((acc, s) => acc + (s.score || 0), 0) / submissions.length
      : 0;

    res.json({
      success: true,
      data: {
        assignment,
        averageScore: parseFloat(averageScore.toFixed(2)),
        totalSubmissions: submissions.length,
        submissions,
      },
    });
  } catch (error) {
    console.error('❌ getAssignmentScores error:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil rekap nilai course' });
  }
};

// ===============================
// 🎓 2. Rekap nilai seluruh course dalam 1 kelas (untuk guru)
// ===============================
exports.getClassScores = async (req, res) => {
  try {
    const { kelasId } = req.params;

    const kelas = await Kelas.findByPk(kelasId);
    if (!kelas) return res.status(404).json({ success: false, message: 'Kelas tidak ditemukan' });

    // Ambil semua course di kelas itu
    const assignments = await Assignment.findAll({
      where: { kelasId },
      include: [
        {
          model: AssignmentSubmission,
          as: 'submissions',
          include: [{ model: Siswa, as: 'siswa' }],
        },
      ],
    });

    const rekap = assignments.map((a) => ({
      id: a.id,
      title: a.title,
      type: a.type,
      averageScore:
        a.submissions.length > 0
          ? parseFloat(
              (
                a.submissions.reduce((sum, s) => sum + (s.score || 0), 0) /
                a.submissions.length
              ).toFixed(2)
            )
          : 0,
      totalSubmissions: a.submissions.length,
    }));

    res.json({
      success: true,
      data: {
        kelas: kelas.nama,
        assignments: rekap,
      },
    });
  } catch (error) {
    console.error('❌ getClassScores error:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil rekap nilai kelas' });
  }
};

// ===============================
// 🧍‍♂️ 3. Rekap nilai siswa (untuk siswa sendiri)
// ===============================
exports.getStudentScores = async (req, res) => {
  try {
    const { siswaId } = req.params;

    const submissions = await AssignmentSubmission.findAll({
      where: { siswaId },
      include: [
        {
          model: Assignment,
          as: 'assignment',
          attributes: ['title', 'type', 'mapel'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const average = submissions.length
      ? submissions.reduce((a, s) => a + (s.score || 0), 0) / submissions.length
      : 0;

    const breakdown = submissions.map((s) => ({
      assignmentId: s.assignment.id,
      title: s.assignment.title,
      mapel: s.assignment.mapel,
      type: s.assignment.type,
      score: s.score || 0,
      status: s.status,
    }));

    res.json({
      success: true,
      data: {
        averageScore: parseFloat(average.toFixed(2)),
        totalAssignments: submissions.length,
        breakdown,
      },
    });
  } catch (error) {
    console.error('❌ getStudentScores error:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil nilai siswa' });
  }
};

// ===============================
// 📈 4. Statistik performa siswa (grafik trend nilai)
// ===============================
exports.getStudentPerformanceTrend = async (req, res) => {
  try {
    const { siswaId } = req.params;

    const submissions = await AssignmentSubmission.findAll({
      where: { siswaId },
      include: [{ model: Assignment, as: 'assignment', attributes: ['title', 'createdAt'] }],
      order: [['createdAt', 'ASC']],
    });

    const trend = submissions.map((s) => ({
      label: s.assignment.title,
      score: s.score || 0,
      date: s.assignment.createdAt,
    }));

    res.json({ success: true, data: trend });
  } catch (error) {
    console.error('❌ getStudentPerformanceTrend error:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil trend performa siswa' });
  }
};
// ===============================
// 🧮 5. Rata-rata nilai per kategori (tugas/kuis/uts/uas)
// ===============================
exports.getAverageScoresByCategory = async (req, res) => {
  try {
    const { kelasId } = req.params;

    // Ambil semua submission yang punya assignment terkait kelas itu
    const results = await AssignmentSubmission.findAll({
      include: [
        {
          model: Assignment,
          as: 'assignment',
          attributes: ['id', 'category', 'kelasId'],
          where: { kelasId },
        },
      ],
      attributes: [
        [fn('AVG', col('score')), 'averageScore'],
        [col('assignment.category'), 'category'],
      ],
      group: ['assignment.category'],
      raw: true,
    });

    // Ubah jadi format yang enak dibaca frontend
    const formatted = results.map((r) => ({
      category: r.category,
      averageScore: parseFloat(r.averageScore || 0).toFixed(2),
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('❌ getAverageScoresByCategory error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil rata-rata nilai per kategori',
    });
  }
};
// ===============================
// 🧍‍♂️ 6. Perbandingan performa siswa antar kategori
// ===============================
exports.getStudentCategoryComparison = async (req, res) => {
  try {
    const { siswaId } = req.params;

    const results = await AssignmentSubmission.findAll({
      where: { siswaId },
      include: [
        {
          model: Assignment,
          as: 'assignment',
          attributes: ['category'],
        },
      ],
      attributes: [
        [fn('AVG', col('score')), 'averageScore'],
        [col('assignment.category'), 'category'],
      ],
      group: ['assignment.category'],
      raw: true,
    });

    const formatted = results.map((r) => ({
      category: r.category,
      averageScore: parseFloat(r.averageScore || 0).toFixed(2),
    }));

    res.json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error('❌ getStudentCategoryComparison error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil perbandingan performa siswa antar kategori',
    });
  }
};
