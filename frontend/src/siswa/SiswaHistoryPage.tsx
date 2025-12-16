import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SiswaSidebar from "./SiswaSidebar";
import { fetchJSON } from "../utils/api";
import ProfileTopBar from "../components/ProfileTopBar";

const COLORS = {
  primary: "#2563EB",
  gray: "#64748b",
  border: "#e5e7eb",
  bg: "#f9fafb",
  white: "#fff",
  green: "#16a34a",
  red: "#dc2626",
  yellow: "#facc15",
};

export default function SiswaHistoryPage() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // ===============================
  // 🔹 Ambil daftar course yang sudah dikumpulkan
  // ===============================
  const loadSubmissions = async () => {
    setLoading(true);
    const res = await fetchJSON(`/siswa/assignments/history/${user.id}`);
    if (res.success) setSubmissions(res.data);
    setLoading(false);
  };

  useEffect(() => {
    if (user?.id) loadSubmissions();
  }, [user]);

  return (
    <div style={{ display: "flex", flexDirection: "column", background: COLORS.bg, minHeight: "100vh" }}>
      <div style={{ display: "flex", flex: 1 }}>
        <SiswaSidebar />
        <div style={{ 
          flex: 1, 
          display: "flex", 
          flexDirection: "column",
          marginLeft: 'var(--siswa-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh'
        }}>
          <ProfileTopBar settingsPath="/siswa/profile" profilePath="/siswa/profile" />
          <main style={{ 
            flex: 1, 
            padding: "32px",
            overflowY: 'auto'
          }}>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 800,
            color: COLORS.primary,
            marginBottom: 20,
          }}
        >
          📜 Riwayat Pengerjaan Course
        </h1>

        {loading ? (
          <p style={{ color: COLORS.gray }}>Memuat data...</p>
        ) : submissions.length === 0 ? (
          <p style={{ color: COLORS.gray }}>
            Kamu belum mengumpulkan course apapun.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {submissions.map((s, i) => (
              <div
                key={i}
                style={{
                  background: COLORS.white,
                  padding: "16px",
                  borderRadius: 10,
                  border: `1px solid ${COLORS.border}`,
                  boxShadow: "0 3px 10px rgba(0,0,0,0.03)",
                }}
              >
                <h3
                  style={{
                    color: COLORS.primary,
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  {s.assignment?.title}
                </h3>
                <p style={{ color: COLORS.gray, margin: 0 }}>
                  Kategori: {s.assignment?.category.toUpperCase()} —{" "}
                  {s.assignment?.type.replace("_", " ")}
                </p>
                <p style={{ color: COLORS.gray, margin: "4px 0" }}>
                  Mapel: {s.assignment?.mapel}
                </p>

                <p style={{ marginTop: 6 }}>
                  Status:{" "}
                  <span
                    style={{
                      color:
                        s.status === "graded"
                          ? COLORS.green
                          : s.status === "submitted"
                          ? COLORS.yellow
                          : COLORS.red,
                      fontWeight: 600,
                    }}
                  >
                    {s.status?.toUpperCase()}
                  </span>
                </p>

                {s.score !== null && (
                  <p style={{ marginTop: 6, fontWeight: 700 }}>
                    Nilai:{" "}
                    <span
                      style={{
                        color:
                          s.score >= 75
                            ? COLORS.green
                            : s.score >= 50
                            ? COLORS.yellow
                            : COLORS.red,
                      }}
                    >
                      {s.score}
                    </span>
                  </p>
                )}

                {s.feedback && (
                  <p style={{ marginTop: 6 }}>
                    💬 Feedback:{" "}
                    <em style={{ color: COLORS.gray }}>{s.feedback}</em>
                  </p>
                )}

                {s.fileAttachment && (
                  <p style={{ marginTop: 6 }}>
                    📎 File Jawaban:{" "}
                    <a
                      href={s.fileAttachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: COLORS.primary }}
                    >
                      Lihat
                    </a>
                  </p>
                )}

                <p
                  style={{
                    color: COLORS.gray,
                    fontSize: 13,
                    marginTop: 6,
                  }}
                >
                  Dikirim:{" "}
                  {new Date(s.submittedAt).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>

                {/* =============================== */}
                {/* 🔹 Tombol Lihat Nilai */}
                {/* =============================== */}
                {s.status === "graded" && (
                  <div style={{ textAlign: "right", marginTop: 10 }}>
                    <button
                      onClick={() =>
                        navigate(`/siswa/assignments/score/${s.id}`)
                      }
                      style={{
                        background: COLORS.primary,
                        color: COLORS.white,
                        padding: "8px 14px",
                        borderRadius: 8,
                        border: "none",
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      🎯 Lihat Nilai
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
}
