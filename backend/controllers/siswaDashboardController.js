const { Op } = require("sequelize");
const { Siswa, Kelas, Assignment, AssignmentSubmission } = require("../models");

// ================================
// 📊 Dashboard Summary (Rangkuman nilai siswa)
// ================================
exports.getDashboardSummary = async (req, res) => {
  try {
    const { siswaId } = req.params;

    // Ambil siswa berdasarkan userId
    const siswa = await Siswa.findOne({ where: { userId: siswaId } });

    if (!siswa || !siswa.kelasId) {
      return res.status(404).json({
        success: false,
        message: "Siswa atau kelas tidak ditemukan",
      });
    }

    const types = ["tugas", "kuis", "uts", "uas"];
    const summary = {};
    const chartData = [];

    let totalTugas = 0;
    let totalDinilai = 0;
    let totalNilaiKeseluruhan = 0;
    let totalMapelCount = 0;

    // Tambahan variabel rata-rata per kategori
    const rataRataPerKategori = {
      tugas: 0,
      kuis: 0,
      uts: 0,
      uas: 0,
    };
    const countPerKategori = {
      tugas: 0,
      kuis: 0,
      uts: 0,
      uas: 0,
    };

    console.log(`🧭 Mulai Dashboard Summary untuk siswaId=${siswa.id}, userId=${siswa.userId}, kelasId=${siswa.kelasId}`);

    for (const type of types) {
      const assignments = await Assignment.findAll({
        where: { kelasId: siswa.kelasId, category: type },
        attributes: ["id", "mapel"],
      });

      if (assignments.length === 0) continue;

      const mapelGroups = {};
      for (const a of assignments) {
        const mapel = a.mapel || "Tidak diketahui";
        if (!mapelGroups[mapel]) mapelGroups[mapel] = [];
        mapelGroups[mapel].push(a.id);
      }

      summary[type] = {};

      for (const [mapel, ids] of Object.entries(mapelGroups)) {
        const submissions = await AssignmentSubmission.findAll({
          where: { siswaId: siswa.id, assignmentId: { [Op.in]: ids } },
          include: [
            {
              model: Assignment,
              as: "assignment",
              attributes: ["id", "mapel", "category"],
            },
          ],
          raw: true,
        });

        const total = ids.length;
        const dinilaiList = submissions.filter(
          (s) => s.status?.toLowerCase() === "dinilai" && s.score !== null
        );
        const dinilai = dinilaiList.length;

        const avg =
          dinilai > 0
            ? (
                dinilaiList.reduce((sum, s) => sum + (s["score"] || 0), 0) / dinilai
              ).toFixed(2)
            : 0;

        summary[type][mapel] = { total, dinilai, avg };

        // Tambah data ke grafik
        chartData.push({
          type,
          mapel,
          label: `${type.toUpperCase()} - ${mapel}`,
          rataRata: parseFloat(avg),
        });

        // Akumulasi total untuk semua kategori
        totalTugas += total;
        totalDinilai += dinilai;
        totalNilaiKeseluruhan += parseFloat(avg);
        totalMapelCount++;

        // Akumulasi rata-rata per kategori
        if (dinilai > 0) {
          rataRataPerKategori[type] += parseFloat(avg);
          countPerKategori[type]++;
        }
      }
    }

    // Hitung rata-rata per kategori
    const rataRataTugas =
      countPerKategori.tugas > 0
        ? (rataRataPerKategori.tugas / countPerKategori.tugas).toFixed(2)
        : 0;
    const rataRataKuis =
      countPerKategori.kuis > 0
        ? (rataRataPerKategori.kuis / countPerKategori.kuis).toFixed(2)
        : 0;
    const rataRataUts =
      countPerKategori.uts > 0
        ? (rataRataPerKategori.uts / countPerKategori.uts).toFixed(2)
        : 0;
    const rataRataUas =
      countPerKategori.uas > 0
        ? (rataRataPerKategori.uas / countPerKategori.uas).toFixed(2)
        : 0;

    // Rata-rata keseluruhan
    const rataRataNilai =
      totalMapelCount > 0
        ? (totalNilaiKeseluruhan / totalMapelCount).toFixed(2)
        : 0;

    res.json({
      success: true,
      data: {
        totalTugas,
        sudahDinilai: totalDinilai,
        rataRataNilai,
        chartData,
        // 🆕 Tambahan
        rataRataPerKategori: {
          tugas: rataRataTugas,
          kuis: rataRataKuis,
          uts: rataRataUts,
          uas: rataRataUas,
        },
      },
    });
  } catch (err) {
    console.error("❌ getDashboardSummary (siswa) error:", err);
    res.status(500).json({
      success: false,
      message: "Gagal memuat summary siswa",
      error: err.message,
    });
  }
};

// ================================
// 📘 Course Aktif (belum deadline)
// ================================
exports.getActiveAssignments = async (req, res) => {
  try {
    const { siswaId } = req.params;
    
    // 🔧 PERBAIKAN: Ubah dari findByPk ke findOne dengan userId
    const siswa = await Siswa.findOne({ 
      where: { userId: siswaId },
      include: [{ model: Kelas, as: "kelas", attributes: ["id", "nama"] }],
    });

    if (!siswa || !siswa.kelasId) {
      return res.status(404).json({
        success: false,
        message: "Siswa atau kelas tidak ditemukan",
      });
    }

    const now = new Date();
    const assignments = await Assignment.findAll({
      where: {
        kelasId: siswa.kelasId,
        [Op.or]: [
          { dueDate: { [Op.gt]: now } },
          { dueDate: { [Op.is]: null } },
        ],
      },
      attributes: ["id", "title", "mapel", "category", "dueDate"],
      order: [["dueDate", "ASC"]],
    });

    const activeList = assignments.map((a) => ({
      id: a.id,
      title: a.title,
      mapel: a.mapel,
      category: a.category,
      deadline: a.dueDate,
    }));

    res.json({
      success: true,
      data: {
        totalActive: activeList.length,
        activeList,
      },
    });
  } catch (error) {
    console.error("❌ getActiveAssignments error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat course aktif siswa",
      error: error.message,
    });
  }
};

// ================================
// 🏆 Riwayat Nilai Terbaru
// ================================
exports.getRecentScores = async (req, res) => {
  try {
    const { siswaId } = req.params;

    // Ambil siswa berdasar userId
    const siswa = await Siswa.findOne({ where: { userId: siswaId } });
    if (!siswa) {
      return res.status(404).json({ success: false, message: "Siswa tidak ditemukan" });
    }

    const recent = await AssignmentSubmission.findAll({
      where: { siswaId: siswa.id, status: "dinilai" },
      include: [
        {
          model: Assignment,
          as: "assignment",
          attributes: ["title", "mapel", "category", "dueDate"],
        },
      ],
      order: [["gradedAt", "DESC"]],
      limit: 5,
    });

    const data = recent.map((r) => ({
      title: r.assignment?.title,
      mapel: r.assignment?.mapel,
      category: r.assignment?.category,
      nilai: r.score,
      tanggal: r.gradedAt || r.updatedAt,
    }));

    res.json({ success: true, data });
  } catch (error) {
    console.error("❌ getRecentScores error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat riwayat nilai siswa",
      error: error.message,
    });
  }
};
