import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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

export default function SiswaScoreDetail() {
  const { id } = useParams(); // id = submissionId
  const navigate = useNavigate();

  const [submission, setSubmission] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ===============================
  // 🔹 Ambil detail penilaian siswa
  // ===============================
  const loadDetail = async () => {
    setLoading(true);
    const res = await fetchJSON(`/siswa/assignments/submission/${id}`);
    if (res.success) setSubmission(res.data);
    setLoading(false);
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  if (loading)
    return (
      <p style={{ padding: 32, color: COLORS.gray }}>
        Memuat detail nilai...
      </p>
    );

  if (!submission)
    return (
      <p style={{ padding: 32, color: COLORS.gray }}>
        ❌ Data nilai tidak ditemukan.
      </p>
    );

  const { assignment, answers = [] } = submission;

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
        {/* ===================== */}
        {/* Header Course */}
        {/* ===================== */}
        <button
          onClick={() => navigate(-1)}
          style={{
            background: "none",
            border: "none",
            color: COLORS.primary,
            cursor: "pointer",
            marginBottom: 16,
          }}
        >
          ← Kembali
        </button>

        <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.primary }}>
          📘 {assignment.title}
        </h1>
        <p style={{ color: COLORS.gray }}>
          Kategori: <strong>{assignment.category.toUpperCase()}</strong> —{" "}
          {assignment.type.replace("_", " ")}
        </p>
        <p style={{ marginTop: 6 }}>{assignment.description || "-"}</p>

        <hr style={{ margin: "20px 0", borderColor: COLORS.border }} />

        {/* ===================== */}
        {/* Info Nilai */}
        {/* ===================== */}
        <div
          style={{
            background: COLORS.white,
            padding: 16,
            borderRadius: 10,
            border: `1px solid ${COLORS.border}`,
            marginBottom: 20,
          }}
        >
          <p>
            Nilai:{" "}
            <strong style={{ color: COLORS.green }}>
              {submission.score !== null ? submission.score : "Belum dinilai"}
            </strong>
          </p>
          {submission.feedback && (
            <p>
              💬 Feedback:{" "}
              <em style={{ color: COLORS.gray }}>{submission.feedback}</em>
            </p>
          )}
        </div>

        {/* ===================== */}
        {/* Detail Jawaban */}
        {/* ===================== */}
        <h2
          style={{
            fontWeight: 700,
            color: COLORS.primary,
            marginBottom: 12,
          }}
        >
          🧠 Detail Jawaban
        </h2>

        {assignment.type === "pilihan_ganda" ? (
          <div style={{ display: "grid", gap: 14 }}>
            {answers.map((a: any, i: number) => (
              <div
                key={a.id}
                style={{
                  background: COLORS.white,
                  borderRadius: 10,
                  border: `1px solid ${COLORS.border}`,
                  padding: 16,
                }}
              >
                <p style={{ fontWeight: 600 }}>
                  {i + 1}. {a.question?.questionText}
                </p>

                <div style={{ marginTop: 6 }}>
                  {Object.entries(a.question?.options || {}).map(([key, val]) => {
                    const isCorrect = a.question.correctAnswer === key;
                    const isSelected = a.answerText === key;

                    return (
                      <p
                        key={key}
                        style={{
                          margin: "2px 0",
                          padding: "4px 8px",
                          borderRadius: 6,
                          background:
                            isSelected && isCorrect
                              ? "#dcfce7"
                              : isSelected
                              ? "#fee2e2"
                              : isCorrect
                              ? "#fef9c3"
                              : "transparent",
                          border:
                            isSelected || isCorrect
                              ? `1px solid ${
                                  isCorrect ? COLORS.green : COLORS.red
                                }`
                              : "none",
                        }}
                      >
                        {key}. {String(val)}
                        {isSelected && (
                          <strong>
                            {" "}
                            — Jawabanmu {isCorrect ? "(✅ Benar)" : "(❌ Salah)"}
                          </strong>
                        )}
                      </p>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              background: COLORS.white,
              borderRadius: 10,
              border: `1px solid ${COLORS.border}`,
              padding: 16,
            }}
          >
            <h3 style={{ color: COLORS.primary, marginBottom: 6 }}>
              Jawabanmu:
            </h3>
            <p style={{ whiteSpace: "pre-line" }}>
              {answers[0]?.answerText || "-"}
            </p>
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
}
