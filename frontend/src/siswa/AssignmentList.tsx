import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SiswaSidebar from "./SiswaSidebar";
import { fetchJSON } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import ProfileTopBar from "../components/ProfileTopBar";
import {
  BookOpen,
  Calendar,
  Clock,
  FileText,
  Award,
  ArrowRight,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

const COLORS = {
  primary: "#3b82f6",
  primaryDark: "#2563eb",
  primaryLight: "#eff6ff",
  gray: "#64748b",
  grayLight: "#f1f5f9",
  grayDark: "#334155",
  border: "#e2e8f0",
  bg: "#f8fafc",
  white: "#ffffff",
  success: "#10b981",
  successLight: "#d1fae5",
  warning: "#f59e0b",
  warningLight: "#fef3c7",
  danger: "#ef4444",
  dangerLight: "#fee2e2",
  purple: "#8b5cf6",
  purpleLight: "#ede9fe",
  text: "#1e293b",
  textLight: "#475569",
};

export default function SiswaAssignmentList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const loadAssignments = async () => {
    try {
      if (!user?.id) return;
      setLoading(true);
      setError(null);

      console.log("📡 Memuat course untuk siswa ID:", user.id);

      // Fetch assignments
      const res = await fetchJSON(`/siswa/assignments/list/${user.id}`);

      console.log("📦 Response dari backend:", res);

      if (res?.success) {
        const assignmentsData = res.data || [];
        
        // Fetch submission history untuk mendapatkan status submission
        try {
          const historyRes = await fetchJSON(`/siswa/assignments/history/${user.id}`);
          if (historyRes?.success && historyRes.data) {
            const submissions = historyRes.data;
            
            // Enrich assignments dengan submission info
            const enrichedAssignments = assignmentsData.map((assignment: any) => {
              // Cari submission yang sesuai dengan assignment ini
              const submission = submissions.find((s: any) => 
                s.assignmentId === assignment.id || 
                (s.assignment && s.assignment.id === assignment.id)
              );
              
              const hasSubmission = !!submission;
              const score = submission?.score ?? null;
              const isGraded = score !== null && score !== undefined;
              
              console.log(`📋 Assignment ${assignment.id} (${assignment.title}):`, {
                hasSubmission,
                score,
                isGraded,
                submissionId: submission?.id
              });
              
              return {
                ...assignment,
                hasSubmission: hasSubmission,
                submission: submission || null,
                score: score,
                isGraded: isGraded
              };
            });
            
            console.log("✅ Enriched assignments:", enrichedAssignments);
            setAssignments(enrichedAssignments);
          } else {
            setAssignments(assignmentsData);
          }
        } catch (historyErr) {
          console.error("❌ Error load submission history:", historyErr);
          setAssignments(assignmentsData);
        }
      } else {
        setAssignments([]);
        setError(res?.message || "Gagal memuat daftar course.");
      }
    } catch (err: any) {
      console.error("❌ Error loadAssignments:", err);
      setError("Tidak dapat memuat data dari server.");
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) loadAssignments();
  }, [user?.id]);

  const filteredAssignments = assignments.filter((a) => {
    const matchCategory = filterCategory ? a.category === filterCategory : true;
    const matchSearch = searchTerm
      ? a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.mapel?.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    return matchCategory && matchSearch;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredAssignments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAssignments = filteredAssignments.slice(startIndex, endIndex);

  // Reset to page 1 when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCategory]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "tugas":
        return { bg: COLORS.primaryLight, color: COLORS.primary, icon: FileText };
      case "kuis":
        return { bg: COLORS.warningLight, color: COLORS.warning, icon: Award };
      case "uts":
        return { bg: COLORS.purpleLight, color: COLORS.purple, icon: BookOpen };
      case "uas":
        return { bg: COLORS.dangerLight, color: COLORS.danger, icon: Calendar };
      default:
        return { bg: COLORS.grayLight, color: COLORS.gray, icon: FileText };
    }
  };

  const isDeadlineNear = (dueDate: string) => {
    if (!dueDate) return false;
    const deadline = new Date(dueDate);
    const today = new Date();
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 2 && diffDays >= 0;
  };

  const totalTugas = assignments.filter((a) => a.category === "tugas").length;
  const totalKuis = assignments.filter((a) => a.category === "kuis").length;
  const totalUTS = assignments.filter((a) => a.category === "uts").length;
  const totalUAS = assignments.filter((a) => a.category === "uas").length;

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <SiswaSidebar />
        <div
          style={{
            flex: 1,
            marginLeft: "var(--siswa-sidebar-width, 280px)",
            display: "flex",
            flexDirection: "column",
            transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <ProfileTopBar settingsPath="/siswa/profile" profilePath="/siswa/profile" />
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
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
                Memuat daftar course...
              </p>
            </div>
          </div>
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

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: COLORS.bg,
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
              {/* HEADER */}
              <div style={{ marginBottom: "clamp(24px, 3vw, 36px)" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "clamp(12px, 2vw, 16px)",
                    marginBottom: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                      padding: "clamp(12px, 2vw, 16px)",
                      borderRadius: "clamp(12px, 2vw, 16px)",
                      boxShadow: "0 8px 24px rgba(59, 130, 246, 0.25)",
                    }}
                  >
                    <BookOpen size={window.innerWidth <= 768 ? 24 : 32} color={COLORS.white} />
                  </div>
                  <div>
                    <h1
                      style={{
                        fontSize: "clamp(24px, 4vw, 36px)",
                        fontWeight: 800,
                        color: COLORS.text,
                        margin: 0,
                        lineHeight: 1.2,
                      }}
                    >
                      Tugas & Ujian Saya
                    </h1>
                    <p
                      style={{
                        color: COLORS.textLight,
                        fontSize: "clamp(13px, 2vw, 16px)",
                        margin: "6px 0 0 0",
                      }}
                    >
                      Kelola dan kerjakan semua tugas, kuis, dan ujian yang diberikan
                    </p>
                  </div>
                </div>
              </div>

              {/* STATISTICS CARDS */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
                  gap: "clamp(12px, 2vw, 20px)",
                  marginBottom: "clamp(20px, 3vw, 32px)",
                }}
              >
                {[
                  { label: "Total Tugas", count: totalTugas, color: COLORS.primary, bgColor: COLORS.primaryLight, Icon: FileText },
                  { label: "Total Kuis", count: totalKuis, color: COLORS.warning, bgColor: COLORS.warningLight, Icon: Award },
                  { label: "Total UTS", count: totalUTS, color: COLORS.purple, bgColor: COLORS.purpleLight, Icon: BookOpen },
                  { label: "Total UAS", count: totalUAS, color: COLORS.danger, bgColor: COLORS.dangerLight, Icon: Calendar },
                ].map(({ label, count, color, bgColor, Icon }) => (
                  <div
                    key={label}
                    style={{
                      background: COLORS.white,
                      borderRadius: "clamp(12px, 2vw, 16px)",
                      padding: "clamp(16px, 3vw, 24px)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                      border: `2px solid ${COLORS.border}`,
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      position: "relative",
                      overflow: "hidden",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-6px)";
                      e.currentTarget.style.boxShadow = `0 12px 28px ${color}33`;
                      e.currentTarget.style.borderColor = color;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.06)";
                      e.currentTarget.style.borderColor = COLORS.border;
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: -20,
                        right: -20,
                        width: "clamp(60px, 10vw, 100px)",
                        height: "clamp(60px, 10vw, 100px)",
                        borderRadius: "50%",
                        background: bgColor,
                        opacity: 0.5,
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "clamp(12px, 2vw, 16px)",
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          background: `linear-gradient(135deg, ${bgColor} 0%, ${bgColor}dd 100%)`,
                          padding: "clamp(10px, 2vw, 16px)",
                          borderRadius: "clamp(10px, 2vw, 14px)",
                          boxShadow: `0 4px 12px ${color}26`,
                        }}
                      >
                        <Icon size={window.innerWidth <= 768 ? 20 : 28} color={color} strokeWidth={2.5} />
                      </div>
                      <div>
                        <p
                          style={{
                            fontSize: "clamp(11px, 1.5vw, 13px)",
                            color: COLORS.textLight,
                            margin: "0 0 6px 0",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                          }}
                        >
                          {label}
                        </p>
                        <p
                          style={{
                            fontSize: "clamp(24px, 4vw, 32px)",
                            fontWeight: 800,
                            color: color,
                            margin: 0,
                            lineHeight: 1,
                          }}
                        >
                          {count}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* SEARCH & FILTER */}
              <div
                style={{
                  background: COLORS.white,
                  borderRadius: "clamp(12px, 2vw, 16px)",
                  padding: "clamp(16px, 3vw, 24px)",
                  marginBottom: "clamp(20px, 3vw, 28px)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                  border: `2px solid ${COLORS.border}`,
                  display: "flex",
                  gap: "clamp(12px, 2vw, 16px)",
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                {/* Search */}
                <div
                  style={{
                    position: "relative",
                    flex: "1 1 250px",
                    minWidth: "200px",
                  }}
                >
                  <Search
                    size={window.innerWidth <= 768 ? 18 : 20}
                    style={{
                      position: "absolute",
                      left: 16,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: COLORS.gray,
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Cari tugas atau mata pelajaran..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "clamp(12px, 2vw, 14px) 16px clamp(12px, 2vw, 14px) clamp(40px, 6vw, 48px)",
                      borderRadius: "clamp(10px, 2vw, 12px)",
                      border: `2px solid ${COLORS.border}`,
                      fontSize: "clamp(13px, 2vw, 15px)",
                      fontFamily: "inherit",
                      transition: "all 0.2s ease",
                      background: COLORS.bg,
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.background = COLORS.white;
                      e.currentTarget.style.boxShadow = "0 0 0 4px rgba(59, 130, 246, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.background = COLORS.bg;
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Filter */}
                <div style={{ position: "relative", flex: "0 1 220px", minWidth: "150px" }}>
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
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "clamp(12px, 2vw, 14px) 16px clamp(12px, 2vw, 14px) clamp(40px, 6vw, 48px)",
                      borderRadius: "clamp(10px, 2vw, 12px)",
                      border: `2px solid ${COLORS.border}`,
                      fontSize: "clamp(13px, 2vw, 15px)",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      background: COLORS.bg,
                      transition: "all 0.2s ease",
                      appearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 12px center",
                      backgroundSize: "20px",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.background = COLORS.white;
                      e.currentTarget.style.boxShadow = "0 0 0 4px rgba(59, 130, 246, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.background = COLORS.bg;
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <option value="">Semua Kategori</option>
                    <option value="tugas">📝 Tugas</option>
                    <option value="kuis">🏆 Kuis</option>
                    <option value="uts">📖 UTS</option>
                    <option value="uas">📅 UAS</option>
                  </select>
                </div>

                {/* Results Count */}
                <div
                  style={{
                    padding: "clamp(8px, 2vw, 10px) clamp(14px, 3vw, 20px)",
                    background: COLORS.primaryLight,
                    borderRadius: "clamp(18px, 3vw, 24px)",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <TrendingUp size={window.innerWidth <= 768 ? 16 : 18} color={COLORS.primary} />
                  <span
                    style={{
                      fontSize: "clamp(12px, 2vw, 14px)",
                      fontWeight: 700,
                      color: COLORS.primary,
                    }}
                  >
                    {filteredAssignments.length} Tugas
                  </span>
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div
                  style={{
                    background: COLORS.dangerLight,
                    border: `2px solid #fca5a5`,
                    borderRadius: "clamp(12px, 2vw, 16px)",
                    padding: "clamp(16px, 3vw, 24px)",
                    marginBottom: "clamp(20px, 3vw, 28px)",
                    display: "flex",
                    alignItems: "center",
                    gap: "clamp(12px, 2vw, 16px)",
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={{
                      background: COLORS.white,
                      padding: "clamp(8px, 2vw, 12px)",
                      borderRadius: "clamp(10px, 2vw, 12px)",
                    }}
                  >
                    <AlertCircle size={window.innerWidth <= 768 ? 20 : 28} color={COLORS.danger} />
                  </div>
                  <div>
                    <h4
                      style={{
                        color: COLORS.danger,
                        margin: "0 0 4px 0",
                        fontWeight: 700,
                        fontSize: "clamp(14px, 2vw, 16px)",
                      }}
                    >
                      Terjadi Kesalahan
                    </h4>
                    <p
                      style={{
                        color: COLORS.danger,
                        margin: 0,
                        fontSize: "clamp(12px, 1.5vw, 14px)",
                        opacity: 0.9,
                      }}
                    >
                      {error}
                    </p>
                  </div>
                </div>
              )}

              {/* ASSIGNMENTS LIST */}
              {!error && filteredAssignments.length === 0 ? (
                <div
                  style={{
                    background: COLORS.white,
                    borderRadius: "clamp(16px, 3vw, 20px)",
                    padding: "clamp(40px, 6vw, 80px) clamp(20px, 4vw, 40px)",
                    textAlign: "center",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                    border: `2px solid ${COLORS.border}`,
                  }}
                >
                  <div
                    style={{
                      width: "clamp(80px, 12vw, 120px)",
                      height: "clamp(80px, 12vw, 120px)",
                      background: COLORS.grayLight,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 24px",
                    }}
                  >
                    <BookOpen size={window.innerWidth <= 768 ? 32 : 50} color={COLORS.gray} />
                  </div>
                  <h3
                    style={{
                      color: COLORS.text,
                      fontSize: "clamp(18px, 3vw, 24px)",
                      fontWeight: 700,
                      marginBottom: 12,
                    }}
                  >
                    {searchTerm || filterCategory ? "Tidak ada course yang sesuai" : "Belum ada course"}
                  </h3>
                  <p
                    style={{
                      color: COLORS.textLight,
                      fontSize: "clamp(13px, 2vw, 16px)",
                      maxWidth: 480,
                      margin: "0 auto",
                      lineHeight: 1.6,
                    }}
                  >
                    {searchTerm || filterCategory
                      ? "Coba ubah kata kunci pencarian atau filter kategori Anda"
                      : "Course akan muncul di sini ketika guru memberikan course baru"}
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
                    gap: "clamp(16px, 3vw, 24px)",
                  }}
                >
                  {paginatedAssignments.map((a, i) => {
                    const categoryStyle = getCategoryColor(a.category);
                    const CategoryIcon = categoryStyle.icon;
                    const isNearDeadline = isDeadlineNear(a.dueDate);
                    
                    // Determine status: belum dikerjakan, sudah dikerjakan, atau dinilai
                    const hasSubmission = a.hasSubmission === true || !!a.submission;
                    const isGraded = a.isGraded === true || (a.score !== null && a.score !== undefined);
                    
                    let statusInfo = null;
                    if (isGraded) {
                      // Status: Dinilai (setelah dinilai guru)
                      statusInfo = { text: 'Dinilai', color: COLORS.success, bg: COLORS.successLight, icon: Award };
                    } else if (hasSubmission) {
                      // Status: Sudah dikerjakan (setelah submit)
                      statusInfo = { text: 'Sudah dikerjakan', color: COLORS.primary, bg: COLORS.primaryLight, icon: CheckCircle };
                    } else {
                      // Status: SEGERA (belum dikerjakan)
                      statusInfo = { text: 'SEGERA!', color: COLORS.danger, bg: COLORS.dangerLight, icon: Clock };
                    }

                    return (
                      <div
                        key={i}
                        style={{
                          background: COLORS.white,
                          borderRadius: "clamp(12px, 2vw, 16px)",
                          border: `2px solid ${COLORS.border}`,
                          overflow: "hidden",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                          display: "flex",
                          flexDirection: "column",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "translateY(-8px)";
                          e.currentTarget.style.boxShadow = "0 16px 32px rgba(0,0,0,0.12)";
                          e.currentTarget.style.borderColor = categoryStyle.color;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.06)";
                          e.currentTarget.style.borderColor = COLORS.border;
                        }}
                      >
                        {/* Header */}
                        <div
                          style={{
                            background: `linear-gradient(135deg, ${categoryStyle.bg} 0%, ${categoryStyle.bg}dd 100%)`,
                            padding: "clamp(16px, 3vw, 20px) clamp(20px, 3vw, 24px)",
                            display: "flex",
                            alignItems: "center",
                            gap: "clamp(10px, 2vw, 14px)",
                            position: "relative",
                            overflow: "hidden",
                            flexWrap: "wrap",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              top: -20,
                              right: -20,
                              width: "clamp(50px, 8vw, 80px)",
                              height: "clamp(50px, 8vw, 80px)",
                              borderRadius: "50%",
                              background: COLORS.white,
                              opacity: 0.3,
                            }}
                          />
                          <div
                            style={{
                              background: COLORS.white,
                              padding: "clamp(8px, 1.5vw, 10px)",
                              borderRadius: "clamp(8px, 1.5vw, 10px)",
                              boxShadow: "0 4px 8px rgba(0,0,0,0.08)",
                            }}
                          >
                            <CategoryIcon size={window.innerWidth <= 768 ? 20 : 24} color={categoryStyle.color} strokeWidth={2.5} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <span
                              style={{
                                fontSize: "clamp(11px, 1.5vw, 13px)",
                                fontWeight: 700,
                                color: categoryStyle.color,
                                textTransform: "uppercase",
                                letterSpacing: "1px",
                              }}
                            >
                              {a.category}
                            </span>
                          </div>
                          {statusInfo && (
                            <div
                              style={{
                                background: statusInfo.color,
                                color: COLORS.white,
                                padding: "clamp(4px, 1vw, 6px) clamp(10px, 2vw, 14px)",
                                borderRadius: "clamp(12px, 2vw, 16px)",
                                fontSize: "clamp(10px, 1.5vw, 11px)",
                                fontWeight: 700,
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                boxShadow: `0 4px 8px ${statusInfo.color}40`,
                              }}
                            >
                              {statusInfo.icon && <statusInfo.icon size={window.innerWidth <= 768 ? 12 : 14} />}
                              {statusInfo.text}
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div style={{ padding: "clamp(16px, 3vw, 24px)", flex: 1 }}>
                          <h3
                            style={{
                              color: COLORS.text,
                              fontWeight: 700,
                              fontSize: "clamp(16px, 2.5vw, 19px)",
                              marginBottom: "clamp(12px, 2vw, 16px)",
                              lineHeight: 1.5,
                              minHeight: "clamp(40px, 6vw, 58px)",
                            }}
                          >
                            {a.title}
                          </h3>

                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "clamp(10px, 2vw, 12px)",
                            }}
                          >
                            {/* Mapel */}
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                padding: "clamp(8px, 1.5vw, 10px) clamp(10px, 2vw, 12px)",
                                background: COLORS.bg,
                                borderRadius: "clamp(8px, 1.5vw, 10px)",
                              }}
                            >
                              <BookOpen size={window.innerWidth <= 768 ? 16 : 18} color={COLORS.textLight} />
                              <span
                                style={{
                                  color: COLORS.text,
                                  fontSize: "clamp(12px, 2vw, 14px)",
                                  fontWeight: 600,
                                }}
                              >
                                {a.mapel}
                              </span>
                            </div>

                            {/* Tipe */}
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                padding: "clamp(8px, 1.5vw, 10px) clamp(10px, 2vw, 12px)",
                                background: COLORS.bg,
                                borderRadius: "clamp(8px, 1.5vw, 10px)",
                              }}
                            >
                              <FileText size={window.innerWidth <= 768 ? 16 : 18} color={COLORS.textLight} />
                              <span
                                style={{
                                  color: COLORS.text,
                                  fontSize: "clamp(12px, 2vw, 14px)",
                                  fontWeight: 600,
                                }}
                              >
                                {a.type?.replace("_", " ") || "-"}
                              </span>
                            </div>

                            {/* Due Date */}
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                padding: "clamp(8px, 1.5vw, 10px) clamp(10px, 2vw, 12px)",
                                background: isNearDeadline ? COLORS.dangerLight : COLORS.bg,
                                borderRadius: "clamp(8px, 1.5vw, 10px)",
                                border: isNearDeadline ? `2px solid ${COLORS.danger}` : "none",
                              }}
                            >
                              <Calendar size={window.innerWidth <= 768 ? 16 : 18} color={isNearDeadline ? COLORS.danger : COLORS.textLight} />
                              <span
                                style={{
                                  color: isNearDeadline ? COLORS.danger : COLORS.text,
                                  fontSize: "clamp(12px, 2vw, 14px)",
                                  fontWeight: isNearDeadline ? 700 : 600,
                                }}
                              >
                                {a.dueDate
                                  ? new Date(a.dueDate).toLocaleDateString("id-ID", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : "Tanpa deadline"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Footer */}
                        <div
                          style={{
                            padding: "clamp(16px, 3vw, 20px) clamp(20px, 3vw, 24px)",
                            borderTop: `2px solid ${COLORS.border}`,
                            background: COLORS.bg,
                          }}
                        >
                          <button
                            onClick={() => navigate(`/siswa/assignments/detail/${a.id}`)}
                            style={{
                              width: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 10,
                              background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                              color: COLORS.white,
                              padding: "clamp(12px, 2vw, 14px) clamp(16px, 3vw, 20px)",
                              borderRadius: "clamp(10px, 2vw, 12px)",
                              border: "none",
                              cursor: "pointer",
                              fontWeight: 700,
                              fontSize: "clamp(13px, 2vw, 15px)",
                              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "scale(1.03)";
                              e.currentTarget.style.boxShadow = "0 8px 20px rgba(59, 130, 246, 0.4)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                              e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
                            }}
                          >
                            Lihat & Kerjakan
                            <ArrowRight size={window.innerWidth <= 768 ? 16 : 18} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* PAGINATION */}
              {!error && filteredAssignments.length > 0 && totalPages > 1 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "clamp(8px, 1.5vw, 12px)",
                    marginTop: "clamp(24px, 4vw, 32px)",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    style={{
                      padding: "clamp(10px, 2vw, 12px) clamp(16px, 3vw, 20px)",
                      borderRadius: "clamp(8px, 1.5vw, 10px)",
                      border: `2px solid ${COLORS.border}`,
                      background: currentPage === 1 ? COLORS.grayLight : COLORS.white,
                      color: currentPage === 1 ? COLORS.gray : COLORS.text,
                      fontWeight: 600,
                      fontSize: "clamp(13px, 2vw, 14px)",
                      cursor: currentPage === 1 ? "not-allowed" : "pointer",
                      transition: "all 0.2s ease",
                      outline: "none",
                      opacity: currentPage === 1 ? 0.5 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== 1) {
                        e.currentTarget.style.background = COLORS.primaryLight;
                        e.currentTarget.style.borderColor = COLORS.primary;
                        e.currentTarget.style.color = COLORS.primary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== 1) {
                        e.currentTarget.style.background = COLORS.white;
                        e.currentTarget.style.borderColor = COLORS.border;
                        e.currentTarget.style.color = COLORS.text;
                      }
                    }}
                  >
                    Sebelumnya
                  </button>

                  <div
                    style={{
                      display: "flex",
                      gap: "clamp(6px, 1vw, 8px)",
                      alignItems: "center",
                      flexWrap: "wrap",
                      justifyContent: "center",
                    }}
                  >
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            style={{
                              minWidth: "clamp(36px, 5vw, 40px)",
                              height: "clamp(36px, 5vw, 40px)",
                              borderRadius: "clamp(8px, 1.5vw, 10px)",
                              border: `2px solid ${
                                currentPage === page ? COLORS.primary : COLORS.border
                              }`,
                              background:
                                currentPage === page
                                  ? `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`
                                  : COLORS.white,
                              color: currentPage === page ? COLORS.white : COLORS.text,
                              fontWeight: currentPage === page ? 700 : 600,
                              fontSize: "clamp(13px, 2vw, 14px)",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                              outline: "none",
                              boxShadow:
                                currentPage === page
                                  ? "0 4px 12px rgba(59, 130, 246, 0.3)"
                                  : "none",
                            }}
                            onMouseEnter={(e) => {
                              if (currentPage !== page) {
                                e.currentTarget.style.background = COLORS.primaryLight;
                                e.currentTarget.style.borderColor = COLORS.primary;
                                e.currentTarget.style.color = COLORS.primary;
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (currentPage !== page) {
                                e.currentTarget.style.background = COLORS.white;
                                e.currentTarget.style.borderColor = COLORS.border;
                                e.currentTarget.style.color = COLORS.text;
                              }
                            }}
                          >
                            {page}
                          </button>
                        );
                      } else if (
                        page === currentPage - 2 ||
                        page === currentPage + 2
                      ) {
                        return (
                          <span
                            key={page}
                            style={{
                              color: COLORS.gray,
                              fontSize: "clamp(13px, 2vw, 14px)",
                              padding: "0 4px",
                            }}
                          >
                            ...
                          </span>
                        );
                      }
                      return null;
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: "clamp(10px, 2vw, 12px) clamp(16px, 3vw, 20px)",
                      borderRadius: "clamp(8px, 1.5vw, 10px)",
                      border: `2px solid ${COLORS.border}`,
                      background: currentPage === totalPages ? COLORS.grayLight : COLORS.white,
                      color: currentPage === totalPages ? COLORS.gray : COLORS.text,
                      fontWeight: 600,
                      fontSize: "clamp(13px, 2vw, 14px)",
                      cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                      transition: "all 0.2s ease",
                      outline: "none",
                      opacity: currentPage === totalPages ? 0.5 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== totalPages) {
                        e.currentTarget.style.background = COLORS.primaryLight;
                        e.currentTarget.style.borderColor = COLORS.primary;
                        e.currentTarget.style.color = COLORS.primary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== totalPages) {
                        e.currentTarget.style.background = COLORS.white;
                        e.currentTarget.style.borderColor = COLORS.border;
                        e.currentTarget.style.color = COLORS.text;
                      }
                    }}
                  >
                    Selanjutnya
                  </button>

                  <div
                    style={{
                      padding: "clamp(8px, 1.5vw, 10px) clamp(12px, 2vw, 16px)",
                      background: COLORS.primaryLight,
                      borderRadius: "clamp(8px, 1.5vw, 10px)",
                      fontSize: "clamp(12px, 1.5vw, 13px)",
                      fontWeight: 600,
                      color: COLORS.primary,
                    }}
                  >
                    Halaman {currentPage} dari {totalPages}
                  </div>
                </div>
              )}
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
}