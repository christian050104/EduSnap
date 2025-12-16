import React, { useEffect, useState } from 'react';
import GuruSidebar from './GuruSidebar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FaceRecognitionAttendance from '../components/FaceRecognitionAttendance';
import { FaCamera } from 'react-icons/fa';
import ProfileTopBar from '../components/ProfileTopBar';

const SOFT_BLUE = '#DBEAFE';
const VIBRANT_BLUE = '#2563EB';
const VIBRANT_PURPLE = VIBRANT_BLUE; // Alias for compatibility
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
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
};

interface Jadwal {
  id: number;
  kelasId?: number;
  kelas: string;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  mapel: string;
  guru: string;
}

const JadwalPage: React.FC = () => {
  const { user } = useAuth();
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedJadwal, setSelectedJadwal] = useState<Jadwal | null>(null);
  const [kelasData, setKelasData] = useState<{ [key: string]: number }>({});
  useEffect(() => { const handleResize = () => setWindowWidth(window.innerWidth); window.addEventListener('resize', handleResize); return () => window.removeEventListener('resize', handleResize); }, []);
  const isMobile = windowWidth < 900;

  // Fetch kelas data untuk mapping nama ke ID
  useEffect(() => {
    const fetchKelas = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/kelas');
        if (res.ok) {
          const kelasList = await res.json();
          const mapping: { [key: string]: number } = {};
          kelasList.forEach((kelas: any) => {
            mapping[kelas.nama] = kelas.id;
          });
          setKelasData(mapping);
        }
      } catch (error) {
        console.error('Error fetching kelas:', error);
      }
    };
    fetchKelas();
  }, []);

  useEffect(() => {
    const fetchJadwalGuru = async () => {
      setLoading(true);
      try {
        // Ambil semua jadwal
        const res = await fetch('http://localhost:4000/api/jadwal');
        if (res.ok) {
          const allJadwal = await res.json();
          // Filter jadwal berdasarkan guru yang sedang login
          if (user && user.role === 'guru') {
            const jadwalGuru = allJadwal
              .filter((jadwal: Jadwal) => jadwal.guru === user.name)
              .map((jadwal: any) => ({
                ...jadwal,
                kelasId: jadwal.kelasId || kelasData[jadwal.kelas] || null
              }));
            setJadwalList(jadwalGuru);
          } else {
            setJadwalList([]);
          }
        } else {
          setJadwalList([]);
        }
      } catch (error) {
        console.error('Error fetching jadwal:', error);
        setJadwalList([]);
      }
      setLoading(false);
    };
    fetchJadwalGuru();
  }, [user, kelasData]);

  // Function to sort days chronologically
  const sortByDay = (jadwalArray: Jadwal[]) => {
    const dayOrder = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    return jadwalArray.sort((a, b) => {
      const dayIndexA = dayOrder.indexOf(a.hari);
      const dayIndexB = dayOrder.indexOf(b.hari);
      return dayIndexA - dayIndexB;
    });
  };

  // Group jadwal by kelas and sort by day
  const jadwalByKelas = jadwalList.reduce((acc, jadwal) => {
    if (!acc[jadwal.kelas]) {
      acc[jadwal.kelas] = [];
    }
    acc[jadwal.kelas].push(jadwal);
    return acc;
  }, {} as { [key: string]: Jadwal[] });

  // Sort each kelas's jadwal by day
  Object.keys(jadwalByKelas).forEach(kelas => {
    jadwalByKelas[kelas] = sortByDay(jadwalByKelas[kelas]);
  });

  const getHariColor = (hari: string) => {
    const colors: { [key: string]: string } = {
      'Senin': '#3b82f6',
      'Selasa': '#10b981',
      'Rabu': '#f59e0b',
      'Kamis': '#ef4444',
      'Jumat': '#8b5cf6',
      'Sabtu': '#06b6d4',
      'Minggu': '#84cc16'
    };
    return colors[hari] || '#64748b';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: LIGHT_GRAY, overflowX: 'hidden', maxWidth: '100vw' }}>
      <div style={{ display: 'flex', flex: 1, overflowX: 'hidden', maxWidth: '100%' }}>
        <GuruSidebar />
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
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
            left: isMobile ? 0 : 'var(--guru-sidebar-width, 280px)',
            right: 0,
            width: isMobile ? '100vw' : 'calc(100vw - var(--guru-sidebar-width, 280px))',
            zIndex: 999,
            transition: 'left 0.3s ease, width 0.3s ease'
          }}>
            <ProfileTopBar settingsPath="/guru/pengaturan" />
          </div>
          <main style={{ 
            flex: 1, 
            padding: isMobile ? '18px 16px' : '32px 32px',
            fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif', 
            width: '100%', 
            maxWidth: '100%',
            boxSizing: 'border-box',
            margin: '0 auto',
            overflowY: 'auto',
            overflowX: 'hidden',
            marginTop: '80px'
          }}>
        {/* Welcome Card */}
        <div style={{
          background: VIBRANT_BLUE,
          borderRadius: CARD_RADIUS,
          color: WHITE,
          padding: isMobile ? '18px 12px' : '32px',
          marginBottom: 32,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: SHADOW,
          minHeight: 120,
          boxSizing: 'border-box',
          maxWidth: '100%'
        }}>
          <div>
            <div style={{ fontSize: 15, opacity: 0.8, marginBottom: 8 }}>{new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Jadwal Pembelajaran</div>
            <div style={{ fontSize: 16, opacity: 0.9 }}>
              {user?.role === 'guru' ? `Jadwal mengajar ${user.name}` : 'Kelola jadwal pembelajaran dengan mudah.'}
            </div>
          </div>
          <span style={{ height: 100, fontSize: 100, objectFit: 'contain', marginLeft: isMobile ? 0 : 32, marginTop: isMobile ? 18 : 0, display: 'flex', alignItems: 'center', filter: 'drop-shadow(0 4px 24px #0002)' }}>📅</span>
        </div>
        {/* Grid 2 kolom */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: isMobile ? 16 : 24, maxWidth: '100%', overflowX: 'hidden', boxSizing: 'border-box' }}>
          {/* Kiri: Konten utama */}
          <div>
            <div style={{ background: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? 16 : 32, marginBottom: 32, boxSizing: 'border-box', maxWidth: '100%' }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18, color: '#1e293b' }}>
                {user?.role === 'guru' ? 'Jadwal Mengajar' : 'Daftar Kelas'}
              </h2>
              {loading ? (
                <div style={{ color: GRAY_TEXT, padding: 40 }}>Loading...</div>
              ) : Object.keys(jadwalByKelas).length === 0 ? (
                <div style={{ color: GRAY_TEXT, padding: 40 }}>
                  {user?.role === 'guru' ? 'Belum ada jadwal mengajar' : 'Belum ada kelas terdaftar'}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {Object.entries(jadwalByKelas).map(([kelas, jadwalKelas]) => (
                    <div key={kelas} style={{
                      background: '#f8fafc',
                      borderRadius: 16,
                      padding: 24,
                      border: `1px solid ${COLORS.border}`,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: 24, marginRight: '8px' }}>🏫</span>
                        <span style={{ 
                          fontSize: 18, 
                          fontWeight: 700, 
                          color: VIBRANT_BLUE 
                        }}>
                          {kelas}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {jadwalKelas.map((jadwal) => (
                          <div 
                            key={jadwal.id} 
                            onClick={() => {
                              if (jadwal.kelasId) {
                                navigate(`/guru/absensi/${jadwal.kelasId}/${jadwal.id}`);
                              }
                            }}
                            style={{
                              background: WHITE,
                              borderRadius: 12,
                              padding: 16,
                              border: `1px solid ${COLORS.border}`,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 16,
                              cursor: jadwal.kelasId ? 'pointer' : 'default',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              if (jadwal.kelasId) {
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,99,235,0.15)';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.boxShadow = 'none';
                              e.currentTarget.style.transform = 'translateY(0)';
                            }}
                          >
                            <span style={{
                              background: getHariColor(jadwal.hari),
                              color: 'white',
                              padding: '6px 12px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: '600',
                              minWidth: '80px',
                              textAlign: 'center'
                            }}>
                              {jadwal.hari}
                            </span>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: '600', color: '#1e293b', fontSize: 16 }}>
                                {jadwal.jam_mulai} - {jadwal.jam_selesai}
                              </div>
                              <div style={{ color: GRAY_TEXT, fontSize: 14 }}>
                                {jadwal.mapel}
                              </div>
                            </div>
                            <div 
                              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div style={{
                                background: VIBRANT_BLUE,
                                color: WHITE,
                                padding: '4px 8px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: '600'
                              }}>
                                {jadwal.guru}
                              </div>
                              {jadwal.kelasId && (
                                <button
                                  onClick={() => {
                                    setSelectedJadwal(jadwal);
                                    setShowAttendanceModal(true);
                                  }}
                                  style={{
                                    background: '#22c55e',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    transition: 'background 0.2s'
                                  }}
                                  onMouseOver={(e) => e.currentTarget.style.background = '#16a34a'}
                                  onMouseOut={(e) => e.currentTarget.style.background = '#22c55e'}
                                >
                                  <FaCamera size={12} /> Absen
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* Kanan: Daily notice */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <div style={{ background: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? 14 : 24 }}>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 12 }}>Daily notice</div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Tips Jadwal</div>
              <div style={{ color: GRAY_TEXT, fontSize: 14, marginBottom: 8 }}>
                {user?.role === 'guru' 
                  ? 'Pastikan jadwal mengajar sudah sesuai dan tidak bentrok dengan jadwal lain.'
                  : 'Pastikan jadwal sudah diupdate dan tidak bentrok dengan kelas lain.'
                }
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Reminder</div>
              <div style={{ color: GRAY_TEXT, fontSize: 14, marginBottom: 8 }}>
                {user?.role === 'guru' 
                  ? 'Cek jadwal mengajar setiap hari untuk memastikan kehadiran tepat waktu.'
                  : 'Cek jadwal setiap hari untuk menghindari keterlambatan.'
                }
              </div>
            </div>
          </div>
        </div>

        {/* Face Recognition Attendance Modal */}
        {showAttendanceModal && selectedJadwal && selectedJadwal.kelasId && (
          <FaceRecognitionAttendance
            kelasId={selectedJadwal.kelasId}
            kelasNama={selectedJadwal.kelas}
            jadwalId={selectedJadwal.id}
            mapel={selectedJadwal.mapel}
            hari={selectedJadwal.hari}
            jam={`${selectedJadwal.jam_mulai} - ${selectedJadwal.jam_selesai}`}
            guruId={user?.id || 0}
            onClose={() => {
              setShowAttendanceModal(false);
              setSelectedJadwal(null);
            }}
          />
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default JadwalPage; 