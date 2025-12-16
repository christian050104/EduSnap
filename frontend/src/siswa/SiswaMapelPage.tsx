import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import SiswaSidebar from './SiswaSidebar';
import { useNavigate } from 'react-router-dom';
import ProfileTopBar from '../components/ProfileTopBar';

const VIBRANT_BLUE = '#2563EB';
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
const FONT_FAMILY = 'Poppins, Inter, Segoe UI, Arial, sans-serif';

interface Mapel {
  id: number;
  nama: string;
  kelasId: number;
  kelas: string;
  tahunAjaran: string;
  deskripsi?: string; // Added for new_code
  recordingCount?: number; // Jumlah recording untuk mata pelajaran ini
}

const SiswaMapelPage: React.FC = () => {
  const { user } = useAuth();
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [allMapel, setAllMapel] = useState<Mapel[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('diikuti'); // Added for new_code
  const [recordingCounts, setRecordingCounts] = useState<{[key: string]: number}>({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  const navigate = useNavigate();

  // Fungsi untuk mengambil jumlah recording per mata pelajaran
  const fetchRecordingCounts = async () => {
    try {
      if (!user?.id) {
        return;
      }
      
      const response = await fetch(`http://localhost:4000/api/recording/counts/${user.id}`);
      const data = await response.json();
      
      if (data.counts) {
        setRecordingCounts(data.counts);
        setLastUpdateTime(new Date());
      }
    } catch (err) {
      console.error('Error fetching recording counts:', err);
    }
  };

  // Auto-refresh recording counts every 30 seconds
  useEffect(() => {
    if (!user?.id) return;
    
    // Initial fetch
    fetchRecordingCounts();
    
    // Set up interval for auto-refresh
    const interval = setInterval(fetchRecordingCounts, 30000); // 30 seconds
    
    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, [user?.id]);

  // Manual refresh function
  const handleRefreshCounts = () => {
    setIsRefreshing(true);
    fetchRecordingCounts();
    setTimeout(() => setIsRefreshing(false), 1000); // Hide refresh indicator after 1 second
  };

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    fetch(`http://localhost:4000/api/siswa/mapel-kelas/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setMapelList(data);
        setLoading(false);
      })
      .catch(err => {
        setMapelList([]);
        setLoading(false);
      });
    fetch('http://localhost:4000/api/mapel')
      .then(res => res.json())
      .then(data => setAllMapel(data))
      .catch(err => {
        setAllMapel([]);
      });
    
    // Ambil jumlah recording
    // fetchRecordingCounts(); // This is now handled by the auto-refresh effect
  }, [user]);

  // Refresh recording counts when filter changes
  useEffect(() => {
    // fetchRecordingCounts(); // This is now handled by the auto-refresh effect
  }, [filterType]);

  // Fungsi inisial nama
  const getInitials = (name: string) => {
    if (!name) return 'S';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || 'S';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Filter mapel berdasarkan search term
  const filteredMapel = (filterType === 'semua' ? allMapel : mapelList).filter(mapel =>
    mapel.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (mapel.kelas && mapel.kelas.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const initials = getInitials(user?.name || 'Siswa');
  const displayName: string = user?.name || 'Siswa';
  const displayRole: string = user?.role || '';

  // Array of subject icons
  const subjectIcons = ['📚', '🔬', '🧮', '🌍', '🎨', '💻', '🏃', '🎵', '🔤', '📖'];

  if (!user) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: SOFT_BLUE }}>
        <div style={{ display: 'flex', flex: 1 }}>
          <SiswaSidebar />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column',
            marginLeft: 'var(--siswa-sidebar-width, 280px)', // Match sidebar width
            transition: 'margin-left 0.3s ease',
            minHeight: '100vh'
          }}>
            <ProfileTopBar settingsPath="/siswa/profile" profilePath="/siswa/profile" />
            <main style={{ 
              flex: 1, 
              padding: '32px 32px 32px 32px', 
              fontFamily: FONT_FAMILY,
              overflowY: 'auto'
            }}>
              <div style={{ color: GRAY_TEXT, padding: 40, textAlign: 'center' }}>Silakan login terlebih dahulu</div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f6f8fa' }}>
      <div style={{ display: 'flex', flex: 1 }}>
        <SiswaSidebar />
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          marginLeft: 'var(--siswa-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh'
        }}>
          <ProfileTopBar settingsPath="/siswa/profile" profilePath="/siswa/profile" />
          <main style={{ 
            flex: 1, 
            padding: '32px 32px 32px 32px', 
            fontFamily: FONT_FAMILY,
            overflowY: 'auto'
          }}>
        {/* Header section */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 32,
          padding: '0 8px'
        }}>
          <div>
            <h1 style={{ 
              fontSize: 36, 
              fontWeight: 800, 
              margin: '0 0 12px 0', 
              background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              Mata Pelajaran
            </h1>
            <p style={{ 
              color: GRAY_TEXT, 
              fontSize: 18, 
              margin: 0, 
              opacity: 0.8,
              fontWeight: 500
            }}>
              Kelola dan akses mata pelajaran Anda
            </p>
          </div>
          <div style={{
            background: WHITE,
            padding: '8px 16px',
            borderRadius: 12,
            fontSize: 14,
            color: GRAY_TEXT,
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            border: `1px solid rgba(37,99,235,0.1)`
          }}>
            {filteredMapel.length} mata pelajaran
          </div>
        </div>

        {/* Search and Filter */}
        <div style={{
          background: WHITE,
          borderRadius: CARD_RADIUS,
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          border: `1px solid rgba(37,99,235,0.1)`,
          padding: '32px',
          marginBottom: 32
        }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 400 }}>
              <input
                type="text"
                placeholder="Cari mata pelajaran..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '90%',
                  padding: '16px 20px',
                  border: '2px solid #e2e8f0',
                  borderRadius: 12,
                  fontSize: 16,
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  background: WHITE,
                  color: GRAY_TEXT,
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = VIBRANT_BLUE;
                  e.target.style.background = WHITE;
                  e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e2e8f0';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{
                background: WHITE,
                border: '2px solid #e2e8f0',
                borderRadius: 12,
                padding: '16px 20px',
                fontSize: 16,
                fontWeight: 600,
                outline: 'none',
                boxShadow: '0 4px 16px rgba(37,99,235,0.15)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                minWidth: 200
              }}
              onFocus={(e) => e.target.style.boxShadow = '0 6px 20px rgba(37,99,235,0.25)'}
              onBlur={(e) => e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)'}
            >
              <option value="diikuti">📚 Mata pelajaran yang diikuti</option>
              <option value="semua">📚 Semua mata pelajaran</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            padding: '80px 40px',
            color: GRAY_TEXT 
          }}>
            <div style={{
              width: 60,
              height: 60,
              border: `4px solid ${SOFT_BLUE}`,
              borderTop: `4px solid ${VIBRANT_BLUE}`,
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: 24
            }}></div>
            <div style={{ fontSize: 18, fontWeight: 600 }}>Memuat mata pelajaran...</div>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              @keyframes pulse {
                0%, 100% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.5; transform: scale(1.2); }
              }
            `}</style>
          </div>
        )}

        {/* Mapel Grid */}
        {!loading && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 24
          }}>
            {filteredMapel.map((mapel, index) => (
              <div key={mapel.id} style={{
                background: WHITE,
                borderRadius: CARD_RADIUS,
                boxShadow: SHADOW,
                border: `1px solid rgba(37,99,235,0.1)`,
                padding: '32px',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseOver={e => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 16px 48px rgba(37,99,235,0.15)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = SHADOW;
              }}>
                {/* Decorative background element */}
                <div style={{
                  position: 'absolute',
                  top: -40,
                  right: -40,
                  width: 80,
                  height: 80,
                  background: `linear-gradient(135deg, ${VIBRANT_BLUE}20 0%, ${VIBRANT_BLUE}10 100%)`,
                  borderRadius: '50%',
                  zIndex: 0
                }}></div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                  {/* Mapel Icon */}
                  <div style={{
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    background: `linear-gradient(135deg, ${VIBRANT_BLUE} 0%, #60a5fa 100%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                    color: WHITE,
                    fontWeight: 700,
                    boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
                    marginBottom: 20
                  }}>
                    {subjectIcons[index % subjectIcons.length]}
                  </div>

                                     {/* Mapel Info */}
                   <h3 style={{
                     fontSize: 20,
                     fontWeight: 700,
                     color: GRAY_TEXT,
                     margin: '0 0 8px 0'
                   }}>
                     {mapel.nama}
                     {filterType === 'semua' && (
                       <span style={{
                         fontSize: 14,
                         fontWeight: 500,
                         color: VIBRANT_BLUE,
                         marginLeft: 8,
                         opacity: 0.8
                       }}>
                         • Kelas {mapel.kelas}
                       </span>
                     )}
                   </h3>
                  
                                     <p style={{
                     color: GRAY_TEXT,
                     fontSize: 14,
                     margin: '0 0 16px 0',
                     opacity: 0.8,
                     lineHeight: 1.5
                   }}>
                     {filterType === 'semua' 
                       ? `Mata pelajaran ${mapel.nama} untuk kelas ${mapel.kelas}`
                       : (mapel.deskripsi || 'Mata pelajaran yang menarik untuk dipelajari')
                     }
                   </p>

                  {/* Mapel Details */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    paddingTop: 20,
                    borderTop: `2px solid ${SOFT_BLUE}`,
                    position: 'relative',
                    zIndex: 1
                  }}>
                                         <div style={{
                       background: SOFT_BLUE,
                       color: VIBRANT_BLUE,
                       padding: '8px 12px',
                       borderRadius: 8,
                       fontSize: 12,
                       fontWeight: 600,
                       border: `1px solid ${SOFT_BLUE}`
                     }}>
                       📅 {mapel.tahunAjaran || '2024/2025'}
                     </div>
                    
                                         {/* Recording Count Badge - Only show if there are recordings */}
                     {(() => {
                       // Untuk filter 'semua', tetap gunakan kelas spesifik untuk menghindari duplikasi
                       const key = `${mapel.kelas}-${mapel.nama}`;
                       const count = recordingCounts[key] || 0;
                       
                       if (count > 0) {
                         return (
                           <div style={{
                             background: '#fef3c7',
                             color: '#d97706',
                             padding: '6px 10px',
                             borderRadius: 8,
                             fontSize: 11,
                             fontWeight: 600,
                             border: `1px solid #fde68a`,
                             marginLeft: '8px',
                             display: 'flex',
                             alignItems: 'center',
                             gap: '4px',
                             position: 'relative'
                           }}>
                             {isRefreshing && (
                               <div style={{
                                 position: 'absolute',
                                 top: -2,
                                 right: -2,
                                 width: '8px',
                                 height: '8px',
                                 background: '#10b981',
                                 borderRadius: '50%',
                                 animation: 'pulse 1.5s infinite'
                               }}></div>
                             )}
                             📹 {count} rekaman
                           </div>
                         );
                       }
                       return null;
                     })()}
                    
                    <button
                      onClick={() => {
                        // Untuk filter 'semua', tetap gunakan kelas spesifik untuk menghindari duplikasi
                        const targetKelas = mapel.kelas;
                        navigate(`/siswa/recording/${targetKelas}/${mapel.nama}`);
                      }}
                      style={{
                        background: `linear-gradient(135deg, ${VIBRANT_BLUE} 0%, #60a5fa 100%)`,
                        color: WHITE,
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 16px',
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        marginLeft: 'auto'
                      }}
                      onMouseOver={e => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.4)';
                      }}
                      onMouseOut={e => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.3)';
                      }}
                    >
                      <span>📹</span>
                      Lihat Rekaman
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        

        {/* Empty State */}
        {!loading && filteredMapel.length === 0 && (
          <div style={{
            background: WHITE,
            borderRadius: CARD_RADIUS,
            padding: '60px 32px',
            textAlign: 'center',
            boxShadow: SHADOW,
            border: `1px solid rgba(37,99,235,0.1)`
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: GRAY_TEXT, margin: '0 0 8px 0' }}>
              Belum ada mata pelajaran
            </h3>
            <p style={{ color: GRAY_TEXT, fontSize: 16, opacity: 0.8 }}>
              Mata pelajaran akan muncul setelah admin menambahkan data
            </p>
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SiswaMapelPage; 