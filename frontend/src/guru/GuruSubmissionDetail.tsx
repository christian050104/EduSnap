import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import GuruSidebar from "./GuruSidebar";
import { fetchJSON } from "../utils/api";
import ProfileTopBar from "../components/ProfileTopBar";
import useModalNotifikasi from "../hooks/useModalNotifikasi";
import {
  ArrowLeft,
  User,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  FileText,
  Download,
  Save,
  Image as ImageIcon,
  X,
  Award,
  MessageSquare,
  XCircle,
} from "lucide-react";

const COLORS = {
  primary: "#2563EB",
  primaryLight: "#dbeafe",
  success: "#16A34A",
  danger: "#DC2626",
  warning: "#F59E0B",
  gray: "#64748b",
  border: "#e5e7eb",
  white: "#ffffff",
  bg: "#f9fafb",
  purple: "#9333ea",
};

const toPublicUrl = (relative?: string | null) => {
  if (!relative || typeof relative !== "string" || relative.trim().length === 0) {
    return null;
  }
  const trimmed = relative.trim();
  if (trimmed.startsWith("http")) return trimmed;
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `http://localhost:4000${normalized}`;
};

export default function GuruSubmissionDetail() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [scoreInputs, setScoreInputs] = useState<Record<number | string, number>>({});
  const [feedbackInputs, setFeedbackInputs] = useState<Record<number | string, string>>({});
  const [saving, setSaving] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const { showModal, modalElement } = useModalNotifikasi();

  // ===================== 🔹 Ambil detail submission =====================
  const loadDetail = async () => {
    try {
      setLoading(true);
      const res = await fetchJSON(`/guru/assignments/submission/${submissionId}/detail`);
      if (res.success && res.data) {
        console.log('📥 Full API Response:', res.data);
        console.log('📥 Answers:', res.data.answers);
        console.log('📥 Assignment Answers:', res.data.assignment_answers);
        console.log('📥 Questions:', res.data.questions);
        
        setDetail(res.data);

        const s: Record<number | string, number> = {};
        const f: Record<number | string, string> = {};

        if (res.data.questions?.length > 0) {
          res.data.questions.forEach((q: any) => {
            s[q.id] = q.manualScore ?? 0;
            f[q.id] = q.feedback ?? "";
          });
        } else if (res.data.fileAnswer) {
          s["file"] = res.data.score ?? 0;
          f["file"] = res.data.feedback_file ?? "";
        }

        setScoreInputs(s);
        setFeedbackInputs(f);
      } else setError("Data submission tidak ditemukan");
    } catch (err) {
      console.error("❌ Fetch error:", err);
      setError("Gagal memuat detail submission");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [submissionId]);

  // ===================== 💾 Simpan nilai =====================
  const handleSaveAllScores = async () => {
    const questions = detail?.questions || [];
    const hasQuestions = questions.length > 0;
    const fileUrl = detail?.fileAnswer;

    const payload: any = { scores: {} };

    if (hasQuestions) {
      for (const q of questions) {
        payload.scores[q.id] = {
          manualScore: scoreInputs[q.id] ?? 0,
          feedback: feedbackInputs[q.id] ?? "",
        };
      }
    } else if (fileUrl) {
      payload.scores.file = {
        manualScore: scoreInputs["file"] ?? 0,
        feedback: feedbackInputs["file"] ?? "",
      };
    }

    try {
      setSaving(true);
      const res = await fetchJSON(`/guru/assignments/submission/${detail.id}/grade`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.success) {
        showModal({
          title: "Berhasil",
          message: "✅ Nilai & feedback berhasil disimpan!",
          type: "success",
        });
        await loadDetail();
      } else {
        showModal({
          title: "Terjadi Kesalahan",
          message: `❌ ${res.message}`,
          type: "error",
        });
      }
    } catch (err) {
      console.error("❌ Error simpan nilai:", err);
      showModal({
        title: "Terjadi Kesalahan",
        message: "Gagal menyimpan nilai & feedback. Periksa koneksi server.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    const assignmentId = detail?.assignment?.id;
    if (assignmentId) navigate(`/guru/assignments/${assignmentId}/submissions`);
    else navigate(-1);
  };

  // 🔹 Render pilihan ganda dengan highlighting
const renderOptions = (normalized: {
  options: Record<string, any> | null;
  correctAnswer?: string | null;
  studentAnswer?: string | null;
  manualScore?: number;
  score?: number;
}) => {
  if (!normalized.options) return null;

  const nilai = normalized.manualScore ?? 0;
  const maxNilai = normalized.score ?? 0;

    return (
      <div style={{ marginTop: 12 }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: COLORS.gray,
            marginBottom: 8,
          }}
        >
          Pilihan Jawaban:
        </p>
        {Object.entries(normalized.options).map(([key, value]: [string, any]) => {
          const isCorrect = normalized.correctAnswer === key;
          const isChosen = normalized.studentAnswer === key;
          const chosenCorrect = isChosen && isCorrect;
          const chosenWrong = isChosen && !isCorrect;

          return (
            <div
              key={key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 8,
                padding: "10px 14px",
                borderRadius: 8,
                background: chosenCorrect
                  ? "#dcfce7"
                  : chosenWrong
                  ? "#fee2e2"
                  : isCorrect
                  ? "#dcfce7"
                  : "#f8fafc",
                border: `2px solid ${
                  chosenCorrect
                    ? "#86efac"
                    : chosenWrong
                    ? "#fca5a5"
                    : isCorrect
                    ? "#86efac"
                    : COLORS.border
                }`,
                transition: "all 0.2s ease",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 15,
                  minWidth: 28,
                  height: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  background: chosenCorrect
                    ? COLORS.success
                    : chosenWrong
                    ? COLORS.danger
                    : isCorrect
                    ? COLORS.success
                    : COLORS.gray,
                  color: COLORS.white,
                }}
              >
                {key}
              </span>
              <span style={{ flex: 1, fontSize: 14, minWidth: 140 }}>
                {String(value ?? "")}
              </span>
              {isCorrect && (
                <span
                  style={{
                    color: COLORS.success,
                    fontWeight: 600,
                    fontSize: 12,
                    background: COLORS.white,
                    padding: "4px 10px",
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <CheckCircle size={14} /> Kunci Jawaban
                </span>
              )}
              {chosenWrong && (
                <span
                  style={{
                    color: COLORS.danger,
                    fontWeight: 600,
                    fontSize: 12,
                    background: COLORS.white,
                    padding: "4px 10px",
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <XCircle size={14} /> Jawaban Siswa
                </span>
              )}
            </div>
          );
        })}

        {/* Score Badge */}
        <div
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Award size={18} color={COLORS.primary} />
          <span style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>
            Nilai:{" "}
            <span
              style={{
                color: nilai > 0 ? COLORS.success : COLORS.danger,
                fontSize: 16,
              }}
            >
              {nilai}
            </span>{" "}
            / {maxNilai}
          </span>
        </div>
      </div>
    );
  };

  const answerMap = useMemo(() => {
    const map: Record<number, any> = {};
    // Ambil dari detail.answers
    detail?.answers?.forEach((ans: any) => {
      if (ans?.questionId != null) {
        map[Number(ans.questionId) || 0] = ans;
      }
    });
    // Juga cek dari detail.assignment_answers jika ada
    detail?.assignment_answers?.forEach((ans: any) => {
      if (ans?.questionId != null) {
        const qId = Number(ans.questionId) || 0;
        if (!map[qId]) {
          map[qId] = ans;
        } else {
          // Merge data jika sudah ada
          map[qId] = { ...map[qId], ...ans };
        }
      }
    });
    console.log('📋 AnswerMap:', map);
    return map;
  }, [detail?.answers, detail?.assignment_answers]);

  const attachmentMap = useMemo(() => {
    const raw = detail?.fileAnswer;
    if (!raw) return {} as Record<string | number, string>;
    try {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (parsed?.type === "perQuestion" && parsed.files) {
        return parsed.files as Record<string | number, string>;
      }
    } catch (err) {
      // ignore parse errors
    }
    return {} as Record<string | number, string>;
  }, [detail?.fileAnswer]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
        }}
      >
        <GuruSidebar />
        <div
          style={{
            flex: 1,
            marginLeft: "280px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 60,
                height: 60,
                border: `4px solid ${COLORS.border}`,
                borderTop: `4px solid ${COLORS.primary}`,
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 16px",
              }}
            />
            <p style={{ color: COLORS.gray, fontSize: 16 }}>
              ⏳ Memuat detail jawaban siswa...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
        }}
      >
        <GuruSidebar />
        <div
          style={{
            flex: 1,
            marginLeft: "280px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: COLORS.white,
              padding: 40,
              borderRadius: 16,
              textAlign: "center",
              boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h3 style={{ color: COLORS.danger, marginBottom: 8 }}>{error}</h3>
            <button
              onClick={() => navigate(-1)}
              style={{
                marginTop: 16,
                padding: "10px 20px",
                background: COLORS.primary,
                color: COLORS.white,
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  const siswaName = detail?.siswa?.user?.name || "-";
  const assignmentTitle = detail?.assignment?.title || "-";
  const assignmentType = detail?.assignment?.type || "-";
  const submittedAt = detail?.submittedAt
    ? new Date(detail.submittedAt).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-";
  const questions = detail?.questions || [];
  const fileUrl =
    detail?.fileAnswer && detail.fileAnswer !== "null" && detail.fileAnswer.trim() !== ""
      ? detail.fileAnswer.startsWith("http")
        ? detail.fileAnswer
        : `http://localhost:4000${detail.fileAnswer}`
      : null;

  const hasQuestions = questions.length > 0;
  const isGraded = detail?.status === "dinilai";

  return (
    <>
      {modalElement}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
        }}
      >
      {/* Zoom Image Modal */}
      {zoomImage && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20,
          }}
          onClick={() => setZoomImage(null)}
        >
          <button
            onClick={() => setZoomImage(null)}
            style={{
              position: "absolute",
              top: 20,
              right: 20,
              background: COLORS.white,
              border: "none",
              borderRadius: "50%",
              width: 40,
              height: 40,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={24} color={COLORS.gray} />
          </button>
          <img
            src={zoomImage}
            alt="Zoomed"
            style={{
              maxWidth: "90%",
              maxHeight: "90%",
              borderRadius: 12,
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <div style={{ display: "flex", flex: 1 }}>
        <GuruSidebar />
        <div style={{ 
          flex: 1, 
          display: "flex", 
          flexDirection: "column",
          marginLeft: 'var(--guru-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh'
        }}>
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <main
            style={{
              flex: 1,
              padding: "32px",
              overflowY: "auto",
            }}
          >
            {/* Header with Back Button */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 28,
              }}
            >
              <button
                onClick={handleBack}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: COLORS.white,
                  color: COLORS.primary,
                  border: `2px solid ${COLORS.primary}`,
                  borderRadius: 10,
                  padding: "10px 18px",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 15,
                  transition: "all 0.25s ease",
                  boxShadow: "0 2px 8px rgba(37, 99, 235, 0.15)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = COLORS.primary;
                  e.currentTarget.style.color = COLORS.white;
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = COLORS.white;
                  e.currentTarget.style.color = COLORS.primary;
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <ArrowLeft size={18} />
                Kembali
              </button>
              <div>
                <h1
                  style={{
                    color: COLORS.primary,
                    fontSize: 28,
                    fontWeight: 800,
                    margin: 0,
                  }}
                >
                  📝 Detail Jawaban Siswa
                </h1>
                <p style={{ color: COLORS.gray, fontSize: 14, margin: "4px 0 0 0" }}>
                  Review dan berikan penilaian untuk submission ini
                </p>
              </div>
            </div>

            {/* Student Info Card */}
            <div
              style={{
                background: COLORS.white,
                padding: 28,
                borderRadius: 16,
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                marginBottom: 24,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                  gap: 20,
                }}
              >
                {/* Nama Siswa */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      background: "#eff6ff",
                      padding: 12,
                      borderRadius: 10,
                    }}
                  >
                    <User size={24} color={COLORS.primary} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        color: COLORS.gray,
                        margin: 0,
                        fontWeight: 600,
                      }}
                    >
                      Nama Siswa
                    </p>
                    <p
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#1e293b",
                        margin: 0,
                      }}
                    >
                      {siswaName}
                    </p>
                  </div>
                </div>

                {/* Course */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      background: "#f0fdf4",
                      padding: 12,
                      borderRadius: 10,
                    }}
                  >
                    <BookOpen size={24} color={COLORS.success} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        color: COLORS.gray,
                        margin: 0,
                        fontWeight: 600,
                      }}
                    >
                      Judul Course
                    </p>
                    <p
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#1e293b",
                        margin: 0,
                      }}
                    >
                      {assignmentTitle}
                    </p>
                  </div>
                </div>

                {/* Tanggal Submit */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      background: "#fef3c7",
                      padding: 12,
                      borderRadius: 10,
                    }}
                  >
                    <Calendar size={24} color={COLORS.warning} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        color: COLORS.gray,
                        margin: 0,
                        fontWeight: 600,
                      }}
                    >
                      Tanggal Submit
                    </p>
                    <p
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#1e293b",
                        margin: 0,
                      }}
                    >
                      {submittedAt}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      background: isGraded ? "#dcfce7" : "#fef3c7",
                      padding: 12,
                      borderRadius: 10,
                    }}
                  >
                    {isGraded ? (
                      <CheckCircle size={24} color={COLORS.success} />
                    ) : (
                      <Clock size={24} color={COLORS.warning} />
                    )}
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        color: COLORS.gray,
                        margin: 0,
                        fontWeight: 600,
                      }}
                    >
                      Status
                    </p>
                    <p
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: isGraded ? COLORS.success : COLORS.warning,
                        margin: 0,
                        textTransform: "capitalize",
                      }}
                    >
                      {detail.status}
                    </p>
                  </div>
                </div>
              </div>

              {/* Score & Type */}
              <div
                style={{
                  marginTop: 20,
                  paddingTop: 20,
                  borderTop: `2px solid ${COLORS.border}`,
                  display: "flex",
                  gap: 24,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <p
                    style={{
                      fontSize: 13,
                      color: COLORS.gray,
                      margin: "0 0 4px 0",
                      fontWeight: 600,
                    }}
                  >
                    Tipe Soal
                  </p>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "6px 14px",
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 600,
                      background: "#f1f5f9",
                      color: COLORS.primary,
                      textTransform: "uppercase",
                    }}
                  >
                    {assignmentType}
                  </span>
                </div>

                <div>
                  <p
                    style={{
                      fontSize: 13,
                      color: COLORS.gray,
                      margin: "0 0 4px 0",
                      fontWeight: 600,
                    }}
                  >
                    Total Nilai
                  </p>
                  <p
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      color: COLORS.primary,
                      margin: 0,
                    }}
                  >
                    {detail.score?.toFixed(2) ?? 0}{" "}
                    <span style={{ fontSize: 16, color: COLORS.gray }}>/ 100</span>
                  </p>
                  <p
                    style={{
                      fontSize: 12,
                      color: COLORS.gray,
                      margin: "4px 0 0 0",
                    }}
                  >
                    Raw: {detail.rawScore} dari {detail.totalMaxScore}
                  </p>
                </div>
              </div>
            </div>

            {/* Questions List */}
            <div
              style={{
                background: COLORS.white,
                padding: 28,
                borderRadius: 16,
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <h3
                style={{
                  marginBottom: 20,
                  color: COLORS.primary,
                  fontSize: 20,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <FileText size={24} />
                Daftar Jawaban Siswa
                <span
                  style={{
                    marginLeft: 10,
                    fontSize: 14,
                    fontWeight: 600,
                    color: COLORS.gray,
                    background: "#f1f5f9",
                    padding: "4px 12px",
                    borderRadius: 20,
                  }}
                >
                  {questions.length} Soal
                </span>
              </h3>

              {hasQuestions ? (
                questions.map((q: any, idx: number) => {
                  const rawQuestion = q.question || {};
                  const answerRecord = answerMap[Number(q.id) || 0] || {};

                  const questionText =
                    q.questionText ??
                    rawQuestion.questionText ??
                    q.question_text ??
                    rawQuestion.question_text ??
                    q.text ??
                    rawQuestion.text ??
                    q.pertanyaan ??
                    rawQuestion.pertanyaan ??
                    "";

                  const questionType =
                    q.questionType ??
                    rawQuestion.questionType ??
                    q.question_type ??
                    rawQuestion.question_type ??
                    assignmentType ??
                    "pilihan_ganda";

                  const optionSource =
                    q.options ??
                    rawQuestion.options ??
                    q.option ??
                    rawQuestion.option ??
                    q.answerOptions ??
                    rawQuestion.answerOptions ??
                    q.answer_options ??
                    rawQuestion.answer_options ??
                    q.choices ??
                    rawQuestion.choices ??
                    null;

                  const resolvedOptions =
                    optionSource && typeof optionSource === "string"
                      ? (() => {
                          try {
                            return JSON.parse(optionSource);
                          } catch {
                            return null;
                          }
                        })()
                      : optionSource;

                  const correctAnswer =
                    q.correctAnswer ??
                    rawQuestion.correctAnswer ??
                    q.correct_answer ??
                    rawQuestion.correct_answer ??
                    q.answerKey ??
                    rawQuestion.answerKey ??
                    q.answer_key ??
                    rawQuestion.answer_key ??
                    q.correct ??
                    rawQuestion.correct ??
                    null;

                  // Prioritas: answerText dari assignment_answers adalah yang utama
                  const studentAnswer =
                    answerRecord.answerText ??  // Kolom answerText dari assignment_answers
                    answerRecord.answer ??
                    answerRecord.text ??
                    answerRecord.jawaban ??
                    answerRecord.response ??
                    answerRecord.selectedOption ??
                    answerRecord.choice ??
                    q.answerText ??
                    q.answer ??
                    q.text ??
                    q.jawaban ??
                    q.studentAnswer ??
                    null;
                  
                  // Debug log untuk melihat data
                  if (questionType === "uraian" || assignmentType === "uraian") {
                    console.log(`🔍 Question ${q.id} - AnswerRecord:`, answerRecord);
                    console.log(`🔍 Question ${q.id} - StudentAnswer:`, studentAnswer);
                  }

                  const questionScore =
                    q.score ??
                    rawQuestion.score ??
                    q.point ??
                    rawQuestion.point ??
                    q.points ??
                    rawQuestion.points ??
                    q.nilai ??
                    0;

                  const manualScore = answerRecord.manualScore ?? 0;

                  const imageSource =
                    q.image ?? rawQuestion.image ?? q.question?.image ?? null;
                  const imagePath =
                    typeof imageSource === "string" && imageSource.length > 0
                      ? imageSource.startsWith("http")
                        ? imageSource
                        : `http://localhost:4000${
                            imageSource.startsWith("/") ? imageSource : `/${imageSource}`
                          }`
                      : null;

                  const studentFileSource =
                    q.studentAnswerFile ??
                    attachmentMap[q.id] ??
                    attachmentMap[String(q.id)] ??
                    answerRecord.answerFile ??
                    answerRecord.file ??
                    answerRecord.fileUrl ??
                    answerRecord.file_url ??
                    answerRecord.filePath ??
                    answerRecord.file_path ??
                    null;
                  const studentFileUrl = toPublicUrl(studentFileSource);

                  return (
                    <div
                      key={q.id}
                      style={{
                        background: "#f8fafc",
                        border: `2px solid ${COLORS.border}`,
                        borderRadius: 12,
                        padding: 20,
                        marginBottom: 20,
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.1)";
                        e.currentTarget.style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = "none";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      {/* Question Header */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                          marginBottom: 16,
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            background: COLORS.primary,
                            color: COLORS.white,
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            textAlign: "center",
                            lineHeight: "32px",
                            fontWeight: 700,
                            fontSize: 15,
                            flexShrink: 0,
                          }}
                        >
                          {idx + 1}
                        </span>
                        <p
                          style={{
                            fontWeight: 600,
                            fontSize: 16,
                            color: "#1e293b",
                            margin: 0,
                            lineHeight: 1.6,
                            flex: 1,
                          }}
                        >
                          {questionText || "-"}
                        </p>
                      </div>

                      {/* Question Image */}
                      {imagePath && (
                        <div
                          style={{
                            marginBottom: 16,
                            background: COLORS.white,
                            padding: 12,
                            borderRadius: 10,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                            <ImageIcon size={18} color={COLORS.gray} />
                            <p style={{ fontSize: 13, color: COLORS.gray, margin: 0, fontWeight: 600 }}>
                              Gambar Soal
                            </p>
                          </div>
                          <img
                            src={imagePath}
                            alt={`Gambar soal ${idx + 1}`}
                            style={{
                              maxWidth: "100%",
                              borderRadius: 8,
                              cursor: "zoom-in",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                              transition: "all 0.2s ease",
                            }}
                            onClick={() => setZoomImage(imagePath)}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "scale(1.02)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                            }}
                          />
                        </div>
                      )}

                      {/* Options (if multiple choice) */}
                      {renderOptions({
                        options: resolvedOptions,
                        correctAnswer,
                        studentAnswer,
                        manualScore,
                        score: questionScore,
                      })}

                      {/* Student Answer (for essay) */}
                      {(questionType === "uraian" || assignmentType === "uraian") && (
                        <div
                          style={{
                            marginTop: 12,
                            padding: 14,
                            background: COLORS.white,
                            borderRadius: 8,
                            border: `2px solid ${COLORS.border}`,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                            <MessageSquare size={18} color={COLORS.primary} />
                            <p style={{ fontWeight: 600, color: "#1e293b", margin: 0, fontSize: 14 }}>
                              Jawaban Siswa:
                            </p>
                          </div>
                          {studentAnswer && studentAnswer.trim() ? (
                            <p
                              style={{
                                color: COLORS.gray,
                                fontSize: 14,
                                lineHeight: 1.6,
                                margin: 0,
                                whiteSpace: "pre-wrap",
                              }}
                            >
                              {studentAnswer}
                            </p>
                          ) : (
                            <p
                              style={{
                                color: COLORS.gray,
                                fontSize: 14,
                                fontStyle: "italic",
                                margin: 0,
                              }}
                            >
                              Siswa belum mengisi jawaban untuk soal ini.
                            </p>
                          )}
                        </div>
                      )}
                      
                      {/* Fallback: Show answer if no options but has answer text */}
                      {!resolvedOptions && studentAnswer && questionType !== "uraian" && assignmentType !== "uraian" && (
                        <div
                          style={{
                            marginTop: 12,
                            padding: 14,
                            background: COLORS.white,
                            borderRadius: 8,
                            border: `2px solid ${COLORS.border}`,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                            <MessageSquare size={18} color={COLORS.primary} />
                            <p style={{ fontWeight: 600, color: "#1e293b", margin: 0, fontSize: 14 }}>
                              Jawaban Siswa:
                            </p>
                          </div>
                          <p
                            style={{
                              color: COLORS.gray,
                              fontSize: 14,
                              lineHeight: 1.6,
                              margin: 0,
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {studentAnswer}
                          </p>
                        </div>
                      )}

                      {studentFileUrl && (
                        <div
                          style={{
                            marginTop: 12,
                            padding: 14,
                            background: COLORS.white,
                            borderRadius: 12,
                            border: `2px solid ${COLORS.border}`,
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <FileText size={18} color={COLORS.primary} />
                          <span style={{ fontWeight: 600, color: "#1e293b", fontSize: 14 }}>
                            Lampiran Jawaban:
                          </span>
                          <a
                            href={studentFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              color: COLORS.primary,
                              fontWeight: 600,
                              textDecoration: "none",
                              padding: "6px 12px",
                              background: COLORS.primaryLight,
                              borderRadius: 10,
                              fontSize: 13,
                            }}
                          >
                            Lihat / Unduh
                          </a>
                        </div>
                      )}

                      {/* Grading Section */}
                      {(assignmentType === "uraian" || assignmentType === "pilgan") && (
                        <div
                          style={{
                            marginTop: 16,
                            paddingTop: 16,
                            borderTop: `2px solid ${COLORS.border}`,
                          }}
                        >
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 2fr",
                              gap: 16,
                              marginBottom: 12,
                            }}
                          >
                            {/* Score Input */}
                            <div>
                              <label
                                style={{
                                  display: "block",
                                  fontWeight: 600,
                                  marginBottom: 8,
                                  color: "#1e293b",
                                  fontSize: 14,
                                }}
                              >
                                Nilai (maks {questionScore})
                              </label>
                              <input
                                type="number"
                                value={scoreInputs[q.id] ?? ""}
                                min={0}
                                max={questionScore}
                                disabled={isGraded}
                                onChange={(e) =>
                                  setScoreInputs((prev) => ({
                                    ...prev,
                                    [q.id]: parseFloat(e.target.value) || 0,
                                  }))
                                }
                                style={{
                                  width: "100%",
                                  padding: "10px 12px",
                                  border: `2px solid ${COLORS.border}`,
                                  borderRadius: 8,
                                  fontSize: 14,
                                  fontWeight: 600,
                                  background: isGraded ? "#f3f4f6" : COLORS.white,
                                  color: isGraded ? COLORS.gray : "#1e293b",
                                }}
                              />
                            </div>
                          </div>

                          {/* Feedback */}
                          <div>
                            <label
                              style={{
                                display: "block",
                                fontWeight: 600,
                                marginBottom: 8,
                                color: "#1e293b",
                                fontSize: 14,
                              }}
                            >
                              Feedback (opsional)
                            </label>
                            <textarea
                              value={feedbackInputs[q.id] ?? ""}
                              disabled={isGraded}
                              onChange={(e) =>
                                setFeedbackInputs((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              placeholder="Tulis catatan atau komentar untuk siswa..."
                              rows={3}
                              style={{
                                width: "100%",
                                padding: "10px 12px",
                                border: `2px solid ${COLORS.border}`,
                                borderRadius: 8,
                                fontSize: 14,
                                fontFamily: "inherit",
                                resize: "vertical",
                                background: isGraded ? "#f3f4f6" : COLORS.white,
                                color: isGraded ? COLORS.gray : "#1e293b",
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : fileUrl ? (
                // ✅ COURSE BERBASIS FILE - Tampilkan file submission siswa
                <div
                  style={{
                    background: "#f8fafc",
                    border: `2px solid ${COLORS.border}`,
                    borderRadius: 12,
                    padding: 24,
                    marginBottom: 20,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 20,
                      paddingBottom: 16,
                      borderBottom: `2px solid ${COLORS.border}`,
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.primary,
                        padding: 12,
                        borderRadius: 10,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <FileText size={24} color={COLORS.white} />
                    </div>
                    <div>
                      <h4
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          color: "#1e293b",
                          margin: "0 0 4px 0",
                        }}
                      >
                        File Jawaban Siswa
                      </h4>
                      <p
                        style={{
                          fontSize: 13,
                          color: COLORS.gray,
                          margin: 0,
                        }}
                      >
                        {(() => {
                          const filePath = detail.fileAnswer;
                          if (typeof filePath === "string") {
                            const fileName = filePath.split("/").pop() || "file";
                            return fileName;
                          }
                          return "File submission";
                        })()}
                      </p>
                    </div>
                  </div>

                  {/* File Display & Download */}
                  <div
                    style={{
                      background: COLORS.white,
                      borderRadius: 10,
                      padding: 16,
                      border: `2px solid ${COLORS.border}`,
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      marginBottom: 20,
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.primaryLight,
                        padding: 12,
                        borderRadius: 10,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <FileText size={20} color={COLORS.primary} />
                    </div>
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <p
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#1e293b",
                          margin: "0 0 4px 0",
                        }}
                      >
                        File Submission
                      </p>
                      <p
                        style={{
                          fontSize: 12,
                          color: COLORS.gray,
                          margin: 0,
                        }}
                      >
                        Klik tombol di bawah untuk melihat atau mengunduh file
                      </p>
                    </div>
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "10px 20px",
                        background: `linear-gradient(135deg, ${COLORS.primary} 0%, #1e40af 100%)`,
                        color: COLORS.white,
                        textDecoration: "none",
                        borderRadius: 10,
                        fontWeight: 600,
                        fontSize: 14,
                        boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
                        transition: "all 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 8px 20px rgba(37, 99, 235, 0.4)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(37, 99, 235, 0.3)";
                      }}
                    >
                      <FileText size={18} />
                      Lihat File
                    </a>
                  </div>

                  {/* Grading Section untuk File */}
                  {!isGraded && (
                    <div
                      style={{
                        marginTop: 20,
                        paddingTop: 20,
                        borderTop: `2px solid ${COLORS.border}`,
                      }}
                    >
                      <h4
                        style={{
                          fontSize: 16,
                          fontWeight: 700,
                          color: "#1e293b",
                          margin: "0 0 16px 0",
                        }}
                      >
                        Penilaian File
                      </h4>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 2fr",
                          gap: 16,
                          marginBottom: 16,
                        }}
                      >
                        {/* Score Input */}
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontWeight: 600,
                              marginBottom: 8,
                              color: "#1e293b",
                              fontSize: 14,
                            }}
                          >
                            Nilai (0 - 100)
                          </label>
                          <input
                            type="number"
                            value={scoreInputs["file"] ?? ""}
                            min={0}
                            max={100}
                            disabled={isGraded}
                            onChange={(e) =>
                              setScoreInputs((prev) => ({
                                ...prev,
                                file: parseFloat(e.target.value) || 0,
                              }))
                            }
                            style={{
                              width: "100%",
                              padding: "10px 12px",
                              border: `2px solid ${COLORS.border}`,
                              borderRadius: 8,
                              fontSize: 14,
                              fontWeight: 600,
                              background: isGraded ? "#f3f4f6" : COLORS.white,
                              color: isGraded ? COLORS.gray : "#1e293b",
                            }}
                          />
                        </div>
                      </div>

                      {/* Feedback */}
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontWeight: 600,
                            marginBottom: 8,
                            color: "#1e293b",
                            fontSize: 14,
                          }}
                        >
                          Feedback (opsional)
                        </label>
                        <textarea
                          value={feedbackInputs["file"] ?? ""}
                          disabled={isGraded}
                          onChange={(e) =>
                            setFeedbackInputs((prev) => ({
                              ...prev,
                              file: e.target.value,
                            }))
                          }
                          placeholder="Tulis catatan atau komentar untuk siswa..."
                          rows={4}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            border: `2px solid ${COLORS.border}`,
                            borderRadius: 8,
                            fontSize: 14,
                            fontFamily: "inherit",
                            resize: "vertical",
                            background: isGraded ? "#f3f4f6" : COLORS.white,
                            color: isGraded ? COLORS.gray : "#1e293b",
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Feedback yang sudah diberikan */}
                  {detail.feedback_file && (
                    <div
                      style={{
                        marginTop: 20,
                        padding: 16,
                        background: "#dcfce7",
                        borderRadius: 10,
                        border: `2px solid #86efac`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          marginBottom: 10,
                        }}
                      >
                        <MessageSquare size={18} color={COLORS.success} />
                        <p
                          style={{
                            fontWeight: 700,
                            color: COLORS.success,
                            margin: 0,
                            fontSize: 14,
                          }}
                        >
                          💬 Feedback yang sudah diberikan:
                        </p>
                      </div>
                      <p
                        style={{
                          color: "#1e293b",
                          fontSize: 14,
                          margin: 0,
                          lineHeight: 1.6,
                        }}
                      >
                        {detail.feedback_file}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: 40 }}>
                  <p style={{ color: COLORS.gray, fontSize: 16 }}>
                    Tidak ada jawaban yang dapat ditampilkan
                  </p>
                </div>
              )}

              {/* Save Button */}
              {!isGraded && (assignmentType === "uraian" || fileUrl || assignmentType === "pilgan") && (
                <button
                  onClick={handleSaveAllScores}
                  disabled={saving}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: saving ? COLORS.gray : COLORS.success,
                    color: COLORS.white,
                    border: "none",
                    borderRadius: 10,
                    padding: "14px 28px",
                    cursor: saving ? "not-allowed" : "pointer",
                    marginTop: 24,
                    fontWeight: 600,
                    fontSize: 16,
                    boxShadow: saving ? "none" : "0 4px 14px rgba(22, 163, 74, 0.3)",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!saving) {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow =
                        "0 6px 20px rgba(22, 163, 74, 0.4)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!saving) {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 14px rgba(22, 163, 74, 0.3)";
                    }
                  }}
                >
                  {saving ? (
                    <>
                      <Clock size={20} />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      Simpan Nilai & Feedback
                    </>
                  )}
                </button>
              )}

              {isGraded && (
                <div
                  style={{
                    marginTop: 24,
                    padding: 16,
                    background: "#dcfce7",
                    borderRadius: 10,
                    border: `2px solid #86efac`,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <CheckCircle size={24} color={COLORS.success} />
                  <p
                    style={{
                      margin: 0,
                      color: COLORS.success,
                      fontWeight: 600,
                      fontSize: 15,
                    }}
                  >
                    ✅ Course ini sudah dinilai dan tidak dapat diubah lagi
                  </p>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* CSS Animation for Loading Spinner */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
    </>
  );
}