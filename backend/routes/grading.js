const express = require("express");
const router = express.Router();
const gradingController = require("../controllers/gradingController");

// 🔹 Lihat detail submission
router.get("/assignments/submission/:submissionId/detail", gradingController.getSubmissionDetailForGuru);

// 🔹 Simpan nilai manual
router.put("/assignments/submission/:submissionId/manual-grade", gradingController.manualGrade);

module.exports = router;
