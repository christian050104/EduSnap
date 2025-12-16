import React, { useEffect, useRef, useState } from "react";
import GuruSidebar from "./GuruSidebar";
import { useAuth } from "../context/AuthContext";
import { useStreaming } from "../context/StreamingContext";
import CameraPreview from "./CameraPreview";
import ProfileTopBar from "../components/ProfileTopBar";
import { io } from "socket.io-client";
import useModalNotifikasi from "../hooks/useModalNotifikasi";
const socket = io("http://localhost:8000");


// Color palette konsisten dengan GuruPanel dan SiswaPage
const VIBRANT_BLUE = "#2563EB";
const VIBRANT_PURPLE = VIBRANT_BLUE; // Alias for compatibility
const SOFT_BLUE = "#DBEAFE";
const WHITE = "#fff";
const GRAY_TEXT = "#64748b";
const CARD_RADIUS = 18;
const SHADOW = "0 4px 24px rgba(37,99,235,0.08)";
const FONT_FAMILY = "Poppins, Inter, Segoe UI, Arial, sans-serif";

const LIGHT_GRAY = '#f5f5f5';

const COLORS = {
  primary: VIBRANT_BLUE,
  primaryDark: "#1E40AF",
  accent: "#ef4444",
  accentDark: "#dc2626",
  text: "#1e293b",
  subtext: GRAY_TEXT,
  border: "#e5e7eb",
  bg: LIGHT_GRAY,
  white: WHITE,
  green: "#22c55e",
  greenDark: "#16a34a",
  red: "#ef4444",
  redDark: "#dc2626",
  yellow: "#facc15",
  yellowDark: "#eab308",
  blue: "#3b82f6",
  blueDark: "#2563eb",
};

interface Jadwal {
  id: number;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  mapel: string;
  kelas: string;
}

interface LiveStream {
  id: string;
  guru: string;
  mapel: string;
  kelas: string;
  startTime?: string;
  duration?: number;
  viewers?: number;
}

interface Recording {
  id: number;
  filename: string;
  guru: string;
  mapel: string;
  kelas: string;
  uploadedAt: string;
}

interface StreamingStats {
  totalStreams: number;
  totalDuration: number; // in hours
  totalViewers: number;
  activeStreams: number;
  averageViewers: number;
}

