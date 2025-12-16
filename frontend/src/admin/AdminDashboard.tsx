import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaDownload, FaFile } from 'react-icons/fa';
import ModalNotifikasi from '../components/ModalNotifikasi';

interface Stats {
  totalGuru: number;
  totalSiswa: number;
  totalJadwal: number;
  totalMapel: number;
}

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

interface Activity {
  id: number;
  userId: number;
  userRole: 'guru' | 'siswa' | 'admin';
  userName: string;
  action: string;
  description: string;
  details: any;
  createdAt: string;
  expiresAt: string;
}

// Color palette - Blue theme to match admin login
const VIBRANT_BLUE = '#2563EB';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    totalGuru: 0,
    totalSiswa: 0,
    totalJadwal: 0,
    totalMapel: 0,
  });
  const [loading, setLoading] = useState(false);
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPengumuman, setEditingPengumuman] = useState<Pengumuman | null>(null);
  const [formData, setFormData] = useState({
    judul: '',
    isi: '',
    targetRole: 'semua' as 'guru' | 'orangtua' | 'siswa' | 'semua',
    file: null as File | null
  });
  const [message, setMessage] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;
  const [activities, setActivities] = useState<Activity[]>([]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      // Mengambil data dari database berdasarkan role
      const [usersRes, jadwalRes, mapelRes] = await Promise.all([
        fetch('http://localhost:4000/api/users'),
        fetch('http://localhost:4000/api/jadwal'),
        fetch('http://localhost:4000/api/mapel'),
      ]);

      // Cek status response
      if (!usersRes.ok) {
        throw new Error(`Users API error: ${usersRes.status}`);
      }
      if (!jadwalRes.ok) {
        throw new Error(`Jadwal API error: ${jadwalRes.status}`);
      }
      if (!mapelRes.ok) {
        throw new Error(`Mapel API error: ${mapelRes.status}`);
      }

      const usersData = await usersRes.json();
      const jadwalData = await jadwalRes.json();
      const mapelData = await mapelRes.json();

      // Filter berdasarkan role
      const guruData = usersData.filter((user: any) => user.role === 'guru');
      const siswaData = usersData.filter((user: any) => user.role === 'siswa');
      const adminData = usersData.filter((user: any) => user.role === 'admin');

      setStats({
        totalGuru: guruData.length,
        totalSiswa: siswaData.length,
        totalJadwal: jadwalData.length,
        totalMapel: mapelData.length,
      });

      console.log('Data dari database:', {
        totalUsers: usersData.length,
        guru: guruData.length,
        siswa: siswaData.length,
        admin: adminData.length,
        jadwal: jadwalData.length,
        mapel: mapelData.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Set default values jika ada error
      setStats({
        totalGuru: 0,
        totalSiswa: 0,
        totalJadwal: 0,
        totalMapel: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPengumuman = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/pengumuman/all');
      const data = await response.json();
      if (data.success) {
        setPengumumanList(data.data);
      }
    } catch (error) {
      console.error('Error fetching pengumuman:', error);
    }
  };

  const fetchActivities = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/activity/recent');
      const data = await response.json();
      setActivities(data);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('judul', formData.judul);
      formDataToSend.append('isi', formData.isi);
      formDataToSend.append('targetRole', formData.targetRole);
      if (formData.file) {
        formDataToSend.append('file', formData.file);
      }

      const url = editingPengumuman 
        ? `http://localhost:4000/api/pengumuman/update/${editingPengumuman.id}`
        : 'http://localhost:4000/api/pengumuman/create';
      
      const method = editingPengumuman ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        body: formDataToSend
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage(editingPengumuman ? 'Pengumuman berhasil diupdate!' : 'Pengumuman berhasil dibuat!');
        setShowModal(false);
        setFormData({ judul: '', isi: '', targetRole: 'semua', file: null });
        setEditingPengumuman(null);
        fetchPengumuman();
      } else {
        setMessage('Error: ' + data.error);
      }
    } catch (error) {
      setMessage('Error: ' + error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (pengumuman: Pengumuman) => {
    setEditingPengumuman(pengumuman);
    setFormData({
      judul: pengumuman.judul,
      isi: pengumuman.isi,
      targetRole: pengumuman.targetRole,
      file: null
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    setDeleteTarget(id);
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const response = await fetch(`http://localhost:4000/api/pengumuman/delete/${deleteTarget}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage('Pengumuman berhasil dihapus!');
        fetchPengumuman();
      } else {
        setMessage('Error: ' + data.error);
      }
    } catch (error) {
      setMessage('Error: ' + error);
    }
    
    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  const handleToggleStatus = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:4000/api/pengumuman/toggle/${id}`, {
        method: 'PATCH'
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage(data.message);
        fetchPengumuman();
      } else {
        setMessage('Error: ' + data.error);
      }
    } catch (error) {
      setMessage('Error: ' + error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, file: e.target.files[0] });
    }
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Pagination logic
  const totalPages = Math.ceil(pengumumanList.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPengumuman = pengumumanList.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  useEffect(() => {
    fetchStats();
    fetchPengumuman();
    fetchActivities();
  }, []);

  // Reset to first page when pengumuman list changes
  useEffect(() => {
    setCurrentPage(1);
  }, [pengumumanList.length]);

  // Tanggal hari ini (format: Month D, YYYY)
  const today = new Date();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const formattedDate = `${monthNames[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`;

  return (
    <div style={{ 
      padding: window.innerWidth <= 768 ? '16px' : '32px', 
      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflowX: 'hidden',
      background: '#f6f8fa'
    }}>
      {/* Welcome card */}
      <div style={{
        background: VIBRANT_BLUE,
        borderRadius: CARD_RADIUS,
        color: WHITE,
        padding: window.innerWidth <= 768 ? '24px' : '32px 40px',
        marginBottom: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: SHADOW,
        minHeight: window.innerWidth <= 768 ? 120 : 160,
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, opacity: 0.8, marginBottom: 8 }}>{formattedDate}</div>
          <div style={{ 
            fontSize: window.innerWidth <= 768 ? 24 : 32, 
            fontWeight: 800, 
            marginBottom: 8 
          }}>Selamat Datang, Admin!</div>
          <div style={{ 
            fontSize: window.innerWidth <= 768 ? 14 : 16, 
            opacity: 0.9 
          }}>Kelola platform pendidikan Anda dengan efisien</div>
        </div>
        <span style={{ 
          height: window.innerWidth <= 768 ? 80 : 120, 
          fontSize: window.innerWidth <= 768 ? 80 : 120, 
          objectFit: 'contain', 
          marginLeft: window.innerWidth <= 768 ? 16 : 32, 
          display: 'flex', 
          alignItems: 'center', 
          filter: 'drop-shadow(0 4px 24px #0002)',
          flexShrink: 0
        }}>⚙️</span>
      </div>

      {/* Main grid - Responsive layout */}
      <div style={{ 
        display: 'flex', 
        flexDirection: window.innerWidth <= 768 ? 'column' : 'row',
        gap: window.innerWidth <= 768 ? 24 : 32 
      }}>
        {/* Left column */}
        <div style={{ 
          flex: window.innerWidth <= 768 ? 'none' : 2, 
          minWidth: 0,
          width: window.innerWidth <= 768 ? '100%' : 'auto'
        }}>
          {/* Statistics Cards */}
          <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 16 }}>Statistik Platform</div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: window.innerWidth <= 768 ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: window.innerWidth <= 768 ? '12px' : '16px',
            marginBottom: window.innerWidth <= 768 ? 24 : 32
          }}>
            {/* Statistik Guru */}
            <div style={{
              background: WHITE,
              borderRadius: CARD_RADIUS,
              padding: window.innerWidth <= 768 ? '12px' : '24px',
              boxShadow: SHADOW,
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: window.innerWidth <= 768 ? '8px' : '16px' }}>
                <div style={{
                  width: window.innerWidth <= 768 ? '32px' : '48px',
                  height: window.innerWidth <= 768 ? '32px' : '48px',
                  background: VIBRANT_BLUE,
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width={window.innerWidth <= 768 ? 16 : 24} height={window.innerWidth <= 768 ? 16 : 24} fill="none" stroke="white" strokeWidth="2">
                    <circle cx="7" cy="8" r="3"/>
                    <circle cx="17" cy="8" r="3"/>
                    <path d="M2 19v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/>
                    <path d="M14 19v-1a5 5 0 0 1 5-5h0"/>
                  </svg>
                </div>
                <div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '12px' : '14px', 
                    color: GRAY_TEXT, 
                    fontWeight: '500' 
                  }}>
                    Total Guru
                  </div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '20px' : '32px', 
                    fontWeight: '700', 
                    color: '#1e293b' 
                  }}>
                    {stats.totalGuru}
                  </div>
                </div>
              </div>
            </div>

            {/* Statistik Siswa */}
            <div style={{
              background: WHITE,
              borderRadius: CARD_RADIUS,
              padding: window.innerWidth <= 768 ? '12px' : '24px',
              boxShadow: SHADOW,
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: window.innerWidth <= 768 ? '8px' : '16px' }}>
                <div style={{
                  width: window.innerWidth <= 768 ? '32px' : '48px',
                  height: window.innerWidth <= 768 ? '32px' : '48px',
                  background: '#10b981',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width={window.innerWidth <= 768 ? 16 : 24} height={window.innerWidth <= 768 ? 16 : 24} fill="none" stroke="white" strokeWidth="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '12px' : '14px', 
                    color: GRAY_TEXT, 
                    fontWeight: '500' 
                  }}>
                    Total Siswa
                  </div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '20px' : '32px', 
                    fontWeight: '700', 
                    color: '#1e293b' 
                  }}>
                    {stats.totalSiswa}
                  </div>
                </div>
              </div>
            </div>

            {/* Statistik Jadwal */}
            <div style={{
              background: WHITE,
              borderRadius: CARD_RADIUS,
              padding: window.innerWidth <= 768 ? '12px' : '24px',
              boxShadow: SHADOW,
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: window.innerWidth <= 768 ? '8px' : '16px' }}>
                <div style={{
                  width: window.innerWidth <= 768 ? '32px' : '48px',
                  height: window.innerWidth <= 768 ? '32px' : '48px',
                  background: '#f59e0b',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width={window.innerWidth <= 768 ? 16 : 24} height={window.innerWidth <= 768 ? 16 : 24} fill="none" stroke="white" strokeWidth="2">
                    <rect x="3" y="5" width="16" height="14" rx="2"/>
                    <path d="M16 3v4"/>
                    <path d="M8 3v4"/>
                    <path d="M3 10h16"/>
                  </svg>
                </div>
                <div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '12px' : '14px', 
                    color: GRAY_TEXT, 
                    fontWeight: '500' 
                  }}>
                    Total Jadwal
                  </div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '20px' : '32px', 
                    fontWeight: '700', 
                    color: '#1e293b' 
                  }}>
                    {stats.totalJadwal}
                  </div>
                </div>
              </div>
            </div>

            {/* Statistik Mapel */}
            <div style={{
              background: WHITE,
              borderRadius: CARD_RADIUS,
              padding: window.innerWidth <= 768 ? '12px' : '24px',
              boxShadow: SHADOW,
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: window.innerWidth <= 768 ? '8px' : '16px' }}>
                <div style={{
                  width: window.innerWidth <= 768 ? '32px' : '48px',
                  height: window.innerWidth <= 768 ? '32px' : '48px',
                  background: '#ef4444',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width={window.innerWidth <= 768 ? 16 : 24} height={window.innerWidth <= 768 ? 16 : 24} fill="none" stroke="white" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '12px' : '14px', 
                    color: GRAY_TEXT, 
                    fontWeight: '500' 
                  }}>
                    Total Mapel
                  </div>
                  <div style={{ 
                    fontSize: window.innerWidth <= 768 ? '20px' : '32px', 
                    fontWeight: '700', 
                    color: '#1e293b' 
                  }}>
                    {stats.totalMapel}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 16 }}>Aksi Cepat</div>
          <div style={{
            background: WHITE,
            borderRadius: CARD_RADIUS,
            boxShadow: SHADOW,
            padding: window.innerWidth <= 768 ? 16 : 24,
            marginBottom: window.innerWidth <= 768 ? 24 : 32
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: window.innerWidth <= 768 ? '1fr' : 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: window.innerWidth <= 768 ? '12px' : '16px'
            }}>
              <button 
                onClick={fetchStats}
                disabled={loading}
                style={{
                  background: loading ? '#94a3b8' : VIBRANT_BLUE,
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: window.innerWidth <= 768 ? '12px' : '16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {loading ? 'Loading...' : 'Refresh Data'}
              </button>
              <button 
                onClick={() => navigate('/admin/dashboard/guru')}
                style={{
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: window.innerWidth <= 768 ? '12px' : '16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Tambah Guru Baru
              </button>
              <button 
                onClick={() => navigate('/admin/dashboard/siswa')}
                style={{
                  background: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: window.innerWidth <= 768 ? '12px' : '16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Tambah Siswa Baru
              </button>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ 
          flex: window.innerWidth <= 768 ? 'none' : 1, 
          minWidth: window.innerWidth <= 768 ? '100%' : 320,
          width: window.innerWidth <= 768 ? '100%' : 'auto'
        }}>
          {/* System Status */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 18 }}>Status Sistem</div>
            <a href="#" style={{ color: VIBRANT_BLUE, fontWeight: 600, fontSize: 15, textDecoration: 'none' }}>See all</a>
          </div>
          <div style={{ 
            background: WHITE, 
            borderRadius: CARD_RADIUS, 
            boxShadow: SHADOW, 
            padding: window.innerWidth <= 768 ? 16 : 24, 
            marginBottom: window.innerWidth <= 768 ? 24 : 32 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 12,
                height: 12,
                background: '#10b981',
                borderRadius: '50%',
              }}></div>
              <span style={{ color: GRAY_TEXT, fontSize: 14 }}>Semua sistem berjalan dengan baik</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 12,
                height: 12,
                background: '#10b981',
                borderRadius: '50%',
              }}></div>
              <span style={{ color: GRAY_TEXT, fontSize: 14 }}>Database terhubung</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 12,
                height: 12,
                background: '#10b981',
                borderRadius: '50%',
              }}></div>
              <span style={{ color: GRAY_TEXT, fontSize: 14 }}>API servis berjalan</span>
            </div>
          </div>

          {/* Recent Activities */}
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 12 }}>Aktivitas Terbaru</div>
          <div style={{ 
            background: WHITE, 
            borderRadius: CARD_RADIUS, 
            boxShadow: SHADOW, 
            padding: window.innerWidth <= 768 ? 16 : 24, 
            marginBottom: window.innerWidth <= 768 ? 24 : 32 
          }}>
            {activities.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: GRAY_TEXT }}>
                Belum ada aktivitas hari ini
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {activities.slice(0, 5).map((activity, index) => (
                  <div key={activity.id} style={{ 
                    padding: '12px 0', 
                    borderBottom: index === activities.slice(0, 5).length - 1 ? 'none' : '1px solid #f1f5f9'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start',
                      marginBottom: '4px'
                    }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: '#1e293b' }}>
                        {activity.userName} ({activity.userRole})
                      </div>
                      <div style={{ 
                        fontSize: 12, 
                        color: GRAY_TEXT,
                        background: '#f8fafc',
                        padding: '4px 8px',
                        borderRadius: '4px'
                      }}>
                        {new Date(activity.createdAt).toLocaleTimeString('id-ID', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                    <div style={{ color: GRAY_TEXT, fontSize: 14, marginBottom: '6px' }}>
                      {activity.description}
                    </div>
                    <div style={{ 
                      fontSize: 12, 
                      color: VIBRANT_BLUE, 
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}>
                      {activity.action}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pengumuman Section */}
      <div style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontWeight: 700, fontSize: 20 }}>Pengumuman</div>
          <button
            onClick={() => {
              setEditingPengumuman(null);
              setFormData({ judul: '', isi: '', targetRole: 'semua', file: null });
              setShowModal(true);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: VIBRANT_BLUE,
              color: WHITE,
              border: 'none',
              borderRadius: 8,
              padding: '12px 20px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <FaPlus size={14} />
            Tambah Pengumuman
          </button>
        </div>

        {/* Message */}
        {message && (
          <div style={{
            padding: '12px 16px',
            borderRadius: 8,
            marginBottom: '16px',
            background: message.includes('Error') ? '#fee2e2' : '#d1fae5',
            color: message.includes('Error') ? '#dc2626' : '#065f46',
            fontSize: '14px',
            fontWeight: 500
          }}>
            {message}
          </div>
        )}

        {/* Pengumuman List */}
        <div style={{
          background: WHITE,
          borderRadius: CARD_RADIUS,
          padding: '24px',
          boxShadow: SHADOW,
        }}>
          {pengumumanList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: GRAY_TEXT }}>
              Belum ada pengumuman
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {currentPengumuman.map((pengumuman) => (
                <div key={pengumuman.id} style={{
                  border: `1px solid #e5e7eb`,
                  borderRadius: 12,
                  padding: '20px',
                  background: pengumuman.isActive ? WHITE : '#f8f9fa'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ 
                        fontSize: '18px', 
                        fontWeight: 600, 
                        color: '#1e293b', 
                        margin: '0 0 8px 0',
                        opacity: pengumuman.isActive ? 1 : 0.6
                      }}>
                        {pengumuman.judul}
                      </h3>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: 6,
                          fontSize: '12px',
                          fontWeight: 500,
                          background: '#3b82f6',
                          color: WHITE
                        }}>
                          {getRoleLabel(pengumuman.targetRole)}
                        </span>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: 6,
                          fontSize: '12px',
                          fontWeight: 500,
                          background: pengumuman.isActive ? '#22c55e' : '#ef4444',
                          color: WHITE
                        }}>
                          {pengumuman.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      <p style={{ 
                        fontSize: '14px', 
                        color: GRAY_TEXT, 
                        margin: '0 0 12px 0',
                        lineHeight: 1.5,
                        opacity: pengumuman.isActive ? 1 : 0.6
                      }}>
                        {pengumuman.isi.length > 150 ? pengumuman.isi.substring(0, 150) + '...' : pengumuman.isi}
                      </p>
                      <div style={{ fontSize: '12px', color: GRAY_TEXT }}>
                        Dibuat: {formatDate(pengumuman.createdAt)}
                      </div>
                      {pengumuman.file && (
                        <div style={{ marginTop: '8px' }}>
                          <a 
                            href={`http://localhost:4000/${pengumuman.file}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              color: VIBRANT_BLUE,
                              textDecoration: 'none',
                              fontSize: '12px',
                              fontWeight: 500
                            }}
                          >
                            <FaFile size={12} />
                            Download File
                          </a>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleToggleStatus(pengumuman.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 6,
                          border: 'none',
                          background: pengumuman.isActive ? '#ef4444' : '#22c55e',
                          color: WHITE,
                          fontSize: '12px',
                          fontWeight: 500,
                          cursor: 'pointer'
                        }}
                      >
                        {pengumuman.isActive ? <FaEyeSlash size={12} /> : <FaEye size={12} />}
                      </button>
                      <button
                        onClick={() => handleEdit(pengumuman)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 6,
                          border: 'none',
                          background: '#3b82f6',
                          color: WHITE,
                          fontSize: '12px',
                          fontWeight: 500,
                          cursor: 'pointer'
                        }}
                      >
                        <FaEdit size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(pengumuman.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 6,
                          border: 'none',
                          background: '#ef4444',
                          color: WHITE,
                          fontSize: '12px',
                          fontWeight: 500,
                          cursor: 'pointer'
                        }}
                      >
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '12px',
                  marginTop: '24px',
                  padding: '16px 0',
                  borderTop: '1px solid #e5e7eb'
                }}>
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: 'none',
                      background: currentPage === 1 ? '#f1f5f9' : VIBRANT_BLUE,
                      color: currentPage === 1 ? '#94a3b8' : WHITE,
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    ← Sebelumnya
                  </button>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px',
                    color: GRAY_TEXT,
                    fontWeight: 500
                  }}>
                    <span>Halaman</span>
                    <span style={{
                      background: VIBRANT_BLUE,
                      color: WHITE,
                      padding: '4px 12px',
                      borderRadius: 6,
                      fontWeight: 600
                    }}>
                      {currentPage}
                    </span>
                    <span>dari {totalPages}</span>
                  </div>
                  
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: 'none',
                      background: currentPage === totalPages ? '#f1f5f9' : VIBRANT_BLUE,
                      color: currentPage === totalPages ? '#94a3b8' : WHITE,
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    Selanjutnya →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: WHITE,
            borderRadius: CARD_RADIUS,
            padding: '32px',
            width: '90%',
            maxWidth: '600px',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#1e293b', margin: '0 0 24px 0' }}>
              {editingPengumuman ? 'Edit Pengumuman' : 'Tambah Pengumuman Baru'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#1e293b', marginBottom: '8px' }}>
                  Judul *
                </label>
                <input
                  type="text"
                  value={formData.judul}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 8,
                    border: `1px solid #e5e7eb`,
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  required
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#1e293b', marginBottom: '8px' }}>
                  Isi *
                </label>
                <textarea
                  value={formData.isi}
                  onChange={(e) => setFormData({ ...formData, isi: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 8,
                    border: `1px solid #e5e7eb`,
                    fontSize: '14px',
                    outline: 'none',
                    minHeight: '120px',
                    resize: 'vertical'
                  }}
                  required
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#1e293b', marginBottom: '8px' }}>
                  Target Role *
                </label>
                <select
                  value={formData.targetRole}
                  onChange={(e) => setFormData({ ...formData, targetRole: e.target.value as any })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 8,
                    border: `1px solid #e5e7eb`,
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  required
                >
                  <option value="semua">Semua</option>
                  <option value="guru">Guru</option>
                  <option value="orangtua">Orang Tua</option>
                  <option value="siswa">Siswa</option>
                </select>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#1e293b', marginBottom: '8px' }}>
                  File (Opsional)
                </label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: 8,
                    border: `1px solid #e5e7eb`,
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
                <p style={{ fontSize: '12px', color: GRAY_TEXT, margin: '4px 0 0 0' }}>
                  Kosongkan jika tidak ingin menambahkan file
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '12px 24px',
                    borderRadius: 8,
                    border: `1px solid #e5e7eb`,
                    background: WHITE,
                    color: '#1e293b',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: 'pointer'
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: '12px 24px',
                    borderRadius: 8,
                    border: 'none',
                    background: VIBRANT_BLUE,
                    color: WHITE,
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1
                  }}
                >
                  {loading ? 'Menyimpan...' : (editingPengumuman ? 'Update' : 'Simpan')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Notifikasi */}
      <ModalNotifikasi
        isOpen={showConfirmModal}
        title="Konfirmasi Hapus"
        message="Apakah Anda yakin ingin menghapus pengumuman ini? Tindakan ini tidak dapat dibatalkan."
        type="warning"
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowConfirmModal(false);
          setDeleteTarget(null);
        }}
        confirmText="Ya, Hapus"
        cancelText="Batal"
      />
    </div>
  );
};

export default AdminDashboard; 