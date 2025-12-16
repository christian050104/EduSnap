import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COLORS = {
  sidebarBg: '#2563EB', // Vibrant Blue
  sidebarText: '#FFFFFF', // White
  sidebarActiveBg: '#1E40AF', // Dark Blue
  sidebarActiveText: '#FFFFFF', // White
  sidebarHoverBg: '#1E40AF', // Dark Blue
  divider: '#1E40AF', // Dark Blue
  logout: '#2563EB', // Vibrant Blue
  logoutText: '#FFFFFF', // White
  icon: '#FFFFFF', // White
  iconActive: '#2563EB', // Vibrant Blue
  logoText: '#FFFFFF', // White
};

const menu = [
  { label: 'Dashboard', path: '/guru/dashboard', icon: (
    // Analytics/Home icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12l9-9 9 9"/><path d="M9 21V9h6v12"/></svg>
  ) },
  { label: 'Siswa', path: '/guru/siswa', icon: (
    // User group icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2 19v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/><path d="M14 19v-1a5 5 0 0 1 5-5h0"/></svg>
  ) },
 
  { label: 'Recording', path: '/guru/recording', icon: (
    // Record circle icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><circle cx="11" cy="11" r="4" fill="currentColor" opacity=".2"/></svg>
  ) },
  { label: 'Live Stream', path: '/guru/live-stream', icon: (
    // Broadcast/wifi icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="17" r="1"/><path d="M12 15v-1"/><path d="M8.5 13.5a5 5 0 0 1 7 0"/><path d="M6 11a9 9 0 0 1 12 0"/></svg>
  ) },
  { label: 'Riwayat Live', path: '/guru/live-history', icon: (
  <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 20v-6M6 20v-4M18 20v-2M3 10h18M3 6h18M3 2h18"/>
  </svg>
)},
  { label: 'Jadwal', path: '/guru/jadwal', icon: (
    // Calendar icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="16" height="14" rx="2"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M3 10h16"/></svg>
  ) },
  {
  label: 'Course',
  path: '/guru/assignments',
  icon: (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="3" width="16" height="18" rx="2" ry="2" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="16" y2="11" />
      <line x1="8" y1="15" x2="13" y2="15" />
    </svg>
  )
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
    background: COLORS.sidebarBg,
    color: COLORS.sidebarText,
    fontSize: 13,
    borderRadius: 8,
    padding: '6px 12px',
    whiteSpace: 'nowrap',
    zIndex: 100,
    boxShadow: '0 4px 12px rgba(34,57,86,0.3)',
    transition: 'opacity 0.18s',
    pointerEvents: 'none',
  }}>{text}</span>
);

const GuruSidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 900) setCollapsed(true);
      else setCollapsed(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--guru-sidebar-width', collapsed ? '70px' : '280px');
      return () => {
        document.documentElement.style.removeProperty('--guru-sidebar-width');
      };
    }
    return;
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
      boxShadow: '2px 0 20px rgba(34,57,86,0.15)',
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
          {/* Header content */}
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
                boxShadow: '0 2px 8px rgba(34,57,86,0.10)',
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
              {/* Hamburger icon */}
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="7" x2="19" y2="7" />
                <line x1="5" y1="12" x2="19" y2="12" />
                <line x1="5" y1="17" x2="19" y2="17" />
              </svg>
            </button>
          ) : (
            <>
              {/* Hamburger di kiri */}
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
                {/* Hamburger icon */}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="7" x2="19" y2="7" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <line x1="5" y1="17" x2="19" y2="17" />
                </svg>
              </button>
              {/* Judul dan subtitle */}
              <div>
                <div style={{ 
                  fontSize: 20, 
                  fontWeight: 800, 
                  color: COLORS.logoText, 
                  margin: 0, 
                  letterSpacing: '1px',
                  lineHeight: '1.2'
                }}>
                  GURUPANEL
                </div>
                <div style={{ 
                  fontSize: 12, 
                  color: COLORS.icon, 
                  margin: 0,
                  fontWeight: 500,
                  opacity: 0.8
                }}>
                  Education Platform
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
  const isHovered = hoveredIdx === idx;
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
          background: isActive ? COLORS.sidebarActiveBg : (isHovered ? COLORS.sidebarActiveBg : 'transparent'),
          color: COLORS.sidebarText,
          fontWeight: isActive ? 700 : (isHovered ? 600 : 500),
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
        onMouseOver={() => setHoveredIdx(idx)}
        onMouseOut={() => setHoveredIdx(null)}
      >
        <span style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          marginRight: collapsed ? 0 : 12,
          width: 24,
          height: 24,
        }}>
          {React.cloneElement(item.icon, { 
            stroke: COLORS.sidebarText, 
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

export default GuruSidebar;