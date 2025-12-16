const fs = require("fs");
const path = require("path");
const {
  Assignment,
  AssignmentQuestion,
  AssignmentSubmission,
  AssignmentAnswer,
  Siswa,
  Kelas,
  Mapel,
} = require("../models");
const { Op } = require("sequelize");

// ==================================================
// 🔹 GET DAFTAR COURSE SISWA (filter kelas & mapel)
// ==================================================
exports.getAssignmentsList = async (req, res) => {
  try {
    const { siswaId } = req.params;

    // ✅ Cari siswa berdasarkan userId (karena di frontend pakai user.id)
    const siswa = await Siswa.findOne({ where: { userId: siswaId } });
    if (!siswa) {
      return res.status(404).json({
        success: false,
        message: "Siswa tidak ditemukan",
      });
    }

    // ✅ Ambil daftar mapel sesuai kelas siswa
    const mapelList = await Mapel.findAll({
      where: { kelasId: siswa.kelasId },
      attributes: ["nama"],
    });
    const mapelNames = mapelList.map((m) => m.nama);

    // ✅ Ambil semua assignment berdasarkan kelas dan mapel siswa
    const assignments = await Assignment.findAll({
      where: {
        kelasId: siswa.kelasId,
        mapel: { [Op.in]: mapelNames },
      },
      include: [{ model: Kelas, as: "kelas", attributes: ["id", "nama"] }],
      order: [["createdAt", "DESC"]],
    });

    console.log(`📚 Ditemukan ${assignments.length} course untuk siswa userId=${siswaId}`);
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error("❌ getAssignmentsList error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat daftar course",
    });
  }
};

// ==================================================
// 🔹 GET DETAIL COURSE (untuk siswa melihat & mengerjakan)
// ==================================================
exports.getAssignmentDetail = async (req, res) => {
  try {
    const { id } = req.params;

   const assignment = await Assignment.findByPk(id, {
  include: [
    {
      model: AssignmentQuestion,
      as: "questions",
      attributes: ["id", "questionText", "options", "correctAnswer", "score", "image"],
    },
  ],
});

// 🔹 Tambahkan path lengkap supaya siswa bisa akses gambar dari frontend
if (assignment && assignment.questions) {
  assignment.questions = assignment.questions.map((q) => ({
    ...q.toJSON(),
    image: q.image ? `http://localhost:4000${q.image}` : null,
  }));
}

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Course tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    console.error("❌ getAssignmentDetail error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat detail course",
    });
  }
};

