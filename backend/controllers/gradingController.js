// controllers/gradingController.js
const {
  AssignmentSubmission,
  AssignmentAnswer,
  AssignmentQuestion,
  Siswa,
  User,
  Assignment,
} = require("../models");

// ==================================================
// 🔹 GET DETAIL SUBMISSION UNTUK GURU
// ==================================================
exports.getSubmissionDetailForGuru = async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await AssignmentSubmission.findByPk(submissionId, {
      include: [
        {
          model: Siswa,
          as: "siswa",
          include: [{ model: User, as: "user", attributes: ["name"] }],
        },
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

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission tidak ditemukan",
      });
    }

    // Format data untuk tampilan
    const formatted = {
      id: submission.id,
      siswa: submission.siswa.user.name,
      assignment: submission.assignment.title,
      submittedAt: submission.submittedAt,
      score: submission.score,
      status: submission.status,
      questions: submission.assignment.questions.map((q) => {
        const ans = submission.answers.find((a) => a.questionId === q.id);
        return {
          id: q.id,
          questionText: q.questionText,
          correctAnswer: q.correctAnswer,
          score: q.score,
          studentAnswer: ans ? ans.answerText : "-",
          isCorrect: ans ? ans.isCorrect : null,
          manualScore: ans ? ans.manualScore : null,
          feedback: ans ? ans.feedback : "",
        };
      }),
    };

    res.json({ success: true, data: formatted });
  } catch (error) {
    console.error("❌ getSubmissionDetailForGuru error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memuat detail submission",
    });
  }
};

// ==================================================
// 🔹 SIMPAN NILAI MANUAL UNTUK URAIAN
// ==================================================
exports.manualGrade = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { answers } = req.body; // [{ questionId, manualScore, feedback }]

    for (const item of answers) {
      await AssignmentAnswer.update(
        {
          manualScore: item.manualScore,
          feedback: item.feedback || null,
        },
        { where: { submissionId, questionId: item.questionId } }
      );
    }

    // Hitung total nilai
    const totalScore = await AssignmentAnswer.sum("manualScore", {
      where: { submissionId },
    });

    await AssignmentSubmission.update(
      {
        score: totalScore,
        status: "dinilai",
        gradedAt: new Date(),
      },
      { where: { id: submissionId } }
    );

    res.json({
      success: true,
      message: "Nilai berhasil disimpan",
      totalScore,
    });
  } catch (error) {
    console.error("❌ manualGrade error:", error);
    res.status(500).json({
      success: false,
      message: "Gagal menyimpan nilai manual",
    });
  }
};
