import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaLock, FaInfoCircle, FaSave, FaShieldAlt, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

// Color palette - Blue theme to match admin login
const VIBRANT_BLUE = '#2563EB';
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';

const COLORS = {
  primary: VIBRANT_BLUE,
  primaryDark: '#1E40AF',
  accent: '#ef4444',
  accentDark: '#dc2626',
  text: '#1e293b',
  subtext: GRAY_TEXT,
  border: '#e5e7eb',
  bg: SOFT_BLUE,
  white: WHITE,
  green: '#22c55e',
  greenDark: '#16a34a',
  red: '#ef4444',
  redDark: '#dc2626',
  yellow: '#facc15',
  yellowDark: '#eab308',
};

interface AdminProfile {
  id: number;
  name: string | undefined;
  email: string | undefined;
  role: string | undefined;
}

const AdminPengaturanPage: React.FC = () => {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Form states
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: ''
  });
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setProfile(user as AdminProfile);
      setProfileForm({
        name: user.name || '',
        email: user.email || ''
      });
      setLoading(false);
    }
  }, [user]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileForm({
      ...profileForm,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!profileForm.name || !profileForm.email) {
      setError('Nama dan email harus diisi');
      return;
    }

    try {
      const response = await fetch(`http://localhost:4000/api/users/${user?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: profileForm.name,
          email: profileForm.email
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setSuccess('Profil berhasil diperbarui!');
        
        // Update context dengan data baru
        if (login) {
          login(updatedUser, 'admin-token');
        }
        
        // Update local storage
        localStorage.setItem('adminData', JSON.stringify(updatedUser));
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Gagal memperbarui profil');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setError('Semua field password harus diisi');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setError('Password baru minimal 6 karakter');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('Password baru dan konfirmasi password tidak cocok');
      return;
    }

    try {
      const response = await fetch(`http://localhost:4000/api/users/${user?.id}/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        }),
      });

      if (response.ok) {
        setSuccess('Password berhasil diperbarui!');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Gagal memperbarui password');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '32px', 
        textAlign: 'center', 
        fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        background: '#f6f8fa'
      }}>
        <div style={{ fontSize: '18px', color: GRAY_TEXT }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '32px', 
      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflowX: 'hidden',
      background: '#f6f8fa'
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '32px' 
      }}>
        <div>
          <h1 style={{ 
            fontSize: '32px', 
            fontWeight: '800', 
            color: COLORS.text,
            margin: '0 0 8px 0'
          }}>
            Pengaturan Akun
          </h1>
          <p style={{ 
            fontSize: '16px', 
            color: GRAY_TEXT, 
            margin: '0' 
          }}>
            Kelola informasi profil dan keamanan akun Anda
          </p>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div style={{
          background: '#d1fae5',
          color: '#065f46',
          padding: '16px 20px',
          borderRadius: '12px',
          marginBottom: '24px',
          fontSize: '14px',
          border: '1px solid #a7f3d0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <FaCheckCircle size={16} />
          {success}
        </div>
      )}

      {error && (
        <div style={{
          background: '#fef2f2',
          color: '#dc2626',
          padding: '16px 20px',
          borderRadius: '12px',
          marginBottom: '24px',
          fontSize: '14px',
          border: '1px solid #fecaca',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <FaExclamationTriangle size={16} />
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
        {/* Informasi Profil */}
        <div style={{
          background: WHITE,
          borderRadius: CARD_RADIUS,
          padding: '32px',
          boxShadow: SHADOW,
          border: '1px solid #e2e8f0'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: '700',
            color: COLORS.text,
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <FaUser size={20} color={VIBRANT_BLUE} />
            Informasi Profil
          </h2>

          <form onSubmit={handleUpdateProfile}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  name="name"
                  value={profileForm.name}
                  onChange={handleProfileChange}
                  placeholder="Masukkan nama lengkap"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={profileForm.email}
                  onChange={handleProfileChange}
                  placeholder="Masukkan email"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Role
                </label>
                <input
                  type="text"
                  value={profile?.role || 'admin'}
                  disabled
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
                    background: '#f3f4f6',
                    color: '#6b7280'
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: VIBRANT_BLUE,
                  color: WHITE,
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px 24px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  marginTop: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
                onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
                onMouseOut={e => e.currentTarget.style.background = VIBRANT_BLUE}
              >
                <FaSave size={16} />
                Simpan Perubahan Profil
              </button>
            </div>
          </form>
        </div>

        {/* Ubah Password */}
        <div style={{
          background: WHITE,
          borderRadius: CARD_RADIUS,
          padding: '32px',
          boxShadow: SHADOW,
          border: '1px solid #e2e8f0'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: '700',
            color: COLORS.text,
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <FaLock size={20} color={VIBRANT_BLUE} />
            Ubah Password
          </h2>

          <form onSubmit={handleUpdatePassword}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Password Saat Ini
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Masukkan password saat ini"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Password Baru
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Masukkan password baru (min 6 karakter)"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Konfirmasi password baru"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: COLORS.green,
                  color: WHITE,
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px 24px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  marginTop: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
                onMouseOver={e => e.currentTarget.style.background = COLORS.greenDark}
                onMouseOut={e => e.currentTarget.style.background = COLORS.green}
              >
                <FaShieldAlt size={16} />
                Ubah Password
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Informasi Akun */}
      <div style={{
        background: WHITE,
        borderRadius: CARD_RADIUS,
        padding: '32px',
        marginTop: '32px',
        boxShadow: SHADOW,
        border: '1px solid #e2e8f0'
      }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: COLORS.text,
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <FaInfoCircle size={20} color={VIBRANT_BLUE} />
          Informasi Akun
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
          <div style={{
            background: '#f8fafc',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <label style={{
              fontSize: '14px',
              fontWeight: '600',
              color: GRAY_TEXT,
              display: 'block',
              marginBottom: '8px'
            }}>
              ID Admin
            </label>
            <p style={{
              fontSize: '18px',
              fontWeight: '700',
              color: COLORS.text,
              margin: '0'
            }}>
              {profile?.id || '-'}
            </p>
          </div>

          <div style={{
            background: '#f8fafc',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <label style={{
              fontSize: '14px',
              fontWeight: '600',
              color: GRAY_TEXT,
              display: 'block',
              marginBottom: '8px'
            }}>
              Status Akun
            </label>
            <p style={{
              fontSize: '18px',
              fontWeight: '700',
              color: COLORS.green,
              margin: '0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <FaCheckCircle size={16} />
              Aktif
            </p>
          </div>

          <div style={{
            background: '#f8fafc',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <label style={{
              fontSize: '14px',
              fontWeight: '600',
              color: GRAY_TEXT,
              display: 'block',
              marginBottom: '8px'
            }}>
              Terakhir Login
            </label>
            <p style={{
              fontSize: '18px',
              fontWeight: '700',
              color: COLORS.text,
              margin: '0'
            }}>
              {new Date().toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPengaturanPage; 