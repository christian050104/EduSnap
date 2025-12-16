// backend/controllers/assignmentController.js
const Assignment = require("../models/assignment");
const AssignmentSubmission = require("../models/assignmentSubmission");
const AssignmentQuestion = require("../models/assignmentQuestion");
const AssignmentAnswer = require("../models/assignmentAnswer");
const Siswa = require("../models/siswa");
const User = require("../models/user");
const path = require('path');
const fs = require("fs");

// ===============================
// 🧩 1. Assignment CRUD
// ===============================

// [POST] /api/guru/assignments
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, category, type, mapel, kelasId, dueDate, guru } = req.body;

    // ✅ Jika guru upload file, simpan path-nya
    const fileAttachment = req.file
      ? `/uploads/assignments/${req.file.filename}`
      : null;

    // ✅ Validasi wajib
    if (!title || !mapel || !kelasId || !category || !type) {
      return res.status(400).json({
        success: false,
        message: "Semua field wajib diisi (judul, kategori, tipe, mapel, dan kelas)",
      });
    }

    // ✅ Nama guru dari login
    const guruName = guru || req.user?.name || "Guru Default";

    // ✅ Validasi agar tidak campur antara upload file & soal manual
    if (fileAttachment && type === "pilihan_ganda") {
      return res.status(400).json({
        success: false,
        message: "Course pilihan ganda tidak boleh memiliki file lampiran.",
      });
    }

    // ✅ Simpan ke DB
    const assignment = await Assignment.create({
      title,
      description: description || "",
      category,
      type,
      mapel,
      kelasId,
      dueDate: dueDate || null,
      fileAttachment, // ✅ pakai hasil upload
      guru: guruName,
    });

    // ✅ Jika guru upload file → langsung selesai
    // Jika tidak upload → arahkan ke halaman tambah soal
    const redirectType = fileAttachment ? "file" : "soal";

    return res.json({
      success: true,
      message: fileAttachment
        ? "✅ Course berbasis file berhasil dibuat."
        : "✅ Course berhasil dibuat. Silakan tambahkan soal.",
      data: { ...assignment.toJSON(), redirectType },
    });
  } catch (error) {
    console.error("❌ createAssignment error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal membuat course",
      error: error.message,
    });
  }
};


// ===============================
// 🧾 GET ALL ASSIGNMENTS
// ===============================
exports.getAllAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.findAll({
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error('❌ getAllAssignments error:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data course' });
  }
};

// ===============================
// 📋 GET ASSIGNMENT BY ID
// ===============================
exports.getAssignmentById = async (req, res) => {
  try {
    const { id } = req.params;

    // 🔹 Ambil assignment + semua soal & submission terkait
    const assignment = await Assignment.findByPk(id, {
      include: [
        {
          model: AssignmentQuestion,
          as: "questions",
          attributes: ["id", "questionText", "options", "correctAnswer", "score", "image"],
          order: [["id", "ASC"]],
        },
        {
          model: AssignmentSubmission,
          as: "submissions",
        },
      ],
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Course tidak ditemukan",
      });
    }

    res.json({
      success: true,
      data: {
        assignment,
        submissions: assignment.submissions || [],
      },
    });
  } catch (error) {
    console.error("❌ getAssignmentById error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal mengambil detail course",
      error: error.message,
    });
  }
};



// ===============================
// ✏️ UPDATE ASSIGNMENT
// ===============================
exports.updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findByPk(id);
    if (!assignment)
      return res.status(404).json({ success: false, message: 'Course tidak ditemukan' });

    await assignment.update(req.body);

    res.json({ success: true, message: 'Course berhasil diperbarui', data: assignment });
  } catch (error) {
    console.error('❌ updateAssignment error:', error);
    res.status(500).json({ success: false, message: 'Gagal memperbarui course' });
  }
};

// ===============================
// 🗑️ DELETE ASSIGNMENT
// ===============================
exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findByPk(id);
    if (!assignment)
      return res.status(404).json({ success: false, message: 'Course tidak ditemukan' });

    await assignment.destroy();
    res.json({ success: true, message: 'Course berhasil dihapus' });
  } catch (error) {
    console.error('❌ deleteAssignment error:', error);
    res.status(500).json({ success: false, message: 'Gagal menghapus course' });
  }
};


// ===============================
// 🧩 2. Question CRUD
// ===============================

// [POST] /api/guru/assignments/:assignmentId/questions
exports.addQuestion = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { questionText, questionType, score, options, correctAnswer } = req.body;

    if (!questionText || questionText.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Teks pertanyaan wajib diisi!",
      });
    }

     // 🖼️ Simpan path gambar jika ada upload
    const imagePath = req.file ? `/uploads/questions/${req.file.filename}` : null;


    const parsedOptions =
      typeof options === "string" ? JSON.parse(options) : options;

    const question = await AssignmentQuestion.create({
      assignmentId,
      questionText,
      options: parsedOptions || null,
      correctAnswer: questionType === "pilihan_ganda" ? correctAnswer : null,
      score: score || 1,
      image: imagePath,
    });

    res.status(201).json({
      success: true,
      message: "Pertanyaan berhasil ditambahkan",
      data: question,
    });
  } catch (error) {
    console.error("❌ addQuestion error:", error);
    res
      .status(500)
      .json({ success: false, message: "Gagal menambah pertanyaan" });
  }
};




