import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import SiswaSidebar from "./SiswaSidebar";
import { fetchJSON } from "../utils/api";
import ProfileTopBar from "../components/ProfileTopBar";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  MessageSquare,
  FileText,
  Download,
  Image as ImageIcon,
  X,
  Calendar,
  BookOpen,
  AlertCircle,
  Target,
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
  dangerLight: "#fee2e2",
  warning: "#f59e0b",
  warningLight: "#fef3c7",
  text: "#1e293b",
  textLight: "#475569",
};

export default function SiswaSubmissionDetail() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const loadDetail = async () => {
    setLoading(true);
    const res = await fetchJSON(`/siswa/assignments/submission/${submissionId}`);
    if (res.success) setDetail(res.data);
    setLoading(false);
  };

  useEffect(() => {
    loadDetail();
  }, [submissionId]);

  const handleBack = () => {
    navigate(-1);
  };

  // Loading State
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <SiswaSidebar />
        <div
          style={{
            flex: 1,
            marginLeft: "var(--siswa-sidebar-width, 280px)",
            display: "flex",
            flexDirection: "column",
            transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <ProfileTopBar
            settingsPath="/siswa/profile"
            profilePath="/siswa/profile"
          />
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "clamp(20px, 4vw, 40px)",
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
                Memuat detail submission...
              </p>
            </div>
          </div>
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

  if (!detail) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
                background: COLORS.dangerLight,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
              }}
            >
              <AlertCircle size={window.innerWidth <= 768 ? 32 : 40} color={COLORS.danger} />
            </div>
            <h3
              style={{
                color: COLORS.text,
                marginBottom: 12,
                fontSize: "clamp(20px, 3vw, 24px)",
                fontWeight: 700,
              }}
            >
              Submission tidak ditemukan
            </h3>
            <p
              style={{
                color: COLORS.textLight,
                marginBottom: 24,
                fontSize: "clamp(13px, 2vw, 15px)",
              }}
            >
              Data submission yang Anda cari tidak tersedia atau telah dihapus.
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
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  const assignment = detail.assignment;
  const questions = detail.assignment?.questions || [];
  const answers = detail.answers || [];

  const getAnswerFor = (qid: number) =>
    answers.find((a: any) => a.questionId === qid);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: COLORS.bg,
        minHeight: "100vh",
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
            src={zoomImage}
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
                  flexWrap: "wrap",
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
                <div>
                  <h1
                    style={{
                      color: COLORS.text,
                      fontSize: "clamp(24px, 4vw, 32px)",
                      fontWeight: 800,
                      margin: 0,
                    }}
                  >
                    📄 Detail Submission
                  </h1>
                  <p
                    style={{
                      color: COLORS.textLight,
                      fontSize: "clamp(13px, 2vw, 16px)",
                      margin: "6px 0 0 0",
                    }}
                  >
                    Lihat hasil pengerjaan dan penilaian course Anda
                  </p>
                </div>
              </div>

              {/* Info Card - Enhanced Design */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                  borderRadius: "clamp(16px, 3vw, 24px)",
                  padding: "clamp(24px, 4vw, 36px)",
                  marginBottom: "clamp(24px, 4vw, 32px)",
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
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                      gap: "clamp(16px, 3vw, 24px)",
                      marginBottom: "clamp(20px, 3vw, 28px)",
                    }}
                  >
                    {/* Course */}
                    <div
                      style={{
                        background: "rgba(255,255,255,0.15)",
                        borderRadius: "clamp(12px, 2vw, 16px)",
                        padding: "clamp(16px, 3vw, 20px)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <div
                        style={{ display: "flex", alignItems: "center", gap: "clamp(10px, 2vw, 12px)" }}
                      >
                        <div
                          style={{
                            background: "rgba(255,255,255,0.25)",
                            padding: "clamp(10px, 2vw, 12px)",
                            borderRadius: "clamp(10px, 2vw, 12px)",
                          }}
                        >
                          <BookOpen size={window.innerWidth <= 768 ? 20 : 24} color={COLORS.white} />
                        </div>
                        <div>
                          <p
                            style={{
                              fontSize: "clamp(11px, 1.5vw, 12px)",
                              margin: 0,
                              fontWeight: 600,
                              opacity: 0.9,
                              marginBottom: 4,
                            }}
                          >
                            Nama Course
                          </p>
                          <p
                            style={{
                              fontSize: "clamp(14px, 2vw, 16px)",
                              fontWeight: 700,
                              margin: 0,
                            }}
                          >
                            {assignment?.title || "-"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Tipe */}
                    <div
                      style={{
                        background: "rgba(255,255,255,0.15)",
                        borderRadius: "clamp(12px, 2vw, 16px)",
                        padding: "clamp(16px, 3vw, 20px)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <div
                        style={{ display: "flex", alignItems: "center", gap: "clamp(10px, 2vw, 12px)" }}
                      >
                        <div
                          style={{
                            background: "rgba(255,255,255,0.25)",
                            padding: "clamp(10px, 2vw, 12px)",
                            borderRadius: "clamp(10px, 2vw, 12px)",
                          }}
                        >
                          <FileText size={window.innerWidth <= 768 ? 20 : 24} color={COLORS.white} />
                        </div>
                        <div>
                          <p
                            style={{
                              fontSize: "clamp(11px, 1.5vw, 12px)",
                              margin: 0,
                              fontWeight: 600,
                              opacity: 0.9,
                              marginBottom: 4,
                            }}
                          >
                            Tipe Soal
                          </p>
                          <p
                            style={{
                              fontSize: "clamp(14px, 2vw, 16px)",
                              fontWeight: 700,
                              margin: 0,
                            }}
                          >
                            {assignment?.type?.replace("_", " ").toUpperCase() ||
                              "-"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Tanggal Submit */}
                    <div
                      style={{
                        background: "rgba(255,255,255,0.15)",
                        borderRadius: "clamp(12px, 2vw, 16px)",
                        padding: "clamp(16px, 3vw, 20px)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <div
                        style={{ display: "flex", alignItems: "center", gap: "clamp(10px, 2vw, 12px)" }}
                      >
                        <div
                          style={{
                            background: "rgba(255,255,255,0.25)",
                            padding: "clamp(10px, 2vw, 12px)",
                            borderRadius: "clamp(10px, 2vw, 12px)",
                          }}
                        >
                          <Calendar size={window.innerWidth <= 768 ? 20 : 24} color={COLORS.white} />
                        </div>
                        <div>
                          <p
                            style={{
                              fontSize: "clamp(11px, 1.5vw, 12px)",
                              margin: 0,
                              fontWeight: 600,
                              opacity: 0.9,
                              marginBottom: 4,
                            }}
                          >
                            Dikumpulkan
                          </p>
                          <p
                            style={{
                              fontSize: "clamp(14px, 2vw, 16px)",
                              fontWeight: 700,
                              margin: 0,
                            }}
                          >
                            {new Date(detail.submittedAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status & Score */}
                  <div
                    style={{
                      display: "flex",
                      gap: "clamp(20px, 4vw, 32px)",
                      paddingTop: "clamp(16px, 3vw, 24px)",
                      borderTop: "2px solid rgba(255,255,255,0.2)",
                      flexWrap: "wrap",
                    }}
                  >
                    {/* Status */}
                    <div>
                      <p
                        style={{
                          fontSize: "clamp(12px, 1.5vw, 13px)",
                          margin: "0 0 10px 0",
                          fontWeight: 600,
                          opacity: 0.9,
                        }}
                      >
                        Status Penilaian
                      </p>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "clamp(6px, 1.5vw, 8px)",
                          padding: "clamp(8px, 2vw, 10px) clamp(16px, 3vw, 20px)",
                          borderRadius: "clamp(18px, 3vw, 24px)",
                          fontSize: "clamp(13px, 2vw, 15px)",
                          fontWeight: 700,
                          background:
                            detail.status === "dinilai"
                              ? COLORS.white
                              : "rgba(255,255,255,0.25)",
                          color:
                            detail.status === "dinilai"
                              ? COLORS.success
                              : COLORS.white,
                          boxShadow:
                            detail.status === "dinilai"
                              ? "0 4px 12px rgba(0,0,0,0.15)"
                              : "none",
                        }}
                      >
                        {detail.status === "dinilai" ? (
                          <>
                            <CheckCircle size={window.innerWidth <= 768 ? 16 : 20} />
                            Sudah Dinilai
                          </>
                        ) : (
                          <>
                            <Clock size={window.innerWidth <= 768 ? 16 : 20} />
                            Menunggu Penilaian
                          </>
                        )}
                      </span>
                    </div>

                    {/* Nilai */}
                    <div>
                      <p
                        style={{
                          fontSize: "clamp(12px, 1.5vw, 13px)",
                          margin: "0 0 10px 0",
                          fontWeight: 600,
                          opacity: 0.9,
                        }}
                      >
                        Nilai Akhir
                      </p>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "baseline",
                          gap: 10,
                        }}
                      >
                        <span
                          style={{
                            fontSize: "clamp(32px, 6vw, 40px)",
                            fontWeight: 800,
                            lineHeight: 1,
                          }}
                        >
                          {detail.score?.toFixed(1) ?? "0.0"}
                        </span>
                        <span style={{ fontSize: "clamp(16px, 3vw, 20px)", opacity: 0.9 }}>/ 100</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Questions & Answers */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: "clamp(16px, 3vw, 20px)",
                  padding: "clamp(24px, 4vw, 32px)",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                  border: `2px solid ${COLORS.border}`,
                  marginBottom: "clamp(24px, 4vw, 32px)",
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
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "clamp(10px, 2vw, 12px)",
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.primaryLight,
                        padding: "clamp(10px, 2vw, 12px)",
                        borderRadius: "clamp(10px, 2vw, 12px)",
                      }}
                    >
                      <FileText
                        size={window.innerWidth <= 768 ? 22 : 28}
                        color={COLORS.primary}
                        strokeWidth={2.5}
                      />
                    </div>
                    <h3
                      style={{
                        fontSize: "clamp(18px, 3vw, 24px)",
                        fontWeight: 800,
                        color: COLORS.text,
                        margin: 0,
                      }}
                    >
                      Jawaban & Penilaian
                    </h3>
                  </div>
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
                    {questions.length} Soal
                  </span>
                </div>

                {questions.map((q: any, i: number) => {
                  const ans = getAnswerFor(q.id);
                  const questionText =
                    q.questionText ??
                    q.question_text ??
                    q.text ??
                    q.pertanyaan ??
                    "";
                  const questionType =
                    q.questionType ??
                    q.question_type ??
                    assignment?.type ??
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
                  const correctAnswer =
                    q.correctAnswer ??
                    q.correct_answer ??
                    q.answerKey ??
                    q.answer_key ??
                    q.correct ??
                    null;
                  const studentAnswerFile =
                    ans?.file ??
                    ans?.fileUrl ??
                    ans?.file_url ??
                    ans?.answerFile ??
                    ans?.answer_file ??
                    ans?.filePath ??
                    ans?.file_path ??
                    null;
                  const answerFileUrl =
                    typeof studentAnswerFile === "string" && studentAnswerFile.length > 0
                      ? studentAnswerFile.startsWith("http")
                        ? studentAnswerFile
                        : `http://localhost:4000${
                            studentAnswerFile.startsWith("/")
                              ? studentAnswerFile
                              : `/${studentAnswerFile}`
                          }`
                      : null;
                  const questionScore = q.score ?? q.point ?? q.points ?? 0;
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
                      key={q.id}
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
                            alt={`Gambar soal ${i + 1}`}
                            style={{
                              maxWidth: "100%",
                              borderRadius: "clamp(8px, 2vw, 10px)",
                              cursor: "zoom-in",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                              transition:
                                "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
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

                      {/* Options (Multiple Choice) */}
                      {questionType === "pilihan_ganda" && resolvedOptions && (
                        <div style={{ marginBottom: "clamp(16px, 3vw, 20px)" }}>
                          <p
                            style={{
                              fontSize: "clamp(13px, 2vw, 15px)",
                              fontWeight: 700,
                              color: COLORS.text,
                              marginBottom: "clamp(12px, 2vw, 14px)",
                            }}
                          >
                            Pilihan Jawaban:
                          </p>
                          {Object.entries(resolvedOptions).map(([key, val]) => {
                            const optionCorrect = correctAnswer === key;
                            const isChosen = ans?.answerText === key;
                            const chosenCorrect = isChosen && optionCorrect;
                            const chosenWrong = isChosen && !optionCorrect;

                            return (
                              <div
                                key={key}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "clamp(10px, 2vw, 14px)",
                                  padding: "clamp(12px, 2vw, 14px) clamp(12px, 2vw, 16px)",
                                  borderRadius: "clamp(10px, 2vw, 12px)",
                                  marginBottom: "clamp(8px, 2vw, 10px)",
                                  background: chosenCorrect
                                    ? COLORS.successLight
                                    : chosenWrong
                                    ? COLORS.dangerLight
                                    : optionCorrect
                                    ? COLORS.successLight
                                    : COLORS.white,
                                  border: `2px solid ${
                                    chosenCorrect
                                      ? COLORS.success
                                      : chosenWrong
                                      ? COLORS.danger
                                      : optionCorrect
                                      ? COLORS.success
                                      : COLORS.border
                                  }`,
                                  transition: "all 0.2s ease",
                                  flexWrap: "wrap",
                                }}
                              >
                                <span
                                  style={{
                                    fontWeight: 800,
                                    fontSize: "clamp(13px, 2vw, 15px)",
                                    minWidth: "clamp(28px, 5vw, 32px)",
                                    height: "clamp(28px, 5vw, 32px)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: "clamp(6px, 1.5vw, 8px)",
                                      background: chosenCorrect
                                      ? COLORS.success
                                        : chosenWrong
                                      ? COLORS.danger
                                        : optionCorrect
                                        ? COLORS.success
                                        : COLORS.grayLight,
                                      color:
                                        chosenCorrect || chosenWrong || optionCorrect
                                      ? COLORS.white
                                      : COLORS.gray,
                                  }}
                                >
                                  {key}
                                </span>
                                <span
                                  style={{
                                    flex: 1,
                                    fontSize: "clamp(13px, 2vw, 15px)",
                                    color: COLORS.text,
                                    minWidth: "120px",
                                  }}
                                >
                                  {String(val)}
                                </span>
                                {optionCorrect && (
                                  <span
                                    style={{
                                      color: COLORS.success,
                                      fontWeight: 700,
                                      fontSize: "clamp(11px, 1.5vw, 12px)",
                                      background: COLORS.white,
                                      padding: "clamp(4px, 1vw, 6px) clamp(10px, 2vw, 12px)",
                                      borderRadius: "clamp(12px, 2vw, 16px)",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                  >
                                    <CheckCircle size={window.innerWidth <= 768 ? 12 : 14} />
                                    Kunci Jawaban
                                  </span>
                                )}
                                {chosenWrong && (
                                  <span
                                    style={{
                                      color: COLORS.danger,
                                      fontWeight: 700,
                                      fontSize: "clamp(11px, 1.5vw, 12px)",
                                      background: COLORS.white,
                                      padding: "clamp(4px, 1vw, 6px) clamp(10px, 2vw, 12px)",
                                      borderRadius: "clamp(12px, 2vw, 16px)",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                  >
                                    <XCircle size={window.innerWidth <= 768 ? 12 : 14} />
                                    Jawabanmu
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Essay Answer */}
                      {questionType !== "pilihan_ganda" && (
                        <div
                          style={{
                            marginTop: "clamp(12px, 2vw, 16px)",
                            padding: "clamp(16px, 3vw, 20px)",
                            background: COLORS.white,
                            borderRadius: "clamp(12px, 2vw, 14px)",
                            border: `2px solid ${COLORS.border}`,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              marginBottom: 12,
                            }}
                          >
                            <MessageSquare size={window.innerWidth <= 768 ? 18 : 20} color={COLORS.primary} />
                            <p
                              style={{
                                fontWeight: 700,
                                color: COLORS.text,
                                margin: 0,
                                fontSize: "clamp(13px, 2vw, 15px)",
                              }}
                            >
                              Jawabanmu:
                            </p>
                          </div>
                          {questionType === "uraian" ? (
                            <p
                              style={{
                                color: COLORS.textLight,
                                fontSize: "clamp(13px, 2vw, 15px)",
                                lineHeight: 1.7,
                                margin: 0,
                                whiteSpace: "pre-wrap",
                              }}
                            >
                              {ans?.answerText || "-"}
                            </p>
                          ) : (
                            <p
                              style={{
                                color: COLORS.textLight,
                                fontSize: "clamp(13px, 2vw, 15px)",
                                lineHeight: 1.7,
                                margin: 0,
                              }}
                            >
                              {ans?.answerText || "-"}
                            </p>
                          )}
                        </div>
                      )}

                      {answerFileUrl && (
                        <div
                          style={{
                            marginTop: "clamp(12px, 2vw, 16px)",
                            padding: "clamp(14px, 2.5vw, 18px)",
                            background: COLORS.white,
                            borderRadius: "clamp(12px, 2vw, 16px)",
                            border: `2px solid ${COLORS.border}`,
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <FileText size={window.innerWidth <= 768 ? 18 : 20} color={COLORS.primary} />
                          <span
                            style={{
                              fontWeight: 600,
                              color: COLORS.text,
                              fontSize: "clamp(13px, 2vw, 15px)",
                            }}
                          >
                            Lampiran Jawaban:
                          </span>
                          <a
                            href={answerFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              color: COLORS.primary,
                              fontWeight: 600,
                              textDecoration: "none",
                              fontSize: "clamp(12px, 2vw, 14px)",
                              padding: "6px 12px",
                              background: COLORS.primaryLight,
                              borderRadius: 10,
                            }}
                          >
                            Lihat / Unduh
                          </a>
                        </div>
                      )}

                      {/* Score & Feedback */}
                      <div
                        style={{
                          marginTop: "clamp(16px, 3vw, 20px)",
                          paddingTop: "clamp(16px, 3vw, 20px)",
                          borderTop: `2px solid ${COLORS.border}`,
                          display: "flex",
                          gap: "clamp(16px, 3vw, 24px)",
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        {/* Score */}
                        <div
                          style={{
                            background: COLORS.primaryLight,
                            padding: "clamp(10px, 2vw, 12px) clamp(16px, 3vw, 20px)",
                            borderRadius: "clamp(10px, 2vw, 12px)",
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
                          <Award size={window.innerWidth <= 768 ? 18 : 20} color={COLORS.primary} />
                          <span
                            style={{
                              fontSize: "clamp(13px, 2vw, 15px)",
                              fontWeight: 700,
                              color: COLORS.text,
                            }}
                          >
                            Nilai:{" "}
                            <span
                              style={{
                                color:
                                  (ans?.manualScore ?? 0) >= questionScore * 0.8
                                    ? COLORS.success
                                    : (ans?.manualScore ?? 0) >=
                                      questionScore * 0.6
                                    ? COLORS.warning
                                    : COLORS.danger,
                                fontSize: "clamp(16px, 2.5vw, 18px)",
                              }}
                            >
                              {ans?.manualScore ?? 0}
                            </span>{" "}
                            / {questionScore}
                          </span>
                        </div>
                      </div>

                      {/* Feedback */}
                      {ans?.feedback && (
                        <div
                          style={{
                            marginTop: "clamp(12px, 2vw, 16px)",
                            padding: "clamp(16px, 3vw, 20px)",
                            background: COLORS.successLight,
                            borderRadius: "clamp(12px, 2vw, 14px)",
                            border: `2px solid ${COLORS.success}`,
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
                            <MessageSquare size={window.innerWidth <= 768 ? 16 : 18} color={COLORS.success} />
                            <p
                              style={{
                                fontWeight: 700,
                                color: COLORS.success,
                                margin: 0,
                                fontSize: "clamp(13px, 2vw, 15px)",
                              }}
                            >
                              💬 Feedback Guru:
                            </p>
                          </div>
                          <p
                            style={{
                              color: COLORS.text,
                              fontSize: "clamp(13px, 2vw, 15px)",
                              fontStyle: "italic",
                              margin: 0,
                              lineHeight: 1.7,
                            }}
                          >
                            {ans.feedback}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* File Answer - Untuk course berbasis file */}
              {detail.fileAnswer && questions.length === 0 && (
                <div
                  style={{
                    background: COLORS.white,
                    borderRadius: "clamp(16px, 3vw, 20px)",
                    padding: "clamp(24px, 4vw, 32px)",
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
                      paddingBottom: "clamp(16px, 3vw, 20px)",
                      borderBottom: `2px solid ${COLORS.border}`,
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.primaryLight,
                        padding: "clamp(10px, 2vw, 12px)",
                        borderRadius: "clamp(10px, 2vw, 12px)",
                      }}
                    >
                      <FileText
                        size={window.innerWidth <= 768 ? 22 : 28}
                        color={COLORS.primary}
                        strokeWidth={2.5}
                      />
                    </div>
                    <h3
                      style={{
                        fontSize: "clamp(18px, 3vw, 24px)",
                        fontWeight: 800,
                        color: COLORS.text,
                        margin: 0,
                      }}
                    >
                      File Jawaban Saya
                    </h3>
                  </div>

                  {/* File Display */}
                  <div
                    style={{
                      background: COLORS.bg,
                      borderRadius: "clamp(12px, 2vw, 16px)",
                      padding: "clamp(20px, 3vw, 24px)",
                      border: `2px solid ${COLORS.border}`,
                      display: "flex",
                      alignItems: "center",
                      gap: "clamp(12px, 2vw, 16px)",
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.primary,
                        padding: "clamp(12px, 2vw, 16px)",
                        borderRadius: "clamp(12px, 2vw, 14px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <FileText size={window.innerWidth <= 768 ? 24 : 32} color={COLORS.white} />
                    </div>
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <p
                        style={{
                          fontSize: "clamp(13px, 2vw, 15px)",
                          fontWeight: 700,
                          color: COLORS.text,
                          margin: "0 0 6px 0",
                        }}
                      >
                        File Jawaban
                      </p>
                      <p
                        style={{
                          fontSize: "clamp(12px, 1.5vw, 13px)",
                          color: COLORS.textLight,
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
                    <a
                      href={
                        typeof detail.fileAnswer === "string"
                          ? detail.fileAnswer.startsWith("http")
                            ? detail.fileAnswer
                            : `http://localhost:4000${
                                detail.fileAnswer.startsWith("/")
                                  ? detail.fileAnswer
                                  : `/${detail.fileAnswer}`
                              }`
                          : "#"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "clamp(8px, 1.5vw, 10px)",
                        padding: "clamp(10px, 2vw, 12px) clamp(16px, 3vw, 20px)",
                        background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                        color: COLORS.white,
                        textDecoration: "none",
                        borderRadius: "clamp(10px, 2vw, 12px)",
                        fontWeight: 600,
                        fontSize: "clamp(13px, 2vw, 14px)",
                        boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 8px 20px rgba(59, 130, 246, 0.4)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
                      }}
                    >
                      <FileText size={window.innerWidth <= 768 ? 16 : 18} />
                      Lihat File
                    </a>
                  </div>

                  {/* File Feedback */}
                  {detail.feedback_file && (
                    <div
                      style={{
                        marginTop: "clamp(20px, 3vw, 24px)",
                        padding: "clamp(16px, 3vw, 20px)",
                        background: COLORS.successLight,
                        borderRadius: "clamp(12px, 2vw, 14px)",
                        border: `2px solid ${COLORS.success}`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          marginBottom: 12,
                        }}
                      >
                        <MessageSquare size={window.innerWidth <= 768 ? 18 : 20} color={COLORS.success} />
                        <p
                          style={{
                            fontWeight: 700,
                            color: COLORS.success,
                            margin: 0,
                            fontSize: "clamp(14px, 2vw, 16px)",
                          }}
                        >
                          💬 Feedback Guru untuk File:
                        </p>
                      </div>
                      <p
                        style={{
                          color: COLORS.text,
                          fontSize: "clamp(13px, 2vw, 15px)",
                          margin: 0,
                          lineHeight: 1.7,
                        }}
                      >
                        {detail.feedback_file}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @media (max-width: 768px) {
          :root {
            --siswa-sidebar-width: 70px !important;
          }
        }
      `}</style>
    </div>
  );
}