// ==================================================
// 🔹 SUBMIT JAWABAN SISWA (auto-correct jika PG / file submission jika uraian)
// ==================================================
exports.submitAssignment = async (req, res) => {
  try {
    const { siswaId, assignmentId, answers } = req.body;

    // ✅ Debug: Log semua file yang diterima
    console.log("📦 Files received:", {
      reqFiles: req.files,
      reqFile: req.file,
      body: req.body,
    });

    const uploadedFiles = Array.isArray(req.files) ? req.files : [];
    const questionFileMap = {};
    let assignmentLevelFile = null;

    // ✅ Proses semua file yang diupload
    uploadedFiles.forEach((file) => {
      const relativePath = `/uploads/submissions/${file.filename}`;
      console.log(`📄 Processing file: ${file.fieldname} -> ${relativePath}`);
      
      const match = file.fieldname.match(/questionFiles(?:\[(\d+)\]|_(\d+))/i);
      if (match) {
        const questionId = match[1] || match[2];
        if (questionId) {
          questionFileMap[questionId] = relativePath;
        }
      } else {
        // ✅ Untuk course berbasis file, terima file dengan fieldname apapun
        // (bisa "file", "fileAnswer", "answerFile", atau fieldname lainnya)
        if (!assignmentLevelFile) {
          assignmentLevelFile = relativePath;
          console.log(`📎 File jawaban ditemukan dengan fieldname: ${file.fieldname}`);
        }
      }
    });

    // ✅ Fallback: cek req.file jika ada
    if (!assignmentLevelFile && req.file) {
      assignmentLevelFile = `/uploads/submissions/${req.file.filename}`;
    }

    // ✅ Jika masih belum ada file, coba ambil dari fieldname apapun (untuk course berbasis file)
    if (!assignmentLevelFile && uploadedFiles.length > 0) {
      // Ambil file pertama jika tidak ada fieldname khusus
      const firstFile = uploadedFiles[0];
      assignmentLevelFile = `/uploads/submissions/${firstFile.filename}`;
      console.log(`📎 Using first uploaded file as answer: ${assignmentLevelFile}`);
    }

    console.log("📨 Submit diterima:", {
      siswaId,
      assignmentId,
      answers,
      file: assignmentLevelFile,
      questionFiles: Object.keys(questionFileMap).length,
      totalFiles: uploadedFiles.length,
    });

    // ✅ Validasi siswa
    const siswa = await Siswa.findOne({ where: { userId: siswaId } });
    if (!siswa)
      return res.status(404).json({ success: false, message: "Data siswa tidak ditemukan" });

    // ✅ Validasi assignment
    const assignment = await Assignment.findByPk(assignmentId, {
      include: [{ model: AssignmentQuestion, as: "questions" }],
    });
    if (!assignment)
      return res.status(404).json({ success: false, message: "Course tidak ditemukan" });

    // ✅ Cegah submit ganda
    const existing = await AssignmentSubmission.findOne({
      where: { siswaId: siswa.id, assignmentId },
    });
    if (existing)
      return res.status(400).json({
        success: false,
        message: "Kamu sudah mengirimkan jawaban untuk course ini!",
      });

    // ==================================================
    // 📎 COURSE BERBASIS FILE (jika assignment memiliki fileAttachment)
    // ==================================================
    if (assignment.fileAttachment) {
      // ✅ Course berbasis file: siswa upload file jawaban
      if (!assignmentLevelFile) {
        console.error("❌ File tidak ditemukan untuk course berbasis file");
        console.error("📦 Debug info:", {
          uploadedFilesCount: uploadedFiles.length,
          uploadedFiles: uploadedFiles.map(f => ({ fieldname: f.fieldname, filename: f.filename })),
          reqFile: req.file,
        });
        return res.status(400).json({
          success: false,
          message: "Silakan upload file jawaban Anda!",
        });
      }

      // ✅ Verifikasi file benar-benar ada di filesystem
      const fs = require('fs');
      const path = require('path');
      const filePath = path.join(__dirname, '..', assignmentLevelFile);
      if (!fs.existsSync(filePath)) {
        console.error(`❌ File tidak ditemukan di filesystem: ${filePath}`);
        return res.status(500).json({
          success: false,
          message: "File gagal diupload. Silakan coba lagi.",
        });
      }

      console.log(`💾 Menyimpan file jawaban ke database: ${assignmentLevelFile}`);
      console.log(`📁 File path verified: ${filePath}`);

      // ✅ Simpan submission dengan file jawaban
      const submission = await AssignmentSubmission.create({
        siswaId: siswa.id,
        assignmentId,
        submittedAt: new Date(),
        status: "belum_dinilai", // Menunggu penilaian guru (manual scoring /100)
        fileAnswer: assignmentLevelFile,
      });

      // ✅ Verifikasi data tersimpan dengan benar
      const savedSubmission = await AssignmentSubmission.findByPk(submission.id);
      console.log(`✅ Submission berhasil dibuat dengan ID: ${submission.id}`);
      console.log(`📄 Data yang tersimpan:`, {
        id: savedSubmission.id,
        fileAnswer: savedSubmission.fileAnswer,
        status: savedSubmission.status,
      });

      return res.status(201).json({
        success: true,
        message: "File jawaban berhasil dikirim dan menunggu penilaian guru ✏️",
        data: {
          submissionId: submission.id,
          fileAnswer: submission.fileAnswer,
        },
      });
    }

    // ==================================================
    //COURSE DENGAN SOAL (pilihan ganda / uraian)
    // ==================================================
    const hasQuestionFiles = Object.keys(questionFileMap).length > 0;
    const fileAnswerPayload = hasQuestionFiles
      ? JSON.stringify({ type: "perQuestion", files: questionFileMap })
      : assignmentLevelFile;

    // ✅ Simpan submission
    const submission = await AssignmentSubmission.create({
      siswaId: siswa.id,
      assignmentId,
      submittedAt: new Date(),
      status: "belum_dinilai",
      fileAnswer: fileAnswerPayload,
    });

    // ==================================================
    // 🧩 PILIHAN GANDA – AUTO CORRECTION
    // ==================================================
    if (assignment.type === "pilihan_ganda") {
      const parsedAnswers = JSON.parse(answers || "{}");
      let totalCorrectScore = 0;
      let totalMaxScore = 0;

      const answerRecords = assignment.questions.map((q) => {
        const studentAnswer = parsedAnswers[q.id];
        const isCorrect = studentAnswer === q.correctAnswer;
        const questionScore = q.score || 1;
        const manualScore = isCorrect ? questionScore : 0;

        totalCorrectScore += manualScore;
        totalMaxScore += questionScore;

        return {
          submissionId: submission.id,
          questionId: q.id,
          answerText: studentAnswer || null,
          isCorrect,
          manualScore,
        };
      });

      await AssignmentAnswer.bulkCreate(answerRecords);

      // 🧮 Konversi ke skala 0–100
      const percentage = totalMaxScore > 0 ? (totalCorrectScore / totalMaxScore) * 100 : 0;

      await submission.update({
        rawScore: totalCorrectScore,
        score: percentage, // ✅ Nilai proporsional (0–100)
        status: "dinilai",
        gradedAt: new Date(),
      });
    }

    // ==================================================
    // ✏️ URAIAN – MULTI SOAL (SIMPAN PER QUESTION)
    // ==================================================
    if (assignment.type === "uraian") {
      const parsedAnswers = JSON.parse(answers || "{}");

      const answerRecords = assignment.questions.map((q) => ({
        submissionId: submission.id,
        questionId: q.id,
        answerText: parsedAnswers[q.id] || null,
        isCorrect: null,
        manualScore: 0,
      }));

      await AssignmentAnswer.bulkCreate(answerRecords);
    }

    return res.status(201).json({
      success: true,
      message:
        assignment.type === "pilihan_ganda"
          ? "Jawaban berhasil dikirim dan dinilai otomatis ✅"
          : "Jawaban berhasil dikirim dan menunggu penilaian guru ✏️",
    });
  } catch (error) {
    console.error("❌ submitAssignment error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengirim jawaban",
      error: error.message,
    });
  }
};



