import React, { useState } from "react";
import { fetchJSON } from "../utils/api";
import { PlusCircle, Trash2 } from "lucide-react";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

interface QuestionListProps {
  assignmentId: number;
  questions: any[];
  refresh: () => void;
}

const COLORS = {
  primary: "#2563EB",
  border: "#e5e7eb",
  gray: "#64748b",
};

export default function QuestionList({ assignmentId, questions, refresh }: QuestionListProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    questionText: "",
    options: { A: "", B: "", C: "", D: "" },
    correctAnswer: "",
    score: 1,
  });
  const { showModal, modalElement } = useModalNotifikasi();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetchJSON(`/guru/assignments/${assignmentId}/questions`, {
      method: "POST",
      body: JSON.stringify(formData),
    });
    if (res.success) {
      showModal({
        title: "Berhasil",
        message: "Soal berhasil ditambahkan!",
        type: "success",
      });
      setFormData({ questionText: "", options: { A: "", B: "", C: "", D: "" }, correctAnswer: "", score: 1 });
      setShowForm(false);
      refresh();
    } else {
      showModal({
        title: "Terjadi Kesalahan",
        message: "Gagal menambahkan soal.",
        type: "error",
      });
    }
  };

  return (
    <>
      {modalElement}
      <div style={{ marginTop: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ fontWeight: 700, fontSize: 18 }}>🧠 Daftar Soal</h2>
        <button
          onClick={() => setShowForm(true)}
          style={{
            display: "flex",
            alignItems: "center",
            background: COLORS.primary,
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "8px 12px",
            cursor: "pointer",
          }}
        >
          <PlusCircle size={18} /> &nbsp;Tambah Soal
        </button>
      </div>

      {questions.length === 0 ? (
        <p style={{ color: COLORS.gray, marginTop: 10 }}>Belum ada soal.</p>
      ) : (
        <ul style={{ marginTop: 12, listStyle: "none", padding: 0 }}>
          {questions.map((q: any, i) => (
            <li
              key={q.id}
              style={{
                background: "#fff",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 8,
                padding: 12,
                marginBottom: 10,
              }}
            >
              <b>{i + 1}. {q.questionText}</b>
              {q.options && (
                <ul style={{ marginTop: 6 }}>
                 {Object.entries(q.options as Record<string, string>).map(([key, val]) => (
  <li key={key}>
    {key}. {val} {q.correctAnswer === key && <strong>(Benar)</strong>}
  </li>
))}
                </ul>
              )}
              <small>Skor: {q.score}</small>
              <button
                onClick={() => {
                  showModal({
                    title: "Konfirmasi",
                    message: "Hapus soal ini?",
                    type: "warning",
                    confirmText: "Hapus",
                    cancelText: "Batal",
                    onConfirm: async () => {
                      const res = await fetchJSON(`/guru/questions/${q.id}`, { method: "DELETE" });
                      if (res.success) {
                        showModal({
                          title: "Berhasil",
                          message: "🗑️ Soal berhasil dihapus!",
                          type: "success",
                        });
                      }
                      refresh();
                    },
                  });
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#dc2626",
                  float: "right",
                  cursor: "pointer",
                }}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {showForm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 24,
              width: "90%",
              maxWidth: 480,
            }}
          >
            <h3>Tambah Soal Baru</h3>
            <textarea
              placeholder="Teks Soal"
              value={formData.questionText}
              onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
              required
              style={{ width: "100%", marginTop: 6, padding: 8 }}
            />
            <p style={{ marginTop: 8 }}>Opsi Jawaban:</p>
            {["A", "B", "C", "D"].map((opt) => (
              <input
                key={opt}
                placeholder={`Opsi ${opt}`}
                value={(formData.options as any)[opt]}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    options: { ...formData.options, [opt]: e.target.value },
                  })
                }
                style={{ width: "100%", marginTop: 4, padding: 8 }}
              />
            ))}

            <select
              value={formData.correctAnswer}
              onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
              style={{ marginTop: 10, padding: 8, width: "100%" }}
            >
              <option value="">Pilih Jawaban Benar</option>
              {["A", "B", "C", "D"].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <div style={{ marginTop: 12 }}>
              <label>Skor per Soal</label>
              <input
                type="number"
                value={formData.score}
                onChange={(e) => setFormData({ ...formData, score: Number(e.target.value) })}
                style={{ width: "100%", padding: 8 }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
              <button type="button" onClick={() => setShowForm(false)}>
                Batal
              </button>
              <button
                type="submit"
                style={{
                  background: COLORS.primary,
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "8px 12px",
                }}
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
    </>
  );
}
