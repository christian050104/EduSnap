import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PengumumanCard from '../components/PengumumanCard';
import { io } from 'socket.io-client';
import {
  Bell,
  PlayCircle,
  Users,
  GraduationCap,
  Calendar,
  LogIn,
  ChevronLeft,
  ChevronRight,
  X,
  Megaphone,
  Video,
  BookOpen,
  UserCircle,
  Eye,
  Sparkles,
} from 'lucide-react';

// Modern color palette
const COLORS = {
  primary: '#2563EB',
  primaryDark: '#1E40AF',
  primaryLight: '#3B82F6',
  accent: '#22c55e',
  accentDark: '#16a34a',
  text: '#1e293b',
  subtext: '#64748b',
  border: '#e5e7eb',
  bg: '#f8fafc',
  bgGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  white: '#ffffff',
  danger: '#ef4444',
  warning: '#f59e0b',
  success: '#10b981',
  purple: '#8b5cf6',
};

// Animated Live Dot Component
const LiveDot = () => (
  <span
    style={{
      display: "inline-block",
      width: 10,
      height: 10,
      borderRadius: "50%",
      background: COLORS.danger,
      marginRight: 6,
      animation: "pulse 1.5s infinite",
      boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.7)',
    }}
  />
);

// Add keyframes for animations
const styleSheet = document.createElement("style");
styleSheet.innerHTML = `
  @keyframes pulse { 
    0% { 
      box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
      transform: scale(1);
    } 
    50% { 
      box-shadow: 0 0 0 8px rgba(239, 68, 68, 0);
      transform: scale(1.1);
    } 
    100% { 
      box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
      transform: scale(1);
    } 
  }
  @keyframes float { 
    0%, 100% { transform: translateY(0px); } 
    50% { transform: translateY(-10px); } 
  }
  @keyframes slideInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: translateY(-30px) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  @keyframes shimmer {
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
  }
`;
document.head.appendChild(styleSheet);

interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  file: string | null;
  targetRole: 'guru' | 'orangtua' | 'siswa' | 'semua';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

