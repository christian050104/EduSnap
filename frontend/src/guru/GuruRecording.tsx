import React, { useRef, useState } from 'react';
import GuruSidebar from './GuruSidebar';
import { useAuth } from '../context/AuthContext';
import { useStreaming } from '../context/StreamingContext';
import { FaSearch, FaVideo, FaDesktop, FaUpload, FaStop, FaDownload, FaCalendar, FaUser, FaBook, FaPlay } from 'react-icons/fa';
import ModalNotifikasi from '../components/ModalNotifikasi';
import ProfileTopBar from '../components/ProfileTopBar';

// Color palette konsisten dengan GuruPanel dan SiswaPage
const VIBRANT_BLUE = '#2563EB';
const VIBRANT_PURPLE = VIBRANT_BLUE; // Alias for compatibility
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
const FONT_FAMILY = 'Poppins, Inter, Segoe UI, Arial, sans-serif';

const LIGHT_GRAY = '#f5f5f5';

const COLORS = {
  primary: VIBRANT_BLUE,
  primaryDark: '#1E40AF',
  accent: '#ef4444',
  accentDark: '#dc2626',
  text: '#1e293b',
  subtext: GRAY_TEXT,
  border: '#e5e7eb',
  bg: LIGHT_GRAY,
  white: WHITE,
  green: '#22c55e',
  greenDark: '#16a34a',
  red: '#ef4444',
  redDark: '#dc2626',
  yellow: '#facc15',
  yellowDark: '#eab308',
  badge: ['#dbeafe', '#fce7f3', '#fef3c7', '#d1fae5', '#fee2e2', '#f3e8ff'],
};

// Animated dot for recording status
const AnimatedDot = () => (
  <span style={{
    display: 'inline-block',
    width: 8, height: 8, borderRadius: '50%',
    background: COLORS.accent,
    marginRight: 6,
    animation: 'blink 1s infinite',
    verticalAlign: 'middle',
  }} />
);

// Keyframes for blink and pulse
const styleSheet = document.createElement('style');
styleSheet.innerHTML = `
  @keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0.2;} }
  @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:0.5;} }
`;
document.head.appendChild(styleSheet);

// Popup Modal
const PopupModal: React.FC<{ open: boolean; onClose: () => void; message: string }> = ({ open, onClose, message }) => {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: COLORS.white, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: '24px', minWidth: 300, maxWidth: '90vw', textAlign: 'center', border: `1px solid ${COLORS.border}` }}>
        <div style={{ fontWeight: 600, fontSize: 16, color: COLORS.accent, marginBottom: 8 }}>Peringatan</div>
        <div style={{ color: COLORS.text, fontSize: 14, marginBottom: 16 }}>{message}</div>
        <button onClick={onClose} style={{ background: COLORS.primary, color: COLORS.white, border: 'none', borderRadius: 6, fontWeight: 500, fontSize: 14, padding: '8px 20px', cursor: 'pointer' }}>OK</button>
      </div>
    </div>
  );
};

// Badge for mata pelajaran
const MapelBadge: React.FC<{ mapel: string; idx: number }> = ({ mapel, idx }) => (
  <span style={{
    background: COLORS.badge[idx % COLORS.badge.length],
    color: COLORS.primaryDark,
    fontWeight: 600,
    fontSize: 11,
    borderRadius: 6,
    padding: '2px 8px',
    marginRight: 4,
    display: 'inline-block',
  }}>{mapel}</span>
);

// Stat Card Component
const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div style={{
    background: COLORS.white,
    border: `1px solid ${COLORS.border}`,
    borderRadius: CARD_RADIUS,
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    boxShadow: SHADOW,
  }}>
    <div style={{
      width: 40,
      height: 40,
      borderRadius: 8,
      background: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: COLORS.white,
    }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '12px', color: COLORS.subtext, fontWeight: 500 }}>{title}</div>
      <div style={{ fontSize: '18px', fontWeight: 700, color: COLORS.text }}>{value}</div>
    </div>
  </div>
);

