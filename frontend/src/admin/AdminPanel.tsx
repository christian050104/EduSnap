import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminDashboard from './AdminDashboard';
import AdminGuruPage from './AdminGuruPage';
import AdminSiswaPage from './AdminSiswaPage';
import AdminJadwalPage from './AdminJadwalPage';
import AdminPengaturanPage from './AdminPengaturanPage';
import AdminKelasJadwalPage from './AdminKelasJadwalPage';
import AdminKelasPage from './AdminKelasPage';
import AdminSiswaKelasPage from './AdminSiswaKelasPage';
import AdminKelasDetailPage from './AdminKelasDetailPage';
import AdminMapelPage from './AdminMapelPage';
import AdminMasterDataPage from './AdminMasterDataPage';
import { useAuth } from '../context/AuthContext';

// Color palette - Blue theme to match admin login
const VIBRANT_BLUE = '#2563EB';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';

const AdminPanel: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleResize = () => {
      const newIsMobile = window.innerWidth <= 768;
      setIsMobile(newIsMobile);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileOpen]);

  // Fungsi inisial nama
  const getInitials = (name: string) => {
    if (!name) return 'A';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || 'A';
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };
  const initials = getInitials(user?.name || 'Admin');
  const displayName = user?.name || 'Administrator';
  const displayRole = user?.role || 'admin';

  const handleMobileToggle = (open?: boolean) => {
    if (typeof open === 'boolean') {
      setMobileOpen(open);
    } else {
      setMobileOpen((prev) => !prev);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Close dropdown when clicking outside
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        // Clear any pending timeout
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        // Close immediately on click outside
        setShowProfileDropdown(false);
      }
    };

    if (showProfileDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [showProfileDropdown]);

  // Handle mouse leave with delay
  const handleMouseLeave = () => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    // Set delay before closing (300ms)
    timeoutRef.current = setTimeout(() => {
      setShowProfileDropdown(false);
    }, 300);
  };

  // Handle mouse enter - cancel any pending close
  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f6f8fa', fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif', overflowX: 'hidden' }}>
      <div style={{ display: 'flex', flex: 1, overflowX: 'hidden' }}>
        <AdminSidebar mobileOpen={mobileOpen} onMobileToggle={handleMobileToggle} />
        <div style={{ 
          flex: 1, 
          display: 'flex',
          flexDirection: 'column',
          background: '#f6f8fa',
          marginLeft: 'var(--admin-sidebar-width, 280px)',
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh',
          maxWidth: 'calc(100vw - var(--admin-sidebar-width, 280px))',
          overflowX: 'hidden',
          boxSizing: 'border-box',
          position: 'relative'
        }}>
          {/* Top Bar */}
          <div style={{
            background: 'white',
            padding: '16px 24px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            position: 'fixed',
            top: 0,
            left: isMobile ? 0 : 'var(--admin-sidebar-width, 280px)',
            right: 0,
            width: isMobile ? '100vw' : 'calc(100vw - var(--admin-sidebar-width, 280px))',
            zIndex: 999,
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
            boxSizing: 'border-box',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            transition: 'left 0.3s ease, width 0.3s ease',
            marginBottom: '16px'
          }}>
          {/* Mobile Hamburger Button - Always show on mobile for testing */}
          <button
            onClick={() => handleMobileToggle()}
            style={{
              background: isMobile ? '#f1f5f9' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 8,
              outline: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: GRAY_TEXT,
              borderRadius: '50%',
              transition: 'background 0.2s, color 0.2s',
              visibility: isMobile ? 'visible' : 'hidden',
              minWidth: '40px',
              minHeight: '40px',
            }}
            onMouseOver={e => {
              e.currentTarget.style.background = '#f1f5f9';
            }}
            onMouseOut={e => {
              e.currentTarget.style.background = isMobile ? '#f1f5f9' : 'transparent';
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="7" x2="19" y2="7" />
              <line x1="5" y1="12" x2="19" y2="12" />
              <line x1="5" y1="17" x2="19" y2="17" />
            </svg>
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: isMobile ? 0 : 'auto', position: 'relative' }} ref={dropdownRef}>
            <div 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 12, 
                cursor: 'pointer',
                padding: '8px 12px',
                borderRadius: '12px',
                transition: 'background 0.2s'
              }}
              onMouseEnter={() => {
                handleMouseEnter();
                setShowProfileDropdown(true);
              }}
              onMouseLeave={handleMouseLeave}
            >
              <div style={{ textAlign: 'right', marginRight: 8 }}>
                <div style={{ fontWeight: 700, color: GRAY_TEXT }}>{displayName}</div>
                <div style={{ fontSize: 14, color: GRAY_TEXT, opacity: 0.7 }}>{displayRole}</div>
              </div>
              <span style={{
                width: 48,
                height: 48,
                background: VIBRANT_BLUE,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 700,
                fontSize: 20,
                border: `3px solid ${WHITE}`,
                userSelect: 'none',
                boxShadow: SHADOW,
                transition: 'transform 0.2s',
              }}>
                {initials}
              </span>
            </div>

            {/* Profile Dropdown */}
            {showProfileDropdown && (
              <div 
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 12px)',
                  right: 0,
                  background: WHITE,
                  borderRadius: '16px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                  border: '1px solid #e2e8f0',
                  minWidth: '280px',
                  zIndex: 1000,
                  animation: 'dropdownSlideIn 0.2s ease-out',
                  overflow: 'hidden'
                }}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                {/* Profile Info */}
                <div style={{
                  padding: '20px',
                  borderBottom: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <span style={{
                    width: 56,
                    height: 56,
                    background: VIBRANT_BLUE,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: 24,
                    flexShrink: 0,
                  }}>
                    {initials}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontWeight: 700,
                      color: '#1e293b',
                      fontSize: '16px',
                      marginBottom: '4px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {displayName}
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '14px',
                      color: GRAY_TEXT
                    }}>
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                      </svg>
                      <span style={{ textTransform: 'capitalize' }}>{displayRole}</span>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div style={{ padding: '8px' }}>
                  <button
                    onClick={() => {
                      navigate('/admin/dashboard/pengaturan');
                      setShowProfileDropdown(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '8px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#1e293b',
                      transition: 'background 0.2s'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = '#f1f5f9';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00-.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33h.09a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51h.09a1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v.09a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
                    </svg>
                    Pengaturan
                  </button>
                </div>

                {/* Logout Button */}
                <div style={{
                  padding: '8px',
                  borderTop: '1px solid #e2e8f0'
                }}>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background: 'transparent',
                      border: '2px solid #ef4444',
                      borderRadius: '8px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#ef4444',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = '#fee2e2';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M17 16l4-4m0 0l-4-4m4 4H7"/>
                      <rect x="3" y="5" width="8" height="14" rx="2"/>
                    </svg>
                    Log Out
                  </button>
                </div>
              </div>
            )}

            <style>{`
              @keyframes dropdownSlideIn {
                from {
                  opacity: 0;
                  transform: translateY(-8px);
                }
                to {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
            `}</style>
          </div>
          </div>
          
          {/* Main Content */}
          <div style={{ 
            flex: 1, 
            overflowY: 'auto', 
            overflowX: 'hidden', 
            width: '100%', 
            maxWidth: '100%', 
            boxSizing: 'border-box',
            marginTop: '80px',
            paddingTop: '24px'
          }}>
            <Routes>
              <Route index element={<AdminDashboard />} />
              <Route path="guru" element={<AdminGuruPage />} />
              <Route path="siswa" element={<AdminSiswaPage />} />
              <Route path="siswa/kelas/:id" element={<AdminKelasDetailPage />} />
              <Route path="siswa/kelas/:kelasId" element={<AdminSiswaKelasPage />} />
              <Route path="mapel" element={<AdminMapelPage />} />
              <Route path="master-data" element={<AdminMasterDataPage />} />
              <Route path="jadwal" element={<AdminJadwalPage />} />
              <Route path="jadwal/kelas/:kelas" element={<AdminKelasJadwalPage />} />
              <Route path="kelas" element={<AdminKelasPage />} />
              <Route path="pengaturan" element={<AdminPengaturanPage />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel; 