// [GET] /api/guru/assignments/:assignmentId/questions
exports.getQuestionsByAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    // 🔹 Pastikan assignment-nya ada
    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Course tidak ditemukan",
      });
    }

    // 🔹 Ambil semua pertanyaan terkait assignment
    const questions = await AssignmentQuestion.findAll({
      where: { assignmentId },
      order: [["id", "ASC"]],
    });

    // 🔹 Format hasil agar JSON options otomatis ter-parse
    const formatted = questions.map((q) => ({
      id: q.id,
      questionText: q.questionText,
      type: assignment.type, // ambil dari assignment
      options: q.options || null,
      correctAnswer: q.correctAnswer || null,
      score: q.score || 1,
    }));

    res.status(200).json({
      success: true,
      message: "Daftar pertanyaan berhasil diambil",
      data: formatted,
    });
  } catch (error) {
    console.error("❌ getQuestionsByAssignment error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal mengambil daftar pertanyaan",
      error: error.message,
    });
  }
};




// [PUT] /api/guru/questions/:id
exports.updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { questionText, options, correctAnswer, score, removeOldImage } = req.body;

    const question = await AssignmentQuestion.findByPk(id);
    if (!question) {
      return res.status(404).json({ success: false, message: "Soal tidak ditemukan" });
    }

    const parsedOptions =
      typeof options === "string" ? JSON.parse(options) : options;

    // 🔹 Jika user memilih hapus gambar lama
    if (removeOldImage === "true" && question.image) {
      const oldPath = path.join(__dirname, "..", question.image);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
        console.log("🗑️ Gambar lama dihapus:", oldPath);
      }
      question.image = null;
    }

    // 🔹 Upload gambar baru jika ada
    if (req.file) {
      // Jika sebelumnya sudah ada gambar, hapus dulu biar tidak numpuk
      if (question.image) {
        const oldPath = path.join(__dirname, "..", question.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
          console.log("🗑️ Gambar lama diganti:", oldPath);
        }
      }

      const newPath = `/uploads/questions/${req.file.filename}`;
      question.image = newPath;
    }

    // 🔹 Update kolom lain
    await question.update({
      questionText,
      options: parsedOptions,
      correctAnswer,
      score,
      image: question.image,
    });

    return res.json({
      success: true,
      message: "✅ Soal berhasil diperbarui",
      data: question,
    });
  } catch (error) {
    console.error("❌ updateQuestion error:", error);
    res.status(500).json({ success: false, message: "Gagal memperbarui soal" });
  }
};


// [DELETE] /api/guru/questions/:id
exports.deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await AssignmentQuestion.findByPk(id);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Soal tidak ditemukan",
      });
    }

    await question.destroy();

    res.json({
      success: true,
      message: "Soal berhasil dihapus",
    });
  } catch (error) {
    console.error("❌ deleteQuestion error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal menghapus soal",
      error: error.message,
    });
  }
};

