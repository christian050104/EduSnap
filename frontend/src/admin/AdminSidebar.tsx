import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COLORS = {
  sidebarBg: '#2563EB', // Vibrant Blue
  sidebarText: '#FFFFFF', // White
  sidebarActiveBg: '#1E40AF', // Darker Blue
  sidebarActiveText: '#FFFFFF', // White
  sidebarHoverBg: '#1E40AF', // Darker Blue
  divider: '#1E40AF', // Darker Blue
  logout: '#2563EB', // Vibrant Blue
  logoutText: '#FFFFFF', // White
  icon: '#FFFFFF', // White
  iconActive: '#2563EB', // Vibrant Blue
  logoText: '#FFFFFF', // White
};

const menu = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: (
    // Analytics/Home icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12l9-9 9 9"/><path d="M9 21V9h6v12"/></svg>
  ) },
  { label: 'Manajemen Guru', path: '/admin/dashboard/guru', icon: (
    // User group icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2 19v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/><path d="M14 19v-1a5 5 0 0 1 5-5h0"/></svg>
  ) },
  { label: 'Manajemen Siswa', path: '/admin/dashboard/siswa', icon: (
    // Students icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  ) },
  { label: 'Mata Pelajaran', path: '/admin/dashboard/mapel', icon: (
    // Book/subject icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
  ) },
  { label: 'Master Data', path: '/admin/dashboard/master-data', icon: (
    // Database/list icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
  ) },
  { label: 'Manajemen Jadwal', path: '/admin/dashboard/jadwal', icon: (
    // Calendar icon
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="16" height="14" rx="2"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M3 10h16"/></svg>
  ) },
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

const AdminSidebar: React.FC<{ mobileOpen?: boolean; onMobileToggle?: (open?: boolean) => void }> = ({ 
  mobileOpen = false, 
  onMobileToggle 
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    // Set initial state based on screen size
    if (typeof window !== 'undefined') {
      const width = window.innerWidth;
      return width <= 1024; // Collapsed on mobile and tablet by default, expanded on desktop
    }
    return false; // Default to expanded on server-side
  });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);

  // Use external mobileOpen if provided, otherwise use internal state
  const currentMobileOpen = onMobileToggle ? mobileOpen : internalMobileOpen;
  const setCurrentMobileOpen = onMobileToggle ? 
    (open: boolean) => {
      onMobileToggle(open);
    } : 
    setInternalMobileOpen;

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const newIsMobile = width <= 768;
      setIsMobile(newIsMobile);
      
      if (newIsMobile) {
        // Mobile: always collapsed, but don't change mobileOpen
        setCollapsed(true);
        // Don't change mobileOpen on resize
      } else if (width <= 1024) {
        // Tablet: collapsed by default, but can be expanded
        // Don't change mobileOpen on resize
      }
      // Desktop: no automatic changes, user controls everything
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentMobileOpen]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const widthValue = collapsed ? '70px' : '280px';
    document.documentElement.style.setProperty('--admin-sidebar-width', widthValue);

    return () => {
      document.documentElement.style.removeProperty('--admin-sidebar-width');
    };
  }, [collapsed, isMobile]);


  const handleMobileToggle = () => {
    setCurrentMobileOpen(!currentMobileOpen);
  };

  const handleMenuClick = (path: string) => {
    navigate(path);
    if (isMobile) {
      setCurrentMobileOpen(false);
    }
  };

  // Mobile overlay - show when mobileOpen is true
  const mobileOverlay = currentMobileOpen ? (
    <>
      {/* Backdrop */}
      <div 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
        }}
        onClick={() => {
          setCurrentMobileOpen(false);
        }}
      />
      
      {/* Mobile Sidebar */}
      <aside style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 'auto',
        minWidth: 280,
        maxWidth: '85vw',
        height: '100vh',
        background: COLORS.sidebarBg,
        color: COLORS.sidebarText,
        display: 'flex',
        flexDirection: 'column',
        padding: 0,
        fontFamily,
        zIndex: 10000,
        boxShadow: '2px 0 20px rgba(34,57,86,0.3)',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}>
        {/* Mobile Header */}
        <div style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          padding: '24px 24px 16px 24px',
          borderBottom: `1px solid ${COLORS.divider}`,
          background: COLORS.sidebarBg,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            marginBottom: 8,
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}>
              <button
                aria-label="Close sidebar"
                onClick={() => {
                  setCurrentMobileOpen(false);
                }}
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
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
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
                  ADMINPANEL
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
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <nav style={{ flex: 1, width: '100%', padding: '16px 0' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {menu.map((item, idx) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.label} style={{ 
                  marginBottom: 4, 
                  display: 'flex', 
                  justifyContent: 'flex-start', 
                  position: 'relative',
                  padding: '0 16px'
                }}>
                  <button
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      gap: 0,
                      padding: '14px 16px',
                      borderRadius: 12,
                      background: isActive ? COLORS.sidebarActiveBg : 'transparent',
                      color: COLORS.sidebarText,
                      fontWeight: isActive ? 700 : 500,
                      fontSize: 15,
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s ease',
                      outline: 'none',
                      fontFamily,
                      position: 'relative',
                      boxShadow: 'none',
                      whiteSpace: 'nowrap',
                    }}
                    aria-label={item.label}
                    onClick={() => handleMenuClick(item.path)}
                  >
                    <span style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      marginRight: 12,
                      width: 24,
                      height: 24,
                      flexShrink: 0,
                    }}>
                      {React.cloneElement(item.icon, { 
                        stroke: COLORS.sidebarText, 
                        style: { transition: 'stroke 0.2s' } 
                      })}
                    </span>
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

      </aside>
    </>
  ) : null;

  return (
    <>
      {mobileOverlay}
      <aside style={{
      width: collapsed ? 70 : 'auto',
      minWidth: collapsed ? 70 : 280,
      maxWidth: collapsed ? 70 : 320,
      background: COLORS.sidebarBg,
      color: COLORS.sidebarText,
      display: 'flex',
      flexDirection: 'column',
      padding: 0,
      height: '100vh',
      fontFamily,
      transition: 'width 0.3s ease, min-width 0.3s ease, max-width 0.3s ease',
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
                  ADMINPANEL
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
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
        aria-label={item.label}
        onClick={() => handleMenuClick(item.path)}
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
          flexShrink: 0,
        }}>
          {React.cloneElement(item.icon, { 
            stroke: COLORS.sidebarText, 
            style: { transition: 'stroke 0.2s' } 
          })}
        </span>
        {!collapsed && (
          <span style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}>
            {item.label}
          </span>
        )}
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
    </>
  );
};

export default AdminSidebar; 