import React, { useEffect, useState } from "react";
import GuruSidebar from "./GuruSidebar";
import { useAuth } from "../context/AuthContext";
import ProfileTopBar from "../components/ProfileTopBar";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

const COLORS = {
  primary: "#2563EB",
  border: "#e5e7eb",
  bg: "#f8fafc",
  text: "#1e293b",
  subtext: "#64748b",
  white: "#ffffff",
  shadow: "0 4px 24px rgba(37,99,235,0.08)",
};

interface LiveHistoryItem {
  id: string;
  mapel: string;
  kelas: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  viewers: number;
  videoUrl?: string;
}

const ITEMS_PER_PAGE = 8; // ✅ batas tiap halaman

const LiveHistory: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<LiveHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1); // ✅ pagination state
  const { showModal, modalElement } = useModalNotifikasi();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        if (!user?.name) {
          setError("User tidak ditemukan.");
          return;
        }

        const res = await fetch(
          `http://localhost:4000/api/livestream/history/${encodeURIComponent(user.name)}`
        );
        if (!res.ok) throw new Error("Gagal mengambil data riwayat.");

        const data = await res.json();
        setHistory(data.data || []);
      } catch (err) {
        console.error("Error fetching history:", err);
        setError("Gagal memuat data riwayat live streaming.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDuration = (hours?: number) => {
    if (!hours || isNaN(hours)) return "0j";
    if (hours < 1) return `${Math.round(hours * 60)}m`;
    if (hours < 24) return `${hours.toFixed(1)}j`;
    const days = Math.floor(hours / 24);
    const remaining = (hours % 24).toFixed(1);
    return `${days}h ${remaining}j`;
  };

  // ✅ Pagination logic
  const totalPages = Math.ceil(history.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentData = history.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <>
      {modalElement}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "Poppins, Inter, sans-serif",
        }}
      >
      <div style={{ display: "flex", flex: 1 }}>
        <GuruSidebar />
        <div style={{ 
          flex: 1, 
          display: "flex", 
          flexDirection: "column",
          marginLeft: 'var(--guru-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh'
        }}>
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <div style={{ 
            flex: 1, 
            padding: "32px", 
            overflowX: "hidden",
            overflowY: 'auto'
          }}>
        {/* Header Section */}
        <div
          style={{
            background: COLORS.primary,
            borderRadius: 18,
            color: COLORS.white,
            padding: "32px 40px",
            marginBottom: 32,
            boxShadow: COLORS.shadow,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 15, opacity: 0.8, marginBottom: 8 }}>
              {new Date().toLocaleDateString("id-ID", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
              Riwayat Live Streaming
            </div>
            <div style={{ fontSize: 16, opacity: 0.9 }}>
              Berikut daftar sesi live streaming Anda yang telah selesai.
            </div>
          </div>
          <span style={{ fontSize: 80, marginLeft: 24 }}>📺</span>
        </div>

        {/* Content Section */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: 18,
            border: `1px solid ${COLORS.border}`,
            padding: "24px",
            boxShadow: COLORS.shadow,
          }}
        >
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: COLORS.subtext }}>
              Memuat data riwayat...
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: COLORS.subtext }}>
              {error}
            </div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: COLORS.subtext }}>
              Belum ada riwayat live streaming.
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                  gap: "24px",
                  marginTop: "16px",
                }}
              >
                {currentData.map((item, index) => (
                  <div
                    key={`${item.id}_${item.startTime}_${index}`}
                    style={{
                      background: COLORS.white,
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 16,
                      boxShadow: COLORS.shadow,
                      overflow: "hidden",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.transform = "translateY(-5px)";
                      (e.currentTarget as HTMLElement).style.boxShadow =
                        "0 6px 30px rgba(37,99,235,0.15)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                      (e.currentTarget as HTMLElement).style.boxShadow = COLORS.shadow;
                    }}
                  >
                    {/* Thumbnail video */}
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "180px",
                        overflow: "hidden",
                        background: "#000",
                      }}
                    >
                      {item.videoUrl ? (
                        <video
                          src={item.videoUrl}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          muted
                          preload="metadata"
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            background: "#000",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 13,
                          }}
                        >
                          Tidak ada video
                        </div>
                      )}
                      <div
                        style={{
                          position: "absolute",
                          bottom: "8px",
                          right: "8px",
                          background: "rgba(0,0,0,0.7)",
                          color: "#fff",
                          padding: "2px 6px",
                          fontSize: 12,
                          borderRadius: 4,
                        }}
                      >
                        {formatDuration(item.duration)}
                      </div>
                    </div>

                    {/* Info */}
                    <div style={{ padding: "16px" }}>
                      <h4 style={{ margin: "0 0 4px 0", fontWeight: 700, color: COLORS.text }}>
                        {item.mapel} ({item.kelas})
                      </h4>
                      <p style={{ margin: "4px 0", fontSize: 13, color: COLORS.subtext }}>
                        Mulai: {formatDate(item.startTime)}
                      </p>
                      <p style={{ margin: "4px 0", fontSize: 13, color: COLORS.subtext }}>
                        Selesai: {item.endTime ? formatDate(item.endTime) : "—"}
                      </p>
                      <p style={{ margin: "4px 0", fontSize: 13, color: COLORS.subtext }}>
                        Penonton: 👁️ {item.viewers}
                      </p>

                      {/* Tombol aksi */}
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        {/* Tombol Putar */}
                        <button
                          style={{
                            flex: 1,
                            background: COLORS.primary,
                            color: COLORS.white,
                            border: "none",
                            borderRadius: 8,
                            padding: "8px 0",
                            cursor: "pointer",
                            fontWeight: 600,
                            transition: "background 0.2s ease",
                          }}
                          onClick={() => {
                            const popup = window.open("", "_blank", "width=800,height=600");
                            if (popup) {
                              popup.document.write(`
                                <html>
                                  <head>
                                    <title>${item.mapel} (${item.kelas})</title>
                                    <style>
                                      body { margin: 0; background: #000; display: flex; justify-content: center; align-items: center; height: 100vh; }
                                      video { width: 100%; height: auto; max-height: 100vh; outline: none; }
                                    </style>
                                  </head>
                                  <body>
                                    <video controls autoplay src="${item.videoUrl}"></video>
                                  </body>
                                </html>
                              `);
                            } else {
                              showModal({
                                title: "Peringatan",
                                message: "Izinkan pop-up untuk menonton video.",
                                type: "warning",
                              });
                            }
                          }}
                          onMouseEnter={(e) =>
                            ((e.target as HTMLElement).style.background = "#1d4ed8")
                          }
                          onMouseLeave={(e) =>
                            ((e.target as HTMLElement).style.background = COLORS.primary)
                          }
                        >
                          ▶️ Putar
                        </button>

                        {/* Tombol Unduh */}
                        <a
                          href={item.videoUrl}
                          download
                          style={{
                            flex: 1,
                            textAlign: "center",
                            background: COLORS.text,
                            color: COLORS.white,
                            borderRadius: 8,
                            padding: "8px 0",
                            textDecoration: "none",
                            fontWeight: 600,
                            transition: "background 0.2s ease",
                          }}
                          onMouseEnter={(e) =>
                            ((e.target as HTMLElement).style.background = "#111827")
                          }
                          onMouseLeave={(e) =>
                            ((e.target as HTMLElement).style.background = COLORS.text)
                          }
                        >
                          ⬇️ Unduh
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* ✅ Pagination Controls */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    marginTop: 24,
                    gap: 12,
                  }}
                >
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 8,
                      border: "none",
                      background: currentPage === 1 ? "#d1d5db" : COLORS.primary,
                      color: COLORS.white,
                      cursor: currentPage === 1 ? "not-allowed" : "pointer",
                      fontWeight: 600,
                    }}
                  >
                    ◀ Sebelumnya
                  </button>

                  <span style={{ fontWeight: 600, color: COLORS.text }}>
                    Halaman {currentPage} / {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 8,
                      border: "none",
                      background: currentPage === totalPages ? "#d1d5db" : COLORS.primary,
                      color: COLORS.white,
                      cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                      fontWeight: 600,
                    }}
                  >
                    Selanjutnya ▶
                  </button>
                </div>
              )}
            </>
          )}
        </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default LiveHistory;
