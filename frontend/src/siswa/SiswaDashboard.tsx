import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import SiswaSidebar from "./SiswaSidebar";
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
  Cell,
} from "recharts";
import {
  BookOpen,
  CheckCircle,
  TrendingUp,
  Clock,
  Award,
  Target,
  Calendar,
  Megaphone,
  BarChart3,
  Filter,
  Star,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

const COLORS = {
  primary: "#3b82f6",
  primaryDark: "#2563eb",
  primaryLight: "#eff6ff",
  success: "#10b981",
  successLight: "#d1fae5",
  warning: "#f59e0b",
  warningLight: "#fef3c7",
  danger: "#ef4444",
  dangerLight: "#fee2e2",
  purple: "#8b5cf6",
  purpleLight: "#ede9fe",
  teal: "#14b8a6",
  tealLight: "#ccfbf1",
  pink: "#ec4899",
  pinkLight: "#fce7f3",
  gray: "#64748b",
  grayLight: "#f1f5f9",
  grayDark: "#334155",
  white: "#ffffff",
  bg: "#f8fafc",
  border: "#e2e8f0",
  text: "#1e293b",
  textLight: "#475569",
};

const SiswaDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<any>({});
  const [chartData, setChartData] = useState<any[]>([]);
  const [activeAssignments, setActiveAssignments] = useState<any[]>([]);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [recentScores, setRecentScores] = useState<any[]>([]);
  const [pengumumanList, setPengumumanList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const formatScore = (score: any): string => {
    if (typeof score === "number") {
      return score.toFixed(1);
    }
    if (typeof score === "string") {
      const num = parseFloat(score);
      return isNaN(num) ? "0.0" : num.toFixed(1);
    }
    return "0.0";
  };

  const getNumberValue = (value: any): number => {
    if (typeof value === "number") {
      return value;
    }
    if (typeof value === "string") {
      const num = parseFloat(value);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  const filteredChartData =
    selectedType === "all"
      ? chartData
      : chartData.filter((item) => item.type === selectedType);

  useEffect(() => {
    if (!user) return;

    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [summaryRes, activeRes, scoreRes, pengumumanRes] =
          await Promise.all([
            fetch(
              `http://localhost:4000/api/siswa/dashboard/${user.id}/summary`
            ),
            fetch(
              `http://localhost:4000/api/siswa/dashboard/${user.id}/active-assignments`
            ),
            fetch(
              `http://localhost:4000/api/siswa/dashboard/${user.id}/recent-scores`
            ),
            fetch(`http://localhost:4000/api/pengumuman/role/siswa`),
          ]);

        if (summaryRes.ok) {
          const data = await summaryRes.json();
          if (data.success) {
            setSummary(data.data);
            setChartData(data.data.chartData || []);
          }
        }

        if (activeRes.ok) {
          const data = await activeRes.json();
          if (data.success) setActiveAssignments(data.data.activeList || []);
        }

        if (scoreRes.ok) {
          const data = await scoreRes.json();
          if (data.success) setRecentScores(data.data || []);
        }

        if (pengumumanRes.ok) {
          const data = await pengumumanRes.json();
          if (data.success) setPengumumanList(data.data || []);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      }
      setLoading(false);
    };

    fetchDashboard();
  }, [user]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return COLORS.success;
    if (score >= 60) return COLORS.warning;
    return COLORS.danger;
  };

  const getCategoryColor = (category: string) => {
    const colors: any = {
      tugas: COLORS.teal,
      kuis: COLORS.purple,
      uts: COLORS.danger,
      uas: COLORS.success,
    };
    return colors[category?.toLowerCase()] || COLORS.gray;
  };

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
                Memuat dashboard...
              </p>
            </div>
          </main>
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

  const rataRataPerKategori = summary?.rataRataPerKategori || {};

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: COLORS.bg,
      }}
    >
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
              fontFamily:
                "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            }}
          >
            {/* ✅ Container wrapper dengan max-width dan margin auto untuk centering */}
            <div
              style={{
                maxWidth: "1600px",
                width: "100%",
                margin: "0 auto",
              }}
            >
              {/* Header with Gradient */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                  borderRadius: "clamp(16px, 3vw, 24px)",
                  padding: "clamp(24px, 4vw, 40px)",
                  marginBottom: "clamp(24px, 4vw, 36px)",
                  color: COLORS.white,
                  boxShadow: "0 12px 40px rgba(59, 130, 246, 0.25)",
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

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "clamp(16px, 3vw, 24px)",
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  <div>
                    <h1
                      style={{
                        fontSize: "clamp(24px, 5vw, 36px)",
                        fontWeight: 800,
                        marginBottom: 10,
                        margin: 0,
                        lineHeight: 1.2,
                      }}
                    >
                      Dashboard Siswa
                    </h1>
                    <p
                      style={{
                        margin: 0,
                        opacity: 0.95,
                        fontSize: "clamp(14px, 2vw, 17px)",
                        marginTop: 8,
                      }}
                    >
                      Selamat datang kembali,{" "}
                      <strong>{user?.name || "Siswa"}</strong>! Semangat belajar
                      hari ini 🚀
                    </p>
                  </div>
                  <div
                    style={{
                      fontSize: "clamp(48px, 10vw, 72px)",
                      filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.15))",
                    }}
                  >
                    📚
                  </div>
                </div>
              </div>

              {/* Main Stats - Responsive Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                  gap: "clamp(16px, 3vw, 24px)",
                  marginBottom: "clamp(24px, 4vw, 32px)",
                }}
              >
                <StatCard
                  icon={
                    <BookOpen
                      size={window.innerWidth <= 768 ? 24 : 32}
                      strokeWidth={2.5}
                    />
                  }
                  label="Total Course"
                  value={summary.totalTugas || 0}
                  color={COLORS.primary}
                  bgGradient={`linear-gradient(135deg, ${COLORS.primaryLight} 0%, #dbeafe 100%)`}
                />
                <StatCard
                  icon={
                    <CheckCircle
                      size={window.innerWidth <= 768 ? 24 : 32}
                      strokeWidth={2.5}
                    />
                  }
                  label="Sudah Dinilai"
                  value={summary.sudahDinilai || 0}
                  color={COLORS.success}
                  bgGradient={`linear-gradient(135deg, ${COLORS.successLight} 0%, #a7f3d0 100%)`}
                />
                <StatCard
                  icon={
                    <TrendingUp
                      size={window.innerWidth <= 768 ? 24 : 32}
                      strokeWidth={2.5}
                    />
                  }
                  label="Rata-rata Nilai"
                  value={formatScore(summary.rataRataNilai)}
                  color={COLORS.warning}
                  bgGradient={`linear-gradient(135deg, ${COLORS.warningLight} 0%, #fde68a 100%)`}
                />
              </div>

              {/* Category Stats */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: "clamp(16px, 3vw, 20px)",
                  padding: "clamp(20px, 4vw, 32px)",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                  border: `2px solid ${COLORS.border}`,
                  marginBottom: "clamp(24px, 4vw, 32px)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "clamp(10px, 2vw, 12px)",
                    marginBottom: "clamp(20px, 3vw, 28px)",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      background: COLORS.primaryLight,
                      padding: "clamp(10px, 2vw, 12px)",
                      borderRadius: "clamp(10px, 2vw, 12px)",
                    }}
                  >
                    <Target
                      size={window.innerWidth <= 768 ? 22 : 28}
                      color={COLORS.primary}
                      strokeWidth={2.5}
                    />
                  </div>
                  <h3
                    style={{
                      fontSize: "clamp(18px, 3vw, 22px)",
                      fontWeight: 800,
                      color: COLORS.text,
                      margin: 0,
                    }}
                  >
                    Rata-rata Nilai per Kategori
                  </h3>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(min(100%, 140px), 1fr))",
                    gap: "clamp(12px, 2vw, 20px)",
                  }}
                >
                  {[
                    {
                      label: "Tugas",
                      key: "tugas",
                      color: COLORS.teal,
                      bg: COLORS.tealLight,
                      icon: "📝",
                    },
                    {
                      label: "Kuis",
                      key: "kuis",
                      color: COLORS.purple,
                      bg: COLORS.purpleLight,
                      icon: "🏆",
                    },
                    {
                      label: "UTS",
                      key: "uts",
                      color: COLORS.danger,
                      bg: COLORS.dangerLight,
                      icon: "📖",
                    },
                    {
                      label: "UAS",
                      key: "uas",
                      color: COLORS.success,
                      bg: COLORS.successLight,
                      icon: "🎓",
                    },
                  ].map((cat) => (
                    <div
                      key={cat.key}
                      style={{
                        background: cat.bg,
                        borderRadius: "clamp(12px, 2vw, 16px)",
                        padding: "clamp(16px, 3vw, 24px)",
                        border: `2px solid ${cat.color}40`,
                        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        cursor: "pointer",
                        position: "relative",
                        overflow: "hidden",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-6px)";
                        e.currentTarget.style.boxShadow = `0 12px 28px ${cat.color}30`;
                        e.currentTarget.style.borderColor = cat.color;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                        e.currentTarget.style.borderColor = `${cat.color}40`;
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          top: -20,
                          right: -20,
                          fontSize: "clamp(40px, 8vw, 60px)",
                          opacity: 0.15,
                        }}
                      >
                        {cat.icon}
                      </div>
                      <div
                        style={{
                          fontSize: "clamp(11px, 1.5vw, 13px)",
                          color: COLORS.textLight,
                          marginBottom: "clamp(6px, 1.5vw, 8px)",
                          fontWeight: 600,
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          position: "relative",
                        }}
                      >
                        {cat.label}
                      </div>
                      <div
                        style={{
                          fontSize: "clamp(26px, 5vw, 34px)",
                          fontWeight: 800,
                          color: cat.color,
                          position: "relative",
                          lineHeight: 1,
                        }}
                      >
                        {formatScore(rataRataPerKategori[cat.key])}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chart Section */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: "clamp(16px, 3vw, 20px)",
                  padding: "clamp(20px, 4vw, 32px)",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                  border: `2px solid ${COLORS.border}`,
                  marginBottom: "clamp(24px, 4vw, 32px)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "clamp(20px, 3vw, 28px)",
                    flexWrap: "wrap",
                    gap: "clamp(16px, 3vw, 20px)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "clamp(10px, 2vw, 12px)",
                      flex: "1 1 auto",
                      minWidth: "fit-content",
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.primaryLight,
                        padding: "clamp(10px, 2vw, 12px)",
                        borderRadius: "clamp(10px, 2vw, 12px)",
                      }}
                    >
                      <BarChart3
                        size={window.innerWidth <= 768 ? 22 : 28}
                        color={COLORS.primary}
                        strokeWidth={2.5}
                      />
                    </div>
                    <h3
                      style={{
                        fontSize: "clamp(16px, 3vw, 22px)",
                        fontWeight: 800,
                        color: COLORS.text,
                        margin: 0,
                      }}
                    >
                      Rata-rata Nilai per Mata Pelajaran
                    </h3>
                  </div>

                  <div
                    style={{
                      position: "relative",
                      flex: "0 1 220px",
                      minWidth: "150px",
                    }}
                  >
                    <Filter
                      size={window.innerWidth <= 768 ? 18 : 20}
                      style={{
                        position: "absolute",
                        left: 16,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: COLORS.gray,
                        pointerEvents: "none",
                      }}
                    />
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      style={{
                        border: `2px solid ${COLORS.border}`,
                        borderRadius: "clamp(10px, 2vw, 12px)",
                        padding:
                          "clamp(10px, 2vw, 12px) clamp(16px, 3vw, 20px) clamp(10px, 2vw, 12px) clamp(40px, 6vw, 48px)",
                        fontSize: "clamp(13px, 2vw, 15px)",
                        color: COLORS.text,
                        outline: "none",
                        cursor: "pointer",
                        fontWeight: 600,
                        background: COLORS.bg,
                        transition: "all 0.2s ease",
                        fontFamily: "inherit",
                        width: "100%",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = COLORS.primary;
                        e.currentTarget.style.background = COLORS.white;
                        e.currentTarget.style.boxShadow =
                          "0 0 0 4px rgba(59, 130, 246, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = COLORS.border;
                        e.currentTarget.style.background = COLORS.bg;
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <option value="all">Semua Kategori</option>
                      <option value="tugas">📝 Tugas</option>
                      <option value="kuis">🏆 Kuis</option>
                      <option value="uts">📖 UTS</option>
                      <option value="uas">🎓 UAS</option>
                    </select>
                  </div>
                </div>

                {filteredChartData.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "clamp(40px, 6vw, 80px) clamp(20px, 4vw, 40px)",
                      color: COLORS.gray,
                    }}
                  >
                    <div
                      style={{
                        width: "clamp(80px, 12vw, 100px)",
                        height: "clamp(80px, 12vw, 100px)",
                        background: COLORS.grayLight,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 24px",
                      }}
                    >
                      <BarChart3
                        size={window.innerWidth <= 768 ? 36 : 48}
                        color={COLORS.gray}
                      />
                    </div>
                    <p
                      style={{
                        fontSize: "clamp(16px, 2vw, 18px)",
                        fontWeight: 700,
                        margin: 0,
                        color: COLORS.text,
                      }}
                    >
                      Belum ada data nilai
                    </p>
                    <p
                      style={{
                        fontSize: "clamp(13px, 2vw, 15px)",
                        marginTop: 10,
                        opacity: 0.7,
                        maxWidth: 400,
                        margin: "10px auto 0",
                      }}
                    >
                      Data akan muncul setelah guru memberikan nilai untuk course
                      yang sudah dikerjakan
                    </p>
                  </div>
                ) : (
                  <ResponsiveContainer
                    width="100%"
                    height={window.innerWidth <= 768 ? 300 : 350}
                  >
                    <BarChart
                      data={filteredChartData}
                      margin={{
                        top: 20,
                        right: window.innerWidth <= 768 ? 10 : 30,
                        left: window.innerWidth <= 768 ? -10 : 10,
                        bottom: 30,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={COLORS.border}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{
                          fill: COLORS.textLight,
                          fontSize: window.innerWidth <= 768 ? 11 : 13,
                        }}
                        angle={window.innerWidth <= 768 ? -45 : -20}
                        textAnchor="end"
                        height={90}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{
                          fill: COLORS.textLight,
                          fontSize: window.innerWidth <= 768 ? 11 : 13,
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: COLORS.white,
                          border: `2px solid ${COLORS.border}`,
                          borderRadius: 12,
                          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                          fontSize: window.innerWidth <= 768 ? 12 : 14,
                          fontWeight: 600,
                        }}
                        cursor={{ fill: "rgba(59, 130, 246, 0.08)" }}
                      />
                      <Bar
                        dataKey="rataRata"
                        radius={[12, 12, 0, 0]}
                        maxBarSize={60}
                      >
                        {filteredChartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={getScoreColor(getNumberValue(entry.rataRata))}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Recent Scores & Active Assignments - Responsive Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 350px), 1fr))",
                  gap: "clamp(20px, 4vw, 32px)",
                  marginBottom: "clamp(24px, 4vw, 32px)",
                }}
              >
                {/* Recent Scores */}
                <div
                  style={{
                    background: COLORS.white,
                    borderRadius: "clamp(16px, 3vw, 20px)",
                    padding: "clamp(20px, 4vw, 32px)",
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
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.successLight,
                        padding: "clamp(10px, 2vw, 12px)",
                        borderRadius: "clamp(10px, 2vw, 12px)",
                      }}
                    >
                      <Award
                        size={window.innerWidth <= 768 ? 22 : 28}
                        color={COLORS.success}
                        strokeWidth={2.5}
                      />
                    </div>
                    <h3
                      style={{
                        fontSize: "clamp(18px, 3vw, 22px)",
                        fontWeight: 800,
                        color: COLORS.text,
                        margin: 0,
                      }}
                    >
                      Nilai Terbaru
                    </h3>
                  </div>

                  {recentScores.length === 0 ? (
                    <div
                      style={{
                        textAlign: "center",
                        padding:
                          "clamp(40px, 6vw, 60px) clamp(16px, 3vw, 20px)",
                        color: COLORS.gray,
                      }}
                    >
                      <div
                        style={{
                          width: "clamp(60px, 10vw, 80px)",
                          height: "clamp(60px, 10vw, 80px)",
                          background: COLORS.grayLight,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          margin: "0 auto 20px",
                        }}
                      >
                        <Star
                          size={window.innerWidth <= 768 ? 32 : 40}
                          color={COLORS.gray}
                        />
                      </div>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: 700,
                          fontSize: "clamp(14px, 2vw, 16px)",
                          color: COLORS.text,
                        }}
                      >
                        Belum ada nilai
                      </p>
                      <p
                        style={{
                          fontSize: "clamp(12px, 2vw, 14px)",
                          marginTop: 10,
                          opacity: 0.7,
                          maxWidth: 300,
                          margin: "10px auto 0",
                        }}
                      >
                        Nilai akan muncul setelah guru memberikan penilaian
                      </p>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "clamp(12px, 2vw, 14px)",
                      }}
                    >
                      {recentScores.slice(0, 5).map((s, i) => (
                        <div
                          key={i}
                          style={{
                            padding: "clamp(16px, 3vw, 20px)",
                            background: COLORS.bg,
                            borderRadius: "clamp(12px, 2vw, 14px)",
                            border: `2px solid ${COLORS.border}`,
                            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateX(6px)";
                            e.currentTarget.style.boxShadow =
                              "0 8px 20px rgba(0,0,0,0.08)";
                            e.currentTarget.style.borderColor =
                              getCategoryColor(s.category);
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateX(0)";
                            e.currentTarget.style.boxShadow = "none";
                            e.currentTarget.style.borderColor = COLORS.border;
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              marginBottom: 12,
                              gap: 12,
                            }}
                          >
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: "clamp(14px, 2vw, 16px)",
                                  color: COLORS.text,
                                  marginBottom: 6,
                                  lineHeight: 1.4,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                }}
                              >
                                {s.title}
                              </div>
                              <div
                                style={{
                                  fontSize: "clamp(12px, 2vw, 14px)",
                                  color: COLORS.textLight,
                                  fontWeight: 500,
                                }}
                              >
                                {s.mapel}
                              </div>
                            </div>
                            <div
                              style={{
                                fontSize: "clamp(24px, 5vw, 32px)",
                                fontWeight: 800,
                                color: getScoreColor(getNumberValue(s.nilai)),
                                lineHeight: 1,
                                flexShrink: 0,
                              }}
                            >
                              {formatScore(s.nilai)}
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 8,
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                padding:
                                  "clamp(4px, 1vw, 6px) clamp(10px, 2vw, 14px)",
                                background: `${getCategoryColor(s.category)}20`,
                                color: getCategoryColor(s.category),
                                borderRadius: "clamp(12px, 2vw, 16px)",
                                fontSize: "clamp(10px, 1.5vw, 12px)",
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.5px",
                              }}
                            >
                              {s.category}
                            </span>
                            <span
                              style={{
                                fontSize: "clamp(11px, 1.5vw, 13px)",
                                color: COLORS.textLight,
                                fontWeight: 600,
                              }}
                            >
                              {new Date(s.tanggal).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active Assignments */}
                <div
                  style={{
                    background: COLORS.white,
                    borderRadius: "clamp(16px, 3vw, 20px)",
                    padding: "clamp(20px, 4vw, 32px)",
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
                    }}
                  >
                    <div
                      style={{
                        background: COLORS.warningLight,
                        padding: "clamp(10px, 2vw, 12px)",
                        borderRadius: "clamp(10px, 2vw, 12px)",
                      }}
                    >
                      <Clock
                        size={window.innerWidth <= 768 ? 22 : 28}
                        color={COLORS.warning}
                        strokeWidth={2.5}
                      />
                    </div>
                    <h3
                      style={{
                        fontSize: "clamp(18px, 3vw, 22px)",
                        fontWeight: 800,
                        color: COLORS.text,
                        margin: 0,
                      }}
                    >
                      Course Aktif
                    </h3>
                  </div>

                  {activeAssignments.length === 0 ? (
                    <div
                      style={{
                        textAlign: "center",
                        padding:
                          "clamp(40px, 6vw, 60px) clamp(16px, 3vw, 20px)",
                        color: COLORS.gray,
                      }}
                    >
                      <div
                        style={{
                          width: "clamp(60px, 10vw, 80px)",
                          height: "clamp(60px, 10vw, 80px)",
                          background: COLORS.grayLight,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          margin: "0 auto 20px",
                        }}
                      >
                        <CheckCircle
                          size={window.innerWidth <= 768 ? 32 : 40}
                          color={COLORS.gray}
                        />
                      </div>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: 700,
                          fontSize: "clamp(14px, 2vw, 16px)",
                          color: COLORS.text,
                        }}
                      >
                        Tidak ada course aktif
                      </p>
                      <p
                        style={{
                          fontSize: "clamp(12px, 2vw, 14px)",
                          marginTop: 10,
                          opacity: 0.7,
                          maxWidth: 300,
                          margin: "10px auto 0",
                        }}
                      >
                        Semua course sudah selesai atau belum ada course baru
                      </p>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "clamp(12px, 2vw, 14px)",
                      }}
                    >
                      {activeAssignments.slice(0, 5).map((t) => (
                        <div
                          key={t.id}
                          style={{
                            padding: "clamp(16px, 3vw, 20px)",
                            background: COLORS.bg,
                            borderRadius: "clamp(12px, 2vw, 14px)",
                            border: `2px solid ${COLORS.border}`,
                            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateX(6px)";
                            e.currentTarget.style.boxShadow =
                              "0 8px 20px rgba(0,0,0,0.08)";
                            e.currentTarget.style.borderColor = COLORS.primary;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateX(0)";
                            e.currentTarget.style.boxShadow = "none";
                            e.currentTarget.style.borderColor = COLORS.border;
                          }}
                          onClick={() =>
                            navigate(`/siswa/assignments/detail/${t.id}`)
                          }
                        >
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: "clamp(14px, 2vw, 16px)",
                              color: COLORS.text,
                              marginBottom: 12,
                              lineHeight: 1.4,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                            }}
                          >
                            {t.title}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 12,
                              fontSize: "clamp(12px, 2vw, 14px)",
                              flexWrap: "wrap",
                            }}
                          >
                            <div
                              style={{
                                color: COLORS.textLight,
                                fontWeight: 500,
                              }}
                            >
                              {t.mapel} • {t.category}
                            </div>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                color: COLORS.warning,
                                fontWeight: 700,
                                fontSize: "clamp(11px, 1.5vw, 13px)",
                              }}
                            >
                              <Calendar
                                size={window.innerWidth <= 768 ? 14 : 16}
                              />
                              {t.deadline
                                ? new Date(t.deadline).toLocaleDateString(
                                    "id-ID",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      year:
                                        window.innerWidth <= 768
                                          ? undefined
                                          : "numeric",
                                    }
                                  )
                                : "No deadline"}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Pengumuman */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: "clamp(16px, 3vw, 20px)",
                  padding: "clamp(20px, 4vw, 32px)",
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
                  }}
                >
                  <div
                    style={{
                      background: COLORS.primaryLight,
                      padding: "clamp(10px, 2vw, 12px)",
                      borderRadius: "clamp(10px, 2vw, 12px)",
                    }}
                  >
                    <Megaphone
                      size={window.innerWidth <= 768 ? 22 : 28}
                      color={COLORS.primary}
                      strokeWidth={2.5}
                    />
                  </div>
                  <h3
                    style={{
                      fontSize: "clamp(18px, 3vw, 22px)",
                      fontWeight: 800,
                      color: COLORS.text,
                      margin: 0,
                    }}
                  >
                    Pengumuman Terbaru
                  </h3>
                </div>

                {pengumumanList.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding:
                        "clamp(40px, 6vw, 60px) clamp(20px, 4vw, 40px)",
                      color: COLORS.gray,
                    }}
                  >
                    <div
                      style={{
                        width: "clamp(80px, 12vw, 100px)",
                        height: "clamp(80px, 12vw, 100px)",
                        background: COLORS.grayLight,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 24px",
                      }}
                    >
                      <AlertCircle
                        size={window.innerWidth <= 768 ? 36 : 48}
                        color={COLORS.gray}
                      />
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "clamp(16px, 2vw, 18px)",
                        color: COLORS.text,
                      }}
                    >
                      Tidak ada pengumuman
                    </p>
                    <p
                      style={{
                        fontSize: "clamp(13px, 2vw, 15px)",
                        marginTop: 12,
                        opacity: 0.7,
                        maxWidth: 400,
                        margin: "12px auto 0",
                      }}
                    >
                      Pengumuman baru dari sekolah akan muncul di sini
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "clamp(16px, 3vw, 20px)",
                    }}
                  >
                    {pengumumanList.slice(0, 3).map((p) => (
                      <PengumumanCard key={p.id} pengumuman={p} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          :root {
            --siswa-sidebar-width: 70px !important;
          }
        }
      `}</style>
    </div>
  );
};

// Enhanced Stat Card Component - Responsive
const StatCard = ({ icon, label, value, color, bgGradient }: any) => (
  <div
    style={{
      background: COLORS.white,
      borderRadius: "clamp(16px, 3vw, 20px)",
      padding: "clamp(20px, 3vw, 28px)",
      boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
      border: `2px solid ${COLORS.border}`,
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      position: "relative",
      overflow: "hidden",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-8px)";
      e.currentTarget.style.boxShadow = "0 16px 40px rgba(0,0,0,0.12)";
      e.currentTarget.style.borderColor = color;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.06)";
      e.currentTarget.style.borderColor = COLORS.border;
    }}
  >
    <div
      style={{
        position: "absolute",
        top: -30,
        right: -30,
        width: "clamp(80px, 15vw, 120px)",
        height: "clamp(80px, 15vw, 120px)",
        borderRadius: "50%",
        background: bgGradient,
        opacity: 0.3,
      }}
    />
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "clamp(12px, 3vw, 20px)",
        position: "relative",
      }}
    >
      <div
        style={{
          background: bgGradient,
          color: color,
          width: "clamp(56px, 10vw, 72px)",
          height: "clamp(56px, 10vw, 72px)",
          borderRadius: "clamp(12px, 2vw, 16px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 8px 20px ${color}30`,
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div
          style={{
            fontSize: "clamp(11px, 1.5vw, 13px)",
            color: COLORS.textLight,
            marginBottom: "clamp(6px, 1.5vw, 8px)",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: "clamp(28px, 5vw, 36px)",
            fontWeight: 800,
            color,
            lineHeight: 1,
          }}
        >
          {value}
        </div>
      </div>
    </div>
  </div>
);

export default SiswaDashboard;