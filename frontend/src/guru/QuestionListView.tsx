import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchJSON } from "../utils/api";
import { PlusCircle, Trash2, ArrowLeft, Edit2, Eye } from "lucide-react";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

const COLORS = {
  primary: "#2563EB",
  white: "#fff",
  border: "#e5e7eb",
  gray: "#64748b",
  bg: "#f9fafb",
};

// ✅ Definisikan interface untuk form
interface QuestionForm {
  questionText: string;
  type: "pilihan_ganda" | "uraian";
  options: Record<string, string>;
  correctAnswer: string;
  score: number;
}

// ✅ Definisikan interface untuk question yang diterima dari backend
interface QuestionData extends QuestionForm {
  id: number;
}

export default function QuestionListView() {
  const { id } = useParams(); // assignmentId
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [viewData, setViewData] = useState<QuestionData | null>(null);

  const [formData, setFormData] = useState<QuestionForm>({
    questionText: "",
    type: "pilihan_ganda",
    options: { A: "", B: "", C: "", D: "" },
    correctAnswer: "A",
    score: 1,
  });
  const { showModal, modalElement } = useModalNotifikasi();

  // 🔹 Load semua pertanyaan
  const loadQuestions = async () => {
    setLoading(true);
    const res = await fetchJSON(`/guru/assignments/${id}/questions`);
    if (res.success) setQuestions(res.data);
    setLoading(false);
  };

  useEffect(() => {
    loadQuestions();
  }, [id]);

  // 🔹 Tambah / Edit Soal
  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.questionText.trim()) {
      showModal({
        title: "Peringatan",
        message: "Pertanyaan wajib diisi",
        type: "warning",
      });
      return;
    }

    if (editIndex === null) {
      // Tambah baru
      const res = await fetchJSON(`/guru/assignments/${id}/questions`, {
        method: "POST",
        body: JSON.stringify(formData),
      });
      if (res.success) {
        showModal({
          title: "Berhasil",
          message: "✅ Soal berhasil ditambahkan!",
          type: "success",
        });
        setShowForm(false);
        setFormData({
          questionText: "",
          type: "pilihan_ganda",
          options: { A: "", B: "", C: "", D: "" },
          correctAnswer: "A",
          score: 1,
        });
        loadQuestions();
      }
    } else {
      // Edit soal
      const q = questions[editIndex];
      const res = await fetchJSON(`/guru/assignments/questions/${q.id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
      });
      if (res.success) {
        showModal({
          title: "Berhasil",
          message: "✅ Soal berhasil diperbarui!",
          type: "success",
        });
        setShowForm(false);
        setEditIndex(null);
        loadQuestions();
      }
    }
  };

  // 🔹 Hapus soal
  const handleDelete = (qid: number) => {
    showModal({
      title: "Konfirmasi",
      message: "Hapus soal ini?",
      type: "warning",
      confirmText: "Hapus",
      cancelText: "Batal",
      onConfirm: async () => {
        const res = await fetchJSON(`/guru/assignments/questions/${qid}`, { method: "DELETE" });
        if (res.success) {
          showModal({
            title: "Berhasil",
            message: "🗑️ Soal berhasil dihapus!",
            type: "success",
          });
        }
        loadQuestions();
      },
    });
  };

  // 🔹 Edit soal
  const openEdit = (q: QuestionData, index: number) => {
    setFormData({
      questionText: q.questionText,
      type: q.type || "pilihan_ganda",
      options: q.options || { A: "", B: "", C: "", D: "" },
      correctAnswer: q.correctAnswer || "A",
      score: q.score || 1,
    });
    setEditIndex(index);
    setShowForm(true);
  };

  // 🔹 Lihat detail soal
  const openView = (q: QuestionData) => {
    setViewData(q);
    setShowView(true);
  };

  return (
    <>
      {modalElement}
      <div
        style={{
          minHeight: "100vh",
          background: COLORS.bg,
          padding: "32px",
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
        }}
      >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
        <button
          onClick={() => navigate("/guru/assignments")}
          style={{
            background: "none",
            border: "none",
            color: COLORS.primary,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginRight: 12,
          }}
        >
          <ArrowLeft size={18} /> Kembali
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>
          🧠 Daftar Soal - Course #{id}
        </h1>
      </div>

      {/* Tombol Tambah */}
      <div style={{ textAlign: "right", marginBottom: 16 }}>
        <button
          onClick={() => {
            setFormData({
              questionText: "",
              type: "pilihan_ganda",
              options: { A: "", B: "", C: "", D: "" },
              correctAnswer: "A",
              score: 1,
            });
            setEditIndex(null);
            setShowForm(true);
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: COLORS.primary,
            color: COLORS.white,
            border: "none",
            borderRadius: 8,
            padding: "10px 14px",
            cursor: "pointer",
          }}
        >
          <PlusCircle size={18} /> Tambah Soal
        </button>
      </div>

      {/* Daftar Soal */}
      {loading ? (
        <p>Memuat soal...</p>
      ) : questions.length === 0 ? (
        <p style={{ color: COLORS.gray }}>Belum ada soal.</p>
      ) : (
        <div>
          {questions.map((q, i) => (
            <div
              key={q.id}
              style={{
                background: COLORS.white,
                borderRadius: 10,
                padding: 16,
                marginBottom: 10,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <b>
                  {i + 1}. {q.questionText}
                </b>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={() => openView(q)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#16a34a",
                      cursor: "pointer",
                    }}
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    onClick={() => openEdit(q, i)}
                    style={{
                      background: "none",
                      border: "none",
                      color: COLORS.primary,
                      cursor: "pointer",
                    }}
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(q.id)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#dc2626",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p style={{ color: COLORS.gray, marginTop: 6 }}>
                Tipe: <b>{q.type}</b> • Skor: {q.score}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {showForm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <form
            onSubmit={handleAddOrUpdate}
            style={{
              background: COLORS.white,
              borderRadius: 12,
              padding: 24,
              width: "90%",
              maxWidth: 480,
            }}
          >
            <h3 style={{ marginBottom: 12, color: COLORS.primary }}>
              {editIndex !== null ? "✏️ Edit Soal" : "🧾 Tambah Soal"}
            </h3>

            <label>Teks Soal</label>
            <textarea
              value={formData.questionText}
              onChange={(e) =>
                setFormData({ ...formData, questionText: e.target.value })
              }
              required
              placeholder="Tulis pertanyaan..."
              style={{
                width: "100%",
                padding: 8,
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                minHeight: 60,
              }}
            />

            <label style={{ marginTop: 10 }}>Tipe Soal</label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  type: e.target.value as "pilihan_ganda" | "uraian",
                  options:
                    e.target.value === "pilihan_ganda"
                      ? { A: "", B: "", C: "", D: "" }
                      : {},
                })
              }
              style={{
                width: "100%",
                padding: 8,
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <option value="pilihan_ganda">Pilihan Ganda</option>
              <option value="uraian">Uraian</option>
            </select>

            {formData.type === "pilihan_ganda" && (
              <>
                <p style={{ marginTop: 10 }}>Pilihan Jawaban:</p>
                {Object.entries(formData.options).map(
                  ([key, value]: [string, string]) => (
                    <label
                      key={key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 4,
                      }}
                    >
                      <input
                        type="radio"
                        name="correct"
                        checked={formData.correctAnswer === key}
                        onChange={() =>
                          setFormData({ ...formData, correctAnswer: key })
                        }
                      />
                      <input
                        type="text"
                        value={value}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            options: {
                              ...formData.options,
                              [key]: e.target.value,
                            },
                          })
                        }
                        placeholder={`Opsi ${key}`}
                        required
                        style={{
                          flex: 1,
                          padding: 8,
                          borderRadius: 8,
                          border: `1px solid ${COLORS.border}`,
                        }}
                      />
                    </label>
                  )
                )}
              </>
            )}

            <label style={{ marginTop: 10 }}>Skor Soal</label>
            <input
              type="number"
              value={formData.score}
              min={1}
              onChange={(e) =>
                setFormData({ ...formData, score: Number(e.target.value) })
              }
              style={{
                width: "100%",
                padding: 8,
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 12,
              }}
            >
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  border: `1px solid ${COLORS.border}`,
                  background: COLORS.white,
                  color: COLORS.gray,
                  padding: "8px 12px",
                  borderRadius: 8,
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
                  padding: "8px 12px",
                  borderRadius: 8,
                }}
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal View Soal */}
      {showView && viewData && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: COLORS.white,
              borderRadius: 12,
              padding: 24,
              width: "90%",
              maxWidth: 480,
            }}
          >
            <h3 style={{ color: COLORS.primary, marginBottom: 10 }}>
              👁️ Lihat Soal
            </h3>
            <p>
              <b>Pertanyaan:</b> {viewData.questionText}
            </p>
            <p>
              <b>Tipe:</b> {viewData.type}
            </p>
            <p>
              <b>Skor:</b> {viewData.score}
            </p>
            {viewData.type === "pilihan_ganda" && (
              <ul style={{ marginTop: 8 }}>
                {Object.entries(viewData.options || {}).map(
                  ([key, val]: [string, string]) => (
                    <li key={key}>
                      {key}. {String(val)}{" "}
                      {key === viewData.correctAnswer && (
                        <strong style={{ color: "green" }}>(Benar)</strong>
                      )}
                    </li>
                  )
                )}
              </ul>
            )}

            <div style={{ textAlign: "right", marginTop: 16 }}>
              <button
                onClick={() => setShowView(false)}
                style={{
                  border: "none",
                  background: COLORS.primary,
                  color: COLORS.white,
                  padding: "8px 12px",
                  borderRadius: 8,
                }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