function OrangTuaPanel() {
  const navigate = useNavigate();
  const [liveStreams, setLiveStreams] = useState<any[]>([]);
  const [kelasList, setKelasList] = useState<any[]>([]);
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [showPengumumanModal, setShowPengumumanModal] = useState(false);
  const [currentPengumumanPage, setCurrentPengumumanPage] = useState(0);
  const [readPengumumanIds, setReadPengumumanIds] = useState<Set<number>>(() => {
    const saved = localStorage.getItem('readPengumumanIds');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  
  const socket = io('http://localhost:8000');

  useEffect(() => {
    const fetchKelas = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/kelas');
        if (res.ok) {
          const data = await res.json();
          setKelasList(data);
        }
      } catch (err) {
        console.error('Error fetching kelas:', err);
      }
    };

    fetchKelas();

    const fetchPengumuman = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/pengumuman/role/orangtua');
        const data = await response.json();
        if (data.success) {
          setPengumumanList(data.data);
        }
      } catch (error) {
        console.error('Error fetching pengumuman:', error);
      }
    };

    fetchPengumuman();
  }, []);

  useEffect(() => {
    localStorage.setItem('readPengumumanIds', JSON.stringify([...readPengumumanIds]));
  }, [readPengumumanIds]);

  useEffect(() => {
    const fetchLive = () => {
      fetch("http://localhost:4000/api/livestream/active")
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (!Array.isArray(data)) {
            setLiveStreams([]);
            return;
          }
          
          const activeStreams = data.filter((stream: any) => {
            if (!stream || stream.status !== 'aktif') return false;
            
            if (stream.startTime) {
              const startTime = new Date(stream.startTime);
              const now = new Date();
              const hoursDiff = (now.getTime() - startTime.getTime()) / (1000 * 60 * 60);
              if (hoursDiff > 24) return false;
            }
            
            return true;
          });
          
          setLiveStreams(activeStreams);
        })
        .catch((error) => {
          console.error("Error fetching live streams:", error);
          setLiveStreams([]);
        });
    };
    
    fetchLive();
    const interval = setInterval(fetchLive, 10000);
    
    const handleUpdateLiveList = () => fetchLive();
    const handleViewerCountUpdate = (data: any) => {
      setLiveStreams((prevStreams: any[]) => 
        prevStreams.map((stream: any) => 
          stream.id === data.streamId 
            ? { ...stream, viewers: data.viewers }
            : stream
        )
      );
    };
    
    socket.on('updateLiveList', handleUpdateLiveList);
    socket.on('viewerCountUpdate', handleViewerCountUpdate);
    
    return () => {
      clearInterval(interval);
      socket.off('updateLiveList', handleUpdateLiveList);
      socket.off('viewerCountUpdate', handleViewerCountUpdate);
    };
  }, []);

  const getKelasName = (kelasId: string) => {
    const kelas = kelasList.find(k => k.id === parseInt(kelasId));
    return kelas ? kelas.nama : kelasId;
  };

  const uniqueLiveStreams = Array.from(
    new Map(liveStreams.map((s: any) => [`${s.kelas}_${s.mapel}`, s])).values()
  );

  const itemsPerPage = 4;
  const totalPengumumanPages = Math.ceil(pengumumanList.length / itemsPerPage);
  const currentPengumuman = pengumumanList.slice(
    currentPengumumanPage * itemsPerPage,
    (currentPengumumanPage + 1) * itemsPerPage
  );

  const unreadCount = pengumumanList.filter(pengumuman => !readPengumumanIds.has(pengumuman.id)).length;

  const handlePrevPengumuman = () => {
    setCurrentPengumumanPage(prev => Math.max(0, prev - 1));
  };

  const handleNextPengumuman = () => {
    setCurrentPengumumanPage(prev => Math.min(totalPengumumanPages - 1, prev + 1));
  };

  const handleOpenPengumumanModal = () => {
    setCurrentPengumumanPage(0);
    setShowPengumumanModal(true);
    const currentPengumumanIds = new Set(pengumumanList.map(p => p.id));
    setReadPengumumanIds(prev => new Set([...prev, ...currentPengumumanIds]));
  };

  const today = new Date();
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const formattedDate = `${today.getDate()} ${monthNames[today.getMonth()]} ${today.getFullYear()}`;

  return (
    <div style={{ 
      display: 'flex', 
      minHeight: '100vh', 
      background: COLORS.bg,
      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
      width: '100%',
      maxWidth: '100vw',
      overflowX: 'hidden'
    }}>
      <main style={{ 
        flex: 1, 
        padding: '32px 24px',
        maxWidth: '100%',
        overflowX: 'hidden'
      }}>
        {/* Hero Section */}
        <div style={{
          background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
          borderRadius: '24px',
          color: COLORS.white,
          padding: '40px 32px',
          marginBottom: 40,
          boxShadow: '0 20px 60px rgba(37, 99, 235, 0.3)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Decorative elements */}
          <div style={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.1)',
            animation: 'float 6s ease-in-out infinite'
          }} />
          <div style={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            animation: 'float 8s ease-in-out infinite'
          }} />

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 24,
            position: 'relative',
            zIndex: 1
          }}>
            <div style={{ flex: 1, minWidth: '280px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(255, 255, 255, 0.2)',
                padding: '8px 16px',
                borderRadius: '20px',
                marginBottom: 16,
                backdropFilter: 'blur(10px)'
              }}>
                <Calendar size={16} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>{formattedDate}</span>
              </div>
              <h1 style={{
                fontSize: 'clamp(24px, 5vw, 36px)',
                fontWeight: 800,
                marginBottom: 12,
                lineHeight: 1.2
              }}>
                Selamat Datang, Orang Tua! 👋
              </h1>
              <p style={{
                fontSize: 16,
                opacity: 0.95,
                lineHeight: 1.6,
                marginBottom: 0
              }}>
                Pantau perkembangan pembelajaran anak Anda secara real-time dengan mudah
              </p>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20
            }}>
              <div style={{
                fontSize: 64,
                filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.15))',
                animation: 'float 4s ease-in-out infinite'
              }}>
                👨‍👩‍👧‍👦
              </div>
              
              <button
                onClick={handleOpenPengumumanModal}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '50%',
                  width: 56,
                  height: 56,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)',
                  position: 'relative',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'scale(1.1) rotate(12deg)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                }}
              >
                <Bell size={24} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: -6,
                    right: -6,
                    background: COLORS.danger,
                    color: COLORS.white,
                    borderRadius: '50%',
                    width: 24,
                    height: 24,
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid white',
                    boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)',
                    animation: 'pulse 2s infinite'
                  }}>
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 20,
          marginBottom: 40
        }}>
          {[
            { icon: <Video size={24} />, label: 'Kelas Live', value: uniqueLiveStreams.length, color: COLORS.danger },
            { icon: <Megaphone size={24} />, label: 'Pengumuman', value: pengumumanList.length, color: COLORS.primary },
            { icon: <Eye size={24} />, label: 'Total Viewers', value: uniqueLiveStreams.reduce((sum, s) => sum + (s.viewers || 0), 0), color: COLORS.success },
          ].map((stat, idx) => (
            <div
              key={idx}
              style={{
                background: COLORS.white,
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                border: `1px solid ${COLORS.border}`,
                transition: 'all 0.3s ease',
                animation: `slideInUp 0.6s ease-out ${idx * 0.1}s both`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.06)';
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12
              }}>
                <div style={{
                  background: `${stat.color}15`,
                  color: stat.color,
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {stat.icon}
                </div>
                <div>
                  <div style={{
                    fontSize: 13,
                    color: COLORS.subtext,
                    fontWeight: 600,
                    marginBottom: 4
                  }}>
                    {stat.label}
                  </div>
                  <div style={{
                    fontSize: 28,
                    fontWeight: 800,
                    color: stat.color
                  }}>
                    {stat.value}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Live Streams Section */}
        <div style={{ marginBottom: 40 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24
          }}>
            <h2 style={{
              fontSize: 24,
              fontWeight: 800,
              color: COLORS.text,
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 12
            }}>
              <div style={{
                background: `${COLORS.danger}15`,
                padding: 10,
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Video size={24} color={COLORS.danger} />
              </div>
              Kelas Sedang Berlangsung
            </h2>
            {uniqueLiveStreams.length > 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: `${COLORS.danger}10`,
                padding: '8px 16px',
                borderRadius: 20,
                border: `1px solid ${COLORS.danger}30`
              }}>
                <LiveDot />
                <span style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: COLORS.danger
                }}>
                  {uniqueLiveStreams.length} Kelas Live
                </span>
              </div>
            )}
          </div>
          
          {uniqueLiveStreams.length === 0 ? (
            <div style={{
              background: COLORS.white,
              borderRadius: 20,
              padding: 60,
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
              border: `2px dashed ${COLORS.border}`
            }}>
              <div style={{
                width: 120,
                height: 120,
                margin: '0 auto 24px',
                background: `${COLORS.primary}10`,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 60
              }}>
                📺
              </div>
              <h3 style={{
                fontSize: 22,
                fontWeight: 700,
                color: COLORS.text,
                marginBottom: 12
              }}>
                Tidak Ada Kelas Live Saat Ini
              </h3>
              <p style={{
                fontSize: 15,
                color: COLORS.subtext,
                maxWidth: 400,
                margin: '0 auto'
              }}>
                Belum ada kelas yang sedang berlangsung. Silakan cek kembali nanti untuk melihat pembelajaran real-time.
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 20
            }}>
              {uniqueLiveStreams.map((s: any, idx: number) => (
                <div
                  key={s.id}
                  style={{
                    background: COLORS.white,
                    borderRadius: 20,
                    overflow: 'hidden',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                    border: `2px solid ${COLORS.border}`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer',
                    position: 'relative',
                    animation: `slideInUp 0.6s ease-out ${idx * 0.1}s both`
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(37, 99, 235, 0.2)';
                    e.currentTarget.style.borderColor = COLORS.primary;
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)';
                    e.currentTarget.style.borderColor = COLORS.border;
                  }}
                  onClick={() => navigate(`/orangtua/live/${s.kelas}_${s.mapel}`)}
                >
                  {/* Thumbnail */}
                  <div style={{
                    background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                    height: 140,
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      background: 'rgba(0,0,0,0.4)',
                      padding: '6px 12px',
                      borderRadius: 20,
                      backdropFilter: 'blur(10px)'
                    }}>
                      <LiveDot />
                      <span style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: COLORS.white,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        LIVE
                      </span>
                    </div>
                    
                    <Video size={48} color="rgba(255,255,255,0.9)" />
                  </div>

                  {/* Content */}
                  <div style={{ padding: 20 }}>
                    <h3 style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: COLORS.text,
                      marginBottom: 12,
                      lineHeight: 1.4
                    }}>
                      {s.mapel}
                    </h3>

                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      marginBottom: 16
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        color: COLORS.subtext,
                        fontSize: 14
                      }}>
                        <GraduationCap size={18} />
                        <span>Kelas {getKelasName(s.kelas)}</span>
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        color: COLORS.subtext,
                        fontSize: 14
                      }}>
                        <UserCircle size={18} />
                        <span>{s.guru}</span>
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        color: COLORS.subtext,
                        fontSize: 14
                      }}>
                        <Users size={18} />
                        <span>{s.viewers || 0} sedang menonton</span>
                      </div>
                    </div>

                    <button
                      style={{
                        width: '100%',
                        background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryLight} 100%)`,
                        color: COLORS.white,
                        border: 'none',
                        borderRadius: 12,
                        padding: '14px 20px',
                        fontSize: 15,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 8px 20px rgba(37, 99, 235, 0.4)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.3)';
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/orangtua/live/${s.kelas}_${s.mapel}`);
                      }}
                    >
                      <PlayCircle size={20} />
                      Gabung Sekarang
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div style={{
          background: `linear-gradient(135deg, ${COLORS.purple} 0%, ${COLORS.primaryDark} 100%)`,
          borderRadius: 20,
          padding: 40,
          textAlign: 'center',
          boxShadow: '0 20px 60px rgba(139, 92, 246, 0.3)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: -50,
            left: -50,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.1)',
            animation: 'float 8s ease-in-out infinite'
          }} />
          
          <Sparkles size={48} color="rgba(255,255,255,0.9)" style={{ marginBottom: 20 }} />
          <h3 style={{
            fontSize: 28,
            fontWeight: 800,
            color: COLORS.white,
            marginBottom: 16,
            position: 'relative',
            zIndex: 1
          }}>
            Akses Lebih Banyak Fitur
          </h3>
          <p style={{
            fontSize: 16,
            color: 'rgba(255,255,255,0.9)',
            marginBottom: 32,
            maxWidth: 500,
            margin: '0 auto 32px',
            position: 'relative',
            zIndex: 1
          }}>
            Login untuk mengakses laporan lengkap, nilai, absensi, dan berkomunikasi dengan guru
          </p>
          <button
            onClick={() => navigate("/login")}
            style={{
              background: COLORS.white,
              color: COLORS.primary,
              border: 'none',
              borderRadius: 12,
              padding: '16px 40px',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              transition: 'all 0.3s ease',
              position: 'relative',
              zIndex: 1
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px) scale(1.05)';
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
            }}
          >
            <LogIn size={20} />
            Login Sekarang
          </button>
        </div>
      </main>

      {/* Pengumuman Modal */}
      {showPengumumanModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(8px)',
          padding: 20
        }}>
          <div style={{
            background: COLORS.white,
            borderRadius: 24,
            padding: 32,
            width: '100%',
            maxWidth: 650,
            maxHeight: '85vh',
            overflow: 'auto',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            animation: 'modalSlideIn 0.4s ease-out',
            border: `3px solid ${COLORS.primary}`
          }}>
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 24,
              paddingBottom: 20,
              borderBottom: `2px solid ${COLORS.border}`
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12
              }}>
                <div style={{
                  background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryLight} 100%)`,
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                }}>
                  <Megaphone size={24} color={COLORS.white} />
                </div>
                <div>
                  <h3 style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: COLORS.text,
                    margin: 0,
                    marginBottom: 4
                  }}>
                    Pengumuman Terbaru
                  </h3>
                  <p style={{
                    fontSize: 13,
                    color: COLORS.subtext,
                    margin: 0
                  }}>
                    {pengumumanList.length} pengumuman tersedia
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPengumumanModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 8,
                  borderRadius: 8,
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = `${COLORS.danger}15`;
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <X size={24} color={COLORS.subtext} />
              </button>
            </div>

            {/* Content */}
            {pengumumanList.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: COLORS.subtext
              }}>
                <div style={{
                  width: 100,
                  height: 100,
                  margin: '0 auto 20px',
                  background: `${COLORS.primary}10`,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 48
                }}>
                  📭
                </div>
                <h4 style={{
                  fontSize: 18,
                  fontWeight: 700,
                  marginBottom: 8
                }}>
                  Belum Ada Pengumuman
                </h4>
                <p style={{
                  fontSize: 14,
                  opacity: 0.8
                }}>
                  Saat ini tidak ada pengumuman tersedia untuk Anda
                </p>
              </div>
            ) : (
              <>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16
                }}>
                  {currentPengumuman.map((pengumuman) => (
                    <PengumumanCard key={pengumuman.id} pengumuman={pengumuman} />
                  ))}
                </div>

                {totalPengumumanPages > 1 && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 16,
                    marginTop: 24,
                    paddingTop: 20,
                    borderTop: `1px solid ${COLORS.border}`
                  }}>
                    <button
                      onClick={handlePrevPengumuman}
                      disabled={currentPengumumanPage === 0}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 18px',
                        border: 'none',
                        borderRadius: 10,
                        background: currentPengumumanPage === 0 ? COLORS.border : COLORS.primary,
                        color: currentPengumumanPage === 0 ? COLORS.subtext : COLORS.white,
                        cursor: currentPengumumanPage === 0 ? 'not-allowed' : 'pointer',
                        fontSize: 14,
                        fontWeight: 600,
                        transition: 'all 0.2s',
                        opacity: currentPengumumanPage === 0 ? 0.5 : 1
                      }}
                      onMouseOver={(e) => {
                        if (currentPengumumanPage !== 0) {
                          e.currentTarget.style.transform = 'scale(1.05)';
                        }
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      <ChevronLeft size={16} />
                      Previous
                    </button>

                    <div style={{
                      padding: '8px 16px',
                      background: `${COLORS.primary}10`,
                      borderRadius: 10,
                      fontSize: 14,
                      fontWeight: 700,
                      color: COLORS.primary
                    }}>
                      {currentPengumumanPage + 1} / {totalPengumumanPages}
                    </div>

                    <button
                      onClick={handleNextPengumuman}
                      disabled={currentPengumumanPage === totalPengumumanPages - 1}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 18px',
                        border: 'none',
                        borderRadius: 10,
                        background: currentPengumumanPage === totalPengumumanPages - 1 ? COLORS.border : COLORS.primary,
                        color: currentPengumumanPage === totalPengumumanPages - 1 ? COLORS.subtext : COLORS.white,
                        cursor: currentPengumumanPage === totalPengumumanPages - 1 ? 'not-allowed' : 'pointer',
                        fontSize: 14,
                        fontWeight: 600,
                        transition: 'all 0.2s',
                        opacity: currentPengumumanPage === totalPengumumanPages - 1 ? 0.5 : 1
                      }}
                      onMouseOver={(e) => {
                        if (currentPengumumanPage !== totalPengumumanPages - 1) {
                          e.currentTarget.style.transform = 'scale(1.05)';
                        }
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OrangTuaPanel;