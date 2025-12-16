import React from 'react';
import { FaDownload, FaFile, FaCalendar, FaUser } from 'react-icons/fa';

interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  file: string | null;
  targetRole: 'guru' | 'orangtua' | 'siswa' | 'semua';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PengumumanCardProps {
  pengumuman: Pengumuman;
}

const PengumumanCard: React.FC<PengumumanCardProps> = ({ pengumuman }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'guru': return 'Guru';
      case 'orangtua': return 'Orang Tua';
      case 'siswa': return 'Siswa';
      case 'semua': return 'Semua';
      default: return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'guru': return '#8F5CFF';
      case 'orangtua': return '#22c55e';
      case 'siswa': return '#3b82f6';
      case 'semua': return '#f59e0b';
      default: return '#64748b';
    }
  };

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      padding: '20px',
      border: '1px solid #e5e7eb',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      marginBottom: '16px'
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)';
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
    }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#1e293b',
          margin: '0',
          lineHeight: '1.4'
        }}>
          {pengumuman.judul}
        </h3>
        <span style={{
          padding: '4px 8px',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: '500',
          background: getRoleColor(pengumuman.targetRole),
          color: '#ffffff'
        }}>
          {getRoleLabel(pengumuman.targetRole)}
        </span>
      </div>

      <p style={{
        fontSize: '14px',
        color: '#64748b',
        lineHeight: '1.6',
        margin: '0 0 16px 0'
      }}>
        {pengumuman.isi}
      </p>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748b' }}>
          <FaCalendar size={12} />
          <span>{formatDate(pengumuman.createdAt)}</span>
        </div>

        {pengumuman.file && (
          <a
            href={`http://localhost:4000/${pengumuman.file}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: '#8F5CFF',
              textDecoration: 'none',
              fontSize: '12px',
              fontWeight: '500',
              padding: '4px 8px',
              borderRadius: '4px',
              background: '#f8f9ff',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#f0f2ff';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#f8f9ff';
            }}
          >
            <FaFile size={12} />
            Download File
          </a>
        )}
      </div>
    </div>  
  );
};

export default PengumumanCard; 