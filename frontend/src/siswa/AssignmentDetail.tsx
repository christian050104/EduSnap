import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import SiswaSidebar from "./SiswaSidebar";
import { fetchJSON } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import ProfileTopBar from "../components/ProfileTopBar";
import useModalNotifikasi from "../hooks/useModalNotifikasi";
import {
  ArrowLeft,
  FileText,
  Calendar,
  BookOpen,
  Upload,
  Send,
  CheckCircle,
  Eye,
  X,
  Image as ImageIcon,
  Award,
  Clock,
  Download,
  AlertCircle,
} from "lucide-react";

const COLORS = {
  primary: "#3b82f6",
  primaryDark: "#2563eb",
  primaryLight: "#eff6ff",
  gray: "#64748b",
  grayLight: "#f1f5f9",
  grayDark: "#334155",
  border: "#e2e8f0",
  bg: "#f8fafc",
  white: "#ffffff",
  success: "#10b981",
  successLight: "#d1fae5",
  danger: "#ef4444",
  warning: "#f59e0b",
  warningLight: "#fef3c7",
  text: "#1e293b",
  textLight: "#475569",
};

export default function SiswaAssignmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [assignment, setAssignment] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [questionFiles, setQuestionFiles] = useState<Record<number, File | null>>({});
  const [fileAnswer, setFileAnswer] = useState<File | null>(null); // File untuk case tanpa soal
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submissionExists, setSubmissionExists] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [submission, setSubmission] = useState<any>(null);
  const { showModal, modalElement } = useModalNotifikasi();

  const loadAssignment = async () => {
    if (!id || !user?.id) return;

    setLoading(true);
    try {
      const res = await fetchJSON(`/siswa/assignments/detail/${id}`);
      if (res.success) setAssignment(res.data);

      const check = await fetchJSON(
        `/siswa/assignments/check/${id}/${user.id}`
      );
      if (check.success && check.data?.submitted) {
        setSubmissionExists(true);
      }
    } catch (error) {
      console.error("❌ Gagal memuat course:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAssignment();
    checkSubmission();
  }, [id]);

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleFileChange = (questionId: number, file: File | null) => {
    setQuestionFiles((prev) => {
      if (!file) {
        const { [questionId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [questionId]: file };
    });
  };

  const checkSubmission = async () => {
    if (!user?.id || !id) return;
    const res = await fetchJSON(`/siswa/assignments/history/${user.id}`);
    if (res.success) {
      const found = res.data.find((s: any) => s.assignmentId === Number(id));
      if (found) setSubmission(found);
    }
  };

  const handleSubmit = async () => {
    if (!user?.id) {
      showModal({
        title: "Terjadi Kesalahan",
        message: "Data siswa tidak ditemukan!",
        type: "error",
      });
      return;
    }
    if (!assignment) return;

    const questionList = assignment.questions || [];
    const hasQuestions = questionList.length > 0;

    // Case: Tidak ada soal, hanya file attachment dari guru
    if (!hasQuestions) {
      if (!fileAnswer) {
        showModal({
          title: "Peringatan",
          message: "Harap upload file jawaban Anda!",
          type: "warning",
        });
        return;
      }
    } else {
      // Case: Ada soal
      if (assignment.type === "uraian") {
        const missing = questionList.some((q: any) => {
          const text = answers[q.id]?.trim();
          const file = questionFiles[q.id];
          return (!text || text.length === 0) && !file;
        });
        if (missing) {
          showModal({
            title: "Peringatan",
            message:
              "Harap isi jawaban uraian atau lampirkan file pendukung pada setiap soal!",
            type: "warning",
          });
          return;
        }
      } else if (assignment.type === "pilihan_ganda") {
        const missing = questionList.some((q: any) => !answers[q.id]);
        if (missing) {
          showModal({
            title: "Peringatan",
            message: "Semua jawaban pilihan ganda wajib diisi!",
            type: "warning",
          });
          return;
        }
      }
    }

    const form = new FormData();
    form.append("siswaId", String(user.id));
    form.append("assignmentId", String(id));
    
    if (hasQuestions) {
      form.append("answers", JSON.stringify(answers));

      const fileEntries = Object.entries(questionFiles).filter(([, file]) => file);
      if (fileEntries.length > 0) {
        fileEntries.forEach(([questionId, file]) => {
          if (file) {
            form.append(`questionFiles[${questionId}]`, file);
          }
        });
      }
    } else {
      // Case: Tidak ada soal, kirim file answer
      if (fileAnswer) {
        form.append("fileAnswer", fileAnswer);
      }
    }

    setSubmitting(true);
    const API_BASE_URL =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
    const res = await fetch(`${API_BASE_URL}/siswa/assignments/submit`, {
      method: "POST",
      credentials: "include",
      body: form,
    });
    const data = await res.json();
    setSubmitting(false);

    if (data.success) {
      showModal({
        title: "Berhasil",
        message: "✅ Jawaban berhasil dikirim!",
        type: "success",
      });
      setSubmissionExists(true);
      setQuestionFiles({});
      setFileAnswer(null); // Reset file answer
      checkSubmission();
    } else {
      showModal({
        title: "Terjadi Kesalahan",
        message: `❌ ${data.message}`,
        type: "error",
      });
    }
  };

  const handleBack = () => {
    navigate("/siswa/assignments");
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <SiswaSidebar />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            marginLeft: "var(--siswa-sidebar-width, 280px)",
            transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            minHeight: "100vh",
          }}
        >
          <ProfileTopBar
            settingsPath="/siswa/profile"
            profilePath="/siswa/profile"
          />
          <main
            style={{
              flex: 1,
              padding: "clamp(20px, 4vw, 40px)",
              overflowY: "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "clamp(60px, 10vw, 80px)",
                  height: "clamp(60px, 10vw, 80px)",
                  border: `4px solid ${COLORS.border}`,
                  borderTop: `4px solid ${COLORS.primary}`,
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                  margin: "0 auto 24px",
                }}
              />
              <p
                style={{
                  color: COLORS.textLight,
                  fontSize: "clamp(14px, 2vw, 18px)",
                  fontWeight: 500,
                }}
              >
                Memuat detail course...
              </p>
            </div>
          </main>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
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
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <SiswaSidebar />
        <div
          style={{
            flex: 1,
            marginLeft: "var(--siswa-sidebar-width, 280px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "clamp(20px, 4vw, 40px)",
          }}
        >
          <div
            style={{
              background: COLORS.white,
              padding: "clamp(32px, 5vw, 48px) clamp(24px, 4vw, 40px)",
              borderRadius: "clamp(16px, 3vw, 20px)",
              textAlign: "center",
              boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
              maxWidth: 480,
              width: "100%",
            }}
          >
            <div
              style={{
                width: "clamp(60px, 10vw, 80px)",
                height: "clamp(60px, 10vw, 80px)",
                background: "#fee2e2",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
              }}
            >
              <AlertCircle size={window.innerWidth <= 768 ? 28 : 40} color={COLORS.danger} />
            </div>
            <h3
              style={{
                color: COLORS.text,
                marginBottom: 12,
                fontSize: "clamp(20px, 3vw, 24px)",
                fontWeight: 700,
              }}
            >
              Course tidak ditemukan
            </h3>
            <p style={{ color: COLORS.textLight, marginBottom: 24, fontSize: "clamp(13px, 2vw, 15px)" }}>
              Course yang Anda cari tidak tersedia atau telah dihapus.
            </p>
            <button
              onClick={handleBack}
              style={{
                padding: "clamp(10px, 2vw, 12px) clamp(20px, 3vw, 28px)",
                background: COLORS.primary,
                color: COLORS.white,
                border: "none",
                borderRadius: "clamp(10px, 2vw, 12px)",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "clamp(13px, 2vw, 15px)",
                boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 8px 20px rgba(59, 130, 246, 0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(59, 130, 246, 0.3)";
              }}
            >
              Kembali ke Daftar Course
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {modalElement}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          background: COLORS.bg,
          minHeight: "100vh",
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
      {/* Zoom Image Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "clamp(12px, 3vw, 20px)",
            backdropFilter: "blur(8px)",
            animation: "fadeIn 0.2s ease-out",
          }}
        >
          <button
            onClick={() => setZoomImage(null)}
            style={{
              position: "absolute",
              top: "clamp(12px, 3vw, 24px)",
              right: "clamp(12px, 3vw, 24px)",
              background: COLORS.white,
              border: "none",
              borderRadius: "50%",
              width: "clamp(40px, 6vw, 48px)",
              height: "clamp(40px, 6vw, 48px)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.1)";
              e.currentTarget.style.background = COLORS.danger;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.background = COLORS.white;
            }}
          >
            <X size={window.innerWidth <= 768 ? 20 : 24} color={COLORS.gray} />
          </button>
          <img
            src={
              zoomImage.startsWith("http")
                ? zoomImage
                : `http://localhost:4000${zoomImage}`
            }
            alt="Zoomed"
            style={{
              maxWidth: "90%",
              maxHeight: "90%",
              borderRadius: "clamp(12px, 2vw, 16px)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <div style={{ display: "flex", flex: 1 }}>
        <SiswaSidebar />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            marginLeft: "var(--siswa-sidebar-width, 280px)",
            transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            minHeight: "100vh",
          }}
        >
          <ProfileTopBar
            settingsPath="/siswa/profile"
            profilePath="/siswa/profile"
          />
          <main
            style={{
              flex: 1,
              padding: "clamp(16px, 4vw, 32px)",
              overflowY: "auto",
            }}
          >
            {/* ✅ Container wrapper dengan max-width dan margin auto untuk centering */}
            <div
              style={{
                maxWidth: "1400px",
                width: "100%",
                margin: "0 auto",
              }}
            >
              {/* Header with Back Button */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "clamp(12px, 3vw, 20px)",
                  marginBottom: "clamp(20px, 4vw, 32px)",
                }}
              >
                <button
                  onClick={handleBack}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "clamp(8px, 2vw, 10px)",
                    background: COLORS.white,
                    color: COLORS.primary,
                    border: `2px solid ${COLORS.primary}`,
                    borderRadius: "clamp(10px, 2vw, 12px)",
                    padding: "clamp(10px, 2vw, 12px) clamp(16px, 3vw, 20px)",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: "clamp(13px, 2vw, 15px)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    boxShadow: "0 2px 8px rgba(59, 130, 246, 0.15)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = COLORS.primary;
                    e.currentTarget.style.color = COLORS.white;
                    e.currentTarget.style.transform = "translateX(-4px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = COLORS.white;
                    e.currentTarget.style.color = COLORS.primary;
                    e.currentTarget.style.transform = "translateX(0)";
                  }}
                >
                  <ArrowLeft size={window.innerWidth <= 768 ? 18 : 20} />
                  Kembali
                </button>
              </div>

              {/* Assignment Info Card */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                  borderRadius: "clamp(16px, 3vw, 20px)",
                  padding: "clamp(24px, 4vw, 36px)",
                  marginBottom: "clamp(20px, 3vw, 28px)",
                  boxShadow: "0 8px 32px rgba(59, 130, 246, 0.2)",
                  color: COLORS.white,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Decorative circles - hide on mobile */}
                <div
                  style={{
                    position: "absolute",
                    top: -50,
                    right: -50,
                    width: "clamp(100px, 15vw, 200px)",
                    height: "clamp(100px, 15vw, 200px)",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.1)",
                    display: window.innerWidth <= 768 ? "none" : "block",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: -30,
                    left: -30,
                    width: "clamp(80px, 12vw, 150px)",
                    height: "clamp(80px, 12vw, 150px)",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.08)",
                    display: window.innerWidth <= 768 ? "none" : "block",
                  }}
                />

                <div style={{ position: "relative", zIndex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "clamp(12px, 2vw, 16px)",
                      marginBottom: "clamp(16px, 3vw, 20px)",
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        background: "rgba(255,255,255,0.2)",
                        padding: "clamp(12px, 2vw, 16px)",
                        borderRadius: "clamp(12px, 2vw, 16px)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <BookOpen size={window.innerWidth <= 768 ? 24 : 32} color={COLORS.white} />
                    </div>
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <h1
                        style={{
                          fontSize: "clamp(20px, 4vw, 32px)",
                          fontWeight: 800,
                          marginBottom: 12,
                          lineHeight: 1.3,
                          textShadow: "0 2px 4px rgba(0,0,0,0.1)",
                        }}
                      >
                        {assignment.title}
                      </h1>

                      <div
                        style={{
                          display: "flex",
                          gap: "clamp(8px, 2vw, 12px)",
                          marginBottom: "clamp(12px, 2vw, 16px)",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "clamp(6px, 1.5vw, 8px) clamp(12px, 2vw, 16px)",
                            borderRadius: "clamp(18px, 3vw, 24px)",
                            fontSize: "clamp(11px, 1.5vw, 13px)",
                            fontWeight: 600,
                            background: "rgba(255,255,255,0.25)",
                            backdropFilter: "blur(10px)",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                          }}
                        >
                          <FileText size={window.innerWidth <= 768 ? 12 : 14} />
                          {assignment.category}
                        </span>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "clamp(6px, 1.5vw, 8px) clamp(12px, 2vw, 16px)",
                            borderRadius: "clamp(18px, 3vw, 24px)",
                            fontSize: "clamp(11px, 1.5vw, 13px)",
                            fontWeight: 600,
                            background: "rgba(255,255,255,0.25)",
                            backdropFilter: "blur(10px)",
                          }}
                        >
                          <Award size={window.innerWidth <= 768 ? 12 : 14} />
                          {assignment.type?.replace("_", " ")}
                        </span>
                      </div>

                      {assignment.description && (
                        <p
                          style={{
                            lineHeight: 1.8,
                            fontSize: "clamp(13px, 2vw, 15px)",
                            opacity: 0.95,
                            marginBottom: "clamp(16px, 3vw, 20px)",
                          }}
                        >
                          {assignment.description}
                        </p>
                      )}

                      <div style={{ display: "flex", gap: "clamp(12px, 3vw, 24px)", flexWrap: "wrap" }}>
                        {assignment.dueDate && (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "clamp(8px, 2vw, 10px)",
                              background: "rgba(255,255,255,0.15)",
                              padding: "clamp(8px, 2vw, 10px) clamp(12px, 2vw, 16px)",
                              borderRadius: "clamp(10px, 2vw, 12px)",
                              backdropFilter: "blur(10px)",
                            }}
                          >
                            <Clock size={window.innerWidth <= 768 ? 16 : 18} />
                            <div>
                              <div
                                style={{
                                  fontSize: "clamp(10px, 1.5vw, 11px)",
                                  opacity: 0.85,
                                  marginBottom: 2,
                                }}
                              >
                                Deadline
                              </div>
                              <div style={{ fontWeight: 700, fontSize: "clamp(12px, 2vw, 14px)" }}>
                                {new Date(assignment.dueDate).toLocaleDateString(
                                  "id-ID",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {assignment.fileAttachment && (
                          <a
                            href={`http://localhost:4000${assignment.fileAttachment}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "clamp(8px, 2vw, 10px)",
                              padding: "clamp(8px, 2vw, 10px) clamp(16px, 3vw, 20px)",
                              background: COLORS.white,
                              color: COLORS.primary,
                              borderRadius: "clamp(10px, 2vw, 12px)",
                              textDecoration: "none",
                              fontWeight: 600,
                              fontSize: "clamp(12px, 2vw, 14px)",
                              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "translateY(-2px)";
                              e.currentTarget.style.boxShadow =
                                "0 8px 20px rgba(0,0,0,0.2)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "translateY(0)";
                              e.currentTarget.style.boxShadow =
                                "0 4px 12px rgba(0,0,0,0.15)";
                            }}
                          >
                            <Download size={window.innerWidth <= 768 ? 16 : 18} />
                            Lampiran File
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submission Exists */}
              {submissionExists || submission ? (
                <div
                  style={{
                    background: COLORS.white,
                    borderRadius: "clamp(16px, 3vw, 20px)",
                    padding: "clamp(40px, 6vw, 56px) clamp(24px, 4vw, 40px)",
                    textAlign: "center",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                    border: `2px solid ${COLORS.border}`,
                  }}
                >
                  <div
                    style={{
                      background: `linear-gradient(135deg, ${COLORS.successLight} 0%, #a7f3d0 100%)`,
                      width: "clamp(80px, 12vw, 100px)",
                      height: "clamp(80px, 12vw, 100px)",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 28px",
                      boxShadow: "0 8px 24px rgba(16, 185, 129, 0.25)",
                    }}
                  >
                    <CheckCircle size={window.innerWidth <= 768 ? 36 : 50} color={COLORS.success} strokeWidth={2.5} />
                  </div>
                  <h2
                    style={{
                      color: COLORS.text,
                      fontWeight: 800,
                      fontSize: "clamp(20px, 4vw, 28px)",
                      marginBottom: 12,
                    }}
                  >
                    Course Sudah Dikerjakan! 🎉
                  </h2>
                  <p
                    style={{
                      color: COLORS.textLight,
                      fontSize: "clamp(13px, 2vw, 16px)",
                      marginBottom: 32,
                      maxWidth: 480,
                      margin: "0 auto 32px",
                      lineHeight: 1.7,
                    }}
                  >
                    Kamu sudah mengirim jawaban untuk course ini. Klik tombol di
                    bawah untuk melihat detail submission dan nilai yang kamu
                    dapatkan.
                  </p>
                  <button
                    onClick={() => {
                      if (submission?.id)
                        navigate(`/siswa/submission/${submission.id}`);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "clamp(10px, 2vw, 12px)",
                      background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                      color: COLORS.white,
                      padding: "clamp(12px, 2vw, 16px) clamp(24px, 4vw, 32px)",
                      borderRadius: "clamp(12px, 2vw, 14px)",
                      border: "none",
                      cursor: submission?.id ? "pointer" : "not-allowed",
                      fontWeight: 700,
                      fontSize: "clamp(14px, 2vw, 16px)",
                      opacity: submission?.id ? 1 : 0.5,
                      boxShadow: "0 6px 20px rgba(59, 130, 246, 0.35)",
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                    disabled={!submission?.id}
                    onMouseEnter={(e) => {
                      if (submission?.id) {
                        e.currentTarget.style.transform = "translateY(-3px)";
                        e.currentTarget.style.boxShadow =
                          "0 12px 32px rgba(59, 130, 246, 0.45)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (submission?.id) {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow =
                          "0 6px 20px rgba(59, 130, 246, 0.35)";
                      }
                    }}
                  >
                    <Eye size={window.innerWidth <= 768 ? 18 : 22} />
                    Lihat Detail Submission
                  </button>
                </div>
              ) : (
                <>
                  {/* Questions Section - Hanya tampil jika ada soal */}
                  {assignment.questions && assignment.questions.length > 0 && (
                  <div
                    style={{
                      background: COLORS.white,
                      borderRadius: "clamp(16px, 3vw, 20px)",
                      padding: "clamp(24px, 4vw, 32px)",
                      marginBottom: "clamp(20px, 3vw, 28px)",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                      border: `2px solid ${COLORS.border}`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "clamp(20px, 3vw, 28px)",
                        paddingBottom: "clamp(16px, 3vw, 20px)",
                        borderBottom: `2px solid ${COLORS.border}`,
                        flexWrap: "wrap",
                        gap: 12,
                      }}
                    >
                      <h3
                        style={{
                          color: COLORS.text,
                          fontSize: "clamp(18px, 3vw, 24px)",
                          fontWeight: 800,
                          display: "flex",
                          alignItems: "center",
                          gap: "clamp(10px, 2vw, 12px)",
                          margin: 0,
                        }}
                      >
                        <div
                          style={{
                            background: COLORS.primaryLight,
                            padding: "clamp(8px, 2vw, 12px)",
                            borderRadius: "clamp(10px, 2vw, 12px)",
                          }}
                        >
                          <BookOpen size={window.innerWidth <= 768 ? 20 : 26} color={COLORS.primary} />
                        </div>
                        Daftar Soal
                      </h3>
                      <span
                        style={{
                          fontSize: "clamp(13px, 2vw, 15px)",
                          fontWeight: 700,
                          color: COLORS.white,
                          background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                          padding: "clamp(6px, 1.5vw, 8px) clamp(16px, 3vw, 20px)",
                          borderRadius: "clamp(18px, 3vw, 24px)",
                          boxShadow: "0 4px 12px rgba(59, 130, 246, 0.25)",
                        }}
                      >
                        {assignment.questions?.length || 0} Soal
                      </span>
                    </div>

                    {assignment.questions?.map((q: any, i: number) => {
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
                        "pilihan_ganda";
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
                          key={q.id ?? `question-${i}`}
                        style={{
                          background: COLORS.bg,
                          borderRadius: "clamp(12px, 2vw, 16px)",
                          border: `2px solid ${COLORS.border}`,
                          padding: "clamp(16px, 3vw, 24px)",
                          marginBottom: "clamp(16px, 3vw, 24px)",
                          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow =
                            "0 8px 24px rgba(0,0,0,0.08)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                          e.currentTarget.style.borderColor = COLORS.primary;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = "none";
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.borderColor = COLORS.border;
                        }}
                      >
                        {/* Question Header */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "clamp(12px, 2vw, 16px)",
                            marginBottom: "clamp(16px, 3vw, 20px)",
                          }}
                        >
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                              color: COLORS.white,
                              width: "clamp(36px, 6vw, 40px)",
                              height: "clamp(36px, 6vw, 40px)",
                              borderRadius: "clamp(10px, 2vw, 12px)",
                              fontWeight: 800,
                              fontSize: "clamp(14px, 2vw, 16px)",
                              flexShrink: 0,
                              boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                            }}
                          >
                            {i + 1}
                          </span>
                          <p
                            style={{
                              fontWeight: 600,
                              fontSize: "clamp(14px, 2vw, 17px)",
                              color: COLORS.text,
                              margin: 0,
                              lineHeight: 1.7,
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
                              marginBottom: "clamp(16px, 3vw, 20px)",
                              background: COLORS.white,
                              padding: "clamp(12px, 2vw, 16px)",
                              borderRadius: "clamp(12px, 2vw, 14px)",
                              border: `1px solid ${COLORS.border}`,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 12,
                              }}
                            >
                              <ImageIcon size={window.innerWidth <= 768 ? 16 : 18} color={COLORS.primary} />
                              <p
                                style={{
                                  fontSize: "clamp(11px, 1.5vw, 13px)",
                                  color: COLORS.textLight,
                                  margin: 0,
                                  fontWeight: 600,
                                }}
                              >
                                Gambar Soal
                              </p>
                            </div>
                          <img
                            src={imagePath}
                              alt={`Soal ${i + 1}`}
                              style={{
                                maxWidth: "100%",
                                borderRadius: "clamp(8px, 2vw, 10px)",
                                cursor: "zoom-in",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              }}
                              onClick={() => setZoomImage(imagePath)}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "scale(1.02)";
                                e.currentTarget.style.boxShadow =
                                  "0 8px 20px rgba(0,0,0,0.12)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "scale(1)";
                                e.currentTarget.style.boxShadow =
                                  "0 4px 12px rgba(0,0,0,0.08)";
                              }}
                            />
                          </div>
                        )}

                        {/* Answer Input */}
                        {questionType === "pilihan_ganda" && resolvedOptions ? (
                          <div style={{ marginTop: "clamp(12px, 2vw, 16px)" }}>
                            <p
                              style={{
                                fontSize: "clamp(13px, 2vw, 15px)",
                                fontWeight: 700,
                                color: COLORS.text,
                                marginBottom: "clamp(12px, 2vw, 14px)",
                              }}
                            >
                              Pilih Jawaban:
                            </p>
                            {Object.entries(resolvedOptions).map(
                              ([key, val]) => (
                                <label
                                  key={key}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "clamp(10px, 2vw, 14px)",
                                    padding: "clamp(12px, 2vw, 14px) clamp(12px, 2vw, 16px)",
                                    marginBottom: "clamp(8px, 2vw, 10px)",
                                    background:
                                      answers[q.id] === key
                                        ? COLORS.primaryLight
                                        : COLORS.white,
                                    border: `2px solid ${
                                      answers[q.id] === key
                                        ? COLORS.primary
                                        : COLORS.border
                                    }`,
                                    borderRadius: "clamp(10px, 2vw, 12px)",
                                    cursor: "pointer",
                                    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                                  }}
                                  onMouseEnter={(e) => {
                                    if (answers[q.id] !== key) {
                                      e.currentTarget.style.background =
                                        COLORS.grayLight;
                                      e.currentTarget.style.borderColor =
                                        COLORS.gray;
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (answers[q.id] !== key) {
                                      e.currentTarget.style.background =
                                        COLORS.white;
                                      e.currentTarget.style.borderColor =
                                        COLORS.border;
                                    }
                                  }}
                                >
                                  <input
                                    type="radio"
                                    name={`q_${q.id}`}
                                    value={key}
                                    checked={answers[q.id] === key}
                                    onChange={() =>
                                      handleAnswerChange(q.id, key)
                                    }
                                    style={{
                                      cursor: "pointer",
                                      width: "clamp(18px, 3vw, 20px)",
                                      height: "clamp(18px, 3vw, 20px)",
                                      accentColor: COLORS.primary,
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontWeight: 800,
                                      fontSize: "clamp(13px, 2vw, 15px)",
                                      minWidth: "clamp(28px, 5vw, 32px)",
                                      height: "clamp(28px, 5vw, 32px)",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      borderRadius: "clamp(6px, 2vw, 8px)",
                                      background:
                                        answers[q.id] === key
                                          ? COLORS.primary
                                          : COLORS.grayLight,
                                      color:
                                        answers[q.id] === key
                                          ? COLORS.white
                                          : COLORS.gray,
                                      transition: "all 0.2s ease",
                                    }}
                                  >
                                    {key}
                                  </span>
                                  <span
                                    style={{
                                      flex: 1,
                                      fontSize: "clamp(13px, 2vw, 15px)",
                                      color: COLORS.text,
                                    }}
                                  >
                                    {String(val ?? "")}
                                  </span>
                                </label>
                              )
                            )}
                          </div>
                        ) : questionType === "uraian" ? (
                          <div style={{ marginTop: "clamp(12px, 2vw, 16px)" }}>
                            <label
                              style={{
                                display: "block",
                                fontWeight: 700,
                                marginBottom: "clamp(8px, 2vw, 10px)",
                                color: COLORS.text,
                                fontSize: "clamp(13px, 2vw, 15px)",
                              }}
                            >
                              Jawaban Uraian:
                            </label>
                            <textarea
                              rows={window.innerWidth <= 768 ? 4 : 6}
                              placeholder="Ketik jawaban lengkapmu di sini..."
                              value={answers[q.id] || ""}
                              onChange={(e) =>
                                handleAnswerChange(q.id, e.target.value)
                              }
                              style={{
                                width: "100%",
                                padding: "clamp(12px, 2vw, 16px)",
                                borderRadius: "clamp(10px, 2vw, 12px)",
                                border: `2px solid ${COLORS.border}`,
                                fontSize: "clamp(13px, 2vw, 15px)",
                                fontFamily: "inherit",
                                resize: "vertical",
                                transition: "all 0.2s ease",
                                background: COLORS.white,
                                color: COLORS.text,
                                lineHeight: 1.7,
                              }}
                              onFocus={(e) => {
                                e.currentTarget.style.borderColor =
                                  COLORS.primary;
                                e.currentTarget.style.boxShadow =
                                  "0 0 0 4px rgba(59, 130, 246, 0.1)";
                              }}
                              onBlur={(e) => {
                                e.currentTarget.style.borderColor =
                                  COLORS.border;
                                e.currentTarget.style.boxShadow = "none";
                              }}
                            />
                          </div>
                        ) : null}

                        {/* Upload File Opsional per Soal */}
                        <div
                          style={{
                            marginTop: "clamp(16px, 3vw, 24px)",
                            padding: "clamp(14px, 2.5vw, 20px)",
                            background: `linear-gradient(135deg, ${COLORS.primaryLight} 0%, #dbeafe 100%)`,
                            borderRadius: "clamp(12px, 2vw, 16px)",
                            border: `2px dashed ${COLORS.primary}`,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "clamp(10px, 2vw, 12px)",
                              marginBottom: "clamp(10px, 2vw, 14px)",
                              flexWrap: "wrap",
                            }}
                          >
                            <div
                              style={{
                                background: COLORS.white,
                                padding: "clamp(8px, 2vw, 10px)",
                                borderRadius: "clamp(8px, 2vw, 10px)",
                              }}
                            >
                              <Upload size={window.innerWidth <= 768 ? 20 : 24} color={COLORS.primary} />
                            </div>
                            <div>
                              <label
                                style={{
                                  fontWeight: 700,
                                  color: COLORS.text,
                                  fontSize: "clamp(13px, 2vw, 15px)",
                                  display: "block",
                                  marginBottom: 2,
                                }}
                              >
                                Upload File Jawaban (Opsional)
                              </label>
                              <p
                                style={{
                                  fontSize: "clamp(11px, 1.5vw, 13px)",
                                  color: COLORS.textLight,
                                  margin: 0,
                                }}
                              >
                                Lampirkan file pendukung jika diperlukan. Format: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                              </p>
                            </div>
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.jpg,.png"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              handleFileChange(q.id, file);
                            }}
                            style={{
                              width: "100%",
                              padding: "clamp(12px, 2vw, 14px)",
                              border: `2px solid ${COLORS.white}`,
                              borderRadius: "clamp(8px, 2vw, 10px)",
                              background: COLORS.white,
                              fontSize: "clamp(12px, 2vw, 14px)",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                            }}
                          />
                          {questionFiles[q.id] && (
                            <div
                              style={{
                                marginTop: "clamp(10px, 2vw, 14px)",
                                padding: "clamp(10px, 2vw, 12px) clamp(12px, 2vw, 16px)",
                                background: COLORS.successLight,
                                borderRadius: "clamp(8px, 2vw, 10px)",
                                display: "flex",
                                alignItems: "center",
                                gap: "clamp(8px, 2vw, 10px)",
                                border: `1px solid ${COLORS.success}`,
                                flexWrap: "wrap",
                              }}
                            >
                              <CheckCircle size={window.innerWidth <= 768 ? 18 : 20} color={COLORS.success} />
                              <span
                                style={{
                                  fontSize: "clamp(12px, 2vw, 14px)",
                                  color: COLORS.success,
                                  fontWeight: 600,
                                  wordBreak: "break-word",
                                }}
                              >
                                File terpilih: {questionFiles[q.id]?.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleFileChange(q.id, null)}
                                style={{
                                  marginLeft: "auto",
                                  background: "transparent",
                                  border: "none",
                                  color: COLORS.danger,
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  padding: "4px 8px",
                                }}
                              >
                                Hapus
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                    })}
                  </div>
                  )}

                  {/* Form Upload File untuk case tanpa soal */}
                  {(!assignment.questions || assignment.questions.length === 0) && (
                    <div
                      style={{
                        background: COLORS.white,
                        borderRadius: "clamp(16px, 3vw, 20px)",
                        padding: "clamp(24px, 4vw, 32px)",
                        marginBottom: "clamp(20px, 3vw, 28px)",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                        border: `2px solid ${COLORS.border}`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "clamp(10px, 2vw, 12px)",
                          marginBottom: "clamp(20px, 3vw, 24px)",
                        }}
                      >
                        <div
                          style={{
                            background: COLORS.primaryLight,
                            padding: "clamp(8px, 2vw, 12px)",
                            borderRadius: "clamp(10px, 2vw, 12px)",
                          }}
                        >
                          <Upload size={window.innerWidth <= 768 ? 20 : 26} color={COLORS.primary} />
                        </div>
                        <h3
                          style={{
                            color: COLORS.text,
                            fontSize: "clamp(18px, 3vw, 24px)",
                            fontWeight: 800,
                            margin: 0,
                          }}
                        >
                          Upload File Jawaban
                        </h3>
                      </div>

                      <div
                        style={{
                          background: COLORS.bg,
                          borderRadius: "clamp(12px, 2vw, 16px)",
                          border: `2px solid ${COLORS.border}`,
                          padding: "clamp(16px, 3vw, 24px)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "clamp(12px, 2vw, 16px)",
                            marginBottom: "clamp(16px, 3vw, 20px)",
                          }}
                        >
                          <div
                            style={{
                              background: COLORS.primaryLight,
                              padding: "clamp(12px, 2vw, 16px)",
                              borderRadius: "clamp(10px, 2vw, 12px)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Upload size={window.innerWidth <= 768 ? 20 : 24} color={COLORS.primary} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <label
                              style={{
                                fontWeight: 700,
                                color: COLORS.text,
                                fontSize: "clamp(13px, 2vw, 15px)",
                                display: "block",
                                marginBottom: 2,
                              }}
                            >
                              Upload File Jawaban Anda
                            </label>
                            <p
                              style={{
                                fontSize: "clamp(11px, 1.5vw, 13px)",
                                color: COLORS.textLight,
                                margin: 0,
                              }}
                            >
                              Upload file jawaban untuk course ini. Format: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                            </p>
                          </div>
                        </div>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.jpg,.png"
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null;
                            setFileAnswer(file);
                          }}
                          style={{
                            width: "100%",
                            padding: "clamp(12px, 2vw, 14px)",
                            border: `2px solid ${COLORS.border}`,
                            borderRadius: "clamp(8px, 2vw, 10px)",
                            background: COLORS.white,
                            fontSize: "clamp(12px, 2vw, 14px)",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                          }}
                        />
                        {fileAnswer && (
                          <div
                            style={{
                              marginTop: "clamp(10px, 2vw, 14px)",
                              padding: "clamp(10px, 2vw, 12px) clamp(12px, 2vw, 16px)",
                              background: COLORS.successLight,
                              borderRadius: "clamp(8px, 2vw, 10px)",
                              display: "flex",
                              alignItems: "center",
                              gap: "clamp(8px, 2vw, 10px)",
                              border: `1px solid ${COLORS.success}`,
                              flexWrap: "wrap",
                            }}
                          >
                            <CheckCircle size={window.innerWidth <= 768 ? 18 : 20} color={COLORS.success} />
                            <span
                              style={{
                                fontSize: "clamp(12px, 2vw, 14px)",
                                color: COLORS.success,
                                fontWeight: 600,
                                wordBreak: "break-word",
                                flex: 1,
                              }}
                            >
                              File terpilih: {fileAnswer.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => setFileAnswer(null)}
                              style={{
                                background: "transparent",
                                border: "none",
                                color: COLORS.danger,
                                fontWeight: 600,
                                cursor: "pointer",
                                padding: "4px 8px",
                              }}
                            >
                              Hapus
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div
                    style={{
                      marginTop: "clamp(28px, 4vw, 36px)",
                      paddingTop: "clamp(20px, 3vw, 28px)",
                      borderTop: `2px solid ${COLORS.border}`,
                      display: "flex",
                      justifyContent: "flex-end",
                    }}
                  >
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "clamp(10px, 2vw, 12px)",
                        background: submitting
                          ? COLORS.gray
                          : `linear-gradient(135deg, ${COLORS.success} 0%, #059669 100%)`,
                        color: COLORS.white,
                        padding: "clamp(12px, 2vw, 16px) clamp(24px, 4vw, 36px)",
                        borderRadius: "clamp(12px, 2vw, 14px)",
                        border: "none",
                        cursor: submitting ? "not-allowed" : "pointer",
                        fontWeight: 700,
                        fontSize: "clamp(14px, 2vw, 17px)",
                        opacity: submitting ? 0.7 : 1,
                        boxShadow: submitting
                          ? "none"
                          : "0 6px 20px rgba(16, 185, 129, 0.35)",
                        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        width: window.innerWidth <= 768 ? "100%" : "auto",
                        justifyContent: "center",
                      }}
                      onMouseEnter={(e) => {
                        if (!submitting) {
                          e.currentTarget.style.transform = "translateY(-3px)";
                          e.currentTarget.style.boxShadow =
                            "0 12px 32px rgba(16, 185, 129, 0.45)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!submitting) {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow =
                            "0 6px 20px rgba(16, 185, 129, 0.35)";
                        }
                      }}
                    >
                      {submitting ? (
                        <>
                          <div
                            style={{
                              width: "clamp(18px, 3vw, 20px)",
                              height: "clamp(18px, 3vw, 20px)",
                              border: "3px solid rgba(255,255,255,0.3)",
                              borderTop: "3px solid white",
                              borderRadius: "50%",
                              animation: "spin 1s linear infinite",
                            }}
                          />
                          Mengirim Jawaban...
                        </>
                      ) : (
                        <>
                          <Send size={window.innerWidth <= 768 ? 18 : 22} />
                          Kirim Jawaban
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </main>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          :root {
            --siswa-sidebar-width: 70px !important;
          }
        }
      `}</style>
    </div>
    </>
  );
}