import React, { useEffect, useState, useMemo } from "react";
import GuruSidebar from "./GuruSidebar";
import { useAuth } from "../context/AuthContext";
import StreamingStatus from "./StreamingStatus";
import PengumumanCard from "../components/PengumumanCard";
import ProfileTopBar from "../components/ProfileTopBar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const COLORS = {
  primary: "#2563EB",
  green: "#16A34A",
  yellow: "#FACC15",
  purple: "#9333EA",
  orange: "#F97316",
  white: "#fff",
  gray: "#64748b",
  bg: "#f5f5f5",
  border: "#e5e7eb",
};

const CARD_RADIUS = 18;
const SHADOW = "0 4px 24px rgba(37,99,235,0.08)";

interface AssignmentUpcoming {
  id: number;
  title: string;
  mapel: string;
  dueDate: string;
  kelas?: string;
}

interface ActivityItem {
  siswa: string;
  status: string;
  title: string;
  mapel: string;
  waktu: string;
  score?: number;
  kelas?: string;
}

interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  file: string | null;
  targetRole: "guru" | "orangtua" | "siswa" | "semua";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ChartRow {
  type: "tugas" | "kuis" | "uts" | "uas" | string;
  mapel: string;
  kelas: string;
  label: string;
  rataRata: number;
}

