import React, { useEffect, useState } from 'react';
import GuruSidebar from './GuruSidebar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileTopBar from '../components/ProfileTopBar';

const VIBRANT_BLUE = '#2563EB';
const VIBRANT_PURPLE = VIBRANT_BLUE; // Alias for compatibility
const SOFT_GRAY = '#F3F4F6';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
const FONT_FAMILY = 'Poppins, Inter, Segoe UI, Arial, sans-serif';

const EditProfilePage: React.FC = () => {
  const [profile, setProfile] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { token } = useAuth();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    fetch('http://localhost:4000/api/users/profile', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
      .then(res => {
        if (res.ok) {
          return res.json();
        } else {
          throw new Error('Failed to fetch profile');
        }
      })
      .then(data => {
        setProfile({ name: data.name || '', email: data.email || '', password: '' });
        setLoading(false);
      })
      .catch((error) => {
        console.error('Profile fetch error:', error);
        setLoading(false);
      });
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
    // Clear status when user starts typing
    if (status) setStatus('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('');
    setErrorMessage('');
    
    try {
      const res = await fetch('http://localhost:4000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profile),
      });
      
      if (res.ok) {
        setStatus('success');
        setProfile({ ...profile, password: '' });
        setTimeout(() => navigate('/guru/pengaturan'), 2000);
      } else {
        try {
          const errorData = await res.json();
          console.error('Profile update error:', errorData);
          setStatus('error');
          setErrorMessage(errorData.error || 'Gagal update profil.');
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
          setStatus('error');
          setErrorMessage('Gagal update profil.');
        }
      }
    } catch (error) {
      console.error('Profile update error:', error);
      setStatus('error');
      setErrorMessage('Terjadi kesalahan pada server.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: `linear-gradient(135deg, ${SOFT_GRAY} 0%, #f5f5f0 100%)` }}>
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
            padding: '40px 20px 40px 20px', 
            fontFamily: FONT_FAMILY, 
            overflow: 'hidden',
            overflowY: 'auto'
          }}>
        {/* Top bar with enhanced design */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 32,
          background: WHITE,
          padding: '24px 24px',
          borderRadius: CARD_RADIUS,
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          border: `1px solid rgba(107,114,128,0.1)`,
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, minWidth: 0 }}>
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
              flexShrink: 0,
            }}>
              👨‍🏫
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: GRAY_TEXT, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
              <div style={{ fontSize: 14, color: GRAY_TEXT, opacity: 0.7 }}>{displayRole}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, minWidth: 0 }}>
            <div style={{ textAlign: 'right', minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: GRAY_TEXT, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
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
              flexShrink: 0,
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
          padding: '0 8px',
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 style={{ 
              fontSize: 'clamp(24px, 4vw, 36px)', 
              fontWeight: 800, 
              margin: '0 0 12px 0', 
              color: VIBRANT_BLUE,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              Edit Profil
            </h1>
            <p style={{ 
              color: GRAY_TEXT, 
              fontSize: 'clamp(14px, 2.5vw, 18px)', 
              margin: 0, 
              opacity: 0.8,
              fontWeight: 500,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              Perbarui informasi profil Anda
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
            border: `1px solid rgba(107,114,128,0.1)`,
            flexShrink: 0,
          }}>
            {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Main content */}
        <div style={{ 
          maxWidth: 600, 
          margin: '0 auto',
          background: WHITE,
          borderRadius: CARD_RADIUS,
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          border: `1px solid rgba(107,114,128,0.1)`,
          position: 'relative',
          overflow: 'hidden',
          width: '100%',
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

          <div style={{ position: 'relative', zIndex: 1, padding: 'clamp(20px, 4vw, 40px) clamp(16px, 3vw, 32px)' }}>
            {/* Form header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: `linear-gradient(135deg, ${VIBRANT_BLUE} 0%, #1E40AF 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                color: WHITE,
                fontWeight: 700,
                boxShadow: '0 8px 24px rgba(139,92,246,0.3)',
                flexShrink: 0,
              }}>
                ✏️
              </div>
              <h2 style={{ 
                fontSize: 'clamp(18px, 3vw, 24px)', 
                fontWeight: 700, 
                margin: 0, 
                color: GRAY_TEXT,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                Form Edit Profil
              </h2>
            </div>

            {loading ? (
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                padding: '60px 20px',
                color: GRAY_TEXT 
              }}>
                <div style={{
                  width: 60,
                  height: 60,
                  border: `4px solid ${SOFT_GRAY}`,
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
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {/* Nama field */}
                <div style={{
                  background: '#f8f9fa',
                  padding: 'clamp(16px, 3vw, 24px)',
                  borderRadius: 16,
                  border: `1px solid ${SOFT_GRAY}`,
                  transition: 'all 0.3s ease',
                  width: '100%',
                  boxSizing: 'border-box',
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
                    marginBottom: 12, 
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    👤 Nama Lengkap
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      border: `2px solid ${SOFT_GRAY}`,
                      borderRadius: 12,
                      fontSize: 16,
                      background: WHITE,
                      outline: 'none',
                      fontWeight: 500,
                      transition: 'all 0.3s ease',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      boxSizing: 'border-box',
                    }}
                    placeholder="Masukkan nama lengkap Anda"
                    onFocus={(e) => {
                      e.target.style.borderColor = VIBRANT_PURPLE;
                      e.target.style.boxShadow = '0 4px 16px rgba(139,92,246,0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = SOFT_GRAY;
                      e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                    }}
                    required
                  />
                </div>

                {/* Email field */}
                <div style={{
                  background: '#f8f9fa',
                  padding: 'clamp(16px, 3vw, 24px)',
                  borderRadius: 16,
                  border: `1px solid ${SOFT_GRAY}`,
                  transition: 'all 0.3s ease',
                  width: '100%',
                  boxSizing: 'border-box',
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
                    marginBottom: 12, 
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    📧 Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      border: `2px solid ${SOFT_GRAY}`,
                      borderRadius: 12,
                      fontSize: 16,
                      background: WHITE,
                      outline: 'none',
                      fontWeight: 500,
                      transition: 'all 0.3s ease',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      boxSizing: 'border-box',
                    }}
                    placeholder="Masukkan alamat email Anda"
                    onFocus={(e) => {
                      e.target.style.borderColor = VIBRANT_PURPLE;
                      e.target.style.boxShadow = '0 4px 16px rgba(139,92,246,0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = SOFT_GRAY;
                      e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                    }}
                    required
                  />
                </div>

                {/* Password field */}
                <div style={{
                  background: '#f8f9fa',
                  padding: 'clamp(16px, 3vw, 24px)',
                  borderRadius: 16,
                  border: `1px solid ${SOFT_GRAY}`,
                  transition: 'all 0.3s ease',
                  width: '100%',
                  boxSizing: 'border-box',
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
                    marginBottom: 12, 
                    display: 'block',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    🔒 Password Baru
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={profile.password}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      border: `2px solid ${SOFT_GRAY}`,
                      borderRadius: 12,
                      fontSize: 16,
                      background: WHITE,
                      outline: 'none',
                      fontWeight: 500,
                      transition: 'all 0.3s ease',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      boxSizing: 'border-box',
                    }}
                    placeholder="Kosongkan jika tidak ingin ganti password"
                    onFocus={(e) => {
                      e.target.style.borderColor = VIBRANT_PURPLE;
                      e.target.style.boxShadow = '0 4px 16px rgba(139,92,246,0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = SOFT_GRAY;
                      e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                    }}
                  />
                  <div style={{ 
                    fontSize: 12, 
                    color: GRAY_TEXT, 
                    marginTop: 8, 
                    opacity: 0.7,
                    fontStyle: 'italic'
                  }}>
                    💡 Password minimal 6 karakter untuk keamanan
                  </div>
                </div>

                {/* Status message */}
                {status && (
                  <div style={{
                    padding: '16px 20px',
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: status === 'success' ? '#dcfce7' : '#fef2f2',
                    color: status === 'success' ? '#16a34a' : '#dc2626',
                    border: `1px solid ${status === 'success' ? '#bbf7d0' : '#fecaca'}`,
                    animation: 'slideIn 0.3s ease',
                    width: '100%',
                    boxSizing: 'border-box',
                  }}>
                    <span>{status === 'success' ? '✅' : '❌'}</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {status === 'success' ? 'Profil berhasil diupdate! Mengalihkan ke halaman pengaturan...' : (errorMessage || 'Gagal update profil. Silakan coba lagi.')}
                    </span>
                    <style>{`
                      @keyframes slideIn {
                        from { opacity: 0; transform: translateY(-10px); }
                        to { opacity: 1; transform: translateY(0); }
                      }
                    `}</style>
                  </div>
                )}

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    style={{ 
                      flex: '1 1 200px',
                      background: VIBRANT_BLUE,
                      color: WHITE, 
                      border: 'none', 
                      borderRadius: 12, 
                      padding: '16px 24px', 
                      fontWeight: 700, 
                      fontSize: 16, 
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      opacity: isSubmitting ? 0.7 : 1,
                      minWidth: 0,
                    }}
                    onMouseOver={e => {
                      if (!isSubmitting) {
                        e.currentTarget.style.transform = 'scale(1.02)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.4)';
                      }
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.3)';
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <div style={{
                          width: 20,
                          height: 20,
                          border: `2px solid ${WHITE}`,
                          borderTop: '2px solid transparent',
                          borderRadius: '50%',
                          animation: 'spin 1s linear infinite',
                        }}></div>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>Menyimpan...</span>
                      </>
                    ) : (
                      <>
                        <span>💾</span>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>Simpan Perubahan</span>
                      </>
                    )}
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={() => navigate('/guru/pengaturan')}
                    style={{ 
                      flex: '1 1 150px',
                      background: WHITE,
                      color: GRAY_TEXT, 
                      border: `2px solid ${SOFT_GRAY}`, 
                      borderRadius: 12, 
                      padding: '16px 24px', 
                      fontWeight: 700, 
                      fontSize: 16, 
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      minWidth: 0,
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.background = '#f8f9fa';
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.background = WHITE;
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <span>↩️</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>Batal</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default EditProfilePage; 