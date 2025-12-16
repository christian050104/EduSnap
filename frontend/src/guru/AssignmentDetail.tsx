import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchJSON } from "../utils/api";
import { Edit2, Trash2, PlusCircle, ArrowLeft, FileText, Users } from "lucide-react";
import GuruSidebar from "./GuruSidebar";
import ProfileTopBar from "../components/ProfileTopBar";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

const COLORS = {
  primary: "#2563EB",
  gray: "#64748b",
  border: "#e5e7eb",
  bg: "#f9fafb",
  white: "#ffffff",
  success: "#16a34a",
  danger: "#dc2626",
};

interface QuestionFormData {
  questionText: string;
  questionType: string;
  options: { A?: string; B?: string; C?: string; D?: string } | null;
  correctAnswer: string | null;
  score: number;
  image?: File | null;
  imageUrl?: string | null;
}

export default function AssignmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editQuestion, setEditQuestion] = useState<any | null>(null);

  // 🔹 Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const QUESTIONS_PER_PAGE = 5;

  const [formData, setFormData] = useState<QuestionFormData>({
    questionText: "",
    questionType: "pilihan_ganda",
    options: { A: "", B: "", C: "", D: "" },
    correctAnswer: "A",
    score: 1,
  });
  const { showModal, modalElement } = useModalNotifikasi();

  // =====================
  // 🔹 Load assignment detail
  // =====================
  const loadDetail = async () => {
    try {
      setLoading(true);
      const res = await fetchJSON(`/guru/assignments/${id}`);
      if (res.success) {
        const { assignment, submissions } = res.data;
        setAssignment(assignment);
        setSubmissions(submissions || []);
      } else {
        setAssignment(null);
      }
    } catch (err) {
      console.error("❌ Gagal memuat detail course:", err);
      setAssignment(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  // =====================
  // 🔹 Tambah / Edit Soal
  // =====================
  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.questionText.trim()) {
      showModal({
        title: "Peringatan",
        message: "Pertanyaan tidak boleh kosong",
        type: "warning",
      });
      return;
    }

    // 🔹 Gunakan FormData agar bisa kirim file
    const form = new FormData();
    form.append("questionText", formData.questionText);
    form.append("questionType", formData.questionType);
    form.append("score", String(formData.score));

    if (formData.questionType === "pilihan_ganda") {
      form.append("options", JSON.stringify(formData.options));
      form.append("correctAnswer", formData.correctAnswer || "");
    }

    // 🔹 Tambahkan gambar jika ada
    if (formData.image) {
      form.append("image", formData.image);
    }

    // 🔹 Jika gambar lama dihapus (imageUrl null saat edit)
    if (!formData.imageUrl && editQuestion) {
      form.append("removeOldImage", "true");
    }

    let res;
    if (editQuestion) {
      res = await fetch(
        `http://localhost:4000/api/guru/assignments/questions/${editQuestion.id}`,
        {
          method: "PUT",
          body: form,
        }
      );
    } else {
      res = await fetch(
        `http://localhost:4000/api/guru/assignments/${id}/questions`,
        {
          method: "POST",
          body: form,
        }
      );
    }

    const data = await res.json();
    if (data.success) {
      showModal({
        title: "Berhasil",
        message: editQuestion ? "✅ Soal diperbarui!" : "✅ Soal ditambahkan!",
        type: "success",
      });
      setShowForm(false);
      setEditQuestion(null);
      resetForm();
      loadDetail();
    } else {
      showModal({
        title: "Terjadi Kesalahan",
        message: "❌ Gagal menyimpan soal!",
        type: "error",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      questionText: "",
      questionType: "pilihan_ganda",
      options: { A: "", B: "", C: "", D: "" },
      correctAnswer: "A",
      score: 1,
      image: null,
      imageUrl: null,
    });
  };

  const handleDeleteQuestion = (qid: number) => {
    showModal({
      title: "Konfirmasi",
      message: "Yakin hapus soal ini?",
      type: "warning",
      confirmText: "Hapus",
      cancelText: "Batal",
      onConfirm: async () => {
        const res = await fetchJSON(`/guru/assignments/questions/${qid}`, {
          method: "DELETE",
        });
        if (res.success) {
          showModal({
            title: "Berhasil",
            message: "🗑️ Soal berhasil dihapus!",
            type: "success",
          });
          loadDetail();
        }
      },
    });
  };

  const handleEditQuestion = (q: any) => {
    setEditQuestion(q);
    const questionText =
      q.questionText ?? q.question_text ?? q.text ?? q.pertanyaan ?? "";
    const questionType =
      q.questionType ?? q.question_type ?? assignment.type ?? "pilihan_ganda";
    const optionSource =
      q.options ??
      q.option ??
      q.answerOptions ??
      q.answer_options ??
      q.choices ??
      null;
    const parsedOptions =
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
      q.correct_answer ??
      q.answerKey ??
      q.answer_key ??
      q.correct ??
      (questionType === "pilihan_ganda" ? "A" : null);
    const scoreValue = q.score ?? q.point ?? q.points ?? q.nilai ?? 1;
    const imageUrl =
      q.imageUrl ??
      q.image_url ??
      (q.image
        ? q.image.startsWith("http")
          ? q.image
          : `http://localhost:4000${q.image.startsWith("/") ? q.image : `/${q.image}`}`
        : null);

    setFormData({
      questionText,
      questionType,
      options:
        questionType === "pilihan_ganda"
          ? parsedOptions || { A: "", B: "", C: "", D: "" }
          : null,
      correctAnswer,
      score: scoreValue || 1,
      image: null,
      imageUrl,
    });
    setShowForm(true);
  };

  const handleBack = () => {
    navigate("/guru/assignments");
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
          overflowX: "hidden",
        }}
      >
        <GuruSidebar />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            marginLeft: "var(--guru-sidebar-width, 280px)",
            transition: "margin-left 0.3s ease",
            minHeight: "100vh",
            maxWidth: "calc(100vw - var(--guru-sidebar-width, 280px))",
            overflowX: "hidden",
            boxSizing: "border-box",
          }}
        >
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <main
            style={{
              flex: 1,
              padding: 32,
              overflowY: "auto",
              overflowX: "hidden",
              width: "100%",
              maxWidth: "100%",
              boxSizing: "border-box",
            }}
          >
            <p style={{ color: COLORS.gray, fontSize: 16 }}>⏳ Memuat detail course...</p>
          </main>
        </div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
          overflowX: "hidden",
        }}
      >
        <GuruSidebar />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            marginLeft: "var(--guru-sidebar-width, 280px)",
            transition: "margin-left 0.3s ease",
            minHeight: "100vh",
            maxWidth: "calc(100vw - var(--guru-sidebar-width, 280px))",
            overflowX: "hidden",
            boxSizing: "border-box",
          }}
        >
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <main
            style={{
              flex: 1,
              padding: 32,
              overflowY: "auto",
              overflowX: "hidden",
              width: "100%",
              maxWidth: "100%",
              boxSizing: "border-box",
            }}
          >
            <p style={{ color: COLORS.gray, fontSize: 16 }}>
              ❌ Course tidak ditemukan.
            </p>
          </main>
        </div>
      </div>
    );
  }

  // 🔹 Cek apakah sudah ada siswa yang submit
  const hasSubmission = submissions && submissions.length > 0;

  // 🔹 Hitung pagination
  const totalQuestions = assignment.questions?.length || 0;
  const totalPages = Math.ceil(totalQuestions / QUESTIONS_PER_PAGE);
  const startIndex = (currentPage - 1) * QUESTIONS_PER_PAGE;
  const currentQuestions = assignment.questions?.slice(
    startIndex,
    startIndex + QUESTIONS_PER_PAGE
  );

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
          overflowX: "hidden",
        }}
      >
        <div style={{ display: "flex", flex: 1, overflowX: "hidden" }}>
          <GuruSidebar />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            marginLeft: "var(--guru-sidebar-width, 280px)",
            transition: "margin-left 0.3s ease",
            minHeight: "100vh",
            maxWidth: "calc(100vw - var(--guru-sidebar-width, 280px))",
            overflowX: "hidden",
            boxSizing: "border-box",
          }}
        >
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <main
            style={{
              flex: 1,
              padding: "32px",
              overflowY: "auto",
              overflowX: "hidden",
              width: "100%",
              maxWidth: "100%",
              boxSizing: "border-box",
            }}
          >
            {/* ===================== */}
            {/* TOMBOL KEMBALI */}
            {/* ===================== */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 24,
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
                Kembali ke Daftar Course
              </button>
            </div>

            {/* ===================== */}
            {/* HEADER CARD */}
            {/* ===================== */}
            <div
              style={{
                background: COLORS.white,
                borderRadius: 12,
                padding: 28,
                marginBottom: 24,
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: 20,
                }}
              >
                <div style={{ flex: 1 }}>
                  <h1
                    style={{
                      fontSize: 28,
                      fontWeight: 800,
                      color: COLORS.primary,
                      marginBottom: 12,
                      lineHeight: 1.3,
                    }}
                  >
                    📘 {assignment.title}
                  </h1>
                  
                  <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "6px 14px",
                        borderRadius: 20,
                        fontSize: 13,
                        fontWeight: 600,
                        background: "#eff6ff",
                        color: COLORS.primary,
                      }}
                    >
                      📂 {assignment.category?.toUpperCase() || "TUGAS"}
                    </span>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "6px 14px",
                        borderRadius: 20,
                        fontSize: 13,
                        fontWeight: 600,
                        background: "#f0fdf4",
                        color: COLORS.success,
                      }}
                    >
                      📝 {assignment.type?.replace("_", " ").toUpperCase() || "-"}
                    </span>
                  </div>

                  <p
                    style={{
                      color: COLORS.gray,
                      lineHeight: 1.7,
                      fontSize: 15,
                      marginBottom: 16,
                    }}
                  >
                    {assignment.description || "Tidak ada deskripsi."}
                  </p>

                  {assignment.fileAttachment && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        background: "#f8fafc",
                        padding: "10px 14px",
                        borderRadius: 8,
                        border: `1px solid ${COLORS.border}`,
                        width: "fit-content",
                      }}
                    >
                      <FileText size={18} color={COLORS.primary} />
                      <a
                        href={`http://localhost:4000${assignment.fileAttachment}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: COLORS.primary,
                          textDecoration: "none",
                          fontWeight: 600,
                          fontSize: 14,
                        }}
                      >
                        📎 Lihat File Lampiran
                      </a>
                    </div>
                  )}
                </div>

                <button
                  onClick={() =>
                    navigate(`/guru/assignments/${assignment.id}/submissions`)
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: COLORS.primary,
                    color: COLORS.white,
                    padding: "12px 24px",
                    borderRadius: 10,
                    border: "none",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 15,
                    boxShadow: "0 4px 14px rgba(37, 99, 235, 0.3)",
                    transition: "all 0.25s ease",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 24px rgba(37, 99, 235, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 14px rgba(37, 99, 235, 0.3)";
                  }}
                >
                  <Users size={20} />
                  Lihat Submission Siswa
                </button>
              </div>
            </div>

            {/* ===================== */}
            {/* KONTEN SOAL */}
            {/* ===================== */}
            {assignment.fileAttachment ? (
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: 12,
                  padding: 40,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  textAlign: "center",
                }}
              >
                <FileText size={64} color={COLORS.gray} style={{ margin: "0 auto 16px" }} />
                <p style={{ color: COLORS.gray, fontSize: 16, fontWeight: 600 }}>
                  📄 Course ini adalah <strong>berbasis file</strong>.
                </p>
                <p style={{ color: COLORS.gray, fontSize: 14, marginTop: 8 }}>
                  Tidak ada soal untuk ditambahkan.
                </p>
              </div>
            ) : (
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: 12,
                  padding: 28,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                }}
              >
                {/* Header Soal */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 24,
                    paddingBottom: 16,
                    borderBottom: `2px solid ${COLORS.border}`,
                  }}
                >
                  <h2
                    style={{
                      fontWeight: 700,
                      color: COLORS.primary,
                      fontSize: 22,
                      margin: 0,
                    }}
                  >
                    🧠 Daftar Soal
                    <span
                      style={{
                        marginLeft: 10,
                        fontSize: 16,
                        fontWeight: 600,
                        color: COLORS.gray,
                        background: "#f1f5f9",
                        padding: "4px 12px",
                        borderRadius: 20,
                      }}
                    >
                      {totalQuestions} Soal
                    </span>
                  </h2>
                  {!hasSubmission && (
                    <button
                      onClick={() => {
                        resetForm();
                        setFormData((prev) => ({
                          ...prev,
                          questionType: assignment.type,
                          options:
                            assignment.type === "pilihan_ganda"
                              ? { A: "", B: "", C: "", D: "" }
                              : null,
                          correctAnswer:
                            assignment.type === "pilihan_ganda" ? "A" : null,
                        }));
                        setEditQuestion(null);
                        setShowForm(true);
                      }}
                      disabled={assignment.fileAttachment}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        fontWeight: 600,
                        fontSize: 15,
                        background:
                          assignment.type === "pilihan_ganda"
                            ? COLORS.primary
                            : assignment.type === "uraian"
                            ? COLORS.success
                            : "#6b7280",
                        color: COLORS.white,
                        border: "none",
                        borderRadius: 10,
                        padding: "12px 20px",
                        cursor:
                          assignment.fileAttachment || assignment.type === "file"
                            ? "not-allowed"
                            : "pointer",
                        opacity:
                          assignment.fileAttachment || assignment.type === "file"
                            ? 0.6
                            : 1,
                        boxShadow:
                          assignment.fileAttachment || assignment.type === "file"
                            ? "none"
                            : "0 4px 14px rgba(37, 99, 235, 0.25)",
                        transition: "all 0.25s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (!assignment.fileAttachment && assignment.type !== "file") {
                          e.currentTarget.style.transform = "translateY(-2px)";
                          e.currentTarget.style.boxShadow =
                            assignment.type === "pilihan_ganda"
                              ? "0 6px 20px rgba(37, 99, 235, 0.35)"
                              : "0 6px 20px rgba(22, 163, 74, 0.35)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!assignment.fileAttachment && assignment.type !== "file") {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow =
                            "0 4px 14px rgba(37, 99, 235, 0.25)";
                        }
                      }}
                    >
                      <PlusCircle size={18} />
                      Tambah Soal{" "}
                      {assignment.type === "pilihan_ganda"
                        ? "(Pilihan Ganda)"
                        : assignment.type === "uraian"
                        ? "(Uraian)"
                        : ""}
                    </button>
                  )}
                </div>

                {/* 🔹 Daftar Soal */}
                {totalQuestions > 0 ? (
                  <>
                    <div style={{ marginBottom: 24 }}>
                      {currentQuestions.map((q: any, i: number) => {
                        const questionText =
                          q.questionText ??
                          q.question_text ??
                          q.text ??
                          q.pertanyaan ??
                          "";
                        const questionType =
                          q.questionType ??
                          q.question_type ??
                          assignment.type ??
                          formData.questionType;
                        const optionSource =
                          q.options ??
                          q.option ??
                          q.answerOptions ??
                          q.answer_options ??
                          q.choices ??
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
                          q.correct_answer ??
                          q.answerKey ??
                          q.answer_key ??
                          q.correct ??
                          null;
                        const questionScore =
                          q.score ?? q.point ?? q.points ?? q.nilai ?? 0;
                        const imagePath =
                          typeof q.image === "string" && q.image.length > 0
                            ? q.image.startsWith("http")
                              ? q.image
                              : `http://localhost:4000${
                                  q.image.startsWith("/") ? q.image : `/${q.image}`
                                }`
                            : null;

                        return (
                          <div
                            key={q.id ?? `${startIndex + i}`}
                            style={{
                              background: "#f8fafc",
                              border: `1px solid ${COLORS.border}`,
                              borderRadius: 12,
                              padding: 20,
                              marginBottom: 16,
                              transition: "all 0.2s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.boxShadow =
                                "0 6px 16px rgba(0,0,0,0.1)";
                              e.currentTarget.style.transform = "translateY(-2px)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.boxShadow = "none";
                              e.currentTarget.style.transform = "translateY(0)";
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                marginBottom: 12,
                              }}
                            >
                              <div style={{ flex: 1 }}>
                                <p
                                  style={{
                                    fontWeight: 600,
                                    fontSize: 16,
                                    color: "#1e293b",
                                    marginBottom: 8,
                                    lineHeight: 1.6,
                                  }}
                                >
                                  <span
                                    style={{
                                      display: "inline-block",
                                      background: COLORS.primary,
                                      color: COLORS.white,
                                      width: 28,
                                      height: 28,
                                      borderRadius: "50%",
                                      textAlign: "center",
                                      lineHeight: "28px",
                                      marginRight: 10,
                                      fontSize: 14,
                                    }}
                                  >
                                    {startIndex + i + 1}
                                  </span>
                                  {questionText || "-"}
                                </p>
                              </div>
                              {!hasSubmission && (
                                <div style={{ display: "flex", gap: 8 }}>
                                  <button
                                    onClick={() => handleEditQuestion(q)}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      color: COLORS.primary,
                                      cursor: "pointer",
                                      padding: 8,
                                      borderRadius: 8,
                                      transition: "all 0.2s ease",
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = "#eff6ff";
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = "none";
                                    }}
                                    title="Edit Soal"
                                  >
                                    <Edit2 size={18} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteQuestion(q.id)}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      color: COLORS.danger,
                                      cursor: "pointer",
                                      padding: 8,
                                      borderRadius: 8,
                                      transition: "all 0.2s ease",
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = "#fef2f2";
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = "none";
                                    }}
                                    title="Hapus Soal"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {imagePath && (
                              <div
                                style={{
                                  marginBottom: 12,
                                  background: COLORS.white,
                                  padding: 12,
                                  borderRadius: 8,
                                }}
                              >
                                <img
                                  src={imagePath}
                                  alt="Gambar Soal"
                                  style={{
                                    maxWidth: "100%",
                                    maxHeight: 300,
                                    borderRadius: 8,
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                                  }}
                                />
                              </div>
                            )}

                            {resolvedOptions && (
                              <ul
                                style={{
                                  listStyle: "none",
                                  padding: 0,
                                  margin: "12px 0",
                                }}
                              >
                                {Object.entries(resolvedOptions).map(
                                  ([key, val]: [string, any]) => (
                                    <li
                                      key={key}
                                      style={{
                                        padding: "10px 14px",
                                        marginBottom: 8,
                                        background:
                                          key === correctAnswer ? "#dcfce7" : COLORS.white,
                                        border: `2px solid ${
                                          key === correctAnswer ? "#86efac" : COLORS.border
                                        }`,
                                        borderRadius: 8,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        fontSize: 14,
                                        transition: "all 0.2s ease",
                                      }}
                                    >
                                      <span>
                                        <strong
                                          style={{
                                            display: "inline-block",
                                            minWidth: 24,
                                          }}
                                        >
                                          {key}.
                                        </strong>{" "}
                                        {String(val ?? "")}
                                      </span>
                                      {key === correctAnswer && (
                                        <span
                                          style={{
                                            color: COLORS.success,
                                            fontWeight: 700,
                                            fontSize: 13,
                                            background: COLORS.white,
                                            padding: "2px 10px",
                                            borderRadius: 12,
                                          }}
                                        >
                                          ✓ Benar
                                        </span>
                                      )}
                                    </li>
                                  )
                                )}
                              </ul>
                            )}

                            <div
                              style={{
                                display: "flex",
                                gap: 16,
                                marginTop: 12,
                                paddingTop: 12,
                                borderTop: `1px solid ${COLORS.border}`,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 14,
                                  fontWeight: 600,
                                  color: COLORS.primary,
                                  background: "#eff6ff",
                                  padding: "6px 12px",
                                  borderRadius: 8,
                                }}
                              >
                                📊 Skor: <strong>{questionScore}</strong>
                              </span>
                              <span
                                style={{
                                  fontSize: 14,
                                  fontWeight: 600,
                                  color: COLORS.gray,
                                  background: "#f1f5f9",
                                  padding: "6px 12px",
                                  borderRadius: 8,
                                  textTransform: "capitalize",
                                }}
                              >
                                🏷️ Tipe: {questionType?.replace("_", " ") || "–"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* 🔹 Pagination */}
                    {totalPages > 1 && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: 12,
                          marginTop: 24,
                        }}
                      >
                        <button
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(currentPage - 1)}
                          style={{
                            padding: "10px 18px",
                            borderRadius: 8,
                            border: `2px solid ${COLORS.border}`,
                            background:
                              currentPage === 1 ? "#f1f5f9" : COLORS.white,
                            cursor:
                              currentPage === 1 ? "not-allowed" : "pointer",
                            fontWeight: 600,
                            color: currentPage === 1 ? COLORS.gray : "#1e293b",
                            transition: "all 0.2s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (currentPage !== 1) {
                              e.currentTarget.style.background = "#f1f5f9";
                              e.currentTarget.style.transform = "scale(1.05)";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (currentPage !== 1) {
                              e.currentTarget.style.background = COLORS.white;
                              e.currentTarget.style.transform = "scale(1)";
                            }
                          }}
                        >
                          ⬅ Prev
                        </button>
                        <span
                          style={{
                            fontSize: 15,
                            fontWeight: 600,
                            color: "#1e293b",
                            padding: "0 12px",
                          }}
                        >
                          Halaman <strong>{currentPage}</strong> dari{" "}
                          <strong>{totalPages}</strong>
                        </span>
                        <button
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage(currentPage + 1)}
                          style={{
                            padding: "10px 18px",
                            borderRadius: 8,
                            border: `2px solid ${COLORS.border}`,
                            background:
                              currentPage === totalPages
                                ? "#f1f5f9"
                                : COLORS.white,
                            cursor:
                              currentPage === totalPages
                                ? "not-allowed"
                                : "pointer",
                            fontWeight: 600,
                            color:
                              currentPage === totalPages
                                ? COLORS.gray
                                : "#1e293b",
                            transition: "all 0.2s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (currentPage !== totalPages) {
                              e.currentTarget.style.background = "#f1f5f9";
                              e.currentTarget.style.transform = "scale(1.05)";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (currentPage !== totalPages) {
                              e.currentTarget.style.background = COLORS.white;
                              e.currentTarget.style.transform = "scale(1)";
                            }
                          }}
                        >
                          Next ➡
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div
                    style={{
                      textAlign: "center",
                      padding: 60,
                      background: "#f8fafc",
                      borderRadius: 12,
                      border: `2px dashed ${COLORS.border}`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 48,
                        marginBottom: 16,
                      }}
                    >
                      📝
                    </div>
                    <p
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: COLORS.gray,
                        marginBottom: 8,
                      }}
                    >
                      Belum ada soal untuk course ini
                    </p>
                    <p style={{ fontSize: 14, color: COLORS.gray }}>
                      Klik tombol "Tambah Soal" untuk memulai membuat soal
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 🔹 Modal Tambah/Edit Soal */}
            {showForm && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1000,
                  padding: 20,
                  backdropFilter: "blur(4px)",
                }}
                onClick={() => {
                  setShowForm(false);
                  setEditQuestion(null);
                }}
              >
                <form
                  onSubmit={handleSubmitQuestion}
                  encType="multipart/form-data"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    background: COLORS.white,
                    borderRadius: 16,
                    padding: 32,
                    width: "100%",
                    maxWidth: 650,
                    maxHeight: "90vh",
                    overflowY: "auto",
                    boxShadow: "0 25px 70px rgba(0,0,0,0.4)",
                  }}
                >
                  <h3
                    style={{
                      marginBottom: 24,
                      color: COLORS.primary,
                      fontWeight: 700,
                      fontSize: 24,
                      borderBottom: `2px solid ${COLORS.border}`,
                      paddingBottom: 12,
                    }}
                  >
                    {editQuestion ? "✏️ Edit Soal" : "🧾 Tambah Soal Baru"}
                  </h3>

                  {/* 🔸 Teks Soal */}
                  <div style={{ marginBottom: 18 }}>
                    <label
                      style={{
                        fontWeight: 600,
                        display: "block",
                        marginBottom: 8,
                        color: "#1e293b",
                        fontSize: 15,
                      }}
                    >
                      Teks Soal <span style={{ color: COLORS.danger }}>*</span>
                    </label>
                    <textarea
                      value={formData.questionText}
                      onChange={(e) =>
                        setFormData({ ...formData, questionText: e.target.value })
                      }
                      required
                      placeholder="Tulis pertanyaan di sini..."
                      style={{
                        width: "100%",
                        padding: 14,
                        borderRadius: 10,
                        border: `2px solid ${COLORS.border}`,
                        minHeight: 110,
                        fontSize: 15,
                        fontFamily: "inherit",
                        resize: "vertical",
                        transition: "border 0.2s ease",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = COLORS.primary;
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = COLORS.border;
                      }}
                    />
                  </div>

                  {/* 🔸 Upload Gambar */}
                  <div style={{ marginBottom: 18 }}>
                    <label
                      style={{
                        fontWeight: 600,
                        display: "block",
                        marginBottom: 8,
                        color: "#1e293b",
                        fontSize: 15,
                      }}
                    >
                      Gambar (opsional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        setFormData({ ...formData, image: file || null });
                      }}
                      style={{
                        width: "100%",
                        padding: 12,
                        border: `2px solid ${COLORS.border}`,
                        borderRadius: 10,
                        background: "#f9fafb",
                        fontSize: 14,
                        cursor: "pointer",
                      }}
                    />

                    {/* Preview Gambar Lama */}
                    {!formData.image && formData.imageUrl && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: 14,
                          background: "#f8fafc",
                          borderRadius: 10,
                          border: `2px solid ${COLORS.border}`,
                        }}
                      >
                        <p
                          style={{
                            color: COLORS.gray,
                            fontSize: 13,
                            marginBottom: 10,
                            fontWeight: 600,
                          }}
                        >
                          📷 Gambar saat ini:
                        </p>
                        <img
                          src={formData.imageUrl}
                          alt="Gambar Lama"
                          style={{
                            maxWidth: "100%",
                            maxHeight: 220,
                            borderRadius: 10,
                            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                            marginBottom: 10,
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, imageUrl: null })
                          }
                          style={{
                            background: COLORS.danger,
                            color: "white",
                            border: "none",
                            borderRadius: 8,
                            padding: "8px 14px",
                            cursor: "pointer",
                            fontSize: 13,
                            fontWeight: 600,
                            transition: "all 0.2s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#b91c1c";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = COLORS.danger;
                          }}
                        >
                          🗑️ Hapus Gambar
                        </button>
                      </div>
                    )}

                    {/* Preview Gambar Baru */}
                    {formData.image && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: 14,
                          background: "#f0fdf4",
                          borderRadius: 10,
                          border: "2px solid #86efac",
                        }}
                      >
                        <p
                          style={{
                            color: COLORS.success,
                            fontSize: 13,
                            marginBottom: 10,
                            fontWeight: 600,
                          }}
                        >
                          ✓ Preview gambar baru:
                        </p>
                        <img
                          src={URL.createObjectURL(formData.image)}
                          alt="Preview Soal"
                          style={{
                            maxWidth: "100%",
                            maxHeight: 220,
                            borderRadius: 10,
                            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* 🔸 Jika tipe course = Pilihan Ganda */}
                  {assignment.type === "pilihan_ganda" && formData.options && (
                    <div style={{ marginBottom: 18 }}>
                      <p
                        style={{
                          fontWeight: 600,
                          marginBottom: 12,
                          color: "#1e293b",
                          fontSize: 15,
                        }}
                      >
                        Pilihan Jawaban{" "}
                        <span style={{ color: COLORS.danger }}>*</span>
                      </p>
                      {Object.entries(formData.options).map(
                        ([key, val]: [string, any]) => (
                          <label
                            key={key}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 12,
                              marginBottom: 12,
                              padding: 12,
                              background:
                                formData.correctAnswer === key
                                  ? "#dcfce7"
                                  : "#f9fafb",
                              borderRadius: 10,
                              border: `2px solid ${
                                formData.correctAnswer === key
                                  ? "#86efac"
                                  : COLORS.border
                              }`,
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                            }}
                            onMouseEnter={(e) => {
                              if (formData.correctAnswer !== key) {
                                e.currentTarget.style.background = "#f1f5f9";
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (formData.correctAnswer !== key) {
                                e.currentTarget.style.background = "#f9fafb";
                              }
                            }}
                          >
                            <input
                              type="radio"
                              name="correct"
                              checked={formData.correctAnswer === key}
                              onChange={() =>
                                setFormData({ ...formData, correctAnswer: key })
                              }
                              style={{
                                cursor: "pointer",
                                width: 18,
                                height: 18,
                              }}
                            />
                            <input
                              type="text"
                              value={val || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  options: {
                                    ...formData.options!,
                                    [key]: e.target.value,
                                  },
                                })
                              }
                              placeholder={`Opsi ${key}`}
                              required
                              style={{
                                flex: 1,
                                padding: 10,
                                borderRadius: 8,
                                border: `1px solid ${COLORS.border}`,
                                fontSize: 14,
                              }}
                            />
                          </label>
                        )
                      )}
                      <p
                        style={{
                          fontSize: 12,
                          color: COLORS.gray,
                          marginTop: 8,
                          fontStyle: "italic",
                        }}
                      >
                        💡 Pilih radio button untuk menandai jawaban yang benar
                      </p>
                    </div>
                  )}

                  {/* 🔸 Jika tipe course = Uraian */}
                  {assignment.type === "uraian" && (
                    <div
                      style={{
                        color: COLORS.success,
                        marginBottom: 18,
                        background: "#f0fdf4",
                        padding: 14,
                        borderRadius: 10,
                        border: "2px solid #86efac",
                      }}
                    >
                      <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>
                        ✏️ Soal ini bertipe <b>uraian</b>. Siswa akan menulis
                        jawabannya secara manual.
                      </p>
                    </div>
                  )}

                  {/* 🔸 Skor Soal */}
                  <div style={{ marginBottom: 24 }}>
                    <label
                      style={{
                        fontWeight: 600,
                        display: "block",
                        marginBottom: 8,
                        color: "#1e293b",
                        fontSize: 15,
                      }}
                    >
                      Skor Soal <span style={{ color: COLORS.danger }}>*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formData.score}
                      onChange={(e) =>
                        setFormData({ ...formData, score: Number(e.target.value) })
                      }
                      style={{
                        width: "100%",
                        padding: 12,
                        borderRadius: 10,
                        border: `2px solid ${COLORS.border}`,
                        fontSize: 15,
                        transition: "border 0.2s ease",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = COLORS.primary;
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = COLORS.border;
                      }}
                    />
                  </div>

                  {/* 🔸 Tombol Aksi */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 12,
                      paddingTop: 18,
                      borderTop: `2px solid ${COLORS.border}`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditQuestion(null);
                      }}
                      style={{
                        border: `2px solid ${COLORS.border}`,
                        background: COLORS.white,
                        color: COLORS.gray,
                        padding: "12px 24px",
                        borderRadius: 10,
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: 15,
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#f1f5f9";
                        e.currentTarget.style.borderColor = COLORS.gray;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = COLORS.white;
                        e.currentTarget.style.borderColor = COLORS.border;
                      }}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      style={{
                        background: COLORS.primary,
                        color: COLORS.white,
                        border: "none",
                        padding: "12px 24px",
                        borderRadius: 10,
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: 15,
                        boxShadow: "0 4px 14px rgba(37, 99, 235, 0.3)",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow =
                          "0 8px 24px rgba(37, 99, 235, 0.4)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow =
                          "0 4px 14px rgba(37, 99, 235, 0.3)";
                      }}
                    >
                      {editQuestion ? "💾 Perbarui Soal" : "✓ Simpan Soal"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
    </>
  );
}