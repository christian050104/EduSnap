import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COLORS = {
  sidebarBg: '#2563EB',
  sidebarText: '#FFFFFF',
  sidebarActiveBg: '#1E40AF',
  sidebarActiveText: '#FFFFFF',
  sidebarHoverBg: '#1E40AF',
  divider: '#FFFFFF',
  logout: '#1E40AF',
  icon: '#FFFFFF',
  iconActive: '#2563EB',
  logoText: '#FFFFFF',
  white: '#FFFFFF',
  gray: '#4B5563',
};

const menu = [
  { label: 'Dashboard', path: '/siswa/dashboard', icon: (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 13h4v-2a5 5 0 0110 0v2h4"/><rect x="5" y="13" width="14" height="7" rx="2"/></svg>
  ) },
  { label: 'Mata Pelajaran', path: '/siswa/mapel', icon: (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M8 7V5a4 4 0 018 0v2"/></svg>
  ) },
  { label: 'Jadwal', path: '/siswa/jadwal', icon: (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 2v4M16 2v4"/></svg>
  ) },
  {
    label: 'Course',
    path: '/siswa/assignments',
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="3" width="16" height="18" rx="2" ry="2" />
        <line x1="8" y1="7" x2="16" y2="7" />
        <line x1="8" y1="11" x2="16" y2="11" />
        <line x1="8" y1="15" x2="13" y2="15" />
      </svg>
    ),
  },
];

const fontFamily = 'Inter, Segoe UI, Poppins, Arial, sans-serif';

const Tooltip: React.FC<{ text: string; show: boolean }> = ({ text, show }) => (
  <span style={{
    visibility: show ? 'visible' : 'hidden',
    opacity: show ? 1 : 0,
    position: 'absolute',
    left: 60,
    top: '50%',
    transform: 'translateY(-50%)',
    background: '#1f2937',
    color: '#ffffff',
    fontSize: 13,
    borderRadius: 8,
    padding: '6px 12px',
    whiteSpace: 'nowrap',
    zIndex: 100,
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    transition: 'opacity 0.18s',
    pointerEvents: 'none',
  }}>{text}</span>
);

const SiswaSidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.setProperty('--siswa-sidebar-width', collapsed ? '70px' : '280px');
    return () => {
      document.documentElement.style.removeProperty('--siswa-sidebar-width');
    };
  }, [collapsed]);

  return (
    <aside style={{
      width: collapsed ? 70 : 280,
      background: COLORS.sidebarBg,
      color: COLORS.sidebarText,
      display: 'flex',
      flexDirection: 'column',
      padding: 0,
      height: '100vh',
      fontFamily,
      transition: 'width 0.3s ease',
      alignItems: collapsed ? 'center' : 'stretch',
      justifyContent: 'flex-start',
      boxShadow: 'none',
      position: 'fixed',
      left: 0,
      top: 0,
      overflowY: 'auto',
      overflowX: 'hidden',
      zIndex: 100,
    }}>
      {/* Header with logo */}
      <div style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        padding: collapsed ? '22px 0 12px 0' : '24px 24px 16px 24px',
        borderBottom: `1px solid ${COLORS.divider}`,
        background: COLORS.sidebarBg,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          width: '100%',
          marginBottom: collapsed ? 0 : 8,
          gap: collapsed ? 0 : 14,
        }}>
          {collapsed ? (
            <button
              aria-label="Expand sidebar"
              onClick={() => setCollapsed(false)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 10,
                outline: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: COLORS.icon,
                borderRadius: '50%',
                transition: 'background 0.2s, color 0.2s',
                boxShadow: 'none',
              }}
              onMouseOver={e => {
                e.currentTarget.style.background = COLORS.sidebarActiveBg;
                e.currentTarget.style.color = COLORS.iconActive;
              }}
              onMouseOut={e => {
                e.currentTarget.style.background = 'none';
                e.currentTarget.style.color = COLORS.icon;
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="7" x2="19" y2="7" />
                <line x1="5" y1="12" x2="19" y2="12" />
                <line x1="5" y1="17" x2="19" y2="17" />
              </svg>
            </button>
          ) : (
            <>
              <button
                aria-label="Collapse sidebar"
                onClick={() => setCollapsed(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 8,
                  outline: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: COLORS.icon,
                  borderRadius: '50%',
                  transition: 'background 0.2s, color 0.2s',
                  marginRight: 8,
                }}
                onMouseOver={e => {
                  e.currentTarget.style.background = COLORS.sidebarActiveBg;
                  e.currentTarget.style.color = COLORS.iconActive;
                }}
                onMouseOut={e => {
                  e.currentTarget.style.background = 'none';
                  e.currentTarget.style.color = COLORS.icon;
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="7" x2="19" y2="7" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <line x1="5" y1="17" x2="19" y2="17" />
                </svg>
              </button>
              <div>
                <div style={{ 
                  fontSize: 20, 
                  fontWeight: 800, 
                  color: COLORS.logoText, 
                  margin: 0, 
                  letterSpacing: '1px',
                  lineHeight: '1.2'
                }}>
                  SISWAPANEL
                </div>
                <div style={{ 
                  fontSize: 12, 
                  color: COLORS.icon, 
                  margin: 0,
                  fontWeight: 500,
                  opacity: 0.8
                }}>
                  Student Portal
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Menu utama */}
      <nav style={{ flex: 1, width: '100%', padding: '16px 0' }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {menu.map((item, idx) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.label} style={{ 
                marginBottom: 4, 
                display: 'flex', 
                justifyContent: collapsed ? 'center' : 'flex-start', 
                position: 'relative',
                padding: collapsed ? '0 8px' : '0 16px'
              }}>
                <button
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    gap: 0,
                    padding: collapsed ? '14px 0' : '14px 16px',
                    borderRadius: 12,
                    background: isActive ? COLORS.sidebarActiveBg : 'transparent',
                    color: isActive ? COLORS.sidebarActiveText : COLORS.sidebarText,
                    fontWeight: isActive ? 600 : 500,
                    fontSize: 15,
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                    outline: 'none',
                    fontFamily,
                    position: 'relative',
                    boxShadow: 'none',
                  }}
                  aria-label={item.label}
                  onClick={() => navigate(item.path)}
                  onMouseOver={e => {
                    setHoveredIdx(idx);
                    if (!isActive) {
                      e.currentTarget.style.background = COLORS.sidebarHoverBg;
                      e.currentTarget.style.color = COLORS.sidebarActiveText;
                    }
                  }}
                  onMouseOut={e => {
                    setHoveredIdx(null);
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = COLORS.sidebarText;
                    }
                  }}
                >
                  {isActive && (
                    <div style={{
                      position: 'absolute',
                      left: 0,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 4,
                      height: 24,
                      background: COLORS.iconActive,
                      borderRadius: '0 2px 2px 0',
                    }} />
                  )}
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    marginRight: collapsed ? 0 : 12,
                    width: 24,
                    height: 24,
                  }}>
                    {React.cloneElement(item.icon, { 
                      stroke: isActive ? COLORS.iconActive : COLORS.icon, 
                      style: { transition: 'stroke 0.2s' } 
                    })}
                  </span>
                  {!collapsed && item.label}
                </button>
                {collapsed && hoveredIdx === idx && (
                  <Tooltip text={item.label} show={true} />
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default SiswaSidebar;