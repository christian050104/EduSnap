import React, { useState } from "react";
import { fetchJSON } from "../utils/api";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

interface GradeModalProps {
  submission: any;
  onClose: () => void;
  refresh: () => void;
}

export default function GradeModal({ submission, onClose, refresh }: GradeModalProps) {
  const [score, setScore] = useState(submission.score || 0);
  const [feedback, setFeedback] = useState(submission.feedback || "");
  const { showModal, modalElement } = useModalNotifikasi();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetchJSON(`/guru/submissions/${submission.id}/grade`, {
      method: "PUT",
      body: JSON.stringify({ score, feedback }),
    });
    if (res.success) {
      showModal({
        title: "Berhasil",
        message: "Nilai berhasil disimpan!",
        type: "success",
      });
      onClose();
      refresh();
    } else {
      showModal({
        title: "Terjadi Kesalahan",
        message: "Gagal menyimpan nilai.",
        type: "error",
      });
    }
  };

  return (
    <>
      {modalElement}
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
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 12,
          width: "90%",
          maxWidth: 400,
        }}
      >
        <h3 style={{ marginBottom: 12 }}>📝 Penilaian</h3>
        <p>
          <strong>Siswa:</strong> {submission.siswaName || "-"}
        </p>
        <p>
          <strong>Course:</strong> {submission.assignmentTitle || "-"}
        </p>

        <div style={{ marginTop: 12 }}>
          <label>Nilai</label>
          <input
            type="number"
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            style={{ width: "100%", padding: 8, marginTop: 4 }}
          />
        </div>

        <div style={{ marginTop: 12 }}>
          <label>Feedback</label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 4 }}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
          <button type="button" onClick={onClose}>
            Batal
          </button>
          <button
            type="submit"
            style={{
              background: "#2563EB",
              color: "white",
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
    </>
  );
}
