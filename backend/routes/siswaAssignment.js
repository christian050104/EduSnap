const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { Assignment, Siswa, Mapel } = require("../models");
const studentAssignmentController = require("../controllers/studentAssignmentController");

// === Setup Upload File ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../uploads/submissions");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ==================================================
// 🔹 GET DETAIL TUGAS
// ==================================================
router.get("/detail/:id", studentAssignmentController.getAssignmentDetail);

// ==================================================
// 🔹 SUBMIT TUGAS SISWA
// ==================================================
router.post(
  "/submit",
  upload.any(),
  studentAssignmentController.submitAssignment
);

// ==================================================
// 🔹 LIST TUGAS SISWA (Filter Berdasarkan Kelas & Mapel)
// ==================================================
router.get("/list/:siswaId", async (req, res) => {
  try {
    const { siswaId } = req.params;

    // 1️⃣ Cari siswa-nya
const siswa = await Siswa.findOne({ where: { userId: siswaId } });
    if (!siswa) {
      return res.status(404).json({ success: false, message: "Siswa tidak ditemukan" });
    }

    // 2️⃣ Ambil daftar mapel berdasarkan kelas siswa
    const mapelList = await Mapel.findAll({
      where: { kelasId: siswa.kelasId },
      attributes: ["nama"],
    });
    const mapelNames = mapelList.map((m) => m.nama);

    // 3️⃣ Ambil tugas berdasarkan kelas dan mapel
    const assignments = await Assignment.findAll({
      where: {
        kelasId: siswa.kelasId,
        mapel: mapelNames,
      },
      order: [["createdAt", "DESC"]],
    });

    console.log(`📚 Tugas ditemukan: ${assignments.length}`);
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error("❌ getAssignmentList error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat daftar tugas",
    });
  }
});

// ==================================================
// 🔹 HISTORY & SUBMISSION DETAIL
// ==================================================
router.get("/history/:siswaId", studentAssignmentController.getStudentHistory);
router.get("/submission/:submissionId", studentAssignmentController.getSubmissionDetail);

// ==================================================
// 🔹 CEK STATUS SUBMISSION (Apakah siswa sudah kirim tugas ini?)
// ==================================================
router.get(
  "/check/:assignmentId/:siswaId",
  studentAssignmentController.checkSubmissionStatus
);


module.exports = router;
