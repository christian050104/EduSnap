import React, { useEffect, useState } from 'react';
import GuruSidebar from './GuruSidebar';
import { useNavigate } from 'react-router-dom';
import ProfileTopBar from '../components/ProfileTopBar';
import { useAuth } from '../context/AuthContext';


const VIBRANT_BLUE = '#2563EB';
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
const FONT_FAMILY = 'Poppins, Inter, Segoe UI, Arial, sans-serif';

// Define SOFT_PURPLE as SOFT_BLUE for compatibility
const SOFT_PURPLE = SOFT_BLUE;
const VIBRANT_PURPLE = VIBRANT_BLUE;

const PengaturanPage: React.FC = () => {
  const [profile, setProfile] = useState<{ name: string; email: string }>({ name: '', email: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  useEffect(() => { const handleResize = () => setWindowWidth(window.innerWidth); window.addEventListener('resize', handleResize); return () => window.removeEventListener('resize', handleResize); }, []);
  const isMobile = windowWidth < 900;
const { user } = useAuth();

  useEffect(() => {
  if (user) {
    setProfile({
      name: user.name || '',
      email: user.email || '',
    });
  }
  setLoading(false);
}, [user]);

  // Fungsi inisial nama
  const getInitials = (name: string) => {
    if (!name) return 'G';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || 'G';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(profile.name || 'Guru');
  const displayName: string = profile.name || 'Guru';
  const displayRole: string = 'Guru';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f5f5f5' }}>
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
          <main style={{ 
            flex: 1, 
            padding: '40px 40px 40px 40px', 
            fontFamily: FONT_FAMILY,
            overflowY: 'auto'
          }}>
        {/* Top bar with enhanced design */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 32,
          background: WHITE,
          padding: '24px 32px',
          borderRadius: CARD_RADIUS,
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          border: `1px solid rgba(143,92,255,0.1)`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{
              width: 56,
              height: 56,
              background: VIBRANT_BLUE,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: WHITE,
              fontWeight: 700,
              fontSize: 22,
              border: `4px solid ${WHITE}`,
              boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
            }}>
              👨‍🏫
            </div>
            <div>
              <div style={{ fontWeight: 700, color: GRAY_TEXT, fontSize: 16 }}>{displayName}</div>
              <div style={{ fontSize: 14, color: GRAY_TEXT, opacity: 0.7 }}>{displayRole}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, color: GRAY_TEXT, fontSize: 16 }}>{displayName}</div>
              <div style={{ fontSize: 14, color: GRAY_TEXT, opacity: 0.7 }}>{displayRole}</div>
            </div>
            <div style={{
              width: 56,
              height: 56,
              background: VIBRANT_BLUE,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: WHITE,
              fontWeight: 700,
              fontSize: 22,
              border: `4px solid ${WHITE}`,
              boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}>
              {initials}
            </div>
          </div>
        </div>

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
              color: VIBRANT_BLUE
            }}>
              Pengaturan Akun
            </h1>
            <p style={{ 
              color: GRAY_TEXT, 
              fontSize: 18, 
              margin: 0, 
              opacity: 0.8,
              fontWeight: 500
            }}>
              Kelola profil dan pengaturan akun Anda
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
            border: `1px solid rgba(143,92,255,0.1)`
          }}>
            {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Grid 2 kolom */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: 32 }}>
          {/* Kiri: Konten utama */}
          <div>
            <div style={{ 
              background: WHITE, 
              borderRadius: CARD_RADIUS, 
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)', 
              padding: '40px 32px',
              border: `1px solid rgba(143,92,255,0.1)`,
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Decorative background element */}
              <div style={{
                position: 'absolute',
                top: -40,
                right: -40,
                width: 120,
                height: 120,
                background: `linear-gradient(135deg, ${VIBRANT_PURPLE}10 0%, ${VIBRANT_PURPLE}05 100%)`,
                borderRadius: '50%',
                zIndex: 0
              }}></div>

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: VIBRANT_BLUE,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    color: WHITE,
                    fontWeight: 700,
                    boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
                  }}>
                    👤
                  </div>
                  <h2 style={{ 
                    fontSize: 24, 
                    fontWeight: 700, 
                    margin: 0, 
                    color: GRAY_TEXT 
                  }}>
                    Profil Guru
                  </h2>
                </div>

                {loading ? (
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    padding: '40px',
                    color: GRAY_TEXT 
                  }}>
                    <div style={{
                      width: 40,
                      height: 40,
                      border: `3px solid ${SOFT_BLUE}`,
                      borderTop: `3px solid ${VIBRANT_BLUE}`,
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      marginBottom: 16
                    }}></div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>Memuat data profil...</div>
                    <style>{`
                      @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                      }
                    `}</style>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div style={{
                      background: '#f8f9fa',
                      padding: '20px',
                      borderRadius: 12,
                      border: `1px solid ${SOFT_PURPLE}`,
                      transition: 'all 0.3s ease',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}>
                      <label style={{ 
                        fontSize: 12, 
                        fontWeight: 600, 
                        color: GRAY_TEXT, 
                        marginBottom: 8, 
                        display: 'block',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        👤 Nama Lengkap
                      </label>
                      <div style={{
                        fontSize: 16,
                        color: GRAY_TEXT,
                        fontWeight: 600,
                      }}>
                        {profile.name || '-'}
                      </div>
                    </div>

                    <div style={{
                      background: '#f8f9fa',
                      padding: '20px',
                      borderRadius: 12,
                      border: `1px solid ${SOFT_BLUE}`,
                      transition: 'all 0.3s ease',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}>
                      <label style={{ 
                        fontSize: 12, 
                        fontWeight: 600, 
                        color: GRAY_TEXT, 
                        marginBottom: 8, 
                        display: 'block',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        📧 Email
                      </label>
                      <div style={{
                        fontSize: 16,
                        color: GRAY_TEXT,
                        fontWeight: 600,
                      }}>
                        {profile.email || '-'}
                      </div>
                    </div>

                    <button 
                      onClick={() => navigate('/guru/edit-profile')} 
                      style={{ 
                        background: VIBRANT_BLUE,
                        color: WHITE, 
                        border: 'none', 
                        borderRadius: 12, 
                        padding: '16px 32px', 
                        fontWeight: 700, 
                        fontSize: 16, 
                        cursor: 'pointer', 
                        boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        alignSelf: 'flex-start',
                        marginTop: 8,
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
                      <span>✏️</span>
                      Edit Profil
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Kanan: Daily notice */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ 
              background: WHITE, 
              borderRadius: CARD_RADIUS, 
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)', 
              padding: '32px 24px',
              border: `1px solid rgba(143,92,255,0.1)`,
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Decorative background element */}
              <div style={{
                position: 'absolute',
                top: -30,
                right: -30,
                width: 80,
                height: 80,
                background: `${VIBRANT_BLUE}10`,
                borderRadius: '50%',
                zIndex: 0
              }}></div>

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: VIBRANT_BLUE,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    color: WHITE,
                    fontWeight: 700,
                    boxShadow: '0 6px 20px rgba(37,99,235,0.3)',
                  }}>
                    💡
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 18, color: GRAY_TEXT }}>Tips & Panduan</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{
                    background: '#f8f9fa',
                    padding: '16px',
                    borderRadius: 12,
                    border: `1px solid ${SOFT_BLUE}`,
                    transition: 'all 0.3s ease',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateX(4px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateX(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, color: GRAY_TEXT }}>📝 Tips Pengaturan</div>
                    <div style={{ color: GRAY_TEXT, fontSize: 13, lineHeight: 1.5 }}>Pastikan data profil Anda selalu up-to-date untuk memudahkan komunikasi dengan siswa.</div>
                  </div>

                  <div style={{
                    background: '#f8f9fa',
                    padding: '16px',
                    borderRadius: 12,
                    border: `1px solid ${SOFT_BLUE}`,
                    transition: 'all 0.3s ease',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateX(4px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateX(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, color: GRAY_TEXT }}>🔒 Keamanan</div>
                    <div style={{ color: GRAY_TEXT, fontSize: 13, lineHeight: 1.5 }}>Jangan bagikan password Anda ke siapapun dan selalu logout setelah selesai menggunakan sistem.</div>
                  </div>

                  <div style={{
                    background: '#f8f9fa',
                    padding: '16px',
                    borderRadius: 12,
                    border: `1px solid ${SOFT_BLUE}`,
                    transition: 'all 0.3s ease',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateX(4px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateX(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, color: GRAY_TEXT }}>📱 Dukungan</div>
                    <div style={{ color: GRAY_TEXT, fontSize: 13, lineHeight: 1.5 }}>Jika mengalami kendala, silakan hubungi tim IT support untuk bantuan lebih lanjut.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default PengaturanPage; 