const GuruRecording: React.FC = () => {
  const { user } = useAuth();
  const { streamingState, startCameraRecording, startScreenRecording, stopRecording, uploadRecording, cancelUpload, setSelectedKelas, setSelectedMapel } = useStreaming();
  const [recordings, setRecordings] = useState<any[]>([]);
  const [mapelList, setMapelList] = useState<any[]>([]);
  const [kelasList, setKelasList] = useState<any[]>([]);
  const [filterKelas, setFilterKelas] = useState('');
  const [filterMapel, setFilterMapel] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [recordingsPerPage] = useState(10);
  const [showPopup, setShowPopup] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 900;

  const fetchRecordings = async () => {
  try {
    if (!user?.name) return; // pastikan sudah login
    const res = await fetch(`http://localhost:4000/api/recording/guru/${encodeURIComponent(user.name)}`);
    if (res.ok) {
      const data = await res.json();
      setRecordings(data);
    }
  } catch (err) {
    console.error('Error fetching recordings:', err);
  }
};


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

 const fetchKelas = async () => {
  try {
    if (!user?.name) return;
    const res = await fetch(`http://localhost:4000/api/kelas/wali/${encodeURIComponent(user.name)}`);
    if (res.ok) {
      const data = await res.json();
      setKelasList(data);
    }
  } catch (err) {
    console.error('Error fetching kelas:', err);
  }
};



  React.useEffect(() => {
    fetchRecordings();
    fetchMapel();
    fetchKelas();
  }, []);

  // Filter mapel berdasarkan kelas yang dipilih
  const getMapelByKelas = (kelasId: number) => {
    return mapelList.filter(mapel => mapel.kelasId === kelasId);
  };

  // Handle kelas selection
  const handleKelasChange = (kelasId: string) => {
    setSelectedKelas(kelasId);
    setSelectedMapel(''); // Reset mata pelajaran ketika kelas berubah
  };

  const handleStartCameraRecording = async () => {
    if (!streamingState.selectedMapel || !streamingState.selectedKelas) {
      setShowPopup(true);
      return;
    }
    try {
      await startCameraRecording(streamingState.selectedKelas, streamingState.selectedMapel);
    } catch (err) {
      console.error('Error starting camera recording:', err);
    }
  };

   // ✅ Perbaikan disini
const handleStartScreenRecording = async () => {
  try {
    if (!streamingState.selectedKelas || !streamingState.selectedMapel) {
      setShowPopup(true);
      return;
    }

    console.log('🖥️ Minta desktop stream...');
    // 1) minta sourceId dari main lewat preload
    const { id } = await window.electronAPI.getDesktopSource();
    // 2) bikin MediaStream di renderer
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      // @ts-ignore: chromeMediaSource adalah properti khusus Chromium
      video: {
        mandatory: {
          chromeMediaSource: 'desktop',
          chromeMediaSourceId: id,
        },
      },
    });

    console.log('✅ Stream OK:', stream, stream instanceof MediaStream);

    // 3) start screen recording (fungsi milik context)
    await startScreenRecording(
      streamingState.selectedKelas,
      streamingState.selectedMapel,
      stream
    );
  } catch (err) {
    console.error('Error starting screen recording:', err);
  }
};




  const handleStopRecording = () => {
    stopRecording();
  };
  const getKelasName = (id: string) => {
  const kelas = kelasList.find(k => k.id.toString() === id.toString());
  return kelas ? kelas.nama : id;
};


 const handleUpload = async () => {
  try {
    if (!streamingState.videoBlob) {
      console.error("Tidak ada video untuk diupload");
      return;
    }

    const fd = new FormData();
    fd.append("recording", streamingState.videoBlob, "recording.mp4");
    fd.append("guru", user?.name || "Guru Tanpa Nama");
    fd.append("kelas", getKelasName(streamingState.selectedKelas) || "Tidak diketahui");
    fd.append("mapel", streamingState.selectedMapel || "Umum");

    const res = await fetch("http://localhost:4000/api/recording/upload", {
      method: "POST",
      body: fd,
    });

    const data = await res.json();
    if (res.ok && data.success) {
      console.log("Upload berhasil:", data);

      // Refresh daftar recording
      fetchRecordings();

      // ✅ Reset state supaya preview hilang
      streamingState.videoBlob = null;
      streamingState.videoUrl = null;
      setSelectedKelas("");
      setSelectedMapel("");
    } else {
      console.error("Upload gagal:", data.error);
    }
  } catch (err) {
    console.error("Error uploading recording:", err);
  }
};


  const showConfirmDialog = (message: string, action: () => void) => {
    setConfirmMessage(message);
    setConfirmAction(() => action);
    setShowConfirmModal(true);
  };

  const handleConfirmAction = () => {
    if (confirmAction) {
      confirmAction();
    }
    setShowConfirmModal(false);
    setConfirmAction(null);
  };

  const handleCancelUpload = () => {
    showConfirmDialog(
      'Apakah Anda yakin ingin membatalkan upload video ini? Video yang sudah direkam akan dihapus.',
      () => {
        cancelUpload();
      }
    );
  };

  const handlePlayVideo = (recording: any) => {
    console.log('Playing video:', recording);
    setSelectedVideo(recording);
    setShowVideoModal(true);
  };

  // Filter recordings
  const filteredRecordings = recordings.filter(rec => {
    const q = searchTerm.toLowerCase();
    const matchSearch = (
      rec.filename.toLowerCase().includes(q) ||
      (rec.guru && rec.guru.toLowerCase().includes(q)) ||
      (rec.mapel && rec.mapel.toLowerCase().includes(q))
    );
    const matchMapel = filterMapel ? rec.mapel === filterMapel : true;
    const matchKelas = filterKelas ? rec.kelas === filterKelas : true;
    const matchDate = filterDate
      ? new Date(rec.uploadedAt).toISOString().slice(0, 10) === filterDate
      : true;
    return matchSearch && matchMapel && matchKelas && matchDate;
  });
  const paginatedRecordings = filteredRecordings.slice((currentPage - 1) * recordingsPerPage, currentPage * recordingsPerPage);
  const totalPages = Math.ceil(filteredRecordings.length / recordingsPerPage);

  const uniqueMapel = Array.from(new Set(recordings.map((rec) => rec.mapel))).filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: COLORS.bg, fontFamily: FONT_FAMILY }}>
      <div style={{ display: 'flex', flex: 1 }}>
        <GuruSidebar />
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          marginLeft: 'var(--guru-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh'
        }}>
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <div style={{
            flex: 1,
            padding: '32px 32px 32px 32px',
            maxWidth: '100%',
            overflowX: 'hidden',
            overflowY: 'auto',
          }}>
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
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Video Recording</div>
            <div style={{ fontSize: 16, opacity: 0.9 }}>
              Selamat datang, {user?.name || 'Guru'}! Buat dan kelola video pembelajaran Anda dengan mudah.
            </div>
          </div>
          <span style={{ height: 100, fontSize: 100, objectFit: 'contain', marginLeft: isMobile ? 0 : 32, marginTop: isMobile ? 18 : 0, display: 'flex', alignItems: 'center', filter: 'drop-shadow(0 4px 24px #0002)' }}>🎥</span>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}>
          <StatCard
            title="Total Video"
            value={recordings.length}
            icon={<FaVideo size={16} />}
            color={COLORS.primary}
          />
          <StatCard
            title="Mata Pelajaran"
            value={uniqueMapel.length}
            icon={<FaBook size={16} />}
            color={COLORS.green}
          />
          <StatCard
            title="Guru Aktif"
            value={Array.from(new Set(recordings.map(r => r.guru))).length}
            icon={<FaUser size={16} />}
            color={COLORS.yellow}
          />
          <StatCard
            title="Hari Ini"
            value={recordings.filter(r => {
              const today = new Date().toDateString();
              return new Date(r.uploadedAt).toDateString() === today;
            }).length}
            icon={<FaCalendar size={16} />}
            color={COLORS.accent}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '24px' }}>
          {/* Recording Controls */}
          <div style={{
            background: COLORS.white,
            border: `1px solid ${COLORS.border}`,
            borderRadius: CARD_RADIUS,
            padding: '20px',
            boxShadow: SHADOW,
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: COLORS.text, margin: '0 0 16px 0' }}>
              Buat Video Recording
            </h2>
            
            {/* Dropdowns */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: COLORS.subtext, marginBottom: '4px' }}>
                  Kelas *
                </label>
                <select
                  value={streamingState.selectedKelas}
                  onChange={e => handleKelasChange(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: '14px',
                    outline: 'none',
                  }}
                >
                  <option value="">Pilih kelas terlebih dahulu</option>
                  {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: COLORS.subtext, marginBottom: '4px' }}>
                  Mata Pelajaran *
                </label>
                <select
                  value={streamingState.selectedMapel}
                  onChange={e => setSelectedMapel(e.target.value)}
                  disabled={!streamingState.selectedKelas}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: '14px',
                    outline: 'none',
                    opacity: streamingState.selectedKelas ? 1 : 0.6,
                    cursor: streamingState.selectedKelas ? 'pointer' : 'not-allowed',
                  }}
                >
                  <option value="">
                    {streamingState.selectedKelas ? 'Pilih mata pelajaran' : 'Pilih kelas terlebih dahulu'}
                  </option>
                  {streamingState.selectedKelas && getMapelByKelas(parseInt(streamingState.selectedKelas)).map(mapel => 
                    <option key={mapel.id} value={mapel.nama}>{mapel.nama}</option>
                  )}
                </select>
                {!streamingState.selectedKelas && (
                  <div style={{ fontSize: '11px', color: COLORS.subtext, marginTop: '4px' }}>
                    Pilih kelas terlebih dahulu untuk melihat mata pelajaran yang tersedia
                  </div>
                )}
              </div>
            </div>

            {/* Recording Buttons */}
            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '8px', marginBottom: '16px' }}>
              {!(streamingState.isRecording || streamingState.isScreenRecording) ? (
                <>
                  <button
                    onClick={handleStartCameraRecording}
                    disabled={streamingState.isRecording || streamingState.isScreenRecording || !streamingState.selectedKelas || !streamingState.selectedMapel}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      background: COLORS.white,
                      color: COLORS.primary,
                      border: `1px solid ${COLORS.primary}`,
                      borderRadius: 6,
                      padding: '10px 16px',
                      fontSize: '14px',
                      fontWeight: 500,
                      cursor: (!streamingState.selectedKelas || !streamingState.selectedMapel) ? 'not-allowed' : 'pointer',
                      opacity: (!streamingState.selectedKelas || !streamingState.selectedMapel) ? 0.6 : 1,
                    }}
                  >
                    <FaVideo size={14} />
                    Record Kamera
                  </button>
                  <button
                    onClick={handleStartScreenRecording}
                    disabled={streamingState.isRecording || streamingState.isScreenRecording || !streamingState.selectedKelas || !streamingState.selectedMapel}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      background: COLORS.white,
                      color: COLORS.primary,
                      border: `1px solid ${COLORS.primary}`,
                      borderRadius: 6,
                      padding: '10px 16px',
                      fontSize: '14px',
                      fontWeight: 500,
                      cursor: (!streamingState.selectedKelas || !streamingState.selectedMapel) ? 'not-allowed' : 'pointer',
                      opacity: (!streamingState.selectedKelas || !streamingState.selectedMapel) ? 0.6 : 1,
                    }}
                  >
                    <FaDesktop size={14} />
                    Rekam Layar
                  </button>
                </>
              ) : (
                <button
                  onClick={handleStopRecording}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: COLORS.accent,
                    color: COLORS.white,
                    border: 'none',
                    borderRadius: 6,
                    padding: '12px 16px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <AnimatedDot />
                  {streamingState.isRecording ? 'Stop Recording' : 'Stop Screen Recording'}
                </button>
              )}
            </div>

            {/* Upload Buttons */}
            {streamingState.videoBlob && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handleUpload}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: COLORS.primary,
                    color: COLORS.white,
                    border: 'none',
                    borderRadius: 6,
                    padding: '12px 16px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <FaUpload size={14} />
                  Upload Video
                </button>
                <button
                  onClick={handleCancelUpload}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: COLORS.accent,
                    color: COLORS.white,
                    border: 'none',
                    borderRadius: 6,
                    padding: '12px 16px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    minWidth: '120px',
                  }}
                >
                  ❌ Batal
                </button>
              </div>
            )}

            {/* Status */}
            {status && (
              <div style={{
                marginTop: '12px',
                padding: '8px 12px',
                borderRadius: 6,
                fontSize: '12px',
                fontWeight: 500,
                background: streamingState.status.includes('berhasil') ? '#d1fae5' : streamingState.status.includes('Error') ? '#fee2e2' : '#fef3c7',
                color: streamingState.status.includes('berhasil') ? '#065f46' : streamingState.status.includes('Error') ? '#dc2626' : '#d97706',
              }}>
                {streamingState.status}
              </div>
            )}

            {/* Video Preview */}
            {streamingState.videoUrl && (
              <div style={{ marginTop: '16px' }}>
                <video
                  ref={videoRef}
                  src={streamingState.videoUrl}
                  controls
                  style={{
                    width: '100%',
                    borderRadius: 6,
                    border: `1px solid ${COLORS.border}`,
                  }}
                />
              </div>
            )}

            {/* Live Camera Preview */}
            {(streamingState.isRecording || streamingState.isScreenRecording) && streamingState.recordingStream && (
              <div style={{ marginTop: '16px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '12px',
                  padding: '8px 12px',
                  background: COLORS.yellow,
                  borderRadius: 6,
                  border: `1px solid ${COLORS.yellowDark}`
                }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: COLORS.accent,
                    animation: 'pulse 1s infinite'
                  }} />
                  <span style={{ fontSize: '14px', fontWeight: '600', color: COLORS.text }}>
                    📹 Preview {streamingState.isRecording ? 'Kamera' : 'Layar'} (Sedang Recording)
                  </span>
                </div>
                <div style={{
                  position: 'relative',
                  borderRadius: 8,
                  overflow: 'hidden',
                  border: `2px solid ${COLORS.yellow}`,
                  background: '#000'
                }}>
                  <video
                    autoPlay
                    muted
                    style={{
                      width: '100%',
                      height: '300px',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                    ref={(video) => {
                      if (video && streamingState.recordingStream) {
                        video.srcObject = streamingState.recordingStream;
                      }
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'rgba(0,0,0,0.7)',
                    color: COLORS.white,
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    REC
                  </div>
                  <div style={{
                    position: 'absolute',
                    bottom: '8px',
                    left: '8px',
                    background: 'rgba(0,0,0,0.7)',
                    color: COLORS.white,
                    padding: '4px 8px',
                    borderRadius: 4,
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {Math.floor(streamingState.recordingDuration / 60)}:{(streamingState.recordingDuration % 60).toString().padStart(2, '0')}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Video List */}
          <div style={{
            background: COLORS.white,
            border: `1px solid ${COLORS.border}`,
            borderRadius: CARD_RADIUS,
            padding: '20px',
            boxShadow: SHADOW,
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: COLORS.text, margin: '0 0 16px 0' }}>
              Daftar Video ({filteredRecordings.length})
            </h2>

            {/* Filters */}
            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '8px', marginBottom: '16px' }}>
              <div style={{ width: isMobile ? '100%' : '180px', position: 'relative' }}>
                <div style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>
                  <FaSearch color={COLORS.subtext} size={12} />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  placeholder="Search."
                  style={{
                    width: '80%',
                    padding: '8px 8px 8px 28px',
                    borderRadius: 6,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
              </div>
              <select
                value={filterMapel}
                onChange={e => { setFilterMapel(e.target.value); setCurrentPage(1); }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: `1px solid ${COLORS.border}`,
                  fontSize: '13px',
                  outline: 'none',
                  minWidth: '120px',
                }}
              >
                <option value="">Semua Mapel</option>
                {uniqueMapel.map((nama) => (
                  <option key={nama} value={nama}>{nama}</option>
                ))}
              </select>
              <input
                type="date"
                value={filterDate}
                onChange={e => { setFilterDate(e.target.value); setCurrentPage(1); }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: `1px solid ${COLORS.border}`,
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>

            {/* Video Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '12px',
              maxHeight: '400px',
              overflowY: 'auto',
            }}>
              {paginatedRecordings.length === 0 ? (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', color: COLORS.subtext, fontSize: '14px', padding: '20px' }}>
                  Tidak ada video ditemukan
                </div>
              ) : (
                paginatedRecordings.map((rec, idx) => (
                  <div key={rec.id} style={{
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 8,
                    padding: '12px',
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                  }}
                    onMouseOver={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'}
                    onMouseOut={e => e.currentTarget.style.boxShadow = 'none'}
                  >
                    <div style={{ marginBottom: '8px' }}>
                      <video
                        src={`http://localhost:4000/api/recording/download/${rec.filename}`}
                        style={{
                          width: '100%',
                          height: '80px',
                          objectFit: 'cover',
                          borderRadius: 4,
                          border: `1px solid ${COLORS.border}`,
                        }}
                      />
                    </div>
                    <MapelBadge mapel={rec.mapel} idx={idx} />
                    <div style={{ fontSize: '12px', fontWeight: 600, color: COLORS.text, margin: '4px 0' }}>
                      {rec.mapel}
                    </div>
                    <div style={{ fontSize: '11px', color: COLORS.subtext, marginBottom: '2px' }}>
                      Guru: {rec.guru}
                    </div>
                    <div style={{ fontSize: '11px', color: COLORS.subtext, marginBottom: '2px' }}>
                      Kelas: {rec.kelas || '-'}
                    </div>
                    <div style={{ fontSize: '11px', color: COLORS.subtext, marginBottom: '8px' }}>
                      {new Date(rec.uploadedAt).toLocaleDateString()}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handlePlayVideo(rec)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: COLORS.green,
                          color: COLORS.white,
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: '11px',
                          fontWeight: 500,
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'background 0.2s',
                        }}
                        onMouseOver={e => e.currentTarget.style.background = COLORS.greenDark}
                        onMouseOut={e => e.currentTarget.style.background = COLORS.green}
                      >
                        <FaPlay size={10} />
                        Play
                      </button>
                      <a
                        href={`http://localhost:4000/api/recording/download/${rec.filename}`}
                        download
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: COLORS.primary,
                          color: COLORS.white,
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: '11px',
                          fontWeight: 500,
                          textDecoration: 'none',
                          transition: 'background 0.2s',
                        }}
                        onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
                        onMouseOut={e => e.currentTarget.style.background = COLORS.primary}
                      >
                        <FaDownload size={10} />
                        Download
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px' }}>
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 4,
                    border: `1px solid ${COLORS.border}`,
                    background: COLORS.white,
                    color: currentPage === 1 ? COLORS.subtext : COLORS.text,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                  }}
                >
                  Previous
                </button>
                <span style={{ padding: '6px 12px', fontSize: '12px', color: COLORS.text }}>
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 4,
                    border: `1px solid ${COLORS.border}`,
                    background: COLORS.white,
                    color: currentPage === totalPages ? COLORS.subtext : COLORS.text,
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Popup Modal */}
        <PopupModal
          open={showPopup}
          onClose={() => setShowPopup(false)}
          message="Silakan pilih kelas dan mata pelajaran terlebih dahulu sebelum melakukan recording."
        />

        {/* Modal Notifikasi */}
        <ModalNotifikasi
          isOpen={showConfirmModal}
          title="Konfirmasi"
          message={confirmMessage}
          type="warning"
          onConfirm={handleConfirmAction}
          onCancel={() => {
            setShowConfirmModal(false);
            setConfirmAction(null);
          }}
          confirmText="Ya"
          cancelText="Batal"
        />

        {/* Video Player Modal */}
        {showVideoModal && selectedVideo && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.8)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}>
            <div style={{
              background: COLORS.white,
              borderRadius: CARD_RADIUS,
              padding: '20px',
              maxWidth: '90vw',
              maxHeight: '90vh',
              width: '800px',
              position: 'relative'
            }}>
              {/* Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px'
              }}>
                <div>
                  <h3 style={{
                    fontSize: '18px',
                    fontWeight: 600,
                    color: COLORS.text,
                    margin: '0 0 4px 0'
                  }}>
                    {selectedVideo.mapel}
                  </h3>
                  <div style={{
                    fontSize: '14px',
                    color: COLORS.subtext
                  }}>
                    Guru: {selectedVideo.guru} • Kelas: {selectedVideo.kelas} • {new Date(selectedVideo.uploadedAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  onClick={() => setShowVideoModal(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: COLORS.subtext,
                    padding: '4px'
                  }}
                >
                  ×
                </button>
              </div>

              {/* Video Player */}
              <video
                controls
                autoPlay
                style={{
                  width: '100%',
                  maxHeight: '60vh',
                  borderRadius: '8px',
                  border: `1px solid ${COLORS.border}`
                }}
                src={`http://localhost:4000/api/recording/download/${selectedVideo.filename}`}
              />

              {/* Action Buttons */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                marginTop: '16px'
              }}>
                <a
                  href={`http://localhost:4000/api/recording/download/${selectedVideo.filename}`}
                  download
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: COLORS.primary,
                    color: COLORS.white,
                    padding: '8px 16px',
                    borderRadius: 6,
                    fontSize: '14px',
                    fontWeight: 500,
                    textDecoration: 'none',
                    transition: 'background 0.2s',
                  }}
                  onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
                  onMouseOut={e => e.currentTarget.style.background = COLORS.primary}
                >
                  <FaDownload size={14} />
                  Download Video
                </a>
                <button
                  onClick={() => setShowVideoModal(false)}
                  style={{
                    background: COLORS.subtext,
                    color: COLORS.white,
                    border: 'none',
                    borderRadius: 6,
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onMouseOver={e => e.currentTarget.style.background = '#475569'}
                  onMouseOut={e => e.currentTarget.style.background = COLORS.subtext}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuruRecording; 