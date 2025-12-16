const express = require('express');
const router = express.Router();
const { 
  loginSiswa, 
  getSiswaData, 
  getAllSiswa,
  getSiswaById,
  createSiswa,
  deleteSiswa,
  getSiswaMapel, 
  getSiswaMapelByKelas,
  getSiswaJadwal,
  getSiswaByWaliKelas,
  listUnassigned,
  assignExistingToKelas,
  createAndAssign,
  updateSiswa,
} = require('../controllers/siswaController');
const siswaDashboardController = require("../controllers/siswaDashboardController");

// =============================
// 🔹 ROUTE DASHBOARD (HARUS DI PALING ATAS!)
// =============================
router.get("/dashboard/:siswaId/summary", siswaDashboardController.getDashboardSummary);
router.get("/dashboard/:siswaId/active-assignments", siswaDashboardController.getActiveAssignments);
router.get("/dashboard/:siswaId/recent-scores", siswaDashboardController.getRecentScores);

// =============================
// 🔹 AUTH & ROUTE KHUSUS
// =============================
router.post('/login', loginSiswa);

// Daftar siswa tanpa kelas
router.get('/unassigned', listUnassigned);

// =============================
// 🔹 MATA PELAJARAN & JADWAL
// =============================
router.get('/mapel/:userId', getSiswaMapel);
router.get('/mapel-kelas/:userId', getSiswaMapelByKelas);
router.get('/jadwal/:userId', getSiswaJadwal);

// =============================
// 🔹 WALI KELAS
// =============================
router.get('/wali-kelas/:waliKelas', getSiswaByWaliKelas);

// =============================
// 🔹 DATA SISWA
// =============================
router.get('/data/:userId', getSiswaData);
router.get('/:id', getSiswaById); // ✅ GET siswa by id (harus sebelum route lain yang pakai :id)
router.get('/', getAllSiswa);

// =============================
// 🔹 CREATE & UPDATE
// =============================
router.post('/', createSiswa);
router.post('/kelas/:kelasId/siswa', createAndAssign);
router.patch('/kelas/:kelasId/add-siswa', assignExistingToKelas);
router.patch('/:id', updateSiswa);
router.put('/:id', updateSiswa);

// =============================
// 🔹 DELETE
// =============================
router.delete('/:id', deleteSiswa);

module.exports = router;