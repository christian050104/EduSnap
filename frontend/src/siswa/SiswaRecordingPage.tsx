import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaPlay, FaCalendar, FaUser, FaBook, FaArrowLeft, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import SiswaSidebar from './SiswaSidebar';
import ProfileTopBar from '../components/ProfileTopBar';
import useModalNotifikasi from '../hooks/useModalNotifikasi';

const VIBRANT_BLUE = '#2563EB';
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
const FONT_FAMILY = 'Poppins, Inter, Segoe UI, Arial, sans-serif';

const COLORS = {
  primary: VIBRANT_BLUE,
  secondary: SOFT_BLUE,
  white: WHITE,
  gray: GRAY_TEXT,
  bg: SOFT_BLUE,
};

interface Recording {
  id: number;
  filename: string;
  guru: string;
  mapel: string;
  kelas: string;
  judul: string;
  url: string;
  tanggal: string;
  uploadedAt: string;
  jam_mulai?: string;
  jam_selesai?: string;
}

function SiswaRecordingPage() {
  const { kelas, mapel } = useParams();
  const navigate = useNavigate();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [allRecordings, setAllRecordings] = useState<Recording[]>([]);
  const [selectedRecording, setSelectedRecording] = useState<Recording | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const videosPerPage = 3;
  const { showModal, modalElement } = useModalNotifikasi();

  // Test function to check all recordings
  const testAllRecordings = async () => {
    try {
      console.log('Testing all recordings...');
      const response = await fetch('http://localhost:4000/api/recording/');
      const data = await response.json();
      console.log('All recordings:', data);
      setAllRecordings(data);
      showModal({
        title: 'Informasi',
        message: `Found ${data.length} total recordings. Check console for details.`,
        type: 'info',
      });
    } catch (err) {
      console.error('Error testing recordings:', err);
      showModal({
        title: 'Terjadi Kesalahan',
        message: 'Error testing recordings. Check console.',
        type: 'error',
      });
    }
  };

  // Handle recording click to show video modal
  const handleRecordingClick = (recording: Recording) => {
    setSelectedRecording(recording);
    setShowVideoModal(true);
    setVideoLoading(true);
    
    // Auto-hide loading after 10 seconds if video doesn't load
    setTimeout(() => {
      setVideoLoading(false);
    }, 10000);
  };

  // Close video modal
  const closeVideoModal = () => {
    setShowVideoModal(false);
    setSelectedRecording(null);
    setVideoLoading(false);
  };

  useEffect(() => {
    const fetchRecordings = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching recordings for:', { kelas, mapel }); // Debug log
        console.log('Parameter types:', { 
          kelas: typeof kelas, 
          mapel: typeof mapel,
          kelasValue: kelas,
          mapelValue: mapel
        });
        
        // Gunakan endpoint yang sama untuk semua kondisi
        const url = `http://localhost:4000/api/recording/kelas/${kelas}/mapel/${mapel}`;
        console.log('Using unified endpoint for kelas:', kelas, 'mapel:', mapel);
        
        console.log('Calling URL:', url);
        
        const response = await fetch(url);
        
        console.log('Response status:', response.status); // Debug log
        
        if (!response.ok) {
          throw new Error('Gagal mengambil data rekaman');
        }
        
        const data = await response.json();
        console.log('Received data:', data); // Debug log
        console.log('Data length:', data.length); // Debug log
        
        // Log each recording details
        data.forEach((rec: Recording, index: number) => {
          console.log(`Recording ${index + 1}:`, {
            id: rec.id,
            judul: rec.judul,
            filename: rec.filename,
            url: rec.url,
            kelas: rec.kelas,
            mapel: rec.mapel,
            guru: rec.guru
          });
        });
        
        setRecordings(data);
        setCurrentPage(1); // Reset to first page when data changes
      } catch (err) {
        console.error('Error in fetchRecordings:', err); // Debug log
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        console.error('Error fetching recordings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecordings();
  }, [kelas, mapel]);

  // Calculate pagination
  const totalPages = Math.ceil(recordings.length / videosPerPage);
  const startIndex = (currentPage - 1) * videosPerPage;
  const endIndex = startIndex + videosPerPage;
  const currentRecordings = recordings.slice(startIndex, endIndex);

  // Debug current recordings
  console.log('Current recordings to display:', {
    totalRecordings: recordings.length,
    currentPage,
    videosPerPage,
    startIndex,
    endIndex,
    currentRecordingsCount: currentRecordings.length,
    currentRecordings: currentRecordings.map(rec => ({ id: rec.id, judul: rec.judul, url: rec.url }))
  });

  const handleVideoLoad = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    console.log('Video loaded successfully:', e.currentTarget.src);
    console.log('Video duration:', e.currentTarget.duration);
    console.log('Video ready state:', e.currentTarget.readyState);
  };

  const handleVideoError = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    console.error('Video error:', e);
    console.error('Video error details:', {
      src: e.currentTarget.src,
      error: e.currentTarget.error,
      networkState: e.currentTarget.networkState,
      readyState: e.currentTarget.readyState
    });
    
    // Hide loading overlay on error
    setVideoLoading(false);
    
    const video = e.currentTarget;
    const videoContainer = video.parentElement;
    
    if (videoContainer) {
      video.style.display = 'none';
      const errorDiv = document.createElement('div');
      errorDiv.innerHTML = `
        <div style="
          background: #fef2f2; 
          border: 1px solid #fecaca; 
          color: #dc2626; 
          padding: 24px; 
          border-radius: 8px; 
          text-align: center;
          margin: 16px 0;
        ">
          <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">
            ⚠️ Video tidak dapat diputar
          </div>
          <div style="font-size: 14px; opacity: 0.8; margin-bottom: 12px;">
            Mungkin file video tidak ada atau format tidak didukung
          </div>
          <div style="font-size: 12px; opacity: 0.6; font-family: monospace;">
            URL: ${video.src}
          </div>
        </div>
      `;
      videoContainer.appendChild(errorDiv);
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // Scroll to top of content
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {modalElement}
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
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
            {/* Header */}
            <header style={{
          background: COLORS.white,
          borderBottom: `1.5px solid ${COLORS.gray}`,
          padding: '16px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              onClick={() => navigate('/siswa/mapel')}
              style={{
                background: COLORS.primary,
                color: COLORS.white,
                border: 'none',
                borderRadius: 8,
                padding: '8px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 14,
                fontWeight: 600,
                transition: 'all 0.2s ease',
              }}
              onMouseOver={e => e.currentTarget.style.background = COLORS.primary}
              onMouseOut={e => e.currentTarget.style.background = COLORS.primary}
            >
              <FaArrowLeft size={16} />
            </button>
            <div>
              <div style={{ fontWeight: 800, fontSize: 24, color: COLORS.gray, margin: 0 }}>
                Rekaman Video Pembelajaran
              </div>
                             <div style={{ fontSize: 14, color: COLORS.gray, margin: 0 }}>
                 {kelas === 'all' ? `Semua Kelas - ${mapel}` : `Kelas ${kelas} - ${mapel}`}
                 <span style={{ 
                   marginLeft: 12, 
                   background: COLORS.primary, 
                   color: COLORS.white, 
                   padding: '4px 8px', 
                   borderRadius: 6, 
                   fontSize: 12, 
                   fontWeight: 600 
                 }}>
                   📹 {recordings.length} rekaman
                 </span>
               </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div style={{ flex: 1, padding: '32px', overflow: 'auto' }}>
          <div style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS, 
            boxShadow: SHADOW, 
            border: `1.5px solid ${COLORS.gray}`, 
            padding: '32px',
            overflow: 'hidden'
          }}>
                         {loading ? (
               <div style={{ textAlign: 'center', padding: 60, color: COLORS.gray }}>
                 <div style={{ fontSize: 18, marginBottom: 8 }}>Memuat daftar video...</div>
                 <div style={{ fontSize: 14, opacity: 0.7, marginBottom: 16 }}>Mohon tunggu sebentar</div>
                 <div style={{ 
                   background: '#f8f9fa', 
                   padding: '8px 12px', 
                   borderRadius: 6, 
                   fontSize: 12, 
                   color: COLORS.gray,
                   display: 'inline-block'
                 }}>
                   🔍 Mencari rekaman untuk {kelas === 'all' ? 'semua kelas' : `kelas ${kelas}`} - {mapel}
                 </div>
               </div>
                         ) : error ? (
               <div style={{ 
                 textAlign: 'center', 
                 padding: 60, 
                 color: '#dc2626',
                 background: '#fef2f2',
                 borderRadius: 12,
                 border: '1px solid #fecaca'
               }}>
                 <div style={{ fontSize: 18, marginBottom: 8 }}>❌ Error</div>
                 <div style={{ fontSize: 14, opacity: 0.7, marginBottom: 16 }}>{error}</div>
                 <div style={{ 
                   background: '#f8f9fa', 
                   padding: '8px 12px', 
                   borderRadius: 6, 
                   fontSize: 12, 
                   color: '#64748b',
                   display: 'inline-block'
                 }}>
                   🔍 Mencoba mengambil rekaman untuk {kelas === 'all' ? 'semua kelas' : `kelas ${kelas}`} - {mapel}
                 </div>
               </div>
                         ) : recordings.length === 0 ? (
               <div style={{ textAlign: 'center', padding: 60, color: COLORS.gray }}>
                 <div style={{ fontSize: 18, marginBottom: 8 }}>📹 Belum ada video rekaman</div>
                 <div style={{ fontSize: 14, opacity: 0.7, marginBottom: 16 }}>
                   Guru belum mengupload video pembelajaran untuk mata pelajaran ini.
                 </div>
                 <div style={{ 
                   background: '#f8f9fa', 
                   padding: '8px 12px', 
                   borderRadius: 6, 
                   fontSize: 12, 
                   color: COLORS.gray,
                   display: 'inline-block',
                   marginBottom: 16
                 }}>
                   🔍 Pencarian: {kelas === 'all' ? 'semua kelas' : `kelas ${kelas}`} - {mapel} | Ditemukan: 0 rekaman
                 </div>
                <div style={{
                  background: '#f8f9fa',
                  padding: '16px 24px',
                  borderRadius: 8, 
                  fontSize: 12, 
                  color: COLORS.gray,
                  textAlign: 'left',
                  maxWidth: 400,
                  margin: '0 auto',
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ fontWeight: 600, marginBottom: 8 }}>💡 Tips:</div>
                  <div style={{ fontSize: 11, lineHeight: 1.5 }}>
                    • Video rekaman akan muncul setelah guru mengupload materi pembelajaran<br/>
                    • Pastikan Anda terdaftar di mata pelajaran ini<br/>
                    • Hubungi guru jika ada pertanyaan tentang materi
                  </div>
                </div>
              </div>
            ) : (
                             <>
                 {/* Recording Count Info */}
                 <div style={{ 
                   background: '#f0f9ff', 
                   border: '1px solid #0ea5e9', 
                   borderRadius: 8, 
                   padding: '12px 16px', 
                   marginBottom: 24,
                   display: 'flex',
                   alignItems: 'center',
                   gap: 8
                 }}>
                   <span style={{ fontSize: 16, color: '#0369a1' }}>📊</span>
                   <span style={{ fontSize: 14, color: '#0369a1', fontWeight: 600 }}>
                     Total: {recordings.length} rekaman video ditemukan
                   </span>
                   {kelas === 'all' && (
                     <span style={{ 
                       fontSize: 12, 
                       color: '#059669', 
                       background: '#d1fae5', 
                       padding: '2px 6px', 
                       borderRadius: 4 
                     }}>
                       Semua Kelas
                     </span>
                   )}
                 </div>
                 
                 {/* Recording List */}
                 <div style={{ marginBottom: 32 }}>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
                    gap: 24 
                  }}>
                    {currentRecordings.map((rec) => (
                      <div key={rec.id} style={{ 
                        border: `1px solid ${COLORS.gray}`, 
                        borderRadius: 12, 
                        padding: 24,
                        background: COLORS.white,
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                      }}
                      onMouseOver={e => {
                        e.currentTarget.style.transform = 'translateY(-4px)';
                        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)';
                      }}
                      onMouseOut={e => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                      onClick={() => handleRecordingClick(rec)}>
                        
                        {/* Video Thumbnail */}
                        <div style={{
                          width: '100%',
                          height: '160px',
                          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                          borderRadius: 8,
                          marginBottom: 16,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            background: 'rgba(255,255,255,0.9)',
                            borderRadius: '50%',
                            width: '60px',
                            height: '60px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '24px',
                            color: COLORS.primary,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                          }}>
                            ▶️
                          </div>
                          <div style={{
                            position: 'absolute',
                            bottom: '8px',
                            right: '8px',
                            background: 'rgba(0,0,0,0.7)',
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: 4,
                            fontSize: '12px',
                            fontWeight: 600
                          }}>
                            📹 Video
                          </div>
                        </div>
                        
                                                 <div style={{ 
                           fontSize: 20, 
                           fontWeight: 700, 
                           color: COLORS.gray, 
                           marginBottom: 8,
                           display: 'flex',
                           justifyContent: 'space-between',
                           alignItems: 'center'
                         }}>
                           <span>{rec.judul || `Recording ${rec.id}`}</span>
                           <span style={{
                             background: '#f0f9ff',
                             color: '#0369a1',
                             padding: '2px 6px',
                             borderRadius: 4,
                             fontSize: '10px',
                             fontWeight: 600
                           }}>
                             #{rec.id}
                           </span>
                         </div>
                        <div style={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          gap: 8, 
                          marginBottom: 16,
                          fontSize: 14,
                          color: COLORS.gray,
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.primary }}>{rec.mapel}</div>
                            <span style={{
                              background: '#f8f9fa',
                              color: '#B84A2B',
                              borderRadius: 8,
                              padding: '4px 14px',
                              fontSize: 14,
                              fontWeight: 700,
                              boxShadow: '0 1px 4px #2563EB11',
                            }}>{rec.jam_mulai || 'N/A'} - {rec.jam_selesai || 'N/A'}</span>
                          </div>
                          <div style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: 4,
                            fontSize: 12,
                            color: COLORS.gray,
                          }}>
                            <div><strong>Kelas:</strong> {rec.kelas}</div>
                            <div><strong>Guru:</strong> {rec.guru}</div>
                            <div><strong>Tanggal:</strong> {rec.tanggal}</div>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginTop: '4px'
                            }}>
                              <span style={{
                                background: '#f0f9ff',
                                color: '#0369a1',
                                padding: '2px 6px',
                                borderRadius: 4,
                                fontSize: '10px',
                                fontWeight: 600
                              }}>
                                📅 {rec.tanggal}
                              </span>
                              <span style={{
                                background: '#fef3c7',
                                color: '#d97706',
                                padding: '2px 6px',
                                borderRadius: 4,
                                fontSize: '10px',
                                fontWeight: 600
                              }}>
                                📹 Video
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          style={{
                            background: COLORS.primary,
                            color: COLORS.white,
                            border: 'none',
                            borderRadius: 8,
                            padding: '10px 16px',
                            fontSize: 14,
                            fontWeight: 600,
                            cursor: 'pointer',
                            width: '100%',
                            transition: 'all 0.3s ease',
                          }}
                          onMouseOver={e => {
                            e.currentTarget.style.background = '#1D4ED8';
                          }}
                          onMouseOut={e => {
                            e.currentTarget.style.background = COLORS.primary;
                          }}
                        >
                          📹 Tonton Video
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    gap: 16,
                    marginTop: 32,
                    padding: '24px 0',
                    borderTop: `1px solid ${COLORS.gray}`
                  }}>
                                         <button
                       onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                       disabled={currentPage === 1}
                       title={`Halaman ${currentPage - 1} dari ${totalPages} (${recordings.length} total rekaman)`}
                      style={{
                        background: currentPage === 1 ? '#f3f4f6' : COLORS.white,
                        color: currentPage === 1 ? '#cbd5e1' : COLORS.gray,
                        border: `1px solid ${COLORS.gray}`,
                        borderRadius: 8,
                        padding: '10px 16px',
                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                        fontSize: 14,
                        fontWeight: 600,
                        transition: 'all 0.2s ease',
                      }}
                      onMouseOver={e => {
                        if (currentPage !== 1) {
                          e.currentTarget.style.background = COLORS.white;
                          e.currentTarget.style.color = COLORS.gray;
                        }
                      }}
                      onMouseOut={e => {
                        if (currentPage !== 1) {
                          e.currentTarget.style.background = COLORS.white;
                          e.currentTarget.style.color = COLORS.gray;
                        }
                      }}
                    >
                      Previous
                    </button>
                    
                    <div style={{ display: 'flex', gap: 8 }}>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                                 <button
                           key={page}
                           onClick={() => setCurrentPage(page)}
                           title={`Halaman ${page} dari ${totalPages} (${recordings.length} total rekaman)`}
                          style={{
                            background: page === currentPage ? COLORS.primary : COLORS.white,
                            color: page === currentPage ? COLORS.white : COLORS.gray,
                            border: `1px solid ${page === currentPage ? COLORS.primary : COLORS.gray}`,
                            borderRadius: 8,
                            padding: '8px 12px',
                            cursor: 'pointer',
                            fontSize: 14,
                            fontWeight: 600,
                            transition: 'all 0.2s ease',
                          }}
                          onMouseOver={e => {
                            if (page !== currentPage) {
                              e.currentTarget.style.background = COLORS.white;
                              e.currentTarget.style.color = COLORS.gray;
                            }
                          }}
                          onMouseOut={e => {
                            if (page !== currentPage) {
                              e.currentTarget.style.background = COLORS.white;
                              e.currentTarget.style.color = COLORS.gray;
                            }
                          }}
                        >
                          {page}
                        </button>
                      ))}
                    </div>
                    
                                         <button
                       onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                       disabled={currentPage === totalPages}
                       title={`Halaman ${currentPage + 1} dari ${totalPages} (${recordings.length} total rekaman)`}
                      style={{
                        background: currentPage === totalPages ? '#f3f4f6' : COLORS.white,
                        color: currentPage === totalPages ? '#cbd5e1' : COLORS.gray,
                        border: `1px solid ${COLORS.gray}`,
                        borderRadius: 8,
                        padding: '10px 16px',
                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                        fontSize: 14,
                        fontWeight: 600,
                        transition: 'all 0.2s ease',
                      }}
                      onMouseOver={e => {
                        if (currentPage !== totalPages) {
                          e.currentTarget.style.background = COLORS.white;
                          e.currentTarget.style.color = COLORS.gray;
                        }
                      }}
                      onMouseOut={e => {
                        if (currentPage !== totalPages) {
                          e.currentTarget.style.background = COLORS.white;
                          e.currentTarget.style.color = COLORS.gray;
                        }
                      }}
                    >
                      Next
                    </button>
                  </div>
                )}
                
                                 <div style={{ 
                   textAlign: 'center', 
                   color: COLORS.gray, 
                   fontSize: 14, 
                   marginTop: 16,
                   display: 'flex',
                   flexDirection: 'column',
                   gap: 8
                 }}>
                   <div>
                     Menampilkan {((currentPage - 1) * videosPerPage) + 1} - {Math.min(currentPage * videosPerPage, recordings.length)} dari {recordings.length} rekaman
                   </div>
                   <div style={{ 
                     fontSize: 12, 
                     color: COLORS.gray, 
                     opacity: 0.8,
                     display: 'flex',
                     justifyContent: 'center',
                     gap: 16
                   }}>
                     <span>📹 Total: {recordings.length} rekaman</span>
                     <span>📄 Halaman: {currentPage} dari {totalPages}</span>
                     {kelas === 'all' && <span>🏫 Semua Kelas</span>}
                   </div>
                 </div>
                
                {/* Debug Button */}
                <div style={{ 
                  textAlign: 'center', 
                  marginTop: 24,
                  padding: '16px',
                  background: '#f8f9fa',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0'
                }}>
                  <button
                    onClick={testAllRecordings}
                    style={{
                      background: '#f1f5f9',
                      color: COLORS.gray,
                      border: '1px solid #cbd5e1',
                      borderRadius: 6,
                      padding: '8px 16px',
                      fontSize: 12,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      marginRight: '8px'
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.background = '#e2e8f0';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.background = '#f1f5f9';
                    }}
                  >
                    🔍 Debug: Test All Recordings
                  </button>
                  <button
                       onClick={() => {
                         console.log('Current params:', { kelas, mapel });
                         console.log('Current recordings:', recordings);
                         const statsMessage =
                           `📊 Recording Statistics:\n\n` +
                           `🔍 Pencarian: ${kelas === 'all' ? 'Semua Kelas' : `Kelas ${kelas}`} - ${mapel}\n` +
                           `📹 Total Rekaman: ${recordings.length}\n` +
                           `📄 Halaman Saat Ini: ${currentPage} dari ${totalPages}\n` +
                           `🎬 Rekaman Ditampilkan: ${currentRecordings.length} dari ${recordings.length}\n\n` +
                           `Check console for detailed data.`;
                         showModal({
                           title: 'Informasi',
                           message: statsMessage,
                           type: 'info',
                         });
                       }}
                     style={{
                       background: '#fef3c7',
                       color: '#d97706',
                       border: '1px solid #fde68a',
                       borderRadius: 6,
                       padding: '8px 16px',
                       fontSize: 12,
                       cursor: 'pointer',
                       transition: 'all 0.2s ease'
                     }}
                     onMouseOver={e => {
                       e.currentTarget.style.background = '#fde68a';
                     }}
                     onMouseOut={e => {
                       e.currentTarget.style.background = '#fef3c7';
                     }}
                   >
                     🔍 Debug: Current State
                   </button>
                   
                </div>
              </>
            )}
          </div>
        </div>
          {/* Video Modal */}
          {showVideoModal && selectedRecording && (
            <>
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
              <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              background: COLORS.white,
              borderRadius: 16,
              padding: '24px',
              maxWidth: '90vw',
              maxHeight: '90vh',
              width: '800px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Modal Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                paddingBottom: '16px',
                borderBottom: `1px solid ${COLORS.gray}`
              }}>
                <div>
                  <h3 style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: COLORS.gray,
                    margin: 0
                  }}>
                    {selectedRecording.judul}
                  </h3>
                                     <p style={{
                     fontSize: 14,
                     color: COLORS.gray,
                     margin: '4px 0 0 0',
                     opacity: 0.8
                   }}>
                     {selectedRecording.mapel} - Kelas {selectedRecording.kelas}
                     <span style={{ 
                       marginLeft: 8, 
                       background: COLORS.primary, 
                       color: COLORS.white, 
                       padding: '2px 6px', 
                       borderRadius: 4, 
                       fontSize: 10 
                     }}>
                       #{selectedRecording.id} dari {recordings.length}
                     </span>
                   </p>
                </div>
                <button
                  onClick={closeVideoModal}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: 24,
                    color: COLORS.gray,
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.background = '#f1f5f9';
                    e.currentTarget.style.color = '#dc2626';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = 'none';
                    e.currentTarget.style.color = COLORS.gray;
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Video Player */}
              <div style={{
                width: '100%',
                borderRadius: 12,
                overflow: 'hidden',
                background: '#000',
                marginBottom: '20px',
                position: 'relative'
              }}>
                                 <video
                   controls
                   style={{
                     width: '100%',
                     height: 'auto',
                     maxHeight: '60vh',
                     display: 'block'
                   }}
                   onLoadStart={() => {
                     console.log('Video started loading');
                     setVideoLoading(true);
                   }}
                   onError={handleVideoError}
                   onLoadedData={() => {
                     console.log('Video loaded successfully');
                     setVideoLoading(false);
                   }}
                   onProgress={() => {
                     console.log('Video loading progress');
                     // Keep loading true while progress is happening
                   }}
                   onSuspend={() => {
                     console.log('Video loading suspended');
                     setVideoLoading(false);
                   }}
                   onStalled={() => {
                     console.log('Video loading stalled');
                     setVideoLoading(true);
                   }}
                   onWaiting={() => {
                     console.log('Video is buffering...');
                     setVideoLoading(true);
                   }}
                   onCanPlay={() => {
                     console.log('Video can start playing');
                     setVideoLoading(false);
                   }}
                   onCanPlayThrough={() => {
                     console.log('Video can play through without buffering');
                     setVideoLoading(false);
                   }}
                   onPlay={() => {
                     console.log('Video started playing');
                     setVideoLoading(false);
                   }}
                   onLoadedMetadata={() => {
                     console.log('Video metadata loaded');
                     setVideoLoading(false);
                   }}
                 >
                   <source src={selectedRecording.url} type="video/mp4" />
                   <source src={selectedRecording.url} type="video/webm" />
                   Browser Anda tidak mendukung pemutaran video.
                 </video>
                 
                 {/* Loading overlay */}
                 {videoLoading && (
                   <div 
                     className="video-loading-overlay"
                     style={{
                       position: 'absolute',
                       top: 0,
                       left: 0,
                       right: 0,
                       bottom: 0,
                       background: 'rgba(0,0,0,0.7)',
                       display: 'flex',
                       alignItems: 'center',
                       justifyContent: 'center',
                       color: 'white',
                       fontSize: '16px',
                       fontWeight: 600,
                       zIndex: 10
                     }}
                   >
                     <div style={{
                       display: 'flex',
                       flexDirection: 'column',
                       alignItems: 'center',
                       gap: '12px'
                     }}>
                       <div style={{
                         width: '40px',
                         height: '40px',
                         border: '3px solid rgba(255,255,255,0.3)',
                         borderTop: '3px solid white',
                         borderRadius: '50%',
                         animation: 'spin 1s linear infinite'
                       }}></div>
                       <div>Memuat video...</div>
                     </div>
                   </div>
                 )}
              </div>

              {/* Video Info */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                fontSize: 14,
                color: COLORS.gray
              }}>
                <div>
                  <strong>Guru:</strong> {selectedRecording.guru}
                </div>
                <div>
                  <strong>Mata Pelajaran:</strong> {selectedRecording.mapel}
                </div>
                <div>
                  <strong>Kelas:</strong> {selectedRecording.kelas}
                </div>
                <div>
                  <strong>Tanggal:</strong> {selectedRecording.tanggal}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{
                display: 'flex',
                gap: '12px',
                marginTop: '20px',
                paddingTop: '16px',
                borderTop: `1px solid ${COLORS.gray}`
              }}>
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = selectedRecording.url;
                    link.download = selectedRecording.filename;
                    link.click();
                  }}
                  style={{
                    background: COLORS.primary,
                    color: COLORS.white,
                    border: 'none',
                    borderRadius: 8,
                    padding: '12px 20px',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.background = '#1D4ED8';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = COLORS.primary;
                  }}
                >
                  📥 Download Video
                </button>
                <button
                  onClick={closeVideoModal}
                  style={{
                    background: 'transparent',
                    color: COLORS.gray,
                    border: `1px solid ${COLORS.gray}`,
                    borderRadius: 8,
                    padding: '12px 20px',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.background = '#f8f9fa';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
            </>
          )}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export default SiswaRecordingPage; 