// ==================================================
// 🔹 GET RIWAYAT PENGERJAAN SISWA
// ==================================================
exports.getStudentHistory = async (req, res) => {
  try {
    const { siswaId } = req.params;
    const siswa = await Siswa.findOne({ where: { userId: siswaId } });
    if (!siswa)
      return res
        .status(404)
        .json({ success: false, message: "Data siswa tidak ditemukan" });

    const submissions = await AssignmentSubmission.findAll({
      where: { siswaId: siswa.id },
      include: [
        {
          model: Assignment,
          as: "assignment",
          attributes: ["title", "category", "type", "mapel"],
        },
      ],
      order: [["submittedAt", "DESC"]],
    });

    res.json({ success: true, data: submissions });
  } catch (error) {
    console.error("❌ getStudentHistory error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat riwayat pengerjaan",
    });
  }
};

// ==================================================
// 🔹 GET DETAIL SUBMISSION SISWA
// ==================================================
exports.getSubmissionDetail = async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await AssignmentSubmission.findByPk(submissionId, {
      include: [
        {
          model: Assignment,
          as: "assignment",
          include: [{ model: AssignmentQuestion, as: "questions" }],
        },
        {
          model: AssignmentAnswer,
          as: "answers",
          include: [{ model: AssignmentQuestion, as: "question" }],
        },
      ],
    });

    if (!submission)
      return res
        .status(404)
        .json({ success: false, message: "Submission tidak ditemukan" });

    const toPublicUrl = (relativePath) => {
      if (!relativePath) return null;
      return relativePath.startsWith("http")
        ? relativePath
        : `http://localhost:4000${relativePath}`;
    };

    let perQuestionFiles = null;
    if (submission.fileAnswer) {
      try {
        const parsed = JSON.parse(submission.fileAnswer);
        if (parsed?.type === "perQuestion" && parsed.files) {
          perQuestionFiles = parsed.files;
          submission.setDataValue("fileAnswerUrl", null);
        } else {
          submission.setDataValue("fileAnswerUrl", toPublicUrl(submission.fileAnswer));
        }
      } catch (err) {
        submission.setDataValue("fileAnswerUrl", toPublicUrl(submission.fileAnswer));
      }
    }

    if (perQuestionFiles && Array.isArray(submission.answers)) {
      submission.answers.forEach((ans) => {
        const questionId = ans.questionId;
        if (questionId == null) return;
        const relative =
          perQuestionFiles[questionId] ??
          perQuestionFiles[String(questionId)] ??
          null;
        if (relative) {
          const url = toPublicUrl(relative);
          ans.setDataValue("answerFile", url);
          ans.setDataValue("file", url);
        }
      });
    }

    if (perQuestionFiles && submission.assignment?.questions) {
      submission.assignment.questions.forEach((question) => {
        const questionId = question.id;
        if (questionId == null) return;
        const relative =
          perQuestionFiles[questionId] ??
          perQuestionFiles[String(questionId)] ??
          null;
        if (relative) {
          question.setDataValue("studentAnswerFile", toPublicUrl(relative));
        }
      });
    }

    // ✅ Untuk course berbasis file (tidak ada questions), pastikan fileAnswerUrl tersedia
    if (!perQuestionFiles && submission.fileAnswer && typeof submission.fileAnswer === "string") {
      // Cek apakah fileAnswer adalah JSON atau path langsung
      try {
        const parsed = JSON.parse(submission.fileAnswer);
        if (parsed?.type === "perQuestion") {
          // Sudah ditangani di atas
        } else {
          submission.setDataValue("fileAnswerUrl", toPublicUrl(submission.fileAnswer));
        }
      } catch (err) {
        // Bukan JSON, berarti path langsung
        submission.setDataValue("fileAnswerUrl", toPublicUrl(submission.fileAnswer));
      }
    }

    res.json({ success: true, data: submission });
  } catch (error) {
    console.error("❌ getSubmissionDetail error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat detail submission",
    });
  }
};

// ==================================================
// 🔹 CEK STATUS SUBMISSION SISWA UNTUK COURSE TERTENTU
// ==================================================
exports.checkSubmissionStatus = async (req, res) => {
  try {
    const { assignmentId, siswaId } = req.params;
    const siswa = await Siswa.findOne({ where: { userId: siswaId } });
    if (!siswa)
      return res
        .status(404)
        .json({ success: false, message: "Data siswa tidak ditemukan" });

    const submission = await AssignmentSubmission.findOne({
      where: { siswaId: siswa.id, assignmentId },
    });

    res.json({ success: true, data: { submitted: !!submission, submission } });
  } catch (error) {
    console.error("❌ checkSubmissionStatus error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal mengecek status submission",
    });
  }
};
