import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import umaloLogo from '../assets/umalo.png';
import edusnapLogo from '../assets/edusnap.png';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  Shield,
  Zap,
  Users,
  GraduationCap,
  BookOpen,
  Video,
  Award,
  CheckCircle,
} from 'lucide-react';

const VIBRANT_BLUE = '#2563EB';
const SOFT_BLUE = '#DBEAFE';
const LIGHT_BG = '#E0F2FE';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'guru') {
        navigate('/guru/dashboard');
      } else if (user.role === 'siswa') {
        navigate('/siswa/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let response = await fetch('http://localhost:4000/api/guru/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        const user = data.user;
        
        if (user.role === 'admin') {
          localStorage.setItem('adminToken', data.token || 'admin-token');
          localStorage.setItem('adminData', JSON.stringify(user));
          login(user, data.token || 'admin-token');
          navigate('/admin/dashboard');
          return;
        } else if (user.role === 'guru') {
          localStorage.setItem('guruToken', data.token || 'guru-token');
          localStorage.setItem('guruData', JSON.stringify(user));
          login(user, data.token || 'guru-token');
          navigate('/guru/dashboard');
          return;
        }
      }

      response = await fetch('http://localhost:4000/api/siswa/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        const user = data.user;
        
        if (user.role === 'siswa') {
          localStorage.setItem('siswaToken', data.token || 'siswa-token');
          localStorage.setItem('siswaData', JSON.stringify(user));
          login(user, data.token || 'siswa-token');
          navigate('/siswa/dashboard');
          return;
        }
      }

      const errorData = await response.json().catch(() => ({ error: 'Login gagal' }));
      let errorMessage = errorData.error || 'Email atau password salah';
      
      if (errorMessage.toLowerCase().includes('tidak ditemukan')) {
        errorMessage = 'Akun tidak ditemukan';
      }
      
      setError(errorMessage);
    } catch (error) {
      console.error('Login error:', error);
      setError('Terjadi kesalahan pada server');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: <Video size={24} />,
      title: 'Live Streaming',
      description: 'Pembelajaran real-time dengan kualitas HD',
      color: '#ef4444'
    },
    {
      icon: <BookOpen size={24} />,
      title: 'E-Learning',
      description: 'Akses materi pembelajaran kapan saja',
      color: '#8b5cf6'
    },
    {
      icon: <Award size={24} />,
      title: 'Smart Assessment',
      description: 'Sistem penilaian otomatis dan akurat',
      color: '#f59e0b'
    },
    {
      icon: <Users size={24} />,
      title: 'Kolaborasi',
      description: 'Interaksi guru, siswa, dan orang tua',
      color: '#10b981'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: LIGHT_BG,
      fontFamily: 'Poppins, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      {/* Animated Background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0
      }}>
        {/* Floating Circles */}
        {[
          { top: '10%', left: '5%', size: 120, animation: 'float1 20s ease-in-out infinite' },
          { top: '20%', right: '8%', size: 80, animation: 'float2 18s ease-in-out infinite' },
          { bottom: '15%', left: '10%', size: 100, animation: 'float3 22s ease-in-out infinite' },
          { bottom: '25%', right: '12%', size: 140, animation: 'float4 25s ease-in-out infinite' },
        ].map((circle, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: circle.top,
              left: circle.left,
              right: circle.right,
              bottom: circle.bottom,
              width: `${circle.size}px`,
              height: `${circle.size}px`,
              background: `radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, transparent 70%)`,
              borderRadius: '50%',
              animation: circle.animation,
            }}
          />
        ))}
        
        {/* Decorative Dots */}
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: `${15 + (i * 5)}%`,
              left: i % 2 === 0 ? `${8 + (i * 2)}%` : undefined,
              right: i % 2 !== 0 ? `${10 + (i * 1.5)}%` : undefined,
              width: '3px',
              height: '3px',
              background: VIBRANT_BLUE,
              borderRadius: '50%',
              opacity: 0.12,
              animation: `pulse${(i % 3) + 1} ${3 + (i % 2)}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
        
        <style>{`
          @keyframes float1 {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.8; }
            33% { transform: translate(30px, -30px) scale(1.1); opacity: 0.6; }
            66% { transform: translate(-20px, 20px) scale(0.9); opacity: 0.7; }
          }
          @keyframes float2 {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.7; }
            50% { transform: translate(-25px, 25px) scale(1.15); opacity: 0.5; }
          }
          @keyframes float3 {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.6; }
            33% { transform: translate(20px, -25px) scale(1.05); opacity: 0.8; }
            66% { transform: translate(-30px, 15px) scale(0.95); opacity: 0.5; }
          }
          @keyframes float4 {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.5; }
            50% { transform: translate(35px, -20px) scale(1.2); opacity: 0.7; }
          }
          @keyframes pulse1 {
            0%, 100% { opacity: 0.1; transform: scale(1); }
            50% { opacity: 0.25; transform: scale(1.3); }
          }
          @keyframes pulse2 {
            0%, 100% { opacity: 0.15; transform: scale(1); }
            50% { opacity: 0.3; transform: scale(1.2); }
          }
          @keyframes pulse3 {
            0%, 100% { opacity: 0.12; transform: scale(1); }
            50% { opacity: 0.28; transform: scale(1.4); }
          }
          @keyframes slideInLeft {
            from { opacity: 0; transform: translateX(-30px); }
            to { opacity: 1; transform: translateX(0); }
          }
          @keyframes slideInRight {
            from { opacity: 0; transform: translateX(30px); }
            to { opacity: 1; transform: translateX(0); }
          }
        `}</style>
      </div>

      {/* Main Content Container */}
      <div style={{
        width: '100%',
        maxWidth: '1200px',
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        gap: 40,
        alignItems: 'center'
      }}>
        {/* Left Section - Hero Content */}
        {!isMobile && (
          <div style={{
            flex: 1,
            animation: 'slideInLeft 0.8s ease-out',
          }}>
            {/* Logo Section */}
            <div style={{ marginBottom: 40 }}>
              <img
                src={edusnapLogo}
                alt="EduSnap Logo"
                style={{
                  width: '100%',
                  maxWidth: '320px',
                  height: 'auto',
                  marginBottom: 16,
                }}
              />
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                background: 'rgba(255,255,255,0.8)',
                borderRadius: 20,
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.4)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
              }}>
                <span style={{
                  fontSize: 14,
                  color: '#64748b',
                  fontWeight: 500
                }}>
                  Powered by
                </span>
                <img
                  src={umaloLogo}
                  alt="Umalo Logo"
                  style={{
                    height: 20,
                    width: 'auto',
                    filter: 'brightness(1.1)'
                  }}
                />
              </div>
            </div>

            {/* Hero Text */}
            <h1 style={{
              fontSize: 'clamp(28px, 5vw, 42px)',
              fontWeight: 800,
              color: '#1e293b',
              marginBottom: 16,
              lineHeight: 1.2
            }}>
              Platform Pembelajaran<br />
              <span style={{ color: VIBRANT_BLUE }}>Masa Depan</span>
            </h1>
            <p style={{
              fontSize: 18,
              color: '#64748b',
              lineHeight: 1.6,
              marginBottom: 32
            }}>
              Bergabunglah dengan ribuan siswa dan guru yang telah menggunakan EduSnap untuk pembelajaran yang lebih efektif dan menyenangkan.
            </p>

            {/* Features Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 16
            }}>
              {features.map((feature, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(255,255,255,0.6)',
                    borderRadius: 16,
                    padding: 20,
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.8)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: `${feature.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                    color: feature.color
                  }}>
                    {feature.icon}
                  </div>
                  <h3 style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#1e293b',
                    marginBottom: 6
                  }}>
                    {feature.title}
                  </h3>
                  <p style={{
                    fontSize: 13,
                    color: '#64748b',
                    lineHeight: 1.5,
                    margin: 0
                  }}>
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div style={{
              marginTop: 32,
              display: 'flex',
              gap: 32
            }}>
              {[
                { value: '1000+', label: 'Siswa Aktif' },
                { value: '50+', label: 'Guru Berpengalaman' },
                { value: '100+', label: 'Mata Pelajaran' }
              ].map((stat, idx) => (
                <div key={idx}>
                  <div style={{
                    fontSize: 28,
                    fontWeight: 800,
                    color: VIBRANT_BLUE,
                    marginBottom: 4
                  }}>
                    {stat.value}
                  </div>
                  <div style={{
                    fontSize: 14,
                    color: '#64748b'
                  }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Right Section - Login Form */}
        <div style={{
          flex: isMobile ? 1 : '0 0 450px',
          width: '100%',
          maxWidth: isMobile ? '450px' : undefined,
          animation: isMobile ? 'none' : 'slideInRight 0.8s ease-out',
        }}>
          {/* Mobile Logo */}
          {isMobile && (
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <img
                src={edusnapLogo}
                alt="EduSnap Logo"
                style={{
                  width: '60%',
                  maxWidth: '280px',
                  height: 'auto',
                  marginBottom: 12
                }}
              />
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                background: 'rgba(255,255,255,0.8)',
                borderRadius: 16,
              }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>Powered by</span>
                <img src={umaloLogo} alt="Umalo" style={{ height: 16 }} />
              </div>
            </div>
          )}

          <div style={{
            background: '#fff',
            borderRadius: 24,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.12)',
            padding: isMobile ? '2rem 1.5rem' : '3rem 2.5rem',
            position: 'relative',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
          }}>
            {/* Glow Effect */}
            <div style={{
              position: 'absolute',
              top: '-2px',
              left: '-2px',
              right: '-2px',
              bottom: '-2px',
              background: `linear-gradient(135deg, ${VIBRANT_BLUE}20, ${SOFT_BLUE}15)`,
              borderRadius: 26,
              zIndex: -1,
              opacity: 0.5,
              filter: 'blur(12px)',
            }} />

            {/* Header */}
            <div style={{ marginBottom: 32, textAlign: 'center' }}>
              <div style={{
                width: 64,
                height: 64,
                margin: '0 auto 16px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${VIBRANT_BLUE} 0%, #1e40af 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(37, 99, 235, 0.3)'
              }}>
                <Lock size={32} color="#fff" />
              </div>
              <h1 style={{
                fontSize: isMobile ? '1.8rem' : '2.2rem',
                fontWeight: 800,
                color: '#1e293b',
                marginBottom: 8,
              }}>
                Selamat Datang
              </h1>
              <p style={{
                fontSize: 15,
                color: '#64748b',
                margin: 0
              }}>
                Masuk untuk melanjutkan ke dashboard Anda
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Email Input */}
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#1e293b',
                  marginBottom: 8
                }}>
                  Email
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={20}
                    style={{
                      position: 'absolute',
                      left: 16,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#94a3b8',
                      zIndex: 1
                    }}
                  />
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                    style={{
                      width: '100%',
                      padding: '14px 16px 14px 48px',
                      border: `2px solid ${SOFT_BLUE}`,
                      borderRadius: 12,
                      outline: 'none',
                      fontSize: 15,
                      backgroundColor: '#fff',
                      color: '#1f2937',
                      transition: 'all 0.2s',
                      opacity: isLoading ? 0.6 : 1,
                      boxSizing: 'border-box',
                    }}
                    onFocus={e => {
                      e.currentTarget.style.borderColor = VIBRANT_BLUE;
                      e.currentTarget.style.boxShadow = `0 0 0 4px ${SOFT_BLUE}`;
                    }}
                    onBlur={e => {
                      e.currentTarget.style.borderColor = SOFT_BLUE;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              {/* Password Input */}
              <div style={{ marginBottom: 24 }}>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#1e293b',
                  marginBottom: 8
                }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={20}
                    style={{
                      position: 'absolute',
                      left: 16,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#94a3b8',
                      zIndex: 1
                    }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    style={{
                      width: '100%',
                      padding: '14px 48px',
                      border: `2px solid ${SOFT_BLUE}`,
                      borderRadius: 12,
                      outline: 'none',
                      fontSize: 15,
                      backgroundColor: '#fff',
                      color: '#1f2937',
                      transition: 'all 0.2s',
                      opacity: isLoading ? 0.6 : 1,
                      boxSizing: 'border-box',
                    }}
                    onFocus={e => {
                      e.currentTarget.style.borderColor = VIBRANT_BLUE;
                      e.currentTarget.style.boxShadow = `0 0 0 4px ${SOFT_BLUE}`;
                    }}
                    onBlur={e => {
                      e.currentTarget.style.borderColor = SOFT_BLUE;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    style={{
                      position: 'absolute',
                      right: 16,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: isLoading ? 'not-allowed' : 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div style={{
                  color: '#b91c1c',
                  background: '#fef2f2',
                  borderRadius: 12,
                  padding: '14px 16px',
                  marginBottom: 20,
                  fontWeight: 600,
                  fontSize: 14,
                  textAlign: 'center',
                  border: '2px solid #fecaca',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8
                }}>
                  <Shield size={18} />
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: isLoading
                    ? '#94a3b8'
                    : `linear-gradient(135deg, ${VIBRANT_BLUE} 0%, #1e40af 100%)`,
                  color: '#fff',
                  border: 'none',
                  borderRadius: 12,
                  fontWeight: 700,
                  fontSize: 16,
                  padding: '16px 0',
                  boxShadow: isLoading ? 'none' : `0 8px 24px ${VIBRANT_BLUE}40`,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  letterSpacing: '0.3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10
                }}
                onMouseOver={e => {
                  if (!isLoading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 12px 32px ${VIBRANT_BLUE}50`;
                  }
                }}
                onMouseOut={e => {
                  if (!isLoading) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = `0 8px 24px ${VIBRANT_BLUE}40`;
                  }
                }}
              >
                {isLoading ? (
                  <>
                    <div style={{
                      width: 20,
                      height: 20,
                      border: '3px solid rgba(255,255,255,0.3)',
                      borderTop: '3px solid white',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite'
                    }} />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Lock size={20} />
                    Masuk ke Dashboard
                  </>
                )}
              </button>

              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
            </form>

            {/* Back Button */}
            <div style={{
              textAlign: 'center',
              marginTop: 24,
              paddingTop: 24,
              borderTop: '1px solid #e5e7eb'
            }}>
              <button
                onClick={() => navigate('/')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: VIBRANT_BLUE,
                  fontSize: 15,
                  cursor: 'pointer',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 8,
                  transition: 'all 0.2s'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.background = SOFT_BLUE;
                }}
                onMouseOut={e => {
                  e.currentTarget.style.background = 'none';
                }}
              >
                <ArrowLeft size={18} />
                Kembali ke Beranda
              </button>
            </div>
          </div>

          {/* Security Badge */}
          <div style={{
            marginTop: 20,
            padding: '12px 20px',
            background: 'rgba(255,255,255,0.6)',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.8)'
          }}>
            <Shield size={18} color="#10b981" />
            <span style={{
              fontSize: 13,
              color: '#64748b',
              fontWeight: 500
            }}>
              Dilindungi dengan enkripsi end-to-end
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;