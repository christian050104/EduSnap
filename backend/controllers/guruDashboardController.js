const { Op } = require("sequelize");
const {
  Assignment,
  AssignmentSubmission,
  Siswa,
  User,
  Kelas,
} = require("../models");

// ================================
// 📊 DASHBOARD GURU (Multi-Kelas, Per-Mapel, Per-Type)
// ================================
exports.getGuruDashboard = async (req, res) => {
  try {
    const { guru } = req.params;

    console.log(`🧭 Memuat Dashboard Guru untuk guruId=${guru}`);

    const types = ["tugas", "kuis", "uts", "uas"];
    const summary = {};
    const chartData = [];

    // =============================
    // 1️⃣ Summary per kategori (group by mapel & kelas)
    // =============================
    for (const type of types) {
      const assignments = await Assignment.findAll({
        where: { guru, category: type },
        attributes: ["id", "mapel", "kelasId"],
        include: [{ model: Kelas, as: "kelas", attributes: ["id", "nama"] }],
      });

      if (assignments.length === 0) continue;

      const grouped = {};
      for (const a of assignments) {
        const key = `${a.mapel} - ${a.kelas?.nama || "Tanpa Kelas"}`;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(a.id);
      }

      summary[type] = {};

      for (const [key, ids] of Object.entries(grouped)) {
        const [mapel, kelasNama] = key.split(" - ");
        const submissions = await AssignmentSubmission.findAll({
          include: [
            {
              model: Assignment,
              as: "assignment",
              where: { id: ids },
              attributes: [],
            },
          ],
          raw: true,
        });

        const total = ids.length;
        const dinilaiList = submissions.filter(
          (s) => s.status?.toLowerCase() === "dinilai" && s.score !== null
        );
        const dinilai = dinilaiList.length;
        const belum = submissions.filter(
          (s) => s.status?.toLowerCase() === "belum_dinilai"
        ).length;

        const avg =
          dinilai > 0
            ? (
                dinilaiList.reduce((sum, s) => sum + (s.score || 0), 0) /
                dinilai
              ).toFixed(2)
            : 0;

        summary[type][key] = {
          total,
          dinilai,
          belum,
          avg,
          mapel,
          kelas: kelasNama,
        };

        chartData.push({
          type,
          mapel,
          kelas: kelasNama,
          label: `${mapel} (${kelasNama})`,
          rataRata: parseFloat(avg),
        });
      }
    }

    // =============================
    // 2️⃣ Nilai rata-rata global
    // =============================
    const allScored = await AssignmentSubmission.findAll({
      include: [{ model: Assignment, as: "assignment", where: { guru } }],
      where: { status: "dinilai" },
      raw: true,
    });

    const globalAvg =
      allScored.length > 0
        ? (
            allScored.reduce((sum, a) => sum + (a.score || 0), 0) /
            allScored.length
          ).toFixed(2)
        : 0;

    // =============================
    // 3️⃣ Total belum dinilai
    // =============================
    const totalBelumDinilai = await AssignmentSubmission.count({
      include: [{ model: Assignment, as: "assignment", where: { guru } }],
      where: { status: "belum_dinilai" },
    });

    // =============================
    // 4️⃣ Deadline terdekat (dari semua kelas)
    // =============================
    const upcomingAssignments = await Assignment.findAll({
      where: {
        guru,
        dueDate: { [Op.gt]: new Date() },
      },
      include: [{ model: Kelas, as: "kelas", attributes: ["nama"] }],
      order: [["dueDate", "ASC"]],
      limit: 3,
      attributes: ["id", "title", "mapel", "dueDate"],
    });

    const upcoming = upcomingAssignments.map((a) => ({
      id: a.id,
      title: a.title,
      mapel: a.mapel,
      kelas: a.kelas?.nama || "-",
      dueDate: a.dueDate,
    }));

    // =============================
    // 5️⃣ Aktivitas terbaru siswa (dari semua kelas)
    // =============================
    const recentActivity = await AssignmentSubmission.findAll({
      include: [
        {
          model: Assignment,
          as: "assignment",
          where: { guru },
          attributes: ["title", "mapel", "kelasId"],
          include: [{ model: Kelas, as: "kelas", attributes: ["nama"] }],
        },
        {
          model: Siswa,
          as: "siswa",
          attributes: ["id"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["name"], // ambil nama dari tabel user
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: 5,
    });

    const activityFeed = recentActivity.map((item) => ({
      siswa: item.siswa?.user?.name || "Siswa",
      mapel: item.assignment?.mapel,
      kelas: item.assignment?.kelas?.nama || "-",
      title: item.assignment?.title,
      status: item.status,
      waktu: item.createdAt,
      score: item.score,
    }));

    // =============================
    // ✅ Kirim Response
    // =============================
    res.json({
      success: true,
      data: {
        summary,
        chartData,
        globalAvg,
        totalBelumDinilai,
        upcomingAssignments: upcoming,
        activityFeed,
      },
    });
  } catch (error) {
    console.error("❌ getGuruDashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat data dashboard guru",
      error: error.message,
    });
  }
};
