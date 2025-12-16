import React from "react";
import { Eye } from "lucide-react";

interface SubmissionListProps {
  submissions: any[];
  onGrade: (submission: any) => void;
}

export default function SubmissionList({ submissions, onGrade }: SubmissionListProps) {
  if (submissions.length === 0)
    return <p style={{ color: "#64748b", marginTop: 12 }}>Belum ada jawaban yang dikumpulkan.</p>;

  return (
    <div style={{ marginTop: 20 }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead style={{ background: "#2563EB", color: "white" }}>
          <tr>
            <th style={{ padding: "10px" }}>Nama Siswa</th>
            <th style={{ padding: "10px" }}>Tanggal</th>
            <th style={{ padding: "10px" }}>Nilai</th>
            <th style={{ padding: "10px" }}>Status</th>
            <th style={{ padding: "10px" }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((s) => (
            <tr key={s.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
              <td style={{ padding: "10px" }}>{s.siswaName || "-"}</td>
              <td style={{ padding: "10px" }}>
                {new Date(s.submittedAt).toLocaleDateString("id-ID")}
              </td>
              <td style={{ padding: "10px" }}>{s.score ?? "-"}</td>
              <td style={{ padding: "10px" }}>{s.status}</td>
              <td style={{ padding: "10px" }}>
                <button
                  onClick={() => onGrade(s)}
                  style={{
                    background: "#2563EB",
                    color: "white",
                    border: "none",
                    borderRadius: 8,
                    padding: "6px 10px",
                    cursor: "pointer",
                  }}
                >
                  <Eye size={16} /> Nilai
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
