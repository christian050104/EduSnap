import React, { useEffect, useState } from 'react';
import SiswaSidebar from './SiswaSidebar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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

const EditProfilePage: React.FC = () => {
  const [siswaData, setSiswaData] = useState<SiswaData | null>(null);
  const [profile, setProfile] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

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
          setProfile({ 
            name: siswa.user.name || '', 
            email: siswa.user.email || '', 
            password: '' 
          });
        }
      } catch (err) {
        console.error('Error fetching siswa data:', err);
      }
      setLoading(false);
    };

    fetchSiswaData();
  }, [user]);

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
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(profile),
      });
      
      if (res.ok) {
        setStatus('success');
        setProfile({ ...profile, password: '' });
        setTimeout(() => navigate('/siswa/profile'), 2000);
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
    if (!name) return 'S';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || 'S';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(profile.name || 'Siswa');
  const displayName: string = profile.name || 'Siswa';
  const displayRole: string = 'Siswa';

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
              padding: '40px 20px 40px 20px', 
              fontFamily: FONT_FAMILY, 
              overflow: 'hidden',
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
            padding: '40px 20px 40px 20px', 
            fontFamily: FONT_FAMILY, 
            overflow: 'hidden',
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
              Edit Profil
            </h1>
            <p style={{ 
              color: GRAY_TEXT, 
              fontSize: 18, 
              margin: 0, 
              opacity: 0.8,
              fontWeight: 500
            }}>
              Perbarui informasi profil Anda
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          {/* Profile Info Card */}
          <div style={{
            background: WHITE,
            borderRadius: CARD_RADIUS,
            padding: '24px 24px',
            boxShadow: '0 4px 24px #2563EB11',
            border: '1.5px solid #FDEDE7',
            flexWrap: 'wrap',
            flex: '1 1 400px',
            minWidth: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
              <div style={{
                width: 56,
                height: 56,
                background: `linear-gradient(135deg, ${VIBRANT_BLUE} 0%, #2563EB 100%)`,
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
                {initials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ 
                  fontSize: 18, 
                  fontWeight: 700, 
                  margin: 0, 
                  color: VIBRANT_BLUE,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {displayName}
                </div>
                <div style={{ 
                  fontSize: 14, 
                  color: GRAY_TEXT, 
                  opacity: 0.8,
                  marginTop: 4
                }}>
                  {displayRole}
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                padding: '40px',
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
            )}

            {/* Form */}
            {!loading && (
              <>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div>
                  <label style={{ 
                    fontSize: 14, 
                    fontWeight: 600, 
                    color: GRAY_TEXT, 
                    marginBottom: 8, 
                    display: 'block' 
                  }}>
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 16,
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      background: WHITE,
                      color: GRAY_TEXT,
                    }}
                    placeholder="Masukkan nama lengkap Anda"
                    onFocus={(e) => {
                      e.target.style.borderColor = VIBRANT_BLUE;
                      e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ 
                    fontSize: 14, 
                    fontWeight: 600, 
                    color: GRAY_TEXT, 
                    marginBottom: 8, 
                    display: 'block' 
                  }}>
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 16,
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      background: WHITE,
                      color: GRAY_TEXT,
                    }}
                    placeholder="Masukkan alamat email Anda"
                    onFocus={(e) => {
                      e.target.style.borderColor = VIBRANT_BLUE;
                      e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ 
                    fontSize: 14, 
                    fontWeight: 600, 
                    color: GRAY_TEXT, 
                    marginBottom: 8, 
                    display: 'block' 
                  }}>
                    Password Baru (opsional)
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={profile.password}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 16,
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      background: WHITE,
                      color: GRAY_TEXT,
                    }}
                    placeholder="Kosongkan jika tidak ingin ganti password"
                    onFocus={(e) => {
                      e.target.style.borderColor = VIBRANT_BLUE;
                      e.target.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ 
                    background: VIBRANT_BLUE,
                    color: WHITE, 
                    border: 'none', 
                    borderRadius: 12,
                    padding: '12px 24px',
                    fontSize: 14, 
                    fontWeight: 700,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 16px rgba(37,99,235,0.2)',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    marginTop: 8,
                  }}
                  onMouseOver={e => {
                    if (!isSubmitting) {
                      e.currentTarget.style.background = '#1D4ED8';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,99,235,0.3)';
                    }
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = VIBRANT_BLUE;
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.2)';
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <div style={{
                        width: 20,
                        height: 20,
                        border: '2px solid transparent',
                        borderTop: '2px solid white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <span>💾</span>
                      Simpan Perubahan
                    </>
                  )}
                </button>
              </form>

              {status && (
                <div style={{
                  padding: '16px 20px',
                  borderRadius: 12,
                  marginTop: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: status === 'success' ? '#dcfce7' : '#fef2f2',
                  color: status === 'success' ? '#16a34a' : '#dc2626',
                  border: `1px solid ${status === 'success' ? '#bbf7d0' : '#fecaca'}`,
                  animation: 'slideIn 0.3s ease',
                  width: '100%',
                  boxSizing: 'border-box'
                }}>
                  <span>{status === 'success' ? '✅' : '❌'}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {status === 'success' ? 'Profil berhasil diupdate! Mengalihkan ke halaman profil...' : (errorMessage || 'Gagal update profil. Silakan coba lagi.')}
                  </span>
                  <style>{`
                    @keyframes slideIn {
                      from { opacity: 0; transform: translateY(-10px); }
                      to { opacity: 1; transform: translateY(0); }
                    }
                  `}</style>
                </div>
              )}
              </>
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