import React, { useEffect, useState } from "react";
import { fetchJSON } from "../utils/api";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, Clock, CheckCircle, XCircle, Award } from "lucide-react";
import GuruSidebar from "./GuruSidebar";
import ProfileTopBar from "../components/ProfileTopBar";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

const COLORS = {
  primary: "#2563EB",
  gray: "#64748b",
  border: "#e5e7eb",
  white: "#ffffff",
  bg: "#f9fafb",
  success: "#16a34a",
  warning: "#eab308",
  danger: "#dc2626",
};

export default function SubmissionListForGuru() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const { showModal, modalElement } = useModalNotifikasi();

  const loadSubmissions = async () => {
    setLoading(true);
    try {
      const res = await fetchJSON(`/guru/assignments/${assignmentId}/submissions`);
      if (res.success) {
        setSubmissions(res.data);
        // Ambil title dari submission pertama jika ada
        if (res.data.length > 0 && res.data[0].assignment) {
          setAssignmentTitle(res.data[0].assignment.title);
        }
      } else {
        showModal({
          title: "Peringatan",
          message: "⚠️ Gagal memuat daftar submission",
          type: "warning",
        });
      }
    } catch (err) {
      console.error("❌ Gagal memuat submissions:", err);
      showModal({
        title: "Terjadi Kesalahan",
        message: "Tidak dapat memuat data dari server.",
        type: "error",
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSubmissions();
  }, [assignmentId]);

  const handleBack = () => {
    navigate(`/guru/assignments/${assignmentId}`);
  };

  // Statistics - Perbaikan logika status
  const totalSubmissions = submissions.length;
  const gradedCount = submissions.filter((s) => s.status === "dinilai").length;
  const ungradedCount = submissions.filter((s) => s.status === "belum_dinilai").length;
  
  // Hitung rata-rata dari submission yang sudah dinilai
  const gradedSubmissions = submissions.filter((s) => s.status === "dinilai" && s.score !== null);
  const averageScore =
    gradedSubmissions.length > 0
      ? (
          gradedSubmissions.reduce((sum, s) => sum + (s.score || 0), 0) / gradedSubmissions.length
        ).toFixed(1)
      : "-";

  if (loading) {
    return (
      <>
        {modalElement}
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
              flexDirection: "column",
            }}
          >
            <ProfileTopBar settingsPath="/guru/pengaturan" />
            <main style={{ padding: 32 }}>
              <p style={{ color: COLORS.gray, fontSize: 16 }}>⏳ Memuat data...</p>
            </main>
          </div>
        </div>
      </>
    );
  }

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
      <div style={{ display: "flex", flex: 1 }}>
        <GuruSidebar />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            marginLeft: "280px",
            transition: "margin-left 0.3s ease",
            minHeight: "100vh",
          }}
        >
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <main
            style={{
              flex: 1,
              padding: "32px",
              overflowY: "auto",
            }}
          >
            {/* ===================== */}
            {/* HEADER + KEMBALI */}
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
                Kembali
              </button>
              <div>
                <h1
                  style={{
                    color: COLORS.primary,
                    fontSize: 26,
                    fontWeight: 800,
                    margin: 0,
                  }}
                >
                  📋 Daftar Pengumpulan Siswa
                </h1>
                {assignmentTitle && (
                  <p
                    style={{
                      color: COLORS.gray,
                      fontSize: 14,
                      margin: "4px 0 0 0",
                    }}
                  >
                    Course: <strong>{assignmentTitle}</strong>
                  </p>
                )}
              </div>
            </div>

            {/* ===================== */}
            {/* STATISTIK CARDS */}
            {/* ===================== */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 16,
                marginBottom: 24,
              }}
            >
              {/* Total Submissions */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: 12,
                  padding: 20,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  border: `1px solid ${COLORS.border}`,
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      background: "#eff6ff",
                      padding: 10,
                      borderRadius: 10,
                    }}
                  >
                    <Clock size={24} color={COLORS.primary} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 13,
                        color: COLORS.gray,
                        margin: 0,
                      }}
                    >
                      Total Pengumpulan
                    </p>
                    <p
                      style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: COLORS.primary,
                        margin: 0,
                      }}
                    >
                      {totalSubmissions}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sudah Dinilai */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: 12,
                  padding: 20,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  border: `1px solid ${COLORS.border}`,
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      background: "#f0fdf4",
                      padding: 10,
                      borderRadius: 10,
                    }}
                  >
                    <CheckCircle size={24} color={COLORS.success} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 13,
                        color: COLORS.gray,
                        margin: 0,
                      }}
                    >
                      Sudah Dinilai
                    </p>
                    <p
                      style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: COLORS.success,
                        margin: 0,
                      }}
                    >
                      {gradedCount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Belum Dinilai */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: 12,
                  padding: 20,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  border: `1px solid ${COLORS.border}`,
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      background: "#fef2f2",
                      padding: 10,
                      borderRadius: 10,
                    }}
                  >
                    <XCircle size={24} color={COLORS.danger} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 13,
                        color: COLORS.gray,
                        margin: 0,
                      }}
                    >
                      Belum Dinilai
                    </p>
                    <p
                      style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: COLORS.danger,
                        margin: 0,
                      }}
                    >
                      {ungradedCount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rata-rata Nilai */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: 12,
                  padding: 20,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  border: `1px solid ${COLORS.border}`,
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      background: "#fef3c7",
                      padding: 10,
                      borderRadius: 10,
                    }}
                  >
                    <Award size={24} color={COLORS.warning} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 13,
                        color: COLORS.gray,
                        margin: 0,
                      }}
                    >
                      Rata-rata Nilai
                    </p>
                    <p
                      style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: COLORS.warning,
                        margin: 0,
                      }}
                    >
                      {averageScore}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ===================== */}
            {/* TABEL SUBMISSIONS */}
            {/* ===================== */}
            <div
              style={{
                background: COLORS.white,
                borderRadius: 12,
                padding: 24,
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                overflow: "hidden",
              }}
            >
              {submissions.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: 60,
                    color: COLORS.gray,
                  }}
                >
                  <p style={{ fontSize: 18, fontWeight: 600 }}>
                    📭 Belum ada siswa yang mengumpulkan
                  </p>
                  <p style={{ fontSize: 14, marginTop: 8 }}>
                    Data akan muncul ketika siswa mulai mengumpulkan course
                  </p>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          background: COLORS.primary,
                          color: COLORS.white,
                        }}
                      >
                        <th
                          style={{
                            padding: "14px 16px",
                            textAlign: "left",
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          No
                        </th>
                        <th
                          style={{
                            padding: "14px 16px",
                            textAlign: "left",
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          Nama Siswa
                        </th>
                        <th
                          style={{
                            padding: "14px 16px",
                            textAlign: "left",
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          Tanggal Submit
                        </th>
                        <th
                          style={{
                            padding: "14px 16px",
                            textAlign: "center",
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          Status
                        </th>
                        <th
                          style={{
                            padding: "14px 16px",
                            textAlign: "center",
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          Nilai
                        </th>
                        <th
                          style={{
                            padding: "14px 16px",
                            textAlign: "center",
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.map((s, i) => (
                        <tr
                          key={i}
                          style={{
                            borderBottom: `1px solid ${COLORS.border}`,
                            transition: "background 0.2s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#f8fafc";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = COLORS.white;
                          }}
                        >
                          <td
                            style={{
                              padding: "14px 16px",
                              fontSize: 14,
                              color: "#1e293b",
                            }}
                          >
                            {i + 1}
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              fontSize: 14,
                              fontWeight: 600,
                              color: "#1e293b",
                            }}
                          >
                            {s.siswa?.user?.name || "Tidak diketahui"}
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              fontSize: 14,
                              color: COLORS.gray,
                            }}
                          >
                            {new Date(s.submittedAt).toLocaleString("id-ID", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              textAlign: "center",
                            }}
                          >
                            <span
                              style={{
                                display: "inline-block",
                                padding: "4px 12px",
                                borderRadius: 20,
                                fontSize: 12,
                                fontWeight: 600,
                                background:
                                  s.status === "dinilai"
                                    ? "#dcfce7"
                                    : "#fef2f2",
                                color:
                                  s.status === "dinilai"
                                    ? COLORS.success
                                    : COLORS.danger,
                              }}
                            >
                              {s.status === "dinilai"
                                ? "✓ Sudah Dinilai"
                                : "⏳ Belum Dinilai"}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              textAlign: "center",
                              fontSize: 16,
                              fontWeight: 700,
                              color:
                                s.score !== null && s.score !== undefined
                                  ? COLORS.primary
                                  : COLORS.gray,
                            }}
                          >
                            {s.score !== null && s.score !== undefined
                              ? typeof s.score === "number"
                                ? s.score.toFixed(2)
                                : s.score
                              : "-"}
                          </td>
                          <td
                            style={{
                              padding: "14px 16px",
                              textAlign: "center",
                            }}
                          >
                            <button
                              onClick={() =>
                                navigate(`/guru/submission/${s.id}/detail`)
                              }
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                background: COLORS.white,
                                border: `1px solid ${COLORS.primary}`,
                                color: COLORS.primary,
                                padding: "8px 14px",
                                borderRadius: 8,
                                cursor: "pointer",
                                fontWeight: 600,
                                fontSize: 13,
                                transition: "all 0.2s ease",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background =
                                  COLORS.primary;
                                e.currentTarget.style.color = COLORS.white;
                                e.currentTarget.style.transform = "scale(1.05)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = COLORS.white;
                                e.currentTarget.style.color = COLORS.primary;
                                e.currentTarget.style.transform = "scale(1)";
                              }}
                            >
                              <Eye size={16} />
                              Lihat Detail
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
    </>
  );
}