const LiveStreamPage: React.FC = () => {
  const { user } = useAuth();
  const { streamingState, startStream, stopStream, updateStatus, setSelectedKelas, setSelectedMapel } = useStreaming();
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const webSocket = useRef<WebSocket | null>(null);
  const [kelasList, setKelasList] = useState<any[]>([]);
  const [mapelList, setMapelList] = useState<any[]>([]);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
const [isUploadDone, setIsUploadDone] = useState(false);
const redirectRef = useRef(false);
const [showSuccessModal, setShowSuccessModal] = useState(false);
  // New states for dynamic content
  const [activeStreams, setActiveStreams] = useState<LiveStream[]>([]);
  const [todaySchedule, setTodaySchedule] = useState<Jadwal[]>([]);
  const [recentRecordings, setRecentRecordings] = useState<Recording[]>([]);
  const [streamingStats, setStreamingStats] = useState<StreamingStats>({
    totalStreams: 0,
    totalDuration: 0,
    totalViewers: 0,
    activeStreams: 0,
    averageViewers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'success' | 'error' | 'warning' | 'info'>('info');
  const [currentViewerCount, setCurrentViewerCount] = useState(0);
  const { showModal, modalElement } = useModalNotifikasi();

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  const isDesktop = windowWidth >= 1024;

  // Ambil nama kelas berdasarkan ID untuk room ID
  const selectedKelasData = kelasList.find(k => k.id === parseInt(streamingState.selectedKelas));
  const kelasNama = selectedKelasData ? selectedKelasData.nama : '';
  const roomId = streamingState.selectedKelas && streamingState.selectedMapel ? `${streamingState.selectedKelas}_${streamingState.selectedMapel}` : null;
const [selectedKelasId, setSelectedKelasId] = useState("");
const [selectedKelasNama, setSelectedKelasNama] = useState("");

  // Update selectedKelasNama when streamingState.selectedKelas changes
  useEffect(() => {
    if (streamingState.selectedKelas && kelasList.length > 0) {
      const kelasData = kelasList.find(k => k.id === parseInt(streamingState.selectedKelas));
      if (kelasData) {
        console.log('Setting selectedKelasNama to:', kelasData.nama);
        setSelectedKelasNama(kelasData.nama);
      }
    }
  }, [streamingState.selectedKelas, kelasList]);

  // Fetch kelas data
 const fetchKelas = async () => {
  try {
    if (!user?.name) return;
    const res = await fetch(
      `http://localhost:4000/api/kelas/wali/${encodeURIComponent(user.name)}`
    );
    if (res.ok) {
      const data = await res.json();
      setKelasList(data);
    }
  } catch (err) {
    console.error("Error fetching kelas:", err);
  }
};


  // Fetch mapel data
  const fetchMapel = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/mapel');
      if (res.ok) {
        const data = await res.json();
        setMapelList(data);
      }
    } catch (err) {
      console.error('Error fetching mapel:', err);
    }
  };

  // Filter mapel berdasarkan kelas yang dipilih
 // Ambil mapel berdasarkan nama kelas
const getMapelByKelas = (kelasId: string) => {
  return mapelList.filter((mapel) => mapel.kelasId.toString() === kelasId);
};


  // Handle kelas selection
const handleKelasChange = (id: string) => {
  setSelectedKelasId(id);
  setSelectedKelas(id); // Update StreamingContext

  const kelas = kelasList.find((k) => k.id.toString() === id);
  console.log('Selected kelas:', kelas?.nama);
  setSelectedKelasNama(kelas?.nama || ""); // ✅ simpan nama

  setSelectedMapel(""); // reset mapel setiap ganti kelas
};



  // Fetch streaming statistics
  const fetchStreamingStats = async () => {
    try {
      setStatsLoading(true);

      // Fetch from backend API
      const [statsRes, activeRes] = await Promise.all([
        fetch("http://localhost:4000/api/livestream/stats"),
        fetch("http://localhost:4000/api/livestream/active"),
      ]);

      let stats = {
        totalStreams: 0,
        totalDuration: 0,
        totalViewers: 0,
        activeStreams: 0,
        averageViewers: 0,
      };

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        stats = {
          totalStreams: statsData.totalStreams || 0,
          totalDuration: statsData.totalDuration || 0,
          totalViewers: statsData.totalViewers || 0,
          activeStreams: statsData.activeStreams || 0,
          averageViewers: statsData.averageViewers || 0,
        };
      }

      if (activeRes.ok) {
        const activeData = await activeRes.json();
        stats.activeStreams = activeData.length || 0;
      }

      setStreamingStats(stats);
    } catch (error) {
      console.error("Error fetching streaming stats:", error);
      // Jangan gunakan data mock, tampilkan nilai 0 saja
      setStreamingStats({
        totalStreams: 0,
        totalDuration: 0,
        totalViewers: 0,
        activeStreams: 0,
        averageViewers: 0,
      });
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch today's schedule when kelas is selected
  useEffect(() => {
    if (streamingState.selectedKelas) {
      const fetchTodaySchedule = async () => {
        try {
          const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD format
          const response = await fetch(
            `http://localhost:4000/api/jadwal/today?kelas=${streamingState.selectedKelas}`
          );
          if (response.ok) {
            const schedule = await response.json();
            setTodaySchedule(schedule);
          }
        } catch (error) {
          console.error("Error fetching today schedule:", error);
        }
      };

      fetchTodaySchedule();
    }
  }, [streamingState.selectedKelas]);

  // Real-time stats updates
  useEffect(() => {
    fetchStreamingStats();

    const interval = setInterval(() => {
      fetchStreamingStats();
    }, 40000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Real-time updates for active streams
  useEffect(() => {
    const handleUpdateLiveList = () => {
      console.log('[Socket] Received updateLiveList event');
      fetchStreamingStats();
      
      // Also fetch active streams
      fetch("http://localhost:4000/api/livestream/active")
        .then(res => res.json())
        .then(data => setActiveStreams(data))
        .catch(err => console.error('Error fetching active streams:', err));
    };

    socket.on("updateLiveList", handleUpdateLiveList);

    // Listen for viewer count updates
    const handleViewerCountUpdate = (data: any) => {
      console.log('[Socket] Received viewerCountUpdate event:', data);
      if (streamingState.roomId && data.streamId === streamingState.roomId) {
        setCurrentViewerCount(data.viewers);
      }
    };

    socket.on("viewerCountUpdate", handleViewerCountUpdate);

    return () => {
      socket.off("updateLiveList", handleUpdateLiveList);
      socket.off("viewerCountUpdate", handleViewerCountUpdate);
    };
  }, []);

  // Fetch initial data
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        // Fetch kelas and mapel
        await Promise.all([
          fetchKelas(),
          fetchMapel()
        ]);

        // Fetch active streams
        const streamsRes = await fetch(
          "http://localhost:4000/api/livestream/active"
        );
        if (streamsRes.ok) setActiveStreams(await streamsRes.json());

        // Fetch recent recordings
        const recordingsRes = await fetch(
          "http://localhost:4000/api/recordings?limit=5"
        );
        if (recordingsRes.ok) {
          const recordings = await recordingsRes.json();
          setRecentRecordings(recordings.recordings || recordings || []);
        }
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
      setLoading(false);
    };

    fetchInitialData();
  }, []);

  // Fetch viewer count when stream starts
  useEffect(() => {
    if (streamingState.isStreaming && streamingState.roomId) {
      fetchCurrentViewerCount();
      
      // Set up interval to update viewer count every 10 seconds as backup
      const viewerCountInterval = setInterval(fetchCurrentViewerCount, 10000);
      
      return () => {
        clearInterval(viewerCountInterval);
      };
    } else {
      setCurrentViewerCount(0);
    }
  }, [streamingState.isStreaming, streamingState.roomId]);

  const showAlert = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlertModal(true);
  };

  const fetchCurrentViewerCount = async () => {
    if (!streamingState.roomId) return;
    
    try {
      const response = await fetch(`http://localhost:4000/api/livestream/viewers/${streamingState.roomId}`);
      if (response.ok) {
        const data = await response.json();
        setCurrentViewerCount(data.viewers || 0);
      }
    } catch (error) {
      console.error('Error fetching viewer count:', error);
    }
  };
// ✅ Tambahkan di dalam komponen, setelah deklarasi const videoRef, mediaRecorder, dst.
const recordedChunks = useRef<Blob[]>([]);

useEffect(() => {
  if (videoRef.current && streamingState.localStream) {
    videoRef.current.srcObject = streamingState.localStream;
  }
}, [streamingState.localStream]);

const handleStartStream = async () => {
  if (!selectedKelasNama || !streamingState.selectedMapel) return;

  await startStream(selectedKelasNama, streamingState.selectedMapel);
  console.log("🎥 handleStartStream called — recording will auto-start when localStream is ready.");
};

useEffect(() => {
  if (streamingState.localStream && streamingState.isStreaming) {
    recordedChunks.current = [];
    const recorder = new MediaRecorder(streamingState.localStream, {
      mimeType: "video/webm;codecs=vp9",
    });
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) recordedChunks.current.push(event.data);
    };
    recorder.start();
    mediaRecorder.current = recorder;
    console.log("🎥 Recording started after stream ready.");
  }
}, [streamingState.localStream, streamingState.isStreaming]);



  const handleStopStream = async () => {
  try {
    const roomId = `${selectedKelasNama}_${streamingState.selectedMapel}`;

    if (mediaRecorder.current && mediaRecorder.current.state !== "inactive") {
      console.log("⏹️ Stopping local recording...");
      mediaRecorder.current.stop();
    }

    const recordedBlob = await new Promise<Blob>((resolve) => {
      if (mediaRecorder.current) {
        mediaRecorder.current.onstop = () => {
          const blob = new Blob(recordedChunks.current, { type: "video/mp4" });
          resolve(blob);
        };
      } else {
        resolve(new Blob([], { type: "video/mp4" }));
      }
    });

    // 🧠 Stop di backend
    await fetch("http://localhost:4000/api/livestream/stop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: roomId }),
    });

    // 📤 Upload video
    const formData = new FormData();
    formData.append("file", recordedBlob, `${roomId}.mp4`);
    formData.append("id", roomId);

    const uploadRes = await fetch("http://localhost:4000/api/livestream/upload", {
      method: "POST",
      body: formData,
    });

    if (uploadRes.ok) {
      console.log("✅ Video uploaded successfully.");

      // 🧩 Matikan kamera/mic secara manual
      if (streamingState.localStream) {
        streamingState.localStream.getTracks().forEach((t) => t.stop());
        console.log("📷 Kamera & mic dimatikan setelah stop.");
      }

      // 🧩 Reset semua state streaming agar UI ikut berubah
      updateStatus("🔴 Live streaming berhenti");
      stopStream(); // ⬅️ Pastikan fungsi ini dari context reset state: isStreaming = false, localStream = null

      socket.emit("stopStream", { roomId });
      console.log(`[SOCKET] stopStream emitted for ${roomId}`);

      setIsUploadDone(true); // trigger modal
    } else {
      showModal({
        title: "Terjadi Kesalahan",
        message: "Gagal mengunggah video. Silakan coba lagi.",
        type: "error",
      });
    }
  } catch (error) {
    console.error("💥 Error stopping stream:", error);
    showModal({
      title: "Terjadi Kesalahan",
      message: "Terjadi kesalahan saat menghentikan live stream.",
      type: "error",
    });
  }
};





  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatDuration = (hours: number) => {
    if (hours < 1) return `${Math.round(hours * 60)}m`;
    if (hours < 24) return `${hours}j`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days}h ${remainingHours}j`;
  };

  if (loading) {
    return (
      <>
        {modalElement}
        <div
          style={{
            display: "flex",
            minHeight: "100vh",
            background: COLORS.bg,
            fontFamily: FONT_FAMILY,
          }}
        >
          <GuruSidebar />
          <div
            style={{
              flex: 1,
              padding: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ textAlign: "center", color: COLORS.subtext }}>
              <div style={{ fontSize: "18px", marginBottom: "8px" }}>
                Memuat...
              </div>
              <div style={{ fontSize: "14px" }}>
                Menyiapkan data live streaming
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {modalElement}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: FONT_FAMILY,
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
          <div
            style={{
              flex: 1,
              padding: isMobile ? "16px" : "32px",
              maxWidth: "100%",
              overflowY: 'auto',
              overflowX: "hidden",
            }}
          >
        {/* Welcome Card */}
        <div style={{
          background: VIBRANT_BLUE,
          borderRadius: CARD_RADIUS,
          color: WHITE,
          padding: isMobile ? '18px 12px' : '32px 40px',
          marginBottom: 32,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: SHADOW,
          minHeight: 120,
        }}>
          <div>
            <div style={{ fontSize: 15, opacity: 0.8, marginBottom: 8 }}>{new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Live Streaming</div>
            <div style={{ fontSize: 16, opacity: 0.9 }}>
              Selamat datang, {user?.name || 'Guru'}! Mulai live streaming pembelajaran dengan mudah.
            </div>
          </div>
          <span style={{ height: 100, fontSize: 100, objectFit: 'contain', marginLeft: isMobile ? 0 : 32, marginTop: isMobile ? 18 : 0, display: 'flex', alignItems: 'center', filter: 'drop-shadow(0 4px 24px #0002)' }}>📺</span>
        </div>


        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile
              ? "1fr"
              : isTablet
              ? "2fr 1fr"
              : "3fr 1fr",
            gap: "24px",
          }}
        >
          {/* Main Content */}
          <div
            style={{
              background: COLORS.white,
              border: `1px solid ${COLORS.border}`,
              borderRadius: CARD_RADIUS,
              padding: isMobile ? "16px" : "24px",
              boxShadow: SHADOW,
            }}
          >
            <h2
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: COLORS.text,
                margin: "0 0 16px 0",
              }}
            >
              Kontrol Live Streaming
            </h2>

            {!streamingState.isStreaming ? (
              <>
                {/* Selection Controls */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    marginBottom: "16px",
                  }}
                >
                  <div>
                  {/* Pilih Kelas */}
<label
  style={{
    display: "block",
    fontSize: "12px",
    fontWeight: 500,
    color: COLORS.subtext,
    marginBottom: "4px",
  }}
>
  Pilih Kelas *
</label>
<select
  value={selectedKelasId}
  onChange={(e) => handleKelasChange(e.target.value)}
  style={{
    width: "100%",
    padding: "8px 12px",
    borderRadius: 6,
    border: `1px solid ${COLORS.border}`,
    fontSize: "14px",
    outline: "none",
  }}
>
  <option value="">Pilih kelas terlebih dahulu</option>
  {kelasList.map((k) => (
    <option key={k.id} value={k.id.toString()}>
      {k.nama}
    </option>
  ))}
</select>

{/* Pilih Mapel muncul hanya jika kelas dipilih */}
{selectedKelasId && (
  <div style={{ marginTop: "12px" }}>
    <label
      style={{
        display: "block",
        fontSize: "12px",
        fontWeight: 500,
        color: COLORS.subtext,
        marginBottom: "4px",
      }}
    >
      Pilih Mata Pelajaran *
    </label>
    <select
      value={streamingState.selectedMapel}
      onChange={(e) => setSelectedMapel(e.target.value)}
      style={{
        width: "100%",
        padding: "8px 12px",
        borderRadius: 6,
        border: `1px solid ${COLORS.border}`,
        fontSize: "14px",
        outline: "none",
      }}
    >
      <option value="">
        Pilih mata pelajaran
      </option>
      {getMapelByKelas(selectedKelasId).map((m) => (
        <option key={m.id} value={m.nama}>
          {m.nama}
        </option>
      ))}
    </select>
  </div>
)}
                  </div>
                </div>

               {/* Start Button */}
<button
  onClick={handleStartStream}
  disabled={!selectedKelasId || !streamingState.selectedMapel}   // ✅ pakai selectedKelasId
  style={{
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    background: (!selectedKelasId || !streamingState.selectedMapel) ? "#f1f5f9" : COLORS.primary,
    color: (!selectedKelasId || !streamingState.selectedMapel) ? COLORS.subtext : COLORS.white,
    border: "none",
    borderRadius: 6,
    padding: "12px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: (!selectedKelasId || !streamingState.selectedMapel) ? "not-allowed" : "pointer",
    transition: "all 0.2s",
  }}
>
  📡 Mulai Live Stream
</button><video
  ref={videoRef}
  autoPlay
  muted
  playsInline
  style={{ width: "100%", borderRadius: 8, marginBottom: 16 }}
></video>


              </>
            ) : (
              <>
                {/* Camera Preview */}
                {streamingState.isStreaming && streamingState.localStream && (
                  <div style={{ marginBottom: "16px" }}>
                    <CameraPreview stream={streamingState.localStream} viewerCount={currentViewerCount} />
                  </div>
                )}

                {/* Status Info */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 8,
                    padding: "12px",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "13px",
                      color: COLORS.subtext,
                      marginBottom: "4px",
                    }}
                  >
                    Status:{" "}
                    <span style={{ color: COLORS.green, fontWeight: 600 }}>
                      {streamingState.status}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      color: COLORS.subtext,
                      marginBottom: "4px",
                    }}
                  >
                   Kelas:{" "}
  <span style={{ fontWeight: 600, color: COLORS.text }}>
    {selectedKelasNama || "-"}
  </span>
                  </div>
                  <div style={{ fontSize: "13px", color: COLORS.subtext }}>
                    Mata Pelajaran:{" "}
                    <span style={{ fontWeight: 600, color: COLORS.text }}>
                      {streamingState.selectedMapel}
                    </span>
                  </div>
                </div>

                {/* Stop Button */}
                <button
                  onClick={handleStopStream}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    background: COLORS.red,
                    color: COLORS.white,
                    border: "none",
                    borderRadius: 6,
                    padding: "12px",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  ⏹️ Hentikan Live Stream
                </button>
              </>
            )}
          </div>

          {/* Sidebar */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >

            {/* Tips */}
            <div
              style={{
                background: COLORS.white,
                border: `1px solid ${COLORS.border}`,
                borderRadius: CARD_RADIUS,
                padding: isMobile ? "16px" : "20px",
                boxShadow: SHADOW,
              }}
            >
              <h3
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: COLORS.text,
                  margin: "0 0 12px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                💡 Tips Live Streaming
              </h3>
              <div
                style={{
                  fontSize: "12px",
                  color: COLORS.subtext,
                  lineHeight: "1.5",
                }}
              >
                <div style={{ marginBottom: "8px" }}>
                  <strong>🌐 Koneksi Internet:</strong> Pastikan koneksi
                  internet stabil untuk kualitas streaming yang baik.
                </div>
                <div style={{ marginBottom: "8px" }}>
                  <strong>📹 Perangkat:</strong> Pastikan kamera dan mikrofon
                  berfungsi dengan baik sebelum memulai.
                </div>
                <div style={{ marginBottom: "8px" }}>
                  <strong>🔒 Privasi:</strong> Pastikan tidak ada data sensitif
                  yang terlihat di layar saat live.
                </div>
                <div>
                  <strong>⚡ Performa:</strong> Tutup aplikasi lain untuk
                  mengoptimalkan performa streaming.
                </div>
              </div>
            </div>
          </div>
        </div>
          </div>
        </div>
      </div>

      {showSuccessModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              padding: "24px 32px",
              width: "360px",
              textAlign: "center",
              boxShadow: "0 8px 28px rgba(0,0,0,0.25)",
            }}
          >
            <h3 style={{ marginBottom: "12px" }}>🎉 Upload Berhasil!</h3>
            <p>Video kamu sudah berhasil diunggah ke server.</p>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default LiveStreamPage;
// Perbaikan format durasi untuk tampilan yang lebih baik
const formatDuration = (hours: number) => {
  if (isNaN(hours) || hours === 0) return "0j";

  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return `${minutes}m`;
  }

  if (hours < 24) {
    // Format dengan 1 desimal jika bukan bilangan bulat
    return Number.isInteger(hours) ? `${hours}j` : `${hours.toFixed(1)}j`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;

  if (remainingHours === 0) {
    return `${days}h`;
  }

  return `${days}h ${remainingHours.toFixed(1)}j`;
};
