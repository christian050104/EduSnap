import React, { useState, useEffect } from 'react';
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

interface SiswaData {
  id: number;
  nisn: string;
  kelasId: number;
  kelas?: {
    id: number;
    nama: string;
    tahun_ajaran: string;
    wali_kelas?: string;
  };
  user: {
    id: number;
    name: string;
    email: string;
  };
}

const SiswaProfilePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'edit'>('profile');
  const [siswaData, setSiswaData] = useState<SiswaData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchSiswaData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:4000/api/siswa/data/${user.id}`);
        if (res.ok) {
          const siswa = await res.json();
          setSiswaData(siswa);
        }
      } catch (err) {
        console.error('Error fetching siswa data:', err);
      }
      setLoading(false);
    };

    fetchSiswaData();
  }, [user]);

  // Fungsi inisial nama
  const getInitials = (name: string) => {
    if (!name) return 'S';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || 'S';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(user?.name || 'Siswa');
  const displayName: string = user?.name || 'Siswa';
  const displayRole: string = user?.role || '';

  if (!user) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: `linear-gradient(135deg, ${SOFT_BLUE} 0%, #f5f5f0 100%)` }}>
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
              padding: '40px 40px 40px 40px', 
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

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: `linear-gradient(135deg, ${SOFT_BLUE} 0%, #f5f5f0 100%)` }}>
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
              padding: '40px 40px 40px 40px', 
              fontFamily: FONT_FAMILY,
              overflowY: 'auto'
            }}>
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
                <div style={{ fontSize: 18, fontWeight: 600 }}>Memuat data profil...</div>
                <style>{`
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                `}</style>
              </div>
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
          background: '#fff',
          padding: '24px 32px',
          borderRadius: CARD_RADIUS,
                      boxShadow: '0 4px 24px #2563EB11',
          border: '1.5px solid #FDEDE7'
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
              👨‍🎓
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
              Profil Siswa
            </h1>
            <p style={{ 
              color: GRAY_TEXT, 
              fontSize: 18, 
              margin: 0, 
              opacity: 0.8,
              fontWeight: 500
            }}>
              Kelola informasi profil dan pengaturan akun Anda
            </p>
          </div>
        </div>

        {activeTab === 'profile' ? (
          <div style={{
            background: WHITE,
            border: '1.5px solid #FDEDE7',
            borderRadius: CARD_RADIUS,
            boxShadow: '0 4px 24px #2563EB11',
            padding: '40px 32px',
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
              background: `linear-gradient(135deg, ${VIBRANT_BLUE}10 0%, ${VIBRANT_BLUE}05 100%)`,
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
                  📋
                </div>
                <h3 style={{ 
                  fontSize: 24, 
                  fontWeight: 700, 
                  margin: 0, 
                  color: VIBRANT_BLUE
                }}>
                  Informasi Siswa
                </h3>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
                <div style={{
                  background: '#f8f9fa',
                  padding: '20px',
                  borderRadius: 12,
                  border: '1.5px solid #e2e8f0',
                }}>
                  <label style={{ 
                    fontSize: 12, 
                    fontWeight: 700, 
                    color: VIBRANT_BLUE, 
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
                    {siswaData?.user.name || '-'}
                  </div>
                </div>
                
                <div style={{
                  background: '#f8f9fa',
                  padding: '20px',
                  borderRadius: 12,
                  border: '1.5px solid #e2e8f0',
                }}>
                  <label style={{ 
                    fontSize: 12, 
                    fontWeight: 700, 
                    color: VIBRANT_BLUE, 
                    marginBottom: 8, 
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    🆔 NISN
                  </label>
                  <div style={{
                    fontSize: 16,
                    color: GRAY_TEXT,
                    fontWeight: 600,
                  }}>
                    {siswaData?.nisn || '-'}
                  </div>
                </div>
                
                <div style={{
                  background: '#f8f9fa',
                  padding: '20px',
                  borderRadius: 12,
                  border: '1.5px solid #e2e8f0',
                }}>
                  <label style={{ 
                    fontSize: 12, 
                    fontWeight: 700, 
                    color: VIBRANT_BLUE, 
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
                    {siswaData?.user.email || '-'}
                  </div>
                </div>
                
                <div style={{
                  background: '#f8f9fa',
                  padding: '20px',
                  borderRadius: 12,
                  border: '1.5px solid #e2e8f0',
                }}>
                  <label style={{ 
                    fontSize: 12, 
                    fontWeight: 700, 
                    color: VIBRANT_BLUE, 
                    marginBottom: 8, 
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    🏫 Kelas
                  </label>
                  <div style={{
                    fontSize: 16,
                    color: GRAY_TEXT,
                    fontWeight: 600,
                  }}>
                    {siswaData?.kelas?.nama || '-'}
                  </div>
                </div>
                
                <div style={{
                  background: '#f8f9fa',
                  padding: '20px',
                  borderRadius: 12,
                  border: '1.5px solid #e2e8f0',
                }}>
                  <label style={{ 
                    fontSize: 12, 
                    fontWeight: 700, 
                    color: VIBRANT_BLUE, 
                    marginBottom: 8, 
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    🔢 ID Siswa
                  </label>
                  <div style={{
                    fontSize: 16,
                    color: GRAY_TEXT,
                    fontWeight: 600,
                  }}>
                    {siswaData?.id || '-'}
                  </div>
                </div>
                
               
              </div>
              {/* Edit Profile Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 32 }}>
                <button
                  onClick={() => navigate('/siswa/edit-profile')}
                  style={{
                    background: VIBRANT_BLUE,
                    color: WHITE,
                    border: 'none',
                    borderRadius: 12,
                    padding: '12px 24px',
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: 'pointer',
                    boxShadow: '0 4px 16px rgba(37,99,235,0.2)',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.transform = 'scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.3)';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.2)';
                  }}
                >
                  <span>✏️</span>
                  Edit Profil
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div style={{
            background: '#FFF6F3',
            border: '1.5px solid #FDEDE7',
            borderRadius: CARD_RADIUS,
                          boxShadow: '0 4px 16px #2563EB11',
            padding: '40px 32px',
            maxWidth: 700,
            margin: '0 auto',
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
              background: `linear-gradient(135deg, ${VIBRANT_BLUE}10 0%, ${VIBRANT_BLUE}05 100%)`,
              borderRadius: '50%',
              zIndex: 0
            }}></div>

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ 
                fontWeight: 700, 
                fontSize: 24, 
                color: GRAY_TEXT, 
                marginBottom: 32, 
                display: 'flex', 
                alignItems: 'center', 
                gap: 12 
              }}>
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
                  ✏️
                </div>
                Edit Profil
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
                {/* Edit Profile Button */}
                <div style={{
                  background: '#FDEDE7',
                  padding: '24px',
                  borderRadius: 16,
                  border: '1.5px solid #FDEDE7',
                }}>
                  <div style={{ 
                    fontSize: 18, 
                    fontWeight: 700, 
                    color: GRAY_TEXT, 
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    ✏️ Edit Profil
                  </div>
                  <p style={{ 
                    color: GRAY_TEXT, 
                    fontSize: 14, 
                    marginBottom: 20,
                    lineHeight: 1.6
                  }}>
                    Perbarui informasi profil Anda seperti nama dan email.
                  </p>
                  <button
                    onClick={() => navigate('/siswa/edit-profile')}
                    style={{
                      background: VIBRANT_BLUE,
                      color: WHITE,
                      border: 'none',
                      borderRadius: 12,
                      padding: '16px 32px',
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: 'pointer',
                      alignSelf: 'flex-start',
                      boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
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

                {/* Ubah Password */}
                <div style={{
                  background: '#FDEDE7',
                  padding: '24px',
                  borderRadius: 16,
                  border: '1.5px solid #FDEDE7',
                }}>
                  <div style={{ 
                    fontSize: 18, 
                    fontWeight: 700, 
                    color: GRAY_TEXT, 
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    🔐 Ubah Password
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 400 }}>
                    <div>
                      <div style={{ 
                        fontSize: 12, 
                        color: GRAY_TEXT, 
                        marginBottom: 8, 
                        textTransform: 'uppercase', 
                        fontWeight: 600,
                        letterSpacing: '0.5px'
                      }}>
                        Password Lama
                      </div>
                      <input
                        type="password"
                        style={{
                          width: '100%',
                          padding: '16px 20px',
                          border: `2px solid ${SOFT_BLUE}`,
                          borderRadius: 12,
                          fontSize: 15,
                          background: WHITE,
                          outline: 'none',
                          fontWeight: 500,
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        }}
                        placeholder="Masukkan password lama"
                        onFocus={(e) => {
                          e.target.style.borderColor = VIBRANT_BLUE;
                          e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = SOFT_BLUE;
                          e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                        }}
                      />
                    </div>
                    <div>
                      <div style={{ 
                        fontSize: 12, 
                        color: GRAY_TEXT, 
                        marginBottom: 8, 
                        textTransform: 'uppercase', 
                        fontWeight: 600,
                        letterSpacing: '0.5px'
                      }}>
                        Password Baru
                      </div>
                      <input
                        type="password"
                        style={{
                          width: '100%',
                          padding: '16px 20px',
                          border: `2px solid ${SOFT_BLUE}`,
                          borderRadius: 12,
                          fontSize: 15,
                          background: WHITE,
                          outline: 'none',
                          fontWeight: 500,
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        }}
                        placeholder="Masukkan password baru"
                        onFocus={(e) => {
                          e.target.style.borderColor = VIBRANT_BLUE;
                          e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = SOFT_BLUE;
                          e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                        }}
                      />
                    </div>
                    <div>
                      <div style={{ 
                        fontSize: 12, 
                        color: GRAY_TEXT, 
                        marginBottom: 8, 
                        textTransform: 'uppercase', 
                        fontWeight: 600,
                        letterSpacing: '0.5px'
                      }}>
                        Konfirmasi Password Baru
                      </div>
                      <input
                        type="password"
                        style={{
                          width: '100%',
                          padding: '16px 20px',
                          border: `2px solid ${SOFT_BLUE}`,
                          borderRadius: 12,
                          fontSize: 15,
                          background: WHITE,
                          outline: 'none',
                          fontWeight: 500,
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        }}
                        placeholder="Konfirmasi password baru"
                        onFocus={(e) => {
                          e.target.style.borderColor = VIBRANT_BLUE;
                          e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = SOFT_BLUE;
                          e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                        }}
                      />
                    </div>
                    <button
                      style={{
                                            background: VIBRANT_BLUE,
                    color: WHITE,
                    border: 'none',
                    borderRadius: 12,
                    padding: '16px 32px',
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: 'pointer',
                    alignSelf: 'flex-start',
                    boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
                    marginTop: 8,
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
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
                      <span>💾</span>
                      Update Password
                    </button>
                  </div>
                </div>

                {/* Notifikasi */}
                <div style={{ 
                  borderTop: `2px solid ${SOFT_BLUE}`, 
                  paddingTop: 32,
                  background: '#f8f9fa',
                  padding: '24px',
                  borderRadius: 16,
                  border: `1px solid ${SOFT_BLUE}`,
                }}>
                  <div style={{ 
                    fontSize: 18, 
                    fontWeight: 700, 
                    color: GRAY_TEXT, 
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    🔔 Notifikasi
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 12, 
                      cursor: 'pointer', 
                      fontSize: 15, 
                      color: GRAY_TEXT,
                      padding: '12px 16px',
                      background: WHITE,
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
                      <input 
                        type="checkbox" 
                        defaultChecked 
                        style={{ 
                          width: 20, 
                          height: 20, 
                          accentColor: VIBRANT_BLUE, 
                          borderRadius: 6, 
                          marginRight: 6 
                        }} 
                      />
                      📅 Notifikasi jadwal kelas
                    </label>
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 12, 
                      cursor: 'pointer', 
                      fontSize: 15, 
                      color: GRAY_TEXT,
                      padding: '12px 16px',
                      background: WHITE,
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
                      <input 
                        type="checkbox" 
                        defaultChecked 
                        style={{ 
                          width: 20, 
                          height: 20, 
                          accentColor: VIBRANT_BLUE, 
                          borderRadius: 6, 
                          marginRight: 6 
                        }} 
                      />
                      📝 Notifikasi course baru
                    </label>
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 12, 
                      cursor: 'pointer', 
                      fontSize: 15, 
                      color: GRAY_TEXT,
                      padding: '12px 16px',
                      background: WHITE,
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
                      <input 
                        type="checkbox" 
                        style={{ 
                          width: 20, 
                          height: 20, 
                          accentColor: VIBRANT_BLUE, 
                          borderRadius: 6, 
                          marginRight: 6 
                        }} 
                      />
                      📺 Notifikasi live stream
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SiswaProfilePage; 