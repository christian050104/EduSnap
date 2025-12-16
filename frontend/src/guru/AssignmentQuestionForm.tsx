import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchJSON } from "../utils/api";
import { ArrowLeft, PlusCircle, Trash2 } from "lucide-react";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

const COLORS = {
  primary: "#2563EB",
  white: "#fff",
  border: "#e5e7eb",
  bg: "#f9fafb",
  text: "#1e293b",
};

export default function AssignmentQuestionForm() {
  const { id } = useParams(); // assignment ID
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([
    { question: "", options: ["", "", "", ""], correctIndex: 0 },
  ]);
  const { showModal, modalElement } = useModalNotifikasi();

  const handleQuestionChange = (index: number, value: string) => {
    const updated = [...questions];
    updated[index].question = value;
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex: number, optIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  const handleCorrectChange = (qIndex: number, optIndex: number) => {
    const updated = [...questions];
    updated[qIndex].correctIndex = optIndex;
    setQuestions(updated);
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: "", options: ["", "", "", ""], correctIndex: 0 }]);
  };

  const removeQuestion = (index: number) => {
    const updated = [...questions];
    updated.splice(index, 1);
    setQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetchJSON(`/guru/assignments/${id}/questions`, {
      method: "POST",
      body: JSON.stringify({ questions }),
    });

    if (res.success) {
      showModal({
        title: "Berhasil",
        message: "✅ Soal berhasil disimpan!",
        type: "success",
        onConfirm: () => navigate("/guru/assignments"),
      });
    } else {
      showModal({
        title: "Terjadi Kesalahan",
        message: "❌ Gagal menyimpan soal!",
        type: "error",
      });
    }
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
      <button
        onClick={() => navigate("/guru/assignments")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          color: COLORS.primary,
          cursor: "pointer",
          marginBottom: 20,
        }}
      >
        <ArrowLeft size={18} /> Kembali ke daftar course
      </button>

      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 20 }}>
        ✏️ Tambah Soal untuk Course #{id}
      </h1>

      <form onSubmit={handleSubmit}>
        {questions.map((q, qIndex) => (
          <div
            key={qIndex}
            style={{
              background: COLORS.white,
              borderRadius: 12,
              padding: 20,
              marginBottom: 20,
              boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ fontWeight: 600 }}>Soal {qIndex + 1}</h3>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(qIndex)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#dc2626",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>

            {/* Soal */}
            <textarea
              value={q.question}
              onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
              placeholder="Tulis pertanyaan di sini..."
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                marginTop: 8,
                minHeight: 60,
                resize: "vertical",
              }}
            />

            {/* Opsi */}
            <div style={{ marginTop: 12 }}>
              {q.options.map((opt, optIndex) => (
                <label
                  key={optIndex}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <input
                    type="radio"
                    name={`correct-${qIndex}`}
                    checked={q.correctIndex === optIndex}
                    onChange={() => handleCorrectChange(qIndex, optIndex)}
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) =>
                      handleOptionChange(qIndex, optIndex, e.target.value)
                    }
                    placeholder={`Pilihan ${optIndex + 1}`}
                    required
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: `1px solid ${COLORS.border}`,
                    }}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}

        {/* Tombol tambah soal */}
        <button
          type="button"
          onClick={addQuestion}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: COLORS.primary,
            color: COLORS.white,
            border: "none",
            borderRadius: 8,
            padding: "10px 16px",
            cursor: "pointer",
            marginBottom: 20,
          }}
        >
          <PlusCircle size={18} /> Tambah Soal
        </button>

        <br />

        {/* Tombol simpan semua */}
        <button
          type="submit"
          style={{
            background: COLORS.primary,
            color: COLORS.white,
            border: "none",
            borderRadius: 8,
            padding: "12px 24px",
            fontWeight: 600,
          }}
        >
          Simpan Semua Soal
        </button>
      </form>
    </div>
    </>
  );
}
