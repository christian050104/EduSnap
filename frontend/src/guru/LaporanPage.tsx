import React from 'react';
import GuruSidebar from './GuruSidebar';
import ProfileTopBar from '../components/ProfileTopBar';

const LaporanPage: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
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
          padding: '32px 24px',
          overflowY: 'auto'
        }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px 0' }}>Laporan</h1>
          <p style={{ color: '#64748b', fontSize: 16, margin: 0 }}>Lihat laporan aktivitas</p>
        </main>
      </div>
    </div>
  </div>
);

export default LaporanPage; 