// 🎨 Heatmap utilities
const heatColor = (value: number) => {
  const v = Math.min(Math.max(value, 0), 100);
  const hue = (v * 120) / 100;
  return `hsl(${hue}, 85%, ${v >= 80 ? 38 : v >= 60 ? 44 : 50}%)`;
};
  const heatTextColor = (value: number) => (value >= 70 ? "#0b2e13" : "#111827");

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const displayName = user?.name || "Guru";

  const [chartData, setChartData] = useState<ChartRow[]>([]);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [totalBelumDinilai, setTotalBelumDinilai] = useState<number>(0);
  const [upcomingAssignments, setUpcomingAssignments] = useState<AssignmentUpcoming[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [page, setPage] = useState(0);
  const [tooltip, setTooltip] = useState<{ show: boolean; x: number; y: number; content: string }>({ 
    show: false, 
    x: 0, 
    y: 0, 
    content: '' 
  });

  // Mapping tipe course
  const getTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      'tugas': 'Tugas',
      'kuis': 'Kuis',
      'uts': 'UTS',
      'uas': 'UAS'
    };
    return labels[type] || type;
  };

  const handleCellHover = (e: React.MouseEvent, type: string, value: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      show: true,
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
      content: `${getTypeLabel(type)}: ${value.toFixed(2)}`
    });
  };

  const handleCellLeave = () => {
    setTooltip({ show: false, x: 0, y: 0, content: '' });
  };

  // Custom tooltip untuk grafik rata-rata per mapel
  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          style={{
            background: '#1e293b',
            color: 'white',
            padding: '10px 12px',
            borderRadius: 8,
            boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
            fontSize: 13,
            minWidth: 180,
            lineHeight: 1.5,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{data.mapel} ({data.kelas})</div>
          <div style={{ opacity: 0.9 }}>Kategori: {getTypeLabel(data.type)}</div>
          <div style={{ opacity: 0.9 }}>Rata-rata: {Number(data.rataRata).toFixed(2)}</div>
        </div>
      );
    }
    return null;
  };

  useEffect(() => {
    if (!user) return;

    const loadDashboard = async () => {
      try {
        const res = await fetch(`http://localhost:4000/api/guru/dashboard/${user.name}`);
        const data = await res.json();
        if (data?.success && data.data) {
          const d = data.data;
          setChartData(d.chartData || []);
          setTotalBelumDinilai(d.totalBelumDinilai || 0);
          setUpcomingAssignments(d.upcomingAssignments || []);
          setActivityFeed(d.activityFeed || []);
        }
      } catch (err) {
        console.error("Gagal ambil data dashboard:", err);
      }
    };

    loadDashboard();

    fetch("http://localhost:4000/api/pengumuman/role/guru")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setPengumumanList(data.data);
      });
  }, [user]);

  // 🔹 Ambil daftar kelas unik
  const availableClasses = useMemo(() => {
    const unique = Array.from(new Set(chartData.map((d) => d.kelas))).filter(Boolean);
    return ["all", ...unique];
  }, [chartData]);

  const formatDate = (dateStr: string): string => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const timeAgo = (dateStr: string): string => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = (now.getTime() - date.getTime()) / 1000;
    if (diff < 60) return `${Math.floor(diff)} detik lalu`;
    if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
    return `${Math.floor(diff / 86400)} hari lalu`;
  };

  // 🔹 Data chart & tabel dengan filter kelas
  const filteredChartData = chartData.filter(
    (item) =>
      (selectedType === "all" || item.type === selectedType) &&
      (selectedClass === "all" || item.kelas === selectedClass)
  );

  const tableData = useMemo(() => {
    const grouped: Record<string, Record<string, number[]>> = {};

    filteredChartData.forEach((row) => {
      const kelas = row.kelas || "Tanpa Kelas";
      if (!grouped[kelas]) grouped[kelas] = {};
      if (!grouped[kelas][row.type]) grouped[kelas][row.type] = [];
      grouped[kelas][row.type].push(row.rataRata);
    });

    return Object.entries(grouped).map(([kelas, types]) => {
      const avg = (arr?: number[]) => (arr?.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
      return {
        kelas,
        tugas: Number(avg(types["tugas"]).toFixed(2)),
        kuis: Number(avg(types["kuis"]).toFixed(2)),
        uts: Number(avg(types["uts"]).toFixed(2)),
        uas: Number(avg(types["uas"]).toFixed(2)),
      };
    });
  }, [filteredChartData]);

  const perPage = 2;
  const totalPages = Math.ceil(pengumumanList.length / perPage);
  const currentPengumuman = pengumumanList.slice(page * perPage, (page + 1) * perPage);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: COLORS.bg }}>
      <div style={{ display: "flex", flex: 1 }}>
        <GuruSidebar />
        <div style={{ 
          flex: 1, 
          display: "flex", 
          flexDirection: "column",
          marginLeft: 'var(--guru-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh',
          overflowX: 'hidden',
          maxWidth: 'calc(100vw - var(--guru-sidebar-width, 280px))',
          boxSizing: 'border-box',
          position: 'relative'
        }}>
          <div style={{
            position: 'fixed',
            top: 0,
            left: 'var(--guru-sidebar-width, 280px)',
            right: 0,
            width: 'calc(100vw - var(--guru-sidebar-width, 280px))',
            zIndex: 999,
            transition: 'left 0.3s ease, width 0.3s ease'
          }}>
            <ProfileTopBar settingsPath="/guru/pengaturan" />
          </div>
          <main style={{ 
            flex: 1, 
            padding: 32, 
            fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
            overflowY: 'auto',
            overflowX: 'hidden',
            marginTop: '80px'
          }}>
        <StreamingStatus />

        {/* 🎓 Header */}
        <div
          style={{
            background: COLORS.primary,
            borderRadius: CARD_RADIUS,
            color: COLORS.white,
            padding: "32px 40px",
            marginBottom: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: SHADOW,
            minHeight: 160,
          }}
        >
          <div>
            <div style={{ fontSize: 15, opacity: 0.8, marginBottom: 8 }}>
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
              Selamat datang, {displayName}!
            </div>
            <div style={{ fontSize: 16, opacity: 0.9 }}>
              Berikut ringkasan aktivitas mengajar Anda hari ini.
            </div>
          </div>
          <span style={{ fontSize: 100 }}>🎓</span>
        </div>

        {/* 📊 Chart + Filter */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS,
            boxShadow: SHADOW,
            padding: 24,
            marginBottom: 32,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, color: COLORS.primary }}>📊 Nilai Rata-rata per Mapel</h3>

            <div style={{ display: "flex", gap: 10 }}>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 8,
                  padding: "6px 10px",
                  fontSize: 14,
                  color: COLORS.gray,
                }}
              >
                {availableClasses.map((k) => (
                  <option key={k} value={k}>
                    {k === "all" ? "Semua Kelas" : `Kelas ${k}`}
                  </option>
                ))}
              </select>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 8,
                  padding: "6px 10px",
                  fontSize: 14,
                  color: COLORS.gray,
                }}
              >
                <option value="all">Semua Kategori</option>
                <option value="tugas">Tugas</option>
                <option value="kuis">Kuis</option>
                <option value="uts">UTS</option>
                <option value="uas">UAS</option>
              </select>
            </div>
          </div>

          {filteredChartData.length === 0 ? (
            <div style={{ textAlign: "center", color: COLORS.gray, padding: 40 }}>Tidak ada data nilai</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={filteredChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis domain={[0, 100]} />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar dataKey="rataRata" fill={COLORS.primary} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* 📘 Tabel Nilai per Kelas */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS,
            boxShadow: SHADOW,
            padding: 24,
            marginBottom: 32,
          }}
        >
          <h3 style={{ color: COLORS.primary, fontWeight: 700, marginBottom: 16 }}>
            📘 Rata-rata Nilai per Kelas
          </h3>

          {tableData.length === 0 ? (
            <p style={{ color: COLORS.gray, textAlign: "center", padding: 20 }}>Belum ada data nilai</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f1f5f9" }}>
                  <th style={th}>Kelas</th>
                  <th style={th}>Tugas</th>
                  <th style={th}>Kuis</th>
                  <th style={th}>UTS</th>
                  <th style={th}>UAS</th>
                </tr>
              </thead>
             <tbody>
  {tableData.map((r, i) => (
    <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
      <td style={{ ...td, fontWeight: 700 }}>{r.kelas}</td>
      {["tugas", "kuis", "uts", "uas"].map((k) => {
        const value = Number(r[k as keyof typeof r] ?? 0); // pastikan number
        return (
          <td
            key={k}
            style={{
              ...td,
              background: heatColor(value),
              color: heatTextColor(value),
              textAlign: "center",
              cursor: 'pointer',
              position: 'relative'
            }}
            onMouseEnter={(e) => handleCellHover(e, k, value)}
            onMouseLeave={handleCellLeave}
          >
            {value.toFixed(2)}
          </td>
        );
      })}
    </tr>
  ))}
</tbody>

            </table>
          )}
        </div>

        {/* Tooltip untuk nilai rata-rata */}
        {tooltip.show && (
          <div
            style={{
              position: 'fixed',
              left: tooltip.x,
              top: tooltip.y,
              transform: 'translate(-50%, -100%)',
              background: '#1e293b',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              zIndex: 10000,
              pointerEvents: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              marginTop: '-8px'
            }}
          >
            {tooltip.content}
            <div
              style={{
                position: 'absolute',
                bottom: '-6px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderTop: '6px solid #1e293b'
              }}
            />
          </div>
        )}

        {/* 🕒 Deadline Terdekat */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS,
            padding: 24,
            marginBottom: 32,
            boxShadow: SHADOW,
          }}
        >
          <h3 style={{ color: COLORS.primary, marginBottom: 16, fontWeight: 700 }}>
            ⏰ Deadline Course Terdekat
          </h3>
          {upcomingAssignments.length === 0 ? (
            <p style={{ color: COLORS.gray }}>Tidak ada deadline mendekat</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {upcomingAssignments.map((a) => (
                <li
                  key={a.id}
                  style={{
                    padding: "8px 0",
                    borderBottom: `1px solid ${COLORS.border}`,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    <b>{a.title}</b> — {a.mapel}{" "}
                    {a.kelas && <span style={{ color: COLORS.gray }}>({a.kelas})</span>}
                  </span>
                  <span style={{ color: COLORS.gray }}>{formatDate(a.dueDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 🧾 Aktivitas Terbaru */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS,
            boxShadow: SHADOW,
            padding: 24,
            marginBottom: 32,
          }}
        >
          <h3 style={{ color: COLORS.primary, fontWeight: 700, marginBottom: 16 }}>
            🧾 Aktivitas Siswa Terbaru
          </h3>
          {activityFeed.length === 0 ? (
            <p style={{ color: COLORS.gray }}>Belum ada aktivitas terbaru</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {activityFeed.map((a, i) => (
                <li
                  key={i}
                  style={{
                    padding: "10px 0",
                    borderBottom: `1px solid ${COLORS.border}`,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    <b>{a.siswa}</b>{" "}
                    {a.status === "dinilai" ? "mendapat nilai" : "mengumpulkan"}{" "}
                    <b>{a.title}</b> ({a.mapel})
                    {a.kelas && <span style={{ color: COLORS.gray }}> • {a.kelas}</span>}
                  </span>
                  <span style={{ color: COLORS.gray }}>{timeAgo(a.waktu)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 📢 Pengumuman */}
        <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 16 }}>📢 Pengumuman Terbaru</div>
        <div
          style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS,
            boxShadow: SHADOW,
            padding: 24,
          }}
        >
          {pengumumanList.length === 0 ? (
            <div style={{ textAlign: "center", padding: "20px", color: COLORS.gray }}>
              Belum ada pengumuman
            </div>
          ) : (
            <>
              {currentPengumuman.map((p) => (
                <PengumumanCard key={p.id} pengumuman={p} />
              ))}
              {totalPages > 1 && (
                <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginTop: "16px" }}>
                  <button
                    onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                    disabled={page === 0}
                    style={{
                      padding: "8px 16px",
                      border: "none",
                      borderRadius: "8px",
                      background: page === 0 ? "#e0e0e0" : COLORS.primary,
                      color: page === 0 ? "#999" : COLORS.white,
                      cursor: page === 0 ? "not-allowed" : "pointer",
                    }}
                  >
                    Prev
                  </button>
                  <span style={{ color: COLORS.gray }}>
                    {page + 1} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
                    disabled={page === totalPages - 1}
                    style={{
                      padding: "8px 16px",
                      border: "none",
                      borderRadius: "8px",
                      background: page === totalPages - 1 ? "#e0e0e0" : COLORS.primary,
                      color: page === totalPages - 1 ? "#999" : COLORS.white,
                      cursor: page === totalPages - 1 ? "not-allowed" : "pointer",
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
          </main>
        </div>
      </div>
    </div>
  );
};

const th = {
  padding: 12,
  textAlign: "left" as const,
  fontWeight: 700,
  color: "#1e293b",
  fontSize: 14,
};

const td = {
  padding: 10,
  color: "#475569",
  fontSize: 14,
};

export default Dashboard;