// ==================================================
// 🔹 GET SUBMISSIONS SISWA UNTUK SATU COURSE
// ==================================================
exports.getSubmissionsByAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { AssignmentSubmission, Siswa, User } = require("../models");

    const submissions = await AssignmentSubmission.findAll({
      where: { assignmentId },
      include: [
        {
          model: Siswa,
          as: "siswa",
          include: [{ model: User, as: "user", attributes: ["name", "email"] }],
        },
      ],
      order: [["submittedAt", "DESC"]],
    });

    res.json({
      success: true,
      data: submissions,
    });
  } catch (error) {
    console.error("❌ getSubmissionsByAssignment error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat daftar submission siswa",
    });
  }
};
// ==================================================
// 🔹 UPDATE NILAI & FEEDBACK PER SOAL / FILE UPLOAD
// ==================================================
exports.gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { scores } = req.body; // { questionId: { manualScore, feedback } } atau { file: {...} }

    const AssignmentSubmission = require("../models/assignmentSubmission");
    const AssignmentAnswer = require("../models/assignmentAnswer");
    const AssignmentQuestion = require("../models/assignmentQuestion");

    // Ambil submission beserta jawaban & soal
    const submission = await AssignmentSubmission.findByPk(submissionId, {
      include: [
        {
          model: AssignmentAnswer,
          as: "answers",
          include: [{ model: AssignmentQuestion, as: "question" }],
        },
      ],
    });

    if (!submission)
      return res.status(404).json({ success: false, message: "Submission tidak ditemukan" });

    // 🟢 CASE 1: FILE UPLOAD (tidak ada jawaban per soal)
    if (!submission.answers || submission.answers.length === 0) {
      const fileData = scores?.file || {};
      const manualScore = parseFloat(fileData.manualScore) || 0;
      const feedback = fileData.feedback || null;

      if (manualScore < 0 || manualScore > 100) {
        return res.status(400).json({
          success: false,
          message: "Nilai file tidak boleh melebihi 100",
        });
      }

      await submission.update({
        score: manualScore, // langsung skala 0–100
        feedback_file: feedback,
        status: "dinilai",
        gradedAt: new Date(),
      });

      return res.json({
        success: true,
        message: "✅ Nilai & feedback file berhasil disimpan",
        data: { id: submission.id, score: manualScore, status: "dinilai" },
      });
    }

    // 🟡 CASE 2: DENGAN SOAL (uraian / pilihan ganda)
    let totalScore = 0;
    let totalMaxScore = 0;

    for (const ans of submission.answers) {
      const qId = ans.questionId;
      const data = scores?.[qId] || scores?.[String(qId)] || {};

      const manualScore = parseFloat(data.manualScore) || 0;
      const feedback = data.feedback || null;
      const maxScore = ans.question?.score || 0;

      // Validasi batas nilai
      if (manualScore < 0 || manualScore > maxScore) {
        return res.status(400).json({
          success: false,
          message: `Nilai untuk soal "${ans.question?.questionText}" tidak boleh melebihi ${maxScore}`,
        });
      }

      // Update setiap jawaban
      await ans.update({ manualScore, feedback, isCorrect: null });

      totalScore += manualScore;
      totalMaxScore += maxScore;
    }

    // 🧮 Hitung nilai skala 100
    const percentage = totalMaxScore > 0 ? (totalScore / totalMaxScore) * 100 : 0;

    // Simpan ke DB
    await submission.update({
      rawScore: totalScore,
      score: percentage, // skala 0–100
      status: "dinilai",
      gradedAt: new Date(),
    });

    res.json({
      success: true,
      message: "✅ Nilai & feedback per soal berhasil disimpan",
      data: {
        id: submission.id,
        rawScore: totalScore,
        percentage: percentage.toFixed(2),
        totalMaxScore,
        status: "dinilai",
      },
    });
  } catch (error) {
    console.error("❌ gradeSubmission error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal menyimpan nilai & feedback",
      error: error.message,
    });
  }
};





// ==================================================
// 🔹 GET DETAIL SUBMISSION (untuk guru melihat jawaban siswa)
// ==================================================
exports.getSubmissionDetail = async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await AssignmentSubmission.findByPk(submissionId, {
      include: [
        {
          model: Assignment,
          as: "assignment",
          include: [
            {
              model: AssignmentQuestion,
              as: "questions",
              attributes: [
                "id",
                "questionText",
                "correctAnswer",
                "options",
                "score",
                "image", // ✅ tambahkan field image
              ],
            },
          ],
        },
        {
          model: Siswa,
          as: "siswa",
          include: [{ model: User, as: "user" }],
        },
        {
          model: AssignmentAnswer,
          as: "answers",
          include: [
            {
              model: AssignmentQuestion,
              as: "question",
              attributes: [
                "id",
                "questionText",
                "correctAnswer",
                "options",
                "score",
                "image", // ✅ tambahkan juga di sini
              ],
            },
          ],
        },
      ],
    });

    if (!submission)
      return res
        .status(404)
        .json({ success: false, message: "Submission tidak ditemukan" });

    // ✅ Gabungkan daftar pertanyaan dan jawaban siswa
    const questions = submission.assignment.questions.map((q) => {
      const answer = submission.answers.find((a) => a.questionId === q.id);

      return {
        id: q.id,
        questionText: q.questionText || "Soal belum tersedia",
        correctAnswer: q.correctAnswer || null,
        options: q.options || null,
        studentAnswer: answer?.answerText || "-",
        isCorrect: answer?.isCorrect ?? null,
        manualScore: answer?.manualScore ?? 0,
        feedback: answer?.feedback ?? "",
        score: q.score ?? 0,
        image: q.image || null, // ✅ sertakan gambar ke frontend
      };
    });

    // 🧮 Hitung total maksimum dan total nilai mentah
    const totalMaxScore = questions.reduce((acc, q) => acc + (q.score ?? 0), 0);
    const rawScore = questions.reduce((acc, q) => acc + (q.manualScore ?? 0), 0);

    // ⚙️ Nilai skala 100
    let scaledScore = submission.score ?? 0;
    if (totalMaxScore > 0 && scaledScore <= totalMaxScore) {
      scaledScore = (rawScore / totalMaxScore) * 100;
    }

    res.json({
      success: true,
      data: {
        id: submission.id,
        assignment: submission.assignment,
        siswa: submission.siswa,
        submittedAt: submission.submittedAt,
        status: submission.status,
        score: Number(scaledScore.toFixed(2)),
        rawScore: Number(rawScore.toFixed(2)),
        totalMaxScore: Number(totalMaxScore.toFixed(2)),
        fileAnswer: submission.fileAnswer ?? null,
        hasQuestions: submission.assignment.questions.length > 0,
        questions,
      },
    });
  } catch (err) {
    console.error("❌ getSubmissionDetail error:", err);
    res
      .status(500)
      .json({ success: false, message: "Gagal memuat detail submission" });
  }
};
