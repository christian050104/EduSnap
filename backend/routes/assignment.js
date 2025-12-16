const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { uploadAssignment, uploadQuestionImage } = require('../middleware/uploadMiddleware');
const path = require('path');
const fs = require('fs');
const { Assignment } = require('../models');


// 🔹 Ambil daftar submission siswa untuk 1 assignment
router.get("/:assignmentId/submissions", assignmentController.getSubmissionsByAssignment);

// 🔹 Guru memberikan nilai pada submission siswa
router.put("/submission/:submissionId/grade", assignmentController.gradeSubmission);
router.get("/submission/:submissionId/detail", assignmentController.getSubmissionDetail);


// ===============================
// 🧑‍🏫 CRUD Tugas (Guru)
// ===============================
router.get('/', assignmentController.getAllAssignments);
router.post('/', uploadAssignment.single('file'), assignmentController.createAssignment);
router.get('/:id', assignmentController.getAssignmentById);
router.put('/:id', assignmentController.updateAssignment);
router.delete('/:id', assignmentController.deleteAssignment);

// ===============================
// 🧩 CRUD Pertanyaan (Soal)
// ===============================

// Tambah 1 pertanyaan ke tugas tertentu
router.post(
  "/:assignmentId/questions",
  uploadQuestionImage.single("image"), // middleware multer
  assignmentController.addQuestion
);
// Ambil semua pertanyaan untuk tugas tertentu
router.get('/:assignmentId/questions', assignmentController.getQuestionsByAssignment);

// Update 1 pertanyaan
router.put(
  "/questions/:id",
  uploadQuestionImage.single("image"),
  assignmentController.updateQuestion
);
// Hapus 1 pertanyaan
router.delete('/questions/:id', assignmentController.deleteQuestion);




// ===============================
// 📎 Upload Lampiran Tugas
// ===============================
router.post('/:id/upload', uploadAssignment.single('file'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Tidak ada file yang diunggah' });
    }

    const filePath = `/uploads/assignments/${req.file.filename}`;
    const assignment = await Assignment.findByPk(id);

    if (!assignment) {
      const absolutePath = path.join(__dirname, '..', 'uploads', 'assignments', req.file.filename);
      if (fs.existsSync(absolutePath)) fs.unlinkSync(absolutePath);
      return res.status(404).json({ success: false, message: 'Tugas tidak ditemukan' });
    }

    await assignment.update({ fileAttachment: filePath });

    res.json({
      success: true,
      message: 'Lampiran tugas berhasil diunggah',
      data: { filePath },
    });
  } catch (error) {
    console.error('❌ Upload assignment error:', error);
    res.status(500).json({ success: false, message: 'Gagal mengunggah lampiran tugas' });
  }
});

module.exports = router;
